/**
 * Server only: send notifications straight to iPhones (Apple's APNs) and
 * Android phones (Google's FCM). No relay in between.
 *
 * Keys (on the server, never in the app or the repo):
 *   iPhone:  APNS_KEY_ID, APNS_TEAM_ID in /etc/twentyfive/app.env, and the
 *            .p8 key from Apple at /etc/twentyfive/apns.p8 (or APNS_KEY_FILE).
 *   Android: the Firebase service-account JSON at
 *            /etc/twentyfive/firebase.json (or FCM_SERVICE_ACCOUNT_FILE).
 * Missing keys: that platform is skipped, nothing breaks.
 */
import { createPrivateKey, createSign, sign as signWith } from "node:crypto";
import { readFileSync } from "node:fs";
import { connect, type ClientHttp2Session } from "node:http2";

export type Device = { token: string; platform: "ios" | "android" };
export type Note = { title: string; body: string; url: string; tag?: string };

const b64u = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const readMaybe = (path: string) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
};
/** Notifications wait up to 6 hours for a phone that's off. */
const TTL_S = 6 * 60 * 60;

// ---------- iPhone (APNs) ----------

const BUNDLE_ID = process.env.APNS_BUNDLE_ID || "app.twentyfive.social";
let apnsJwt: { token: string; at: number } | null = null;

/** Apple wants a fresh signed token at most hourly (and not more than every 20 min). */
function apnsAuth(): string | null {
  const keyId = process.env.APNS_KEY_ID;
  const team = process.env.APNS_TEAM_ID;
  if (!keyId || !team) return null;
  if (apnsJwt && Date.now() - apnsJwt.at < 40 * 60_000) return apnsJwt.token;
  const pem =
    process.env.APNS_KEY?.replace(/\\n/g, "\n") ||
    readMaybe(process.env.APNS_KEY_FILE || "/etc/twentyfive/apns.p8");
  if (!pem) return null;
  const head = b64u(JSON.stringify({ alg: "ES256", kid: keyId }));
  const claims = b64u(JSON.stringify({ iss: team, iat: Math.floor(Date.now() / 1000) }));
  const sig = signWith("sha256", Buffer.from(`${head}.${claims}`), {
    key: createPrivateKey(pem),
    dsaEncoding: "ieee-p1363",
  });
  apnsJwt = { token: `${head}.${claims}.${b64u(sig)}`, at: Date.now() };
  return apnsJwt.token;
}

type ApnsResult = { status: number; reason?: string };

function apnsPost(
  session: ClientHttp2Session,
  auth: string,
  token: string,
  note: Note,
): Promise<ApnsResult> {
  // The app reads `body` as the notification's data (url to open on tap).
  const payload = JSON.stringify({
    aps: {
      alert: { title: note.title, body: note.body },
      sound: "default",
      ...(note.tag ? { "thread-id": note.tag } : {}),
    },
    body: { url: note.url, tag: note.tag ?? null },
  });
  return new Promise((done) => {
    let status = 0;
    let data = "";
    const req = session.request({
      ":method": "POST",
      ":path": `/3/device/${token}`,
      authorization: `bearer ${auth}`,
      "apns-topic": BUNDLE_ID,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "apns-expiration": String(Math.floor(Date.now() / 1000) + TTL_S),
      ...(note.tag ? { "apns-collapse-id": note.tag.slice(0, 64) } : {}),
    });
    req.setEncoding("utf8");
    req.setTimeout(10_000, () => {
      req.close();
      done({ status: 0 });
    });
    req.on("response", (h) => (status = Number(h[":status"])));
    req.on("data", (c: string) => (data += c));
    req.on("end", () => {
      let reason: string | undefined;
      try {
        reason = (JSON.parse(data) as { reason?: string }).reason;
      } catch {
        // empty body on success
      }
      done({ status, reason });
    });
    req.on("error", () => done({ status: 0 }));
    req.end(payload);
  });
}

async function apnsBatch(host: string, auth: string, tokens: string[], note: Note) {
  const session = connect(`https://${host}`);
  session.on("error", () => undefined);
  try {
    const out = await Promise.all(tokens.map((t) => apnsPost(session, auth, t, note)));
    return tokens.map((t, i) => [t, out[i]] as const);
  } finally {
    session.close();
  }
}

/** Store builds use Apple's main server; builds run from Xcode use the sandbox. */
async function sendIos(tokens: string[], note: Note) {
  const auth = apnsAuth();
  if (!auth || !tokens.length) return { sent: 0, dead: [] as string[] };
  const dead: string[] = [];
  let sent = 0;
  const retry: string[] = [];
  for (const [t, r] of await apnsBatch("api.push.apple.com", auth, tokens, note)) {
    if (r.status === 200) sent++;
    else if (r.status === 410) dead.push(t);
    else if (r.reason === "BadDeviceToken") retry.push(t);
  }
  if (retry.length) {
    for (const [t, r] of await apnsBatch("api.sandbox.push.apple.com", auth, retry, note)) {
      if (r.status === 200) sent++;
      else if (r.status === 410 || r.reason === "BadDeviceToken") dead.push(t);
    }
  }
  return { sent, dead };
}

// ---------- Android (FCM) ----------

type ServiceAccount = { client_email: string; private_key: string; project_id: string };
let fcmAuth: { token: string; until: number } | null = null;

function serviceAccount(): ServiceAccount | null {
  const raw =
    process.env.FCM_SERVICE_ACCOUNT ||
    readMaybe(process.env.FCM_SERVICE_ACCOUNT_FILE || "/etc/twentyfive/firebase.json");
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw) as ServiceAccount;
    return sa.client_email && sa.private_key && sa.project_id ? sa : null;
  } catch {
    return null;
  }
}

/** Trade a signed token for a Google access token (cached for its hour). */
async function fcmAccess(sa: ServiceAccount): Promise<string | null> {
  if (fcmAuth && fcmAuth.until > Date.now() + 60_000) return fcmAuth.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64u(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${head}.${claims}`);
  const assertion = `${head}.${claims}.${b64u(signer.sign(sa.private_key))}`;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  }).catch(() => null);
  if (!r?.ok) return null;
  const j = (await r.json()) as { access_token: string; expires_in: number };
  fcmAuth = { token: j.access_token, until: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

async function sendAndroid(tokens: string[], note: Note) {
  const sa = tokens.length ? serviceAccount() : null;
  const access = sa ? await fcmAccess(sa) : null;
  if (!sa || !access) return { sent: 0, dead: [] as string[] };
  const dead: string[] = [];
  let sent = 0;
  await Promise.all(
    tokens.map(async (token) => {
      // Data only: the app shows it itself (title, sound, channel) and gets
      // `body` back as the data when it's tapped, closed app included.
      const message = {
        token,
        data: {
          title: note.title,
          message: note.body,
          body: JSON.stringify({ url: note.url, tag: note.tag ?? null }),
          channelId: "default",
          sound: "default",
        },
        android: { priority: "HIGH", ttl: `${TTL_S}s` },
      };
      const r = await fetch(
        `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        },
      ).catch(() => null);
      if (!r) return;
      if (r.ok) return void sent++;
      const text = await r.text().catch(() => "");
      if (r.status === 404 || /UNREGISTERED|registration token/i.test(text)) dead.push(token);
    }),
  );
  return { sent, dead };
}

/** Send one notification to these phones. Returns the tokens that no longer work. */
export async function sendToDevices(devices: Device[], note: Note) {
  const ios = devices.filter((d) => d.platform === "ios").map((d) => d.token);
  const android = devices.filter((d) => d.platform === "android").map((d) => d.token);
  const [a, b] = await Promise.all([
    sendIos(ios, note).catch(() => ({ sent: 0, dead: [] as string[] })),
    sendAndroid(android, note).catch(() => ({ sent: 0, dead: [] as string[] })),
  ]);
  return { sent: a.sent + b.sent, dead: [...a.dead, ...b.dead] };
}

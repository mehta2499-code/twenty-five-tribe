/**
 * /api/push — the database posts here to deliver push notifications.
 *
 * GET  → the public push key, so phones can subscribe.
 * POST → { subs, devices, title, body, url, tag } from the database (checked
 *        with the shared secret). Browsers get Web Push; iPhones and Android
 *        phones get it straight from Apple / Google (src/lib/devicePush.ts).
 *        Reports dead ones back.
 *
 * Keys live in the server's environment (set up by deploy-on-server.sh):
 * VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_SECRET, VAPID_SUBJECT, plus the
 * Apple and Firebase keys described in src/lib/devicePush.ts.
 */
import { createFileRoute } from "@tanstack/react-router";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/integrations/supabase/client";

type Sub = { endpoint: string; p256dh: string; auth: string };
type Device = { token: string; platform: "ios" | "android" };
type Note = { title: string; body: string; url: string; tag?: string };

/** Browsers (Web Push). Skipped when the server has no VAPID keys. */
async function sendWeb(subs: Sub[], note: Note) {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const dead: string[] = [];
  if (!subs.length || !pub || !priv) return { sent: 0, dead };
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:hello@example.com", pub, priv);
  const payload = JSON.stringify(note);
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { TTL: 60 * 60 * 6, urgency: "high" },
        );
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) dead.push(s.endpoint);
      }
    }),
  );
  return { sent: subs.length - dead.length, dead };
}

const deadReport = (fn: string, args: object) =>
  fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(args),
  }).catch(() => undefined);

/** Compare in constant time, so the secret can't be guessed from response timing. */
async function sameSecret(given: string, secret: string) {
  const { createHash, timingSafeEqual } = await import("node:crypto");
  const h = (x: string) => createHash("sha256").update(x).digest();
  return timingSafeEqual(h(given), h(secret));
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

export const Route = createFileRoute("/api/push")({
  server: {
    handlers: {
      GET: async () => json({ publicKey: process.env.VAPID_PUBLIC_KEY ?? null }),

      POST: async ({ request }) => {
        const secret = process.env.PUSH_SECRET;
        if (!secret) return json({ error: "push not configured" }, 503);
        if (!(await sameSecret(request.headers.get("x-push-secret") ?? "", secret)))
          return json({ error: "forbidden" }, 403);

        const msg = (await request.json()) as {
          subs?: Sub[];
          devices?: Device[];
          title?: string;
          body?: string;
          url?: string;
          tag?: string;
        };
        const note = {
          title: msg.title || "25",
          body: msg.body || "",
          url: msg.url || "/app/home",
          tag: msg.tag,
        };
        const [web, phones] = await Promise.all([
          sendWeb(msg.subs ?? [], note),
          (msg.devices ?? []).length
            ? import("@/lib/devicePush").then((m) => m.sendToDevices(msg.devices ?? [], note))
            : { sent: 0, dead: [] as string[] },
        ]);

        // Forget browsers and phones that unsubscribed or uninstalled.
        if (web.dead.length)
          void deadReport("remove_dead_push", { p_secret: secret, p_endpoints: web.dead });
        if (phones.dead.length)
          void deadReport("remove_dead_devices", { p_secret: secret, p_tokens: phones.dead });
        return json({
          sent: web.sent + phones.sent,
          dead: web.dead.length + phones.dead.length,
        });
      },
    },
  },
});

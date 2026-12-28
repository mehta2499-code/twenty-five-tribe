/**
 * Privacy under India's DPDP Rules 2025: 25 is 13+, everyone agrees to
 * the privacy notice (and again when it changes), can download their data,
 * and can name a nominee. Shared by the website and the phone app.
 */
import { supabase } from "@/integrations/supabase/client";

/** Bump when the notice changes in a way people should agree to again. */
export const PRIVACY_VERSION = "2026-12-12";
/** Where privacy questions and grievances go (shown in the app and the notice). */
export const PRIVACY_EMAIL = "privacy@the25.world";
export const NOTICE_URL = "https://the25.world/privacy-notice";
export const MIN_AGE = 13;
/** Under this, the DPDP Act counts you as a child (no usage analytics is kept). */
export const ADULT_AGE = 18;

/** Whole years old on `today`, from a YYYY-MM-DD birthday (null if it isn't one). */
export function ageOn(birthday: string, today = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < mo || (today.getMonth() + 1 === mo && today.getDate() < d)) age--;
  return age;
}

/** What's wrong with this birthday for joining 25, or null if it's fine. */
export function birthdayProblem(birthday: string): string | null {
  const age = ageOn(birthday);
  if (age === null) return "Add your date of birth.";
  if (age < 0 || age > 120) return "Check your date of birth.";
  if (age < MIN_AGE) return `25 is for people ${MIN_AGE} and older.`;
  return null;
}

/** The latest a birthday can be to join today (for date pickers). */
export function latestAdultBirthday(today = new Date()): string {
  const d = new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate());
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export type PrivacyStatus = {
  /** Has agreed to the current notice. */
  agreed: boolean;
  /** 25 knows a birthday for this account. */
  birthdayKnown: boolean;
  /** Old enough to use 25 (13+); null when no birthday is known yet. */
  adult: boolean | null;
  /** Under 18; null when no birthday is known yet. */
  minor: boolean | null;
};

export async function myPrivacyStatus(): Promise<PrivacyStatus> {
  const { data, error } = await supabase.rpc("my_privacy_status" as never);
  if (error) throw new Error(error.message);
  const s = data as {
    versions?: string[];
    birthday_known?: boolean;
    adult?: boolean | null;
    minor?: boolean | null;
  };
  return {
    agreed: (s.versions ?? []).includes(PRIVACY_VERSION),
    birthdayKnown: !!s.birthday_known,
    adult: s.adult ?? null,
    minor: s.minor ?? null,
  };
}

/** Agree to the current notice (with a birthday if 25 doesn't know it yet). */
export async function agreePrivacy(birthday?: string) {
  if (birthday) {
    const p = birthdayProblem(birthday);
    if (p) throw new Error(p);
  }
  const { error } = await supabase.rpc(
    "agree_privacy" as never,
    { p_version: PRIVACY_VERSION, p_birthday: birthday ?? null } as never,
  );
  if (error) throw new Error(error.message);
}

/** Agreed when signing up (the sign-up form records it): note it on the account. */
export async function agreedAtSignup(): Promise<boolean> {
  const { data } = await supabase.auth.getUser();
  const meta = (data.user?.user_metadata ?? {}) as { privacy_version?: string; birthday?: string };
  if (meta.privacy_version !== PRIVACY_VERSION || !meta.birthday) return false;
  if (birthdayProblem(meta.birthday)) return false;
  await agreePrivacy();
  return true;
}

/** Everything you've put into 25, as one JSON object. */
export async function exportMyData(): Promise<unknown> {
  const { data, error } = await supabase.rpc("export_my_data" as never);
  if (error) throw new Error(error.message);
  return data;
}
export const exportFileName = () => `25-my-data-${new Date().toISOString().slice(0, 10)}.json`;

export type Nominee = { name: string; contact: string; relation: string | null };

export async function getNominee(): Promise<Nominee | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase
    .from("nominees" as never)
    .select("name,contact,relation")
    .eq("user_id" as never, u.user.id as never)
    .maybeSingle();
  return (data as Nominee | null) ?? null;
}

export async function saveNominee(n: Nominee) {
  const name = n.name.trim();
  const contact = n.contact.trim();
  if (!name) throw new Error("Add their name.");
  if (contact.length < 3) throw new Error("Add their phone number or email.");
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Sign in first.");
  const { error } = await supabase.from("nominees" as never).upsert({
    user_id: u.user.id,
    name: name.slice(0, 80),
    contact: contact.slice(0, 120),
    relation: n.relation?.trim().slice(0, 40) || null,
    updated_at: new Date().toISOString(),
  } as never);
  if (error) throw new Error(error.message);
}

export async function removeNominee() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  const { error } = await supabase
    .from("nominees" as never)
    .delete()
    .eq("user_id" as never, u.user.id as never);
  if (error) throw new Error(error.message);
}

// ---------- The notice, in short (the full page is at NOTICE_URL) ----------
export const DATA_WE_USE: { what: string; why: string }[] = [
  { what: "Email and password", why: "To sign you in and send sign-in codes." },
  { what: "Name, username and photo", why: "So your friends can find and recognise you." },
  {
    what: "Date of birth",
    why: "To check you're 13 or older, and for birthday cards and the vibe check.",
  },
  { what: "Vibe-check answers", why: "For the quiz friends take to get a seat at your table." },
  { what: "Your friends and seats", why: "To make your 25." },
  {
    what: "Messages, voice notes, photos, videos, snaps, posts, comments and New Year notes",
    why: "To deliver them to the people you choose.",
  },
  {
    what: "Poll votes, game moves and scores, songs you've heard",
    why: "To run polls, games and seasons, and avoid repeats.",
  },
  { what: "Device notification token", why: "To send the notifications you allow." },
  {
    what: "How you use the app (screens and features, never message content)",
    why: "To fix bugs and make 25 better. Not kept for anyone under 18.",
  },
  { what: "Reports and blocks", why: "To keep people safe." },
  {
    what: "Technical data (IP address, device and browser)",
    why: "To keep 25 secure and stop abuse.",
  },
];

/**
 * Before using 25: agree to the privacy notice (once, and again when it
 * changes), with your date of birth if 25 doesn't know it. Anyone under 18
 * can't carry on (they can delete their account or sign out).
 */
import { useEffect, useState } from "react";
import { DeleteAccount } from "@/components/Safety";
import { SeatMark } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { useSocial } from "@/lib/social";
import {
  DATA_WE_USE,
  MIN_AGE,
  PRIVACY_EMAIL,
  agreePrivacy,
  agreedAtSignup,
  birthdayProblem,
  latestAdultBirthday,
  myPrivacyStatus,
  type PrivacyStatus,
} from "@/lib/privacy";

export function PrivacyGate() {
  const s = useSocial();
  const live = s.mode === "live" && !!s.me;
  const [status, setStatus] = useState<PrivacyStatus | null>(null);
  useEffect(() => {
    if (!live) return;
    let alive = true;
    void (async () => {
      try {
        let st = await myPrivacyStatus();
        if (!st.agreed && st.adult !== false && (await agreedAtSignup().catch(() => false)))
          st = await myPrivacyStatus();
        if (alive) setStatus(st);
      } catch {
        // Offline or the server's behind: don't lock anyone out over it.
      }
    })();
    return () => {
      alive = false;
    };
  }, [live]);

  if (!live || !status) return null;
  if (status.adult === false) return <TooYoung />;
  if (status.agreed) return null;
  return <Agree needBirthday={!status.birthdayKnown} onDone={(st) => setStatus(st)} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-[120] overflow-y-auto text-white"
      style={{ background: "var(--page)" }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="mx-auto px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
        style={{ maxWidth: 480 }}
      >
        <SeatMark size={64} label="25" />
        {children}
      </div>
    </div>
  );
}

function Agree({
  needBirthday,
  onDone,
}: {
  needBirthday: boolean;
  onDone: (s: PrivacyStatus) => void;
}) {
  const [birthday, setBirthday] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const agree = async () => {
    setError(null);
    if (needBirthday) {
      const p = birthdayProblem(birthday);
      if (p) return setError(p);
    }
    setBusy(true);
    try {
      await agreePrivacy(needBirthday ? birthday : undefined);
      onDone(await myPrivacyStatus());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Shell>
      <h1 className="mt-6 font-extrabold" style={{ fontSize: 28, letterSpacing: -0.6 }}>
        Your data, in plain words
      </h1>
      <p className="mt-2 text-white/75" style={{ fontSize: 15, lineHeight: 1.55 }}>
        Here's what 25 uses and why. We don't sell it or show ads.
      </p>
      <ul className="mt-5 space-y-2.5">
        {DATA_WE_USE.map((d) => (
          <li key={d.what} className="text-white/80" style={{ fontSize: 14, lineHeight: 1.45 }}>
            <b className="text-white">{d.what}:</b> {d.why.charAt(0).toLowerCase() + d.why.slice(1)}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-white/75" style={{ fontSize: 14, lineHeight: 1.55 }}>
        You can download your data, name a nominee or delete your account anytime in Profile.{" "}
        <a
          href="/privacy-notice"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-white underline underline-offset-4"
        >
          Read the full privacy notice
        </a>
      </p>
      {needBirthday && (
        <label className="mt-6 flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Date of birth</span>
          <input
            type="date"
            value={birthday}
            max={latestAdultBirthday()}
            min="1900-01-01"
            onChange={(e) => setBirthday(e.target.value)}
            className="h-12 rounded-xl px-4 text-white"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          />
        </label>
      )}
      <label className="mt-6 flex items-start gap-3 text-sm text-white/85 leading-snug">
        <input
          type="checkbox"
          checked={ok}
          onChange={(e) => setOk(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--lime)]"
        />
        <span>I'm {MIN_AGE} or older and I agree to the privacy notice.</span>
      </label>
      {error && (
        <p className="mt-3 text-sm" style={{ color: "var(--pink)" }} role="alert">
          {error}
        </p>
      )}
      <button
        onClick={() => void agree()}
        disabled={!ok || busy || (needBirthday && !birthday)}
        className="mt-5 w-full h-12 rounded-full font-bold disabled:opacity-50"
        style={{ background: "var(--lime)", color: "#17151f" }}
      >
        {busy ? "Saving…" : "I agree"}
      </button>
      <button
        onClick={() => void supabase.auth.signOut()}
        className="mt-3 w-full text-sm text-white/70 underline underline-offset-4"
      >
        Sign out
      </button>
    </Shell>
  );
}

function TooYoung() {
  return (
    <Shell>
      <h1 className="mt-6 font-extrabold" style={{ fontSize: 28, letterSpacing: -0.6 }}>
        25 is for {MIN_AGE}+
      </h1>
      <p className="mt-3 text-white/80" style={{ fontSize: 15, lineHeight: 1.6 }}>
        The birthday on this account says you're under {MIN_AGE}, so you can't use 25 for now. You
        can delete your account and everything in it, or sign out. If your birthday is wrong, email{" "}
        <a href={`mailto:${PRIVACY_EMAIL}`} className="font-semibold text-white underline">
          {PRIVACY_EMAIL}
        </a>{" "}
        from the address on your account.
      </p>
      <div className="mt-6">
        <DeleteAccount />
      </div>
      <button
        onClick={() => void supabase.auth.signOut()}
        className="mt-3 w-full text-sm text-white/70 underline underline-offset-4"
      >
        Sign out
      </button>
    </Shell>
  );
}

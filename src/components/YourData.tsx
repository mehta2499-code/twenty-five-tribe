/** Privacy screen: download your data, name a nominee, contact us, read the notice. */
import { useEffect, useState } from "react";
import { Download, FileText, Mail, UserRoundCheck } from "lucide-react";
import { Sheet, Toast } from "@/components/SocialUI";
import { useSocial } from "@/lib/social";
import {
  PRIVACY_EMAIL,
  exportFileName,
  exportMyData,
  getNominee,
  removeNominee,
  saveNominee,
  type Nominee,
} from "@/lib/privacy";

function Row({
  Icon,
  title,
  note,
  onClick,
  href,
}: {
  Icon: typeof Download;
  title: string;
  note: string;
  onClick?: () => void;
  href?: string;
}) {
  const body = (
    <>
      <Icon size={20} className="shrink-0" style={{ color: "var(--accent)" }} />
      <span className="flex-1 min-w-0 text-left">
        <span className="block font-display text-cream" style={{ fontSize: 15 }}>
          {title}
        </span>
        <span
          className="block font-display italic mt-0.5"
          style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.45 }}
        >
          {note}
        </span>
      </span>
    </>
  );
  const cls = "card-editorial p-4 flex items-center gap-4 w-full mt-3";
  return href ? (
    <a
      href={href}
      target={href.startsWith("http") || href.startsWith("/") ? "_blank" : undefined}
      rel="noreferrer"
      className={cls}
    >
      {body}
    </a>
  ) : (
    <button onClick={onClick} className={cls}>
      {body}
    </button>
  );
}

export function YourData() {
  const s = useSocial();
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [nominee, setNominee] = useState<Nominee | null | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const live = s.mode === "live";
  useEffect(() => {
    if (live)
      void getNominee()
        .then(setNominee)
        .catch(() => setNominee(null));
  }, [live]);
  if (!live) return null;

  const download = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = exportFileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setToast("Downloaded. It's a JSON file with everything you've made on 25.");
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="px-6 mt-10">
      <p className="label-caps px-1">your data</p>
      <Row
        Icon={Download}
        title={busy ? "Getting your data…" : "Download my data"}
        note="Your profile, messages you sent, posts, votes and scores, as one file."
        onClick={() => void download()}
      />
      <Row
        Icon={UserRoundCheck}
        title={nominee ? `Nominee: ${nominee.name}` : "Nominee"}
        note="Someone who can ask for your data or delete your account if you die or can't act yourself."
        onClick={() => setEditing(true)}
      />
      <Row
        Icon={Mail}
        title="Questions or complaints"
        note={`${PRIVACY_EMAIL}. We reply within 90 days, usually much sooner.`}
        href={`mailto:${PRIVACY_EMAIL}`}
      />
      <Row
        Icon={FileText}
        title="Privacy notice"
        note="What 25 collects, why, and your rights."
        href="/privacy-notice"
      />
      {editing && (
        <NomineeSheet
          current={nominee ?? null}
          onClose={() => setEditing(false)}
          onSaved={(n, msg) => {
            setNominee(n);
            setEditing(false);
            setToast(msg);
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </section>
  );
}

function NomineeSheet({
  current,
  onClose,
  onSaved,
}: {
  current: Nominee | null;
  onClose: () => void;
  onSaved: (n: Nominee | null, msg: string) => void;
}) {
  const [name, setName] = useState(current?.name ?? "");
  const [contact, setContact] = useState(current?.contact ?? "");
  const [relation, setRelation] = useState(current?.relation ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const field =
    "w-full h-11 rounded-xl px-3 text-cream bg-transparent border border-[var(--border-cool)] mt-2";
  return (
    <Sheet title="Your nominee" onClose={onClose}>
      <p className="text-cool text-sm leading-relaxed">
        If you die or can't act yourself, this person can email us to get a copy of your data or
        have your account deleted. We'll ask them for proof first. They don't get into your account.
      </p>
      <input
        className={field}
        placeholder="Their name"
        value={name}
        maxLength={80}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className={field}
        placeholder="Their phone number or email"
        value={contact}
        maxLength={120}
        onChange={(e) => setContact(e.target.value)}
      />
      <input
        className={field}
        placeholder="How you know them (optional)"
        value={relation}
        maxLength={40}
        onChange={(e) => setRelation(e.target.value)}
      />
      {error && (
        <p className="text-sm mt-3" style={{ color: "var(--pink)" }} role="alert">
          {error}
        </p>
      )}
      <button
        className="btn-primary w-full mt-4"
        disabled={busy}
        onClick={() =>
          void run(async () => {
            const n = { name, contact, relation: relation || null };
            await saveNominee(n);
            onSaved(n, "Nominee saved.");
          })
        }
      >
        {busy ? "Saving…" : "Save"}
      </button>
      {current && (
        <button
          className="btn-quiet w-full mt-2"
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await removeNominee();
              onSaved(null, "Nominee removed.");
            })
          }
        >
          Remove nominee
        </button>
      )}
    </Sheet>
  );
}

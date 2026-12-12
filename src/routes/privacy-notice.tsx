/**
 * The privacy notice (India's DPDP Act 2023 and Rules 2025): what 25 collects,
 * why, who helps run it, how long it's kept, and your rights. Public, so it can
 * be read before signing up.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SeatMark } from "@/components/Logo";
import { ADULT_AGE, DATA_WE_USE, MIN_AGE, PRIVACY_EMAIL, PRIVACY_VERSION } from "@/lib/privacy";

export const Route = createFileRoute("/privacy-notice")({
  head: () => ({
    meta: [
      { title: "Privacy notice · 25" },
      { name: "description", content: "What 25 collects, why, and your rights over it." },
    ],
  }),
  component: Notice,
});

const updated = new Date(`${PRIVACY_VERSION}T00:00:00`).toLocaleDateString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="mt-10 mb-3 font-extrabold text-white"
      style={{ fontSize: 20, letterSpacing: -0.3 }}
    >
      {children}
    </h2>
  );
}
function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 text-white/80" style={{ fontSize: 15, lineHeight: 1.6 }}>
      {children}
    </p>
  );
}
const mail = (
  <a
    href={`mailto:${PRIVACY_EMAIL}`}
    className="font-semibold text-white underline underline-offset-4"
  >
    {PRIVACY_EMAIL}
  </a>
);

function Notice() {
  return (
    <main
      className="min-h-screen text-white px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16"
      style={{ background: "var(--page)" }}
    >
      <div className="mx-auto" style={{ maxWidth: 640 }}>
        <Link to="/" aria-label="25 home" className="inline-block">
          <SeatMark size={56} label="25" />
        </Link>
        <h1 className="mt-6 font-extrabold" style={{ fontSize: 32, letterSpacing: -0.8 }}>
          Privacy notice
        </h1>
        <p className="mt-2 text-white/60 text-sm">Last updated {updated}</p>
        <P>
          25 is a private app for you and the people closest to you. This notice explains, in plain
          words, what personal data we use, why, and what you can do about it. It's written for
          India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025.
        </P>

        <H>{MIN_AGE} and older only</H>
        <P>
          25 is for people {MIN_AGE} and older. We ask for your date of birth when you sign up and
          don't let anyone younger in. If we learn that an account belongs to someone under{" "}
          {MIN_AGE}, we close it and delete its data.
        </P>
        <P>
          If you're under {ADULT_AGE}, the law treats you as a child. We don't record how you use
          the app (no usage analytics), we don't show you ads, and we don't track you across other
          apps or websites.
        </P>

        <H>What we use, and why</H>
        <div
          className="mt-2 rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        >
          {DATA_WE_USE.map((d, i) => (
            <div
              key={d.what}
              className="px-4 py-3"
              style={{ background: i % 2 ? "transparent" : "rgba(255,255,255,0.04)" }}
            >
              <p className="font-semibold text-white" style={{ fontSize: 15 }}>
                {d.what}
              </p>
              <p className="text-white/70 mt-0.5" style={{ fontSize: 14, lineHeight: 1.5 }}>
                {d.why}
              </p>
            </div>
          ))}
        </div>
        <P>
          We only use your data to run 25 for you. We don't sell it, we don't show ads, and we don't
          share it with advertisers.
        </P>

        <H>Who sees what</H>
        <P>
          What you post, send or share is seen only by the people you choose: your 25, a group, or
          one person. Weekly poll votes are anonymous; someone can spend gems to see one person who
          picked them. Snaps disappear after they're viewed.
        </P>

        <H>Services that help run 25</H>
        <P>
          These companies process data for us, only to provide their service, under their own
          security and privacy terms:
        </P>
        <ul
          className="mt-3 list-disc pl-5 text-white/80 space-y-1.5"
          style={{ fontSize: 15, lineHeight: 1.55 }}
        >
          <li>Supabase: our database, sign-in and file storage.</li>
          <li>Our web hosting provider: runs the25.world.</li>
          <li>Apple and Google: deliver notifications to your phone.</li>
          <li>GIPHY: finds GIFs for the words you search (it doesn't get your name).</li>
          <li>
            Deezer and Apple iTunes: song clips and song search for games (only the search text).
          </li>
        </ul>
        <P>Some of these services may store data outside India.</P>

        <H>How long we keep it</H>
        <P>
          We keep your data while you have an account. When you delete your account, your profile,
          posts, messages, photos and everything else you made are deleted. Some security records
          (like sign-in logs) may be kept for up to a year where the law requires it, and then
          deleted.
        </P>

        <H>Your rights</H>
        <ul
          className="mt-3 list-disc pl-5 text-white/80 space-y-2"
          style={{ fontSize: 15, lineHeight: 1.55 }}
        >
          <li>
            <b className="text-white">See and download your data:</b> Profile → Privacy → Download
            my data.
          </li>
          <li>
            <b className="text-white">Correct it:</b> edit your profile, or email us.
          </li>
          <li>
            <b className="text-white">Delete it and withdraw consent:</b> Profile → Delete account
            (at the bottom). It's as easy as signing up was.
          </li>
          <li>
            <b className="text-white">Name a nominee:</b> someone who can act for you if you die or
            can't act yourself. Profile → Privacy → Nominee.
          </li>
          <li>
            <b className="text-white">Complain:</b> email {mail}. We reply within 90 days (usually
            much sooner). If you're not happy with our answer, you can complain to the Data
            Protection Board of India.
          </li>
        </ul>

        <H>Keeping it safe</H>
        <P>
          Everything travels encrypted (HTTPS). Data is locked so each person can only read what's
          meant for them, and access to our systems is limited and logged. If a breach ever affects
          your data, we'll tell you and the Data Protection Board without delay.
        </P>

        <H>Questions</H>
        <P>
          Email {mail} about anything in this notice or how your data is used. When we change this
          notice in a way that matters, we'll ask you to agree again in the app.
        </P>
      </div>
    </main>
  );
}

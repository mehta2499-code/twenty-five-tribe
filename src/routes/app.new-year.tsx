/**
 * "Our 2027": thank someone, promise someone something, and one thing for
 * yourself. ?do=thanks|promise|self writes one; ?note=<id> opens one (that's
 * where the notifications go).
 */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Heart, Users } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Glyph3D } from "@/components/Glyph3D";
import { ON_PASTEL, PASTEL } from "@/components/Pastel";
import { EmptyState, PageBand, Toast, buzz, clientOnly } from "@/components/SocialUI";
import {
  MAX,
  beforeMidnight,
  useNewYear,
  useNewYearNotes,
  type Note,
  type NoteKind,
  type Season,
} from "@/lib/newYear";
import { friendById, mutualFriends, useSocial } from "@/lib/social";

const KINDS: NoteKind[] = ["thanks", "promise", "self"];
type Search = { do?: NoteKind; note?: string };

export const Route = createFileRoute("/app/new-year")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(KINDS.includes(s.do as NoteKind) ? { do: s.do as NoteKind } : {}),
    ...(typeof s.note === "string" ? { note: s.note } : {}),
  }),
  head: () => ({ meta: [{ title: "New Year · 25" }] }),
  component: clientOnly(NewYearPage),
});

const first = (name?: string | null) => name?.split(" ")[0] ?? "Someone";
type Notes = ReturnType<typeof useNewYearNotes>;
type Say = (text: string) => void;

function NewYearPage() {
  const season = useNewYear();
  const notes = useNewYearNotes(season);
  const search = Route.useSearch();
  const [toast, setToast] = useState<string | null>(null);
  // Back to the top for each step, and fresh when a notification opens a note.
  const { refresh } = notes;
  useEffect(() => {
    document.getElementById("app-scroll")?.scrollTo(0, 0);
    if (search.note) void refresh();
  }, [search.do, search.note, refresh]);

  const year = notes.state?.year ?? season.year;
  const open = notes.state?.notes.find((n) => n.id === search.note);
  let body: ReactNode;
  if (notes.failed && !notes.state)
    body = (
      <div className="px-5 mt-8 text-center">
        <p className="meta">Couldn't load this. Check your connection.</p>
        <button className="btn-secondary mt-4 px-5" onClick={() => void refresh()}>
          Try again
        </button>
      </div>
    );
  else if (!notes.state) body = <p className="meta text-center mt-10">Loading…</p>;
  else if (search.note)
    body = open ? (
      <OpenNote key={open.id} n={open} notes={notes} season={season} say={setToast} />
    ) : (
      <Gone year={year} />
    );
  else if (search.do && season.open)
    body = <Write key={search.do} kind={search.do} notes={notes} season={season} say={setToast} />;
  else body = <Hub notes={notes} season={season} say={setToast} />;

  const title = titleFor(search, open, year, season.open);
  const sub = notes.state && subFor(search, open, season);
  return (
    <div className="pb-10">
      <PageBand title={`Our ${year}`} back />
      {(title || sub) && (
        <div className="px-5 mb-5">
          {title && (
            <h2
              className="display"
              style={{ fontSize: 30, lineHeight: 1.06, letterSpacing: "-0.02em" }}
            >
              {title}
            </h2>
          )}
          {sub && (
            <p className={title ? "mt-1.5" : ""} style={{ color: "var(--ink-2)", fontSize: 16 }}>
              {sub}
            </p>
          )}
        </div>
      )}
      {season.practice && season.open && (
        <p
          className="mx-5 mb-4 rounded-2xl px-4 py-3 font-semibold"
          style={{ background: "var(--fill)", fontSize: 14 }}
        >
          This is a try-out. Nothing you write here is sent or saved.
        </p>
      )}
      {body}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

function titleFor(s: Search, open: Note | undefined, year: number, openToWrite: boolean) {
  if (s.note && open) {
    if (open.kind === "self") return "One thing for yourself";
    const who = first(open.other_name);
    if (open.mine)
      return open.kind === "thanks" ? `Your thank-you to ${who}` : `Your promise to ${who}`;
    return open.kind === "thanks" ? `${who} wanted to thank you` : `${who} made you a promise`;
  }
  if (s.note || !openToWrite) return null;
  if (s.do === "thanks") return `Thank someone for ${year - 1}`;
  if (s.do === "promise") return "Make a promise";
  if (s.do === "self") return "One thing for yourself";
  return null;
}
function subFor(s: Search, open: Note | undefined, season: Season) {
  if (s.note) return null;
  if (!season.open) return "What you and your 25 said at New Year.";
  if (s.do === "thanks")
    return beforeMidnight(season.year)
      ? "Who made your year better? They'll get this at midnight on New Year's Eve."
      : "Who made your year better? They'll get this right away.";
  if (s.do === "promise") return "To one person. Only the two of you will see it.";
  if (s.do === "self")
    return "Your 25 can see this, and someone can offer to keep you to it. You can post it in Scenes too.";
  return "Three small things for the people who matter. Do one or do them all.";
}

/** Words on paper. */
function Paper({ children, from, tilt = 0 }: { children: ReactNode; from: string; tilt?: number }) {
  return (
    <div
      className="ny-paper"
      style={
        tilt
          ? { transform: `rotate(${tilt}deg)`, [tilt < 0 ? "marginRight" : "marginLeft"]: 20 }
          : undefined
      }
    >
      {children}
      <p className="ny-from">{from}</p>
    </div>
  );
}

function Gone({ year }: { year: number }) {
  return (
    <div className="px-5 mt-8 text-center">
      <p className="meta">This note isn't here any more.</p>
      <Link to="/app/new-year" className="btn-secondary mt-4 px-5 inline-flex">
        Open Our {year}
      </Link>
    </div>
  );
}

// ---------- The three things ----------
function Hub({ notes, season, say }: { notes: Notes; season: Season; say: Say }) {
  const s = notes.state!;
  const mine = (k: NoteKind) => s.notes.filter((n) => n.mine && n.kind === k);
  const got = s.notes.filter((n) => !n.mine);
  const self = mine("self")[0];
  const names = (k: NoteKind) => {
    const l = mine(k).map((n) => first(n.other_name));
    if (!l.length) return null;
    return `For ${l.length > 2 ? `${l[0]}, ${l[1]} and ${l.length - 2} more` : l.join(" and ")}`;
  };
  const wrote = s.notes.filter((n) => n.mine && n.kind !== "self");

  return (
    <div className="px-5">
      {season.open &&
        (mutualFriends().length ? (
          <div className="grid gap-3">
            <Step
              kind="thanks"
              tone={PASTEL.peach}
              art="chai"
              title="Thank someone"
              text={names("thanks") ?? `For something they did in ${season.year - 1}`}
              done={!!mine("thanks").length}
            />
            <Step
              kind="promise"
              tone={PASTEL.butter}
              art="whisper"
              title="Make a promise"
              text={names("promise") ?? "To one person, just between you two"}
              done={!!mine("promise").length}
            />
            <Step
              kind="self"
              tone={PASTEL.mint}
              art="sparkle"
              title="One thing for yourself"
              text={self?.body ?? "Let a friend keep you to it"}
              done={!!self}
              note={self?.id}
            />
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="This one needs your people"
            body="You can write to people you're in each other's 25 with. Add someone and it opens up."
            action={
              <Link to="/app/people" className="btn-primary px-5">
                Find your people
              </Link>
            }
          />
        ))}

      {got.length > 0 && (
        <List title="Written to you">
          {got.map((n) => (
            <Row
              key={n.id}
              n={n}
              text={
                n.kind === "thanks"
                  ? "Thanked you"
                  : n.reply
                    ? "You've both promised"
                    : "Made you a promise"
              }
            />
          ))}
        </List>
      )}
      {wrote.length > 0 && (
        <List title="Written by you">
          {wrote.map((n) => (
            <Row
              key={n.id}
              n={n}
              text={
                n.kind === "thanks"
                  ? n.delivered
                    ? n.hearted
                      ? "They loved your thank-you"
                      : "Your thank-you"
                    : "Your thank-you, arriving at midnight"
                  : n.reply
                    ? "They promised you something back"
                    : n.hearted
                      ? "They loved your promise"
                      : "Your promise"
              }
            />
          ))}
        </List>
      )}
      {self && !season.open && (
        <List title="For yourself">
          <Link to="/app/new-year" search={{ note: self.id }} className="block px-4 py-3.5">
            <p className="font-semibold">{self.body}</p>
          </Link>
        </List>
      )}
      {self && self.keepers.length > 0 && (
        <p className="meta mt-4">Keeping you to it: {self.keepers.map(first).join(", ")}</p>
      )}

      {s.circle.length > 0 && (
        <section className="mt-8" aria-label="Your 25 this year">
          <h2 className="display mb-3" style={{ fontSize: 19 }}>
            Your 25 this year
          </h2>
          <div className="grid gap-3">
            {s.circle.map((c) => (
              <div key={c.id} className="card p-4">
                <div className="flex items-center gap-3">
                  <Face id={c.who} name={c.name} size={44} />
                  <div className="min-w-0">
                    <p className="font-bold">{first(c.name)}</p>
                    <p style={{ overflowWrap: "anywhere" }}>{c.body}</p>
                  </div>
                </div>
                <button
                  className="btn-secondary w-full mt-3 gap-2"
                  aria-pressed={c.keeping}
                  onClick={() => notes.keep(c.id, !c.keeping).catch((e: Error) => say(e.message))}
                >
                  {c.keeping && <Check size={17} aria-hidden="true" />}
                  {c.keeping ? `You're keeping ${first(c.name)} to it` : "I'll keep you to it"}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {!season.open && !s.notes.length && !s.circle.length && (
        <p className="meta text-center mt-6">Nothing here yet. This opens again on 29 December.</p>
      )}
    </div>
  );
}

function Step(p: {
  kind: NoteKind;
  tone: string;
  art: "chai" | "whisper" | "sparkle";
  title: string;
  text: string;
  done: boolean;
  /** Already written: open it instead. */
  note?: string;
}) {
  return (
    <Link
      to="/app/new-year"
      search={p.note ? { note: p.note } : { do: p.kind }}
      className="flex items-center gap-3.5 rounded-[24px] p-4 active:scale-[0.99] transition-transform"
      style={{ background: p.tone, color: ON_PASTEL, minHeight: 92 }}
    >
      <span className="shrink-0 -my-2 -ml-1" aria-hidden="true">
        <Glyph3D name={p.art} size={76} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="display block" style={{ fontSize: 19, lineHeight: 1.15 }}>
          {p.title}
        </span>
        <span
          className="block font-medium mt-1"
          style={{ fontSize: 14.5, lineHeight: 1.35, opacity: 0.8, overflowWrap: "anywhere" }}
        >
          {p.text}
        </span>
      </span>
      {p.done && <Check size={22} strokeWidth={3} className="shrink-0" aria-label="Done" />}
    </Link>
  );
}

function List({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8" aria-label={title}>
      <h2 className="display mb-3" style={{ fontSize: 19 }}>
        {title}
      </h2>
      <div className="card overflow-hidden divide-y divide-[var(--line)]">{children}</div>
    </section>
  );
}
function Row({ n, text }: { n: Note; text: string }) {
  return (
    <Link
      to="/app/new-year"
      search={{ note: n.id }}
      className="flex items-center gap-3 px-4 py-3 min-h-[64px]"
    >
      <Face id={n.other!} name={n.other_name} size={40} />
      <span className="min-w-0">
        <span className="block font-bold">{first(n.other_name)}</span>
        <span className="block meta">{text}</span>
      </span>
    </Link>
  );
}
function Face({ id, name, size }: { id: string; name: string | null; size: number }) {
  const f = friendById(id);
  return (
    <Avatar
      src={f?.avatar || undefined}
      initials={f?.initials ?? (name ?? "?").slice(0, 1).toUpperCase()}
      color={f?.color}
      size={size}
    />
  );
}

// ---------- Writing one ----------
const HINT = {
  thanks: "Thank you for…",
  promise: "This year, I'll…",
  self: "This year, I want to…",
};
const ideas = (kind: NoteKind, year: number): string[] =>
  ({
    thanks: [
      "Thank you for picking up every time I called.",
      "Thank you for staying when it got hard.",
      `I laughed the most with you in ${year - 1}.`,
    ],
    promise: [
      `In ${year}, I'll call you more, not just on birthdays.`,
      "This year we're finally doing that trip.",
      "I'll stop cancelling on you.",
    ],
    self: ["Call home every Sunday.", "Sleep before 1 am.", "Finally learn to swim."],
  })[kind];

function Write({
  kind,
  notes,
  season,
  say,
}: {
  kind: NoteKind;
  notes: Notes;
  season: Season;
  say: Say;
}) {
  useSocial();
  const navigate = useNavigate();
  const all = notes.state!.notes.filter((n) => n.mine && n.kind === kind);
  const self = kind === "self" ? all[0] : undefined;
  const [to, setTo] = useState<string | null>(null);
  const [text, setText] = useState(self?.body ?? "");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const people = mutualFriends();
  const person = people.find((p) => p.id === to);
  const before = (id: string) => all.find((n) => n.other === id);
  const editing = !!self || (!!to && !!before(to));

  const choose = (id: string) => {
    const n = before(id);
    // Already sent: open it instead. A thank-you still waiting can be changed.
    if (n && (kind === "promise" || n.delivered))
      return navigate({ to: "/app/new-year", search: { note: n.id } });
    // Don't leave the last person's words in the box for the next one.
    if (n) setText(n.body);
    else if (all.some((x) => x.body === text)) setText("");
    setTo(id);
    document.getElementById("app-scroll")?.scrollTo(0, 0);
  };
  const send = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const id = await notes.send(kind, to, person?.name ?? null, text.replace(/\s+/g, " ").trim());
      buzz(30);
      if (kind === "self") {
        say(editing ? "Changed." : "Your 25 can see it now.");
      }
      navigate({ to: "/app/new-year", search: { note: id }, replace: true });
    } catch (e) {
      say((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="px-5">
      {kind !== "self" && person && (
        <div className="flex items-center gap-3 mb-5">
          <Avatar
            src={person.avatar}
            initials={person.initials}
            color={person.color}
            size={52}
            noHat
          />
          <p className="flex-1 min-w-0 truncate font-bold" style={{ fontSize: 17 }}>
            {first(person.name)}
          </p>
          <button className="btn-secondary px-5" onClick={() => setTo(null)}>
            Change
          </button>
        </div>
      )}
      {kind !== "self" && !person && (
        <div
          className="grid grid-cols-4 gap-y-3 mb-5"
          role="group"
          aria-label={kind === "thanks" ? "Who to thank" : "Who to promise"}
        >
          {people.map((p) => (
            <button
              key={p.id}
              onClick={() => choose(p.id)}
              className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl min-w-0"
            >
              <span className="relative rounded-full">
                <Avatar src={p.avatar} initials={p.initials} color={p.color} size={52} noHat />
                {before(p.id) && (
                  <span
                    className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: "var(--lime)", color: "var(--on-dark-fill)" }}
                  >
                    <Check size={13} strokeWidth={3.5} aria-label="Written" />
                  </span>
                )}
              </span>
              <span className="font-semibold truncate max-w-full px-1" style={{ fontSize: 13 }}>
                {first(p.name)}
              </span>
            </button>
          ))}
        </div>
      )}
      {(kind === "self" || person) && (
        <>
          <Paper
            from={
              kind === "self"
                ? `You, for ${season.year}`
                : person
                  ? `You, to ${first(person.name)}`
                  : ""
            }
          >
            <textarea
              ref={box}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX[kind]}
              rows={kind === "thanks" ? 4 : 3}
              placeholder={HINT[kind]}
              aria-label="Your words"
            />
          </Paper>
          {!text.trim() && (
            <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="Ideas">
              {ideas(kind, season.year).map((i) => (
                <button
                  key={i}
                  onClick={() => {
                    setText(i);
                    box.current?.focus();
                  }}
                  className="rounded-full px-4 py-2 min-h-[44px] text-left font-semibold"
                  style={{ background: "var(--fill)", fontSize: 14, lineHeight: 1.3 }}
                >
                  {i}
                </button>
              ))}
            </div>
          )}
          <button
            className="btn-primary w-full mt-5"
            disabled={busy || !text.trim() || (kind !== "self" && !person)}
            onClick={() => void send()}
          >
            {busy
              ? "Sending…"
              : editing
                ? "Save changes"
                : kind === "thanks"
                  ? beforeMidnight(season.year)
                    ? "Send at midnight"
                    : "Send thank-you"
                  : kind === "promise"
                    ? "Make this promise"
                    : "Share with my 25"}
          </button>
        </>
      )}
      {self && <TakeBack n={self} notes={notes} say={say} label="Remove it" />}
    </div>
  );
}

function TakeBack({ n, notes, say, label }: { n: Note; notes: Notes; say: Say; label: string }) {
  const navigate = useNavigate();
  const [sure, setSure] = useState(false);
  const go = async () => {
    if (!sure) return setSure(true);
    try {
      await notes.takeBack(n.id);
      say("Taken back.");
      navigate({ to: "/app/new-year", replace: true });
    } catch (e) {
      say((e as Error).message);
    }
  };
  return (
    <button
      className="w-full mt-2 min-h-[44px] font-semibold"
      style={{ color: "var(--ink-2)", fontSize: 14 }}
      onClick={() => void go()}
    >
      {sure ? "Tap again to remove it for good" : label}
    </button>
  );
}

// ---------- One note, open ----------
function OpenNote({ n, notes, season, say }: { n: Note; notes: Notes; season: Season; say: Say }) {
  const who = first(n.other_name);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (what: () => Promise<unknown>, done?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await what();
      buzz(30);
      if (done) say(done);
    } catch (e) {
      say((e as Error).message);
    }
    setBusy(false);
  };
  const both = n.kind === "promise" && !!n.reply;

  return (
    <div className="px-5">
      <div className={both ? "grid gap-3" : "ny-unfold"}>
        <Paper
          tilt={both ? -1.1 : 0}
          from={n.kind === "self" ? "You" : n.mine ? `You, to ${who}` : who}
        >
          {n.body}
        </Paper>
        {both && (
          <Paper tilt={1} from={n.mine ? `${who}, back to you` : `You, back to ${who}`}>
            {n.reply}
          </Paper>
        )}
      </div>

      {both && (
        <div className="mt-7">
          <h2 className="display" style={{ fontSize: 24, lineHeight: 1.15 }}>
            Now you've both said it.
          </h2>
          <p className="meta mt-1.5">
            {n.shared
              ? "You both said yes, so it's in Scenes."
              : n.my_yes
                ? `Only you two can see this. It goes to Scenes if ${who} says yes too.`
                : n.their_yes
                  ? `${who} would like to share this in Scenes. It only goes there if you say yes.`
                  : "Only you two can see this."}
          </p>
          {!n.shared && !n.my_yes && (
            <button
              className={`${n.their_yes ? "btn-primary" : "btn-secondary"} w-full mt-4`}
              disabled={busy}
              onClick={() =>
                void run(
                  () => notes.share(n.id),
                  n.their_yes ? "It's in Scenes." : `We've asked ${who}.`,
                )
              }
            >
              {n.their_yes ? "Yes, share it" : `Ask ${who} to share it in Scenes`}
            </button>
          )}
        </div>
      )}

      {/* Your own thing: yours to post. */}
      {n.kind === "self" && n.mine && (
        <div className="mt-6">
          <p style={{ fontSize: 16 }}>
            {n.shared
              ? "It's in Scenes, and your 25 can see it here."
              : "Your 25 can see it here, and someone can offer to keep you to it."}
          </p>
          {!n.shared && (
            <button
              className="btn-primary w-full mt-4"
              disabled={busy}
              onClick={() =>
                void run(
                  () => notes.share(n.id),
                  season.practice ? "In a real go, it's now in Scenes." : "It's in Scenes.",
                )
              }
            >
              Post it in Scenes
            </button>
          )}
          {season.open && (
            <Link
              to="/app/new-year"
              search={{ do: "self" }}
              className="btn-secondary w-full mt-3 inline-flex"
            >
              Change it
            </Link>
          )}
        </div>
      )}

      {/* Written to you, not answered yet. */}
      {!n.mine && !both && (
        <div className="mt-7">
          {n.kind === "promise" && (
            <>
              <h2 className="display mb-3" style={{ fontSize: 19 }}>
                Promise something back
              </h2>
              <Paper from={`You, back to ${who}`}>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={MAX.promise}
                  rows={2}
                  placeholder="Then I'll…"
                  aria-label="Your promise back"
                />
              </Paper>
              <button
                className="btn-primary w-full mt-4"
                disabled={busy || !text.trim()}
                onClick={() => void run(() => notes.reply(n.id, text.replace(/\s+/g, " ").trim()))}
              >
                Promise this back
              </button>
            </>
          )}
          <button
            className="btn-secondary w-full mt-3 gap-2"
            disabled={busy || n.hearted}
            onClick={() => void run(() => notes.heart(n.id), `${who} will know you loved it.`)}
          >
            <Heart
              size={18}
              aria-hidden="true"
              style={{ color: "var(--pink)", fill: n.hearted ? "var(--pink)" : "none" }}
            />
            {n.hearted ? "You sent a heart" : "Send a heart"}
          </button>
        </div>
      )}

      {/* Written by you. */}
      {n.mine && !both && n.kind !== "self" && (
        <p className="mt-6" style={{ fontSize: 16 }}>
          {!n.delivered && !season.practice
            ? `${who} gets this at midnight on New Year's Eve. Until then it's a secret.`
            : n.hearted
              ? `${who} loved this.`
              : n.kind === "promise"
                ? `${who} can read it now, and can promise you something back.`
                : beforeMidnight(season.year) && season.open
                  ? `${who} gets this at midnight on New Year's Eve. Until then it's a secret.`
                  : `${who} can read it now.`}
        </p>
      )}
      {n.other && (n.delivered || both) && friendById(n.other) && (
        <Link
          to="/app/chat/$id"
          params={{ id: n.other }}
          className="btn-secondary w-full mt-3 inline-flex"
        >
          Message {who}
        </Link>
      )}
      {n.mine && !n.delivered && season.open && (
        <Link
          to="/app/new-year"
          search={{ do: "thanks" }}
          className="btn-secondary w-full mt-3 inline-flex"
        >
          Thank someone else
        </Link>
      )}
      <Link to="/app/new-year" className="btn-secondary w-full mt-3 inline-flex">
        Open Our {season.year}
      </Link>
      {n.mine && (
        <TakeBack
          n={n}
          notes={notes}
          say={say}
          label={n.kind === "self" ? "Remove it" : "Take it back"}
        />
      )}
    </div>
  );
}

/**
 * "What would they do?": the monthly round in Weekly Polls (see
 * src/lib/friendRound.ts). First 5 questions about yourself, then 10 guesses
 * about friends, one at a time. Used full size on the Polls page and small in
 * the card pinned on top of Scenes.
 */
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Clock, Lock } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { EmojiText } from "@/components/Glyph3D";
import { Blocks, ON_PASTEL, PASTEL } from "@/components/Pastel";
import { buzz } from "@/components/SocialUI";
import { personOf } from "@/components/FeedUI";
import { refreshGems } from "@/lib/gems";
import {
  ABOUT_ME,
  BANK,
  GUESS_GEMS,
  answerAboutMe,
  ask,
  daysLeft,
  guess,
  myGuessList,
  questionsAbout,
  roundState,
  score,
  type RoundState,
} from "@/lib/friendRound";
import { _get } from "@/lib/social";
import { pollWeek } from "@/lib/polls";

const TONES = [PASTEL.lilac, PASTEL.peach, PASTEL.mint, PASTEL.sky, PASTEL.butter];
const first = (n: string) => n.split(" ")[0];

type Item =
  | { kind: "me"; q: number; i: number }
  | { kind: "guess"; q: number; i: number; id: string; name: string };

/** Everything about this round for you, and a way to answer the next question. */
export function useRound(week = pollWeek()) {
  const [s, setS] = useState<RoundState | null>(null);
  const load = useCallback(() => void roundState(week).then(setS), [week]);
  useEffect(load, [load]);
  const me = _get().me?.id ?? "me";
  const items: Item[] = [
    ...questionsAbout(me, week).map((q, i): Item => ({ kind: "me", q, i })),
    ...myGuessList(week).map(
      ({ person, q }, i): Item => ({ kind: "guess", q, i, id: person.id, name: person.name }),
    ),
  ];
  const isDone = (it: Item) =>
    !!s &&
    (it.kind === "me" ? s.mine[it.q] !== undefined : s.guesses.some((g) => g.subject === it.id));
  const done = items.filter(isDone).length;
  const current = s ? items.find((it) => !isDone(it)) : undefined;

  /** Answer the current question. For a guess: their answer, if they've given it. */
  const answer = async (it: Item, choice: number): Promise<number | null> => {
    if (it.kind === "me") {
      await answerAboutMe(it.q, choice);
      setS((x) => x && { ...x, mine: { ...x.mine, [it.q]: choice } });
      return null;
    }
    const theirs = await guess(it.id, it.q, choice);
    if (theirs === choice) void refreshGems();
    setS(
      (x) =>
        x && {
          ...x,
          guesses: [...x.guesses, { subject: it.id, q: it.q, choice, answer: theirs }],
        },
    );
    return theirs;
  };
  return { s, items, done, total: items.length, current, answer, reload: load, week };
}
type Round = ReturnType<typeof useRound>;

/** One question at a time. `small`: the card on top of Scenes. */
export function RoundCard({ round, small = false }: { round: Round; small?: boolean }) {
  const { s, current, done, total, answer, week } = round;
  const [chosen, setChosen] = useState<number | null>(null);
  // After a guess: what happened, until you tap Next.
  const [result, setResult] = useState<{ it: Item; choice: number; theirs: number | null } | null>(
    null,
  );
  const [err, setErr] = useState<string | null>(null);
  if (!s) return small ? null : <p className="meta text-center mt-10">Loading…</p>;
  const it = result?.it ?? current;
  const tone = it
    ? TONES[(it.kind === "me" ? it.i : it.i + ABOUT_ME) % TONES.length]
    : PASTEL.butter;

  const pick = async (choice: number) => {
    if (!it || chosen !== null || result) return;
    setChosen(choice);
    setErr(null);
    buzz(15);
    try {
      const theirs = await answer(it, choice);
      if (it.kind === "guess") {
        setResult({ it, choice, theirs });
        if (theirs === choice) buzz(40);
      }
    } catch (e) {
      setErr((e as Error).message);
    }
    setTimeout(() => setChosen(null), it.kind === "me" ? 500 : 0);
  };

  const header = (
    <div className="flex items-center gap-2">
      <span className="text-[11px] uppercase tracking-[0.08em] font-extrabold opacity-70 flex-1">
        🎯 What would they do? · {done}/{total}
      </span>
      {small && (
        <span className="text-[12px] font-bold opacity-70 inline-flex items-center">
          All <ChevronRight size={15} />
        </span>
      )}
    </div>
  );

  if (!it)
    return (
      <div className="rounded-[24px] p-4" style={{ background: PASTEL.butter, color: ON_PASTEL }}>
        {small ? <Link to="/app/polls">{header}</Link> : header}
        <p className="mt-2 text-[15px] font-bold">
          All done ✨ Results keep coming in as your friends answer.
          {small ? " Tap to see how you did." : ""}
        </p>
      </div>
    );

  const p = it.kind === "guess" ? personOf(it.id) : null;
  const options = BANK[it.q]?.a ?? [];
  return (
    <div
      className={small ? "rounded-[24px] p-4" : "rounded-[28px] p-5"}
      style={{ background: tone, color: ON_PASTEL }}
    >
      {small ? <Link to="/app/polls">{header}</Link> : header}
      <div key={`${it.kind}${it.q}${it.kind === "guess" ? it.id : ""}`} className="animate-soft-in">
        <div className="mt-3 flex items-center gap-2.5">
          {p ? (
            <Avatar
              src={p.avatar || undefined}
              initials={p.initials}
              color={p.color}
              size={small ? 30 : 38}
              noHat
            />
          ) : null}
          <span className="text-[12px] font-extrabold uppercase tracking-[0.06em] opacity-70">
            {it.kind === "me"
              ? `About you · ${it.i + 1} of ${ABOUT_ME}`
              : `About ${first(it.name)} · ${it.i + 1} of ${total - ABOUT_ME}`}
          </span>
        </div>
        <h2 className="display mt-2" style={{ fontSize: small ? 21 : 25, lineHeight: 1.15 }}>
          <EmojiText text={ask(it.q, it.kind === "guess" ? it.name : null)} />
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {options.map((a, k) => {
            const on = chosen === k || result?.choice === k;
            const theirs = result && result.theirs === k;
            return (
              <button
                key={k}
                onClick={() => void pick(k)}
                disabled={chosen !== null || !!result}
                className="rounded-2xl px-3 py-2.5 text-left text-[14px] font-bold leading-snug transition-transform active:scale-95"
                style={{
                  background: theirs ? "var(--lime)" : on ? "#17151F" : "rgba(255,255,255,0.5)",
                  color: on && !theirs ? "#F5F1FA" : ON_PASTEL,
                  opacity: (chosen !== null || result) && !on && !theirs ? 0.55 : 1,
                  minHeight: small ? 48 : 56,
                }}
              >
                <EmojiText text={a} />
              </button>
            );
          })}
        </div>
        {result && (
          <div className="mt-3 flex items-center gap-2">
            <p className="flex-1 text-[14px] font-bold">
              {result.theirs === null ? (
                <>
                  <Clock size={14} className="inline -mt-0.5" /> Waiting for{" "}
                  {first(it.kind === "guess" ? it.name : "")} to answer. We'll tell you.
                </>
              ) : result.theirs === result.choice ? (
                `✅ You know ${first(it.kind === "guess" ? it.name : "")}! +${GUESS_GEMS} 💎`
              ) : (
                `❌ Not quite. ${first(it.kind === "guess" ? it.name : "")} picked the green one.`
              )}
            </p>
            <button onClick={() => setResult(null)} className="btn-primary px-4 shrink-0">
              Next
            </button>
          </div>
        )}
        {err && <p className="mt-2 text-[13px] font-bold">{err}</p>}
        {!result && (
          <p className="mt-3 text-[11px] opacity-60 inline-flex items-center gap-1">
            <Lock size={11} />
            {it.kind === "me"
              ? "Be honest: your 25 are guessing this about you."
              : `${first(it.name)} never sees what you guessed. Right guesses win ${GUESS_GEMS} gems.`}
          </p>
        )}
        <div className="mt-3">
          <Blocks
            on={done}
            total={total}
            height={small ? 6 : 8}
            label={`${done} of ${total} answered`}
          />
        </div>
        {!small && (
          <p className="mt-2 text-[12px] opacity-60">
            Ends in {daysLeft(week)} {daysLeft(week) === 1 ? "day" : "days"}
          </p>
        )}
      </div>
    </div>
  );
}

/** How you did: your guesses, and how well your 25 know you. */
export function RoundResults({ s, title }: { s: RoundState; title?: string }) {
  const sc = score(s);
  if (!sc.guessed && !s.about.length && !Object.keys(s.mine).length) return null;
  return (
    <div className="mt-6">
      {title && <h3 className="label-caps mb-2">{title}</h3>}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="card p-4">
          <p className="label-caps" style={{ fontSize: 11 }}>
            You know your 25
          </p>
          <p className="display mt-1" style={{ fontSize: 28 }}>
            {sc.right}
            <span className="meta" style={{ fontSize: 15 }}>
              {" "}
              / {sc.revealed}
            </span>
          </p>
          <p className="meta" style={{ fontSize: 12 }}>
            {sc.guessed > sc.revealed
              ? `${sc.guessed - sc.revealed} still to answer`
              : "right guesses"}
          </p>
        </div>
        <div className="card p-4">
          <p className="label-caps" style={{ fontSize: 11 }}>
            Your 25 know you
          </p>
          <p className="display mt-1" style={{ fontSize: 28 }}>
            {sc.knowMe === null ? "–" : `${sc.knowMe}%`}
          </p>
          <p className="meta" style={{ fontSize: 12 }}>
            {sc.knowMeOf
              ? `${sc.knowMeOf} ${sc.knowMeOf === 1 ? "guess" : "guesses"} about you`
              : s.about.length
                ? "answer about you to see"
                : "no guesses yet"}
          </p>
        </div>
      </div>
      {s.about.length > 0 && (
        <ul className="mt-2.5 grid gap-2.5">
          {s.about.map((a) => {
            const n = a.counts.reduce((x, y) => x + y, 0);
            const mine = s.mine[a.q];
            const opts = BANK[a.q]?.a ?? [];
            const top = a.counts.indexOf(Math.max(...a.counts));
            return (
              <li key={a.q} className="card p-4">
                <p className="font-bold text-[14px] leading-snug">
                  <EmojiText text={ask(a.q, null)} />
                </p>
                <p className="meta mt-1" style={{ fontSize: 13 }}>
                  {mine === undefined ? (
                    <>
                      {n} {n === 1 ? "friend is" : "friends are"} guessing. Answer it above to find
                      out who knows you.
                    </>
                  ) : (
                    <>
                      You said <EmojiText text={opts[mine] ?? ""} />. {a.counts[mine]} of {n} got it
                      right
                      {a.counts[mine] === 0 && n > 0 ? (
                        <>
                          {" "}
                          (most guessed <EmojiText text={opts[top] ?? ""} />)
                        </>
                      ) : (
                        ""
                      )}
                      .
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {s.guesses.length > 0 && (
        <ul className="mt-2.5 grid gap-2">
          {s.guesses.map((g) => {
            const p = personOf(g.subject);
            const opts = BANK[g.q]?.a ?? [];
            return (
              <li key={g.subject} className="card px-4 py-3 flex items-center gap-3 min-w-0">
                <Avatar
                  src={p.avatar || undefined}
                  initials={p.initials}
                  color={p.color}
                  size={34}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[14px] truncate">{first(p.name)}</p>
                  <p className="meta truncate" style={{ fontSize: 12 }}>
                    You guessed <EmojiText text={opts[g.choice] ?? ""} />
                    {g.answer !== null && g.answer !== g.choice && (
                      <>
                        {" "}
                        · they said <EmojiText text={opts[g.answer] ?? ""} />
                      </>
                    )}
                  </p>
                </div>
                <span
                  className="shrink-0 text-[18px]"
                  aria-label={
                    g.answer === null ? "Waiting" : g.answer === g.choice ? "Right" : "Wrong"
                  }
                >
                  {g.answer === null ? "⏳" : g.answer === g.choice ? "✅" : "❌"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The week after a round: last round's results, at the top of Polls. */
export function LastRound({ week }: { week: string }) {
  const [s, setS] = useState<RoundState | null>(null);
  useEffect(() => void roundState(week).then(setS), [week]);
  if (!s) return null;
  return <RoundResults s={s} title="Last month's round: what would they do?" />;
}

import { BigNum, Blocks, Kicker, ON_PASTEL, PASTEL, PastelCard } from "@/components/Pastel";
import { EmojiText } from "@/components/Glyph3D";
import { Ico } from "@/components/Ico";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, Lock, Shuffle, Users, Vote } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import {
  Confetti,
  EmptyState,
  PageBand,
  Sheet,
  Toast,
  buzz,
  clientOnly,
} from "@/components/SocialUI";
import { Gem } from "@/components/Leaderboard";
import { GemChip } from "@/components/GemWallet";
import { personOf } from "@/components/FeedUI";
import { mutualFriends, timeAgo, useSocial, _get } from "@/lib/social";
import {
  PER_WEEK,
  newPollsWhen,
  myPicks,
  myVotesThisWeek,
  optionsFor,
  questionsFor,
  vote,
  type Pick,
} from "@/lib/polls";
import { REVEAL_COST, myReveals, revealVoter, useGems, type Reveal } from "@/lib/gems";
import { LastRound, RoundCard, RoundResults, useRound } from "@/components/FriendRound";
import { isRoundWeek, lastRoundWeek } from "@/lib/friendRound";

/** "tomorrow at 9 PM" / "Thursday at 9 PM": when the next polls come out. */
const newPollsIn = () => newPollsWhen();

export const Route = createFileRoute("/app/polls")({
  head: () => ({ meta: [{ title: "Polls · 25" }] }),
  component: clientOnly(Polls),
});

const TONES = [PASTEL.lilac, PASTEL.peach, PASTEL.mint, PASTEL.sky];
type Tab = "vote" | "picked";

/** Someone by id, including you. */
function who(id: string) {
  const me = _get().me;
  if (me && id === me.id) return { ...personOf("me"), name: "You" };
  return personOf(id);
}
const first = (name: string) => name.split(" ")[0];

function Polls() {
  useEffect(() => {
    try {
      localStorage.setItem("tf.seen.polls", "1");
    } catch {
      // ignore
    }
  }, []);
  useSocial();
  const [tab, setTab] = useState<Tab>(() => {
    try {
      return new URLSearchParams(window.location.search).get("tab") === "picked"
        ? "picked"
        : "vote";
    } catch {
      return "vote";
    }
  });
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const roundWeek = isRoundWeek();
  const round = useRound();
  useEffect(() => {
    if (tab === "picked" && !picks) void myPicks().then(setPicks);
  }, [tab, picks]);
  const enough = mutualFriends().length >= 2;

  return (
    <div className="pb-8">
      <PageBand
        title="Weekly Polls"
        sub={
          roundWeek
            ? "Once a month: what would your 25 do? Guess, then answer for yourself."
            : "Anonymous compliments. They'll know someone picked them, not who (unless they spend gems to see one)."
        }
        back
      />

      <div className="px-5">
        <div className="flex justify-end mb-2">
          <GemChip />
        </div>
        <div className="segmented w-full" role="group" aria-label="Polls">
          <button className="flex-1" aria-pressed={tab === "vote"} onClick={() => setTab("vote")}>
            This week{roundWeek && round.s ? ` · ${round.done}/${round.total}` : ""}
          </button>
          <button
            className="flex-1"
            aria-pressed={tab === "picked"}
            onClick={() => setTab("picked")}
          >
            Picked you
          </button>
        </div>
      </div>

      {tab === "vote" && (
        <section className="px-5 mt-5">
          {!enough ? (
            <EmptyState
              icon={Users}
              title="You need a few mutual seats"
              body="Polls pick from people you're in each other's 25 with. Get 2 or more and polls unlock."
              action={
                <Link to="/app/people" className="btn-primary px-5">
                  Find your people
                </Link>
              }
            />
          ) : roundWeek ? (
            <>
              <RoundCard round={round} />
              {round.s && <RoundResults s={round.s} title="How you're doing" />}
            </>
          ) : (
            <WeekPolls onToast={setToast} />
          )}
        </section>
      )}

      {tab === "picked" && <PickedYou picks={picks} onToast={setToast} />}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

/** The normal week: 10 questions, pick one of 4 people for each. */
function WeekPolls({ onToast }: { onToast: (t: string) => void }) {
  const [votes, setVotes] = useState<Record<string, string> | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [party, setParty] = useState(0);
  useEffect(() => void myVotesThisWeek().then(setVotes), []);
  const last = lastRoundWeek();

  const items = questionsFor().slice(0, PER_WEEK);
  const total = items.length;
  const done = votes ? items.filter((q) => votes[q]).length : 0;
  const current = votes ? items.find((q) => !votes[q]) : undefined;
  const index = current ? items.indexOf(current) : -1;
  const options = current ? optionsFor(current, shuffle) : [];

  const pick = async (id: string) => {
    if (!current || chosen) return;
    setChosen(id);
    buzz(15);
    try {
      await vote(current, id);
    } catch (e) {
      onToast((e as Error).message);
      setChosen(null);
      return;
    }
    setTimeout(() => {
      setVotes((v) => ({ ...(v ?? {}), [current]: id }));
      setChosen(null);
      setShuffle(0);
      if (done + 1 === total) {
        setParty((n) => n + 1);
        buzz(40);
      }
    }, 650);
  };

  if (!votes) return <p className="meta text-center mt-10">Loading…</p>;
  return (
    <>
      {current ? (
        <div key={current} className="animate-soft-in">
          <div
            className="rounded-[28px] p-6 pb-5 text-center"
            style={{ background: TONES[index % 4], color: ON_PASTEL }}
          >
            <p className="text-[12px] uppercase tracking-[0.08em] font-extrabold opacity-60">
              Question {index + 1} of {total}
            </p>
            <h2 className="display mt-2" style={{ fontSize: 28, lineHeight: 1.1 }}>
              <EmojiText text={current} />
            </h2>
            <div className="mt-5">
              <Blocks on={done} total={total} height={10} label={`${done} of ${total} answered`} />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {options.map((p) => {
              const on = chosen === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => pick(p.id)}
                  disabled={!!chosen}
                  className="card p-4 flex flex-col items-center gap-2 transition-transform active:scale-95"
                  style={{
                    background: on ? "var(--lime)" : undefined,
                    color: on ? "var(--on-accent)" : undefined,
                    transform: on ? "scale(1.04)" : undefined,
                    opacity: chosen && !on ? 0.5 : 1,
                  }}
                >
                  <Avatar
                    src={p.avatar || undefined}
                    initials={p.initials}
                    color={p.color}
                    size={56}
                  />
                  <span className="font-bold text-[15px] truncate max-w-full">{first(p.name)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex justify-center gap-3">
            <button
              onClick={() => setShuffle((n) => n + 1)}
              className="btn-quiet inline-flex items-center gap-1.5"
            >
              <Shuffle size={16} /> Shuffle
            </button>
          </div>
          <p className="meta text-center mt-3">
            <Ico i={Lock} size={13} /> Your pick is anonymous. They can spend gems to see one person
            who picked them.
          </p>
        </div>
      ) : (
        <div className="card p-6 text-center">
          <Vote
            size={44}
            strokeWidth={2}
            aria-hidden="true"
            className="mx-auto"
            style={{ color: "var(--lime)" }}
          />
          <p className="heading mt-3">All done this week</p>
          <p className="meta mt-1">
            {total} people just got a little dopamine because of you. New polls {newPollsIn()}.
          </p>
        </div>
      )}
      {last && <LastRound week={last} />}
      <Confetti fire={party} />
    </>
  );
}

// ---------- Picked you (+ see who for gems) ----------
function PickedYou({ picks, onToast }: { picks: Pick[] | null; onToast: (t: string) => void }) {
  const [reveals, setReveals] = useState<Reveal[]>([]);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const w = useGems();
  useEffect(
    () =>
      void myReveals()
        .then(setReveals)
        .catch(() => undefined),
    [],
  );

  const reveal = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      const r = await revealVoter(confirm);
      setReveals((x) => [
        ...x,
        { question: confirm, voter: r.voter, name: r.name, at: new Date().toISOString() },
      ]);
      buzz(30);
      onToast(`It was ${first(r.name)} 👀`);
      setConfirm(null);
    } catch (e) {
      onToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="px-5 mt-5">
      {!picks ? (
        <p className="meta text-center mt-10">Loading…</p>
      ) : picks.length === 0 ? (
        <div className="card p-6 text-center">
          <Lock
            size={44}
            strokeWidth={2}
            aria-hidden="true"
            className="mx-auto"
            style={{ color: "var(--sun)" }}
          />
          <p className="heading mt-3">Nothing yet</p>
          <p className="meta mt-1">When someone picks you in a poll, it shows up here.</p>
        </div>
      ) : (
        <>
          <PastelCard tone="rose" className="mb-4 relative overflow-hidden">
            <Kicker>Picked you</Kicker>
            <BigNum
              size={52}
              tail={picks.reduce((n, p) => n + p.picks, 0) === 1 ? "time" : "times"}
              style={{ marginTop: 8 }}
            >
              {picks.reduce((n, p) => n + p.picks, 0)}
            </BigNum>
            <p
              className="font-bold mt-1.5"
              style={{ fontSize: 13.5, opacity: 0.72, paddingRight: 70 }}
            >
              across {picks.length} question{picks.length === 1 ? "" : "s"}
            </p>
            <svg
              aria-hidden="true"
              width="84"
              height="84"
              viewBox="0 0 84 84"
              style={{ position: "absolute", right: -6, bottom: -8, transform: "rotate(10deg)" }}
            >
              <path
                d="M42 74S8 54 8 30a17 17 0 0 1 34-6 17 17 0 0 1 34 6c0 24-34 44-34 44z"
                fill="#F15B91"
              />
              <path
                d="M24 22a9 9 0 0 1 10 2"
                stroke="#fff"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                opacity=".7"
              />
            </svg>
          </PastelCard>
          <p className="meta mb-3">
            Tap <b>Who?</b> to spend {REVEAL_COST} gems and see one random person who picked you for
            it.
          </p>
          <ul className="grid gap-2.5">
            {picks.map((p, i) => {
              const seen = reveals.filter((r) => r.question === p.question);
              const more = seen.length < p.picks;
              return (
                <li
                  key={p.question}
                  className="rounded-[22px] p-4"
                  style={{ background: TONES[i % 4], color: ON_PASTEL }}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex-1 font-bold text-[15px] leading-snug">
                      <EmojiText text={p.question} />
                    </span>
                    <span className="text-right">
                      <span className="block display text-[20px]">{p.picks}×</span>
                      <span className="block text-[11px] font-bold opacity-75">
                        {timeAgo(p.at)}
                      </span>
                    </span>
                  </div>
                  {(seen.length > 0 || more) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {seen.map((r) => {
                        const f = who(r.voter);
                        return (
                          <span
                            key={r.voter}
                            className="inline-flex items-center gap-1.5 rounded-full pl-0.5 pr-2.5 py-0.5 text-[13px] font-bold"
                            style={{ background: "rgba(255,255,255,0.55)" }}
                          >
                            <Avatar
                              src={f.avatar}
                              initials={f.initials}
                              color={f.color}
                              size={22}
                            />
                            {first(f.name === "Someone" ? r.name : f.name)}
                          </span>
                        );
                      })}
                      {more && (
                        <button
                          onClick={() => setConfirm(p.question)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-extrabold"
                          style={{ background: ON_PASTEL, color: "#fff" }}
                        >
                          Who? <Gem size={13} /> {REVEAL_COST}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {confirm && (
        <Sheet title="See who picked you" onClose={() => setConfirm(null)} center>
          <p className="font-bold text-[16px]">
            <EmojiText text={confirm} />
          </p>
          <p className="meta mt-2">
            Spend {REVEAL_COST} gems to see one random person who picked you for this. You have{" "}
            {w ? w.balance : "…"}.
          </p>
          <button
            onClick={() => void reveal()}
            disabled={busy}
            className="btn-primary w-full mt-4 inline-flex items-center justify-center gap-1.5"
          >
            {busy ? (
              "Revealing…"
            ) : (
              <>
                Reveal for <Gem size={15} /> {REVEAL_COST}
              </>
            )}
          </button>
        </Sheet>
      )}
    </section>
  );
}

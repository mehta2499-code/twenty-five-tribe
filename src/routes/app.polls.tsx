import { BigNum, Blocks, Kicker, ON_PASTEL, PASTEL, PastelCard } from "@/components/Pastel";
import { EmojiText } from "@/components/Glyph3D";
import { Ico } from "@/components/Ico";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, Flag, Lock, MessageCircleQuestion, Share2, Shuffle, Users, Vote } from "lucide-react";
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
import {
  ASK_COST,
  ASK_IDEAS,
  REVEAL_COST,
  answerAsk,
  askQuestion,
  askedForMe,
  myAsks,
  myReveals,
  revealVoter,
  shareAnswer,
  sharedPeople,
  skipAsk,
  useGems,
  type AskForMe,
  type MyAsk,
  type Reveal,
} from "@/lib/gems";

/** "tomorrow at 9 PM" / "Thursday at 9 PM": when the next polls come out. */
const newPollsIn = () => newPollsWhen();

export const Route = createFileRoute("/app/polls")({
  head: () => ({ meta: [{ title: "Polls · 25" }] }),
  component: clientOnly(Polls),
});

const TONES = [PASTEL.lilac, PASTEL.peach, PASTEL.mint, PASTEL.sky];
type Tab = "vote" | "picked" | "asked";

/** Someone by id, including you. */
function who(id: string) {
  const me = _get().me;
  if (me && id === me.id) return { ...personOf("me"), name: "You" };
  return personOf(id);
}
const first = (name: string) => name.split(" ")[0];

/** One item in this week's polls: a regular question or a friend's question. */
type Item = { kind: "q"; text: string } | { kind: "ask"; ask: AskForMe };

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
      const t = new URLSearchParams(window.location.search).get("tab");
      return t === "picked" || t === "asked" ? t : "vote";
    } catch {
      return "vote";
    }
  });
  const [votes, setVotes] = useState<Record<string, string> | null>(null);
  const [asks, setAsks] = useState<AskForMe[] | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [party, setParty] = useState(0);
  const [reply, setReply] = useState("");
  const [sharing, setSharing] = useState<string | null>(null);

  useEffect(() => void myVotesThisWeek().then(setVotes), []);
  useEffect(
    () =>
      void askedForMe()
        .then(setAsks)
        .catch(() => setAsks([])),
    [],
  );
  useEffect(() => {
    if (tab === "picked" && !picks) void myPicks().then(setPicks);
  }, [tab, picks]);

  const enough = mutualFriends().length >= 2;
  // Friends' questions take the place of the last regular ones.
  const mine = asks ?? [];
  const items: Item[] = [
    ...mine.map((ask): Item => ({ kind: "ask", ask })),
    ...questionsFor()
      .slice(0, Math.max(0, PER_WEEK - mine.length))
      .map((text): Item => ({ kind: "q", text })),
  ];
  const isDone = (it: Item) =>
    it.kind === "q" ? !!votes?.[it.text] : it.ask.status === "answered";
  const keyOf = (it: Item) => (it.kind === "q" ? it.text : it.ask.id);
  const total = items.length;
  const done = votes && asks ? items.filter(isDone).length : 0;
  const current = votes && asks ? items.find((it) => !isDone(it)) : undefined;
  const index = current ? items.indexOf(current) : -1;
  const options = !current
    ? []
    : current.kind === "q"
      ? optionsFor(current.text, shuffle)
      : current.ask.options
          .filter((id) => mutualFriends().some((p) => p.id === id))
          .map((id) => ({ id, ...personOf(id) }));

  const finish = (it: Item, id: string | null) => {
    setTimeout(() => {
      if (it.kind === "q" && id) setVotes((v) => ({ ...(v ?? {}), [it.text]: id }));
      if (it.kind === "ask")
        setAsks((a) =>
          id
            ? (a ?? []).map((x) =>
                x.id === it.ask.id
                  ? { ...x, status: "answered" as const, answer: id, reply: reply.trim() || null }
                  : x,
              )
            : (a ?? []).filter((x) => x.id !== it.ask.id),
        );
      setChosen(null);
      setShuffle(0);
      setReply("");
      if (done + 1 === total && id) {
        setParty((n) => n + 1);
        buzz(40);
      }
    }, 650);
  };

  const pick = async (id: string) => {
    if (!current || chosen) return;
    setChosen(id);
    buzz(15);
    try {
      if (current.kind === "q") await vote(current.text, id);
      else await answerAsk(current.ask.id, id, reply);
    } catch (e) {
      setToast((e as Error).message);
      setChosen(null);
      return;
    }
    finish(current, id);
    if (current.kind === "ask") setToast("Sent. You can share it to Scenes below.");
  };

  const share = async (a: AskForMe) => {
    if (sharing) return;
    setSharing(a.id);
    try {
      await shareAnswer(a.id);
      setAsks((l) => (l ?? []).map((x) => (x.id === a.id ? { ...x, shared: true } : x)));
      setToast("Posted to Scenes. Who asked stays a secret 🤫");
      buzz(20);
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setSharing(null);
    }
  };
  const answered = mine.filter((a) => a.status === "answered" && a.answer);

  const skip = async (report: boolean) => {
    if (!current || current.kind !== "ask" || chosen) return;
    try {
      await skipAsk(current.ask.id, report);
      setToast(report ? "Reported. Thanks for telling us." : "Skipped.");
      finish(current, null);
    } catch (e) {
      setToast((e as Error).message);
    }
  };

  return (
    <div className="pb-8">
      <PageBand
        title="Weekly Polls"
        sub="Anonymous compliments. They'll know someone picked them, not who (unless they spend gems to see one)."
        back
      />

      <div className="px-5">
        <div className="flex justify-end mb-2">
          <GemChip />
        </div>
        <div className="segmented w-full" role="group" aria-label="Polls">
          <button className="flex-1" aria-pressed={tab === "vote"} onClick={() => setTab("vote")}>
            This week · {done}/{total}
          </button>
          <button
            className="flex-1"
            aria-pressed={tab === "picked"}
            onClick={() => setTab("picked")}
          >
            Picked you
          </button>
          <button className="flex-1" aria-pressed={tab === "asked"} onClick={() => setTab("asked")}>
            Ask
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
          ) : !votes || !asks ? (
            <p className="meta text-center mt-10">Loading…</p>
          ) : current ? (
            <div key={keyOf(current)} className="animate-soft-in">
              <div
                className="rounded-[28px] p-6 pb-5 text-center"
                style={{
                  background: current.kind === "ask" ? PASTEL.butter : TONES[index % 4],
                  color: ON_PASTEL,
                }}
              >
                <p className="text-[12px] uppercase tracking-[0.08em] font-extrabold opacity-60 inline-flex items-center gap-1.5">
                  {current.kind === "ask" ? (
                    <>
                      <Gem size={14} /> A friend asked you this
                    </>
                  ) : (
                    `Question ${index + 1} of ${total}`
                  )}
                </p>
                <h2 className="display mt-2" style={{ fontSize: 28, lineHeight: 1.1 }}>
                  <EmojiText text={current.kind === "q" ? current.text : current.ask.question} />
                </h2>
                <div className="mt-5">
                  <Blocks
                    on={items.filter(isDone).length}
                    total={items.length}
                    height={10}
                    label={`${items.filter(isDone).length} of ${items.length} answered`}
                  />
                </div>
              </div>
              {current.kind === "ask" && (
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  maxLength={120}
                  disabled={!!chosen}
                  placeholder="Add a reply (optional, only they see it)"
                  aria-label="Reply (optional)"
                  className="input w-full mt-4"
                />
              )}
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
                      <span className="font-bold text-[15px] truncate max-w-full">
                        {first(p.name)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {current.kind === "q" ? (
                <>
                  <div className="mt-4 flex justify-center gap-3">
                    <button
                      onClick={() => setShuffle((n) => n + 1)}
                      className="btn-quiet inline-flex items-center gap-1.5"
                    >
                      <Shuffle size={16} /> Shuffle
                    </button>
                  </div>
                  <p className="meta text-center mt-3">
                    <Ico i={Lock} size={13} /> Your pick is anonymous. They can spend gems to see
                    one person who picked them.
                  </p>
                </>
              ) : (
                <>
                  <div className="mt-4 flex justify-center gap-3">
                    <button onClick={() => void skip(false)} className="btn-quiet">
                      Skip
                    </button>
                    <button
                      onClick={() => void skip(true)}
                      className="btn-quiet inline-flex items-center gap-1.5"
                    >
                      <Flag size={15} /> Report
                    </button>
                  </div>
                  <p className="meta text-center mt-3">
                    <Ico i={Eye} size={13} /> The friend who asked will see who you pick. You won't
                    know who asked.
                  </p>
                </>
              )}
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
              <button onClick={() => setTab("picked")} className="btn-primary mt-4 px-5">
                See what you got picked for
              </button>
            </div>
          )}
          {answered.length > 0 && (
            <div className="mt-6">
              <h3 className="label-caps mb-2">Friends' questions you answered</h3>
              <ul className="grid grid-cols-1 gap-2.5">
                {answered.map((a) => {
                  const p = who(a.answer!);
                  return (
                    <li key={a.id} className="card p-4 flex items-center gap-3 min-w-0">
                      <Avatar src={p.avatar} initials={p.initials} color={p.color} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[14px] leading-snug">
                          <EmojiText text={a.question} />
                        </p>
                        <p className="meta mt-0.5 truncate" style={{ fontSize: 12 }}>
                          You picked {p.name === "You" ? "yourself" : first(p.name)}
                          {a.reply ? ` · "${a.reply}"` : ""}
                        </p>
                      </div>
                      {a.shared ? (
                        <span className="meta shrink-0" style={{ fontSize: 12 }}>
                          Shared
                        </span>
                      ) : (
                        <button
                          onClick={() => void share(a)}
                          disabled={sharing === a.id}
                          className="btn-quiet shrink-0 inline-flex items-center gap-1.5"
                        >
                          <Share2 size={15} /> Share
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="meta mt-2" style={{ fontSize: 12 }}>
                Sharing posts the question and your pick to Scenes. Nobody sees who asked.
              </p>
            </div>
          )}
        </section>
      )}

      {tab === "picked" && <PickedYou picks={picks} onToast={setToast} />}
      {tab === "asked" && <AskTab onToast={setToast} />}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
      <Confetti fire={party} />
    </div>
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

// ---------- Ask a friend ----------
const STATUS: Record<MyAsk["status"], string> = {
  pending: "Waiting for an answer",
  answered: "Answered",
  skipped: `Skipped · ${ASK_COST} gems back`,
  expired: `Not answered in time · ${ASK_COST} gems back`,
  reported: "Removed after a report",
};

function AskTab({ onToast }: { onToast: (t: string) => void }) {
  const [list, setList] = useState<MyAsk[] | null>(null);
  const [open, setOpen] = useState(false);
  const load = () =>
    void myAsks()
      .then(setList)
      .catch(() => setList([]));
  useEffect(load, []);
  return (
    <section className="px-5 mt-5">
      <div className="card p-5 text-center">
        <MessageCircleQuestion
          size={40}
          strokeWidth={2}
          aria-hidden="true"
          className="mx-auto"
          style={{ color: "var(--sky)" }}
        />
        <p className="heading mt-2">Ask a friend anything</p>
        <p className="meta mt-1">
          Your question replaces one of their weekly polls. They pick from 4 people you choose (you
          can be one). They never know it was you. You see who they pick.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="btn-primary mt-4 px-5 inline-flex items-center gap-1.5"
        >
          Ask a question · <Gem size={15} /> {ASK_COST}
        </button>
      </div>

      <h3 className="label-caps mt-6 mb-2">Your questions</h3>
      {!list ? (
        <p className="meta">Loading…</p>
      ) : list.length === 0 ? (
        <p className="meta">You haven't asked anyone yet.</p>
      ) : (
        <ul className="grid gap-2.5">
          {list.map((a) => {
            const t = who(a.target);
            const ans = a.answer ? who(a.answer) : null;
            return (
              <li key={a.id} className="card p-4">
                <p className="meta" style={{ fontSize: 12 }}>
                  To {first(t.name === "Someone" ? a.target_name : t.name)} ·{" "}
                  {timeAgo(Date.parse(a.created_at))}
                </p>
                <p className="font-bold text-[15px] mt-0.5">
                  <EmojiText text={a.question} />
                </p>
                {a.status === "answered" && ans ? (
                  <p className="mt-2 inline-flex items-center gap-2 font-extrabold">
                    <Avatar src={ans.avatar} initials={ans.initials} color={ans.color} size={28} />
                    {first(t.name === "Someone" ? a.target_name : t.name)} picked{" "}
                    {ans.name === "You"
                      ? "you 😳"
                      : first(ans.name === "Someone" ? (a.answer_name ?? "someone") : ans.name)}
                  </p>
                ) : (
                  <p className="meta mt-1.5">{STATUS[a.status]}</p>
                )}
                {a.status === "answered" && a.reply && (
                  <p
                    className="mt-2 rounded-[14px] px-3 py-2 text-[14px] font-semibold"
                    style={{ background: "var(--fill-2)" }}
                  >
                    “<EmojiText text={a.reply} />”
                  </p>
                )}
                {a.status === "answered" && a.shared && (
                  <p className="meta mt-1.5" style={{ fontSize: 12 }}>
                    They shared it to Scenes. You're still anonymous.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {open && (
        <AskSheet
          onClose={() => setOpen(false)}
          onSent={(name) => {
            setOpen(false);
            onToast(`Sent to ${name}. Anonymously 🤫`);
            load();
          }}
        />
      )}
    </section>
  );
}

function AskSheet({ onClose, onSent }: { onClose: () => void; onSent: (name: string) => void }) {
  const friends = mutualFriends();
  const w = useGems();
  const [target, setTarget] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [shared, setShared] = useState<string[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setShared(null);
    setChosen([]);
    if (target)
      void sharedPeople(target)
        .then(setShared)
        .catch(() => setShared([]));
  }, [target]);

  const t = target ? who(target) : null;
  const toggle = (id: string) =>
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 4 ? [...c, id] : c));
  const q = question.trim();
  const ready = !!target && q.length >= 5 && chosen.length === 4;

  const send = async () => {
    if (!ready || !target) return;
    setBusy(true);
    setError(null);
    try {
      await askQuestion(target, q, chosen);
      buzz(30);
      onSent(first(t?.name ?? "them"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title={t ? `Ask ${first(t.name)}` : "Who do you want to ask?"} onClose={onClose}>
      {!target ? (
        friends.length === 0 ? (
          <p className="meta">You need people you're in each other's 25 with.</p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {friends.map((p) => (
              <button
                key={p.id}
                onClick={() => setTarget(p.id)}
                className="card p-3 flex flex-col items-center gap-1.5 active:scale-95"
              >
                <Avatar
                  src={p.avatar || undefined}
                  initials={p.initials}
                  color={p.color}
                  size={48}
                />
                <span className="font-bold text-[13px] truncate max-w-full">{first(p.name)}</span>
              </button>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 min-w-0 [&>*]:min-w-0">
          <button onClick={() => setTarget(null)} className="btn-quiet justify-self-start text-sm">
            ← Pick someone else
          </button>

          <div>
            <label htmlFor="ask-q" className="font-extrabold">
              Your question
            </label>
            <textarea
              id="ask-q"
              value={question}
              onChange={(e) => setQuestion(e.target.value.slice(0, 80))}
              rows={2}
              placeholder="Who would you call at 3 AM?"
              className="input w-full mt-1.5"
              style={{ resize: "none" }}
            />
            <p className="meta text-right" style={{ fontSize: 11.5 }}>
              {q.length}/80
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1" data-noswipe>
              {ASK_IDEAS.map((idea) => (
                <button
                  key={idea}
                  onClick={() => setQuestion(idea)}
                  className="chip whitespace-nowrap text-[12.5px]"
                  style={{ minHeight: 30 }}
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-extrabold">
              Pick 4 options <span className="meta font-semibold">({chosen.length}/4)</span>
            </p>
            <p className="meta" style={{ fontSize: 12 }}>
              People you and {first(t?.name ?? "they")} both have. You can add yourself.
            </p>
            {!shared ? (
              <p className="meta mt-2">Loading…</p>
            ) : shared.length < 4 ? (
              <p className="meta mt-2">
                You and {first(t?.name ?? "they")} need at least 4 people in common (you count). Try
                someone else.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-4 gap-2">
                {shared.map((id) => {
                  const p = who(id);
                  const on = chosen.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => toggle(id)}
                      aria-pressed={on}
                      className="rounded-2xl p-2 flex flex-col items-center gap-1 transition-transform active:scale-95"
                      style={{
                        background: on ? "var(--lime)" : "var(--fill)",
                        color: on ? "var(--on-accent)" : undefined,
                        opacity: !on && chosen.length === 4 ? 0.45 : 1,
                      }}
                    >
                      <Avatar src={p.avatar} initials={p.initials} color={p.color} size={40} />
                      <span className="font-bold text-[12px] truncate max-w-full">
                        {first(p.name)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm font-semibold" style={{ color: "var(--pink)" }}>
              {error}
            </p>
          )}
          <button
            onClick={() => void send()}
            disabled={!ready || busy}
            className="btn-primary w-full inline-flex items-center justify-center gap-1.5"
          >
            {busy ? (
              "Sending…"
            ) : (
              <>
                Ask anonymously · <Gem size={15} /> {ASK_COST}
              </>
            )}
          </button>
          <p className="meta text-center" style={{ fontSize: 12 }}>
            You have {w ? w.balance : "…"} gems. If they skip it or don't answer this week, you get
            the {ASK_COST} back.
          </p>
        </div>
      )}
    </Sheet>
  );
}

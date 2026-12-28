/**
 * Deep Cut, the fourth daily game: five open prompts ("Name a Shah Rukh Khan
 * movie"), 20 seconds each. Rarer answers score more, and one nobody else in
 * your 25 gave earns a bonus. An answer that isn't recognised can be retried
 * while there's time left.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, SkipForward, X } from "lucide-react";
import { GameArt } from "@/components/GameArt";
import { buzz } from "@/components/SocialUI";
import { sfx } from "@/lib/sfx";
import { track } from "@/lib/track";
import { useDoing } from "@/lib/status";
import { cutRanking, cutScoreOf, saveCut, today, useDaily } from "@/lib/daily";
import {
  CUT_PROMPTS,
  CUT_SECONDS,
  TIER_LOOK,
  TIER_POINTS,
  UNIQUE_BONUS,
  answersFor,
  match,
  promptsFor,
  closeAnswers,
  type CutAnswer,
} from "@/lib/deepcut";
import { loadMore } from "@/lib/deepcutMore";

const LIME = "#B8F25C";
const BG =
  "radial-gradient(120% 70% at 50% -10%, #7C5CE055 0%, transparent 60%), linear-gradient(180deg, #121019 0%, #09080D 100%)";

/** Progress through today's prompts, kept on this phone so leaving doesn't lose it. */
type Progress = { i: number; got: (CutAnswer | null)[]; misses: string[] };
const progressKey = (day: string) => `tf.cut.${day}`;
function readProgress(day: string): Progress | null {
  try {
    const raw = localStorage.getItem(progressKey(day));
    return raw ? (JSON.parse(raw) as Progress) : null;
  } catch {
    return null;
  }
}
function writeProgress(day: string, p: Progress) {
  try {
    localStorage.setItem(progressKey(day), JSON.stringify(p));
  } catch {
    // ignore
  }
}

export function DeepCutDaily({ onClose }: { onClose: () => void }) {
  const day = today();
  useDoing({ doing: "game", detail: "Deep Cut", ref: "daily:deepcut" });
  const prompts = useMemo(() => promptsFor(day), [day]);
  const d = useDaily();
  const mine = d.cuts[day]?.me;
  const [prog, setProg] = useState<Progress | null>(() => readProgress(day));
  const [err, setErr] = useState<string | null>(null);
  const saving = useRef(false);

  // The day's full answer lists. On a very slow connection the game goes ahead
  // after a few seconds and they join in when they arrive.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    const go = () => on && setReady(true);
    const t = setTimeout(go, 5000);
    void loadMore(prompts).then(go);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [prompts]);

  const finish = (p: Progress) => {
    if (saving.current) return;
    saving.current = true;
    const picks = p.got.map((a) => a?.key ?? "");
    const base = p.got.reduce((n, a) => n + (a ? TIER_POINTS[a.tier] : 0), 0);
    void saveCut(day, { picks, base }, p.misses).catch((e) => {
      saving.current = false;
      setErr((e as Error).message);
    });
  };

  // Left in the middle last time: the prompt you were on counts as no answer.
  useEffect(() => {
    if (mine || !prog) return;
    if (prog.got.length >= CUT_PROMPTS) finish(prog);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = () => {
    track("game_started", { game: "deep_cut", daily: true });
    const p: Progress = prog ?? { i: 0, got: [], misses: [] };
    setProg(p);
    writeProgress(day, p);
  };

  const answered = (a: CutAnswer | null, misses: string[]) => {
    setProg((cur) => {
      const base = cur ?? { i: 0, got: [], misses: [] };
      const next: Progress = {
        i: base.got.length + 1,
        got: [...base.got, a],
        misses: [...base.misses, ...misses].slice(0, 25),
      };
      writeProgress(day, next);
      if (next.got.length >= CUT_PROMPTS) finish(next);
      return next;
    });
  };

  const playing = !mine && prog && prog.got.length < CUT_PROMPTS;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: BG }}>
      <div className="mx-auto w-full max-w-md px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col min-h-full">
        <header className="flex items-center justify-between">
          <span className="label-caps">deep cut</span>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            <X size={22} />
          </button>
        </header>
        {!ready && (playing || mine || prog) ? (
          <p className="meta flex-1 flex items-center justify-center" role="status">
            Loading…
          </p>
        ) : playing ? (
          <Round
            key={prog.got.length}
            n={prog.got.length}
            prompt={prompts[prog.got.length]}
            onDone={answered}
          />
        ) : mine || (prog && prog.got.length >= CUT_PROMPTS) ? (
          <Results
            day={day}
            got={prog?.got ?? null}
            prompts={prompts}
            onClose={onClose}
            err={err}
          />
        ) : (
          <Intro onStart={start} />
        )}
      </div>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center">
      <GameArt kind="deepcut" size={96} />
      <p className="font-black mt-4" style={{ fontSize: 30, color: "#fff" }}>
        Deep Cut
      </p>
      <p className="mt-2 max-w-[300px]" style={{ color: "rgba(255,255,255,0.75)" }}>
        Five prompts, {CUT_SECONDS} seconds each. Type any answer that fits. The less obvious it is,
        the more it's worth.
      </p>
      <div className="mt-6 w-full grid grid-cols-2 gap-2 text-left">
        {(["common", "rare", "epic"] as const).map((t) => (
          <TierRow key={t} color={TIER_LOOK[t].color} label={TIER_LOOK[t].label}>
            {TIER_POINTS[t]}
          </TierRow>
        ))}
        <TierRow color={TIER_LOOK.unique.color} label="One of 25">
          +{UNIQUE_BONUS}
        </TierRow>
      </div>
      <p className="mt-3 meta" style={{ fontSize: 12.5 }}>
        One of 25: nobody else in your 25 said it. One go a day.
      </p>
      <button
        onClick={onStart}
        className="mt-8 w-full rounded-2xl font-black flex items-center justify-center gap-2"
        style={{ background: LIME, color: "#14200A", minHeight: 54, fontSize: 17 }}
      >
        Start <ArrowRight size={18} strokeWidth={3} />
      </button>
    </div>
  );
}

function TierRow({
  color,
  label,
  children,
}: {
  color: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between rounded-xl px-3 py-2.5"
      style={{ background: "rgba(255,255,255,0.06)", border: `1.5px solid ${color}55` }}
    >
      <span className="font-bold" style={{ color, fontSize: 14 }}>
        {label}
      </span>
      <span className="font-black tabular-nums" style={{ color: "#fff", fontSize: 15 }}>
        {children}
      </span>
    </div>
  );
}

/** One prompt: a 20-second clock and a box to type in. */
function Round({
  n,
  prompt,
  onDone,
}: {
  n: number;
  prompt: ReturnType<typeof promptsFor>[number];
  onDone: (a: CutAnswer | null, misses: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(CUT_SECONDS * 1000);
  const [nope, setNope] = useState<string | null>(null);
  const [got, setGot] = useState<CutAnswer | null>(null);
  const misses = useRef<string[]>([]);
  const done = useRef(false);
  /** Set once an answer is accepted, so the clock running out doesn't undo it. */
  const locked = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const end = (a: CutAnswer | null) => {
    if (done.current) return;
    done.current = true;
    onDone(a, misses.current);
  };

  useEffect(() => {
    const t0 = Date.now();
    const t = setInterval(() => {
      const l = CUT_SECONDS * 1000 - (Date.now() - t0);
      setLeft(Math.max(0, l));
      if (l <= 0) {
        clearInterval(t);
        if (!locked.current) {
          sfx.bad();
          end(null);
        }
      }
    }, 100);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => input.current?.focus(), []);

  // Only after a wrong answer that was very nearly right: "Did you mean…?"
  const [hints, setHints] = useState<CutAnswer[]>([]);
  const submit = (chosen?: CutAnswer) => {
    const s = text.trim();
    if ((!s && !chosen) || locked.current) return;
    const a = chosen ?? match(prompt, s);
    if (a) {
      locked.current = true;
      setGot(a);
      sfx[a.tier === "common" ? "good" : "win"]();
      buzz(a.tier === "common" ? 12 : 30);
      setTimeout(() => end(a), 1100);
    } else {
      sfx.bad();
      buzz(40);
      setNope(s);
      if (misses.current.length < 5) misses.current.push(`${n}|${s.slice(0, 80)}`);
      // Keep the text when it was nearly an answer (to fix or pick); else clear it.
      const close = closeAnswers(prompt, s);
      setHints(close);
      if (!close.length) setText("");
      input.current?.focus();
    }
  };

  const pct = left / (CUT_SECONDS * 1000);
  const look = got ? TIER_LOOK[got.tier] : null;
  return (
    <div className="flex-1 flex flex-col pt-4">
      <div className="flex items-center gap-1.5" aria-label={`Prompt ${n + 1} of ${CUT_PROMPTS}`}>
        {Array.from({ length: CUT_PROMPTS }, (_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full"
            style={{ background: i <= n ? "#B79CF2" : "rgba(255,255,255,0.14)" }}
          />
        ))}
      </div>
      <p className="meta mt-6 font-bold" style={{ fontSize: 13 }}>
        {n + 1} of {CUT_PROMPTS}
      </p>
      <h1 className="mt-1 text-cream" style={{ fontSize: 30, lineHeight: 1.1, color: "#fff" }}>
        {prompt.q}
      </h1>
      <div
        className="mt-6 h-2 rounded-full overflow-hidden"
        style={{ background: "rgba(255,255,255,0.1)" }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct * 100}%`,
            background: pct > 0.3 ? LIME : "#FF8A98",
            transition: "width 100ms linear",
          }}
        />
      </div>
      <p
        className="mt-1.5 text-right tabular-nums font-bold"
        style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}
      >
        {Math.ceil(left / 1000)}s
      </p>

      {got && look ? (
        <div
          className="mt-6 rounded-2xl px-4 py-5 text-center"
          style={{ background: `${look.color}22`, border: `2px solid ${look.color}` }}
          role="status"
        >
          <p className="font-black" style={{ fontSize: 22, color: "#fff" }}>
            {got.name}
          </p>
          <p className="mt-1 font-extrabold" style={{ color: look.color, fontSize: 15 }}>
            {look.label} · +{TIER_POINTS[got.tier]}
          </p>
        </div>
      ) : (
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="flex gap-2">
            <input
              ref={input}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setNope(null);
                setHints([]);
              }}
              maxLength={80}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Type an answer"
              aria-label="Your answer"
              className="flex-1 min-w-0 rounded-2xl px-4 font-semibold outline-none"
              style={{
                minHeight: 54,
                fontSize: 17,
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                border: `2px solid ${nope ? "#FF8A98" : "rgba(255,255,255,0.16)"}`,
              }}
            />
            <button
              type="submit"
              aria-label="Submit answer"
              className="shrink-0 w-[54px] rounded-2xl flex items-center justify-center"
              style={{ background: LIME, color: "#14200A" }}
            >
              <ArrowRight size={22} strokeWidth={3} />
            </button>
          </div>
          <p
            className="mt-2 min-h-[20px]"
            style={{ fontSize: 13.5, color: "#FF8A98" }}
            aria-live="polite"
          >
            {nope
              ? hints.length
                ? `"${nope}" isn't on our list. Did you mean one of these?`
                : `"${nope}" isn't on our list. Try another.`
              : ""}
          </p>
          {hints.length > 0 && (
            <ul className="flex flex-wrap gap-2 mt-1" aria-label="Suggestions">
              {hints.map((h) => (
                <li key={h.key}>
                  <button
                    type="button"
                    // Keep the keyboard up: pick without the box losing focus first.
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => submit(h)}
                    className="rounded-full px-3.5 py-2 font-bold text-left active:opacity-80"
                    style={{
                      fontSize: 14.5,
                      color: "#fff",
                      background: "rgba(183,156,242,0.16)",
                      border: "1.5px solid rgba(183,156,242,0.55)",
                    }}
                  >
                    {h.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => {
              locked.current = true;
              end(null);
            }}
            className="mt-4 mx-auto flex items-center gap-1.5 font-bold"
            style={{ color: "rgba(255,255,255,0.55)", fontSize: 14 }}
          >
            <SkipForward size={15} /> Skip
          </button>
        </form>
      )}
    </div>
  );
}

/** Your five answers, what each scored, and who else in your 25 said the same. */
function Results({
  day,
  got,
  prompts,
  onClose,
  err,
}: {
  day: string;
  got: (CutAnswer | null)[] | null;
  prompts: ReturnType<typeof promptsFor>;
  onClose: () => void;
  err: string | null;
}) {
  const d = useDaily();
  const mine = d.cuts[day]?.me;
  const picks = mine?.picks ?? got?.map((a) => a?.key ?? "") ?? [];
  const others = Object.entries(d.cuts[day] ?? {}).filter(([id]) => id !== "me");
  const score =
    cutScoreOf(d, day, "me") ?? (got ?? []).reduce((n, a) => n + (a ? TIER_POINTS[a.tier] : 0), 0);
  const me = cutRanking(d, day).find((r) => r.id === "me");
  return (
    <div className="flex-1 flex flex-col pt-4">
      <div className="text-center">
        <p className="meta font-bold" style={{ fontSize: 13 }}>
          Your score
        </p>
        <p className="display" style={{ fontSize: 64, color: LIME, lineHeight: 1.05 }}>
          {score}
        </p>
        <p style={{ color: "rgba(255,255,255,0.7)" }}>
          out of {CUT_PROMPTS * (TIER_POINTS.epic + UNIQUE_BONUS)}
          {me && me.score != null ? ` · #${me.rank} in your 25 today` : ""}
        </p>
      </div>
      <ul className="mt-6 space-y-2">
        {prompts.map((p, i) => {
          const key = picks[i] ?? "";
          const a = key ? (answersFor(p).find((x) => x.key === key) ?? got?.[i]) : null;
          const same = key ? others.filter(([, r]) => r.picks[i] === key).length : 0;
          const look = a ? TIER_LOOK[a.tier] : TIER_LOOK.miss;
          return (
            <li
              key={i}
              className="rounded-2xl px-3.5 py-3"
              style={{
                background: "rgba(255,255,255,0.06)",
                borderLeft: `4px solid ${look.color}`,
              }}
            >
              <p className="meta truncate" style={{ fontSize: 12.5 }}>
                {p.q}
              </p>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <span className="font-extrabold truncate" style={{ color: "#fff", fontSize: 16 }}>
                  {a ? a.name : "No answer"}
                </span>
                {a && (
                  <span
                    className="shrink-0 font-black tabular-nums"
                    style={{ color: look.color, fontSize: 14 }}
                  >
                    +{TIER_POINTS[a.tier] + (same ? 0 : UNIQUE_BONUS)}
                  </span>
                )}
              </div>
              {a && (
                <p className="mt-0.5 font-bold" style={{ fontSize: 12.5 }}>
                  <span style={{ color: look.color }}>{look.label}</span>
                  <span style={{ color: "rgba(255,255,255,0.5)" }}> · </span>
                  {same ? (
                    <span style={{ color: "rgba(255,255,255,0.6)" }}>
                      {same} more in your 25 said it
                    </span>
                  ) : (
                    <span style={{ color: TIER_LOOK.unique.color }}>One of 25 so far</span>
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {err && (
        <p className="mt-3 text-center" style={{ color: "#FF8A98", fontSize: 14 }}>
          {err}
        </p>
      )}
      <p className="meta text-center mt-4" style={{ fontSize: 12.5 }}>
        "One of 25" can change as the rest of your 25 play today.
      </p>
      <button
        onClick={onClose}
        className="mt-5 w-full rounded-2xl font-black"
        style={{ background: LIME, color: "#14200A", minHeight: 54 }}
      >
        See today's board
      </button>
    </div>
  );
}

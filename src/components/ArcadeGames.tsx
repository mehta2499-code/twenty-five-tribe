import { ARCADE_META } from "@/lib/arcadeMeta";
import { useDoing } from "@/lib/status";
import { shuffle } from "@/lib/utils";
import { sfx, useGameMusic } from "@/lib/sfx";
import { SoundToggle } from "@/components/SoundToggle";
import { Glyph3D } from "@/components/Glyph3D";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import {
  Brain,
  Calculator,
  Eye,
  Palette,
  Repeat,
  Target,
  Timer,
  X,
  type LucideIcon,
  Hourglass,
  Piano,
  Layers,
  ArrowBigUp,
  Hash,
  Car,
  Coffee,
  Thermometer,
  AudioWaveform,
} from "lucide-react";
import { oneTo25Time, pitchShow } from "@/lib/arcadeScore";

// The bigger games load when one is opened, so pages that only list the games
// (Home, a seat, results) stay light.
const more = () => import("@/components/DailyMore");
const later = (
  name:
    | "TileDash"
    | "StackUp"
    | "ArrowSwipe"
    | "OneTo25"
    | "RickshawRun"
    | "ChaiCatch"
    | "HotOrCold"
    | "PerfectPitch",
) => lazy(() => more().then((m) => ({ default: m[name] })));
const TileDash = later("TileDash");
const StackUp = later("StackUp");
const ArrowSwipe = later("ArrowSwipe");
const OneTo25 = later("OneTo25");
const RickshawRun = later("RickshawRun");
const ChaiCatch = later("ChaiCatch");
const HotOrCold = later("HotOrCold");
const PerfectPitch = later("PerfectPitch");
import { Sec25Round, secOff } from "@/components/Sec25";
import { BeginTry, useBeginTry } from "@/lib/beginTry";
import { Confetti, FriendPicker, Toast, buzz } from "@/components/SocialUI";
import { GameArt } from "@/components/GameArt";
import { friendById, social } from "@/lib/social";
import {
  TRIES,
  best,
  dayRanking,
  finishTry,
  loadRecords,
  startTry,
  today,
  useDaily,
  type ArcadeRecords,
  type DailyId,
} from "@/lib/daily";

type RoundProps = { onFinish: (score: number) => void; onClose: () => void };

export const GAMES: Record<
  DailyId,
  {
    name: string;
    emoji: string;
    Icon: LucideIcon;
    tone: string;
    blurb: string;
    how: string;
    unit: string;
    /** How a score reads, when it isn't just the number (25 Sec: "0.347s off"). */
    show?: (score: number) => string;
    /** Has its own Start (or "tap to start"): the try counts from there, not from Play. */
    ownStart?: true;
    Round: React.ComponentType<RoundProps>;
  }
> = {
  "tap-rush": {
    ...ARCADE_META["tap-rush"],
    Icon: Target,
    Round: TapRush,
  },
  "quick-math": {
    ...ARCADE_META["quick-math"],
    Icon: Calculator,
    Round: QuickMath,
  },
  "colour-clash": {
    ...ARCADE_META["colour-clash"],
    Icon: Palette,
    Round: ColourClash,
  },
  "pair-up": {
    ...ARCADE_META["pair-up"],
    Icon: Brain,
    Round: PairUp,
  },
  "odd-one-out": {
    ...ARCADE_META["odd-one-out"],
    Icon: Eye,
    Round: OddOneOut,
  },
  pattern: {
    ...ARCADE_META["pattern"],
    Icon: Repeat,
    Round: Pattern,
  },
  reflex: {
    ...ARCADE_META["reflex"],
    Icon: Timer,
    Round: Reflex,
  },
  sec25: {
    ...ARCADE_META["sec25"],
    Icon: Hourglass,
    show: secOff,
    Round: Sec25Round,
  },
  "tile-dash": {
    ...ARCADE_META["tile-dash"],
    Icon: Piano,
    Round: TileDash,
  },
  "stack-up": {
    ...ARCADE_META["stack-up"],
    Icon: Layers,
    Round: StackUp,
  },
  "arrow-swipe": {
    ...ARCADE_META["arrow-swipe"],
    Icon: ArrowBigUp,
    Round: ArrowSwipe,
  },
  "one-to-25": {
    ...ARCADE_META["one-to-25"],
    Icon: Hash,
    show: oneTo25Time,
    Round: OneTo25,
  },
  rickshaw: {
    ...ARCADE_META["rickshaw"],
    Icon: Car,
    Round: RickshawRun,
  },
  "chai-catch": {
    ...ARCADE_META["chai-catch"],
    Icon: Coffee,
    Round: ChaiCatch,
  },
  "hot-cold": {
    ...ARCADE_META["hot-cold"],
    Icon: Thermometer,
    Round: HotOrCold,
  },
  pitch: {
    ...ARCADE_META["pitch"],
    Icon: AudioWaveform,
    show: pitchShow,
    Round: PerfectPitch,
  },
};

/** A daily score as it should read. */
export const showScore = (id: DailyId, n: number) => GAMES[id].show?.(n) ?? String(n);

// ---------- Shared pieces ----------

function GameFrame({
  title,
  score,
  stat,
  onClose,
  children,
}: {
  title: string;
  score: number | string;
  stat: { label: string; value: number | string; warn?: boolean };
  onClose: () => void;
  children: React.ReactNode;
}) {
  useGameMusic();
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background animate-soft-in">
      <div className="mx-auto w-full max-w-md flex flex-col h-full px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        <header className="flex items-center justify-between">
          <span className="label-caps">{title}</span>
          <span className="flex items-center gap-1">
            <SoundToggle />
            <button onClick={onClose} aria-label="Close game" className="text-cool">
              <X size={22} />
            </button>
          </span>
        </header>
        <div className="flex items-end justify-between mt-6">
          <div>
            <p className="label-caps">score</p>
            <p
              className="font-display text-cream tabular-nums"
              style={{ fontSize: 44, lineHeight: 1 }}
            >
              {score}
            </p>
          </div>
          <div className="text-right">
            <p className="label-caps">{stat.label}</p>
            <p
              className="font-display tabular-nums"
              style={{
                fontSize: 44,
                lineHeight: 1,
                color: stat.warn ? "var(--pink)" : "var(--ink)",
              }}
            >
              {stat.value}
            </p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const ended = useRef(false);
  // Counted against the clock, not ticks: no drift, and leaving the app
  // doesn't pause it (no extra thinking time).
  const endAt = useRef(0);
  useEffect(() => {
    if (!running || ended.current) return;
    if (!endAt.current) endAt.current = Date.now() + seconds * 1000;
    const tick = () => {
      const n = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(n);
      if (n <= 0 && !ended.current) {
        ended.current = true;
        onEnd();
      }
    };
    tick();
    const t = setInterval(tick, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return left;
}

/** Calls onFinish once, a beat after the round ends. */
function useFinish(over: boolean, score: number, onFinish: (n: number) => void) {
  const done = useRef(false);
  useEffect(() => {
    if (!over || done.current) return;
    done.current = true;
    const t = setTimeout(() => onFinish(score), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);
}

function TimeUp() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <p className="display pop" style={{ fontSize: 56 }}>
        Time! ⏰
      </p>
    </div>
  );
}

// ---------- Tap Rush ----------
function TapRush({ onFinish, onClose }: RoundProps) {
  const begin = useBeginTry();
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const left = useCountdown(20, started && !over, () => setOver(true));
  useFinish(over, score, onFinish);

  const hit = () => {
    if (over) return;
    if (!started) {
      setStarted(true);
      begin();
    }
    sfx.pop(score);
    setScore((n) => n + 1);
    setPos({ x: 10 + Math.random() * 80, y: 10 + Math.random() * 80 });
  };

  return (
    <GameFrame
      title="tap rush"
      score={score}
      stat={{ label: "time", value: left, warn: left <= 5 }}
      onClose={onClose}
    >
      {over ? (
        <TimeUp />
      ) : (
        <div className="relative flex-1 mt-6 rounded-3xl table-felt overflow-hidden">
          {!started && (
            <p className="absolute inset-x-0 top-6 text-center text-cool font-semibold">
              Tap the dot to start.
            </p>
          )}
          <button
            onPointerDown={hit}
            aria-label="Target"
            className="absolute rounded-full animate-ember-pulse"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              width: 64,
              height: 64,
              transform: "translate(-50%,-50%)",
              background: "radial-gradient(circle, #fff 0%, var(--lime) 45%, #6E9A2A 100%)",
              border: "var(--bd)",
            }}
          />
        </div>
      )}
    </GameFrame>
  );
}

// ---------- Quick Maths ----------
function makeQuestion() {
  const op = Math.random() < 0.6 ? "+" : "×";
  const a = op === "+" ? 5 + Math.floor(Math.random() * 60) : 2 + Math.floor(Math.random() * 11);
  const b = op === "+" ? 5 + Math.floor(Math.random() * 60) : 2 + Math.floor(Math.random() * 11);
  const answer = op === "+" ? a + b : a * b;
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(answer + (Math.floor(Math.random() * 11) - 5 || 7));
  // A fair shuffle: the right answer can be in any of the four spots.
  return { text: `${a} ${op} ${b}`, answer, options: shuffle([...opts]) };
}

function QuickMath({ onFinish, onClose }: RoundProps) {
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(makeQuestion);
  const [flash, setFlash] = useState<"right" | "wrong" | null>(null);
  // A wrong answer costs a point and a short pause, so tapping blindly doesn't pay.
  const [locked, setLocked] = useState(false);
  const left = useCountdown(30, !over, () => setOver(true));
  useFinish(over, score, onFinish);

  const pick = (n: number) => {
    if (locked) return;
    const right = n === q.answer;
    if (right) {
      sfx.good();
      setScore((s) => s + 1);
    } else {
      sfx.bad();
      buzz(30);
      setScore((s) => Math.max(0, s - 1));
      setLocked(true);
      setTimeout(() => setLocked(false), 600);
    }
    setFlash(right ? "right" : "wrong");
    setTimeout(() => setFlash(null), right ? 250 : 600);
    setQ(makeQuestion());
  };

  return (
    <GameFrame
      title="quick maths"
      score={score}
      stat={{ label: "time", value: left, warn: left <= 5 }}
      onClose={onClose}
    >
      {over ? (
        <TimeUp />
      ) : (
        <div className="flex-1 flex flex-col justify-center">
          <p
            className="display text-center tabular-nums"
            style={{
              fontSize: 56,
              transition: "color 200ms",
              color:
                flash === "right"
                  ? "var(--lime)"
                  : flash === "wrong"
                    ? "var(--pink)"
                    : "var(--ink)",
            }}
          >
            {q.text}
          </p>
          <div className="grid grid-cols-2 gap-3 mt-10">
            {q.options.map((n) => (
              <button
                key={n}
                onClick={() => pick(n)}
                disabled={locked}
                className="card py-5 display tabular-nums active:scale-95 transition disabled:opacity-40"
                style={{ fontSize: 26 }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </GameFrame>
  );
}

// ---------- Colour Clash ----------
const CLASH_COLOURS = [
  { name: "Red", value: "#F15B91" },
  { name: "Blue", value: "#77B9E8" },
  { name: "Yellow", value: "#F4C96B" },
  { name: "Green", value: "#C1EF62" },
];

function clashRound() {
  const word = CLASH_COLOURS[Math.floor(Math.random() * CLASH_COLOURS.length)];
  const match = Math.random() < 0.5;
  const ink = match ? word : CLASH_COLOURS.filter((c) => c !== word)[Math.floor(Math.random() * 3)];
  return { word: word.name, ink: ink.value, match };
}

function ColourClash({ onFinish, onClose }: RoundProps) {
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(clashRound);
  const [flash, setFlash] = useState<"right" | "wrong" | null>(null);
  const [locked, setLocked] = useState(false);
  const left = useCountdown(30, !over, () => setOver(true));
  useFinish(over, score, onFinish);

  const answer = (saysMatch: boolean) => {
    if (locked) return;
    const right = saysMatch === q.match;
    if (right) {
      sfx.good();
      setScore((n) => n + 1);
    } else {
      sfx.bad();
      // Wrong costs a point and a short pause, so mashing one button doesn't pay.
      buzz(30);
      setScore((n) => Math.max(0, n - 1));
      setLocked(true);
      setTimeout(() => setLocked(false), 500);
    }
    setFlash(right ? "right" : "wrong");
    setTimeout(() => setFlash(null), 220);
    setQ(clashRound());
  };

  return (
    <GameFrame
      title="colour clash"
      score={score}
      stat={{ label: "time", value: left, warn: left <= 5 }}
      onClose={onClose}
    >
      {over ? (
        <TimeUp />
      ) : (
        <div className="flex-1 flex flex-col justify-center">
          <p className="text-center meta">Does the word match the colour it's written in?</p>
          <div
            className="mt-6 card flex items-center justify-center"
            style={{
              minHeight: 180,
              borderColor:
                flash === "right" ? "var(--lime)" : flash === "wrong" ? "var(--pink)" : undefined,
            }}
          >
            <span
              className="display"
              style={{ fontSize: 64, color: q.ink }}
              aria-label={`The word ${q.word} written in a colour`}
            >
              {q.word}
            </span>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button
              onClick={() => answer(false)}
              disabled={locked}
              className="btn-secondary disabled:opacity-40"
              style={{ minHeight: 64, fontSize: 18 }}
            >
              No match
            </button>
            <button
              onClick={() => answer(true)}
              disabled={locked}
              className="btn-primary disabled:opacity-40"
              style={{ minHeight: 64, fontSize: 18 }}
            >
              Match
            </button>
          </div>
        </div>
      )}
    </GameFrame>
  );
}

// ---------- Pair Up ----------
const PAIR_FACES = ["🍕", "🐶", "🫖", "🎬", "🌶️", "🏖️", "🦉", "🎧"];

function deal() {
  return [...PAIR_FACES, ...PAIR_FACES]
    .map((face, i) => ({ id: i, face, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort);
}

function PairUp({ onFinish, onClose }: RoundProps) {
  const begin = useBeginTry();
  const [cards] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const left = useCountdown(60, started && !over, () => setOver(true));
  const pairsScore = found.length * 10;
  const score = finalScore ?? pairsScore;
  useFinish(over, score, onFinish);

  useEffect(() => {
    if (found.length === PAIR_FACES.length && !over) {
      setFinalScore(pairsScore + left);
      setOver(true);
    }
  }, [found.length, over, pairsScore, left]);

  const flip = (i: number) => {
    if (over || open.includes(i) || found.includes(cards[i].face) || open.length === 2) return;
    if (!started) {
      setStarted(true);
      begin();
    }
    buzz(6);
    sfx.flip();
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next;
      if (cards[a].face === cards[b].face) {
        setTimeout(() => sfx.good(), 150);
        setTimeout(() => {
          setFound((f) => [...f, cards[a].face]);
          setOpen([]);
        }, 250);
      } else {
        setTimeout(() => setOpen([]), 650);
      }
    }
  };

  return (
    <GameFrame
      title="pair up"
      score={score}
      stat={{ label: "time", value: left, warn: left <= 10 }}
      onClose={onClose}
    >
      <div className="flex-1 flex flex-col justify-center">
        <p className="text-center meta mb-4">
          {over
            ? "Done!"
            : started
              ? `${found.length} of 8 pairs`
              : "Tap a card to start the clock."}
        </p>
        <div className="grid grid-cols-4 gap-2.5">
          {cards.map((c, i) => {
            const shown = open.includes(i) || found.includes(c.face);
            const done = found.includes(c.face);
            return (
              <button
                key={c.id}
                onClick={() => flip(i)}
                aria-label={shown ? c.face : "Hidden card"}
                className="aspect-square rounded-2xl flex items-center justify-center"
                style={{
                  border: "var(--bd)",
                  boxShadow: done ? "none" : "var(--pop)",
                  background: shown ? (done ? "var(--fill)" : "var(--sun)") : "var(--fill-2)",
                  opacity: done ? 0.55 : 1,
                  fontSize: 30,
                  transition: "background-color 160ms",
                }}
              >
                {shown ? (
                  <Glyph3D emoji={c.face} size={40} />
                ) : (
                  <span className="text-faint" style={{ fontSize: 18 }}>
                    ?
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}

// ---------- Odd One Out ----------
const ODD_PAIRS = [
  ["😀", "😃"],
  ["🐶", "🐕"],
  ["🍎", "🍅"],
  ["🌕", "🌝"],
  ["❤️", "🧡"],
  ["⭐", "🌟"],
  ["🙂", "🙃"],
  ["🍩", "🍪"],
  ["🐼", "🐨"],
  ["🌸", "🌺"],
  ["😺", "😸"],
  ["🍋", "🍌"],
  ["🫠", "😵"],
  ["🦊", "🐯"],
];

function oddBoard(level: number) {
  const size = Math.min(6, 3 + Math.floor(level / 3));
  const [a, b] = ODD_PAIRS[Math.floor(Math.random() * ODD_PAIRS.length)];
  const flip = Math.random() < 0.5;
  return {
    size,
    common: flip ? a : b,
    odd: flip ? b : a,
    at: Math.floor(Math.random() * size * size),
  };
}

function OddOneOut({ onFinish, onClose }: RoundProps) {
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [board, setBoard] = useState(() => oddBoard(0));
  const [shake, setShake] = useState(false);
  const left = useCountdown(30, !over, () => setOver(true));
  useFinish(over, score, onFinish);

  const tap = (i: number) => {
    if (over) return;
    if (i === board.at) {
      buzz(8);
      sfx.pop(score);
      const next = score + 1;
      setScore(next);
      setBoard(oddBoard(next));
    } else {
      buzz(40);
      sfx.bad();
      setScore((n) => Math.max(0, n - 1));
      setShake(true);
      setTimeout(() => setShake(false), 300);
    }
  };

  return (
    <GameFrame
      title="odd one out"
      score={score}
      stat={{ label: "time", value: left, warn: left <= 5 }}
      onClose={onClose}
    >
      {over ? (
        <TimeUp />
      ) : (
        <div className="flex-1 flex flex-col justify-center">
          <p className="text-center meta mb-4">Tap the one that's different.</p>
          <div
            className={`card p-3 grid gap-1.5 ${shake ? "wiggle" : ""}`}
            style={{ gridTemplateColumns: `repeat(${board.size}, 1fr)` }}
          >
            {Array.from({ length: board.size * board.size }).map((_, i) => (
              <button
                key={`${score}-${i}`}
                onClick={() => tap(i)}
                className="aspect-square rounded-xl flex items-center justify-center active:scale-90 transition-transform"
                style={{ background: "var(--fill)", fontSize: board.size > 4 ? 30 : 40 }}
                aria-label={`Emoji ${i + 1}`}
              >
                {/* Plain emoji (the phone's own), not the 3D art. */}
                <span aria-hidden="true" style={{ lineHeight: 1 }}>
                  {i === board.at ? board.odd : board.common}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </GameFrame>
  );
}

// ---------- Pattern Recall ----------
const PADS = [
  { tone: "var(--lime)", label: "Green pad" },
  { tone: "var(--pink)", label: "Pink pad" },
  { tone: "var(--sky)", label: "Blue pad" },
  { tone: "var(--sun)", label: "Yellow pad" },
];

/** Each pad of Pattern Recall has its own note (C, E, G, high C). */
const PAD_NOTES = [523.25, 659.25, 783.99, 1046.5];

function Pattern({ onFinish, onClose }: RoundProps) {
  const [seq, setSeq] = useState<number[]>(() => [Math.floor(Math.random() * 4)]);
  const [lit, setLit] = useState<number | null>(null);
  const [showing, setShowing] = useState(true);
  const [step, setStep] = useState(0);
  const [over, setOver] = useState(false);
  const best = seq.length - 1;
  useFinish(over, best, onFinish);

  // Play the sequence back.
  useEffect(() => {
    if (over) return;
    setShowing(true);
    const speed = Math.max(260, 560 - seq.length * 25);
    const timers: ReturnType<typeof setTimeout>[] = [];
    seq.forEach((p, i) => {
      timers.push(
        setTimeout(
          () => {
            setLit(p);
            sfx.note(PAD_NOTES[p]);
          },
          700 + i * speed,
        ),
      );
      timers.push(setTimeout(() => setLit(null), 700 + i * speed + speed * 0.6));
    });
    timers.push(
      setTimeout(
        () => {
          setShowing(false);
          setStep(0);
        },
        700 + seq.length * speed,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [seq, over]);

  const press = (p: number) => {
    if (showing || over) return;
    setLit(p);
    setTimeout(() => setLit(null), 160);
    if (p !== seq[step]) {
      buzz(60);
      sfx.bad();
      setOver(true);
      return;
    }
    buzz(6);
    sfx.note(PAD_NOTES[p]);
    if (step + 1 === seq.length) {
      setShowing(true);
      setTimeout(() => setSeq((s) => [...s, Math.floor(Math.random() * 4)]), 450);
    } else setStep(step + 1);
  };

  return (
    <GameFrame
      title="pattern recall"
      score={best}
      stat={{ label: "length", value: seq.length }}
      onClose={onClose}
    >
      <div className="flex-1 flex flex-col justify-center">
        <p className="text-center font-bold text-cream mb-5" aria-live="polite">
          {over ? "Oops. That's the one" : showing ? "Watch…" : "Your turn"}
        </p>
        <div className="grid grid-cols-2 gap-3 mx-auto w-full max-w-[320px]">
          {PADS.map((pad, i) => (
            <button
              key={i}
              onClick={() => press(i)}
              aria-label={pad.label}
              className="aspect-square rounded-3xl transition-all duration-100"
              style={{
                background: pad.tone,
                border: "var(--bd)",
                boxShadow: lit === i ? `0 0 0 4px #fff, 0 0 34px ${pad.tone}` : "var(--pop)",
                opacity: lit === i ? 1 : 0.45,
                transform: lit === i ? "scale(1.04)" : "scale(1)",
              }}
            />
          ))}
        </div>
      </div>
    </GameFrame>
  );
}

// ---------- Reflex ----------
const REFLEX_ROUNDS = 5;
const reflexPoints = (ms: number) => Math.max(0, Math.min(100, Math.round(100 - (ms - 180) / 4)));

function Reflex({ onFinish, onClose }: RoundProps) {
  const begin = useBeginTry();
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<"ready" | "wait" | "go" | "early" | "hit">("ready");
  const [last, setLast] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const goAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useFinish(over, score, onFinish);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const next = () => {
    if (round >= REFLEX_ROUNDS) return setOver(true);
    setRound((r) => r + 1);
    arm();
  };
  const arm = () => {
    setPhase("wait");
    timer.current = setTimeout(
      () => {
        goAt.current = 0;
        setPhase("go");
        // Start the clock when green is actually on screen (after the next
        // paint), not when it's asked for: fair on every phone.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (!goAt.current) goAt.current = performance.now();
          }),
        );
      },
      1200 + Math.random() * 2600,
    );
  };
  const tap = () => {
    if (over) return;
    if (phase === "ready") {
      begin();
      return arm();
    }
    if (phase === "wait") {
      if (timer.current) clearTimeout(timer.current);
      buzz(60);
      sfx.bad();
      setLast(null);
      setPhase("early");
      return;
    }
    if (phase === "go") {
      // Tapped in the same instant green was painted: count from now.
      if (!goAt.current) goAt.current = performance.now();
      const ms = Math.round(performance.now() - goAt.current);
      buzz(10);
      sfx.good();
      setLast(ms);
      setScore((s) => s + reflexPoints(ms));
      setPhase("hit");
      return;
    }
    next();
  };

  const bg =
    phase === "go"
      ? "var(--lime)"
      : phase === "early"
        ? "var(--pink)"
        : phase === "wait"
          ? "#2A2438"
          : "var(--fill)";
  const text =
    phase === "ready"
      ? "Tap to start"
      : phase === "wait"
        ? "Wait for green…"
        : phase === "go"
          ? "TAP!"
          : phase === "early"
            ? "Too soon. 0 points. Tap to go on."
            : `${last} ms · +${reflexPoints(last ?? 999)}. Tap to go on.`;

  return (
    <GameFrame
      title="reflex"
      score={score}
      stat={{ label: "round", value: `${Math.min(round, REFLEX_ROUNDS)}/${REFLEX_ROUNDS}` }}
      onClose={onClose}
    >
      <button
        onPointerDown={tap}
        className="flex-1 mt-6 rounded-3xl flex items-center justify-center px-6 text-center select-none"
        style={{
          background: bg,
          border: "var(--bd)",
          boxShadow: "var(--pop)",
          color: phase === "go" || phase === "early" ? "var(--on-accent)" : "var(--ink)",
          // Green appears at once (a fade would add to everyone's time).
          transition: phase === "go" ? "none" : "background-color 60ms",
        }}
      >
        <span className="display" style={{ fontSize: phase === "go" ? 64 : 24 }}>
          {over ? "Done" : text}
        </span>
      </button>
    </GameFrame>
  );
}

// ---------- Daily runner: tries, best score, results ----------

/** The record at your table and your own best ever, on the way into a game. */
function Records({ game, rec }: { game: DailyId; rec: ArcadeRecords }) {
  const top = rec.record;
  if (!top)
    return (
      <p className="mt-6 font-semibold" style={{ fontSize: 15 }}>
        No record yet. Set the first one.
      </p>
    );
  const f = top.id === "me" ? null : friendById(top.id);
  const name = top.id === "me" ? "You" : (f?.name ?? top.name).split(" ")[0] || "Someone";
  const when = new Date(`${top.day}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const box = (label: string, value: string, under: string) => (
    <div className="card px-3 py-3.5 min-w-0">
      <p className="meta">{label}</p>
      <p
        className="display tabular-nums mt-1"
        style={{ fontSize: value.length > 7 ? 20 : 28, lineHeight: "34px" }}
      >
        {value}
      </p>
      <p className="font-semibold mt-1 truncate" style={{ fontSize: 14 }}>
        {under}
      </p>
    </div>
  );
  return (
    <div className="w-full mt-6 grid grid-cols-2 gap-3">
      {box("All-time record", showScore(game, top.score), `${name}, ${when}`)}
      {box(
        "Your best ever",
        rec.mine ? showScore(game, rec.mine) : "–",
        top.id === "me" ? "That's the record" : rec.mine ? "Go beat it" : "Not played yet",
      )}
    </div>
  );
}

export function DailyRunner({ game, onClose }: { game: DailyId; onClose: () => void }) {
  const d = useDaily();
  const g = GAMES[game];
  useDoing({ doing: "game", detail: g.name, ref: `daily:${game}` });
  // Fetch the game while the intro shows, so Play starts at once.
  useEffect(() => void more().catch(() => undefined), []);
  const day = today();
  const tries = d.board[day]?.me ?? [];
  const left = TRIES - tries.length;
  const [view, setView] = useState<"intro" | "play" | "result">("intro");
  const [session, setSession] = useState<{ day: string; tryNo: number } | null>(null);
  const [last, setLast] = useState(0);
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [challenging, setChallenging] = useState(false);
  const [party, setParty] = useState(0);

  // All-time bests: fresh each time the intro shows. `beat`: what this try beat.
  const [records, setRecords] = useState<ArcadeRecords | null>(null);
  const [beat, setBeat] = useState<"record" | "mine" | null>(null);
  useEffect(() => {
    if (view !== "intro") return;
    let alive = true;
    void loadRecords(game).then((r) => alive && r && setRecords(r));
    return () => {
      alive = false;
    };
  }, [game, view, d.loaded]);

  const ranking = dayRanking(d, day);
  const mine = ranking.find((r) => r.id === "me");

  const practiceKey = `tf.practice.${day}`;
  const [practiced, setPracticed] = useState(() => {
    try {
      return localStorage.getItem(practiceKey) === "1";
    } catch {
      return false;
    }
  });

  // This round's try: null until it starts (practice never starts one).
  const tryRef = useRef<Promise<{ day: string; tryNo: number } | null> | null>(null);
  const startReal = () => {
    if (tryRef.current) return tryRef.current;
    tryRef.current = startTry().then(
      (s) => {
        setSession(s);
        return s;
      },
      (e: Error) => {
        setToast(e.message);
        return null;
      },
    );
    return tryRef.current;
  };

  const begin = async (practice: boolean) => {
    tryRef.current = null;
    setSession(null);
    if (practice) {
      // One practice round per day.
      if (practiced) return;
      setPracticed(true);
      try {
        localStorage.setItem(practiceKey, "1");
      } catch {
        // ignore
      }
      tryRef.current = Promise.resolve(null);
    } else if (!g.ownStart) {
      // Starts the moment it opens, so the try counts from Play.
      setBusy(true);
      const s = await startReal();
      setBusy(false);
      if (!s) return;
    }
    // Games with their own Start count the try when that's tapped (onBegin):
    // closing before then uses nothing.
    setRound((r) => r + 1);
    setView("play");
  };
  const onBegin = () => void startReal();

  const finish = async (score: number) => {
    setLast(score);
    setBeat(null);
    setView("result");
    const s = await tryRef.current;
    if (!s) return;
    if (records && score > (records.record?.score ?? 0)) setBeat("record");
    else if (records && score > (records.mine ?? 0)) setBeat("mine");
    try {
      await finishTry(s.day, score);
    } catch (e) {
      setToast((e as Error).message);
    }
    // Best try today: celebrate.
    if (score >= Math.max(0, ...tries.filter((t) => t >= 0))) {
      setParty((n) => n + 1);
      buzz(40);
    }
  };

  if (view === "play") {
    const R = g.Round;
    return (
      <BeginTry.Provider value={onBegin}>
        <Suspense
          fallback={<div className="fixed inset-0 z-[80]" style={{ background: "var(--page)" }} />}
        >
          <R key={round} onFinish={finish} onClose={onClose} />
        </Suspense>
      </BeginTry.Provider>
    );
  }

  const Dots = () => (
    <div
      className="flex justify-center gap-2"
      aria-label={`${tries.length} of ${TRIES} tries used`}
    >
      {Array.from({ length: TRIES }).map((_, i) => (
        <span
          key={i}
          className="w-4 h-4 rounded-full"
          style={{
            border: "var(--bd)",
            background: i < tries.length ? "var(--lime)" : "var(--fill-2)",
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-background animate-soft-in overflow-y-auto">
      <div className="mx-auto w-full max-w-md min-h-full flex flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
        <header className="flex items-center justify-between">
          <span className="sticker sun" style={{ transform: "rotate(-3deg)" }}>
            today's game
          </span>
          <button onClick={onClose} aria-label="Close" className="text-cool">
            <X size={22} />
          </button>
        </header>

        {view === "intro" ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <span
              className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl"
              style={{
                background: g.tone,
                border: "var(--bd)",
                boxShadow: "var(--pop)",
                transform: "rotate(-4deg)",
              }}
            >
              <GameArt kind={game} size={72} />
            </span>
            <h1 className="title mt-5">{g.name}</h1>
            <p className="text-cool mt-2 max-w-[19rem]" style={{ fontSize: 15, lineHeight: 1.5 }}>
              {g.how}
            </p>
            <div className="mt-6">
              <Dots />
              <p className="meta mt-2">
                {left > 0
                  ? `${left} ${left === 1 ? "try" : "tries"} left today`
                  : "All tries used today"}
              </p>
            </div>
            {records && <Records game={game} rec={records} />}
            {tries.length > 0 && (
              <div className="mt-3 w-full card px-5 py-3">
                <p className="font-bold text-cream">
                  Today's best: {showScore(game, best(tries))}{" "}
                  {mine ? `· #${mine.rank} of ${ranking.length}` : ""}
                </p>
                <p className="meta mt-0.5">
                  Tries: {tries.map((t) => (t < 0 ? "quit" : showScore(game, t))).join(" · ")}
                </p>
              </div>
            )}
            <div className="w-full mt-8 grid gap-3">
              {left > 0 ? (
                <>
                  <button
                    onClick={() => begin(false)}
                    disabled={busy}
                    className="btn-primary w-full"
                    style={{ minHeight: 56, fontSize: 18 }}
                  >
                    {busy ? "…" : `Start try ${tries.length + 1} of ${TRIES}`}
                  </button>
                  <p className="meta">
                    {tries.length > 0
                      ? "Only your best try counts. Go again and beat it"
                      : "A try counts the moment you start. Quitting = 0."}
                  </p>
                </>
              ) : (
                <>
                  {!practiced && (
                    <button
                      onClick={() => begin(true)}
                      className="btn-secondary w-full"
                      style={{ minHeight: 52 }}
                    >
                      Practice once (doesn't count)
                    </button>
                  )}
                  <p className="meta">Come back at midnight for tomorrow's game.</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <p className="label-caps">
              {session ? `try ${session.tryNo} of ${TRIES}` : "practice · didn't count"}
            </p>
            <p
              className="display tabular-nums mt-2 pop"
              style={{ fontSize: g.show ? 52 : 96, lineHeight: 1 }}
            >
              {g.show && last != null ? g.show(last) : last}
            </p>
            <p className="meta">{g.unit}</p>
            {session && beat && (
              <p className="mt-4 display" style={{ fontSize: 22, color: "var(--lime)" }}>
                {beat === "record" ? "New all-time record!" : "Your best ever!"}
              </p>
            )}
            {session && (
              <>
                <div className="mt-6">
                  <Dots />
                </div>
                <div className="mt-5 card px-5 py-3">
                  <p className="font-bold text-cream text-lg">
                    Today's best: {showScore(game, best(tries))}
                  </p>
                  <p className="meta mt-0.5">
                    {mine
                      ? mine.rank === 1
                        ? `#1 of ${ranking.length} at your table. For now.`
                        : `#${mine.rank} of ${ranking.length} at your table today`
                      : "You're on the board."}
                  </p>
                </div>
              </>
            )}
            <div className="w-full mt-8 grid gap-3">
              {session && left > 0 && (
                <button
                  onClick={() => setView("intro")}
                  className="btn-primary w-full"
                  style={{ minHeight: 52 }}
                >
                  Another try ({left} left)
                </button>
              )}

              <button
                onClick={() => setChallenging(true)}
                className="btn-secondary w-full"
                style={{ minHeight: 52 }}
              >
                Trash talk someone
              </button>
              <button onClick={onClose} className="btn-quiet w-full">
                Done
              </button>
            </div>
          </div>
        )}
      </div>
      {challenging && (
        <FriendPicker
          title="who needs to hear this?"
          cta="Send"
          single
          onClose={() => setChallenging(false)}
          onPick={([id]) => {
            social.sendMessage(
              id,
              `Today's game is ${g.name} ${g.emoji}. My best: ${showScore(game, best(tries) || last || 0)}. Beat that 😏`,
            );
            setChallenging(false);
            setToast(`Sent to ${friendById(id)?.name.split(" ")[0]}`);
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
      <Confetti fire={party} />
    </div>
  );
}

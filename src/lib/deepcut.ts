/**
 * Deep Cut: the fourth daily game. Five open prompts a day ("Name a Shah Rukh
 * Khan movie"), 20 seconds each, the same for everyone. Rarer answers score
 * more, and an answer nobody else in your 25 gave earns a bonus.
 *
 * Matching is forgiving on purpose: case, accents, punctuation and spaces
 * don't matter, the usual Hindi spelling swaps (kh/k, aa/a, ee/i, w/v, z/j,
 * doubled letters) count as the same, and a typo or two is fine on longer
 * answers. An answer that isn't recognised can be retried while time is left.
 */
import { BANK, type Prompt } from "@/lib/deepcutBank";
export type { Prompt };

export const CUT_PROMPTS = 5;
export const CUT_SECONDS = 20;
/** Points by tier. The "One of 25" bonus (nobody in your 25 said it) is added on the server. */
export const TIER_POINTS = { common: 10, rare: 40, epic: 70 } as const;
export const UNIQUE_BONUS = 30;
export type Tier = keyof typeof TIER_POINTS;

export type CutAnswer = {
  /** The answer as shown ("Kabhi Khushi Kabhie Gham"). */
  name: string;
  /** Stable id for comparing with friends' answers. */
  key: string;
  tier: Tier;
};

// ---------- Normalising ----------
/** Lowercase, no accents, no punctuation, "&" → "and", single spaces. */
export function clean(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[''`´]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NUMBERS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  // Sequels: "Bambi II" is not "Bambi".
  ii: "2",
  iii: "3",
};

/**
 * The loose key two spellings share: no spaces, number words as digits,
 * leading "the" dropped, and Hindi/Punjabi transliteration swaps folded.
 */
export function loose(s: string) {
  let t = clean(s)
    .split(" ")
    .map((w) => NUMBERS[w] ?? w)
    .join(" ")
    .replace(/^the /, "");
  t = t.replace(/ /g, "");
  return t
    .replace(/ph/g, "f")
    .replace(/kh/g, "k")
    .replace(/gh/g, "g")
    .replace(/bh/g, "b")
    .replace(/dh/g, "d")
    .replace(/th/g, "t")
    .replace(/jh/g, "j")
    .replace(/sh/g, "s")
    .replace(/ch/g, "c")
    .replace(/q/g, "k")
    .replace(/ck/g, "k")
    .replace(/w/g, "v")
    .replace(/z/g, "j")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/ou/g, "u")
    .replace(/y/g, "i")
    .replace(/(.)\1+/g, "$1")
    .replace(/h$/g, "");
}

/** Edit distance with swaps (Damerau-Levenshtein, optimal string alignment). */
export function distance(a: string, b: string, max = 9): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

/** How many typos an answer of this length forgives. */
const allowed = (len: number) => (len <= 4 ? 0 : len <= 7 ? 1 : len <= 12 ? 2 : 3);

// ---------- Prompts ----------
type Word = { word: string; key: string };
type Look = { bare: string; words: Word[]; key: string };
type Entry = CutAnswer & {
  keys: string[];
  plain: string[];
  names: string[];
  more: boolean;
  /** Each name ready to compare with a guess, worked out once (some lists have thousands). */
  looks?: Look[];
};
const bare = (s: string) => clean(s).replace(/ /g, "");
const cache = new Map<string, Entry[]>();

/**
 * The long lists (every film, every river…) that go on top of the bank. They
 * are big, so the game screen loads the day's five when it opens
 * (see deepcutMore.ts) and hands them over here.
 */
export type MoreAnswers = Partial<Record<Tier, string>>;
const more = new Map<string, MoreAnswers>();
export function addAnswers(p: Prompt, m: MoreAnswers) {
  more.set(p.q, m);
  cache.delete(p.q);
}

/** The numbers in an answer: a typo never turns one sequel into another. */
const digits = (key: string) => key.replace(/[^0-9]/g, "");
function entries(p: Prompt): Entry[] {
  const hit = cache.get(p.q);
  if (hit) return hit;
  const out: Entry[] = [];
  const byKey = new Map<string, Entry>();
  for (const [list, isMore] of [
    [p, false],
    [more.get(p.q) ?? {}, true],
  ] as const) {
    for (const tier of ["common", "rare", "epic"] as const) {
      for (const item of (list[tier] ?? "").split(";")) {
        const names = item
          .split("/")
          .map((x) => x.trim())
          .filter(Boolean);
        if (!names.length) continue;
        const keys = [...new Set(names.map(loose).filter(Boolean))];
        // Plain spellings too, so short forms like "KKHH" that fold to almost
        // nothing still match exactly.
        const plain = names.map(bare);
        // Another spelling of an answer that's already there joins it.
        const same = isMore ? byKey.get(keys[0]) : undefined;
        if (same) {
          same.keys = [...new Set([...same.keys, ...keys])];
          same.plain.push(...plain);
          same.names.push(...names);
          continue;
        }
        const e = { name: names[0], key: keys[0], tier, keys, plain, names, more: isMore };
        out.push(e);
        if (!byKey.has(e.key)) byKey.set(e.key, e);
      }
    }
  }
  cache.set(p.q, out);
  return out;
}

/** What an answer matched, or null if it isn't on the list. */
export function match(p: Prompt, input: string): CutAnswer | null {
  const b = bare(input);
  if (!b) return null;
  const exact = entries(p).find((e) => e.plain.includes(b));
  if (exact) return { name: exact.name, key: exact.key, tier: exact.tier };
  const k = loose(input);
  if (k.length < 2) return null;
  let best: { e: Entry; d: number } | null = null;
  for (const e of entries(p)) {
    for (const key of e.keys) {
      if (key === k) return { name: e.name, key: e.key, tier: e.tier };
      // The long lists hold many look-alikes, so they forgive one typo less.
      const tol = Math.min(allowed(key.length), allowed(k.length)) - (e.more ? 1 : 0);
      // Typos are forgiven in the middle: the first letter has to be right, and
      // on short answers the last one too, so "Gambia" never passes for "Gambit".
      if (tol <= 0 || key[0] !== k[0] || (key.length <= 7 && key.at(-1) !== k.at(-1))) continue;
      if (digits(key) !== digits(k)) continue;
      const d = distance(k, key, tol);
      if (d <= tol && (!best || d < best.d)) best = { e, d };
    }
  }
  return best ? { name: best.e.name, key: best.e.key, tier: best.e.tier } : null;
}

const toWord = (word: string): Word => ({ word, key: loose(word) });
const looksOf = (e: Entry) =>
  (e.looks ??= e.names.map((n) => ({
    bare: bare(n),
    words: clean(n).split(" ").map(toWord),
    key: loose(n),
  })));

/** Is this typed word the same as this answer word, give or take one slip? */
function sameWord(typed: Word, answer: Word) {
  if (typed.word === answer.word) return true;
  const a = typed.key;
  const b = answer.key;
  if (a === b) return true;
  return a.length >= 4 && a[0] === b[0] && distance(a, b, 1) <= 1;
}

/**
 * After a wrong answer: the answers it was very nearly, best first (at most
 * `max`), for "Did you mean…?". Nothing while typing, and nothing for a
 * guess that is only a start of something ("re" never shows the list). It
 * has to be almost the whole answer:
 *  - most of the answer, word for word ("harry met sejal" → Jab Harry Met Sejal), or
 *  - the whole answer with a slip or two more than an answer forgives.
 */
export function closeAnswers(p: Prompt, input: string, max = 2): CutAnswer[] {
  const typed = clean(input);
  const b = bare(typed);
  if (b.length < 4) return [];
  const words = typed.split(" ").filter(Boolean).map(toWord);
  const k = loose(typed);
  const scored: { e: Entry; s: number }[] = [];
  for (const e of entries(p)) {
    let best = 0;
    for (const { bare: cb, words: nw, key } of looksOf(e)) {
      const share = b.length / cb.length;
      // Most of it, every typed word a word of the answer.
      if (share >= 0.6 && share <= 1.2 && words.every((w) => nw.some((x) => sameWord(w, x))))
        best = Math.max(best, 1 + share);
      // The whole thing, a little misspelt.
      if (key.length >= 5 && key[0] === k[0] && Math.abs(key.length - k.length) <= 2) {
        // The long lists would offer a free answer for almost any wrong guess.
        const tol = allowed(key.length) + (e.more ? 0 : 1);
        const d = distance(k, key, tol);
        if (d <= tol) best = Math.max(best, 2 - d / (tol + 1));
      }
    }
    if (best) scored.push({ e, s: best });
  }
  return scored
    .sort((x, y) => y.s - x.s || x.e.name.length - y.e.name.length)
    .slice(0, max)
    .map(({ e }) => ({ name: e.name, key: e.key, tier: e.tier }));
}

/** Every answer on a prompt's list. */
export function answersFor(p: Prompt): CutAnswer[] {
  return entries(p).map(({ name, key, tier }) => ({ name, key, tier }));
}

/** A result's score: tier points, plus the bonus for each answer nobody else here gave. */
export function cutScore(r: { picks: string[]; base: number }, others: string[][]) {
  return r.picks.reduce(
    (n, k, i) => n + (k && !others.some((o) => o[i] === k) ? UNIQUE_BONUS : 0),
    r.base,
  );
}

// ---------- The day's prompts ----------
const START = "2026-12-15";
const DAY = 86_400_000;
/** Today's five prompts: a fixed walk through the bank, so everyone gets the same ones. */
export function promptsFor(day: string): Prompt[] {
  const n = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${START}T00:00:00Z`)) / DAY);
  const days = Math.floor(BANK.length / CUT_PROMPTS);
  const i = ((n % days) + days) % days;
  return BANK.slice(i * CUT_PROMPTS, i * CUT_PROMPTS + CUT_PROMPTS);
}

export const TIER_LOOK: Record<Tier | "unique" | "miss", { label: string; color: string }> = {
  common: { label: "Common", color: "#9A93AD" },
  rare: { label: "Rare", color: "#77B9E8" },
  epic: { label: "Epic", color: "#B79CF2" },
  unique: { label: "One of 25", color: "#F4C96B" },
  miss: { label: "No answer", color: "#5A5468" },
};

/**
 * The daily game: one quick game a day (India time), the same for everyone.
 * 3 tries; your score for the day is your best try. Each day you
 * get points for where you placed at your table, and points add up over the week.
 * Also holds Word Up daily results.
 */
import { useEffect, useSyncExternalStore } from "react";
import { track } from "@/lib/track";
import { supabase } from "@/integrations/supabase/client";
import { _get, dayKey, mutualFriends, useSocial, weekKey } from "@/lib/social";
import { answersFor, cutScore, promptsFor, TIER_POINTS } from "@/lib/deepcut";

export type DailyId =
  | "tap-rush"
  | "quick-math"
  | "colour-clash"
  | "pair-up"
  | "odd-one-out"
  | "pattern"
  | "reflex"
  | "sec25"
  | "tile-dash"
  | "stack-up"
  | "arrow-swipe"
  | "one-to-25"
  | "rickshaw"
  | "chai-catch"
  | "hot-cold"
  | "pitch";

/**
 * The daily game rotation: one a day, round and round (16 games, so the same
 * game moves to a different weekday each week). Keep in sync with
 * public.daily_game() in the database.
 */
export const LINEUP: DailyId[] = [
  "tap-rush",
  "quick-math",
  "colour-clash",
  "pair-up",
  "odd-one-out",
  "pattern",
  "reflex",
  "sec25",
  "tile-dash",
  "stack-up",
  "arrow-swipe",
  "pitch",
  "one-to-25",
  "rickshaw",
  "chai-catch",
  "hot-cold",
];
/** Day 0 of the rotation (a Monday). */
const LINEUP_START = "2026-11-16";
export const TRIES = 3;
export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Points for 1st, 2nd, 3rd… at your table each day. Everyone else who played gets 2. */
export const POINTS = [10, 8, 6, 5, 4];
const PLAYED_POINTS = 2;

const DAY = 86_400_000;
const toDate = (k: string) => new Date(`${k}T00:00:00Z`);
const toKey = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (k: string, n: number) => toKey(new Date(toDate(k).getTime() + n * DAY));
/** 0 = Monday … 6 = Sunday */
export const weekdayOf = (k: string) => (toDate(k).getUTCDay() + 6) % 7;
export const gameFor = (k: string) => {
  const n = Math.round((toDate(k).getTime() - toDate(LINEUP_START).getTime()) / DAY);
  return LINEUP[((n % LINEUP.length) + LINEUP.length) % LINEUP.length];
};
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** "Thursday's game" — what we call today's daily game before it's revealed. */
export const dayGameName = (k: string = today()) => `${WEEKDAYS[weekdayOf(k)]}'s game`;
/**
 * The daily games' day turns over at midnight India time. (For one night,
 * Thu 19 Nov 2026, it turned over at 10:30 PM instead, so the game day of
 * Fri 20 Nov started then.) Keep in sync with public.game_day().
 * Birthdays, polls and the Drop use calendarDay().
 */
const EARLY_UNTIL = Date.parse("2026-11-20T00:00:00+05:30");
export function today() {
  const now = Date.now();
  return now < EARLY_UNTIL ? dayKey(now + 90 * 60_000) : dayKey(now);
}
export const calendarDay = () => dayKey();
export const thisWeek = () => weekKey(Date.parse(`${today()}T12:00:00+05:30`));
export const lastWeek = () => addDays(thisWeek(), -7);
/** Seasons: 25 days each, season 1 starts 16 Nov 2026 (keep in sync with public.season_of). */
export const SEASON_DAYS = 25;
const SEASON_ONE = "2026-11-16";
export function seasonOf(day: string = today()) {
  const n =
    Math.floor((toDate(day).getTime() - toDate(SEASON_ONE).getTime()) / DAY / SEASON_DAYS) + 1;
  const start = addDays(SEASON_ONE, (n - 1) * SEASON_DAYS);
  const end = addDays(start, SEASON_DAYS - 1);
  const dayNo = Math.round((toDate(day).getTime() - toDate(start).getTime()) / DAY) + 1;
  return { n, start, end, dayNo, left: SEASON_DAYS - dayNo };
}
export const weekDays = (start: string) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

/** Time until the next game (the next game day starts at midnight India time). */
export function untilMidnight() {
  const left = Math.max(0, Date.parse(`${addDays(today(), 1)}T00:00:00+05:30`) - Date.now());
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Your score for the day: your best try. -1 (started, not finished) counts as 0. */
export const best = (tries: number[]) => (tries.length ? Math.max(0, ...tries) : 0);

export type WordResult = { guesses: number; grid: string };
/** Daily Name That Tune: how long it took to name it (ms), or null if missed. */
export type TuneResult = { ms: number | null; stage: number | null };
/**
 * Daily Deep Cut: the answer id for each prompt ('' = none), the tier points,
 * and (live) the full score with the "One of 25" bonus, worked out on the server.
 */
export type CutResult = { picks: string[]; base: number; score?: number };
export type DailyKind = "daily" | "word" | "tune" | "cut";
export type DailyState = {
  /** day -> person id ("me" for you) -> tries */
  board: Record<string, Record<string, number[]>>;
  words: Record<string, Record<string, WordResult>>;
  tunes: Record<string, Record<string, TuneResult>>;
  cuts: Record<string, Record<string, CutResult>>;
  /**
   * Live: each day's points, worked out on the server against everyone who
   * played (the same wherever someone appears). day -> game -> id -> points.
   */
  points?: Record<string, Partial<Record<DailyKind, Record<string, number>>>>;
  loaded: boolean;
};

let store: DailyState = { board: {}, words: {}, tunes: {}, cuts: {}, loaded: false };
const listeners = new Set<() => void>();
function setStore(fn: (s: DailyState) => DailyState) {
  store = fn(store);
  listeners.forEach((l) => l());
  if (_get().mode === "demo") saveDemo();
}

// ---------- Demo: sample friends play too ----------
const DEMO_KEY = "tf.daily.v1";
const SCALE: Record<DailyId, [number, number]> = {
  "tap-rush": [14, 40],
  "quick-math": [8, 24],
  "colour-clash": [12, 34],
  "pair-up": [40, 120],
  "odd-one-out": [8, 28],
  pattern: [3, 11],
  reflex: [180, 420],
  sec25: [21000, 24950],
  "tile-dash": [20, 140],
  "stack-up": [8, 40],
  "arrow-swipe": [15, 45],
  "one-to-25": [550, 830],
  rickshaw: [10, 60],
  "chai-catch": [15, 50],
  "hot-cold": [15, 45],
  pitch: [450, 960],
};
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}
function demoBoard() {
  const board: DailyState["board"] = {};
  const words: DailyState["words"] = {};
  const cuts: DailyState["cuts"] = {};
  const t = today();
  const people = mutualFriends().slice(0, 12);
  for (const day of [...weekDays(lastWeek()), ...weekDays(thisWeek())]) {
    if (day > t) break;
    const [lo, hi] = SCALE[gameFor(day)];
    board[day] = {};
    words[day] = {};
    cuts[day] = {};
    const prompts = promptsFor(day);
    for (const f of people) {
      const h = hash(f.id + day);
      // Not everyone plays every day; today, fewer have played yet.
      if (h % (day === t ? 3 : 5) === 0) continue;
      const n = 1 + (h % TRIES);
      board[day][f.id] = Array.from(
        { length: n },
        (_, i) => lo + (hash(f.id + day + i) % (hi - lo + 1)),
      );
      if (h % 4 !== 0) {
        const g = 2 + (h % 6);
        words[day][f.id] = { guesses: g, grid: "" };
      }
      if (h % 3 !== 1) {
        // Mostly the well-known answers, sometimes a deeper one.
        const picks = prompts.map((p, i) => {
          const all = answersFor(p);
          const r = hash(f.id + day + "cut" + i);
          if (r % 7 === 0) return "";
          const pool = r % 5 === 0 ? all : all.filter((a) => a.tier === "common");
          return pool[r % pool.length].key;
        });
        const base = picks.reduce((n, k, i) => n + (k ? cutPoints(prompts[i], k) : 0), 0);
        cuts[day][f.id] = { picks, base };
      }
    }
  }
  return { board, words, cuts };
}
const cutPoints = (p: ReturnType<typeof promptsFor>[number], key: string) => {
  const a = answersFor(p).find((x) => x.key === key);
  return a ? TIER_POINTS[a.tier] : 0;
};
function loadDemo() {
  const { board, words, cuts } = demoBoard();
  const tunes: DailyState["tunes"] = {};
  try {
    const mine = JSON.parse(localStorage.getItem(DEMO_KEY) ?? "{}") as {
      board?: Record<string, number[]>;
      words?: Record<string, WordResult>;
      tunes?: Record<string, TuneResult>;
      cuts?: Record<string, CutResult>;
    };
    for (const [day, tries] of Object.entries(mine.board ?? {})) (board[day] ??= {}).me = tries;
    for (const [day, w] of Object.entries(mine.words ?? {})) (words[day] ??= {}).me = w;
    for (const [day, t] of Object.entries(mine.tunes ?? {})) (tunes[day] ??= {}).me = t;
    for (const [day, c] of Object.entries(mine.cuts ?? {})) (cuts[day] ??= {}).me = c;
  } catch {
    // Unreadable; start fresh.
  }
  store = { board, words, tunes, cuts, loaded: true };
  listeners.forEach((l) => l());
}
function saveDemo() {
  try {
    const board: Record<string, number[]> = {};
    const words: Record<string, WordResult> = {};
    for (const [d, r] of Object.entries(store.board)) if (r.me) board[d] = r.me;
    for (const [d, r] of Object.entries(store.words)) if (r.me) words[d] = r.me;
    const tunes: Record<string, TuneResult> = {};
    for (const [d, r] of Object.entries(store.tunes)) if (r.me) tunes[d] = r.me;
    const cuts: Record<string, CutResult> = {};
    for (const [d, r] of Object.entries(store.cuts)) if (r.me) cuts[d] = r.me;
    localStorage.setItem(DEMO_KEY, JSON.stringify({ board, words, tunes, cuts }));
  } catch {
    // ignore
  }
}

// ---------- Live ----------
let liveFor: string | null = null;
let channel: ReturnType<typeof supabase.channel> | null = null;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;

async function loadLive(me: string) {
  // Back to the start of the season (or last week, whichever is earlier).
  const since = [lastWeek(), seasonOf().start].sort()[0];
  const [scores, words, tunes, pts, cutRows, cutNow, cutPrev] = await Promise.all([
    supabase.from("daily_scores").select("user_id,day,tries").gte("day", since),
    supabase.from("word_results").select("user_id,day,guesses,grid").gte("day", since),
    supabase
      .from("tune_results" as never)
      .select("user_id,day,ms,stage")
      .gte("day" as never, since as never),
    supabase.rpc("my_points" as never, { p_from: since, p_to: today() } as never),
    supabase
      .from("cut_results" as never)
      .select("user_id,day,picks,base")
      .gte("day" as never, since as never),
    supabase.rpc("my_cut_scores" as never, { p_day: today() } as never),
    supabase.rpc("my_cut_scores" as never, { p_day: addDays(today(), -1) } as never),
  ]);
  const who = (id: string) => (id === me ? "me" : id);
  const board: DailyState["board"] = {};
  const w: DailyState["words"] = {};
  for (const r of (scores.data ?? []) as { user_id: string; day: string; tries: number[] }[])
    (board[r.day] ??= {})[who(r.user_id)] = r.tries;
  for (const r of (words.data ?? []) as {
    user_id: string;
    day: string;
    guesses: number;
    grid: string;
  }[])
    (w[r.day] ??= {})[who(r.user_id)] = { guesses: r.guesses, grid: r.grid };
  const t: DailyState["tunes"] = {};
  for (const r of (tunes.data ?? []) as unknown as {
    user_id: string;
    day: string;
    ms: number | null;
    stage: number | null;
  }[])
    (t[r.day] ??= {})[who(r.user_id)] = { ms: r.ms, stage: r.stage };
  const c: DailyState["cuts"] = {};
  for (const r of (cutRows.data ?? []) as unknown as {
    user_id: string;
    day: string;
    picks: string[];
    base: number;
  }[])
    (c[r.day] ??= {})[who(r.user_id)] = { picks: r.picks, base: r.base };
  for (const [day, res] of [
    [today(), cutNow],
    [addDays(today(), -1), cutPrev],
  ] as const)
    for (const r of (res.data ?? []) as { user_id: string; score: number }[]) {
      const x = c[day]?.[who(r.user_id)];
      if (x) x.score = r.score;
    }
  const points: DailyState["points"] = {};
  for (const r of (pts.data ?? []) as {
    user_id: string;
    day: string;
    kind: DailyKind;
    points: number;
  }[])
    ((points[r.day] ??= {})[r.kind] ??= {})[who(r.user_id)] = r.points;
  if (liveFor !== me) return;
  store = {
    board,
    words: w,
    tunes: t,
    cuts: c,
    points: pts.error ? undefined : points,
    loaded: true,
  };
  listeners.forEach((l) => l());
}

function ensureLoaded() {
  const s = _get();
  if (s.mode === "live" && s.me) {
    if (liveFor === s.me.id) return;
    liveFor = s.me.id;
    const me = s.me.id;
    void loadLive(me);
    if (channel) void supabase.removeChannel(channel);
    const reload = () => {
      if (reloadTimer) clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => void loadLive(me), 600);
    };
    channel = supabase
      .channel(`daily:${me}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "daily_scores" }, reload)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "word_results" }, reload)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "tune_results" }, reload)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "cut_results" }, reload)
      .subscribe();
  } else if (s.mode === "demo" && (liveFor !== "demo" || !store.loaded)) {
    liveFor = "demo";
    if (channel) void supabase.removeChannel(channel);
    channel = null;
    loadDemo();
  }
}

export function useDaily() {
  const s = useSocial();
  const d = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => store,
    () => store,
  );
  useEffect(ensureLoaded, [s.mode, s.me?.id]);
  return d;
}

// ---------- Actions ----------
export function myTries(day = today()) {
  return store.board[day]?.me ?? [];
}

/** Uses up one of today's tries. Returns which day and try it was. */
export async function startTry(): Promise<{ day: string; tryNo: number }> {
  const day = today();
  if (myTries(day).length >= TRIES) throw new Error("No tries left today. New game at midnight.");
  track("game_started", { game: gameFor(day), daily: true, try: myTries(day).length + 1 });
  if (_get().mode === "live") {
    const { data, error } = await supabase.rpc("start_daily_try");
    if (error) throw new Error(error.message);
    const r = data as { day: string; try: number };
    setStore((s) => ({
      ...s,
      board: { ...s.board, [r.day]: { ...s.board[r.day], me: [...myTries(r.day), -1] } },
    }));
    return { day: r.day, tryNo: r.try };
  }
  const tries = [...myTries(day), -1];
  setStore((s) => ({ ...s, board: { ...s.board, [day]: { ...s.board[day], me: tries } } }));
  return { day, tryNo: tries.length };
}

export async function finishTry(day: string, score: number) {
  const tries = [...myTries(day)];
  const i = tries.lastIndexOf(-1);
  if (i >= 0) tries[i] = score;
  setStore((s) => ({ ...s, board: { ...s.board, [day]: { ...s.board[day], me: tries } } }));
  if (_get().mode === "live") {
    const { error } = await supabase.rpc("finish_daily_try", { p_day: day, p_score: score });
    if (error) throw new Error(error.message);
  }
}

/** A daily arcade game's all-time bests: yours, and the top one at your table. */
export type ArcadeRecords = {
  mine: number | null;
  /** Who got it first ("me" for you). */
  record: { id: string; name: string; score: number; day: string } | null;
};
/** Null when it couldn't be loaded. Practice rounds never count. */
export async function loadRecords(game: DailyId): Promise<ArcadeRecords | null> {
  const s = _get();
  if (s.mode === "live") {
    const { data, error } = await supabase.rpc(
      "arcade_records" as never,
      { p_game: game } as never,
    );
    if (error || !data) return null;
    const r = data as unknown as {
      mine: number | null;
      record: { user_id: string; name: string; score: number; day: string } | null;
    };
    return {
      mine: r.mine,
      record: r.record && {
        id: r.record.user_id === s.me?.id ? "me" : r.record.user_id,
        name: r.record.name,
        score: r.record.score,
        day: r.record.day,
      },
    };
  }
  // Signed out: from the sample board.
  const out: ArcadeRecords = { mine: null, record: null };
  for (const day of Object.keys(store.board).sort()) {
    if (gameFor(day) !== game) continue;
    for (const [id, tries] of Object.entries(store.board[day])) {
      const score = best(tries);
      if (!score) continue;
      if (id === "me") out.mine = Math.max(out.mine ?? 0, score);
      if (score > (out.record?.score ?? 0)) out.record = { id, name: "", score, day };
    }
  }
  return out;
}

export async function saveWord(day: string, result: WordResult) {
  setStore((s) => ({ ...s, words: { ...s.words, [day]: { ...s.words[day], me: result } } }));
  if (_get().mode === "live") {
    const me = _get().me!.id;
    const { error } = await supabase
      .from("word_results")
      .insert({ user_id: me, day, guesses: result.guesses, grid: result.grid });
    if (error && !/duplicate/i.test(error.message)) throw new Error(error.message);
  }
}

/** Save your daily Name That Tune (one go a day). */
export async function saveTune(day: string, result: TuneResult) {
  setStore((s) => ({ ...s, tunes: { ...s.tunes, [day]: { ...s.tunes[day], me: result } } }));
  if (_get().mode === "live") {
    const me = _get().me!.id;
    const { error } = await supabase
      .from("tune_results" as never)
      .insert({ user_id: me, day, ms: result.ms, stage: result.stage } as never);
    if (error && !/duplicate/i.test(error.message)) throw new Error(error.message);
  }
}

/**
 * Save your Deep Cut (one go a day). misses: answers that weren't recognised,
 * as "prompt index|text", so the answer lists can grow.
 */
export async function saveCut(day: string, result: CutResult, misses: string[] = []) {
  setStore((s) => ({ ...s, cuts: { ...s.cuts, [day]: { ...s.cuts[day], me: result } } }));
  if (_get().mode === "live") {
    const { error } = await supabase.rpc(
      "save_cut" as never,
      { p_day: day, p_picks: result.picks, p_base: result.base, p_misses: misses } as never,
    );
    if (error) throw new Error(error.message);
    if (liveFor) void loadLive(liveFor);
  }
}

/**
 * Deep Cut score: the server's (with the "One of 25" bonus) when there is
 * one, else worked out from the answers we can see.
 */
export function cutScoreOf(d: DailyState, day: string, id: string) {
  const r = d.cuts[day]?.[id];
  if (!r) return null;
  if (r.score != null) return r.score;
  const others = Object.entries(d.cuts[day] ?? {})
    .filter(([k]) => k !== id)
    .map(([, x]) => x.picks);
  return cutScore(r, others);
}

/** Daily Deep Cut: highest score first; no answers at all = 2 points for playing. */
export function cutRanking(d: DailyState, day: string) {
  const list = Object.keys(d.cuts[day] ?? {}).map((id) => ({
    id,
    score: cutScoreOf(d, day, id) ?? 0,
    miss: !(d.cuts[day][id].picks ?? []).some(Boolean),
  }));
  const played = list.filter((r) => !r.miss).sort((a, b) => b.score - a.score);
  let rank = 0;
  const out = played.map((r, i) => {
    if (i === 0 || r.score !== played[i - 1].score) rank = i + 1;
    return {
      id: r.id,
      score: r.score as number | null,
      rank,
      points: d.points?.[day]?.cut?.[r.id] ?? POINTS[rank - 1] ?? PLAYED_POINTS,
    };
  });
  const last = played.length + 1;
  return [
    ...out,
    ...list
      .filter((r) => r.miss)
      .map((r) => ({ id: r.id, score: null as number | null, rank: last, points: PLAYED_POINTS })),
  ];
}

/**
 * Daily Name That Tune: fewest skips first (named on the shortest clip wins).
 * Time doesn't count; the same number of skips shares a place. Missed it = 2
 * points for playing.
 */
export function tuneRanking(d: DailyState, day: string) {
  const list = Object.entries(d.tunes[day] ?? {});
  const skips = (r: TuneResult) => r.stage ?? 0;
  const named = list.filter(([, r]) => r.ms != null).sort((a, b) => skips(a[1]) - skips(b[1]));
  const missed = list.filter(([, r]) => r.ms == null);
  let rank = 0;
  const out = named.map(([id, r], i) => {
    if (i === 0 || skips(r) !== skips(named[i - 1][1])) rank = i + 1;
    return {
      id,
      skips: skips(r) as number | null,
      rank,
      points: d.points?.[day]?.tune?.[id] ?? POINTS[rank - 1] ?? PLAYED_POINTS,
    };
  });
  const last = named.length + 1;
  return [
    ...out,
    ...missed.map(([id]) => ({
      id,
      skips: null as number | null,
      rank: last,
      points: PLAYED_POINTS,
    })),
  ];
}

// ---------- Standings ----------
export type DayRow = { id: string; best: number; tries: number[]; rank: number; points: number };

/** Who played that day, highest best-try first, with the points each place earns. */
export function dayRanking(d: DailyState, day: string): DayRow[] {
  const rows = Object.entries(d.board[day] ?? {})
    .filter(([, t]) => t.length > 0 && t.some((x) => x >= 0))
    .map(([id, tries]) => ({ id, tries, best: best(tries) }))
    .sort((a, b) => b.best - a.best);
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.best !== rows[i - 1].best) rank = i + 1;
    // Live: the server's points (against everyone who played). Demo: by place.
    return {
      ...r,
      rank,
      points: d.points?.[day]?.daily?.[r.id] ?? POINTS[rank - 1] ?? PLAYED_POINTS,
    };
  });
}

export type WeekRow = { id: string; points: number; days: number; wins: number };

export function weekStandings(d: DailyState, start: string): WeekRow[] {
  const totals: Record<string, WeekRow> = {};
  const t = today();
  for (const day of weekDays(start)) {
    if (day > t) break;
    for (const r of dayRanking(d, day)) {
      const w = (totals[r.id] ??= { id: r.id, points: 0, days: 0, wins: 0 });
      w.points += r.points;
      w.days += 1;
      if (r.rank === 1) w.wins += 1;
    }
  }
  return Object.values(totals).sort((a, b) => b.points - a.points || b.wins - a.wins);
}

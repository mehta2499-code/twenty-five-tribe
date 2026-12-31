/**
 * Scenes as a real table: which handwriting, ink and paper a scene uses, and
 * where it lies. Everything is worked out from ids, so a scene looks the same
 * and stays in the same place for everyone, every time.
 */
import { _get, friendById, type Post } from "@/lib/social";

// Kalam comes second everywhere: it also writes Hindi and Marathi.
const REST = '"Kalam", "Hanken Grotesk", cursive';
export type Hand = "gochi" | "caveat" | "kalam" | "reenie" | "patrick" | "shadows";
/** `size` evens the fonts out: some draw much smaller letters than others. */
export const HANDS: Record<Hand, { font: string; size: number; line: number; weight: number }> = {
  gochi: { font: `"Gochi Hand", ${REST}`, size: 1, line: 1.08, weight: 400 },
  caveat: { font: `"Caveat", ${REST}`, size: 1.14, line: 1.02, weight: 600 },
  kalam: { font: REST, size: 0.88, line: 1.3, weight: 400 },
  reenie: { font: `"Reenie Beanie", ${REST}`, size: 1.38, line: 0.86, weight: 400 },
  patrick: { font: `"Patrick Hand", ${REST}`, size: 0.98, line: 1.16, weight: 400 },
  shadows: { font: `"Shadows Into Light", ${REST}`, size: 0.96, line: 1.28, weight: 400 },
};
export const HAND_IDS = Object.keys(HANDS) as Hand[];

export type Paper = "cream" | "yellow" | "pink" | "blue" | "green";
export const PAPERS: Record<Paper, string> = {
  cream: "#ffffff",
  yellow: "#ffe795",
  pink: "#ffc6d7",
  blue: "#c2dff6",
  green: "#cfeab9",
};
export const PAPER_IDS = Object.keys(PAPERS) as Paper[];
const OLD_NOTES: Paper[] = ["cream", "cream", "yellow", "cream", "blue", "cream", "pink", "green"];

const INKS = ["#23306e", "#9c2540", "#1c5437", "#2b2a35", "#5f3190", "#6f4312", "#0d5667"];

/** A steady number from an id. */
export function hashOf(id: string, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  return (h ^ (h >>> 15)) >>> 0;
}

/** How someone writes: the hand they picked, or one that's always theirs. */
export function penOf(by: string) {
  const s = _get();
  const mine = by === "me";
  const id = mine ? (s.me?.id ?? "me") : by;
  const picked = mine ? s.me?.hand : (friendById(by)?.hand ?? s.others[by]?.hand);
  const hand =
    picked && picked in HANDS ? (picked as Hand) : HAND_IDS[hashOf(id, 7) % HAND_IDS.length];
  return { hand, ...HANDS[hand], ink: INKS[hashOf(id, 3) % INKS.length] };
}

export const paperOf = (p: Post): Paper =>
  p.paper && p.paper in PAPERS ? (p.paper as Paper) : OLD_NOTES[hashOf(p.id, 5) % OLD_NOTES.length];

/** Longer than this and it's set in the app's reading font instead of a hand. */
export const LONG = 160;
/** Handwriting shrinks a little as the note gets longer. */
export const noteSize = (n: number, wide = true) =>
  n <= 24 ? (wide ? 34 : 27) : n <= 56 ? (wide ? 29 : 23) : n <= 100 ? 25 : 22;

/** Lots of notes on it: a big moment, so it lies bigger on the table. */
export const isBig = (p: Post) => p.comments.length >= 6;
const plain = (p: Post) => !!p.text && !p.poll && !p.call && !p.ask && !p.voice;
const isPhoto = (p: Post) => !p.text && !p.video;
const small = (p: Post) =>
  !isBig(p) && (plain(p) ? p.caption.length <= 56 : isPhoto(p) && p.caption.length <= 24);

export type Spot = { post: Post; width: number; left: number; top: number; turn: number };

/** Width (in % of the table) of something lying on its own. */
function widthOf(p: Post) {
  if (p.poll || p.call || p.ask) return 92;
  if (p.voice) return 70;
  if (plain(p))
    return isBig(p) ? 88 : p.caption.length <= 56 ? 60 : p.caption.length <= 160 ? 74 : 90;
  return isBig(p) ? 90 : 76;
}

/**
 * Newest first. Two small things next to each other in time share a row (at
 * least one a note). Paired from the oldest up, so a new scene never makes the
 * rest of the table jump around.
 */
export function layTable(posts: Post[]): Spot[][] {
  const rows: Spot[][] = [];
  const lean = (p: Post, max: number) => ((hashOf(p.id, 1) % 200) / 100 - 1) * max || 0.6;
  for (let i = posts.length - 1; i >= 0; ) {
    const older = posts[i];
    const newer = posts[i - 1];
    if (newer && small(older) && small(newer) && (plain(older) || plain(newer))) {
      // The photo (if there is one) gets a little more room.
      const a = isPhoto(newer) ? 51 : isPhoto(older) ? 44 : 47;
      rows.push([
        { post: newer, width: a, left: 0, top: hashOf(newer.id, 2) % 16, turn: lean(newer, 3.4) },
        {
          post: older,
          width: 95 - a,
          left: 5,
          top: hashOf(older.id, 2) % 26,
          turn: lean(older, 3.4),
        },
      ]);
      i -= 2;
    } else {
      const width = widthOf(older);
      rows.push([
        {
          post: older,
          width,
          left: ((hashOf(older.id, 4) % 101) / 100) * (100 - width),
          top: 0,
          turn: lean(older, width > 85 ? 1 : 2.4),
        },
      ]);
      i -= 1;
    }
  }
  return rows.reverse();
}

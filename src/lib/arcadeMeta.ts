import type { DailyId } from "@/lib/daily";

/** What each daily arcade game is called and looks like. Shared by the web and phone apps. */
export type ArcadeMeta = {
  name: string;
  emoji: string;
  tone: string;
  blurb: string;
  how: string;
  unit: string;
  /** Has its own Start (or "tap to start"): the try counts from there, not from Play. */
  ownStart?: true;
};

export const ARCADE_META: Record<DailyId, ArcadeMeta> = {
  "tap-rush": {
    ownStart: true,
    name: "Tap Rush",
    emoji: "🎯",
    tone: "var(--pink)",
    blurb: "20 seconds. Tap the dot wherever it lands.",
    how: "The clock starts on your first tap. Every hit is a point.",
    unit: "taps",
  },
  "quick-math": {
    name: "Quick Maths",
    emoji: "🧮",
    tone: "var(--sky)",
    blurb: "30 seconds of mental maths. No calculators, Sharma ji.",
    how: "Pick the right answer. One point each.",
    unit: "correct",
  },
  "colour-clash": {
    name: "Colour Clash",
    emoji: "🎨",
    tone: "var(--sun)",
    blurb: "Does the word match its colour? Your brain will lie to you.",
    how: "Match if the word and its ink colour agree. 30 seconds.",
    unit: "correct",
  },
  "pair-up": {
    ownStart: true,
    name: "Pair Up",
    emoji: "🃏",
    tone: "var(--lime)",
    blurb: "Find all 8 pairs. Time left is bonus points.",
    how: "10 points a pair, plus every second left on the clock.",
    unit: "points",
  },
  "odd-one-out": {
    name: "Odd One Out",
    emoji: "👀",
    tone: "var(--pink)",
    blurb: "One emoji is different. Find it. Then again. Faster.",
    how: "Tap the odd one. The grid gets bigger. Wrong taps cost a point. 30 seconds.",
    unit: "found",
  },
  pattern: {
    name: "Pattern Recall",
    emoji: "🧠",
    tone: "var(--sky)",
    blurb: "Watch the pads light up. Repeat it. It keeps getting longer.",
    how: "Repeat the sequence. One mistake and it's over. Score = longest pattern.",
    unit: "long",
  },
  reflex: {
    ownStart: true,
    name: "Reflex",
    emoji: "⚡",
    tone: "var(--sun)",
    blurb: "Wait for green. Tap. Jump early and you get nothing.",
    how: "5 rounds. The faster you tap after it turns green, the more points.",
    unit: "points",
  },
  sec25: {
    ownStart: true,
    name: "25 Sec",
    emoji: "⏱️",
    tone: "#8C6CF0",
    blurb: "Count 25 seconds in your head. No clock. Stop as close as you can.",
    how: "Tap Start, count, tap Stop. Closest to 25.000 seconds wins.",
    unit: "",
  },
  "tile-dash": {
    ownStart: true,
    name: "Tile Dash",
    emoji: "🎹",
    tone: "#5BE0E8",
    blurb: "Tap the dark tiles as they slide down and play the tune. It speeds up.",
    how: "Miss a tile or tap an empty spot and it's over. One point a tile.",
    unit: "tiles",
  },
  "stack-up": {
    ownStart: true,
    name: "Stack Up",
    emoji: "🧱",
    tone: "#9B7BFF",
    blurb: "Drop the sliding block on the tower. Overhang gets sliced off.",
    how: "Tap to drop. Land it exactly for a perfect. Score = how high you stack.",
    unit: "high",
  },
  "arrow-swipe": {
    ownStart: true,
    name: "Arrow Swipe",
    emoji: "⬆️",
    tone: "#2FD08A",
    blurb: "Green: swipe that way. Red: swipe the other way. Don't think. Swipe.",
    how: "30 seconds. One point a right swipe; wrong ones cost a point.",
    unit: "right",
  },
  "one-to-25": {
    ownStart: true,
    name: "1 to 25",
    emoji: "🔢",
    tone: "#FFB547",
    blurb: "Tap 1, 2, 3… all the way to 25. Fastest finger wins.",
    how: "Tap the numbers in order. A wrong tap adds a second. Lowest time wins.",
    unit: "",
  },
  rickshaw: {
    ownStart: true,
    name: "Rickshaw Run",
    emoji: "🛺",
    tone: "#F7C948",
    blurb: "Dodge cows, scooters and roadblocks. It only gets faster.",
    how: "Tap left or right (or swipe) to change lanes. One point a row dodged.",
    unit: "dodged",
  },
  "chai-catch": {
    ownStart: true,
    name: "Chai Catch",
    emoji: "☕",
    tone: "#E08A4B",
    blurb: "Catch the snacks in your chai. Skip the chillies.",
    how: "Slide the cup. Snacks +1, ⭐ +3, 🌶️ −2. 30 seconds.",
    unit: "points",
  },
  "hot-cold": {
    ownStart: true,
    name: "Hot or Cold",
    emoji: "🔥",
    tone: "#FF7A45",
    blurb: "Hot or cold? Decide in a blink. 30 seconds.",
    how: "Tap 🔥 or ❄️ (or swipe). One point each; wrong ones cost a point.",
    unit: "right",
  },
  pitch: {
    ownStart: true,
    name: "Perfect Pitch",
    emoji: "🎵",
    tone: "#B28BFF",
    blurb: "Hear one tone, once. Slide to find it again. How good is your ear?",
    how: "One tone, one guess. Closest match wins. Turn your sound on.",
    unit: "",
  },
};

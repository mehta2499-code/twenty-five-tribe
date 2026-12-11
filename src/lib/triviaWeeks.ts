/**
 * Weekly trivia: 5 new topics every week, switching every Friday at 9 PM
 * India time (with a push). After week 8 it loops back to week 1.
 */
import { WEEK_TOPICS } from "@/lib/trivia/topics";

/** How many weeks the rotation has (the questions live in trivia/weeks.ts). */
const WEEK_COUNT = WEEK_TOPICS.length;

/**
 * Topics switch every Friday at 9 PM India time. Week 1 counts from Friday
 * 13 Nov 2026, 9 PM (UTC+5:30). Keep in sync with public.trivia_week_now().
 */
const ANCHOR = Date.UTC(2026, 10, 13, 15, 30);
const WEEK_MS = 7 * 24 * 3600_000;

/** Which week of the rotation it is (0-7). */
export function weekIndex(now = Date.now()) {
  const n = Math.floor((now - ANCHOR) / WEEK_MS);
  return ((n % WEEK_COUNT) + WEEK_COUNT) % WEEK_COUNT;
}

/** This week's pack ids. */
export const thisWeekIds = (now = Date.now()) => WEEK_TOPICS[weekIndex(now)].map((p) => p.id);

/** When the topics change next. */
export function nextSwitch(now = Date.now()) {
  const n = Math.floor((now - ANCHOR) / WEEK_MS);
  return ANCHOR + (n + 1) * WEEK_MS;
}

/** "in 3 days", "tomorrow", "in 5 hours". */
export function switchesIn(now = Date.now()) {
  const ms = nextSwitch(now) - now;
  const days = Math.floor(ms / (24 * 3600_000));
  if (days >= 2) return `in ${days} days`;
  if (days === 1) return "tomorrow";
  const hours = Math.max(1, Math.ceil(ms / 3600_000));
  return `in ${hours} hour${hours === 1 ? "" : "s"}`;
}

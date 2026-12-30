/**
 * Christmas: every year the app dresses up from 12:00 AM on 25 December until
 * New Year (the last minute of 31 December), India time, then goes back to
 * normal by itself. The greeting and the push are for the 25th only.
 * Add ?xmas=1 to any app link to preview it for the rest of the day (?xmas=0 stops).
 *
 * One shared clock for the whole app (avatars use it too), and while it's on
 * the page gets an `xmas` class so CSS can add the touches.
 */
import { useSyncExternalStore } from "react";
import { startSnowCaps, stopSnowCaps } from "@/lib/xmasSnow";

const KEY = "tf.xmas.preview";

let replayed = false;
/** Today in India. A preview lasts for the day it was opened, then ends itself. */
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

function preview(): boolean | null {
  try {
    const q = new URLSearchParams(location.search).get("xmas");
    if (q === "1") {
      localStorage.setItem(KEY, today());
      // Opening the preview link again shows the first-time things again.
      if (!replayed) for (const w of ["hello", "tune"]) localStorage.removeItem(`tf.xmas.${w}.try`);
      replayed = true;
    }
    if (q === "0") localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === today() ? true : null;
  } catch {
    return null;
  }
}

/** Is it 25 to 31 December in India right now? (Any year.) */
export function isChristmas(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3600_000);
  return ist.getUTCMonth() === 11 && ist.getUTCDate() >= 25;
}

/** Is it Christmas Day itself (or a preview)? For the "Merry Christmas" greeting. */
export function isChristmasDay(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3600_000);
  return isChristmas(now) ? ist.getUTCDate() === 25 : !!preview();
}

let on = false;
let started = false;
const subs = new Set<() => void>();

function check() {
  const next = preview() ?? isChristmas();
  if (next === on) return;
  on = next;
  document.documentElement.classList.toggle("xmas", on);
  if (on) startSnowCaps();
  else stopSnowCaps();
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  if (!started) {
    started = true;
    check();
    setInterval(check, 30_000);
  }
  return () => {
    subs.delete(f);
  };
}

/** True from 25 to 31 December; turns itself on and off at midnight. */
export function useChristmas() {
  return useSyncExternalStore(
    subscribe,
    () => on,
    () => false,
  );
}

/**
 * Things that happen once a year, the first time you open the app: the
 * greeting ("hello") and the music ("tune"). A preview keeps its own marks, so
 * trying it early doesn't use up the real one, even on a phone still in
 * preview when Christmas starts.
 */
const markKey = (what: "hello" | "tune") =>
  `tf.xmas.${what}.${!isChristmas() && preview() ? "try" : new Date(Date.now() + 5.5 * 3600_000).getUTCFullYear()}`;
export function firstTime(what: "hello" | "tune") {
  try {
    return !localStorage.getItem(markKey(what));
  } catch {
    return false; // can't remember it, so it would come back every time
  }
}
export function markSeen(what: "hello" | "tune") {
  try {
    localStorage.setItem(markKey(what), "1");
  } catch {
    // ignore
  }
}

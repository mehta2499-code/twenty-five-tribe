/**
 * Christmas: every year the app dresses up from 12:00 AM on 25 December until
 * New Year (the last minute of 31 December), India time, then goes back to
 * normal by itself. The greeting and the push are for the 25th only.
 * Add ?xmas=1 to any app link to preview it on another day (?xmas=0 stops).
 *
 * One shared clock for the whole app (avatars use it too), and while it's on
 * the page gets an `xmas` class so CSS can add the touches.
 */
import { useSyncExternalStore } from "react";
import { startSnowCaps, stopSnowCaps } from "@/lib/xmasSnow";

const KEY = "tf.xmas.preview";

function preview(): boolean | null {
  try {
    const q = new URLSearchParams(location.search).get("xmas");
    if (q === "1") localStorage.setItem(KEY, "1");
    if (q === "0") localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === "1" ? true : null;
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
  return preview() ?? (ist.getUTCMonth() === 11 && ist.getUTCDate() === 25);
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

/** This year, in India time: for things shown once on the day (the greeting). */
export const christmasYear = () => new Date(Date.now() + 5.5 * 3600_000).getUTCFullYear();

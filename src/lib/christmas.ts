/**
 * Christmas Day: the app dresses up from 12:00 AM to 11:59 PM on 25 December,
 * India time. Add ?xmas=1 to any app link to preview it on another day
 * (?xmas=0 turns the preview off again).
 */
import { useEffect, useState } from "react";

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

/** Is it 25 December in India right now? */
export function isChristmas(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3600_000);
  return ist.getUTCMonth() === 11 && ist.getUTCDate() === 25;
}

/** True all Christmas Day; turns itself on at midnight and off at the end of the day. */
export function useChristmas() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(preview() ?? isChristmas());
    check();
    const t = setInterval(check, 30_000);
    return () => clearInterval(t);
  }, []);
  return on;
}

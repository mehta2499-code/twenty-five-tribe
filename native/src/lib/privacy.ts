/**
 * Screenshots: off by default (same setting as the web app's Privacy page).
 * Off: Android blocks screenshots and screen recording; both phones cover the
 * app when it leaves the screen (so the app switcher shows nothing).
 */
import * as ScreenCapture from "expo-screen-capture";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";

const KEY = "tf.privacy.allowScreenshots";
const subs = new Set<() => void>();

export function allowScreenshots() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setAllowScreenshots(v: boolean) {
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    // ignore
  }
  void apply();
  subs.forEach((f) => f());
}

async function apply() {
  if (Platform.OS === "web") return;
  try {
    if (allowScreenshots()) await ScreenCapture.allowScreenCaptureAsync("privacy");
    else await ScreenCapture.preventScreenCaptureAsync("privacy");
  } catch {
    // Not available (simulator): nothing to do.
  }
}

/** Root layout: apply the setting, and say when to cover the app. */
export function usePrivacyCover() {
  const allow = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    allowScreenshots,
  );
  const [away, setAway] = useState(false);
  useEffect(() => {
    void apply();
  }, []);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) => setAway(st !== "active"));
    return () => sub.remove();
  }, []);
  return !allow && away && Platform.OS !== "web";
}

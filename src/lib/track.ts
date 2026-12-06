/**
 * Analytics: track(eventName, properties).
 *
 * Fire-and-forget: never awaited, never throws, never blocks the UI. Only
 * the event name and small non-personal properties (counts, true/false,
 * game names) are sent. Never message text, images, quiz answers or names.
 */
import { supabase } from "@/integrations/supabase/client";
import { uuid } from "@/lib/uuid";

export type EventName =
  | "app_open"
  | "game_call_posted"
  | "game_call_joined"
  | "pwa_installed"
  | "signup_completed"
  | "seat_added"
  | "quiz_started"
  | "quiz_completed"
  | "mutual_seat"
  | "blink_sent"
  | "post_created"
  | "game_started"
  | "leaderboard_viewed"
  | "screen";

type Props = Record<string, string | number | boolean | null>;

const ANON_KEY = "tf.anon";
let memoryAnon: string | null = null;

/** A random id for this browser, kept in localStorage, to count visitors before sign-up. */
export function anonId(): string {
  try {
    let id = localStorage.getItem(ANON_KEY);
    if (!id) {
      id = uuid();
      localStorage.setItem(ANON_KEY, id);
    }
    return id;
  } catch {
    memoryAnon ??= uuid();
    return memoryAnon;
  }
}

export function isStandalone(): boolean {
  try {
    return (
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

export function track(name: EventName, properties: Props = {}, now = false) {
  try {
    if (typeof window === "undefined") return;
    const send = () => {
      try {
        void supabase
          .rpc(
            "track_event" as never,
            { p_anon: anonId(), p_name: name, p_props: properties } as never,
          )
          .then(
            () => undefined,
            () => undefined,
          );
      } catch {
        // ignore
      }
    };
    // Off the critical path: after the current work and paint (unless the
    // page is being hidden, when idle callbacks may never run).
    if (now) send();
    else if ("requestIdleCallback" in window)
      (window as unknown as { requestIdleCallback: (f: () => void) => void }).requestIdleCallback(
        send,
      );
    else setTimeout(send, 0);
  } catch {
    // Analytics must never break the app.
  }
}

let opened = false;
/** Once per page load: app_open (with standalone), plus the install listener. */
export function trackAppOpen() {
  try {
    if (opened || typeof window === "undefined") return;
    opened = true;
    track("app_open", { standalone: isStandalone() });
    window.addEventListener("appinstalled", () => track("pwa_installed"));
  } catch {
    // ignore
  }
}

/** "/app/chat/123" → "chat", "/app/scenes/new" → "scenes/new". Never ids. */
export function screenOf(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "app") return null;
  const [a = "home", b] = parts.slice(1);
  return a === "scenes" && b === "new" ? "scenes/new" : a;
}

/**
 * Screen time: one "screen" event per visit to a screen, with the time it
 * was on screen (only while the app is visible). Leaving the app ends the
 * visit; coming back starts a new one.
 */
let cur: { screen: string; since: number } | null = null;
function endScreen() {
  if (!cur) return;
  const ms = Date.now() - cur.since;
  if (ms >= 1000) track("screen", { screen: cur.screen, ms: Math.min(ms, 30 * 60_000) }, true);
  cur = null;
}
let screenListening = false;
let lastScreen: string | null = null;
export function trackScreen(pathname: string) {
  try {
    if (typeof window === "undefined") return;
    const screen = screenOf(pathname);
    if (!screenListening) {
      screenListening = true;
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") endScreen();
        else if (lastScreen) cur = { screen: lastScreen, since: Date.now() };
      });
      window.addEventListener("pagehide", endScreen);
    }
    if (screen === cur?.screen) return;
    endScreen();
    lastScreen = screen;
    if (screen && document.visibilityState !== "hidden") cur = { screen, since: Date.now() };
  } catch {
    // Analytics must never break the app.
  }
}

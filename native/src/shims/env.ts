/**
 * The shared code (../src/lib) was written for the browser. On the phone, this
 * file fills in the few browser things it uses, so it runs unchanged:
 *
 * - localStorage: saved on the phone (SQLite), same synchronous API.
 * - document.visibilityState + "visibilitychange": follow the app going to
 *   the background and coming back (AppState).
 * - window.addEventListener("online" | "focus" | ...): coming back to the app.
 * - window.location: the web address, for links in emails.
 *
 * Must be imported before anything else (see index.ts).
 */
import "react-native-url-polyfill/auto";
import "expo-sqlite/localStorage/install";
import { AppState, Platform } from "react-native";

type Listener = (e?: unknown) => void;

if (Platform.OS !== "web") {
  const g = globalThis as unknown as Record<string, unknown>;

  const docListeners = new Map<string, Set<Listener>>();
  const winListeners = new Map<string, Set<Listener>>();
  const on = (map: Map<string, Set<Listener>>, type: string, fn: Listener) => {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type)!.add(fn);
  };
  const off = (map: Map<string, Set<Listener>>, type: string, fn: Listener) =>
    map.get(type)?.delete(fn);
  const fire = (map: Map<string, Set<Listener>>, type: string) =>
    map.get(type)?.forEach((fn) => {
      try {
        fn({ type });
      } catch (e) {
        console.warn(e);
      }
    });

  let visible = AppState.currentState !== "background";
  AppState.addEventListener("change", (state) => {
    const now = state === "active";
    // "inactive" (iOS app switcher, a pull-down) counts as still here.
    if (state === "inactive") return;
    if (now === visible) return;
    visible = now;
    fire(docListeners, "visibilitychange");
    // Supabase's sign-in refresh listens for this on window.
    fire(winListeners, "visibilitychange");
    if (now) {
      fire(winListeners, "focus");
      fire(winListeners, "online");
    } else {
      fire(winListeners, "pagehide");
      fire(winListeners, "blur");
    }
  });

  if (typeof g.document === "undefined") {
    g.document = {
      get visibilityState() {
        return visible ? "visible" : "hidden";
      },
      get hidden() {
        return !visible;
      },
      hasFocus: () => visible,
      addEventListener: (type: string, fn: Listener) => on(docListeners, type, fn),
      removeEventListener: (type: string, fn: Listener) => off(docListeners, type, fn),
    };
  }

  const win = g as Record<string, unknown>;
  if (typeof win.addEventListener !== "function") {
    win.addEventListener = (type: string, fn: Listener) => on(winListeners, type, fn);
    win.removeEventListener = (type: string, fn: Listener) => off(winListeners, type, fn);
  }
  if (!win.location) {
    win.location = {
      origin: "https://the25.world",
      href: "https://the25.world/",
      protocol: "https:",
      host: "the25.world",
      hostname: "the25.world",
      pathname: "/",
      search: "",
      hash: "",
      // The web app reloads itself after an update; the phone app updates itself.
      reload: () => {},
    };
  }
  if (typeof win.matchMedia !== "function") {
    win.matchMedia = (q: string) => ({
      matches: false,
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    });
  }
}

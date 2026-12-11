/**
 * Inside the phone app. The iPhone and Android apps show some screens (the
 * games, live rooms) from this web app in a window of their own. There the
 * phone app is in charge: it keeps the sign-in fresh, shows its own tab bar and
 * notifications, and opens chats and Scenes natively.
 *
 * The phone app sets window.__25embed before the page loads.
 */
type Bridge = { postMessage: (s: string) => void };

declare global {
  interface Window {
    __25embed?: boolean;
    ReactNativeWebView?: Bridge;
  }
}

export const embedded: boolean = (() => {
  if (typeof window === "undefined") return false;
  // Only inside the phone app (it provides the ReactNativeWebView bridge), so
  // a shared link can't switch a browser into this mode. `?embed=1` is for
  // trying it in a browser during development only.
  const tryingIt =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("embed") === "1";
  if (!window.ReactNativeWebView && !tryingIt) return false;
  try {
    if (window.__25embed || tryingIt) {
      sessionStorage.setItem("25.embed", "1");
      return true;
    }
    return sessionStorage.getItem("25.embed") === "1";
  } catch {
    return !!window.__25embed;
  }
})();

export type ToApp =
  | { type: "open"; url: string }
  | { type: "close" }
  | { type: "ready"; path: string };

/** Tell the phone app something (no-op in a browser). */
export function toApp(m: ToApp) {
  try {
    window.ReactNativeWebView?.postMessage(JSON.stringify(m));
  } catch {
    // ignore
  }
}

/**
 * Pages the phone app shows itself. Following a link to one of these from
 * inside the window hands it over to the app instead.
 */
const NATIVE = [
  /^\/app\/chat\//,
  /^\/app\/group\//,
  /^\/app\/chats$/,
  /^\/app\/feed/,
  /^\/app\/drop/,
  /^\/app\/home/,
  /^\/app\/profile/,
  /^\/app\/people/,
  /^\/app\/polls/,
  /^\/app\/activity/,
  /^\/app\/seat\//,
  /^\/app\/card\//,
  /^\/app\/privacy/,
  /^\/app\/recap/,
  /^\/vibe/,
  /^\/login/,
  /^\/walkthrough/,
];
export const handledByApp = (path: string) => NATIVE.some((r) => r.test(path));

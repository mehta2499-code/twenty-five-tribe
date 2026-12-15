/**
 * Phone notifications: ask once, register this phone's own push token
 * (Apple's on iPhone, Google's on Android) with the server, which sends to
 * Apple / Google directly. The token moves with whoever is signed in. Tapping
 * a notification opens the right screen.
 */
import * as Notifications from "expo-notifications";
import { router, type Href } from "expo-router";
import { Linking, Platform } from "react-native";
import { supabase } from "@/integrations/supabase/client";

let token: string | null = null;

if (Platform.OS !== "web") {
  // In the app already: the server skips pushes while you're active, so anything
  // that does arrive is worth a quiet banner.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function save(t: string) {
  token = t;
  await supabase.rpc("register_device_token" as never, { p_token: t, p_platform: Platform.OS } as never);
}

// Apple / Google can change a phone's token; keep the server's copy current.
if (Platform.OS !== "web")
  Notifications.addPushTokenListener((t) => {
    if (token && typeof t.data === "string") void save(t.data).catch(() => undefined);
  });

/** Ask for permission (once) and register this device. Safe to call on every launch. */
export async function registerPush(ask = true) {
  if (Platform.OS === "web") return;
  try {
    if (Platform.OS === "android")
      await Notifications.setNotificationChannelAsync("default", {
        name: "25",
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: "#c1ef62",
      });
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain && ask) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return;
    const t = (await Notifications.getDevicePushTokenAsync()).data;
    if (typeof t === "string") await save(t);
  } catch {
    // No network (or, on Android, no Firebase set up in this build): try again next launch.
  }
}

/** Before signing out: stop pushes to this phone for this account. */
export async function unregisterPush() {
  if (!token) return;
  try {
    await supabase.rpc("unregister_device_token" as never, { p_token: token } as never);
  } catch {
    // ignore
  }
}

/** The web app's links (in notifications) → screens in this app. */
export function routeFor(url?: string): Href | null {
  if (!url) return null;
  const [path, query = ""] = url.split("?");
  const q = new URLSearchParams(query);
  const m = (re: RegExp) => re.exec(path)?.[1];
  const chat = m(/^\/app\/chat\/([\w-]+)/);
  if (chat) return { pathname: "/chat/[id]", params: { id: chat } };
  const group = m(/^\/app\/group\/([\w-]+)/);
  if (group) return { pathname: "/group/[id]", params: { id: group } };
  if (path.startsWith("/app/feed")) {
    const post = q.get("post");
    return post ? { pathname: "/scene/[id]", params: { id: post } } : "/scenes";
  }
  if (path.startsWith("/app/drop")) return "/drop";
  const seat = m(/^\/app\/seat\/([\w-]+)/);
  if (seat) return { pathname: "/seat/[id]", params: { id: seat } };
  const card = m(/^\/app\/card\/([\w-]+)/);
  if (card) return { pathname: "/card/[id]", params: { id: card } };
  for (const p of ["people", "polls", "activity", "recap", "privacy"] as const)
    if (path.startsWith(`/app/${p}`)) return `/${p}`;
  if (path.startsWith("/app/play") || path.startsWith("/app/arcade") || path.startsWith("/app/today"))
    return { pathname: "/room", params: { path: url } };
  if (path.startsWith("/app/games")) return "/games";
  if (path.startsWith("/app/profile")) return "/profile";
  if (path.startsWith("/app/home")) return "/home";
  return null;
}

/** Open what a notification points to (or the web app for screens not built yet). */
export function openFromNotification(url?: string) {
  const r = routeFor(url);
  if (r) router.push(r);
  else if (url?.startsWith("/")) void Linking.openURL(`https://the25.world${url}`);
}

/** Start listening for taps (and handle the one that opened the app). */
export function listenForTaps() {
  if (Platform.OS === "web") return () => undefined;
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    openFromNotification(last.notification.request.content.data?.url as string | undefined);
    Notifications.clearLastNotificationResponse();
  }
  const sub = Notifications.addNotificationResponseReceivedListener((r) =>
    openFromNotification(r.notification.request.content.data?.url as string | undefined),
  );
  return () => sub.remove();
}

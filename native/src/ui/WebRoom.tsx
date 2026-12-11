/**
 * A window onto the25.world for the parts of 25 the phone app shows from the
 * web (the games and live rooms). It shares this app's sign-in: the app hands
 * its sign-in over before the page loads and again each time it refreshes, and
 * the page never refreshes it itself (see src/lib/embed.ts).
 *
 * Links to screens the app has natively (a chat, a Scene, the Drop…) open the
 * native screen instead.
 */
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, Linking, Platform, View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import { WebView, type WebViewMessageEvent, type WebViewProps } from "react-native-webview";
import { SUPABASE_URL, supabase } from "@/integrations/supabase/client";
import { routeFor } from "~/lib/push";
import { Button, SeatMark, T } from "./kit";
import { C } from "./theme";

// The package's class types don't line up with this React's; same component.
const WV = WebView as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebView> }>;

export const WEB = "https://the25.world";

/** Exactly our site (not a look-alike such as the25.world.example.com). */
const ours = (url?: string) => !!url && (url === WEB || url.startsWith(`${WEB}/`) || url.startsWith(`${WEB}?`));
const KEY = `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`;

type Msg = { type: "open"; url: string } | { type: "close" } | { type: "ready"; path: string };

export function WebRoom({
  path,
  bottom = 24,
  onClose,
  onPath,
}: {
  path: string;
  /** Space the page leaves at the bottom (px). */
  bottom?: number;
  /** The page has nothing more to show (or isn't signed in). */
  onClose?: () => void;
  /** The page moved to another address inside the window. Return true to
   * take it elsewhere: this window then steps back. */
  onPath?: (path: string) => boolean | void;
}) {
  const web = useRef<WebView>(null);
  const [session, setSession] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const canBack = useRef(false);

  // The sign-in to hand over, then every refresh after that.
  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (alive) setSession(data.session ? JSON.stringify(data.session) : "");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event !== "TOKEN_REFRESHED" || !s) return;
      setSession(JSON.stringify(s));
      web.current?.injectJavaScript(
          `window.__25setSession&&window.__25setSession(${JSON.stringify(JSON.stringify(s))});true;`,
        );
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Android back: back inside the page first, then leave.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const h = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canBack.current) {
        web.current?.goBack();
        return true;
      }
      return false;
    });
    return () => h.remove();
  }, []);

  const before = useMemo(
    () =>
      session === null
        ? ""
        : // Only ever on our own site: the sign-in never reaches another page.
          `if(location.origin===${JSON.stringify(WEB)}){window.__25embed=true;
try{sessionStorage.setItem("25.embed","1");${session ? `localStorage.setItem(${JSON.stringify(KEY)},${JSON.stringify(session)});` : ""}}catch(e){}
try{document.documentElement.style.setProperty("--embed-bottom","${bottom}px");}catch(e){}}
true;`,
    [session, bottom],
  );

  const onMessage = (e: WebViewMessageEvent) => {
    if (!ours(e.nativeEvent.url)) return;
    let m: Msg;
    try {
      m = JSON.parse(e.nativeEvent.data) as Msg;
    } catch {
      return;
    }
    if (m.type === "ready") {
      setReady(true);
      if (onPath?.(m.path)) web.current?.injectJavaScript("history.back();true;");
    } else if (m.type === "close") onClose?.();
    else if (m.type === "open" && typeof m.url === "string") {
      if (m.url.startsWith("/login") || m.url.startsWith("/walkthrough")) return;
      const r = routeFor(m.url);
      if (r) router.push(r);
    }
  };

  if (session === null) return <Loading />;
  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      {failed ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 14, padding: 24 }}>
          <T weight="bold" size={18}>
            Couldn't connect
          </T>
          <T color={C.ink2} center>
            Check your internet and try again.
          </T>
          <Button
            title="Try again"
            onPress={() => {
              setFailed(false);
              setReady(false);
              web.current?.reload();
            }}
          />
        </View>
      ) : null}
      <WV
        ref={web}
        source={{ uri: `${WEB}${path}${path.includes("?") ? "&" : "?"}embed=1` }}
        injectedJavaScriptBeforeContentLoaded={before}
        onMessage={onMessage}
        style={{ flex: failed ? 0 : 1, backgroundColor: C.page }}
        containerStyle={{ backgroundColor: C.page }}
        applicationNameForUserAgent="25App"
        originWhitelist={["https://*"]}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsBackForwardNavigationGestures={false}
        setSupportMultipleWindows={false}
        bounces={false}
        overScrollMode="never"
        pullToRefreshEnabled={false}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView
        textZoom={100}
        webviewDebuggingEnabled={__DEV__}
        onNavigationStateChange={(n) => (canBack.current = n.canGoBack)}
        onLoadEnd={() => setTimeout(() => setReady(true), 2500)}
        onError={() => setFailed(true)}
        onHttpError={(e) => e.nativeEvent.statusCode >= 500 && setFailed(true)}
        // Anything outside 25 (Spotify, a shared link) opens in the browser.
        onShouldStartLoadWithRequest={(r) => {
          if (ours(r.url) || r.url === "about:blank") return true;
          // Embedded players (Spotify) load inside the page.
          if (r.isTopFrame === false) return /^(https:|about:|blob:|data:)/.test(r.url);
          // Only real web links leave the app, never other apps' schemes.
          if (/^https?:\/\//.test(r.url)) void Linking.openURL(r.url);
          return false;
        }}
      />
      {!ready && !failed && <Loading overlay />}
    </View>
  );
}

function Loading({ overlay }: { overlay?: boolean }) {
  return (
    <Animated.View
      exiting={FadeOut.duration(220)}
      style={[
        { alignItems: "center", justifyContent: "center", backgroundColor: C.page },
        overlay ? { position: "absolute", inset: 0 } : { flex: 1 },
      ]}
    >
      <SeatMark size={72} />
    </Animated.View>
  );
}

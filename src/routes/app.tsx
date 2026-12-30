import { openLink } from "@/lib/activity";
import { markAway, onMyStatusChange, sendStatus } from "@/lib/status";
import { savePendingPath } from "@/lib/pending";
import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { trackScreen } from "@/lib/track";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { InAppBanner } from "@/components/InAppBanner";
import { WhatsNew, shouldShowWhatsNew } from "@/components/WhatsNew";
import { ChampionPopup } from "@/components/ChampionPopup";
import { PrivacyGate } from "@/components/PrivacyGate";
import { useChampions } from "@/lib/champion";
import { SeatMark } from "@/components/Logo";
import { Toast } from "@/components/SocialUI";
import { catchUpMessages, initLive } from "@/lib/live";
import { refreshGroups } from "@/lib/groups";
import { syncPush } from "@/lib/push";
import { clearError, clearNotice, useSocial } from "@/lib/social";
import { embedded, handledByApp, toApp } from "@/lib/embed";
import { useChristmas } from "@/lib/christmas";
import { NewYearGreeting } from "@/components/NewYearGreeting";
import {
  ChristmasGreeting,
  ChristmasTune,
  FairyLights,
  GemConfetti,
  Sleigh,
  Snowfall,
} from "@/components/Christmas";

let introShown = false;

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const s = useSocial();
  // Christmas Day: snow over the whole app.
  const xmas = useChristmas();

  // Which screens people use, and for how long (screen name only).
  useEffect(() => trackScreen(pathname), [pathname]);

  // Inside the phone app: pages it shows itself are handed over to it.
  useEffect(() => {
    if (!embedded) return;
    if (handledByApp(pathname)) {
      toApp({ type: "open", url: pathname + window.location.search });
      if (window.history.length > 1) window.history.back();
      else navigate({ to: "/app/games", replace: true });
    } else toApp({ type: "ready", path: pathname });
  }, [pathname, navigate]);

  // New features, once per phone, only on the main tabs (never over a game or a chat).
  const [news, setNews] = useState(false);
  useEffect(() => {
    if (embedded) return;
    if (["/app/home", "/app/games", "/app/chats"].includes(pathname) && shouldShowWhatsNew()) {
      const t = setTimeout(() => setNews(true), 1200);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  // A season just ended: bow to the champion of your 25 (main tabs only, after any "what's new").
  const [champs, champsDone] = useChampions();
  const champOn =
    !embedded &&
    !news &&
    !!champs &&
    ["/app/home", "/app/games", "/app/chats", "/app/feed"].includes(pathname);

  // Tab change: the page settles in with a short slide (no fade, no remount, so no flash).
  const columnRef = useRef<HTMLDivElement>(null);
  /** 1 = came from a swipe left (next tab), -1 = swipe right. */
  const swipeDir = useRef(0);
  const tab = pathname.split("/")[2] ?? "";

  // Swipe between the five tabs (like pages). Left = next tab, right = previous.
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const TAB_ORDER = ["home", "feed", "drop", "chats", "games"];
  const onSwipeStart = (e: React.TouchEvent) => {
    swipe.current = null;
    const onTab = !embedded && pathname === `/app/${tab}` && TAB_ORDER.includes(tab);
    if (!onTab || e.touches.length !== 1) return;
    const el = e.target as HTMLElement;
    // Not inside overlays, games, text boxes, or anything that scrolls sideways.
    if (el.closest(".fixed, [role=dialog], [data-noswipe], input, textarea, video, canvas")) return;
    for (let n: HTMLElement | null = el; n && n !== e.currentTarget; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX;
      if ((ox === "auto" || ox === "scroll") && n.scrollWidth > n.clientWidth) return;
    }
    const t = e.touches[0];
    swipe.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };
  const onSwipeEnd = (e: React.TouchEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s0.x;
    const dy = t.clientY - s0.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - s0.t > 700) return;
    const i = TAB_ORDER.indexOf(tab) + (dx < 0 ? 1 : -1);
    if (i < 0 || i >= TAB_ORDER.length) return;
    const to = `/app/${TAB_ORDER[i]}` as const;
    swipeDir.current = dx < 0 ? 1 : -1;
    navigate({ to: to as "/app/home" });
  };
  const firstTab = useRef(true);
  // New page: start at the top of the scroll box.
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pathname: path } = useLocation();
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [path]);

  useEffect(() => {
    if (firstTab.current) {
      firstTab.current = false;
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dir = swipeDir.current;
    swipeDir.current = 0;
    columnRef.current?.animate(
      dir
        ? [
            { transform: `translateX(${dir * 28}px)`, opacity: 0.6 },
            { transform: "none", opacity: 1 },
          ]
        : [{ transform: "translateY(6px)" }, { transform: "none" }],
      { duration: 200, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" },
    );
  }, [tab]);

  // The app is for signed-in people only: no demo friends. Not signed in → sign-in screen.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    initLive();
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session) setSignedIn(true);
      else {
        if (embedded) return toApp({ type: "close" });
        savePendingPath(window.location.pathname);
        navigate({ to: "/login", replace: true });
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && !embedded) navigate({ to: "/login", replace: true });
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  // Service worker: caches the app's built files on the phone for a fast start,
  // and tells us where to go when a notification is tapped.
  useEffect(() => {
    if (embedded || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { type?: string; url?: string } | null;
      if (d?.type === "open" && typeof d.url === "string" && d.url.startsWith("/")) {
        void catchUpMessages();
        refreshGroups();
        openLink(
          navigate as unknown as (o: { to: string; search?: Record<string, string> }) => unknown,
          d.url,
        );
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [navigate]);

  // While the app is open and visible, tell the server we're here so it holds
  // back push notifications (the in-app banner covers it).
  useEffect(() => {
    if (s.mode !== "live" || !s.me) return;
    // Also tells your 25 what you're doing (playing, on the Drop) for the Table.
    // Leaving (or hiding the app) uses markAway(), which iPhones don't cut off.
    const beat = () => sendStatus();
    beat();
    const t = setInterval(beat, 30_000);
    const off = onMyStatusChange(beat);
    const onVis = () => (document.visibilityState === "visible" ? sendStatus() : markAway());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", markAway);
    return () => {
      clearInterval(t);
      off();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", markAway);
    };
  }, [s.mode, s.me?.id]);

  // Notifications already allowed on this device: keep it registered.
  useEffect(() => {
    if (!embedded && s.mode === "live" && s.me) void syncPush();
  }, [s.mode, s.me?.id]);

  // Signed in but no name yet: finish setting up first.
  useEffect(() => {
    if (embedded) return;
    if (s.mode === "live" && s.needsProfile) navigate({ to: "/login" });
    else if (s.mode === "live" && s.me && !s.me.vibeDone && !s.loading) navigate({ to: "/vibe" });
  }, [s.mode, s.needsProfile, s.me, s.loading, navigate]);

  useEffect(() => {
    if (!signedIn || embedded) return;
    try {
      const done = localStorage.getItem("tf.walkthrough.done");
      if (!done) navigate({ to: "/walkthrough" });
    } catch {}

    // Privacy: optionally blur on tab hide (best-effort screenshot deterrent)
    const allow = (() => {
      try {
        return localStorage.getItem("tf.privacy.allowScreenshots") === "1";
      } catch {
        return true;
      }
    })();
    if (allow) return;

    const onHide = () => {
      if (document.visibilityState === "hidden") {
        document.documentElement.classList.add("privacy-blur");
      } else {
        document.documentElement.classList.remove("privacy-blur");
      }
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [navigate, signedIn]);

  // The opening logo plays once ever (first open on this phone), not on every sign-in.
  const [firstEver] = useState(() => {
    try {
      return !embedded && localStorage.getItem("tf.intro.seen") !== "1";
    } catch {
      return false;
    }
  });
  const [intro, setIntro] = useState(firstEver && !introShown);
  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => {
      introShown = true;
      try {
        localStorage.setItem("tf.intro.seen", "1");
      } catch {
        // ignore
      }
      setIntro(false);
    }, 2300);
    return () => clearTimeout(t);
  }, [intro]);

  // Wait until we know you're signed in and your real 25 has loaded, so the
  // screen never shows placeholder people first.
  if (intro || !signedIn || s.mode !== "live" || s.loading || (!s.me && !s.needsProfile))
    return (
      <div
        className="bg-background flex items-center justify-center"
        style={{ minHeight: "100dvh" }}
        aria-busy="true"
        aria-label="Loading your 25"
      >
        <div className="flex flex-col items-center px-8 text-center">
          {firstEver ? (
            <>
              <SeatMark loading size={200} label="Loading your 25" />
              <p
                className="tagline-in display mt-6"
                style={{ fontSize: 26, letterSpacing: "-0.01em" }}
              >
                Everyone else is noise.
              </p>
            </>
          ) : (
            // Returning: just a quiet loader while your 25 loads (in Christmas
            // colours with a Santa hat, 25 to 31 December).
            <SeatMark loading size={120} label="Loading your 25" />
          )}
          {!s.loading && s.error && (
            <>
              <p className="text-cool text-sm mt-6">{s.error}</p>
              <button onClick={() => window.location.reload()} className="btn-primary px-5">
                Try again
              </button>
            </>
          )}
        </div>
      </div>
    );

  return (
    <div className="h-[100dvh] overflow-hidden bg-background relative">
      {/* Soft colour behind everything, so the glass has something to show. */}
      <div aria-hidden="true" className="ambient" />
      {xmas && <Snowfall />}
      {xmas && !embedded && <FairyLights />}
      {xmas && !embedded && <Sleigh />}
      {xmas && <ChristmasGreeting />}
      {!embedded && <NewYearGreeting />}
      {xmas && !embedded && <ChristmasTune />}
      {xmas && <GemConfetti />}
      {/* Pages scroll inside this box, not the whole page: on iPhone a scrolling
          page can leave the bottom tab bar stuck halfway up the screen. */}
      <div id="app-scroll" ref={scrollRef} className="app-scroll">
        <div
          ref={columnRef}
          className={`mx-auto max-w-md ${embedded ? "" : "pb-32"} relative app-column`}
          // Inside the phone app, room for its own tab bar (it sets --embed-bottom).
          style={embedded ? { paddingBottom: "var(--embed-bottom, 40px)" } : undefined}
          onTouchStart={onSwipeStart}
          onTouchEnd={onSwipeEnd}
        >
          <Outlet />
        </div>
        {/* The tab bar lives in the same box as the pages, so sheets and chat
            screens (which sit above it) always cover it, iPhone included. */}
        {!embedded && <BottomNav />}
      </div>
      {!embedded && <InAppBanner />}
      {news && <WhatsNew onClose={() => setNews(false)} />}
      {champOn && champs && <ChampionPopup data={champs} onClose={champsDone} />}
      {!embedded && <PrivacyGate />}
      {s.error && <Toast text={s.error} onDone={() => clearError()} />}
      {!s.error && s.notice && <Toast text={s.notice} onDone={() => clearNotice()} />}
    </div>
  );
}

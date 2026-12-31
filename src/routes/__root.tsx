import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import { useEffect } from "react";
import { trackAppOpen } from "@/lib/track";
import appCss from "../styles.css?url";

export function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
      },
      { name: "theme-color", content: "#17151F" },
      // "Add to Home Screen" on iPhone: open full screen, like an app.
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "25" },
      // Solid status bar: with "translucent", newer iOS blurs whatever scrolls under it.
      // Translucent so our top bar's colour runs up behind the clock. A fixed strip
      // (StatusBarStrip) covers that area, so nothing ever scrolls under it blurred.
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { title: "25 — Everyone else is noise." },
      {
        name: "description",
        content: "Everyone else is noise. A social app for your 25 closest people.",
      },
      { property: "og:title", content: "25 — Everyone else is noise." },
      {
        property: "og:description",
        content: "Everyone else is noise. A social app for your 25 closest people.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "25 — Everyone else is noise." },
      {
        name: "twitter:description",
        content: "Everyone else is noise. A social app for your 25 closest people.",
      },
      {
        property: "og:image",
        content: "https://the25.world/og.png",
      },
      {
        name: "twitter:image",
        content: "https://the25.world/og.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        // No zooming anywhere: iPhone Safari ignores "user-scalable=no", so stop
        // pinch (gesture / two-finger move) and ctrl+wheel zoom here as well.
        children: `(function(){var n=function(e){e.preventDefault()};["gesturestart","gesturechange","gestureend"].forEach(function(t){document.addEventListener(t,n,{passive:false})});document.addEventListener("touchmove",function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});document.addEventListener("wheel",function(e){if(e.ctrlKey)e.preventDefault()},{passive:false});})();`,
      },
      {
        // Runs before the page is drawn: on the landing page, if this is the
        // Home Screen app or you're already signed in, go straight into the
        // app so the landing page never flashes.
        children: `(function(){try{if(location.pathname!=="/")return;var s=!!window.Capacitor||window.matchMedia&&matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;var t=localStorage.getItem("sb-yhtuvujroxdcsstbpipt-auth-token");if(s||t){document.documentElement.style.visibility="hidden";location.replace("/app/home");}}catch(e){}})();`,
      },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Hanken+Grotesk:wght@400..800&family=Gochi+Hand&family=Caveat:wght@600&family=Kalam&family=Reenie+Beanie&family=Patrick+Hand&family=Shadows+Into+Light&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Analytics: one app_open per visit (landing page included) + install listener.
  useEffect(() => trackAppOpen(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 pointer-events-none"
        style={{ height: "env(safe-area-inset-top)", background: "var(--band-top)", zIndex: 200 }}
      />
    </QueryClientProvider>
  );
}

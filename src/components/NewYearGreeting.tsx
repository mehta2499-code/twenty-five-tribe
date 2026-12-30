/**
 * "Happy New Year": fireworks over the whole screen, once a year, the first
 * time you open the app from 1 to 3 January (India time), or right at midnight
 * if you're already in it. Every rocket goes up from one of your 25. Tap the
 * sky to send up your own. The app itself keeps its normal look.
 * Add ?nye=1 to any app link to see it on another day; it doesn't use up the
 * real one.
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Avatar } from "@/components/Avatar";
import { useChristmas } from "@/lib/christmas";
import { Fireworks } from "@/lib/fireworks";
import { sfx } from "@/lib/sfx";
import { SEATS_TOTAL } from "@/lib/data";
import { useSocial } from "@/lib/social";

/** Only over the main tabs, never over a chat, a game or something being written. */
const TABS = ["/app/home", "/app/feed", "/app/chats", "/app/games", "/app/people"];

const ist = () => new Date(Date.now() + 5.5 * 3600_000);
const key = () => `tf.newyear.hello.${ist().getUTCFullYear()}`;
function due() {
  const d = ist();
  if (d.getUTCMonth() !== 0 || d.getUTCDate() > 3) return false;
  try {
    return !localStorage.getItem(key());
  } catch {
    return false; // can't remember it, so it would come back every time
  }
}
/** Something's already open on top of the page (a daily game, a sheet, a greeting). */
const covered = () =>
  [...document.querySelectorAll<HTMLElement>(".fixed.inset-0")].some(
    (el) => getComputedStyle(el).pointerEvents !== "none" && el.offsetHeight > 0,
  );

export function NewYearGreeting() {
  const { pathname } = useLocation();
  const xmas = useChristmas();
  const [year, setYear] = useState<number | null>(null);
  // Opened from the preview link: once per opening.
  const trial = useRef(
    typeof window !== "undefined" && new URLSearchParams(location.search).get("nye") === "1",
  );
  useEffect(() => {
    if (year !== null || !TABS.includes(pathname)) return;
    const look = () => {
      if (document.visibilityState !== "visible" || covered()) return;
      if (trial.current) {
        trial.current = false;
        const d = ist();
        return setYear(d.getUTCFullYear() + (d.getUTCMonth() === 11 ? 1 : 0));
      }
      // The tree and the snow go first.
      if (xmas || !due()) return;
      localStorage.setItem(key(), "1");
      setYear(ist().getUTCFullYear());
    };
    const first = setTimeout(look, 900);
    const again = setInterval(look, 2000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [pathname, xmas, year]);
  if (year === null) return null;
  return <Sky year={year} onClose={() => setYear(null)} />;
}

function Sky({ year, onClose }: { year: number; onClose: () => void }) {
  const { people } = useSocial();
  const crew = useRef(people.slice(0, SEATS_TOTAL)).current;
  const canvas = useRef<HTMLCanvasElement>(null);
  const faces = useRef<(HTMLSpanElement | null)[]>([]);
  const show = useRef<Fireworks | null>(null);
  const sky = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(-1);
  const calm = useRef(matchMedia("(prefers-reduced-motion: reduce)").matches).current;

  useEffect(() => {
    sky.current?.focus({ preventScroll: true });
    const el = canvas.current;
    if (calm || !el) return;
    const fw = new Fireworks(el);
    show.current = fw;
    const resize = () => fw.resize();
    window.addEventListener("resize", resize);
    // One rocket from each friend in turn, a few quick ones to open with.
    let k = 0;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      if (document.visibilityState === "visible") {
        const i = crew.length ? (k * 7) % crew.length : -1;
        const r = faces.current[i]?.getBoundingClientRect();
        const w = el.clientWidth;
        const h = el.clientHeight;
        const x0 = r ? r.left + r.width / 2 : w * (0.2 + Math.random() * 0.6);
        const y0 = r ? r.top : h;
        // Left, right, middle: spread over the sky, clear of the edges.
        const lane = [0.26, 0.74, 0.5][k % 3] + (Math.random() - 0.5) * 0.16;
        fw.launch(x0, y0, w * lane, h * (0.15 + Math.random() * 0.33));
        setLit(i);
        k++;
      }
      t = setTimeout(next, k < 6 ? 420 : 900 + Math.random() * 600);
    };
    t = setTimeout(next, 250);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", resize);
      fw.stop();
    };
  }, [calm, crew]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div
      ref={sky}
      tabIndex={-1}
      className="fixed inset-0 z-[95] flex flex-col ny-sky outline-none"
      role="dialog"
      aria-modal="true"
      aria-label="Happy New Year"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button") || calm) return;
        show.current?.launch(e.clientX, window.innerHeight, e.clientX, e.clientY);
        sfx.firework();
      }}
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 w-full h-full" />
      <div className="relative flex-1 flex flex-col items-center justify-end text-center px-6 pointer-events-none">
        <h1
          className="display"
          style={{
            fontSize: "clamp(44px, 14vw, 64px)",
            lineHeight: 0.98,
            letterSpacing: "-0.03em",
            textShadow: "0 2px 24px rgba(6,7,16,0.85)",
          }}
        >
          Happy New Year
        </h1>
        <p
          className="display tabular-nums mt-2"
          style={{ fontSize: 30, color: "#FFD08A", textShadow: "0 2px 16px rgba(6,7,16,0.9)" }}
        >
          {year}
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-md px-5 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-wrap justify-center gap-2 pointer-events-none" aria-hidden="true">
          {crew.map((p, i) => (
            <span
              key={p.id}
              ref={(el) => {
                faces.current[i] = el;
              }}
              className="rounded-full"
              style={{
                boxShadow:
                  lit === i ? "0 0 0 2px #FFD08A, 0 0 18px 4px rgba(255,190,98,0.65)" : undefined,
                transition: "box-shadow 0.35s",
              }}
            >
              <Avatar src={p.avatar} initials={p.initials} color={p.color} size={32} noHat />
            </span>
          ))}
        </div>
        <button className="btn-primary w-full mt-7" onClick={onClose}>
          Happy New Year!
        </button>
      </div>
    </div>
  );
}

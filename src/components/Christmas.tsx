/**
 * Christmas Day pieces: falling snow over the app, a greeting ribbon, and the
 * Christmas tree that takes the Table's place (your 25 hang on it as baubles).
 */
import { useEffect, useMemo, useState } from "react";
import { firstTime, isChristmasDay, markSeen } from "@/lib/christmas";
import { playClip, soundOn } from "@/lib/sfx";
import { Glyph3D } from "@/components/Glyph3D";
import { Confetti } from "@/components/SocialUI";
import { useGems } from "@/lib/gems";

/** Soft snow drifting down over everything. Taps go straight through it. */
export function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        left: (i * 37) % 100,
        size: 2 + ((i * 7) % 4),
        dur: 14 + ((i * 13) % 10),
        delay: -((i * 11) % 17),
        drift: ((i % 5) - 2) * 14,
        o: 0.35 + ((i * 3) % 5) * 0.12,
      })),
    [],
  );
  return (
    <div aria-hidden="true" className="xmas-snow">
      {flakes.map((f, i) => (
        <span
          key={i}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.o,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

import { BULBS } from "@/lib/xmasBulbs";

/**
 * Where the tree sits in its box. The tree is a Blender render (900x1200,
 * assets-src/blender/tree.py), shown as large as fits, standing on the bottom.
 * In the picture the tip is 6% from the top, the foliage ends 89% down, and
 * it is 44% of the picture's width either side of the middle at the base.
 */
export function treeGeom(W: number, H: number) {
  const s = Math.min(W / 900, H / 1200);
  const iw = 900 * s;
  const ih = 1200 * s;
  const left = (W - iw) / 2;
  const top = H - ih;
  const tipY = top + ih * 0.06;
  const baseY = top + ih * 0.89;
  // Half the tree's width at height y (px).
  const half = (y: number) => Math.max(0, ((y - tipY) / (baseY - tipY)) * iw * 0.444);
  return { left, top, iw, ih, tipY, baseY, half };
}

/**
 * Where each of n friends hangs on the tree (percent of the box), so nobody
 * overlaps: rows fit the tree's width at that height, and people are shared
 * out so every row is about as full as the others.
 */
export function treeSpots(n: number, W = 340, H = 480, face = 40): { x: number; y: number }[] {
  if (n <= 0) return [];
  const g = treeGeom(W, H);
  const top = g.tipY + (g.baseY - g.tipY) * 0.17;
  const bottom = g.baseY - face * 0.55;
  const gap = face * 1.22;
  const maxRows = Math.max(1, Math.floor((bottom - top) / gap) + 1);
  const rowsN = Math.min(maxRows, Math.max(1, Math.ceil(Math.sqrt(2 * n))));
  const ys = Array.from({ length: rowsN }, (_, r) =>
    rowsN === 1 ? (top + bottom) / 2 : top + (r / (rowsN - 1)) * (bottom - top),
  );
  const cap = ys.map((y) => Math.max(1, Math.floor((g.half(y) * 1.7 + face * 0.2) / (face * 1.2))));
  const count = ys.map(() => 0);
  for (let k = 0; k < n; k++) {
    // Share people out top to bottom (wider rows take more), never past a row's room.
    const score = (r: number) => (count[r] >= cap[r] ? 99 : 0) + (count[r] + 1) / Math.sqrt(cap[r]);
    let best = -1;
    for (let r = rowsN - 1; r >= 0; r--) if (best < 0 || score(r) < score(best)) best = r;
    count[best]++;
  }
  const out: { x: number; y: number }[] = [];
  ys.forEach((y, r) => {
    const c = count[r];
    if (!c) return;
    const span = g.half(y) * 0.85;
    for (let i = 0; i < c; i++) {
      const u = c === 1 ? 0.5 : i / (c - 1);
      const x = W / 2 - span + u * span * 2;
      out.push({ x: (x / W) * 100, y: ((y + (i % 2 ? face * 0.06 : 0)) / H) * 100 });
    }
  });
  return out;
}

/** Bauble rims: deep red, gold, silver, wine and champagne, like real glass ornaments. */
export const BAUBLES = ["#B3242F", "#C9A24A", "#C3C7CF", "#7D1E2C", "#D8B76A"];

/** The tree, plus a soft warm glow on each of its lights. */
export function ChristmasTree({ width, height }: { width: number; height: number }) {
  const g = treeGeom(width, height);
  return (
    <div aria-hidden="true" className="absolute inset-0 xmas-tree">
      {/* Warm light pooling on the floor under the tree. */}
      <span
        className="absolute rounded-full"
        style={{
          left: width / 2 - g.iw * 0.5,
          top: g.baseY - g.ih * 0.02,
          width: g.iw,
          height: g.ih * 0.12,
          background: "radial-gradient(closest-side, rgba(255,170,90,0.34), transparent)",
        }}
      />
      <img
        src="/assets/xmas/tree.webp?v=2"
        alt=""
        draggable={false}
        className="absolute select-none"
        style={{ left: g.left, top: g.top, width: g.iw, height: g.ih }}
      />
      {BULBS.map(([x, y], i) => (
        <span
          key={i}
          className="xmas-light"
          style={{
            left: g.left + (x / 100) * g.iw,
            top: g.top + (y / 100) * g.ih,
            animationDelay: `${-((i * 7) % 11) * 0.6}s`,
          }}
        />
      ))}
    </div>
  );
}

/** A string of warm fairy lights hanging along the top of the screen. */
export function FairyLights() {
  const n = 14;
  const COLS = ["#FFD27A", "#FF7A7A", "#9BE39B", "#FFD27A", "#8FC2FF"];
  // The wire sags between hooks; bulbs hang from it.
  const pts = Array.from({ length: n }, (_, i) => {
    const x = (i + 0.5) / n;
    const sag = Math.sin((x * n * Math.PI) / 3.5) ** 2;
    return { x: x * 100, y: 5 + sag * 9 };
  });
  return (
    <div aria-hidden="true" className="xmas-lights">
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" width="100%" height="100%">
        <path
          d={`M0 5 ${pts.map((p) => `L${p.x} ${p.y - 1.5}`).join(" ")} L100 5`}
          fill="none"
          stroke="rgba(20,40,25,0.9)"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {pts.map((p, i) => (
        <span
          key={i}
          style={
            {
              left: `${p.x}%`,
              top: `${p.y * 5}%`,
              "--c": COLS[i % COLS.length],
              animationDelay: `${-((i * 5) % 9) * 0.7}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Now and then Santa's sleigh flies across the top of the screen. */
export function Sleigh() {
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout>;
    const next = (first: boolean) => {
      t = setTimeout(
        () => {
          setRun(Date.now());
          next(false);
        },
        first ? 6000 : 45_000 + Math.random() * 45_000,
      );
    };
    next(true);
    return () => clearTimeout(t);
  }, []);
  if (!run) return null;
  return (
    <div key={run} aria-hidden="true" className="xmas-sleigh">
      <img src="/assets/xmas/sleigh.webp" alt="" draggable={false} />
    </div>
  );
}

/** Snow shaken off the tree when you tap it: flakes tumble down from the branches. */
export function TreeSnowPuff({ width, height }: { width: number; height: number }) {
  const g = treeGeom(width, height);
  const flakes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const y = g.tipY + (((i * 37) % 100) / 100) * (g.baseY - g.tipY) * 0.9;
        const x = width / 2 + (((i * 53) % 100) / 50 - 1) * g.half(y) * 0.9;
        return { x, y, s: 3 + (i % 3), d: (i % 6) * 40, fall: 50 + ((i * 29) % 60) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, height],
  );
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ zIndex: 3 }}>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="xmas-puff"
          style={
            {
              left: f.x,
              top: f.y,
              width: f.s,
              height: f.s,
              animationDelay: `${f.d}ms`,
              "--fall": `${f.fall}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * About 10 seconds of "Jingle Bells", once a year: the first time you open the
 * app while it's dressed up. Phones only allow sound after a tap, so it starts
 * with your first one (usually the greeting's button). Off if game sounds are.
 */
export function ChristmasTune() {
  useEffect(() => {
    if (!soundOn() || !firstTime("tune")) return;
    // Fetched ahead, so it starts right with the tap.
    const file = fetch("/assets/xmas/jingle.mp3").then((r) => {
      if (!r.ok) throw new Error("no tune");
      return r.arrayBuffer();
    });
    file.catch(() => undefined);
    let stop: (() => void) | undefined;
    let gone = false;
    const off = () => {
      document.removeEventListener("click", start, true);
    };
    const start = () => {
      if (document.querySelector(".ny-sky")) return; // not over the New Year fireworks
      off();
      if (!soundOn()) return;
      void playClip(file, 0.55)
        .then((s) => {
          if (gone) return s();
          stop = s;
          markSeen("tune");
        })
        .catch(() => undefined);
    };
    const hide = () => {
      if (document.visibilityState === "hidden") stop?.();
    };
    document.addEventListener("click", start, true);
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone = true;
      off();
      document.removeEventListener("visibilitychange", hide);
      stop?.();
    };
  }, []);
  return null;
}

/** "Merry Christmas from 25": once on the day, the first time you open the app. */
export function ChristmasGreeting() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!isChristmasDay()) return; // the theme stays till New Year, the greeting doesn't
    if (!firstTime("hello")) return;
    const t = setTimeout(() => {
      // Marked as seen once it actually shows.
      markSeen("hello");
      setOpen(true);
    }, 900);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center px-6"
      style={{ background: "rgba(10,8,14,0.6)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Merry Christmas from 25"
      onClick={() => setOpen(false)}
    >
      <div
        className="pop w-full max-w-[340px] rounded-[28px] px-6 pt-5 pb-6 text-center relative overflow-hidden"
        style={{
          background: "linear-gradient(170deg, #B81F33, #8E1526 70%)",
          color: "#fff",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <Glyph3D name="santa" size={120} animate fps={3} />
        <p className="display mt-2" style={{ fontSize: 28, lineHeight: 1.05 }}>
          Merry Christmas from 25
        </p>
        <p className="mt-2 font-semibold" style={{ fontSize: 15, opacity: 0.9 }}>
          Your 25 are on the tree today. Go say hi.
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-5 w-full rounded-full font-extrabold"
          style={{ minHeight: 48, fontSize: 16, background: "#fff", color: "#8E1526" }}
        >
          Merry Christmas!
        </button>
      </div>
    </div>
  );
}

/** Christmas Day: a burst of gift-wrap confetti whenever you earn gems. */
export function GemConfetti() {
  const w = useGems();
  const [fire, setFire] = useState(0);
  const total = w ? w.balance + w.today : null;
  useEffect(() => {
    if (total === null) return;
    const k = "tf.xmas.gems";
    try {
      const before = Number(localStorage.getItem(k) ?? NaN);
      localStorage.setItem(k, String(total));
      if (Number.isFinite(before) && total > before) setFire(Date.now());
    } catch {
      /* private mode: no confetti */
    }
  }, [total]);
  return <Confetti fire={fire} />;
}

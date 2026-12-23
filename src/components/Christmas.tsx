/**
 * Christmas Day pieces: falling snow over the app, a greeting ribbon, and the
 * Christmas tree that takes the Table's place (your 25 hang on it as baubles).
 */
import { useEffect, useMemo, useRef } from "react";
import { Glyph3D } from "@/components/Glyph3D";

/** Soft snow drifting down over everything. Taps go straight through it. */
export function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        left: (i * 37) % 100,
        size: 3 + ((i * 7) % 5),
        dur: 9 + ((i * 13) % 9),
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

/** "Merry Christmas" under the Table's header, with Santa waving. */
export function ChristmasRibbon() {
  return (
    <div className="px-5 mt-3">
      <div
        className="rounded-[20px] pl-5 pr-2 flex items-center justify-between overflow-hidden"
        style={{
          height: 60,
          background: "linear-gradient(100deg, #B81F33, #D7384A 60%, #A51B2D)",
          color: "#fff",
          boxShadow: "0 10px 26px rgba(184,31,51,0.35), inset 0 1px 0 rgba(255,255,255,0.18)",
        }}
      >
        <span className="display" style={{ fontSize: 22, lineHeight: 1 }}>
          Merry Christmas
        </span>
        <Glyph3D name="santa" size={64} animate fps={3} label="Santa waving" />
      </div>
    </div>
  );
}

/** The tree's half-width (percent of the box) at height y (percent): 6% under the star, 44% at the base. */
const halfAt = (y: number) => 6 + ((y - 14) / 72) * 38;

/**
 * Where each of n friends hangs on the tree (percent of the box), so nobody
 * overlaps: rows fit the tree's width at that height, and people are shared
 * out so every row is about as full as the others.
 */
export function treeSpots(n: number, W = 340, H = 480, face = 40): { x: number; y: number }[] {
  if (n <= 0) return [];
  const top = 25;
  const bottom = 81;
  const gapY = ((face * 1.25) / H) * 100;
  const maxRows = Math.max(1, Math.floor((bottom - top) / gapY) + 1);
  const rowsN = Math.min(maxRows, Math.max(1, Math.ceil(Math.sqrt(2 * n))));
  const ys = Array.from({ length: rowsN }, (_, r) =>
    rowsN === 1 ? (top + bottom) / 2 : top + (r / (rowsN - 1)) * (bottom - top),
  );
  const cap = ys.map((y) =>
    Math.max(1, Math.floor(((halfAt(y) * 1.7 * W) / 100 + face * 0.2) / (face * 1.2))),
  );
  const count = ys.map(() => 0);
  for (let k = 0; k < n; k++) {
    // The row with the most room left (lower rows win ties: the tree is wider there).
    let best = -1;
    for (let r = rowsN - 1; r >= 0; r--) {
      if (best < 0 || (count[r] + 1) / cap[r] < (count[best] + 1) / cap[best]) best = r;
    }
    count[best]++;
  }
  const out: { x: number; y: number }[] = [];
  ys.forEach((y, r) => {
    const c = count[r];
    if (!c) return;
    const span = halfAt(y) * 0.85;
    for (let i = 0; i < c; i++) {
      const u = c === 1 ? 0.5 : i / (c - 1);
      out.push({ x: 50 - span + u * span * 2, y: y + (i % 2 ? 1.2 : -0.6) });
    }
  });
  return out;
}

/** Bauble colours, in turn. */
export const BAUBLES = ["#E0525C", "#F4C96B", "#5FC48A", "#7FB2FF", "#F29BC4", "#C9A8FF"];

/** A small seeded random, so the tree looks the same every time it's drawn. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The tree's outline: tip near the top, widest just above the trunk. */
const TIP = 0.13;
const BASE = 0.86;
const HALF = 0.46;
const halfPx = (y: number, W: number, H: number) =>
  Math.max(0, ((y / H - TIP) / (BASE - TIP)) * HALF * W);

/**
 * Paints a fir tree branch by branch, needle by needle: branches at the back
 * are darker, those in front catch the light from the upper left, and every
 * branch droops a little under its own weight.
 */
function paintTree(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const r = rng(25);
  const top = TIP * H;
  const base = BASE * H;
  // Shadow on the floor and the trunk.
  const sh = ctx.createRadialGradient(W / 2, base + H * 0.06, 0, W / 2, base + H * 0.06, W * 0.4);
  sh.addColorStop(0, "rgba(0,0,0,0.55)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(W / 2, base + H * 0.06, W * 0.4, H * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  const tw = W * 0.07;
  const tg = ctx.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
  tg.addColorStop(0, "#6B4A30");
  tg.addColorStop(0.45, "#4A311F");
  tg.addColorStop(1, "#24170E");
  ctx.fillStyle = tg;
  ctx.fillRect(W / 2 - tw / 2, base - H * 0.04, tw, H * 0.1);

  // Depth layers: back (dark, narrow), middle, front (lit, full width).
  const layers = [
    { depth: 0, light: 0.35, reach: 0.95, n: 150 },
    { depth: 1, light: 0.6, reach: 1, n: 170 },
    { depth: 2, light: 0.88, reach: 1.03, n: 150 },
  ];
  for (const L of layers) {
    for (let b = 0; b < L.n; b++) {
      // Branches are denser lower down, where the tree is wider.
      const q = r();
      const t = 0.45 * q + 0.55 * Math.sqrt(q);
      const y0 = top + t * (base - top);
      const half = halfPx(y0, W, H);
      if (half < 2) continue;
      const side = r() < 0.5 ? -1 : 1;
      // Front branches point a bit towards you (shorter on screen), back ones away.
      const spread = L.depth === 2 ? 0.35 + r() * 0.75 : 0.6 + r() * 0.45;
      const len = half * spread * L.reach;
      const droop = len * (0.18 + r() * 0.16);
      const x0 = W / 2 + side * r() * W * 0.012;
      const x1 = W / 2 + side * len;
      const y1 = y0 + droop;
      // Light comes from the upper left.
      const lit = Math.min(1, L.light * (side < 0 ? 1.08 : 0.78) * (0.8 + 0.25 * (1 - t)));
      // The branch itself.
      ctx.strokeStyle = `rgba(40,28,18,${0.5 * L.light})`;
      ctx.lineWidth = Math.max(0.6, W * 0.003);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2, y0 + droop * 0.15, x1, y1);
      ctx.stroke();
      // Needles along it, longer near the trunk.
      const needles = Math.round(14 + len / 2.2);
      for (let k = 0; k < needles; k++) {
        const u = k / needles;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + droop * u * u + droop * 0.15 * 2 * u * (1 - u);
        const nl = (W * 0.02 + r() * W * 0.014) * (1 - u * 0.4);
        for (const dir of [-1, 1]) {
          const ang = (side < 0 ? Math.PI : 0) + side * (0.55 + r() * 0.5) * dir + side * 0.35;
          const hue = 135 + r() * 18;
          const light = 9 + lit * 22 + r() * 8 + (dir < 0 ? 4 : 0) + (u > 0.82 ? 9 : 0);
          ctx.strokeStyle = `hsl(${hue} ${30 + r() * 16}% ${light}%)`;
          ctx.lineWidth = Math.max(0.7, W * 0.0028);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(ang) * nl, py + Math.sin(ang) * nl * 0.75 + nl * 0.35);
          ctx.stroke();
        }
      }
    }
    // Fill the core between layers so no gaps show through.
    if (L.depth === 0) {
      ctx.fillStyle = "#0F2E1D";
      ctx.beginPath();
      ctx.moveTo(W / 2, top + H * 0.02);
      ctx.lineTo(W / 2 - HALF * W * 0.72, base);
      ctx.lineTo(W / 2 + HALF * W * 0.72, base);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Soft shade on the right and at the bottom, so it reads as round.
  ctx.globalCompositeOperation = "source-atop";
  const g = ctx.createLinearGradient(W * 0.2, 0, W * 0.95, 0);
  g.addColorStop(0, "rgba(255,240,200,0.06)");
  g.addColorStop(0.5, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";
}

/** Warm fairy lights scattered through the branches (percent of the box). */
function lightSpots(n: number) {
  const r = rng(7);
  return Array.from({ length: n }, () => {
    const t = Math.sqrt(r());
    const y = TIP + 0.04 + t * (BASE - TIP - 0.06);
    const half = ((y - TIP) / (BASE - TIP)) * HALF * 0.9;
    const x = 0.5 + (r() * 2 - 1) * half;
    return { x: x * 100, y: y * 100, d: r() * 6, s: 0.7 + r() * 0.6 };
  });
}

/** The tree: painted once per size, plus warm lights that glow softly. */
export function ChristmasTree({ width, height }: { width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    paintTree(ctx, width, height);
  }, [width, height]);
  const lights = useMemo(() => lightSpots(46), []);
  return (
    <div aria-hidden="true" className="absolute inset-0 xmas-tree">
      <canvas ref={ref} style={{ width, height, display: "block" }} />
      {lights.map((l, i) => (
        <span
          key={i}
          className="xmas-light"
          style={{
            left: `${l.x}%`,
            top: `${l.y}%`,
            width: 4 * l.s,
            height: 4 * l.s,
            animationDelay: `${-l.d}s`,
          }}
        />
      ))}
    </div>
  );
}

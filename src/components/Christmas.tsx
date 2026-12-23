/**
 * Christmas Day pieces: falling snow over the app, a greeting ribbon, and the
 * Christmas tree that takes the Table's place (your 25 hang on it as baubles).
 */
import { useMemo } from "react";
import { Glyph3D } from "@/components/Glyph3D";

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
          background: "radial-gradient(closest-side, rgba(255,170,90,0.22), transparent)",
        }}
      />
      <img
        src="/assets/xmas/tree.webp"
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

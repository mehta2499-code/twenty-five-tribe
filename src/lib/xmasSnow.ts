/**
 * Christmas Day: snow settled on the cards and the bottom bar.
 *
 * The snow on each card is a little simulated pile: a depth for every pixel
 * along the card's top edge (following its rounded corners), plus how far it
 * hangs over the edge in drips. Brush it with a finger (or drag the mouse)
 * and it behaves like snow: some is shoved along in the direction you swipe
 * and heaps up ahead of your finger, the rest breaks off in clumps that are
 * flung the way you brushed and fall with gravity, and what's left slumps
 * into soft slopes instead of a clean cut. Drips under it drop off too.
 *
 * It comes back: clumps that fall onto another snowy card or the bottom bar
 * stay there, and a moment after you stop brushing, snowflakes drift down onto
 * the bare patches and build them up again until the snow is as it was.
 *
 * About one card in three gets snow (picked at random each visit); the
 * bottom bar ([data-snow]) always does. The canvases never take taps
 * (pointer-events: none). Started and stopped by the Christmas switch.
 */

const SEL = ".card, .snowcap, [data-snow]";
const ABOVE = 9; // how far the snow can pile up above the card's edge (px)
const BELOW = 18; // room for drips
const BRUSH = 13; // the finger's reach (px)
const SHARE = 0.35;
const MOST = 8.5; // the deepest a pile can get (px), so it fits the canvas
const REST = 2200; // how long after the last brush the snow starts coming back (ms)
const REFILL = 14; // about how long it takes to build up again (s)

type Cap = {
  el: HTMLElement;
  cv: HTMLCanvasElement;
  w: number;
  /** The card's top edge at each x (canvas px, from the canvas top). */
  edge: Float32Array;
  /** Snow depth above the edge, and how far it hangs below it. */
  depth: Float32Array;
  hang: Float32Array;
  /** What it looked like when it was untouched: the snow grows back to this. */
  full: Float32Array;
  fullHang: Float32Array;
  /** When it was last brushed (0: nothing to grow back), and flakes owed. */
  brushed: number;
  owed: number;
  sparkle: [number, number][];
  dirty: boolean;
};
/** A snowflake on its way to a bare patch. */
type Flake = {
  c: Cap;
  i: number;
  y: number;
  v: number;
  r: number;
  sway: number;
};
type Clump = {
  /** The card it came off, so it doesn't land straight back on it. */
  from: Cap | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  spin: number;
  a: number;
  life: number;
  // Little lumps that make up the clump, so it isn't a perfect ball.
  parts: [number, number, number][];
};

const caps = new Map<HTMLElement, Cap>();
// Cards that drew "no snow" this visit, so the choice sticks while you scroll.
const bare = new WeakSet<HTMLElement>();
let mo: MutationObserver | null = null;
let ro: ResizeObserver | null = null;
let fx: HTMLCanvasElement | null = null;
let clumps: Clump[] = [];
let flakes: Flake[] = [];
let raf = 0;
let then = 0; // the last frame's time
let wake: ReturnType<typeof setTimeout> | undefined;
// Where each finger was last, so we know which way and how fast it's brushing.
const last = new Map<number, { x: number; y: number; t: number }>();

/** A small seeded random, so each card's snow is its own shape. */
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

/** Lay fresh snow on a card. */
function settle(c: Cap) {
  const { el } = c;
  const w = el.clientWidth;
  c.w = w;
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2);
  const rand = rng(Math.floor(Math.random() * 1e9));
  const bar = !!el.dataset.snow;
  // Some cards caught a lot of snow, some only a dusting.
  const amount = bar ? 1.15 : 0.55 + rand() * 0.75;
  const ph = [rand() * 9, rand() * 9, rand() * 9, rand() * 9];
  const drips = Array.from(
    { length: Math.round(rand() * (w / 70) * amount) + (bar ? 2 : 0) },
    () => ({
      x: r + 10 + rand() * Math.max(10, w - 2 * r - 20),
      len: (4 + rand() * 11) * amount,
      wid: 3 + rand() * 4,
    }),
  );
  c.edge = new Float32Array(w + 1);
  c.depth = new Float32Array(w + 1);
  c.hang = new Float32Array(w + 1);
  for (let x = 0; x <= w; x++) {
    const d = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    c.edge[x] = ABOVE + (r ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0);
    // Thinner down the rounded corners, where snow slides off.
    const t = Math.min(1, Math.min(x, w - x) / Math.max(r * 0.9, 8));
    const ease = t * t * (3 - 2 * t);
    const lump =
      4.2 +
      1.5 * Math.sin(x / 23 + ph[0]) +
      0.9 * Math.sin(x / 9 + ph[1]) +
      0.5 * Math.sin(x / 4.3 + ph[2]);
    c.depth[x] = Math.max(0, lump * amount * ease);
    let h = 1.6 + 0.7 * Math.sin(x / 13 + ph[3]);
    for (const p of drips) {
      const u = (x - p.x) / p.wid;
      if (Math.abs(u) < 1.6) h += p.len * Math.exp(-u * u * 1.6);
    }
    c.hang[x] = h * t;
  }
  c.full = c.depth.slice();
  c.fullHang = c.hang.slice();
  c.brushed = 0;
  c.owed = 0;
  c.sparkle = Array.from({ length: Math.round(w / 6) }, () => [rand() * w, rand()]);
  c.dirty = true;
}

function draw(c: Cap) {
  c.dirty = false;
  const { cv, w, edge, depth, hang } = c;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const h = ABOVE + BELOW;
  if (cv.width !== Math.round(w * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
  }
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  // The snow is drawn in runs: wherever there's any left.
  const has = (x: number) => depth[x] > 0.25 || hang[x] > 0.6;
  const shape = new Path2D();
  let x = 0;
  while (x <= w) {
    if (!has(x)) {
      x++;
      continue;
    }
    const s = x;
    while (x <= w && has(x)) x++;
    const e = x - 1;
    shape.moveTo(s, edge[s]);
    for (let i = s; i <= e; i++) shape.lineTo(i, edge[i] - depth[i]);
    for (let i = e; i >= s; i--) shape.lineTo(i, edge[i] + hang[i]);
    shape.closePath();
  }
  // Soft shadow under the snow, so it sits on the card.
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1.5;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#FFFFFF");
  g.addColorStop(ABOVE / h, "#F6F9FC");
  g.addColorStop(1, "#D5E2F0");
  ctx.fillStyle = g;
  ctx.fill(shape);
  ctx.restore();
  // Bluish shade underneath and on the drips, like real packed snow; a little sparkle.
  ctx.save();
  ctx.clip(shape);
  const sh = ctx.createLinearGradient(0, ABOVE - 1, 0, ABOVE + 12);
  sh.addColorStop(0, "rgba(160,185,215,0)");
  sh.addColorStop(1, "rgba(150,175,210,0.55)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, ABOVE - 1, w, BELOW + 2);
  for (const [sx, k] of c.sparkle) {
    const i = Math.round(sx);
    if (depth[i] < 1) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.55 + k * 0.45})`;
    ctx.fillRect(sx, edge[i] - depth[i] * k, 1, 1);
  }
  ctx.restore();
  // A bright rim along the top of the snow.
  ctx.beginPath();
  for (let i = 0; i <= w; i++) {
    if (depth[i] > 0.6) ctx.lineTo(i, edge[i] - depth[i] + 0.6);
    else ctx.moveTo(i + 1, edge[Math.min(w, i + 1)]);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function attach(el: HTMLElement) {
  if (caps.has(el) || bare.has(el) || el.clientWidth < 100) return;
  if (!el.dataset.snow && Math.random() > SHARE) {
    bare.add(el);
    return;
  }
  const clip = getComputedStyle(el).overflow !== "visible";
  const cv = document.createElement("canvas");
  cv.className = "xmas-cap";
  cv.setAttribute("aria-hidden", "true");
  // Cards that clip their edges get the snow just inside the top instead.
  cv.style.top = `${clip ? -ABOVE + 4 : -ABOVE}px`;
  const c = { el, cv, w: 0 } as Cap;
  el.appendChild(cv);
  caps.set(el, c);
  settle(c);
  draw(c);
  ro?.observe(el);
}

function scan() {
  document.querySelectorAll<HTMLElement>(SEL).forEach(attach);
  for (const [el, c] of caps)
    if (!el.isConnected) {
      caps.delete(el);
      ro?.unobserve(el);
      c.cv.remove();
    }
}

function clump(x: number, y: number, vx: number, vy: number, r: number, from: Cap | null): Clump {
  return {
    from,
    x,
    y,
    vx,
    vy,
    r,
    spin: (Math.random() - 0.5) * 0.3,
    a: Math.random() * 6,
    life: 1,
    parts: Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => [
      (Math.random() - 0.5) * r,
      (Math.random() - 0.5) * r,
      r * (0.5 + Math.random() * 0.5),
    ]),
  };
}

/**
 * The finger moved from (px,py) to (x,y): push the snow it touched.
 * vx/vy: how fast it's going (px per frame-ish).
 */
function brushAt(x: number, y: number, vx: number, vy: number) {
  const speed = Math.hypot(vx, vy);
  if (speed < 0.3) return;
  const dir = Math.sign(vx) || 1;
  for (const c of caps.values()) {
    const b = c.cv.getBoundingClientRect();
    if (x < b.left - BRUSH || x > b.right + BRUSH || y < b.top - BRUSH || y > b.bottom + BRUSH)
      continue;
    const lx = x - b.left;
    const ly = y - b.top;
    let carried = 0;
    const from = Math.max(0, Math.floor(lx - BRUSH));
    const to = Math.min(c.w, Math.ceil(lx + BRUSH));
    for (let i = from; i <= to; i++) {
      // Only the snow the finger actually reaches (near its height on the card).
      const top = c.edge[i] - c.depth[i];
      const bottom = c.edge[i] + c.hang[i];
      if (ly < top - BRUSH * 0.8 || ly > bottom + BRUSH * 0.6) continue;
      const f = 1 - Math.abs(i - lx) / BRUSH;
      if (f <= 0) continue;
      // Faster brushing moves more snow.
      const take = Math.min(c.depth[i], (1.2 + speed * 0.5) * f);
      c.depth[i] -= take;
      carried += take;
      // With the snow above gone, the drip below breaks off and falls.
      if (c.depth[i] < 1.2 && c.hang[i] > 2) {
        const drop = c.hang[i] - 1.2;
        c.hang[i] = 1.2 * (c.depth[i] / 1.2);
        if (Math.random() < 0.25)
          clumps.push(
            clump(b.left + i, b.top + c.edge[i] + drop / 2, vx * 0.2, 0.5, 1 + drop / 5, c),
          );
      } else if (c.depth[i] < 0.3) c.hang[i] *= 0.6;
    }
    if (carried <= 0) continue;
    c.dirty = true;
    c.brushed = performance.now();
    // About a third is shoved along and heaps up just ahead of the finger...
    const pushed = carried * (speed > 6 ? 0.15 : 0.35);
    const ahead = Math.round(lx + dir * (BRUSH + 3));
    for (let k = -4; k <= 4; k++) {
      const i = ahead + k;
      if (i < 0 || i > c.w || c.depth[i] <= 0.2) continue;
      c.depth[i] = Math.min(MOST, c.depth[i] + (pushed / 9) * (1 - Math.abs(k) / 5) * 1.8);
    }
    // ...the rest breaks off in clumps flung the way you brushed.
    let rest = carried - pushed;
    while (rest > 0.8) {
      const r = Math.min(rest, 1.4 + Math.random() * 2.6);
      rest -= r * 1.6;
      const i = Math.max(0, Math.min(c.w, Math.round(lx + (Math.random() - 0.5) * BRUSH)));
      clumps.push(
        clump(
          b.left + i,
          b.top + c.edge[i] - c.depth[i] - r,
          vx * (0.35 + Math.random() * 0.35) + (Math.random() - 0.5),
          -(0.6 + Math.random() * 1.8) + vy * 0.15,
          r,
          c,
        ),
      );
    }
    slump(c, from - 12, to + 12);
  }
}

/** Snow can't stand in a cliff: steep edges slide down into soft slopes. */
function slump(c: Cap, from: number, to: number) {
  const a = Math.max(0, from);
  const z = Math.min(c.w - 1, to);
  for (let pass = 0; pass < 6; pass++)
    for (let i = a; i <= z; i++) {
      const d = c.depth[i] - c.depth[i + 1];
      if (Math.abs(d) > 1.6) {
        const m = (Math.abs(d) - 1.6) * 0.35 * Math.sign(d);
        // Snow sliding onto bare card where it's been brushed clean
        // sometimes just falls off instead.
        if (m > 0 && c.depth[i + 1] < 0.2 && Math.random() < 0.5) c.depth[i] -= m;
        else if (m < 0 && c.depth[i] < 0.2 && Math.random() < 0.5) c.depth[i + 1] += m;
        else {
          c.depth[i] -= m;
          c.depth[i + 1] += m;
        }
      }
    }
}

/** Drop some snow on a pile: a soft little mound, no higher than `most` says. */
function land(c: Cap, x: number, area: number, spread: number, most: (i: number) => number) {
  const top = area / (spread * 1.77);
  for (let i = Math.max(0, Math.ceil(x - spread * 2)); i <= Math.min(c.w, x + spread * 2); i++) {
    const u = (i - x) / spread;
    const room = most(i) - c.depth[i];
    if (room > 0) c.depth[i] += Math.min(room, top * Math.exp(-u * u));
  }
  c.dirty = true;
}

/** Let brushed cards grow their snow back. True while there's more to come. */
function regrow(now: number, dt: number, H: number) {
  let busy = false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const c of caps.values()) {
    if (!c.brushed || now - c.brushed < REST) continue;
    const b = c.cv.getBoundingClientRect();
    // Scrolled away or on another page: it's simply back when you return.
    if (!b.width || b.bottom < 0 || b.top > H || b.right < 0 || b.left > innerWidth) {
      c.depth.set(c.full);
      c.hang.set(c.fullHang);
      c.brushed = 0;
      c.dirty = true;
      continue;
    }
    let bare = 0;
    let all = 0;
    let off = 0;
    for (let i = 0; i <= c.w; i++) {
      all += c.full[i];
      bare += Math.max(0, c.full[i] - c.depth[i]);
      // Heaps you pushed up settle, and drips creep back once there's snow above them.
      if (c.depth[i] > c.full[i]) c.depth[i] += (c.full[i] - c.depth[i]) * Math.min(1, dt * 0.35);
      if (c.depth[i] > c.full[i] * 0.7)
        c.hang[i] += (c.fullHang[i] - c.hang[i]) * Math.min(1, dt * 0.5);
      off += Math.abs(c.fullHang[i] - c.hang[i]) + Math.abs(c.full[i] - c.depth[i]);
    }
    c.dirty = true;
    if (off < c.w * 0.03) {
      c.depth.set(c.full);
      c.hang.set(c.fullHang);
      c.brushed = 0;
      continue;
    }
    busy = true;
    // The last thin gaps close by themselves (or all of it, with reduced motion).
    if (calm || bare < all * 0.08)
      for (let i = 0; i <= c.w; i++)
        if (c.depth[i] < c.full[i]) c.depth[i] += (c.full[i] - c.depth[i]) * Math.min(1, dt * 0.8);
    if (calm) continue;
    // Send flakes, mostly to where there's least snow.
    c.owed += (dt * Math.max(bare, all * 0.15)) / 9 / (REFILL / 2.5);
    while (c.owed >= 1) {
      c.owed--;
      if (flakes.length > 90) continue;
      let i = 0;
      let need = -1;
      for (let k = 0; k < 5; k++) {
        const j = Math.floor(Math.random() * (c.w + 1));
        const n = c.full[j] - c.depth[j];
        if (n > need) {
          need = n;
          i = j;
        }
      }
      if (need < 0.2) continue;
      flakes.push({
        c,
        i,
        y: Math.max(-10, b.top - 120 - Math.random() * 260),
        v: 95 + Math.random() * 75,
        r: 1.1 + Math.random() * 1.5,
        sway: Math.random() * 6,
      });
    }
  }
  return busy;
}

/** Wake up when the first brushed card is ready to grow its snow back. */
function sleep(now: number) {
  let next = Infinity;
  for (const c of caps.values()) if (c.brushed) next = Math.min(next, c.brushed + REST - now);
  clearTimeout(wake);
  if (next < Infinity)
    wake = setTimeout(
      () => {
        if (!raf) raf = requestAnimationFrame(tick);
      },
      Math.max(0, next) + 20,
    );
}

function tick(now: number) {
  raf = 0;
  // Seconds since the last frame (a fresh start counts as one ordinary frame).
  const dt = now - then > 100 || now <= then ? 1 / 60 : (now - then) / 1000;
  then = now;
  const busy = regrow(performance.now(), dt, innerHeight);
  if (!clumps.length && !flakes.length) {
    for (const c of caps.values()) if (c.dirty) draw(c);
    if (busy) raf = requestAnimationFrame(tick);
    else sleep(performance.now());
    return;
  }
  if (!fx) {
    fx = document.createElement("canvas");
    fx.className = "xmas-fx";
    fx.setAttribute("aria-hidden", "true");
    document.body.appendChild(fx);
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = innerWidth;
  const H = innerHeight;
  if (fx.width !== Math.round(W * dpr) || fx.height !== Math.round(H * dpr)) {
    fx.width = Math.round(W * dpr);
    fx.height = Math.round(H * dpr);
  }
  // Exactly the visible screen, in px: on phones 100vh is taller than what you
  // see (it counts the space behind the browser bar), which would stretch the
  // falling snow and put it lower than your finger.
  fx.style.width = `${W}px`;
  fx.style.height = `${H}px`;
  const ctx = fx.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // Where each snowy card is right now, for things to land on.
  const at = new Map<Cap, DOMRect>();
  for (const c of caps.values()) {
    const b = c.cv.getBoundingClientRect();
    if (b.width && b.bottom > 0 && b.top < H) at.set(c, b);
  }
  const drifting: Flake[] = [];
  ctx.fillStyle = "#FFFFFF";
  for (const f of flakes) {
    const b = at.get(f.c);
    if (!b || !f.c.el.isConnected || f.i > f.c.w) continue;
    f.y += f.v * dt;
    const ground = b.top + f.c.edge[f.i] - f.c.depth[f.i];
    if (f.y >= ground) {
      const { full } = f.c;
      land(f.c, f.i, 9 + f.r * 3, 4 + f.r, (i) => full[i]);
      continue;
    }
    // Sways on the way down, straightening out as it gets close.
    const x = b.left + f.i + Math.sin(f.y / 34 + f.sway) * Math.min(9, (ground - f.y) / 9);
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    drifting.push(f);
  }
  flakes = drifting;
  ctx.globalAlpha = 1;
  const next: Clump[] = [];
  clump: for (const k of clumps) {
    const was = k.y;
    // Gravity, a little air drag, and a tumble.
    k.vy += 0.32;
    k.vx *= 0.985;
    k.vy *= 0.995;
    k.x += k.vx;
    k.y += k.vy;
    k.a += k.spin;
    k.life -= 0.008;
    // Falling onto another snowy card or the bottom bar: it stays there.
    if (k.vy > 0)
      for (const [c, b] of at) {
        if (c === k.from) continue;
        const i = Math.round(k.x - b.left);
        if (i < 0 || i > c.w) continue;
        const ground = b.top + c.edge[i] - c.depth[i];
        if (was > ground || k.y < ground) continue;
        const { full } = c;
        land(c, i, k.r * k.r * 2.2, k.r + 3, (j) => Math.min(MOST, full[j] + 3));
        if (!c.brushed) c.brushed = performance.now(); // the extra settles in time
        continue clump;
      }
    // Big clumps sometimes break apart in the air.
    if (k.r > 2.6 && Math.random() < 0.025) {
      for (let s = 0; s < 3; s++)
        next.push(
          clump(
            k.x,
            k.y,
            k.vx + (Math.random() - 0.5) * 1.5,
            k.vy - Math.random(),
            k.r * 0.5,
            k.from,
          ),
        );
      continue;
    }
    if (k.life <= 0 || k.y > H + 20) continue;
    next.push(k);
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.a);
    ctx.globalAlpha = Math.min(1, k.life * 1.5);
    for (const [px, py, pr] of k.parts) {
      const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.4, 0, px, py, pr);
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(1, "#D3E0EE");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  clumps = next.slice(-220);
  for (const c of caps.values()) if (c.dirty) draw(c);
  if (!clumps.length && !flakes.length) ctx.clearRect(0, 0, W, H);
  if (clumps.length || flakes.length || busy) raf = requestAnimationFrame(tick);
  else sleep(performance.now());
}

function move(id: number, x: number, y: number) {
  const now = performance.now();
  const p = last.get(id);
  last.set(id, { x, y, t: now });
  if (!p || now - p.t > 120) return;
  // Speed in px per 16 ms, and every few px along the way so a fast swipe doesn't skip.
  const dt = Math.max(1, now - p.t) / 16;
  const vx = (x - p.x) / dt;
  const vy = (y - p.y) / dt;
  const steps = Math.max(1, Math.ceil(Math.hypot(x - p.x, y - p.y) / 5));
  for (let s = 1; s <= steps; s++)
    brushAt(p.x + ((x - p.x) * s) / steps, p.y + ((y - p.y) * s) / steps, vx, vy);
  if (!raf) raf = requestAnimationFrame(tick);
}

function onTouch(e: TouchEvent) {
  for (const t of Array.from(e.changedTouches)) move(t.identifier, t.clientX, t.clientY);
}
function onTouchEnd(e: TouchEvent) {
  for (const t of Array.from(e.changedTouches)) last.delete(t.identifier);
}
function onMouse(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  if (!(e.buttons & 1)) return void last.delete(-1);
  move(-1, e.clientX, e.clientY);
}

export function startSnowCaps() {
  if (mo) return;
  ro = new ResizeObserver((entries) => {
    for (const en of entries) {
      const c = caps.get(en.target as HTMLElement);
      if (c && Math.abs((en.target as HTMLElement).clientWidth - c.w) > 1) {
        settle(c);
        draw(c);
      }
    }
  });
  let t: ReturnType<typeof setTimeout> | undefined;
  mo = new MutationObserver(() => {
    clearTimeout(t);
    t = setTimeout(scan, 120);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  scan();
  document.addEventListener("touchstart", onTouch, { passive: true });
  document.addEventListener("touchmove", onTouch, { passive: true });
  document.addEventListener("touchend", onTouchEnd, { passive: true });
  document.addEventListener("touchcancel", onTouchEnd, { passive: true });
  document.addEventListener("pointermove", onMouse, { passive: true });
}

export function stopSnowCaps() {
  mo?.disconnect();
  ro?.disconnect();
  mo = ro = null;
  for (const c of caps.values()) c.cv.remove();
  caps.clear();
  fx?.remove();
  fx = null;
  clumps = [];
  flakes = [];
  clearTimeout(wake);
  cancelAnimationFrame(raf);
  raf = 0;
  last.clear();
  document.removeEventListener("touchstart", onTouch);
  document.removeEventListener("touchmove", onTouch);
  document.removeEventListener("touchend", onTouchEnd);
  document.removeEventListener("touchcancel", onTouchEnd);
  document.removeEventListener("pointermove", onMouse);
}

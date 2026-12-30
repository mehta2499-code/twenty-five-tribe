/**
 * Real-looking fireworks on a canvas: a rocket climbs, bursts into a sphere of
 * white-hot stars that take on their colour, slow down in the air, fall and
 * burn out. Draws nothing (and costs nothing) once the sky is empty.
 */
type RGB = [number, number, number];
type Shell = { kind: "ball" | "willow"; outer: RGB; inner?: RGB };
type Star = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  drag: number;
  fall: number;
  size: number;
  color: RGB;
  twinkle: boolean;
};
type Rocket = { x: number; y: number; x0: number; y0: number; x1: number; y1: number; t: number };

const GOLD: RGB = [255, 190, 98];
const SILVER: RGB = [255, 240, 214];
const RED: RGB = [255, 72, 58];
const GREEN: RGB = [118, 238, 128];
const BLUE: RGB = [104, 146, 255];
const VIOLET: RGB = [202, 128, 255];
const SHELLS: Shell[] = [
  { kind: "willow", outer: GOLD },
  { kind: "ball", outer: RED, inner: SILVER },
  { kind: "ball", outer: GOLD },
  { kind: "ball", outer: BLUE, inner: GOLD },
  { kind: "willow", outer: SILVER },
  { kind: "ball", outer: GREEN, inner: RED },
  { kind: "ball", outer: VIOLET, inner: SILVER },
];
const CLIMB = 1.05; // seconds from the ground to the burst
const MAX_STARS = 1000;

const css = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export class Fireworks {
  private ctx: CanvasRenderingContext2D | null;
  private stars: Star[] = [];
  private rockets: Rocket[] = [];
  private flashes: { x: number; y: number; r: number; t: number; color: RGB }[] = [];
  private raf = 0;
  private last = 0;
  private quiet = 0;
  private fade = 0;
  private next = 0;
  private w = 0;
  private h = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private onBurst?: () => void,
  ) {
    this.ctx = canvas.getContext("2d");
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  /** Send one up from (x0, y0) to burst at (x1, y1). */
  launch(x0: number, y0: number, x1: number, y1: number) {
    this.rockets.push({ x: x0, y: y0, x0, y0, x1, y1, t: 0 });
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.stars = [];
    this.rockets = [];
    this.flashes = [];
    this.ctx?.clearRect(0, 0, this.w, this.h);
  }

  private burst(x: number, y: number) {
    const shell = SHELLS[this.next++ % SHELLS.length];
    const willow = shell.kind === "willow";
    const reach = Math.min(this.w, 460) * (0.27 + Math.random() * 0.1);
    const drag = willow ? 1.7 : 2.3;
    const n = Math.min(willow ? 150 : 190, MAX_STARS - this.stars.length);
    for (let i = 0; i < n; i++) {
      // Evenly over a sphere, seen from the side: that's what gives it depth.
      const z = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const flat = Math.sqrt(1 - z * z);
      const core = !!shell.inner && i % 3 === 0;
      const v = reach * drag * (core ? 0.5 : 0.93 + Math.random() * 0.12);
      this.stars.push({
        x,
        y,
        vx: Math.cos(a) * flat * v,
        vy: Math.sin(a) * flat * v,
        age: 0,
        life: (willow ? 2.5 : 1.5) + Math.random() * (willow ? 1 : 0.6),
        drag,
        fall: reach * (willow ? 0.75 : 0.5),
        size: (willow ? 0.85 : 1.05) * (0.7 + Math.random() * 0.6),
        color: core ? shell.inner! : shell.outer,
        twinkle: Math.random() < (willow ? 0.7 : 0.3),
      });
    }
    this.flashes.push({ x, y, r: reach * 1.5, t: 0, color: shell.outer });
    this.onBurst?.();
  }

  private frame = (now: number) => {
    const c = this.ctx;
    if (!c) return;
    const dt = Math.min(0.034, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    // What was drawn before fades out, which leaves each star its tail.
    // (In steps: many tiny fades would round to nothing and leave a stain.)
    this.fade += dt;
    if (this.fade > 0.045) {
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = `rgba(0,0,0,${1 - Math.exp(-this.fade * 6)})`;
      c.fillRect(0, 0, this.w, this.h);
      this.fade = 0;
    }
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";

    this.flashes = this.flashes.filter((f) => (f.t += dt) < 0.22);
    for (const f of this.flashes) {
      const a = (1 - f.t / 0.22) * 0.09;
      const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, css([255, 250, 235], a * 2));
      g.addColorStop(0.25, css(f.color, a));
      g.addColorStop(1, css(f.color, 0));
      c.fillStyle = g;
      c.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    this.rockets = this.rockets.filter((r) => {
      r.t += dt / CLIMB;
      const k = 1 - (1 - Math.min(1, r.t)) ** 2; // slows as it climbs
      const x = r.x0 + (r.x1 - r.x0) * k + Math.sin(r.t * 22) * 0.6;
      const y = r.y0 + (r.y1 - r.y0) * k;
      c.strokeStyle = css(GOLD, 0.85 * (1.15 - r.t));
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(r.x, r.y);
      c.lineTo(x, y);
      c.stroke();
      r.x = x;
      r.y = y;
      if (r.t < 1) return true;
      this.burst(x, y);
      return false;
    });

    this.stars = this.stars.filter((s) => {
      s.age += dt;
      const p = s.age / s.life;
      if (p >= 1) return false;
      const slow = Math.exp(-s.drag * dt);
      s.vx *= slow;
      s.vy = s.vy * slow + s.fall * dt;
      const x = s.x + s.vx * dt;
      const y = s.y + s.vy * dt;
      let a = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
      if (s.twinkle && p > 0.45) a *= Math.random() < 0.45 ? 0.15 : 1;
      // White-hot, then its colour, then a dying ember.
      const col =
        s.age < 0.16
          ? mix([255, 255, 250], s.color, s.age / 0.16)
          : p > 0.75
            ? mix(s.color, [150, 60, 30], (p - 0.75) * 2.4)
            : s.color;
      c.beginPath();
      c.moveTo(s.x, s.y);
      c.lineTo(x, y);
      c.strokeStyle = css(col, a * 0.1);
      c.lineWidth = s.size * 4.5;
      c.stroke();
      c.strokeStyle = css(col, a * 0.8);
      c.lineWidth = s.size * (1 - p * 0.4);
      c.stroke();
      s.x = x;
      s.y = y;
      return true;
    });

    const busy = this.stars.length + this.rockets.length + this.flashes.length > 0;
    this.quiet = busy ? 0 : this.quiet + dt;
    if (this.quiet > 0.8) {
      c.clearRect(0, 0, this.w, this.h);
      this.raf = 0;
      this.quiet = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };
}

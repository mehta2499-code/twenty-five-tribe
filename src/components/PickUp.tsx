/**
 * Something lying on the table in Scenes. Hold it to pick it up, drag it
 * around, let go and it slides to a stop. A tap opens it. Where you leave it
 * lasts until you close the app.
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { buzz } from "@/components/SocialUI";
import { sfx } from "@/lib/sfx";

const places = new Map<string, { x: number; y: number; r: number; z: number }>();
let topZ = 1000;
const HOLD = 230; // ms before it lifts, so scrolling and swiping still work

export function PickUp({
  id,
  turn,
  z,
  style,
  children,
  onOpen,
}: {
  id: string;
  /** How it's turned when nobody has touched it (degrees). */
  turn: number;
  z: number;
  style?: CSSProperties;
  children: ReactNode;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const at = { ...(places.get(id) ?? { x: 0, y: 0, r: 0, z }) };
    let lifted = false;
    let timer = 0;
    let frame = 0;
    let from = { x: 0, y: 0 };
    let last = { x: 0, y: 0, t: 0 };
    let v = { x: 0, y: 0 };
    let tilt = 0;
    const show = () => {
      el.style.zIndex = String(at.z);
      el.style.transform =
        `translate(${at.x}px, ${at.y}px) rotate(${turn + at.r + tilt}deg)` +
        (lifted ? " scale(1.05)" : "");
    };
    show();

    const down = (e: PointerEvent) => {
      moved.current = false;
      if (!e.isPrimary || e.button !== 0) return;
      // Buttons, videos and polls keep their own taps.
      if ((e.target as HTMLElement).closest("a, input, [data-tap]")) return;
      cancelAnimationFrame(frame);
      from = { x: e.clientX, y: e.clientY };
      last = { ...from, t: e.timeStamp };
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        lifted = true;
        moved.current = true;
        v = { x: 0, y: 0 };
        at.z = ++topZ;
        el.classList.add("thing-up");
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // The finger already left.
        }
        buzz(10);
        show();
      }, HOLD);
    };
    const move = (e: PointerEvent) => {
      if (!lifted) {
        if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) clearTimeout(timer);
        return;
      }
      const dt = Math.max(1, e.timeStamp - last.t);
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      at.x += dx;
      at.y += dy;
      v = { x: v.x * 0.6 + (dx / dt) * 0.4, y: v.y * 0.6 + (dy / dt) * 0.4 };
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      tilt = Math.max(-9, Math.min(9, v.x * 7));
      show();
    };
    /** Let go: it drops, then slides on until the wood stops it. */
    const up = () => {
      clearTimeout(timer);
      if (!lifted) return;
      lifted = false;
      el.classList.remove("thing-up");
      at.r = Math.max(-14, Math.min(14, at.r + tilt * 0.4));
      tilt = 0;
      sfx.paper();
      const table = (el.offsetParent as HTMLElement | null) ?? el;
      const minX = -el.offsetLeft - el.offsetWidth * 0.35;
      const maxX = table.clientWidth - el.offsetLeft - el.offsetWidth * 0.65;
      if (performance.now() - last.t > 90) v = { x: 0, y: 0 };
      v.x = Math.max(-2.4, Math.min(2.4, v.x));
      v.y = Math.max(-2.4, Math.min(2.4, v.y));
      let t0 = performance.now();
      const slide = (t: number) => {
        const dt = Math.min(32, t - t0);
        t0 = t;
        at.x += v.x * dt;
        at.y += v.y * dt;
        const rub = Math.exp(-dt / 110);
        v.x *= rub;
        v.y *= rub;
        at.r += v.x * dt * 0.02;
        // Never lost over the edge: it stays reachable.
        const cx = Math.max(minX, Math.min(maxX, at.x));
        const home = cx !== at.x;
        at.x += (cx - at.x) * 0.25;
        show();
        places.set(id, { ...at });
        if (Math.hypot(v.x, v.y) > 0.01 || (home && Math.abs(cx - at.x) > 0.5))
          frame = requestAnimationFrame(slide);
      };
      frame = requestAnimationFrame(slide);
    };
    // Lifted: the page must not scroll, and it isn't a swipe to the next tab.
    const hold = (e: TouchEvent) => {
      if (lifted && e.cancelable) e.preventDefault();
    };
    const end = (e: TouchEvent) => {
      if (moved.current) e.stopPropagation();
    };
    const menu = (e: Event) => e.preventDefault();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("touchmove", hold, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("contextmenu", menu);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("touchmove", hold);
      el.removeEventListener("touchend", end);
      el.removeEventListener("contextmenu", menu);
    };
  }, [id, turn, z]);

  return (
    <div
      ref={ref}
      className="thing"
      data-scene={id}
      style={style}
      // It was picked up, not tapped: nothing opens.
      onClickCapture={(e) => {
        if (!moved.current) return;
        moved.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={onOpen}
    >
      {children}
    </div>
  );
}

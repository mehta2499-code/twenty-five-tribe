/** Scenes: one tap turns a thing over, two taps like it. */
import { useEffect, useRef } from "react";
import { Heart } from "lucide-react";
import { personOf } from "@/components/FeedUI";
import { buzz } from "@/components/SocialUI";
import { social, type Post } from "@/lib/social";

const GAP = 260; // ms to wait for a second tap
const RED = "#e0243f";
type At = { x: number; y: number };

/** A red heart where you tapped: it pops up, then drifts off. */
function heartAt({ x, y }: At) {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.className = "like-pop";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.innerHTML = `<svg viewBox="0 0 24 24" width="92" height="92"><defs><radialGradient id="like-red" cx="34%" cy="26%" r="85%"><stop offset="0" stop-color="#ff6b7c"/><stop offset=".45" stop-color="${RED}"/><stop offset="1" stop-color="#a80f2a"/></radialGradient></defs><path fill="url(#like-red)" d="M12 21C5.6 16.4 2 12.9 2 8.6 2 5.5 4.4 3.2 7.3 3.2c1.8 0 3.6.9 4.7 2.4 1.1-1.5 2.9-2.4 4.7-2.4C19.6 3.2 22 5.5 22 8.6c0 4.3-3.6 7.8-10 12.4z"/></svg>`;
  document.body.appendChild(el);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const turn = Math.random() * 24 - 12;
  const at = (s: number, dy = 0) =>
    `translate(-50%, calc(-50% + ${dy}px)) rotate(${turn}deg) scale(${s})`;
  const a = el.animate(
    calm
      ? [
          { transform: at(1), opacity: 1 },
          { transform: at(1), opacity: 0 },
        ]
      : [
          { transform: at(0.2), opacity: 0 },
          { transform: at(1.18), opacity: 1, offset: 0.18 },
          { transform: at(0.96), opacity: 1, offset: 0.3 },
          { transform: at(1), opacity: 1, offset: 0.62 },
          { transform: at(0.9, -46), opacity: 0 },
        ],
    { duration: 850, easing: "ease-out" },
  );
  a.onfinish = a.oncancel = () => el.remove();
}

/** Tap handling for one scene. A second tap on something liked keeps it liked. */
export function useTaps(postId: string, onTap: () => void) {
  const first = useRef<(At & { t: number }) | null>(null);
  const timer = useRef(0);
  const run = useRef(onTap);
  run.current = onTap;
  useEffect(() => () => clearTimeout(timer.current), []);
  /** `own`: the thing under the finger does something itself on one tap (a video). */
  const tap = (at: At, own = false) => {
    const now = performance.now();
    const f = first.current;
    clearTimeout(timer.current);
    if (f && now - f.t < GAP + 60 && Math.hypot(at.x - f.x, at.y - f.y) < 44) {
      first.current = null;
      buzz(14);
      heartAt(at);
      social.like("post", postId);
      return;
    }
    first.current = { ...at, t: now };
    timer.current = window.setTimeout(() => {
      first.current = null;
      if (!own) run.current();
    }, GAP);
  };
  const onClick = (e: React.MouseEvent) => {
    const el = e.target as HTMLElement;
    // Sheets opened from the card pass their taps up here too: those are not for us.
    if (!e.currentTarget.contains(el)) return;
    if (el.closest("a, button, input, textarea")) return;
    tap({ x: e.clientX, y: e.clientY }, !!el.closest("[data-own-tap]"));
  };
  return { tap, onClick };
}

/** The hearts on a thing, like a little sticker on its edge. Tap to add or take back yours. */
export function HeartSticker({ post, always = false }: { post: Post; always?: boolean }) {
  const n = post.likes.length;
  const mine = post.likes.includes("me");
  if (!n && !always) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        buzz(8);
        social.toggleLike("post", post.id);
      }}
      aria-pressed={mine}
      aria-label={`${mine ? "Take back your like" : "Like"}. ${n} like${n === 1 ? "" : "s"}`}
      className={always ? "like-chip" : "like-sticker"}
    >
      <Heart
        size={always ? 18 : 14}
        strokeWidth={2.4}
        color={mine || !always ? RED : "currentColor"}
        fill={mine || !always ? RED : "none"}
        aria-hidden="true"
      />
      {n > 0 && <span className="tabular-nums">{n}</span>}
    </button>
  );
}

/** "Liked by You, Riya and 3 more". */
export function likedBy(post: Post) {
  if (!post.likes.length) return "";
  const ids = [...post.likes].sort((a, b) => Number(b === "me") - Number(a === "me"));
  const names = ids.slice(0, 2).map((id) => personOf(id).name.split(" ")[0]);
  const more = ids.length - names.length;
  return `Liked by ${more ? `${names.join(", ")} and ${more} more` : names.join(" and ")}`;
}

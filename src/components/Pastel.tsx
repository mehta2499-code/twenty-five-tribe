/**
 * Pastel cards: the soft-coloured tiles used on Games and the Drop. One colour
 * per thing, dark text on top, one big number, and progress shown as blocks.
 */
import type { CSSProperties, ReactNode } from "react";

export const PASTEL = {
  peach: "#F8B79B",
  sky: "#A8C8FF",
  mint: "#B9E8A3",
  lilac: "#CBB8F8",
  butter: "#F6D98A",
  rose: "#F7A8C4",
} as const;
export type Pastel = keyof typeof PASTEL;

/** Text on a pastel card. */
export const ON_PASTEL = "#17151F";

/** The small caps line at the top of a card ("LIVE NOW · CLOSES IN"). */
export function Kicker({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p
      className="font-extrabold uppercase"
      style={{ fontSize: 11.5, letterSpacing: "0.08em", opacity: 0.62, ...style }}
    >
      {children}
    </p>
  );
}

/** The one big number on a card, with an optional smaller tail ("4 of 25"). */
export function BigNum({
  children,
  tail,
  size = 46,
  style,
}: {
  children: ReactNode;
  tail?: ReactNode;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <p
      className="display tabular-nums"
      style={{ fontSize: size, lineHeight: 1, letterSpacing: "-0.02em", ...style }}
    >
      {children}
      {tail != null && (
        <span style={{ fontSize: Math.round(size * 0.46), opacity: 0.55 }}> {tail}</span>
      )}
    </p>
  );
}

/** Progress as a row of blocks: `on` of `total` filled. */
export function Blocks({
  on,
  total,
  height = 20,
  label,
}: {
  on: number;
  total: number;
  height?: number;
  label?: string;
}) {
  const n = Math.max(1, Math.min(total, 30));
  const filled = Math.round((Math.min(on, total) / Math.max(1, total)) * n);
  return (
    <div
      className="flex"
      style={{ gap: n > 15 ? 2.5 : 4 }}
      role="img"
      aria-label={label ?? `${on} of ${total}`}
    >
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className="flex-1 block"
          style={{
            height,
            borderRadius: n > 15 ? 4 : 6,
            background: i < filled ? ON_PASTEL : "rgba(23,21,31,0.14)",
            transition: `background 300ms ${i * 25}ms`,
          }}
        />
      ))}
    </div>
  );
}

/** A dark pill button on a pastel card. */
export const pastelButton: CSSProperties = {
  background: ON_PASTEL,
  color: "#fff",
  borderRadius: 999,
  fontWeight: 800,
  fontSize: 14.5,
  minHeight: 46,
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
};

/** The card itself. */
export function PastelCard({
  tone,
  children,
  className = "",
  style,
}: {
  tone: Pastel;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`snowcap relative overflow-hidden rounded-[28px] p-[18px] ${className}`}
      style={{ background: PASTEL[tone], color: ON_PASTEL, ...style }}
    >
      {children}
    </div>
  );
}

/** A chunky camera drawing, for the Drop. */
export function CameraArt({ size = 170, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={(size * 150) / 190}
      viewBox="0 0 190 150"
      aria-hidden="true"
      style={style}
    >
      <rect x="18" y="38" width="160" height="100" rx="22" fill="#2B2736" />
      <rect x="18" y="38" width="160" height="34" rx="18" fill="#FFF3E6" />
      <rect x="18" y="58" width="160" height="14" fill="#FFF3E6" />
      <rect x="52" y="20" width="56" height="26" rx="9" fill="#2B2736" />
      <circle cx="98" cy="90" r="44" fill="#FFF3E6" />
      <circle cx="98" cy="90" r="36" fill="#2B2736" />
      <circle cx="98" cy="90" r="27" fill="#3F6FE0" />
      <circle cx="98" cy="90" r="15" fill="#1F3F9A" />
      <circle cx="88" cy="80" r="6.5" fill="#fff" opacity=".9" />
      <circle cx="152" cy="54" r="7" fill="#F15B91" />
      <rect x="30" y="80" width="18" height="40" rx="7" fill="#3A3546" />
    </svg>
  );
}

/** An hourglass drawing, for before the Drop. */
export function HourglassArt({ size = 110, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true" style={style}>
      <rect x="22" y="8" width="66" height="12" rx="6" fill="#2B2736" />
      <rect x="22" y="90" width="66" height="12" rx="6" fill="#2B2736" />
      <path
        d="M30 20h50c0 22-18 28-18 35s18 13 18 35H30c0-22 18-28 18-35S30 42 30 20z"
        fill="#FFF3E6"
      />
      <path d="M38 28h34c-2 10-12 15-17 20-5-5-15-10-17-20z" fill="#F4C96B" />
      <path d="M55 62c3 6 17 10 18 24H37c1-14 15-18 18-24z" fill="#F4C96B" />
      <rect x="54" y="48" width="2" height="20" fill="#F4C96B" />
    </svg>
  );
}

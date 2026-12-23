import { useEffect, useRef, useState } from "react";
import { useChristmas } from "@/lib/christmas";

type Props = {
  initials?: string;
  src?: string;
  color?: string;
  size?: number;
  ring?: "active" | "quiet" | "purple" | "drift" | "gold" | "none";
  className?: string;
  /** Christmas Day: no Santa hat on this one (the baubles on the tree). */
  noHat?: boolean;
};

export function Avatar({
  initials = "",
  src,
  color = "var(--blue)",
  size = 56,
  ring = "none",
  className = "",
  noHat = false,
}: Props) {
  const xmas = useChristmas();
  const [failed, setFailed] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // A photo can fail before the page becomes interactive (server-rendered pages),
  // so also check once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0 && src) setFailed(src);
  }, [src]);
  const showImg = !!src && failed !== src;
  const face = (
    <div
      className="relative rounded-full overflow-hidden flex items-center justify-center font-bold shrink-0"
      style={{
        width: size,
        height: size,
        background: showImg
          ? "var(--bg-surface)"
          : `linear-gradient(145deg, color-mix(in oklab, ${color} 88%, #fff), color-mix(in oklab, ${color} 78%, #000))`,
        color: showImg ? undefined : "var(--on-dark-fill)",
        fontSize: size * 0.36,
        // Soft white rim + depth (the Table look); just a hairline when tiny.
        boxShadow:
          size >= 28
            ? "0 0 0 1.5px rgba(255,255,255,0.18), 0 6px 14px rgba(0,0,0,0.45)"
            : "0 0 0 1px rgba(255,255,255,0.14)",
        transition: "opacity 200ms var(--ease)",
      }}
    >
      {showImg ? (
        <img
          src={src}
          alt={initials}
          loading="lazy"
          draggable={false}
          className="h-full w-full object-cover avatar-img"
          ref={imgRef}
          onError={() => setFailed(src ?? null)}
        />
      ) : (
        initials
      )}
    </div>
  );
  // Christmas Day: a Santa hat, tipped over the top right of the photo.
  const inner =
    xmas && !noHat && size >= 28 ? (
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        {face}
        <img
          src="/assets/xmas/santahat.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute pointer-events-none"
          style={{
            width: size * 0.78,
            height: "auto",
            top: -size * 0.3,
            right: -size * 0.16,
            transform: "rotate(14deg)",
            filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35))",
          }}
        />
      </div>
    ) : (
      face
    );

  if (ring === "none") return <div className={className}>{inner}</div>;

  if (ring === "gold") {
    return (
      <div className={`ring-gold-glow ${className}`} style={{ display: "inline-block" }}>
        {inner}
      </div>
    );
  }

  const ringCls =
    ring === "active"
      ? "ring-active"
      : ring === "purple"
        ? "ring-purple"
        : ring === "drift"
          ? "ring-drift"
          : "ring-quiet";

  return (
    <div className={`${ringCls} ${className}`} style={{ display: "inline-block" }}>
      <div className="rounded-full p-[2px]" style={{ background: "var(--bg-surface)" }}>
        {inner}
      </div>
    </div>
  );
}

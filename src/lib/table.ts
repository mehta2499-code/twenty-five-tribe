/**
 * The Table's geometry, shared by the web and phone apps.
 */

/** The table top's inset inside the table box (a pill shape: rounded ends). */
export const TABLE_INSET = 0.18;

/**
 * Everyone sits the same distance from the table's edge: seats follow the
 * table's own outline (a pill), pushed out by a fixed gap, and are spaced
 * evenly along it, starting at the top. Returns % of the table box.
 */
export function seatPath(n: number, W: number, H: number, face: number) {
  const tw = W * (1 - 2 * TABLE_INSET);
  const th = H * (1 - 2 * TABLE_INSET);
  const r = Math.min(tw, th) / 2;
  // The box is always at least as tall as it is wide, so the straight sides are upright.
  const L = Math.max(0, th - tw);
  const R = r + face / 2 + 7;
  const P = 2 * L + 2 * Math.PI * R;
  const cx = W / 2;
  const cy = H / 2;
  const h = L / 2;
  // Walk the outline clockwise from the top centre.
  const at = (d: number) => {
    const qa = (Math.PI * R) / 2;
    let x: number, y: number;
    if (d < qa) {
      const t = -Math.PI / 2 + d / R;
      [x, y] = [cx + R * Math.cos(t), cy - h + R * Math.sin(t)];
    } else if ((d -= qa) < L) {
      [x, y] = [cx + R, cy - h + d];
    } else if ((d -= L) < Math.PI * R) {
      const t = d / R;
      [x, y] = [cx + R * Math.cos(t), cy + h + R * Math.sin(t)];
    } else if ((d -= Math.PI * R) < L) {
      [x, y] = [cx - R, cy + h - d];
    } else {
      d -= L;
      const t = Math.PI + d / R;
      [x, y] = [cx + R * Math.cos(t), cy - h + R * Math.sin(t)];
    }
    return { x: (x / W) * 100, y: (y / H) * 100, ring: 2 as const };
  };
  return Array.from({ length: n }, (_, k) => at((k * P) / Math.max(n, 1)));
}

/** Today's Drop, kept in one place so the tab and the camera stay in sync. */
import { useEffect, useSyncExternalStore } from "react";
import { dropTime, loadDrops, type DropPost, type DropTeaser } from "@/lib/drop";
import { refreshDropBadge } from "@/lib/dropBadge";

type S = { at: number | null; mine: DropPost | null; others: DropPost[]; teasers: DropTeaser[]; loaded: boolean };
let s: S = { at: null, mine: null, others: [], teasers: [], loaded: false };
const subs = new Set<() => void>();

export async function reloadDrop() {
  try {
    const [at, d] = await Promise.all([dropTime(), loadDrops()]);
    s = { at, ...d, loaded: true };
  } catch {
    s = { ...s, loaded: true };
  }
  subs.forEach((f) => f());
  void refreshDropBadge();
}

export function useDrop() {
  const v = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => s,
  );
  useEffect(() => {
    void reloadDrop();
    const t = setInterval(() => void reloadDrop(), 60_000);
    return () => clearInterval(t);
  }, []);
  return v;
}

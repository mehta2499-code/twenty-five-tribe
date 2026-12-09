// Phone version of src/lib/utils: the same shuffle, without the web-only
// class-name helpers (clsx, tailwind-merge).
export function cn(...inputs: unknown[]) {
  return inputs.filter((x) => typeof x === "string" && x).join(" ");
}

/** A fair shuffle (Fisher–Yates). */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

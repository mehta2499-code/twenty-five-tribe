/** 25's colours and type, from the web app's styles.css. */
export const C = {
  lime: "#c1ef62",
  limePress: "#b2e24f",
  pink: "#f15b91",
  sky: "#77b9e8",
  sun: "#f4c96b",
  ink: "#f5f1fa",
  ink2: "#aaa3b9",
  edge: "#0b0a10",
  onAccent: "#17151f",
  page: "#17151f",
  surface: "#211e2b",
  fill: "#2b2736",
  fill2: "#393442",
  line: "#393442",
  glassLine: "rgba(255,255,255,0.08)",
  danger: "#f15b91",
};

/** Colours in shared data are sometimes CSS variables ("var(--pink)"). */
const VARS: Record<string, string> = {
  "--lime": C.lime,
  "--pink": C.pink,
  "--sky": C.sky,
  "--sun": C.sun,
  "--ink": C.ink,
  "--fill": C.fill,
  "--fill-2": C.fill2,
  "--surface": C.surface,
};
export function color(c: string | undefined, fallback = C.fill2) {
  if (!c) return fallback;
  const m = /^var\((--[\w-]+)\)$/.exec(c.trim());
  return m ? (VARS[m[1]] ?? fallback) : c;
}

export const F = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extrabold: "Inter_800ExtraBold",
  black: "Inter_900Black",
  chalk: "CabinSketch_700Bold",
};

export const R = { sm: 12, md: 16, lg: 20, xl: 24 };

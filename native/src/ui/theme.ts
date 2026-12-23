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

/**
 * Hanken Grotesk for reading; Bricolage Grotesque (the 25 voice) for headings, names,
 * numbers and buttons. It runs at 700, and 800 only for
 * the heaviest text.
 */
export const F = {
  regular: "HankenGrotesk_400Regular",
  medium: "HankenGrotesk_500Medium",
  semibold: "HankenGrotesk_600SemiBold",
  bold: "HankenGrotesk_700Bold",
  extrabold: "BricolageGrotesque_700Bold",
  black: "BricolageGrotesque_800ExtraBold",
  chalk: "BricolageGrotesque_800ExtraBold",
  /** The "25" in the logo keeps its original shape. */
  logo: "Inter_900Black",
};

export const R = { sm: 12, md: 16, lg: 20, xl: 24 };

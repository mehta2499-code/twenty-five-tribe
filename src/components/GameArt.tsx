/** Little coloured illustrations for the game tiles (sticker style: dark outline). */
const EDGE = "#0B0A10";

export type ArtKind =
  | "kachuful"
  | "trivia"
  | "ludo"
  | "word"
  | "mystery"
  | "imposter"
  | "chess"
  | "poker"
  | "earworm"
  | "deepcut"
  | "tap-rush"
  | "quick-math"
  | "colour-clash"
  | "pair-up"
  | "odd-one-out"
  | "pattern"
  | "reflex"
  | "sec25"
  | "connect4"
  | "penfight"
  | "tile-dash"
  | "stack-up"
  | "arrow-swipe"
  | "one-to-25"
  | "rickshaw"
  | "chai-catch"
  | "hot-cold"
  | "pitch";

export function GameArt({ kind, size = 64 }: { kind: ArtKind; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ filter: `drop-shadow(2px 2px 0 ${EDGE})`, overflow: "visible" }}
    >
      {kind === "kachuful" && <Cards />}
      {kind === "trivia" && <Bolt />}
      {kind === "ludo" && <Die />}
      {kind === "word" && <Tiles />}
      {kind === "mystery" && <Mystery />}
      {kind === "imposter" && <Hooded />}
      {kind === "chess" && <ChessArt />}
      {kind === "poker" && <PokerArt />}
      {kind === "earworm" && <EarArt />}
      {kind === "deepcut" && <DeepCutArt />}
      {kind === "tap-rush" && <Target />}
      {kind === "quick-math" && <MathTiles />}
      {kind === "colour-clash" && <PaletteArt />}
      {kind === "pair-up" && <Pairs />}
      {kind === "odd-one-out" && <OddOne />}
      {kind === "pattern" && <Simon />}
      {kind === "reflex" && <Stopwatch />}
      {kind === "sec25" && <Sec25Art />}
      {kind === "connect4" && <Connect4Art />}
      {kind === "penfight" && <PenFightArt />}
      {kind === "tile-dash" && <TileDashArt />}
      {kind === "stack-up" && <StackArt />}
      {kind === "arrow-swipe" && <ArrowArt />}
      {kind === "one-to-25" && <NumbersArt />}
      {kind === "rickshaw" && <RickshawArt />}
      {kind === "chai-catch" && <ChaiArt />}
      {kind === "hot-cold" && <HotColdArt />}
      {kind === "pitch" && <PitchArt />}
    </svg>
  );
}

function Cards() {
  return (
    <g strokeLinejoin="round">
      <g transform="rotate(-16 32 40)">
        <rect
          x="12"
          y="10"
          width="28"
          height="40"
          rx="5"
          fill="#FFF8EC"
          stroke={EDGE}
          strokeWidth="2.5"
        />
        <path
          d="M26 22c-4 5-8 7-8 11a4 4 0 0 0 7 2.5l-1.5 5h5l-1.5-5a4 4 0 0 0 7-2.5c0-4-4-6-8-11z"
          fill={EDGE}
        />
      </g>
      <g transform="rotate(14 32 40)">
        <rect
          x="24"
          y="10"
          width="28"
          height="40"
          rx="5"
          fill="#FFF8EC"
          stroke={EDGE}
          strokeWidth="2.5"
        />
        <path
          d="M38 40c-6-4.5-9-8-9-11.5a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 3.5-3 7-9 11.5z"
          fill="#F15B91"
          stroke={EDGE}
          strokeWidth="1.5"
        />
        <text x="29" y="19" fontSize="8" fontWeight="800" fill="#F15B91" fontFamily="system-ui">
          A
        </text>
      </g>
    </g>
  );
}

function Bolt() {
  return (
    <g strokeLinejoin="round">
      <circle cx="32" cy="32" r="26" fill="#F15B91" stroke={EDGE} strokeWidth="2.5" />
      <path d="M36 8 16 36h13l-4 20 22-30H33z" fill="#F4C96B" stroke={EDGE} strokeWidth="2.5" />
      <circle cx="47" cy="16" r="3" fill="#fff" />
    </g>
  );
}

function Die() {
  const pip = (x: number, y: number, c: string) => (
    <circle cx={x} cy={y} r="5" fill={c} stroke={EDGE} strokeWidth="1.5" />
  );
  return (
    <g strokeLinejoin="round" transform="rotate(-10 32 32)">
      <rect
        x="9"
        y="9"
        width="46"
        height="46"
        rx="11"
        fill="#FFF8EC"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      {pip(21, 21, "#F15B91")}
      {pip(43, 21, "#C1EF62")}
      {pip(32, 32, EDGE)}
      {pip(21, 43, "#77B9E8")}
      {pip(43, 43, "#F4C96B")}
    </g>
  );
}

function Tiles() {
  const tile = (x: number, y: number, c: string, ch: string, r: number) => (
    <g transform={`rotate(${r} ${x + 11} ${y + 11})`}>
      <rect x={x} y={y} width="22" height="22" rx="5" fill={c} stroke={EDGE} strokeWidth="2.5" />
      <text
        x={x + 11}
        y={y + 16.5}
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill={EDGE}
        fontFamily="system-ui"
      >
        {ch}
      </text>
    </g>
  );
  return (
    <g strokeLinejoin="round">
      {tile(4, 22, "#C1EF62", "W", -8)}
      {tile(21, 14, "#F4C96B", "O", 4)}
      {tile(38, 22, "#C1EF62", "W", 10)}
    </g>
  );
}

function Mystery() {
  return (
    <g strokeLinejoin="round">
      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="12"
        fill="#F15B91"
        stroke={EDGE}
        strokeWidth="2.5"
        transform="rotate(-8 32 32)"
      />
      <text
        x="32"
        y="45"
        textAnchor="middle"
        fontSize="38"
        fontWeight="900"
        fill="#F4C96B"
        stroke={EDGE}
        strokeWidth="2"
        fontFamily="system-ui"
      >
        ?
      </text>
      <path d="M52 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F4C96B" stroke={EDGE} strokeWidth="1.5" />
    </g>
  );
}

function Target() {
  return (
    <g strokeLinejoin="round">
      <circle cx="30" cy="34" r="24" fill="#F15B91" stroke={EDGE} strokeWidth="2.5" />
      <circle cx="30" cy="34" r="16" fill="#FFF8EC" stroke={EDGE} strokeWidth="2" />
      <circle cx="30" cy="34" r="8" fill="#F15B91" stroke={EDGE} strokeWidth="2" />
      <path d="M30 34 52 12" stroke={EDGE} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M50 6l2 6 6 2-5 4-5-1-1-5z" fill="#F4C96B" stroke={EDGE} strokeWidth="1.8" />
    </g>
  );
}

function MathTiles() {
  const t = (x: number, y: number, c: string, sym: string, r: number) => (
    <g transform={`rotate(${r} ${x + 12} ${y + 12})`}>
      <rect x={x} y={y} width="24" height="24" rx="6" fill={c} stroke={EDGE} strokeWidth="2.5" />
      <text
        x={x + 12}
        y={y + 18.5}
        textAnchor="middle"
        fontSize="18"
        fontWeight="900"
        fill={EDGE}
        fontFamily="system-ui"
      >
        {sym}
      </text>
    </g>
  );
  return (
    <g strokeLinejoin="round">
      {t(6, 6, "#F4C96B", "+", -6)}
      {t(34, 6, "#77B9E8", "−", 5)}
      {t(6, 34, "#C1EF62", "×", 4)}
      {t(34, 34, "#F15B91", "÷", -5)}
    </g>
  );
}

function PaletteArt() {
  return (
    <g strokeLinejoin="round">
      <path
        d="M32 6C16 6 5 17 5 31c0 13 10 23 22 23 5 0 6-3 5-6s0-6 5-6h7c9 0 15-6 15-14C59 15 47 6 32 6z"
        fill="#FFF8EC"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <circle cx="19" cy="24" r="5" fill="#F15B91" stroke={EDGE} strokeWidth="1.5" />
      <circle cx="31" cy="16" r="5" fill="#F4C96B" stroke={EDGE} strokeWidth="1.5" />
      <circle cx="44" cy="20" r="5" fill="#77B9E8" stroke={EDGE} strokeWidth="1.5" />
      <circle cx="17" cy="38" r="5" fill="#C1EF62" stroke={EDGE} strokeWidth="1.5" />
      <circle cx="48" cy="33" r="4" fill="#77B9E8" stroke={EDGE} strokeWidth="1.5" />
    </g>
  );
}

function Pairs() {
  const star =
    "M0,-1 L0.29,-0.4 L0.95,-0.31 L0.48,0.15 L0.59,0.81 L0,0.5 L-0.59,0.81 L-0.48,0.15 L-0.95,-0.31 L-0.29,-0.4 Z";
  return (
    <g strokeLinejoin="round">
      <g transform="rotate(-12 20 34)">
        <rect
          x="6"
          y="14"
          width="28"
          height="38"
          rx="6"
          fill="#77B9E8"
          stroke={EDGE}
          strokeWidth="2.5"
        />
        <path
          d={star}
          transform="translate(20 33) scale(9)"
          fill="#F4C96B"
          stroke={EDGE}
          strokeWidth="0.2"
        />
      </g>
      <g transform="rotate(12 44 34)">
        <rect
          x="30"
          y="14"
          width="28"
          height="38"
          rx="6"
          fill="#77B9E8"
          stroke={EDGE}
          strokeWidth="2.5"
        />
        <path
          d={star}
          transform="translate(44 33) scale(9)"
          fill="#F4C96B"
          stroke={EDGE}
          strokeWidth="0.2"
        />
      </g>
    </g>
  );
}

function OddOne() {
  const cells = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const odd = r === 1 && c === 2;
      cells.push(
        <circle
          key={`${r}${c}`}
          cx={14 + c * 18}
          cy={14 + r * 18}
          r={odd ? 8 : 7}
          fill={odd ? "#F15B91" : "#F4C96B"}
          stroke={EDGE}
          strokeWidth="2"
        />,
      );
    }
  return (
    <g strokeLinejoin="round">
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        fill="#77B9E8"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      {cells}
    </g>
  );
}

function Simon() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <path d="M32 32V6A26 26 0 0 0 6 32z" fill="#C1EF62" />
      <path d="M32 32V6a26 26 0 0 1 26 26z" fill="#F15B91" />
      <path d="M32 32h26a26 26 0 0 1-26 26z" fill="#77B9E8" />
      <path d="M32 32v26A26 26 0 0 1 6 32z" fill="#F4C96B" />
      <circle cx="32" cy="32" r="8" fill="#1E1A28" />
    </g>
  );
}

function Stopwatch() {
  return (
    <g strokeLinejoin="round">
      <rect
        x="27"
        y="3"
        width="10"
        height="7"
        rx="2"
        fill="#F15B91"
        stroke={EDGE}
        strokeWidth="2"
      />
      <circle cx="32" cy="36" r="24" fill="#F4C96B" stroke={EDGE} strokeWidth="2.5" />
      <circle cx="32" cy="36" r="17" fill="#FFF8EC" stroke={EDGE} strokeWidth="2" />
      <path d="M32 36V24" stroke={EDGE} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 36l8 5" stroke="#F15B91" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="36" r="2.5" fill={EDGE} />
    </g>
  );
}

/** Pen fight: two crossed pens on a desk. */
function PenFightArt() {
  return (
    <g strokeLinejoin="round">
      <rect
        x="4"
        y="14"
        width="56"
        height="40"
        rx="8"
        fill="#B07440"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <g transform="rotate(-28 32 34)">
        <rect
          x="8"
          y="29"
          width="44"
          height="9"
          rx="4.5"
          fill="#5B8CFF"
          stroke={EDGE}
          strokeWidth="2"
        />
        <rect x="8" y="29" width="12" height="9" rx="4.5" fill="#13256B" />
        <path d="M52 29 L59 33.5 L52 38 Z" fill="#C9CED8" stroke={EDGE} strokeWidth="1.5" />
      </g>
      <g transform="rotate(24 32 34)">
        <rect
          x="8"
          y="29"
          width="44"
          height="9"
          rx="4.5"
          fill="#FF6B7F"
          stroke={EDGE}
          strokeWidth="2"
        />
        <rect x="8" y="29" width="12" height="9" rx="4.5" fill="#6E0E1F" />
        <path d="M52 29 L59 33.5 L52 38 Z" fill="#C9CED8" stroke={EDGE} strokeWidth="1.5" />
      </g>
    </g>
  );
}

/** Connect 4: a little blue frame with red and yellow discs. */
function Connect4Art() {
  const cells: [number, number, string][] = [];
  const fill = ["", "", "", "", "y", "", "", "r", "y", "", "r", "r", "y", "r", "y", "r"];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const v = fill[r * 4 + c];
      cells.push([
        14 + c * 12,
        16 + r * 12,
        v === "r" ? "#F2506A" : v === "y" ? "#FFD34D" : "#0D1440",
      ]);
    }
  return (
    <g strokeLinejoin="round">
      <rect
        x="5"
        y="7"
        width="54"
        height="52"
        rx="9"
        fill="#2F5BE0"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      {cells.map(([x, y, f], k) => (
        <circle key={k} cx={x + 4} cy={y + 2} r="4.6" fill={f} stroke={EDGE} strokeWidth="1.2" />
      ))}
    </g>
  );
}

/** 25 Sec: a stopwatch with "25" on its face. */
function Sec25Art() {
  return (
    <g strokeLinejoin="round">
      <rect
        x="27"
        y="3"
        width="10"
        height="7"
        rx="2"
        fill="#B8F25C"
        stroke={EDGE}
        strokeWidth="2"
      />
      <path d="M50 14l4-4" stroke={EDGE} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="36" r="24" fill="#8C6CF0" stroke={EDGE} strokeWidth="2.5" />
      <circle cx="32" cy="36" r="18" fill="#FFF8EC" stroke={EDGE} strokeWidth="2" />
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fontSize="19"
        fontWeight="900"
        fill={EDGE}
        fontFamily="system-ui, sans-serif"
      >
        25
      </text>
    </g>
  );
}

function Hooded() {
  return (
    <g strokeLinejoin="round">
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="14"
        fill="#77B9E8"
        stroke={EDGE}
        strokeWidth="2.5"
        transform="rotate(6 32 32)"
      />
      {/* hooded figure */}
      <path
        d="M32 10c-11 0-18 9-18 20v22c0 4 3 6 6 6h24c3 0 6-2 6-6V30c0-11-7-20-18-20z"
        fill="#17151F"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <ellipse cx="32" cy="31" rx="11" ry="9" fill="#2B2736" />
      {/* eyes: one looks away */}
      <ellipse cx="27.5" cy="31" rx="3" ry="3.6" fill="#F5F1FA" />
      <ellipse cx="36.5" cy="31" rx="3" ry="3.6" fill="#F5F1FA" />
      <circle cx="28.6" cy="31.6" r="1.6" fill="#17151F" />
      <circle cx="37.6" cy="31.6" r="1.6" fill="#17151F" />
      <path
        d="M50 8l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z"
        fill="#F15B91"
        stroke={EDGE}
        strokeWidth="1.5"
      />
    </g>
  );
}

function ChessArt() {
  // A knight and a pawn on a little board corner.
  return (
    <g strokeLinejoin="round">
      <rect
        x="6"
        y="40"
        width="52"
        height="16"
        rx="4"
        fill="#8571C9"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <rect x="6" y="40" width="13" height="16" rx="2" fill="#E7E2F7" />
      <rect x="32" y="40" width="13" height="16" fill="#E7E2F7" />
      <rect
        x="6"
        y="40"
        width="52"
        height="16"
        rx="4"
        fill="none"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <path
        d="M20 42 h22 v-4 h-3 c0-7 2-10 2-16 c0-8-6-14-15-14 l-2 4 l-6 6 l2 4 l5-2 c1 3-4 6-6 11 c-1 3 0 5 3 7 h-2 z"
        fill="#FFF8EC"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <circle cx="27" cy="16" r="1.8" fill={EDGE} />
      <path
        d="M44 42 h12 l-2-5 h-2 l-1-7 a4.5 4.5 0 1 0-4 0 l-1 7 h-2 z"
        fill="#1A1530"
        stroke={EDGE}
        strokeWidth="2"
      />
    </g>
  );
}

function PokerArt() {
  const card = (x: number, r: number, rank: string, suit: string, red: boolean) => (
    <g transform={`rotate(${r} ${x + 13} 44)`}>
      <rect
        x={x}
        y="10"
        width="26"
        height="36"
        rx="5"
        fill="#FFF8EC"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <text
        x={x + 5}
        y="22"
        fontSize="11"
        fontWeight="900"
        fill={red ? "#E0294A" : EDGE}
        fontFamily="system-ui"
      >
        {rank}
      </text>
      <text
        x={x + 15}
        y="40"
        fontSize="15"
        textAnchor="middle"
        fill={red ? "#E0294A" : EDGE}
        fontFamily="system-ui"
      >
        {suit}
      </text>
    </g>
  );
  return (
    <g strokeLinejoin="round">
      {card(10, -14, "A", "♠", false)}
      {card(26, 10, "K", "♥", true)}
      <g transform="translate(40 44)">
        <ellipse cx="9" cy="10" rx="11" ry="5" fill="#2F7BE0" stroke={EDGE} strokeWidth="2" />
        <ellipse cx="9" cy="6" rx="11" ry="5" fill="#E2506A" stroke={EDGE} strokeWidth="2" />
        <ellipse cx="9" cy="2" rx="11" ry="5" fill="#F4C96B" stroke={EDGE} strokeWidth="2" />
        <ellipse cx="9" cy="2" rx="5" ry="2.2" fill="none" stroke="#FFF8EC" strokeWidth="1.5" />
      </g>
    </g>
  );
}

function DeepCutArt() {
  // A cut gem with a sparkle: the rare answer.
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M14 24 L22 12 H42 L50 24 L32 54 Z" fill="#B79CF2" stroke={EDGE} strokeWidth="2.5" />
      <path d="M14 24 H50 L32 54 Z" fill="#8C6BE8" stroke={EDGE} strokeWidth="2.5" />
      <path d="M22 12 L26 24 L32 12 L38 24 L42 12" fill="none" stroke={EDGE} strokeWidth="2" />
      <path d="M26 24 L32 54 L38 24" fill="none" stroke={EDGE} strokeWidth="2" />
      <path d="M24 15 L26.5 22 L20 22 Z" fill="#E9DEFF" />
      <path
        d="M52 6 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z"
        fill="#F4C96B"
        stroke={EDGE}
        strokeWidth="1.8"
      />
    </g>
  );
}

function EarArt() {
  // Headphones with a sound wave and a note.
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 38 V32 a20 20 0 0 1 40 0 V38" fill="none" stroke={EDGE} strokeWidth="5" />
      <path d="M12 38 V32 a20 20 0 0 1 40 0 V38" fill="none" stroke="#B8F25C" strokeWidth="2.5" />
      <rect
        x="6"
        y="34"
        width="12"
        height="20"
        rx="5"
        fill="#B8F25C"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <rect
        x="46"
        y="34"
        width="12"
        height="20"
        rx="5"
        fill="#B8F25C"
        stroke={EDGE}
        strokeWidth="2.5"
      />
      <path d="M24 44 v-6 M29 48 v-14 M34 46 v-10 M39 43 v-4" stroke="#FFF8EC" strokeWidth="3" />
      <path
        d="M44 10 v12 a4 4 0 1 1 -3 -3.8 V12 l9 -3 v4 z"
        fill="#F15B91"
        stroke={EDGE}
        strokeWidth="2"
      />
    </g>
  );
}

function TileDashArt() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <rect x="6" y="8" width="52" height="48" rx="8" fill="#F6F3FF" />
      <path d="M19 8v48M32 8v48M45 8v48" strokeWidth="1.5" />
      <rect x="8" y="12" width="9" height="18" rx="2.5" fill="#1D1636" />
      <rect x="34" y="22" width="9" height="18" rx="2.5" fill="#1D1636" />
      <rect x="21" y="34" width="9" height="18" rx="2.5" fill="#5BE0E8" />
      <rect x="47" y="10" width="9" height="16" rx="2.5" fill="#1D1636" />
    </g>
  );
}

function StackArt() {
  const blocks = [
    { x: 10, y: 46, w: 44, c: "#6B5BFF" },
    { x: 12, y: 36, w: 40, c: "#9B7BFF" },
    { x: 16, y: 26, w: 34, c: "#C08BFF" },
    { x: 18, y: 16, w: 28, c: "#F28BD8" },
  ];
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      {blocks.map((b) => (
        <rect key={b.y} x={b.x} y={b.y} width={b.w} height="10" rx="2.5" fill={b.c} />
      ))}
      <rect
        x="40"
        y="6"
        width="18"
        height="9"
        rx="2.5"
        fill="#FFE36B"
        transform="rotate(14 49 10)"
      />
    </g>
  );
}

function ArrowArt() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#2FD08A" />
      <path d="M32 14 L48 32 H38 V50 H26 V32 H16 Z" fill="#FFF8EC" />
    </g>
  );
}

function NumbersArt() {
  const cells = [
    [8, 8, "7"],
    [24, 8, "1"],
    [40, 8, "4"],
    [8, 24, "2"],
    [24, 24, "9"],
    [40, 24, "5"],
    [8, 40, "8"],
    [24, 40, "3"],
    [40, 40, "6"],
  ] as const;
  return (
    <g strokeLinejoin="round">
      {cells.map(([x, y, t]) => (
        <g key={t}>
          <rect
            x={x}
            y={y}
            width="15"
            height="15"
            rx="4"
            fill={t === "1" ? "#B8F25C" : "#FFB547"}
            stroke={EDGE}
            strokeWidth="2"
          />
          <text
            x={x + 7.5}
            y={y + 11.5}
            textAnchor="middle"
            fontSize="10"
            fontWeight="900"
            fill={EDGE}
            fontFamily="system-ui, sans-serif"
          >
            {t}
          </text>
        </g>
      ))}
    </g>
  );
}

function RickshawArt() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <path d="M10 42 V24 Q10 12 26 12 H40 Q50 12 52 24 L56 42 Z" fill="#F7C948" />
      <path d="M14 26 Q14 16 26 16 H34 V30 H14 Z" fill="#BDE3FF" />
      <path d="M38 16 H40 Q48 16 49 26 L50 30 H38 Z" fill="#BDE3FF" />
      <rect x="8" y="38" width="50" height="8" rx="3" fill="#2FD08A" />
      <circle cx="18" cy="48" r="7" fill="#2A2733" />
      <circle cx="48" cy="48" r="7" fill="#2A2733" />
      <circle cx="18" cy="48" r="2.5" fill="#D9DEE7" />
      <circle cx="48" cy="48" r="2.5" fill="#D9DEE7" />
    </g>
  );
}

function ChaiArt() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <path d="M24 6 q-4 5 0 9 q4 4 0 9" fill="none" strokeWidth="2" strokeLinecap="round" />
      <path d="M34 4 q-4 5 0 9 q4 4 0 9" fill="none" strokeWidth="2" strokeLinecap="round" />
      <path d="M46 34 h4 a7 7 0 0 1 0 14 h-5" fill="none" strokeWidth="3" />
      <path d="M12 28 H48 L44 54 Q43 58 38 58 H22 Q17 58 16 54 Z" fill="#E08A4B" />
      <ellipse cx="30" cy="28" rx="18" ry="4" fill="#C4703A" />
      <circle cx="52" cy="14" r="6" fill="#F7C948" />
    </g>
  );
}

function HotColdArt() {
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <path d="M32 6 A26 26 0 0 0 32 58 Z" fill="#FF7A45" />
      <path d="M32 6 A26 26 0 0 1 32 58 Z" fill="#6EC8FF" />
      <path
        d="M19 44 q-7 -7 0 -16 q1 5 4 6 q-1 -8 5 -13 q0 8 4 12 q3 7 -3 11 q-5 3 -10 0 Z"
        fill="#FFE36B"
        strokeWidth="2"
      />
      <path
        d="M45 20 V44 M35 26 L55 38 M55 26 L35 38"
        fill="none"
        stroke="#FFF8EC"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

function PitchArt() {
  const bars = [14, 26, 40, 22, 34, 18];
  return (
    <g strokeLinejoin="round" stroke={EDGE} strokeWidth="2.5">
      <rect x="6" y="6" width="52" height="52" rx="16" fill="#B28BFF" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={11 + i * 7.5}
          y={32 - h / 2}
          width="5"
          height={h}
          rx="2.5"
          fill="#FFF8EC"
          strokeWidth="2"
        />
      ))}
      <path d="M8 33 H56" stroke="#B8F25C" strokeWidth="2.5" strokeDasharray="3 3" />
    </g>
  );
}

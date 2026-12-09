/** 25's tab icons, drawn the same as the web app's (components/Brand.tsx). */
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

type P = { size?: number; color: string; active?: boolean; fillOn?: string };
const stroke = (color: string, w = 2) => ({
  stroke: color,
  strokeWidth: w,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
});

export function TableGlyph({ size = 22, color, active }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={5.2} {...stroke(color)} fill={active ? color : "none"} />
      {[0, 60, 120, 180, 240, 300].map((d) => (
        <Rect key={d} x={10.4} y={1.6} width={3.2} height={2.6} rx={1} fill={color} transform={`rotate(${d} 12 12)`} />
      ))}
    </Svg>
  );
}
export function FeedGlyph({ size = 22, color, active }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={5} y={3} width={14} height={10} rx={2.5} {...stroke(color)} fill={active ? color : "none"} />
      <Path d="M5 17h14M7 21h10" {...stroke(color)} />
    </Svg>
  );
}
export function DropGlyph({ size = 26, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"
        {...stroke(color, 2.3)}
      />
      <Path d="M12.8 9.2 10.6 13h2.6l-1.9 3.6" {...stroke(color, 2.3)} />
    </Svg>
  );
}
export function ChatsGlyph({ size = 22, color, active }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 5.5A2.5 2.5 0 0 1 6.5 3h8A2.5 2.5 0 0 1 17 5.5v5a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3A2.5 2.5 0 0 1 4 10.5z"
        {...stroke(color)}
        fill={active ? color : "none"}
      />
      <Path d="M19.5 9.5A2.5 2.5 0 0 1 21 12v4.5a2.5 2.5 0 0 1-2 2.45V21l-3-2h-3.5a2.5 2.5 0 0 1-2.3-1.5" {...stroke(color)} />
    </Svg>
  );
}
export function GamesGlyph({ size = 22, color, active, fillOn = "#211e2b" }: P) {
  const dot = active ? fillOn : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3.5} y={3.5} width={17} height={17} rx={4} transform="rotate(-8 12 12)" {...stroke(color)} fill={active ? color : "none"} />
      <G fill={dot}>
        <Circle cx={8.6} cy={9} r={1.5} />
        <Circle cx={12} cy={12} r={1.5} />
        <Circle cx={15.4} cy={15} r={1.5} />
      </G>
    </Svg>
  );
}

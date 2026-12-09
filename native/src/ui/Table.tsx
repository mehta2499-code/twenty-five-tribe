/**
 * The Table: your 25 seated around a glass pill, a dice in the middle.
 * Roll it and a spotlight hops face to face, slows down, and lands on someone.
 */
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import type { Person } from "@/lib/social";
import { TABLE_INSET, seatPath } from "@/lib/table";
import { Avatar, buzz } from "./kit";
import { C } from "./theme";

const SEATS = 25;
const DICE = [
  require("../../assets/3d/dice/0.webp"),
  require("../../assets/3d/dice/1.webp"),
  require("../../assets/3d/dice/2.webp"),
  require("../../assets/3d/dice/3.webp"),
  require("../../assets/3d/dice/4.webp"),
  require("../../assets/3d/dice/5.webp"),
];
const SPRITE = {
  pizzaslice: require("../../assets/3d/pizzaslice/0.webp"),
  redcup: require("../../assets/3d/redcup/0.webp"),
  wine: require("../../assets/3d/wine/0.webp"),
  winefallen: require("../../assets/3d/winefallen/0.webp"),
};
type Prop = { id: string; sprite: keyof typeof SPRITE; x: number; y: number; w: number; rot?: number; extra?: true };
// Same spread as the web table.
const PROPS: Prop[] = [
  { id: "slice1", sprite: "pizzaslice", x: 37, y: 65, w: 0.15, rot: -18 },
  { id: "slice2", sprite: "pizzaslice", x: 31, y: 47, w: 0.13, rot: 32 },
  { id: "cup1", sprite: "redcup", x: 50, y: 77, w: 0.1, rot: 3 },
  { id: "cup2", sprite: "redcup", x: 47, y: 25, w: 0.09, rot: -4 },
  { id: "cup3", sprite: "redcup", x: 75, y: 40, w: 0.09 },
  { id: "wine1", sprite: "wine", x: 63, y: 32, w: 0.17 },
  { id: "wine2", sprite: "wine", x: 70, y: 56, w: 0.15, rot: 4 },
  { id: "spill", sprite: "winefallen", x: 31, y: 30, w: 0.17, rot: -6 },
  { id: "slice3", sprite: "pizzaslice", x: 61, y: 71, w: 0.13, rot: 150, extra: true },
  { id: "cup4", sprite: "redcup", x: 26, y: 60, w: 0.085, rot: -6, extra: true },
  { id: "cup5", sprite: "redcup", x: 78, y: 63, w: 0.08, rot: 5, extra: true },
];

export function Table({
  people,
  here,
  onPick,
  onFace,
}: {
  people: Person[];
  /** Who's in the app right now. */
  here: Set<string>;
  /** The dice landed on someone. */
  onPick: (p: Person) => void;
  onFace: (p: Person) => void;
}) {
  const seated = people.slice(0, SEATS);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [spot, setSpot] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const W = Math.max(200, Math.min(box.w - 24, 440, box.h));
  const H = Math.max(W, Math.min(box.h - 16, W * 1.7));
  const tw = W * (1 - 2 * TABLE_INSET);
  const th = H * (1 - 2 * TABLE_INSET);
  const line = 2 * Math.max(0, th - tw) + 2 * Math.PI * (tw / 2 + 30);
  const face = Math.round(Math.min(46, Math.max(30, (line / Math.max(seated.length, 1)) * 0.8)));
  const seats = seatPath(seated.length, W, H, face);

  const roll = () => {
    if (!seated.length || rolling) return;
    setRolling(true);
    buzz("medium");
    const target = Math.floor(Math.random() * seated.length);
    const hops = seated.length * 2 + target + 1;
    let t = 0;
    for (let h = 0; h < hops; h++) {
      t += 60 + Math.pow(h / hops, 3) * 320;
      const idx = h % seated.length;
      timers.current.push(setTimeout(() => (setSpot(idx), buzz("select")), t));
    }
    timers.current.push(
      setTimeout(() => (setSpot(target), buzz("success")), t + 120),
      setTimeout(() => {
        setRolling(false);
        onPick(seated[target]);
      }, t + 650),
      setTimeout(() => setSpot(null), t + 2600),
    );
  };

  return (
    <View
      style={{ flex: 1, minHeight: 300, alignItems: "center", justifyContent: "center" }}
      onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w > 0 && (
        <View style={{ width: W, height: H }}>
          {/* The table top: a glass pill with a lime glow in one corner. */}
          <View
            style={{
              position: "absolute",
              left: W * TABLE_INSET,
              top: H * TABLE_INSET,
              width: tw,
              height: th,
              borderRadius: tw / 2,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: "rgba(193,239,98,0.22)",
              backgroundColor: C.surface,
              shadowColor: "#000",
              shadowOpacity: 0.5,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 18 },
              elevation: 12,
            }}
          >
            <LinearGradient
              colors={["rgba(193,239,98,0.16)", "rgba(193,239,98,0)"]}
              start={{ x: 0.2, y: 0.1 }}
              end={{ x: 0.75, y: 0.65 }}
              style={{ position: "absolute", inset: 0 }}
            />
          </View>

          {PROPS.filter((p) => !p.extra || seated.length < 6).map((p, i) => {
            const size = p.w * W;
            return (
              <Animated.View
                key={p.id}
                entering={FadeIn.delay(120 + i * 40)}
                pointerEvents="none"
                style={{
                  position: "absolute",
                  left: (p.x / 100) * W - size / 2,
                  top: (p.y / 100) * H - size / 2,
                  width: size,
                  height: size,
                  transform: [{ rotate: `${p.rot ?? 0}deg` }],
                }}
              >
                <Image source={SPRITE[p.sprite]} style={{ width: size, height: size }} contentFit="contain" />
              </Animated.View>
            );
          })}

          <View style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}>
            <Dice rolling={rolling} disabled={!seated.length} onPress={roll} />
          </View>

          {seated.map((f, i) => {
            const s = seats[i];
            if (!s) return null;
            return (
              <Seat
                key={f.id}
                person={f}
                x={(s.x / 100) * W}
                y={(s.y / 100) * H}
                size={face}
                lit={spot === i}
                here={here.has(f.id)}
                delay={i * 28}
                onPress={() => onFace(f)}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

function Seat({
  person,
  x,
  y,
  size,
  lit,
  here,
  delay,
  onPress,
}: {
  person: Person;
  x: number;
  y: number;
  size: number;
  lit: boolean;
  here: boolean;
  delay: number;
  onPress: () => void;
}) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = lit ? withSpring(1.28, { damping: 10, stiffness: 300 }) : withSpring(1, { damping: 16 });
  }, [lit, s]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View
      entering={ZoomIn.delay(delay).springify().damping(14)}
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: lit ? 3 : 1 }}
    >
      <Animated.View style={a}>
        <Pressable onPress={onPress} accessibilityLabel={person.name} hitSlop={4}>
          <View
            style={{
              borderRadius: size,
              borderWidth: 2,
              borderColor: lit ? C.lime : "rgba(11,10,16,0.9)",
              shadowColor: C.lime,
              shadowOpacity: lit ? 0.9 : 0,
              shadowRadius: 12,
              elevation: lit ? 10 : 0,
            }}
          >
            <Avatar src={person.avatar || undefined} initials={person.initials} color={person.color} size={size - 4} />
          </View>
          {here && (
            <View
              style={{
                position: "absolute",
                right: -1,
                bottom: -1,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: C.lime,
                borderWidth: 2,
                borderColor: C.page,
              }}
            />
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function Dice({ rolling, disabled, onPress }: { rolling: boolean; disabled: boolean; onPress: () => void }) {
  const [frame, setFrame] = useState(0);
  const tilt = useSharedValue(0);
  const lift = useSharedValue(0);
  useEffect(() => {
    if (!rolling) {
      // Idle: a little wiggle now and then, asking to be tapped.
      tilt.value = 0;
      tilt.value = withRepeat(
        withSequence(
          withTiming(0, { duration: 2200 }),
          withTiming(-9, { duration: 90 }),
          withTiming(8, { duration: 110 }),
          withTiming(-4, { duration: 100 }),
          withTiming(0, { duration: 120 }),
        ),
        -1,
      );
      lift.value = withSpring(0);
      return;
    }
    tilt.value = withRepeat(withTiming(360, { duration: 520, easing: Easing.linear }), -1, false);
    lift.value = withSpring(-10, { damping: 8 });
    const t = setInterval(() => setFrame((f) => (f + 1) % DICE.length), 83);
    return () => clearInterval(t);
  }, [rolling, tilt, lift]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }, { rotate: `${tilt.value}deg` }] }));
  return (
    <Pressable
      onPress={onPress}
      disabled={rolling || disabled}
      accessibilityLabel="Roll the table: pick a random friend to surprise"
      hitSlop={12}
    >
      {/* iOS shadows follow the dice's outline; web and Android would draw a box, so skip them there. */}
      <Animated.View
        style={[
          Platform.OS === "ios" && { shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
          a,
        ]}
      >
        <Image source={DICE[frame]} style={{ width: 52, height: 52 }} contentFit="contain" />
      </Animated.View>
    </Pressable>
  );
}

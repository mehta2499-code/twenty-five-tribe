/**
 * Pieces shared by the pushed pages (People, Polls, Activity…): the page
 * header with a back button, stickers, a toast, a confetti burst, an empty state.
 */
import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { Dimensions, Pressable, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "./kit";
import { C } from "./theme";

export function Page({
  title,
  sub,
  back = "Back",
  children,
  right,
  onRefresh,
  refreshing = false,
  pad = 20,
}: {
  title: string;
  sub?: string;
  back?: string | false;
  children?: ReactNode;
  right?: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  pad?: number;
}) {
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: inset.top + 6, paddingBottom: inset.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.lime} /> : undefined
        }
      >
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, minHeight: 44 }}>
          {back !== false && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={{ flexDirection: "row", alignItems: "center", padding: 4 }}
            >
              <ChevronLeft color={C.ink} size={28} />
              <T weight="semibold">{back}</T>
            </Pressable>
          )}
          <View style={{ flex: 1 }} />
          {right}
        </View>
        <View style={{ paddingHorizontal: pad }}>
          <T weight="chalk" size={36} accessibilityRole="header">
            {title}
          </T>
          {!!sub && (
            <T color={C.ink2} style={{ marginTop: 4, lineHeight: 21 }}>
              {sub}
            </T>
          )}
        </View>
        <View style={{ marginTop: 18 }}>{children}</View>
      </ScrollView>
    </View>
  );
}

const TONES = { lime: C.lime, pink: C.pink, sun: C.sun, sky: C.sky } as const;
export function Sticker({
  children,
  tone = "lime",
  tilt = -2,
  style,
}: {
  children: ReactNode;
  tone?: keyof typeof TONES;
  tilt?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
          backgroundColor: TONES[tone],
          borderRadius: 999,
          borderWidth: 1.5,
          borderColor: C.edge,
          paddingHorizontal: 10,
          paddingVertical: 3,
          transform: [{ rotate: `${tilt}deg` }],
        },
        style,
      ]}
    >
      {typeof children === "string" ? (
        <T size={12} weight="black" color={C.onAccent}>
          {children}
        </T>
      ) : (
        children
      )}
    </View>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 8 }}>
      <T weight="extrabold" size={18}>
        {children}
      </T>
      {!!sub && (
        <T size={13} color={C.ink2} style={{ marginTop: 2, lineHeight: 18 }}>
          {sub}
        </T>
      )}
    </View>
  );
}

export function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(16)} style={{ alignItems: "center", gap: 10, padding: 28 }}>
      {icon}
      <T weight="extrabold" size={18} center>
        {title}
      </T>
      {!!body && (
        <T color={C.ink2} center style={{ lineHeight: 21, maxWidth: 300 }}>
          {body}
        </T>
      )}
      {action}
    </Animated.View>
  );
}

/** A short message at the bottom that leaves by itself. */
export function useToast() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(null), 2600);
    return () => clearTimeout(t);
  }, [text]);
  const node = text ? <ToastView key={text} text={text} /> : null;
  return [node, setText] as const;
}
function ToastView({ text }: { text: string }) {
  const inset = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeInDown.springify().damping(16)}
      exiting={FadeOutDown}
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: inset.bottom + 24,
        backgroundColor: C.ink,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1.5,
        borderColor: C.edge,
      }}
    >
      <T weight="semibold" color={C.onAccent} center>
        {text}
      </T>
    </Animated.View>
  );
}

const CONF = [C.lime, C.pink, C.sun, C.sky, C.ink];
/** Bits of paper from the top of the screen. Change `fire` to fire again. */
export function Confetti({ fire }: { fire: number }) {
  if (!fire) return null;
  return (
    <View key={fire} pointerEvents="none" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {Array.from({ length: 36 }).map((_, i) => (
        <Bit key={i} i={i} />
      ))}
    </View>
  );
}
function Bit({ i }: { i: number }) {
  const { width, height } = Dimensions.get("window");
  const [seed] = useState(() => ({
    x: Math.random() * width,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() - 0.5) * 900,
    delay: Math.random() * 260,
    dur: 1400 + Math.random() * 900,
    w: 6 + Math.random() * 6,
    c: CONF[i % CONF.length],
  }));
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(seed.delay, withTiming(1, { duration: seed.dur, easing: Easing.out(Easing.quad) }));
  }, [p, seed]);
  const a = useAnimatedStyle(() => ({
    opacity: 1 - p.value * p.value,
    transform: [
      { translateX: seed.x + seed.drift * p.value },
      { translateY: -20 + (height * 0.85) * p.value },
      { rotate: `${seed.spin * p.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[{ position: "absolute", left: 0, top: 0, width: seed.w, height: seed.w * 1.6, borderRadius: 2, backgroundColor: seed.c }, a]}
    />
  );
}

/** A round icon button (message, close…). */
export function RoundButton({
  children,
  onPress,
  label,
  tone = C.fill,
}: {
  children: ReactNode;
  onPress: () => void;
  label: string;
  tone?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: tone,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}

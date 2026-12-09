/**
 * The bottom bar: a frosted strip with a lime pill that glides to the tab you
 * pick, and the Drop camera raised in the middle (it pulses at Drop time).
 */
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { BlurView } from "expo-blur";
import { Camera } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDropBadge } from "@/lib/dropBadge";
import { useSocial } from "@/lib/social";
import { ChatsGlyph, FeedGlyph, GamesGlyph, TableGlyph } from "./glyphs";
import { buzz, Press, T } from "./kit";
import { C } from "./theme";

const ICONS = { home: TableGlyph, scenes: FeedGlyph, chats: ChatsGlyph, games: GamesGlyph } as const;
const LABELS: Record<string, string> = { home: "Table", scenes: "Scenes", drop: "Drop", chats: "Chats", games: "Games" };

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const inset = useSafeAreaInsets();
  const social = useSocial();
  const unread = Object.values(social.unread).reduce((a, b) => a + b, 0);
  const current = state.routes[state.index]?.name ?? "home";
  const drop = useDropBadge(`/app/${current}`);
  const [w, setW] = useState(0);
  const slot = w / state.routes.length;
  const x = useSharedValue(0);

  useEffect(() => {
    if (slot) x.value = withSpring(state.index * slot, { damping: 20, stiffness: 260, mass: 0.7 });
  }, [state.index, slot, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const showPill = current !== "drop";

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 12, right: 12, bottom: Math.max(inset.bottom - 8, 12) }}
    >
      <View
        onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
        style={{
          borderRadius: 28,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: C.glassLine,
          backgroundColor: Platform.OS === "android" ? "rgba(33,30,43,0.96)" : "rgba(33,30,43,0.6)",
        }}
      >
        {Platform.OS === "ios" && <BlurView intensity={40} tint="dark" style={{ position: "absolute", inset: 0 }} />}
        {showPill && slot > 0 && (
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 7,
                left: slot / 2 - 24,
                width: 48,
                height: 32,
                borderRadius: 12,
                backgroundColor: "rgba(193,239,98,0.14)",
              },
              pill,
            ]}
          />
        )}
        <View style={{ flexDirection: "row", height: 64 }}>
          {state.routes.map((route, i) => {
            const active = state.index === i;
            const go = () => {
              if (!active) navigateToTab(route.key);
            };
            if (route.name === "drop")
              return <DropButton key={route.key} active={active} hot={drop} onPress={go} />;
            const Icon = ICONS[route.name as keyof typeof ICONS] ?? TableGlyph;
            const tint = active ? C.lime : C.ink2;
            const badge = route.name === "chats" ? unread : 0;
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  buzz("select");
                  go();
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={badge ? `${LABELS[route.name]}, ${badge} new` : LABELS[route.name]}
                style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", paddingBottom: 8, gap: 3 }}
              >
                <View style={{ width: 48, height: 32, alignItems: "center", justifyContent: "center" }}>
                  <Icon size={22} color={tint} active={active} />
                  {badge > 0 && (
                    <Animated.View
                      key={badge}
                      entering={ZoomIn.springify()}
                      style={{
                        position: "absolute",
                        top: -2,
                        right: 2,
                        minWidth: 18,
                        height: 18,
                        paddingHorizontal: 4,
                        borderRadius: 9,
                        backgroundColor: C.pink,
                        borderWidth: 2,
                        borderColor: C.surface,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <T size={10} weight="extrabold" color={C.ink}>
                        {badge > 99 ? "99+" : badge}
                      </T>
                    </Animated.View>
                  )}
                </View>
                <T size={11.5} weight={active ? "bold" : "semibold"} color={tint}>
                  {LABELS[route.name]}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function DropButton({ active, hot, onPress }: { active: boolean; hot: "now" | "missed" | null; onPress: () => void }) {
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = hot
      ? withRepeat(
          withSequence(
            withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 900, easing: Easing.in(Easing.quad) }),
          ),
          -1,
        )
      : withTiming(0);
  }, [hot, glow]);
  const ring = useAnimatedStyle(() => ({
    opacity: 0.55 * glow.value,
    transform: [{ scale: 1 + 0.22 * glow.value }],
  }));
  const lit = hot || active;
  return (
    <View style={{ flex: 1, alignItems: "center" }}>
      <Press
        onPress={onPress}
        haptic="medium"
        depth={0.9}
        accessibilityRole="button"
        accessibilityLabel={hot === "now" ? "It's Drop time. Take your Drop" : hot === "missed" ? "Take your Drop (late)" : "Drop"}
        style={{ alignItems: "center", marginTop: -18 }}
      >
        <View style={{ width: 60, height: 60, alignItems: "center", justifyContent: "center" }}>
          <Animated.View
            style={[{ position: "absolute", width: 60, height: 60, borderRadius: 30, backgroundColor: C.lime }, ring]}
          />
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 29,
              backgroundColor: lit ? C.lime : C.fill2,
              borderWidth: 3,
              borderColor: C.surface,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: C.lime,
              shadowOpacity: lit ? 0.5 : 0,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              elevation: lit ? 8 : 2,
            }}
          >
            <Camera size={26} strokeWidth={2.4} color={lit ? C.onAccent : C.ink} />
          </View>
        </View>
        <T size={11.5} weight="extrabold" color={lit ? C.lime : C.ink2} style={{ marginTop: 2 }}>
          Drop
        </T>
      </Press>
    </View>
  );
}

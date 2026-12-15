/**
 * The small building blocks every screen uses: text, avatar, buttons, cards,
 * the 25 ring. Presses spring and buzz, like a native app should.
 */
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import { C, F, color as cssColor } from "./theme";

// ---------- Text ----------
type TP = TextProps & {
  size?: number;
  weight?: keyof typeof F;
  color?: string;
  center?: boolean;
};
export function T({ size = 15, weight = "medium", color = C.ink, center, style, ...p }: TP) {
  return (
    <Text
      {...p}
      style={[
        {
          fontFamily: F[weight],
          fontSize: size,
          color,
          textAlign: center ? "center" : undefined,
          letterSpacing:
            weight === "extrabold" || weight === "black"
              ? -0.025 * size
              : size >= 26
                ? -0.03 * size
                : size >= 18
                  ? -0.01 * size
                  : 0,
        },
        style,
      ]}
    />
  );
}

// ---------- Haptics ----------
export function buzz(kind: "light" | "medium" | "heavy" | "success" | "select" = "light") {
  if (Platform.OS === "web") return;
  if (kind === "success") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (kind === "select") void Haptics.selectionAsync();
  else
    void Haptics.impactAsync(
      kind === "heavy"
        ? Haptics.ImpactFeedbackStyle.Heavy
        : kind === "medium"
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light,
    );
}

// ---------- Pressable that springs ----------
type PP = PressableProps & {
  style?: StyleProp<ViewStyle>;
  /** How far it shrinks when held. */
  depth?: number;
  haptic?: false | "light" | "medium" | "select";
  children?: ReactNode;
};
export function Press({ style, depth = 0.96, haptic = "light", children, onPressIn, onPressOut, onPress, ...p }: PP) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      {...p}
      onPressIn={(e) => {
        s.value = withSpring(depth, { damping: 18, stiffness: 420 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.value = withSpring(1, { damping: 12, stiffness: 260 });
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) buzz(haptic);
        onPress?.(e);
      }}
    >
      <Animated.View style={[style, a]}>{children}</Animated.View>
    </Pressable>
  );
}

// ---------- Buttons ----------
export function Button({
  title,
  onPress,
  kind = "primary",
  busy,
  disabled,
  icon,
  style,
}: {
  title: string;
  onPress?: () => void;
  kind?: "primary" | "secondary" | "quiet" | "danger";
  busy?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const bg =
    kind === "primary" ? C.lime : kind === "danger" ? C.pink : kind === "secondary" ? C.fill : "transparent";
  const fg = kind === "primary" || kind === "danger" ? C.onAccent : C.ink;
  const off = disabled || busy;
  return (
    <Press
      onPress={off ? undefined : onPress}
      haptic={off ? false : "light"}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      style={[
        {
          minHeight: 52,
          borderRadius: 999,
          paddingHorizontal: 22,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 8,
          opacity: disabled ? 0.5 : 1,
          borderWidth: kind === "quiet" ? 0 : 1.5,
          borderColor: kind === "secondary" ? C.glassLine : C.edge,
        },
        kind === "primary" && {
          shadowColor: C.lime,
          shadowOpacity: 0.35,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon}
      <T size={16} weight="extrabold" color={fg}>
        {title}
      </T>
    </Press>
  );
}

// ---------- Card ----------
export function Card({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <View
      style={[
        {
          backgroundColor: C.surface,
          borderRadius: 20,
          padding: 16,
          borderWidth: 1,
          borderColor: C.glassLine,
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// ---------- Avatar ----------
const lighten = (hex: string, amt: number) => {
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  const mix = (c: number) => Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};
export function Avatar({
  src,
  initials = "",
  color,
  size = 56,
  style,
}: {
  src?: string;
  initials?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const base = cssColor(color, C.lime);
  const showImg = !!src && failed !== src;
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: "hidden",
          borderWidth: size >= 28 ? 1.5 : 1,
          borderColor: "rgba(255,255,255,0.18)",
          backgroundColor: C.fill,
        },
        style,
      ]}
      accessibilityLabel={initials}
    >
      {showImg ? (
        <Image
          source={{ uri: src }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          cachePolicy="disk"
          transition={150}
          recyclingKey={src}
          onError={() => setFailed(src ?? null)}
        />
      ) : (
        <LinearGradient
          colors={[lighten(base, 0.12), lighten(base, -0.22)]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <T size={size * 0.36} weight="bold" color={C.onAccent}>
            {initials}
          </T>
        </LinearGradient>
      )}
    </View>
  );
}

// ---------- The 25 ring ----------
export function SeatMark({ filled = 25, size = 48 }: { filled?: number; size?: number }) {
  const n = Math.max(0, Math.min(25, filled));
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel={`${n} of 25 seats filled`}>
      <Circle cx={32} cy={32} r={18.5} fill="#211E2B" />
      {Array.from({ length: 25 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 25;
        return (
          <Circle
            key={i}
            cx={32 + Math.cos(a) * 25}
            cy={32 + Math.sin(a) * 25}
            r={2.4}
            fill={i < n ? C.lime : "rgba(245,241,250,0.16)"}
          />
        );
      })}
      <SvgText x={32} y={39.5} textAnchor="middle" fontFamily={F.logo} fontWeight="900" fontSize={20} fill={C.ink} letterSpacing={-1}>
        25
      </SvgText>
    </Svg>
  );
}

// ---------- Inputs ----------
export const inputStyle: StyleProp<TextStyle> = {
  minHeight: 54,
  borderRadius: 16,
  paddingHorizontal: 18,
  backgroundColor: C.fill,
  borderWidth: 1,
  borderColor: C.glassLine,
  color: C.ink,
  fontFamily: F.medium,
  fontSize: 16,
};

export function ErrorText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <T size={14} weight="semibold" color={C.pink}>
      {children}
    </T>
  );
}

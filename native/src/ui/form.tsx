/** Form pieces shared by the sign-in and setup screens. */
import { forwardRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { inputStyle, T } from "./kit";
import { C, F } from "./theme";

export const Field = forwardRef<TextInputInstance, TextInputProps & { label?: string }>(function Field(
  { label, style, onFocus, onBlur, ...p },
  ref,
) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <T size={13} weight="semibold" color={C.ink2}>
          {label}
        </T>
      ) : null}
      <TextInput
        ref={ref}
        placeholderTextColor="rgba(245,241,250,0.4)"
        selectionColor={C.lime}
        keyboardAppearance="dark"
        {...p}
        onFocus={(e) => (setFocus(true), onFocus?.(e))}
        onBlur={(e) => (setFocus(false), onBlur?.(e))}
        style={[inputStyle, focus && { borderColor: C.lime }, style]}
      />
    </View>
  );
});

/** Six boxes for the email code; really one hidden input underneath. */
export function CodeBoxes({ value, onChange, onDone }: { value: string; onChange: (v: string) => void; onDone?: (v: string) => void }) {
  return (
    <View>
      <View style={{ flexDirection: "row", gap: 8, justifyContent: "center" }} pointerEvents="none">
        {Array.from({ length: 6 }, (_, i) => {
          const ch = value[i] ?? "";
          const here = i === Math.min(value.length, 5);
          return (
            <View
              key={i}
              style={{
                width: 48,
                height: 58,
                borderRadius: 14,
                backgroundColor: C.fill,
                borderWidth: 1.5,
                borderColor: here ? C.lime : C.glassLine,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <T size={26} weight="extrabold">
                {ch}
              </T>
            </View>
          );
        })}
      </View>
      <TextInput
        value={value}
        onChangeText={(t) => {
          const v = t.replace(/\D/g, "").slice(0, 6);
          onChange(v);
          if (v.length === 6) onDone?.(v);
        }}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        caretHidden
        accessibilityLabel="6-digit code"
        style={{ position: "absolute", inset: 0, opacity: 0.02, color: "transparent", fontFamily: F.medium }}
      />
    </View>
  );
}

/** A scrolling page that moves out of the keyboard's way. */
export function FormPage({ children }: { children: ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: inset.top + 24,
          paddingBottom: inset.bottom + 24,
          paddingHorizontal: 24,
          gap: 16,
        }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Notice({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <View style={{ backgroundColor: "rgba(193,239,98,0.12)", borderRadius: 14, padding: 14 }}>
      <T size={14} color={C.lime} weight="semibold">
        {children}
      </T>
    </View>
  );
}

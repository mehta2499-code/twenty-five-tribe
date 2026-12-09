/** A bottom sheet: slides up over a dimmed screen; tap outside or swipe the handle down to close. */
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "./kit";
import { C } from "./theme";

export function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)" }} onPress={onClose} accessibilityLabel="Close" />
        <View
          style={{
            backgroundColor: C.surface,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderWidth: 1,
            borderColor: C.glassLine,
            paddingBottom: inset.bottom + 16,
            maxHeight: "88%",
          }}
        >
          <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: C.fill2, marginTop: 10 }} />
          {!!title && (
            <T weight="extrabold" size={19} style={{ paddingHorizontal: 20, marginTop: 14 }}>
              {title}
            </T>
          )}
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 14, gap: 10 }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** A full-width row in a sheet: icon, label. */
export function SheetRow({ icon, label, onPress, danger }: { icon?: ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 54,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: pressed ? C.fill2 : C.fill,
      })}
    >
      {icon}
      <T weight="semibold" color={danger ? C.pink : C.ink}>
        {label}
      </T>
    </Pressable>
  );
}

/** Placeholder for tabs still being rebuilt for the phone. */
import { Linking, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, T } from "./kit";
import { C } from "./theme";

export function Soon({ title, line, path, icon }: { title: string; line: string; path: string; icon: React.ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: inset.top + 20, paddingHorizontal: 24 }}>
      <T weight="chalk" size={36}>
        {title}
      </T>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingBottom: 120 }}>
        <Animated.View entering={FadeInDown.springify().damping(16)} style={{ alignItems: "center", gap: 14 }}>
          {icon}
          <T center color={C.ink2} style={{ maxWidth: 280, lineHeight: 22 }}>
            {line}
          </T>
          <Button title="Open on the web" kind="secondary" onPress={() => void Linking.openURL(`https://the25.world${path}`)} />
        </Animated.View>
      </View>
    </View>
  );
}

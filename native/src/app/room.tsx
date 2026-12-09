/**
 * A game or live room, full screen. Leaving the game in the page (back to the
 * games list) closes this screen.
 */
import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C } from "~/ui/theme";
import { WebRoom } from "~/ui/WebRoom";

export default function Room() {
  const { path } = useLocalSearchParams<{ path?: string }>();
  const inset = useSafeAreaInsets();
  const safe = typeof path === "string" && path.startsWith("/app/") ? path : "/app/games";
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/games"));
  return (
    <View style={{ flex: 1, paddingTop: inset.top, backgroundColor: C.page }}>
      <WebRoom
        path={safe}
        bottom={inset.bottom + 16}
        onClose={leave}
        onPath={(p) => {
          if (p === "/app/games" || p === "/app") leave();
        }}
      />
    </View>
  );
}

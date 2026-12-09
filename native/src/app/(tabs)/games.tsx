/**
 * Games: the daily games, leaderboards and live rooms, shown from the25.world
 * inside the app (signed in as you). Starting or joining a game opens it full
 * screen.
 */
import { router } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C } from "~/ui/theme";
import { WebRoom } from "~/ui/WebRoom";

export default function Screen() {
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: inset.top, paddingBottom: Math.max(inset.bottom - 8, 12) + 70, backgroundColor: C.page }}>
      <WebRoom
        path="/app/games"
        // A game started here gets the whole screen.
        onPath={(p) => {
          if (p.startsWith("/app/play/") || p.startsWith("/app/arcade")) {
            router.push({ pathname: "/room", params: { path: p } });
            return true;
          }
        }}
      />
    </View>
  );
}

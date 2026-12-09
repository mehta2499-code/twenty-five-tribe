import { CabinSketch_700Bold } from "@expo-google-fonts/cabin-sketch";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initLive } from "@/lib/live";
import { useSocial } from "@/lib/social";
import { useGate } from "~/lib/gate";
import { usePrivacyCover } from "~/lib/privacy";
import { SeatMark } from "~/ui/kit";
import { C } from "~/ui/theme";

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 260, fade: true });
initLive();

export const unstable_settings = { anchor: "index" };

export default function Root() {
  const [fonts] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
    CabinSketch_700Bold,
  });
  const s = useSocial();
  const g = useGate();
  const cover = usePrivacyCover();

  const live = s.mode === "live";
  const out = g.checked && !g.hasSession && !live;
  const inside = live && !!s.me && !g.hold;
  const setup = live && s.needsProfile && !g.hold;
  const ready = fonts && (out || inside || setup || (live && !!s.error) || g.hold);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!fonts) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.page }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: C.page },
            animation: "fade",
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Protected guard={out || g.hold}>
            <Stack.Screen name="welcome" options={{ animation: "fade" }} />
          </Stack.Protected>
          <Stack.Protected guard={setup}>
            <Stack.Screen name="setup" options={{ gestureEnabled: false }} />
          </Stack.Protected>
          <Stack.Protected guard={inside}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="chat/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="group/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="scene/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="drop/camera" options={{ presentation: "fullScreenModal", animation: "slide_from_bottom", gestureEnabled: false }} />
            <Stack.Screen name="room" options={{ animation: "slide_from_bottom", gestureEnabled: false }} />
            <Stack.Screen name="scene/new" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
            <Stack.Screen name="people" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="polls" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="activity" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="privacy" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="recap" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="seat/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="card/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="group/new" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
            <Stack.Screen name="vibe" options={{ animation: "slide_from_bottom", gestureEnabled: false }} />
            <Stack.Screen
              name="profile"
              options={{ animation: "slide_from_right", gestureEnabled: true }}
            />
          </Stack.Protected>
        </Stack>
        {/* Screenshots off: nothing shows in the app switcher. */}
        {cover && (
          <View style={{ position: "absolute", inset: 0, backgroundColor: C.page, alignItems: "center", justifyContent: "center" }}>
            <SeatMark size={96} />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

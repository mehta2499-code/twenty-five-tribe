import { Tabs } from "expo-router/js-tabs";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { useSocial } from "@/lib/social";
import { listenForTaps, registerPush } from "~/lib/push";
import { ChampionPopup } from "~/ui/ChampionPopup";
import { PrivacyGate } from "~/ui/consent";
import { TabBar } from "~/ui/TabBar";
import { C } from "~/ui/theme";

export default function TabsLayout() {
  // Signed in and at your Table: register for notifications, and handle taps.
  useEffect(() => {
    void registerPush();
    return listenForTaps();
  }, []);
  // No vibe check yet: friends have nothing to guess. Ask once per launch.
  const s = useSocial();
  const asked = useRef(false);
  useEffect(() => {
    if (s.me && !s.me.vibeDone && !s.loading && !asked.current) {
      asked.current = true;
      const t = setTimeout(() => router.push("/vibe"), 600);
      return () => clearTimeout(t);
    }
  }, [s.me, s.loading]);
  return (
    <>
    <Tabs
      tabBar={(p) => <TabBar {...p} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
        sceneStyle: { backgroundColor: C.page },
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="scenes" />
      <Tabs.Screen name="drop" />
      <Tabs.Screen name="chats" />
      <Tabs.Screen name="games" />
    </Tabs>
    {/* A season just ended: bow to the champion of your 25 (after the vibe check). */}
    {s.me?.vibeDone && <ChampionPopup />}
    <PrivacyGate />
    </>
  );
}

import { Tabs } from "expo-router/js-tabs";
import { useEffect } from "react";
import { listenForTaps, registerPush } from "~/lib/push";
import { TabBar } from "~/ui/TabBar";
import { C } from "~/ui/theme";

export default function TabsLayout() {
  // Signed in and at your Table: register for notifications, and handle taps.
  useEffect(() => {
    void registerPush();
    return listenForTaps();
  }, []);
  return (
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
  );
}

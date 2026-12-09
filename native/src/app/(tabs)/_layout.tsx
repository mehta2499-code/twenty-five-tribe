import { Tabs } from "expo-router/js-tabs";
import { TabBar } from "~/ui/TabBar";
import { C } from "~/ui/theme";

export default function TabsLayout() {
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

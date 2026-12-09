/** Scenes: what your 25 are up to. Nobody else sees it. */
import { router } from "expo-router";
import { MessageCircle, Plus } from "lucide-react-native";
import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleReload } from "@/lib/live";
import { useSocial } from "@/lib/social";
import { Button, Press, T } from "~/ui/kit";
import { Scene } from "~/ui/scene/Scene";
import { C } from "~/ui/theme";

export default function Scenes() {
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    scheduleReload(0);
    setTimeout(() => setRefreshing(false), 1200);
  };
  const open = (id: string) => router.push({ pathname: "/scene/[id]", params: { id } });

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={s.posts}
        keyExtractor={(p) => p.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.lime} />}
        contentContainerStyle={{ paddingTop: inset.top + 12, paddingBottom: inset.bottom + 120, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 4, borderBottomWidth: 1, borderBottomColor: C.glassLine }}>
            <T weight="chalk" size={36}>
              Scenes
            </T>
            <T size={13} color={C.ink2}>
              What your 25 are up to. Nobody else sees it.
            </T>
          </View>
        }
        ListEmptyComponent={
          s.loading ? undefined : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 }}>
              <MessageCircle size={44} color={C.lime} />
              <T size={18} weight="bold">
                No scenes yet
              </T>
              <T center color={C.ink2}>
                Share what’s happening: a thought or a photo. Only your 25 see it.
              </T>
              <Button title="Share the first scene" icon={<Plus size={18} color={C.onAccent} />} onPress={() => router.push("/scene/new")} />
            </View>
          )
        }
        ListFooterComponent={
          s.posts.length ? (
            <T center size={13} color={C.ink2} style={{ marginTop: 28 }}>
              You’re all caught up.
            </T>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Scene post={item} onOpen={() => open(item.id)} onEdit={() => router.push({ pathname: "/scene/[id]", params: { id: item.id, edit: "1" } })} />
        )}
      />
      <Press
        onPress={() => router.push("/scene/new")}
        haptic="medium"
        accessibilityLabel="New scene"
        style={{
          position: "absolute",
          right: 18,
          bottom: inset.bottom + 96,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: C.lime,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOpacity: 0.45,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
        }}
      >
        <Plus size={28} strokeWidth={2.5} color={C.onAccent} />
      </Press>
    </View>
  );
}

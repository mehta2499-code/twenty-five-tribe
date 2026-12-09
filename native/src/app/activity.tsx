/** Activity: who seated you, liked, commented, picked you. Phone version of app.activity.tsx. */
import { router } from "expo-router";
import { Bell, Lock } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { describe, linkFor, markAllRead, markRead, useActivity } from "@/lib/activity";
import { friendById, timeAgo } from "@/lib/social";
import { routeFor } from "~/lib/push";
import { Avatar, Press, T } from "~/ui/kit";
import { Empty, Page } from "~/ui/page";
import { C, color } from "~/ui/theme";

export default function ActivityScreen() {
  const st = useActivity();
  // Opening marks everything read (the bell clears); new ones stay highlighted for this visit.
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!st.loaded) return;
    const unread = st.items.filter((i) => !i.read && i.id).map((i) => i.id!);
    if (!unread.length) return;
    setFresh((prev) => new Set([...prev, ...unread]));
    void markAllRead();
  }, [st.loaded, st.items]);

  return (
    <Page title="Activity" sub="Who seated you, liked, commented, and picked you.">
      {!st.loaded ? (
        <T color={C.ink2} center style={{ marginTop: 30 }}>
          Loading…
        </T>
      ) : st.items.length === 0 ? (
        <Empty
          icon={<Bell size={40} color={C.ink2} />}
          title="Quiet for now"
          body="When someone seats you, likes your post or picks you in a poll, it shows up here."
        />
      ) : (
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          {st.items.map((a, i) => {
            const d = describe(a);
            const f = a.actor ? friendById(a.actor) : undefined;
            const isNew = !!a.id && fresh.has(a.id);
            const tone = color(d.tone, C.ink2);
            return (
              <Animated.View key={a.id ?? i} entering={FadeInDown.delay(Math.min(i, 10) * 30)}>
                <Press
                  onPress={() => {
                    void markRead(a.id);
                    const r = routeFor(linkFor(a));
                    if (r) router.push(r);
                  }}
                  accessibilityLabel={d.text}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    borderRadius: 20,
                    backgroundColor: C.surface,
                    borderWidth: 1.5,
                    borderColor: isNew ? C.lime : C.glassLine,
                  }}
                >
                  <View>
                    {a.actor ? (
                      <Avatar src={f?.avatar || undefined} initials={f?.initials ?? a.actorName?.slice(0, 2).toUpperCase() ?? "?"} color={f?.color} size={44} />
                    ) : (
                      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.sun, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: C.edge }}>
                        <Lock size={20} color={C.onAccent} />
                      </View>
                    )}
                    <View
                      style={{
                        position: "absolute",
                        right: -4,
                        bottom: -4,
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: tone,
                        borderWidth: 1.5,
                        borderColor: C.edge,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <d.Icon size={12} color={C.onAccent} strokeWidth={2.5} />
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <T size={14.5} numberOfLines={2} style={{ lineHeight: 20 }}>
                      {d.text}
                    </T>
                    <T size={12} color={C.ink2}>
                      {timeAgo(a.at)}
                    </T>
                  </View>
                  {isNew && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.lime }} />}
                </Press>
              </Animated.View>
            );
          })}
        </View>
      )}
    </Page>
  );
}

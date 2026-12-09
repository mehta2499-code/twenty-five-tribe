/** Chats: private chats with your mutual 25, and groups. */
import { router } from "expo-router";
import { MessageCircle, Search, UserPlus, Users } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { FlatList, TextInput, View, type LayoutChangeEvent } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { member, unreadIn, useGroups } from "@/lib/groups";
import { mutualFriends, timeAgo, useSocial, type ChatMessage } from "@/lib/social";
import { Avatar, Button, buzz, Press, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";

function preview(m?: ChatMessage, typing?: boolean) {
  if (typing) return "Typing…";
  if (!m) return "No messages yet";
  const who = m.from === "me" ? "You: " : "";
  if (m.deleted) return `${who}Deleted message`;
  if (m.snapId) return m.from === "me" ? "You sent a photo" : "Sent you a photo";
  const r = m.sharedPostId;
  if (r?.startsWith("wordup:")) return `${who}Word Up result`;
  if (r?.startsWith("game:")) return m.text ?? `${who}game invite`;
  if (r?.startsWith("voice:")) return `${who}Voice note`;
  if (r?.startsWith("img:")) return `${who}Photo`;
  if (r?.startsWith("gif:")) return `${who}GIF`;
  if (r?.startsWith("sticker:")) return `${who}Sticker`;
  if (r?.startsWith("vid:")) return `${who}Video`;
  if (r) return `${who}shared a ${r.startsWith("reel") ? "reel" : "post"}`;
  return who + (m.text ?? "");
}

export default function Chats() {
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const gs = useGroups();
  const [tab, setTab] = useState<"private" | "groups">("private");
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();

  const rows = useMemo(
    () =>
      mutualFriends()
        .filter((f) => !term || f.name.toLowerCase().includes(term) || f.username?.includes(term))
        .map((f) => {
          const msgs = s.chats[f.id] ?? [];
          return { f, last: msgs[msgs.length - 1] };
        })
        .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.people, s.chats, term],
  );
  const groups = useMemo(
    () =>
      [...gs.groups]
        .filter((g) => !term || g.name.toLowerCase().includes(term))
        .sort((a, b) => (gs.msgs[b.id]?.at(-1)?.at ?? 0) - (gs.msgs[a.id]?.at(-1)?.at ?? 0)),
    [gs, term],
  );
  const privateUnread = Object.values(s.unread).reduce((a, n) => a + n, 0);
  const groupUnread = gs.groups.reduce((a, g) => a + unreadIn(gs, g.id), 0);

  return (
    <View style={{ flex: 1, paddingTop: inset.top + 12 }}>
      <View style={{ paddingHorizontal: 20, gap: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <T weight="chalk" size={36} style={{ flex: 1 }}>
            Chats
          </T>
          <Press
            onPress={() => router.push("/group/new")}
            accessibilityLabel="New group"
            style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, height: 38, borderRadius: 19, backgroundColor: C.fill }}
          >
            <Users size={16} color={C.lime} />
            <T size={14} weight="bold">
              New group
            </T>
          </Press>
        </View>
        <T size={13} color={C.ink2}>
          Mutual seats only. No randoms in your DMs.
        </T>
      </View>

      <Segmented
        value={tab}
        onChange={setTab}
        items={[
          { key: "private", label: "Private", icon: MessageCircle, badge: privateUnread },
          { key: "groups", label: "Groups", icon: Users, badge: groupUnread },
        ]}
      />

      <View
        style={{
          marginHorizontal: 20,
          marginBottom: 6,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 14,
          height: 44,
          borderRadius: 14,
          backgroundColor: C.fill,
        }}
      >
        <Search size={18} color={C.ink2} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={tab === "private" ? "Search your 25" : "Search groups"}
          placeholderTextColor="rgba(245,241,250,0.4)"
          keyboardAppearance="dark"
          autoCorrect={false}
          style={{ flex: 1, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
        />
      </View>

      {tab === "private" ? (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.f.id}
          contentContainerStyle={{ paddingBottom: inset.bottom + 110, flexGrow: 1 }}
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            s.loading ? undefined : (
              <Empty
                title="No one to chat with yet"
                body="Chats unlock when you’re in each other’s 25. Seat your people and get them to seat you back."
              />
            )
          }
          renderItem={({ item: { f, last }, index }) => {
            const unread = s.unread[f.id] ?? 0;
            const typing = s.typing[f.id];
            return (
              <Animated.View entering={FadeIn.delay(Math.min(index, 10) * 30)}>
                <Row
                  onPress={() => router.push({ pathname: "/chat/[id]", params: { id: f.id } })}
                  face={<Avatar src={f.avatar || undefined} initials={f.initials} color={f.color} size={52} />}
                  title={f.name}
                  line={preview(last, typing)}
                  lineTone={typing ? C.lime : unread ? C.ink : undefined}
                  bold={unread > 0}
                  time={last ? timeAgo(last.at) : ""}
                  badge={unread}
                />
              </Animated.View>
            );
          }}
        />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(g) => g.id}
          contentContainerStyle={{ paddingBottom: inset.bottom + 110, flexGrow: 1 }}
          ListEmptyComponent={<Empty title="No groups yet" body="Make one for the trip, the gang, the gossip." />}
          renderItem={({ item: g }) => {
            const last = gs.msgs[g.id]?.at(-1);
            const n = unreadIn(gs, g.id);
            const who = last ? (last.from === "me" ? "You" : member(last.from, gs).name.split(" ")[0]) : "";
            return (
              <Row
                onPress={() => router.push({ pathname: "/group/[id]", params: { id: g.id } })}
                face={<Avatar src={g.avatar} initials={g.emoji} size={52} />}
                title={`${g.emoji} ${g.name}`}
                line={last ? `${who}: ${last.deleted ? "Deleted message" : (last.text ?? "Sticker")}` : `${g.members.length} members`}
                lineTone={n ? C.ink : undefined}
                bold={n > 0}
                time={last ? timeAgo(last.at) : ""}
                badge={n}
              />
            );
          }}
        />
      )}
    </View>
  );
}

function Row(p: {
  onPress: () => void;
  face: React.ReactNode;
  title: string;
  line: string;
  lineTone?: string;
  bold?: boolean;
  time: string;
  badge: number;
}) {
  return (
    <Press onPress={p.onPress} depth={0.98} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 10 }}>
      {p.face}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T size={16} weight="semibold" numberOfLines={1}>
          {p.title}
        </T>
        <T size={14} color={p.lineTone ?? "rgba(245,241,250,0.55)"} weight={p.bold ? "semibold" : "regular"} numberOfLines={1} style={{ marginTop: 2 }}>
          {p.line}
        </T>
      </View>
      <View style={{ alignItems: "flex-end", gap: 6, alignSelf: "flex-start", paddingTop: 4 }}>
        <T size={12} color={p.badge ? C.pink : "rgba(245,241,250,0.45)"}>
          {p.time}
        </T>
        {p.badge > 0 && (
          <View style={{ minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, backgroundColor: C.pink, alignItems: "center", justifyContent: "center" }}>
            <T size={11} weight="extrabold" color={C.onAccent}>
              {p.badge > 99 ? "99+" : p.badge}
            </T>
          </View>
        )}
      </View>
    </Press>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 }}>
      <MessageCircle size={44} color={C.lime} />
      <T size={18} weight="bold" center>
        {title}
      </T>
      <T center color={C.ink2} style={{ maxWidth: 290 }}>
        {body}
      </T>
      <Button
        title="Find your people"
        kind="secondary"
        icon={<UserPlus size={18} color={C.ink} />}
        onPress={() => router.push("/people")}
      />
    </View>
  );
}

type SegItem<K extends string> = { key: K; label: string; icon: typeof Users; badge: number };
function Segmented<K extends string>({ value, onChange, items }: { value: K; onChange: (k: K) => void; items: SegItem<K>[] }) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const i = items.findIndex((it) => it.key === value);
  const slot = (w - 8) / items.length;
  useEffect(() => {
    x.value = withSpring(i * slot, { damping: 20, stiffness: 260 });
  }, [i, slot, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{ marginHorizontal: 20, marginVertical: 14, height: 44, borderRadius: 14, backgroundColor: C.fill, padding: 4, flexDirection: "row" }}
    >
      {w > 0 && (
        <Animated.View
          style={[{ position: "absolute", left: 4, top: 4, bottom: 4, width: slot, borderRadius: 11, backgroundColor: C.fill2 }, pill]}
        />
      )}
      {items.map((it) => {
        const on = it.key === value;
        const Icon = it.icon;
        return (
          <View key={it.key} style={{ flex: 1 }}>
          <Press
            haptic="select"
            depth={0.97}
            onPress={() => {
              buzz("select");
              onChange(it.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ height: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <Icon size={16} color={on ? C.ink : C.ink2} />
            <T size={14} weight={on ? "bold" : "semibold"} color={on ? C.ink : C.ink2}>
              {it.label}
            </T>
            {it.badge > 0 && (
              <View style={{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: C.pink, alignItems: "center", justifyContent: "center" }}>
                <T size={10.5} weight="extrabold" color={C.onAccent}>
                  {it.badge > 9 ? "9+" : it.badge}
                </T>
              </View>
            )}
          </Press>
          </View>
        );
      })}
    </View>
  );
}

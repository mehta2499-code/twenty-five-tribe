/** A group chat. */
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";
import { View } from "react-native";
import { deleteGroupMessage, markSeen, member, sendGroupMediaFrom, sendToGroup, useGroups } from "@/lib/groups";
import { Thread, type Msg } from "~/ui/chat/Thread";
import { Avatar, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Group() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const st = useGroups();
  const g = st.groups.find((x) => x.id === id);
  const raw = st.msgs[id] ?? [];

  useEffect(() => {
    markSeen(id);
  }, [id, raw.length]);

  const messages = useMemo<Msg[]>(
    () =>
      raw.map((m) => ({
        id: m.id,
        mine: m.from === "me",
        from: m.from,
        text: m.ref === "poll" ? `📊 ${m.text ?? "Poll"}` : m.text,
        ref: m.ref === "poll" ? undefined : m.ref,
        replyTo: m.replyTo,
        deleted: m.deleted,
        at: m.at,
      })),
    [raw],
  );

  if (!g)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <T color={C.ink2}>Loading…</T>
      </View>
    );

  const names = g.members
    .filter((m) => m !== "me")
    .slice(0, 4)
    .map((m) => member(m, st).name.split(" ")[0]);
  return (
    <Thread
      title={`${g.emoji} ${g.name}`}
      subtitle={`${g.members.length} members · ${names.join(", ")}`}
      face={<Avatar src={g.avatar} initials={g.emoji} size={38} />}
      messages={messages}
      nameOf={(from) => member(from, st).name.split(" ")[0]}
      onSend={(text, replyTo) => void sendToGroup(id, text, replyTo)}
      onPhoto={(uri) => sendGroupMediaFrom(id, uri, "img", "jpg", uri)}
      onDelete={(mid) => void deleteGroupMessage(id, mid)}
      empty={
        <View style={{ alignItems: "center", gap: 8, padding: 32 }}>
          <T size={48}>{g.emoji}</T>
          <T size={18} weight="bold">
            Start the chat
          </T>
        </View>
      }
    />
  );
}

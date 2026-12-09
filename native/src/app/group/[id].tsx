/** A group chat. */
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { BarChart3 } from "lucide-react-native";
import { react, useReactions } from "@/lib/chatExtras";
import { deleteGroupMessage, markSeen, member, sendGroupMediaFrom, sendGroupPoll, sendGroupRich, sendGroupVoice, sendToGroup, useGroups, voteGroupPoll } from "@/lib/groups";
import { NewPollSheet } from "~/ui/chat/poll";
import { Thread, type Msg } from "~/ui/chat/Thread";
import { Avatar, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Group() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const st = useGroups();
  const g = st.groups.find((x) => x.id === id);
  const raw = st.msgs[id] ?? [];
  const reactions = useReactions();
  const [poll, setPoll] = useState(false);

  useEffect(() => {
    markSeen(id);
  }, [id, raw.length]);

  const messages = useMemo<Msg[]>(
    () =>
      raw.map((m) => ({
        id: m.id,
        mine: m.from === "me",
        from: m.from,
        text: m.text,
        ref: m.ref === "poll" ? undefined : m.ref,
        poll: m.poll,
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
    <>
    <Thread
      title={`${g.emoji} ${g.name}`}
      subtitle={`${g.members.length} members · ${names.join(", ")}`}
      face={<Avatar src={g.avatar} initials={g.emoji} size={38} />}
      messages={messages}
      nameOf={(from) => member(from, st).name.split(" ")[0]}
      onSend={(text, replyTo) => void sendToGroup(id, text, replyTo)}
      onMedia={(m) => sendGroupMediaFrom(id, m.uri, m.kind, m.ext, m.uri)}
      onVoice={(uri, secs) => sendGroupVoice(id, uri, secs)}
      onRich={(ref) => void sendGroupRich(id, ref).catch(() => undefined)}
      reactions={reactions}
      onReact={(mid, e) => void react(mid, e)}
      onVote={(mid, o) => void voteGroupPoll(id, mid, o).catch(() => undefined)}
      moreAttach={[{ label: "Poll", icon: <BarChart3 size={24} color={C.sun} />, run: () => setPoll(true) }]}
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
    {poll && <NewPollSheet onClose={() => setPoll(false)} onSend={(q, o, multi) => void sendGroupPoll(id, q, o, multi).catch(() => undefined)} />}
    </>
  );
}

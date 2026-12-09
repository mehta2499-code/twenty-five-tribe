/** A 1:1 chat with someone in your 25 (mutual seats only). */
import { router, useLocalSearchParams } from "expo-router";
import { Lock } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { View } from "react-native";
import { sendMediaTo } from "@/lib/chatMedia";
import { catchUpMessages, sendTyping } from "@/lib/live";
import { friendById, isMutual, social, useSocial } from "@/lib/social";
import { useFriendsNow } from "@/lib/status";
import { Thread, type Msg } from "~/ui/chat/Thread";
import { Avatar, Button, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSocial();
  const now = useFriendsNow();
  const f = friendById(id);
  const raw = s.chats[id] ?? [];
  const live = s.mode === "live";

  useEffect(() => {
    void catchUpMessages();
  }, [id]);
  useEffect(() => {
    social.markRead(id);
  }, [id, raw.length]);

  const messages = useMemo<Msg[]>(
    () =>
      raw.map((m) => ({
        id: m.id,
        mine: m.from === "me",
        from: m.from,
        text: m.text,
        ref: m.sharedPostId ?? (m.snapId ? "snap" : undefined),
        replyTo: m.replyTo,
        deleted: m.deleted,
        at: m.at,
        status: m.status,
      })),
    [raw],
  );

  if (!f || (live && !isMutual(f))) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 14 }}>
        <Lock size={44} color={C.sun} />
        <T size={20} weight="bold" center>
          {f ? `Chats with ${f.name.split(" ")[0]} are locked` : "This person isn't in your 25."}
        </T>
        {f && (
          <T center color={C.ink2}>
            Chats unlock when you’re in each other’s 25.
          </T>
        )}
        <Button title="Back to chats" kind="secondary" onPress={() => router.back()} />
      </View>
    );
  }

  const here = now.get(f.id)?.here;
  const first = f.name.split(" ")[0];
  return (
    <Thread
      title={f.name}
      subtitle={here ? "In the app now" : f.username ? `@${f.username}` : "In your 25"}
      subtitleTone={here ? C.lime : undefined}
      face={<Avatar src={f.avatar || undefined} initials={f.initials} color={f.color} size={38} />}
      messages={messages}
      typing={s.typing[id]}
      onSend={(text, replyTo) => social.sendMessage(id, text, undefined, replyTo)}
      onPhoto={(uri) => sendMediaTo(id, uri, "img", "jpg", uri)}
      onDelete={(mid) => social.deleteMessage(id, mid)}
      onTyping={() => live && sendTyping(id)}
      empty={
        <View style={{ alignItems: "center", gap: 10, padding: 32 }}>
          <Avatar src={f.avatar || undefined} initials={f.initials} color={f.color} size={84} />
          <T size={18} weight="bold">
            Say hi to {first}
          </T>
          <T center color={C.ink2}>
            Only the two of you can see this chat.
          </T>
        </View>
      }
    />
  );
}

/** Forward a message to other chats: pick people and groups, then send a copy to each. */
import { Directory, File, Paths } from "expo-file-system";
import { Check, Search } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, TextInput, View } from "react-native";
import { sendMediaTo } from "@/lib/chatMedia";
import { parseVoice, sendRichToFriend, sendVoice } from "@/lib/chatExtras";
import { sendGroupMediaFrom, sendGroupRich, sendGroupVoice, sendToGroup, useGroups } from "@/lib/groups";
import { signedMedia } from "@/lib/live";
import { mutualFriends, social } from "@/lib/social";
import { parseRich } from "@/lib/stickers";
import { parseMedia } from "~/lib/media";
import { Avatar, buzz, T } from "../kit";
import { Sheet } from "../Sheet";
import { C, F } from "../theme";
import type { Msg } from "./Thread";

const isRich = (ref?: string) => !!parseRich(ref);

type Target = { id: string; kind: "friend" | "group"; name: string; avatar?: string; initials: string; emoji?: string };

/** Can this message be forwarded? (Text, photos, videos, voice notes, GIFs and stickers.) */
export function canForward(m: Msg) {
  if (m.deleted || m.poll) return false;
  if (parseMedia(m.ref) || m.ref?.startsWith("voice:") || isRich(m.ref)) return true;
  return !m.ref && !!m.text;
}

const LOCAL = /^(file:|content:|ph:)/;

/** A local copy of a stored photo, video or voice note, so it can be sent again. */
async function localCopy(src: string, ext: string) {
  if (LOCAL.test(src)) return src;
  const url = /^https?:/.test(src) ? src : (await signedMedia([src]))[src];
  if (!url) throw new Error("Couldn't get that file.");
  const dir = new Directory(Paths.cache, "forward");
  if (!dir.exists) dir.create({ intermediates: true });
  const out = new File(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`);
  const uri = await File.downloadFileAsync(url, out);
  return typeof uri === "string" ? uri : out.uri;
}

const extOf = (src: string, fallback: string) => /\.(\w{2,4})(?:\?|$)/.exec(src)?.[1]?.toLowerCase() ?? fallback;

async function forwardTo(m: Msg, t: Target) {
  const media = parseMedia(m.ref);
  const voice = parseVoice(m.ref);
  if (media) {
    const ext = extOf(media.src, media.kind === "vid" ? "mp4" : "jpg");
    const uri = await localCopy(media.src, ext);
    if (t.kind === "friend") await sendMediaTo(t.id, uri, media.kind, ext, uri);
    else await sendGroupMediaFrom(t.id, uri, media.kind, ext, uri);
  } else if (voice) {
    const uri = await localCopy(voice.src, extOf(voice.src, "m4a"));
    if (t.kind === "friend") await sendVoice(t.id, uri, voice.secs || 1);
    else await sendGroupVoice(t.id, uri, voice.secs || 1);
  } else if (m.ref && isRich(m.ref)) {
    if (t.kind === "friend") await sendRichToFriend(t.id, m.ref);
    else await sendGroupRich(t.id, m.ref);
  } else if (m.text) {
    if (t.kind === "friend") social.sendMessage(t.id, m.text);
    else await sendToGroup(t.id, m.text);
  }
}

export function ForwardSheet({ msg, onClose, onDone }: { msg: Msg; onClose: () => void; onDone: (note: string) => void }) {
  const gs = useGroups();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const targets: Target[] = [
    ...mutualFriends().map((p) => ({ id: p.id, kind: "friend" as const, name: p.name, avatar: p.avatar || undefined, initials: p.initials })),
    ...gs.groups.map((g) => ({ id: g.id, kind: "group" as const, name: g.name, avatar: g.avatar, initials: g.emoji, emoji: g.emoji })),
  ];
  const key = (t: Target) => `${t.kind}:${t.id}`;
  const list = targets.filter((t) => t.name.toLowerCase().includes(q.trim().toLowerCase()));
  const send = async () => {
    const to = targets.filter((t) => picked.includes(key(t)));
    if (!to.length) return;
    setSending(true);
    buzz("success");
    let failed = 0;
    for (const t of to) {
      try {
        await forwardTo(msg, t);
      } catch {
        failed++;
      }
    }
    setSending(false);
    onClose();
    onDone(
      failed
        ? `Couldn't forward to ${failed === to.length ? "anyone" : `${failed} of ${to.length}`}. Try again.`
        : to.length === 1
          ? `Forwarded to ${to[0].name}`
          : `Forwarded to ${to.length} chats`,
    );
  };
  return (
    <Sheet title="Forward to" onClose={onClose}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 44, borderRadius: 14, paddingHorizontal: 12, backgroundColor: C.fill, marginBottom: 8 }}>
        <Search size={17} color={C.ink2} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search"
          placeholderTextColor="rgba(245,241,250,0.4)"
          keyboardAppearance="dark"
          style={{ flex: 1, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
        />
      </View>
      <FlatList
        data={list}
        keyExtractor={key}
        style={{ maxHeight: 360 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <T size={14} color={C.ink2} style={{ padding: 16, textAlign: "center" }}>
            {targets.length ? "No one by that name." : "No chats to forward to yet."}
          </T>
        }
        renderItem={({ item: t }) => {
          const on = picked.includes(key(t));
          return (
            <Pressable
              onPress={() => {
                buzz("select");
                setPicked(on ? picked.filter((x) => x !== key(t)) : [...picked, key(t)]);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t.name}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }}
            >
              {t.kind === "group" && !t.avatar ? (
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.fill2, alignItems: "center", justifyContent: "center" }}>
                  <T size={20}>{t.emoji}</T>
                </View>
              ) : (
                <Avatar src={t.avatar} initials={t.initials} size={40} />
              )}
              <T size={15.5} weight="semibold" style={{ flex: 1 }} numberOfLines={1}>
                {t.name}
              </T>
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? C.lime : C.ink2, backgroundColor: on ? C.lime : "transparent", alignItems: "center", justifyContent: "center" }}>
                {on && <Check size={14} color={C.onAccent} strokeWidth={3} />}
              </View>
            </Pressable>
          );
        }}
      />
      <Pressable
        onPress={() => void send()}
        disabled={!picked.length || sending}
        accessibilityLabel="Send"
        style={{ marginTop: 10, height: 50, borderRadius: 25, backgroundColor: C.lime, opacity: picked.length && !sending ? 1 : 0.4, alignItems: "center", justifyContent: "center" }}
      >
        <T size={15.5} weight="bold" color={C.onAccent}>
          {sending ? "Sending…" : picked.length ? `Send to ${picked.length}` : "Send"}
        </T>
      </Pressable>
    </Sheet>
  );
}

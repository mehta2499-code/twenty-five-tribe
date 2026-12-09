/**
 * A conversation: bubbles grouped into runs, day pills, swipe right to reply,
 * long-press for actions, a composer that grows, and photos.
 * Used by 1:1 chats and group chats.
 */
import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import { ArrowUp, Camera, Check, CheckCheck, ChevronLeft, ImagePlus, Plus, Reply, Smile, X } from "lucide-react-native";
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  FadeIn,
  FadeInDown,
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { router } from "expo-router";
import { clock, dayKey, type Poll } from "@/lib/social";
import { parseMedia, useMediaUrl } from "~/lib/media";
import { pickMedia, type Picked } from "~/lib/photo";
import { parseRich } from "@/lib/stickers";
import { canForward, ForwardSheet } from "./forward";
import { useToast } from "../page";
import { PollBubble } from "./poll";
import { AttachSheet, GameInvite, GifSheet, MessageMenu, MicButton, ReactionChips, RecordingBar, RichBubble, SharedScene, useVoiceRecorder, VideoBubble, VoiceBubble } from "./extras";
import { buzz, T } from "../kit";
import { C, F } from "../theme";

export type Msg = {
  id: string;
  mine: boolean;
  from: string;
  text?: string;
  /** "img:…" / "vid:…" or another shared ref. */
  ref?: string;
  replyTo?: string;
  deleted?: boolean;
  at: number;
  status?: "sending" | "sent" | "delivered" | "read" | "failed";
  /** A group poll (the question is `text`). */
  poll?: Poll;
};

type Props = {
  title: string;
  subtitle?: string;
  subtitleTone?: string;
  face: ReactNode;
  messages: Msg[];
  /** For group chats: who sent it (shown above their runs). */
  nameOf?: (from: string) => string;
  typing?: boolean;
  onSend: (text: string, replyTo?: string) => void;
  /** A photo or video picked to send. */
  onMedia: (p: Picked) => Promise<void>;
  onVoice: (uri: string, secs: number) => Promise<void>;
  /** A GIF ("gif:…") or sticker ("sticker:…"). */
  onRich: (ref: string) => void;
  /** Emoji reactions: message id → person → emoji ("me" is you). */
  reactions?: Record<string, Record<string, string>>;
  onReact?: (id: string, emoji: string | null) => void;
  /** A Scene shared into the chat ("post:<id>"). */
  sceneOf?: (id: string) => { image?: string | null; caption?: string } | undefined;
  /** Group polls: tap an option. */
  onVote?: (id: string, option: number) => void;
  /** More things the "+" can send (a poll in groups). */
  moreAttach?: { label: string; icon: ReactNode; run: () => void }[];
  onDelete: (id: string) => void;
  onTyping?: () => void;
  empty?: ReactNode;
};

const sameRun = (a?: Msg, b?: Msg) =>
  !!a && !!b && a.from === b.from && dayKey(a.at) === dayKey(b.at) && Math.abs(b.at - a.at) < 5 * 60_000;

function dayLabel(at: number) {
  const k = dayKey(at);
  if (k === dayKey()) return "Today";
  if (k === dayKey(Date.now() - 86_400_000)) return "Yesterday";
  return new Date(at).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

/** A short line describing a message (for reply quotes). */
export function snippet(m?: Msg) {
  if (!m) return "Message";
  if (m.deleted) return "Deleted message";
  const media = parseMedia(m.ref);
  if (media) return media.kind === "vid" ? "🎥 Video" : "📷 Photo";
  if (m.ref?.startsWith("gif:")) return "GIF";
  if (m.ref?.startsWith("sticker:")) return "Sticker";
  if (m.ref?.startsWith("voice:")) return "🎤 Voice note";
  if (m.ref?.startsWith("game:")) return `🎮 ${m.text ?? "Game invite"}`;
  return m.text ?? "Message";
}

export function Thread(p: Props) {
  const inset = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [sendingPhoto, setSendingPhoto] = useState(false);
  const [attach, setAttach] = useState(false);
  const [gifs, setGifs] = useState(false);
  const [menu, setMenu] = useState<Msg | null>(null);
  const [forwarding, setForwarding] = useState<Msg | null>(null);
  const [toast, say] = useToast();
  const voice = useVoiceRecorder((uri, secs) => {
    p.onVoice(uri, secs).catch((e: unknown) => Alert.alert("Voice note didn't send", e instanceof Error ? e.message : "Try again."));
  });
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const byId = useMemo(() => new Map(p.messages.map((m) => [m.id, m])), [p.messages]);
  // Newest first: the list is inverted, so it opens at the bottom like a chat should.
  const rows = useMemo(() => [...p.messages].sort((a, b) => b.at - a.at), [p.messages]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    buzz("light");
    p.onSend(t, replyTo?.id);
    setText("");
    setReplyTo(null);
  };
  const media = async (from: "library" | "camera") => {
    const picked = await pickMedia(from);
    if (!picked) return;
    setSendingPhoto(true);
    try {
      await p.onMedia(picked);
      buzz("success");
    } catch (e) {
      Alert.alert(picked.kind === "vid" ? "Video didn't send" : "Photo didn't send", e instanceof Error ? e.message : "Try again.");
    } finally {
      setSendingPhoto(false);
    }
  };
  const reply = (m: Msg) => {
    buzz("select");
    setReplyTo(m);
    input.current?.focus();
  };
  const actions = (m: Msg) => {
    if (m.deleted) return;
    buzz("medium");
    setMenu(m);
  };
  const menuActions = (m: Msg) => {
    const opts: { label: string; run: () => void; destructive?: boolean }[] = [{ label: "Reply", run: () => reply(m) }];
    if (m.text && !parseMedia(m.ref) && !m.ref?.startsWith("voice:")) opts.push({ label: "Copy", run: () => void Clipboard.setStringAsync(m.text ?? "") });
    if (canForward(m)) opts.push({ label: "Forward", run: () => setTimeout(() => setForwarding(m), 350) }); // after the menu has closed (iOS can't show two at once)
    if (m.mine) opts.push({ label: "Delete for everyone", destructive: true, run: () => p.onDelete(m.id) });
    return opts;
  };
  const react = (m: Msg, e: string | null) => {
    buzz("light");
    p.onReact?.(m.id, e);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.page }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Header */}
      <View
        style={{
          paddingTop: inset.top + 6,
          paddingBottom: 10,
          paddingHorizontal: 8,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderBottomWidth: 1,
          borderBottomColor: C.glassLine,
          backgroundColor: C.page,
        }}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/chats"))}
          hitSlop={12}
          accessibilityLabel="Back"
          style={{ padding: 4 }}
        >
          <ChevronLeft color={C.ink} size={28} />
        </Pressable>
        {p.face}
        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={16.5} weight="bold" numberOfLines={1}>
            {p.title}
          </T>
          {p.typing ? (
            <Animated.View entering={FadeIn}>
              <T size={12.5} color={C.lime} weight="semibold">
                Typing…
              </T>
            </Animated.View>
          ) : p.subtitle ? (
            <T size={12.5} color={p.subtitleTone ?? C.ink2} numberOfLines={1}>
              {p.subtitle}
            </T>
          ) : null}
        </View>
      </View>

      <FlatList
        data={rows}
        inverted
        keyExtractor={(m) => m.id}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 10, paddingVertical: 12, flexGrow: rows.length ? undefined : 1 }}
        ListEmptyComponent={
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", transform: [{ scaleY: -1 }] }}>
            {p.empty}
          </View>
        }
        renderItem={({ item: m, index }) => {
          // Inverted: index+1 is the message before, index-1 the one after.
          const before = rows[index + 1];
          const after = rows[index - 1];
          const newDay = !before || dayKey(before.at) !== dayKey(m.at);
          return (
            <View>
              {newDay && (
                <View style={{ alignItems: "center", marginVertical: 10 }}>
                  <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, backgroundColor: C.fill }}>
                    <T size={11.5} weight="semibold" color={C.ink2}>
                      {dayLabel(m.at)}
                    </T>
                  </View>
                </View>
              )}
              <Bubble
                m={m}
                first={!sameRun(before, m) || newDay}
                last={!sameRun(m, after)}
                name={p.nameOf && !m.mine && (!sameRun(before, m) || newDay) ? p.nameOf(m.from) : undefined}
                quoted={m.replyTo ? byId.get(m.replyTo) : undefined}
                quotedName={(q) => (q.mine ? "You" : (p.nameOf?.(q.from) ?? p.title.split(" ")[0]))}
                fresh={Date.now() - m.at < 4000}
                onReply={reply}
                onLong={actions}
                reactions={p.reactions?.[m.id]}
                onHeart={p.onReact ? () => react(m, p.reactions?.[m.id]?.me === "❤️" ? null : "❤️") : undefined}
                scene={p.sceneOf}
                onVote={p.onVote}
              />
            </View>
          );
        }}
      />

      {/* Composer */}
      <View style={{ paddingHorizontal: 10, paddingTop: 6, paddingBottom: Math.max(inset.bottom, 10), backgroundColor: C.page }}>
        {replyTo && (
          <Animated.View
            entering={FadeInDown.duration(180)}
            layout={LinearTransition}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 10,
              marginBottom: 6,
              borderRadius: 14,
              backgroundColor: C.surface,
              borderLeftWidth: 3,
              borderLeftColor: C.lime,
            }}
          >
            <Reply size={16} color={C.lime} />
            <View style={{ flex: 1 }}>
              <T size={12} weight="bold" color={C.lime}>
                {replyTo.mine ? "You" : (p.nameOf?.(replyTo.from) ?? p.title.split(" ")[0])}
              </T>
              <T size={13} color={C.ink2} numberOfLines={1}>
                {snippet(replyTo)}
              </T>
            </View>
            <Pressable onPress={() => setReplyTo(null)} hitSlop={10} accessibilityLabel="Cancel reply">
              <X size={18} color={C.ink2} />
            </Pressable>
          </Animated.View>
        )}
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
          {voice.on ? (
            <RecordingBar secs={voice.secs} onCancel={() => void voice.stop(false)} onSend={() => void voice.stop(true)} />
          ) : (
            <>
          <Pressable
            onPress={() => setAttach(true)}
            disabled={sendingPhoto}
            accessibilityLabel="Send a photo, video, GIF or sticker"
            style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: C.fill }}
          >
            <Plus size={22} color={sendingPhoto ? C.ink2 : C.ink} />
          </Pressable>
          <TextInput
            ref={input}
            value={text}
            onChangeText={(t) => {
              setText(t);
              p.onTyping?.();
            }}
            placeholder="Message"
            placeholderTextColor="rgba(245,241,250,0.4)"
            selectionColor={C.lime}
            keyboardAppearance="dark"
            multiline
            maxLength={2000}
            style={{
              flex: 1,
              minHeight: 44,
              maxHeight: 130,
              paddingHorizontal: 16,
              paddingTop: 11,
              paddingBottom: 11,
              borderRadius: 22,
              backgroundColor: C.fill,
              color: C.ink,
              fontFamily: F.medium,
              fontSize: 16,
            }}
          />
          {text.trim() ? <SendButton on onPress={send} /> : <MicButton onPress={() => void voice.start()} />}
            </>
          )}
        </View>
      </View>
      {attach && (
        <AttachSheet
          onClose={() => setAttach(false)}
          items={[
            { label: "Photo or video", icon: <ImagePlus size={24} color={C.lime} />, run: () => void media("library") },
            { label: "Camera", icon: <Camera size={24} color={C.sky} />, run: () => void media("camera") },
            { label: "GIF or sticker", icon: <Smile size={24} color={C.pink} />, run: () => setGifs(true) },
            ...(p.moreAttach ?? []),
          ]}
        />
      )}
      {gifs && <GifSheet onClose={() => setGifs(false)} onPick={(ref) => p.onRich(ref)} />}
      {menu && (
        <MessageMenu
          preview={snippet(menu)}
          mineEmoji={p.reactions?.[menu.id]?.me}
          actions={menuActions(menu)}
          onReact={p.onReact ? (e) => react(menu, e) : undefined}
          onClose={() => setMenu(null)}
        />
      )}
      {forwarding && <ForwardSheet msg={forwarding} onClose={() => setForwarding(null)} onDone={say} />}
      {toast}
    </KeyboardAvoidingView>
  );
}

function SendButton({ on, onPress }: { on: boolean; onPress: () => void }) {
  const s = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    s.value = withSpring(on ? 1 : 0, { damping: 14, stiffness: 260 });
  }, [on, s]);
  const a = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(s.value, [0, 1], [0.8, 1]) }],
    opacity: interpolate(s.value, [0, 1], [0.45, 1]),
  }));
  return (
    <Pressable onPress={onPress} disabled={!on} accessibilityLabel="Send">
      <Animated.View
        style={[
          { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" },
          a,
        ]}
      >
        <ArrowUp size={22} strokeWidth={2.6} color={C.onAccent} />
      </Animated.View>
    </Pressable>
  );
}

const Bubble = memo(function Bubble({
  m,
  first,
  last,
  name,
  quoted,
  quotedName,
  fresh,
  onReply,
  onLong,
  reactions,
  onHeart,
  scene,
  onVote,
}: {
  onVote?: Props["onVote"];
  reactions?: Record<string, string>;
  onHeart?: () => void;
  scene?: Props["sceneOf"];
  m: Msg;
  first: boolean;
  last: boolean;
  name?: string;
  quoted?: Msg;
  quotedName: (q: Msg) => string;
  fresh: boolean;
  onReply: (m: Msg) => void;
  onLong: (m: Msg) => void;
}) {
  const x = useSharedValue(0);
  const fired = useSharedValue(false);
  const pan = usePanGesture({
    activeOffsetX: [-1000, 14],
    failOffsetY: [-12, 12],
    onUpdate: (e) => {
      x.value = Math.max(0, Math.min(80, e.translationX * 0.7));
      if (x.value > 56 && !fired.value) {
        fired.value = true;
        scheduleOnRN(buzz, "select");
      }
    },
    onDeactivate: () => {
      if (fired.value) scheduleOnRN(onReply, m);
      fired.value = false;
      x.value = withSpring(0, { damping: 18, stiffness: 300 });
    },
  });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const hint = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [10, 56], [0, 1], "clamp") }));

  const media = parseMedia(m.ref);
  const rich = parseRich(m.ref);
  const [kind, refId] = m.ref?.split(":") ?? [];
  const shared = (kind === "post" || kind === "reel") && refId ? scene?.(refId) : undefined;
  const lastTap = useRef(0);
  const tap = () => {
    // Double-tap: ❤️
    const now = Date.now();
    if (now - lastTap.current < 280 && onHeart) {
      buzz("light");
      onHeart();
      lastTap.current = 0;
    } else lastTap.current = now;
  };
  const r = 20;
  const tight = 6;
  const shape = m.mine
    ? { borderTopRightRadius: first ? r : tight, borderBottomRightRadius: last ? r : tight, borderTopLeftRadius: r, borderBottomLeftRadius: r }
    : { borderTopLeftRadius: first ? r : tight, borderBottomLeftRadius: last ? r : tight, borderTopRightRadius: r, borderBottomRightRadius: r };
  const bg = m.mine ? C.lime : C.fill;
  const fg = m.mine ? C.onAccent : C.ink;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        entering={fresh ? (m.mine ? ZoomIn.springify().damping(16) : FadeInDown.springify().damping(16)) : undefined}
        style={{ marginTop: first ? 8 : 2, alignItems: m.mine ? "flex-end" : "flex-start" }}
      >
        <Animated.View style={[{ position: "absolute", left: 4, top: 0, bottom: 0, justifyContent: "center" }, hint]}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>
            <Reply size={16} color={C.lime} />
          </View>
        </Animated.View>
        <Animated.View style={[{ maxWidth: "80%" }, slide]}>
          {name && (
            <T size={12} weight="bold" color={C.sky} style={{ marginLeft: 12, marginBottom: 3 }}>
              {name}
            </T>
          )}
          <Pressable onLongPress={() => onLong(m)} onPress={tap} delayLongPress={320}>
            {m.deleted ? (
              <View style={[{ paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: C.glassLine }, shape]}>
                <T size={14} color={C.ink2} style={{ fontStyle: "italic" }}>
                  {m.mine ? "You deleted this message" : "This message was deleted"}
                </T>
              </View>
            ) : m.poll ? (
              <View style={[{ backgroundColor: C.fill, padding: 14, width: 260 }, shape]}>
                <PollBubble q={m.text ?? "Poll"} poll={m.poll} onVote={onVote ? (o) => onVote(m.id, o) : undefined} />
              </View>
            ) : media ? (
              media.kind === "vid" ? <VideoBubble src={media.src} shape={shape} /> : <MediaBubble kind={media.kind} src={media.src} shape={shape} />
            ) : rich ? (
              <RichBubble value={m.ref} />
            ) : kind === "voice" ? (
              <View style={[{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 9 }, shape]}>
                <VoiceBubble value={m.ref!} mine={m.mine} />
              </View>
            ) : kind === "game" && refId ? (
              <View style={[{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 10 }, shape]}>
                <GameInvite gameId={refId} text={m.text} mine={m.mine} />
              </View>
            ) : shared ? (
              <View style={[{ backgroundColor: bg, padding: 8 }, shape]}>
                <SharedScene id={refId} image={shared.image} caption={shared.caption} mine={m.mine} />
              </View>
            ) : (
              <View style={[{ backgroundColor: bg, paddingHorizontal: 14, paddingVertical: 9 }, shape]}>
                {quoted && (
                  <View
                    style={{
                      borderLeftWidth: 3,
                      borderLeftColor: m.mine ? C.onAccent : C.lime,
                      backgroundColor: m.mine ? "rgba(23,21,31,0.1)" : "rgba(255,255,255,0.06)",
                      borderRadius: 8,
                      paddingHorizontal: 8,
                      paddingVertical: 5,
                      marginBottom: 6,
                    }}
                  >
                    <T size={12} weight="bold" color={m.mine ? C.onAccent : C.lime}>
                      {quotedName(quoted)}
                    </T>
                    <T size={13} color={m.mine ? "rgba(23,21,31,0.75)" : C.ink2} numberOfLines={2}>
                      {snippet(quoted)}
                    </T>
                  </View>
                )}
                <T size={16} color={fg} weight="medium" style={{ lineHeight: 21 }}>
                  {m.text ?? snippet(m)}
                </T>
              </View>
            )}
          </Pressable>
          <ReactionChips list={reactions} mine={m.mine} onPress={() => onLong(m)} />
          {last && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, alignSelf: m.mine ? "flex-end" : "flex-start", marginTop: 3, marginHorizontal: 6 }}>
              <T size={11} color="rgba(245,241,250,0.45)">
                {clock(m.at)}
              </T>
              {m.mine && !m.deleted && <Ticks status={m.status} />}
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

function Ticks({ status }: { status?: Msg["status"] }) {
  if (status === "read") return <CheckCheck size={14} color={C.sky} />;
  if (status === "delivered") return <CheckCheck size={14} color="rgba(245,241,250,0.5)" />;
  if (status === "failed")
    return (
      <T size={11} weight="bold" color={C.pink}>
        Not sent
      </T>
    );
  return <Check size={14} color="rgba(245,241,250,0.5)" />;
}

function MediaBubble({ kind, src, shape }: { kind: "img" | "vid"; src: string; shape: object }) {
  const url = useMediaUrl(src);
  const [open, setOpen] = useState(false);
  if (kind === "vid")
    return (
      <View style={[{ width: 220, height: 280, backgroundColor: C.fill, alignItems: "center", justifyContent: "center", overflow: "hidden" }, shape]}>
        <T size={30}>🎥</T>
        <T size={12} color={C.ink2}>
          Video
        </T>
      </View>
    );
  return (
    <>
      <Pressable onPress={() => url && setOpen(true)} accessibilityLabel="Open photo">
        <Image
          source={url ? { uri: url } : undefined}
          style={[{ width: 230, height: 290, backgroundColor: C.fill }, shape]}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "center" }}>
          {url && <Image source={{ uri: url }} style={{ width: "100%", height: "80%" }} contentFit="contain" />}
        </Pressable>
      </Modal>
    </>
  );
}

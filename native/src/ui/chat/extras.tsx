/**
 * Chat extras on the phone: voice notes (play and record), GIFs and stickers,
 * videos, game invites, shared Scenes, and emoji reactions. The data side is
 * shared with the web app (src/lib/chatExtras.ts).
 */
import { offInSettings } from "~/lib/permission";
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Gamepad2, Mic, Pause, Play, Search, Send, Trash2, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { REACTIONS, parseVoice, searchGifs, type Gif } from "@/lib/chatExtras";
import { STICKERS, parseRich, type Sticker } from "@/lib/stickers";
import { useMediaUrl } from "~/lib/media";
import { buzz, T } from "../kit";
import { Sheet } from "../Sheet";
import { C, color, F } from "../theme";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// ---------- Voice notes ----------

export function VoiceBubble({ value, mine }: { value: string; mine: boolean }) {
  const v = parseVoice(value);
  const url = useMediaUrl(v?.src);
  const player = useAudioPlayer(url ? { uri: url } : null, { updateInterval: 200 });
  const st = useAudioPlayerStatus(player);
  const total = st.duration || v?.secs || 0;
  const at = st.currentTime || 0;
  useEffect(() => {
    if (st.didJustFinish) {
      player.pause();
      void player.seekTo(0);
    }
  }, [st.didJustFinish, player]);
  const fg = mine ? C.onAccent : C.ink;
  const bars = 26;
  const done = total ? at / total : 0;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minWidth: 200 }}>
      <Pressable
        onPress={async () => {
          if (!url) return;
          buzz("light");
          if (st.playing) player.pause();
          else {
            await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
            player.play();
          }
        }}
        accessibilityLabel={st.playing ? "Pause voice note" : "Play voice note"}
        style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: mine ? "rgba(23,21,31,0.12)" : "rgba(255,255,255,0.1)" }}
      >
        {!url ? <ActivityIndicator color={fg} size="small" /> : st.playing ? <Pause size={17} color={fg} fill={fg} /> : <Play size={17} color={fg} fill={fg} />}
      </Pressable>
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 2, height: 26 }}>
        {Array.from({ length: bars }).map((_, i) => {
          // A made-up but steady waveform (same for the same note).
          const h = 6 + (((i * 37 + (v?.secs ?? 3) * 11) % 17) / 17) * 18;
          return <View key={i} style={{ flex: 1, height: h, borderRadius: 2, backgroundColor: fg, opacity: i / bars < done ? 1 : 0.35 }} />;
        })}
      </View>
      <T size={12} weight="semibold" color={fg} style={{ minWidth: 32 }}>
        {fmt(st.playing ? at : total)}
      </T>
    </View>
  );
}

/** Recording a voice note: the bar that replaces the text box while you talk. */
export function useVoiceRecorder(onDone: (uri: string, secs: number) => void) {
  const rec = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const st = useAudioRecorderState(rec, 200);
  const [on, setOn] = useState(false);
  const start = async () => {
    const p = await requestRecordingPermissionsAsync();
    if (!p.granted) {
      offInSettings("Microphone is off", "Turn on microphone access for 25 in Settings to send voice notes.");
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await rec.prepareToRecordAsync();
    rec.record();
    buzz("medium");
    setOn(true);
  };
  const stop = async (send: boolean) => {
    const secs = (st.durationMillis ?? 0) / 1000;
    await rec.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setOn(false);
    if (send && rec.uri && secs >= 0.8) {
      buzz("success");
      onDone(rec.uri, secs);
    } else if (send) buzz("heavy");
  };
  // A 5-minute cap, like the web app.
  useEffect(() => {
    if (on && st.durationMillis > 5 * 60_000) void stop(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, st.durationMillis]);
  return { on, secs: (st.durationMillis ?? 0) / 1000, start, stop };
}

export function RecordingBar({ secs, onCancel, onSend, sendLabel = "Send voice note" }: { secs: number; onCancel: () => void; onSend: () => void; sendLabel?: string }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.3, { duration: 650 }), -1, true);
  }, [pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View entering={FadeIn.duration(150)} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Pressable onPress={onCancel} accessibilityLabel="Cancel recording" style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: C.fill }}>
        <Trash2 size={20} color={C.pink} />
      </Pressable>
      <View style={{ flex: 1, minHeight: 44, borderRadius: 22, backgroundColor: C.fill, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 }}>
        <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.pink }, dot]} />
        <T weight="semibold">{fmt(secs)}</T>
        <T size={13} color={C.ink2}>
          Recording…
        </T>
      </View>
      <Pressable onPress={onSend} accessibilityLabel={sendLabel}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" }}>
          <Send size={19} color={C.onAccent} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function MicButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel="Record a voice note">
      <Animated.View entering={ZoomIn.duration(160)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>
        <Mic size={21} color={C.ink} />
      </Animated.View>
    </Pressable>
  );
}

// ---------- GIFs and stickers ----------

export function StickerArt({ sticker, size = 1 }: { sticker: Sticker; size?: number }) {
  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: color(sticker.bg),
        borderRadius: 16 * size,
        borderWidth: 2,
        borderColor: C.edge,
        paddingHorizontal: 12 * size,
        paddingVertical: 6 * size,
        transform: [{ rotate: `${sticker.tilt}deg` }],
      }}
    >
      <T weight="extrabold" size={18 * size} color={sticker.fg ? color(sticker.fg) : "#0B0A0F"}>
        {sticker.text}
      </T>
    </View>
  );
}

export function RichBubble({ value }: { value?: string | null }) {
  const r = parseRich(value);
  if (!r) return null;
  if (r.kind === "sticker")
    return (
      <View style={{ padding: 8 }}>
        <StickerArt sticker={r.sticker} size={1.3} />
      </View>
    );
  return <Image source={{ uri: r.url }} style={{ width: 220, height: 180, borderRadius: 18, backgroundColor: C.fill }} contentFit="cover" autoplay accessibilityLabel="GIF" />;
}

export function GifSheet({ onPick, onClose }: { onPick: (ref: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<"gif" | "sticker">("gif");
  const [q, setQ] = useState("");
  const [list, setList] = useState<Gif[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (tab !== "gif") return;
    setError(null);
    const t = setTimeout(
      () =>
        void searchGifs(q.trim()).then(
          (r) => setList(r),
          (e: Error) => setError(e.message),
        ),
      q ? 350 : 0,
    );
    return () => clearTimeout(t);
  }, [q, tab]);
  const pick = (ref: string) => {
    buzz("light");
    onPick(ref);
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      <View style={{ flexDirection: "row", backgroundColor: C.fill, borderRadius: 99, padding: 4 }}>
        {(["gif", "sticker"] as const).map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, minHeight: 38, borderRadius: 99, alignItems: "center", justifyContent: "center", backgroundColor: tab === k ? C.lime : "transparent" }}>
            <T weight="bold" size={14} color={tab === k ? C.onAccent : C.ink2}>
              {k === "gif" ? "GIFs" : "Stickers"}
            </T>
          </Pressable>
        ))}
      </View>
      {tab === "gif" ? (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: C.fill, borderRadius: 14, paddingHorizontal: 12 }}>
            <Search size={17} color={C.ink2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search GIPHY"
              placeholderTextColor={C.ink2}
              keyboardAppearance="dark"
              style={{ flex: 1, minHeight: 44, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
            />
          </View>
          {error ? (
            <T color={C.ink2}>{error}</T>
          ) : !list ? (
            <ActivityIndicator color={C.ink2} style={{ marginTop: 20 }} />
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {list.map((g) => (
                <Pressable key={g.id} onPress={() => pick(`gif:${g.url}`)} style={{ width: "48.5%" }} accessibilityLabel="Send this GIF">
                  <Image source={{ uri: g.url }} style={{ width: "100%", aspectRatio: g.w && g.h ? g.w / g.h : 1, borderRadius: 12, backgroundColor: C.fill }} autoplay />
                </Pressable>
              ))}
            </View>
          )}
          <T size={11} color={C.ink2} center>
            Powered by GIPHY
          </T>
        </>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, paddingVertical: 8, justifyContent: "center" }}>
          {STICKERS.map((s) => (
            <Pressable key={s.id} onPress={() => pick(`sticker:${s.id}`)} accessibilityLabel={s.text}>
              <StickerArt sticker={s} />
            </Pressable>
          ))}
        </View>
      )}
    </Sheet>
  );
}

// ---------- Videos ----------

export function VideoBubble({ src, shape }: { src: string; shape: object }) {
  const url = useMediaUrl(src);
  const [open, setOpen] = useState(false);
  const thumb = useVideoPlayer(url ?? null, (p) => {
    p.muted = true;
  });
  return (
    <>
      <Pressable onPress={() => url && setOpen(true)} accessibilityLabel="Play video">
        <View style={[{ width: 220, height: 280, backgroundColor: C.fill, overflow: "hidden", alignItems: "center", justifyContent: "center" }, shape]}>
          {url && <VideoView player={thumb} style={{ position: "absolute", inset: 0 }} contentFit="cover" nativeControls={false} />}
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}>
            <Play size={24} color="#fff" fill="#fff" />
          </View>
        </View>
      </Pressable>
      {open && url && <FullVideo url={url} onClose={() => setOpen(false)} />}
    </>
  );
}

function FullVideo({ url, onClose }: { url: string; onClose: () => void }) {
  const inset = useSafeAreaInsets();
  const p = useVideoPlayer(url, (pl) => {
    pl.play();
  });
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} supportedOrientations={["portrait", "landscape"]}>
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <VideoView player={p} style={{ flex: 1 }} contentFit="contain" nativeControls allowsPictureInPicture={false} />
        <Pressable onPress={onClose} accessibilityLabel="Close video" hitSlop={10} style={{ position: "absolute", top: inset.top + 10, right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }}>
          <X size={20} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

// ---------- Game invites and shared Scenes ----------

export function GameInvite({ gameId, text, mine }: { gameId: string; text?: string; mine: boolean }) {
  return (
    <View style={{ gap: 8, minWidth: 200 }}>
      {!!text && (
        <T size={15.5} color={mine ? C.onAccent : C.ink} style={{ lineHeight: 21 }}>
          {text}
        </T>
      )}
      <Pressable
        onPress={() => router.push({ pathname: "/room", params: { path: `/app/play/${gameId}` } })}
        accessibilityRole="button"
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          minHeight: 40,
          borderRadius: 12,
          backgroundColor: mine ? "rgba(23,21,31,0.12)" : "rgba(255,255,255,0.1)",
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Gamepad2 size={17} color={mine ? C.onAccent : C.lime} />
        <T weight="bold" color={mine ? C.onAccent : C.lime}>
          {mine ? "Open game" : "Join game"}
        </T>
      </Pressable>
    </View>
  );
}

export function SharedScene({ id, image, caption, mine }: { id: string; image?: string | null; caption?: string; mine: boolean }) {
  return (
    <Pressable onPress={() => router.push({ pathname: "/scene/[id]", params: { id } })} accessibilityLabel="Open this scene" style={{ width: 220, gap: 6 }}>
      {image ? (
        <Image source={{ uri: image }} style={{ width: "100%", aspectRatio: 1, borderRadius: 14, backgroundColor: C.fill }} contentFit="cover" />
      ) : (
        <View style={{ height: 80, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.08)" }} />
      )}
      {!!caption && (
        <T size={14} color={mine ? C.onAccent : C.ink} numberOfLines={3}>
          {caption}
        </T>
      )}
    </Pressable>
  );
}

// ---------- Reactions ----------

export function ReactionChips({ list, mine, onPress }: { list?: Record<string, string>; mine: boolean; onPress: () => void }) {
  const all = Object.values(list ?? {});
  if (!all.length) return null;
  const counts = new Map<string, number>();
  for (const e of all) counts.set(e, (counts.get(e) ?? 0) + 1);
  return (
    <Animated.View entering={ZoomIn.springify().damping(12)} style={{ flexDirection: "row", alignSelf: mine ? "flex-end" : "flex-start", marginTop: -6, marginHorizontal: 8 }}>
      <Pressable onPress={onPress} style={{ flexDirection: "row", alignItems: "center", gap: 2, backgroundColor: C.surface, borderRadius: 99, borderWidth: 1.5, borderColor: C.page, paddingHorizontal: 7, paddingVertical: 2 }}>
        {[...counts.entries()].map(([e, n]) => (
          <T key={e} size={13}>
            {e}
            {n > 1 ? <T size={11} weight="bold" color={C.ink2}>{` ${n}`}</T> : null}
          </T>
        ))}
      </Pressable>
    </Animated.View>
  );
}

/** Long-press: react with an emoji, or pick an action. */
export function MessageMenu({
  preview,
  mineEmoji,
  actions,
  onReact,
  onClose,
}: {
  preview: string;
  mineEmoji?: string;
  actions: { label: string; run: () => void; destructive?: boolean }[];
  onReact?: (emoji: string | null) => void;
  onClose: () => void;
}) {
  const inset = useSafeAreaInsets();
  const done = (f: () => void) => {
    onClose();
    setTimeout(f, 60);
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end", padding: 16, paddingBottom: inset.bottom + 16 }} accessibilityLabel="Close">
        <Animated.View entering={FadeInDown.springify().damping(17)} style={{ gap: 10 }}>
          {onReact && (
            <View style={{ flexDirection: "row", alignSelf: "center", gap: 4, backgroundColor: C.surface, borderRadius: 99, padding: 6, borderWidth: 1, borderColor: C.glassLine }}>
              {REACTIONS.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => done(() => onReact(mineEmoji === e ? null : e))}
                  accessibilityLabel={`React ${e}`}
                  style={{ width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: mineEmoji === e ? C.fill2 : "transparent" }}
                >
                  <T size={26}>{e}</T>
                </Pressable>
              ))}
            </View>
          )}
          <View style={{ backgroundColor: C.surface, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: C.glassLine }}>
            <T size={14} color={C.ink2} numberOfLines={3}>
              {preview}
            </T>
          </View>
          <View style={{ backgroundColor: C.surface, borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: C.glassLine }}>
            {actions.map((a, i) => (
              <Pressable
                key={a.label}
                onPress={() => done(a.run)}
                style={({ pressed }) => ({ paddingHorizontal: 18, paddingVertical: 15, backgroundColor: pressed ? C.fill : "transparent", borderTopWidth: i ? 1 : 0, borderTopColor: C.line })}
              >
                <T weight="semibold" color={a.destructive ? C.pink : C.ink}>
                  {a.label}
                </T>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

/** The "+" in the composer: photo or video, camera, GIFs and stickers. */
export function AttachSheet({ onClose, items }: { onClose: () => void; items: { label: string; icon: React.ReactNode; run: () => void }[] }) {
  return (
    <Sheet onClose={onClose}>
      <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
        {items.map((it) => (
          <Pressable
            key={it.label}
            onPress={() => {
              onClose();
              setTimeout(it.run, 250);
            }}
            accessibilityLabel={it.label}
            style={{ alignItems: "center", gap: 8, width: 90 }}
          >
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>{it.icon}</View>
            <T size={13} weight="semibold" center>
              {it.label}
            </T>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

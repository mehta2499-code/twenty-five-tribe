/** Post a scene: a thought, a photo or video, a voice note, a quick poll or a game call. Only your 25 see it. */
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { router } from "expo-router";
import { BarChart3, Camera, Gamepad2, ImagePlus, Mic, Minus, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TRIVIA_PACKS } from "@/lib/data";
import { CALL_GAMES } from "@/lib/gameCalls";
import { social, useSocial, type CallKind } from "@/lib/social";
import { track } from "@/lib/track";
import { thisWeekIds } from "@/lib/triviaWeeks";
import { voiceRef } from "@/lib/voice";
import { pickMedia } from "~/lib/photo";
import { RecordingBar, useVoiceRecorder, VoiceBubble } from "~/ui/chat/extras";
import { Avatar, buzz, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";

export default function NewScene() {
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const [poll, setPoll] = useState<string[] | null>(null);
  const [call, setCall] = useState<{ kind: CallKind; spots: number; pack?: string } | null>(null);
  const [voice, setVoice] = useState<{ uri: string; secs: number } | null>(null);
  const rec = useVoiceRecorder((uri, secs) => setVoice({ uri, secs }));
  const pickGame = (kind: CallKind) =>
    setCall({ kind, spots: CALL_GAMES[kind].max, pack: kind === "trivia" ? thisWeekIds()[0] : undefined });
  const callLine = (c: { kind: CallKind; pack?: string }) => {
    const topic = c.pack ? TRIVIA_PACKS.find((p) => p.id === c.pack)?.name : undefined;
    return topic ? `Trivia duel on ${topic}, anyone? 🧠` : CALL_GAMES[c.kind].line;
  };

  const options = poll?.map((o) => o.trim()).filter(Boolean) ?? [];
  const canPost = rec.on ? false : call ? true : poll ? !!text.trim() && options.length >= 2 : !!text.trim() || !!image || !!video || !!voice;
  const post = () => {
    if (!canPost) return;
    buzz("success");
    if (call) {
      track("game_call_posted", { game: call.kind, spots: call.spots });
      social.addPost("", text.trim() ? text : callLine(call), undefined, undefined, call);
    } else if (voice && !poll) social.addPost("", text, undefined, undefined, undefined, undefined, { source: voice.uri, secs: voice.secs });
    else if (video && !poll) social.addPost("", text, video);
    else social.addPost(poll ? "" : (image ?? ""), text, undefined, poll ? { options, multi: false } : undefined);
    router.back();
  };
  const addPhoto = async (from: "library" | "camera") => {
    const m = await pickMedia(from);
    if (!m) return;
    setPoll(null);
    setCall(null);
    setVoice(null);
    setImage(m.kind === "img" ? m.uri : null);
    setVideo(m.kind === "vid" ? m.uri : null);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.page }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={{ paddingTop: inset.top + 8, paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: C.glassLine }}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <T size={15.5} weight="semibold">
            Cancel
          </T>
        </Pressable>
        <Pressable
          onPress={post}
          disabled={!canPost}
          accessibilityLabel="Post"
          style={{ paddingHorizontal: 20, height: 38, borderRadius: 19, backgroundColor: C.lime, opacity: canPost ? 1 : 0.4, alignItems: "center", justifyContent: "center" }}
        >
          <T size={15} weight="bold" color={C.onAccent}>
            Post
          </T>
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Avatar src={s.me?.avatar} initials={s.me?.initials} size={42} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={call ? callLine(call) : poll ? "Ask your 25…" : image || video || voice ? "Say something about it…" : "What’s happening?"}
            placeholderTextColor="rgba(245,241,250,0.4)"
            keyboardAppearance="dark"
            selectionColor={C.lime}
            multiline
            autoFocus
            maxLength={500}
            style={{ flex: 1, minHeight: 80, color: C.ink, fontFamily: F.medium, fontSize: 18, paddingTop: 8, textAlignVertical: "top" }}
          />
        </View>

        {image && (
          <Animated.View entering={ZoomIn.springify().damping(16)} style={{ marginLeft: 54 }}>
            <Image source={{ uri: image }} style={{ width: "100%", aspectRatio: 4 / 5, borderRadius: 18 }} contentFit="cover" />
            <Pressable
              onPress={() => setImage(null)}
              accessibilityLabel="Remove photo"
              style={{ position: "absolute", top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}
            >
              <X size={18} color="#fff" />
            </Pressable>
          </Animated.View>
        )}

        {video && <PickedVideo uri={video} onRemove={() => setVideo(null)} />}

        {voice && !rec.on && (
          <Animated.View entering={ZoomIn.springify().damping(16)} style={{ marginLeft: 54, flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 12, paddingRight: 6, paddingVertical: 8, borderRadius: 18, backgroundColor: C.fill }}>
            <View style={{ flex: 1 }}>
              <VoiceBubble value={voiceRef(voice.uri, voice.secs)} mine={false} />
            </View>
            <Pressable onPress={() => setVoice(null)} accessibilityLabel="Remove voice note" hitSlop={8} style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" }}>
              <X size={18} color={C.ink2} />
            </Pressable>
          </Animated.View>
        )}

        {poll && (
          <Animated.View entering={FadeInDown} style={{ marginLeft: 54, gap: 8 }}>
            {poll.map((o, i) => (
              <Animated.View key={i} entering={FadeIn} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <TextInput
                  value={o}
                  onChangeText={(t) => setPoll(poll.map((x, j) => (j === i ? t : x)))}
                  placeholder={`Option ${i + 1}`}
                  placeholderTextColor="rgba(245,241,250,0.4)"
                  keyboardAppearance="dark"
                  maxLength={60}
                  style={{ flex: 1, height: 46, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
                />
                {poll.length > 2 && (
                  <Pressable onPress={() => setPoll(poll.filter((_, j) => j !== i))} hitSlop={8} accessibilityLabel="Remove option">
                    <X size={18} color={C.ink2} />
                  </Pressable>
                )}
              </Animated.View>
            ))}
            {poll.length < 4 && (
              <Pressable onPress={() => setPoll([...poll, ""])} style={{ flexDirection: "row", alignItems: "center", gap: 6, padding: 6 }}>
                <Plus size={16} color={C.lime} />
                <T size={14} weight="semibold" color={C.lime}>
                  Add option
                </T>
              </Pressable>
            )}
            <Pressable onPress={() => setPoll(null)} style={{ padding: 6 }}>
              <T size={14} color={C.ink2}>
                Remove poll
              </T>
            </Pressable>
          </Animated.View>
        )}

        {call && (
          <Animated.View entering={FadeInDown} style={{ marginLeft: 54, gap: 12 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {(Object.keys(CALL_GAMES) as CallKind[]).map((k) => (
                <Pressable
                  key={k}
                  onPress={() => {
                    buzz("select");
                    pickGame(k);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: call.kind === k }}
                  style={{ paddingHorizontal: 14, height: 38, borderRadius: 19, justifyContent: "center", backgroundColor: call.kind === k ? "rgba(193,239,98,0.16)" : C.fill, borderWidth: 2, borderColor: call.kind === k ? C.lime : "transparent" }}
                >
                  <T size={14} weight="semibold">
                    {CALL_GAMES[k].name}
                  </T>
                </Pressable>
              ))}
            </View>
            {call.kind === "trivia" && (
              <View style={{ gap: 6 }}>
                <T size={13} weight="semibold" color={C.ink2}>
                  Topic
                </T>
                {thisWeekIds()
                  .map((id) => TRIVIA_PACKS.find((p) => p.id === id))
                  .filter((p) => !!p)
                  .map((p) => (
                    <Pressable
                      key={p!.id}
                      onPress={() => setCall({ ...call, pack: p!.id })}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: call.pack === p!.id }}
                      style={{ padding: 12, borderRadius: 14, backgroundColor: call.pack === p!.id ? "rgba(193,239,98,0.16)" : C.fill, borderWidth: 2, borderColor: call.pack === p!.id ? C.lime : "transparent" }}
                    >
                      <T size={14.5} weight="semibold">
                        {p!.name}
                      </T>
                    </Pressable>
                  ))}
              </View>
            )}
            {CALL_GAMES[call.kind].max > 1 && (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <T size={14} color={C.ink2}>
                  Spots
                </T>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                  <Pressable disabled={call.spots <= 1} onPress={() => setCall({ ...call, spots: call.spots - 1 })} accessibilityLabel="Fewer spots" style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.fill, alignItems: "center", justifyContent: "center", opacity: call.spots <= 1 ? 0.4 : 1 }}>
                    <Minus size={15} color={C.ink} />
                  </Pressable>
                  <T size={16} weight="bold">
                    {call.spots}
                  </T>
                  <Pressable disabled={call.spots >= CALL_GAMES[call.kind].max} onPress={() => setCall({ ...call, spots: call.spots + 1 })} accessibilityLabel="More spots" style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.fill, alignItems: "center", justifyContent: "center", opacity: call.spots >= CALL_GAMES[call.kind].max ? 0.4 : 1 }}>
                    <Plus size={15} color={C.ink} />
                  </Pressable>
                </View>
              </View>
            )}
            <Pressable onPress={() => setCall(null)} style={{ padding: 6 }}>
              <T size={14} color={C.ink2}>
                Remove game call
              </T>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>

      {rec.on ? (
        <View style={{ flexDirection: "row", paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(inset.bottom, 12), borderTopWidth: 1, borderTopColor: C.glassLine }}>
          <RecordingBar secs={rec.secs} onCancel={() => void rec.stop(false)} onSend={() => void rec.stop(true)} sendLabel="Done recording" />
        </View>
      ) : (
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(inset.bottom, 12), borderTopWidth: 1, borderTopColor: C.glassLine }}>
        <Tool icon={<ImagePlus size={20} color={C.ink} />} label="Photo/video" onPress={() => void addPhoto("library")} />
        {Platform.OS !== "web" && <Tool icon={<Camera size={20} color={C.ink} />} label="Camera" onPress={() => void addPhoto("camera")} />}
        <Tool
          icon={<BarChart3 size={20} color={poll ? C.lime : C.ink} />}
          label="Poll"
          onPress={() => {
            setImage(null);
            setVideo(null);
            setCall(null);
            setVoice(null);
            setPoll(poll ? null : ["", ""]);
          }}
        />
        <Tool
          icon={<Gamepad2 size={20} color={call ? C.lime : C.ink} />}
          label="Game"
          onPress={() => {
            setImage(null);
            setVideo(null);
            setPoll(null);
            setVoice(null);
            if (call) setCall(null);
            else pickGame("ludo");
          }}
        />
        {Platform.OS !== "web" && (
          <Tool
            icon={<Mic size={20} color={voice ? C.lime : C.ink} />}
            label="Voice"
            onPress={() => {
              setImage(null);
              setVideo(null);
              setPoll(null);
              setCall(null);
              setVoice(null);
              void rec.start();
            }}
          />
        )}
      </View>
      )}
    </KeyboardAvoidingView>
  );
}

function Tool({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        buzz("select");
        onPress();
      }}
      accessibilityLabel={label}
      style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, height: 40, borderRadius: 20, backgroundColor: C.fill }}
    >
      {icon}
      <T size={14} weight="semibold">
        {label}
      </T>
    </Pressable>
  );
}

function PickedVideo({ uri, onRemove }: { uri: string; onRemove: () => void }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <Animated.View entering={ZoomIn.springify().damping(16)} style={{ marginLeft: 54 }}>
      <VideoView player={player} style={{ width: "100%", aspectRatio: 4 / 5, borderRadius: 18, overflow: "hidden" }} contentFit="cover" nativeControls={false} />
      <Pressable
        onPress={onRemove}
        accessibilityLabel="Remove video"
        style={{ position: "absolute", top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}
      >
        <X size={18} color="#fff" />
      </Pressable>
    </Animated.View>
  );
}

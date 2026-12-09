/** Post a scene: a thought, a photo, or a quick poll. Only your 25 see it. */
import { Image } from "expo-image";
import { router } from "expo-router";
import { BarChart3, Camera, ImagePlus, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { social, useSocial } from "@/lib/social";
import { pickPhoto } from "~/lib/photo";
import { Avatar, buzz, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";

export default function NewScene() {
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [poll, setPoll] = useState<string[] | null>(null);

  const options = poll?.map((o) => o.trim()).filter(Boolean) ?? [];
  const canPost = poll ? !!text.trim() && options.length >= 2 : !!text.trim() || !!image;
  const post = () => {
    if (!canPost) return;
    buzz("success");
    social.addPost(poll ? "" : (image ?? ""), text, undefined, poll ? { options, multi: false } : undefined);
    router.back();
  };
  const addPhoto = async (from: "library" | "camera") => {
    const uri = await pickPhoto(from, false);
    if (uri) {
      setPoll(null);
      setImage(uri);
    }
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
            placeholder={poll ? "Ask your 25…" : image ? "Say something about it…" : "What’s happening?"}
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
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(inset.bottom, 12), borderTopWidth: 1, borderTopColor: C.glassLine }}>
        <Tool icon={<ImagePlus size={20} color={C.ink} />} label="Photo" onPress={() => void addPhoto("library")} />
        {Platform.OS !== "web" && <Tool icon={<Camera size={20} color={C.ink} />} label="Camera" onPress={() => void addPhoto("camera")} />}
        <Tool
          icon={<BarChart3 size={20} color={poll ? C.lime : C.ink} />}
          label="Poll"
          onPress={() => {
            setImage(null);
            setPoll(poll ? null : ["", ""]);
          }}
        />
      </View>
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

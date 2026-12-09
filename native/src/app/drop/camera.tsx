/**
 * The Drop camera: full screen, flip and flash, a big shutter. Take it, add a
 * caption, drop it. (Photos only: no picking from your library, it's meant to be now.)
 */
import { CameraView, useCameraPermissions, type CameraType } from "expo-camera";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { RefreshCw, X, Zap, ZapOff } from "lucide-react-native";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, TextInput, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addSecondDrop, dropTime, postDrop } from "@/lib/drop";
import { reloadDrop } from "~/lib/dropStore";
import { Button, buzz, ErrorText, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";

export default function DropCamera() {
  const { slot } = useLocalSearchParams<{ slot?: string }>();
  const second = slot === "2";
  const inset = useSafeAreaInsets();
  const [perm, ask] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState(false);
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const white = useSharedValue(0);
  const whiteStyle = useAnimatedStyle(() => ({ opacity: white.value }));

  const close = () => (router.canGoBack() ? router.back() : router.replace("/drop"));

  if (!perm) return <View style={{ flex: 1, backgroundColor: "#000" }} />;
  if (!perm.granted)
    return (
      <View style={{ flex: 1, backgroundColor: C.page, alignItems: "center", justifyContent: "center", padding: 32, gap: 14 }}>
        <T size={48}>📸</T>
        <T size={20} weight="bold" center>
          25 needs your camera for the Drop
        </T>
        <T center color={C.ink2}>
          Only for taking your Drop. Nothing is saved without you posting it.
        </T>
        <Button
          title={perm.canAskAgain ? "Allow camera" : "Open Settings"}
          onPress={() => void (perm.canAskAgain ? ask() : Linking.openSettings())}
        />
        <Button title="Not now" kind="quiet" onPress={close} />
      </View>
    );

  const snap = async () => {
    if (!cam.current || !ready || busy) return;
    buzz("heavy");
    white.value = withSequence(withTiming(0.9, { duration: 60 }), withTiming(0, { duration: 320 }));
    try {
      const p = await cam.current.takePictureAsync({ quality: 0.85, skipProcessing: false });
      if (p?.uri) setShot(p.uri);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't take the photo.");
    }
  };
  const drop = async () => {
    if (!shot || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (second) await addSecondDrop(shot, caption);
      else await postDrop(shot, caption, await dropTime());
      buzz("success");
      await reloadDrop();
      close();
    } catch (e) {
      buzz("heavy");
      setError(e instanceof Error ? e.message : "Didn't post. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#000" }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={{ flex: 1, marginTop: inset.top + 52, marginHorizontal: 8, borderRadius: 28, overflow: "hidden", backgroundColor: "#111" }}>
        {shot ? (
          <Animated.View entering={ZoomIn.duration(220)} style={{ flex: 1 }}>
            <Image source={{ uri: shot }} style={{ flex: 1 }} contentFit="cover" />
          </Animated.View>
        ) : (
          <CameraView
            ref={cam}
            style={{ flex: 1 }}
            facing={facing}
            flash={flash ? "on" : "off"}
            mirror={facing === "front"}
            onCameraReady={() => setReady(true)}
          />
        )}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0, backgroundColor: "#fff" }, whiteStyle]} />
      </View>

      <View style={{ position: "absolute", top: inset.top + 6, left: 12, right: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable onPress={close} hitSlop={12} accessibilityLabel="Close" style={{ padding: 6 }}>
          <X size={28} color="#fff" />
        </Pressable>
        <T weight="extrabold" color="#fff">
          {second ? "Second Drop" : "Your Drop"}
        </T>
        {!shot ? (
          <Pressable onPress={() => (buzz("select"), setFlash((f) => !f))} hitSlop={12} accessibilityLabel={flash ? "Flash on" : "Flash off"} style={{ padding: 6 }}>
            {flash ? <Zap size={24} color={C.sun} fill={C.sun} /> : <ZapOff size={24} color="#fff" />}
          </Pressable>
        ) : (
          <View style={{ width: 36 }} />
        )}
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: Math.max(inset.bottom, 16) + 4 }}>
        {shot ? (
          <Animated.View entering={FadeIn} style={{ gap: 10 }}>
            <TextInput
              value={caption}
              onChangeText={(t) => setCaption(t.slice(0, 120))}
              placeholder="Caption (optional)"
              placeholderTextColor="rgba(255,255,255,0.45)"
              keyboardAppearance="dark"
              style={{ height: 48, borderRadius: 24, paddingHorizontal: 18, backgroundColor: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: F.medium, fontSize: 16 }}
            />
            <ErrorText>{error}</ErrorText>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button title="Retake" kind="secondary" style={{ flex: 1 }} onPress={() => (setShot(null), setReady(false))} />
              <Button title={busy ? "Dropping…" : "Drop it"} busy={busy} style={{ flex: 2 }} onPress={() => void drop()} />
            </View>
          </Animated.View>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 }}>
            <View style={{ width: 48 }} />
            <Pressable onPress={() => void snap()} accessibilityLabel="Take photo" disabled={!ready}>
              <View style={{ width: 84, height: 84, borderRadius: 42, borderWidth: 5, borderColor: "#fff", alignItems: "center", justifyContent: "center", opacity: ready ? 1 : 0.5 }}>
                <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: C.lime }} />
              </View>
            </Pressable>
            <Pressable
              onPress={() => {
                buzz("select");
                setReady(false);
                setFacing((f) => (f === "back" ? "front" : "back"));
              }}
              accessibilityLabel="Flip camera"
              style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.14)", alignItems: "center", justifyContent: "center" }}
            >
              <RefreshCw size={22} color="#fff" />
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

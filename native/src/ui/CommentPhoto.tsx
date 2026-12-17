/**
 * Photos in comments (Scenes and the Drop), the same as on the web: a photo
 * comment is stored as "photo:<path in your media folder>".
 */
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Modal, Pressable } from "react-native";
import { uploadMediaAt } from "@/lib/live";
import { pickPhoto } from "~/lib/photo";
import { useMediaUrl } from "~/lib/media";
import { C } from "~/ui/theme";

export const isPhotoRef = (v?: string | null) => !!v && v.startsWith("photo:");

export function CommentPhoto({ value, size = 200 }: { value: string; size?: number }) {
  const url = useMediaUrl(value.slice("photo:".length));
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => url && setOpen(true)} accessibilityLabel="Open photo" style={{ marginTop: 6 }}>
        <Image
          source={url ? { uri: url } : undefined}
          style={{ width: size, height: size * 1.2, borderRadius: 12, backgroundColor: C.fill }}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} accessibilityLabel="Close photo" style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.92)", justifyContent: "center", padding: 12 }}>
          {url && <Image source={{ uri: url }} style={{ width: "100%", height: "80%" }} contentFit="contain" />}
        </Pressable>
      </Modal>
    </>
  );
}

/** Pick a photo, upload it, and hand back the comment body. */
export function CommentPhotoButton({ onPicked, size = 44 }: { onPicked: (body: string) => void; size?: number }) {
  const [busy, setBusy] = useState(false);
  const pick = async () => {
    const uri = await pickPhoto("library", false);
    if (!uri) return;
    setBusy(true);
    try {
      onPicked(`photo:${await uploadMediaAt("", uri, "jpg")}`);
    } catch (e) {
      Alert.alert("Couldn't add that photo", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Pressable
      onPress={() => void pick()}
      disabled={busy}
      accessibilityLabel="Add a photo"
      hitSlop={6}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}
    >
      {busy ? <ActivityIndicator color={C.lime} /> : <ImagePlus size={20} color={C.lime} />}
    </Pressable>
  );
}

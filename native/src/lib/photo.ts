/** Pick a square photo from the library or camera. Returns a local file URI. */
import { offInSettings } from "~/lib/permission";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

export async function pickPhoto(from: "library" | "camera" = "library", square = true): Promise<string | null> {
  const opts: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: square,
    aspect: square ? [1, 1] : undefined,
    quality: 0.9,
  };
  if (from === "camera") {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) {
      offInSettings("Camera is off", "Turn on camera access for 25 in Settings to take a photo.");
      return null;
    }
  }
  const r =
    from === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  return r.canceled ? null : (r.assets[0]?.uri ?? null);
}

/** Ask where the photo comes from, then pick it. */
export function choosePhoto(onPicked: (uri: string) => void) {
  const run = (from: "library" | "camera") => void pickPhoto(from).then((u) => u && onPicked(u));
  Alert.alert("Profile photo", undefined, [
    { text: "Take a photo", onPress: () => run("camera") },
    { text: "Choose from library", onPress: () => run("library") },
    { text: "Cancel", style: "cancel" },
  ]);
}

export type Picked = { uri: string; kind: "img" | "vid"; ext: string };

/** A photo or video for a chat (videos up to 50 MB, as the web app allows). */
export async function pickMedia(from: "library" | "camera" = "library"): Promise<Picked | null> {
  const opts: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images", "videos"],
    quality: 0.9,
    videoMaxDuration: 120,
    videoQuality: ImagePicker.UIImagePickerControllerQualityType.High,
  };
  if (from === "camera") {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) {
      offInSettings("Camera is off", "Turn on camera access for 25 in Settings.");
      return null;
    }
  }
  const r = from === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const a = r.canceled ? null : r.assets[0];
  if (!a) return null;
  const kind = a.type === "video" ? "vid" : "img";
  if (kind === "vid" && (a.fileSize ?? 0) > 50 * 1024 * 1024) {
    Alert.alert("That video's too big", "Videos can be up to 50 MB. Trim it and try again.");
    return null;
  }
  const ext = kind === "img" ? "jpg" : (/\.(\w+)$/.exec(a.uri)?.[1]?.toLowerCase() ?? "mp4");
  return { uri: a.uri, kind, ext };
}

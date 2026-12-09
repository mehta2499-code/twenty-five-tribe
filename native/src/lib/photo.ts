/** Pick a square photo from the library or camera. Returns a local file URI. */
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
      Alert.alert("Camera is off", "Turn on camera access for 25 in Settings to take a photo.");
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

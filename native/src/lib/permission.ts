/**
 * The phone asks for camera / mic access once. After a "Don't allow" it won't
 * ask again, so point people to Settings with one tap.
 */
import { Alert, Linking } from "react-native";

export function offInSettings(title: string, message: string) {
  Alert.alert(title, message, [
    { text: "Not now", style: "cancel" },
    { text: "Open Settings", onPress: () => void Linking.openSettings() },
  ]);
}

/** After the email code: photo, name and username, then you're at your Table. */
import { Camera } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { account } from "@/lib/live";
import { choosePhoto, pickPhoto } from "~/lib/photo";
import { Field, FormPage } from "~/ui/form";
import { Avatar, Button, buzz, ErrorText, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Setup() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = () => {
    if (Platform.OS === "web") void pickPhoto("library").then((u) => u && setPhoto(u));
    else choosePhoto(setPhoto);
  };
  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await account.createProfile({ name, username, avatar: photo ?? undefined });
      buzz("success");
    } catch (e) {
      buzz("heavy");
      setError(e instanceof Error ? e.message : "Couldn't save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormPage>
      <Animated.View entering={FadeInDown.duration(420)} style={{ gap: 8, marginTop: 12 }}>
        <T weight="chalk" size={38}>
          Pull up a <T weight="chalk" size={38} color={C.lime}>chair.</T>
        </T>
        <T color={C.ink2}>Email verified. Now choose your name, username and photo.</T>
      </Animated.View>

      <Pressable onPress={pick} accessibilityLabel="Add a profile photo" style={{ alignSelf: "center", marginVertical: 12 }}>
        {photo ? (
          <Animated.View key={photo} entering={ZoomIn.springify().damping(14)}>
            <Avatar src={photo} size={128} />
          </Animated.View>
        ) : (
          <View
            style={{
              width: 128,
              height: 128,
              borderRadius: 64,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: C.lime,
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              backgroundColor: C.fill,
            }}
          >
            <Camera color={C.lime} size={30} />
            <T size={12} weight="bold" color={C.lime}>
              Add photo
            </T>
          </View>
        )}
      </Pressable>

      <Field label="Your name" placeholder="What friends call you" value={name} onChangeText={setName} maxLength={40} autoComplete="name" textContentType="name" />
      <Field
        label="Username"
        placeholder="lowercase, 3–20 characters"
        value={username}
        onChangeText={(t) => setUsername(t.toLowerCase().replace(/[^a-z0-9_.]/g, ""))}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
        textContentType="username"
        returnKeyType="go"
        onSubmitEditing={() => void save()}
      />
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? "Saving…" : "Pull up a chair"} busy={busy} onPress={() => void save()} />
      <Pressable onPress={() => void account.signOut()} style={{ alignSelf: "center", padding: 8 }} hitSlop={10}>
        <T size={14} weight="semibold" color={C.ink2}>
          Use a different email
        </T>
      </Pressable>
    </FormPage>
  );
}

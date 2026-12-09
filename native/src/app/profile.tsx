/** You: photo, name, username, your song, your link, settings. Edit your name or photo, or sign out. */
import { router } from "expo-router";
import { Camera, ChevronLeft, LogOut, Pencil } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInDown, LinearTransition } from "react-native-reanimated";
import { account } from "@/lib/live";
import { useSocial } from "@/lib/social";
import { choosePhoto, pickPhoto } from "~/lib/photo";
import { unregisterPush } from "~/lib/push";
import { Field, FormPage } from "~/ui/form";
import { ProfileMore } from "~/ui/ProfileMore";
import { Avatar, Button, buzz, Card, ErrorText, Press, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Profile() {
  const s = useSocial();
  const me = s.me;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(me?.name ?? "");
  const [busy, setBusy] = useState<"name" | "photo" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (what: "name" | "photo", fn: () => Promise<void>) => {
    setBusy(what);
    setError(null);
    try {
      await fn();
      buzz("success");
      return true;
    } catch (e) {
      buzz("heavy");
      setError(e instanceof Error ? e.message : "Couldn't save. Try again.");
      return false;
    } finally {
      setBusy(null);
    }
  };
  const saveName = async () => {
    if (await run("name", () => account.updateName(name))) setEditing(false);
  };
  const newPhoto = () => {
    const use = (uri: string) => void run("photo", () => account.updateAvatar(uri));
    if (Platform.OS === "web") void pickPhoto("library").then((u) => u && use(u));
    else choosePhoto(use);
  };
  const signOut = () => {
    const go = () => void unregisterPush().finally(() => void account.signOut());
    if (Platform.OS === "web") return go();
    Alert.alert("Sign out?", "You can sign back in any time.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: go },
    ]);
  };

  return (
    <FormPage>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
        hitSlop={12}
        accessibilityLabel="Back"
        style={{ flexDirection: "row", alignItems: "center", gap: 2, alignSelf: "flex-start", marginLeft: -6 }}
      >
        <ChevronLeft color={C.ink} size={26} />
        <T weight="semibold">Table</T>
      </Pressable>

      <Animated.View entering={FadeInDown.springify().damping(16)} style={{ alignItems: "center", gap: 10, marginTop: 8 }}>
        <Press onPress={newPhoto} accessibilityLabel="Change your photo" style={{ borderRadius: 99 }}>
          <Avatar src={me?.avatar} initials={me?.initials} size={120} />
          <View
            style={{
              position: "absolute",
              right: 2,
              bottom: 2,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: C.lime,
              borderWidth: 3,
              borderColor: C.page,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {busy === "photo" ? <ActivityIndicator color={C.onAccent} size="small" /> : <Camera size={17} color={C.onAccent} />}
          </View>
        </Press>
        <T size={26} weight="extrabold" center>
          {me?.name}
        </T>
        <T color={C.ink2}>@{me?.username}</T>
      </Animated.View>

      <Animated.View layout={LinearTransition.springify().damping(18)}>
        <Card style={{ gap: 12 }}>
          {editing ? (
            <Animated.View entering={FadeIn} style={{ gap: 12 }}>
              <Field
                label="Your name"
                value={name}
                onChangeText={setName}
                maxLength={40}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={() => void saveName()}
              />
              <T size={12} color={C.ink2}>
                This is what your 25 sees. Your username stays the same.
              </T>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Button
                  title="Cancel"
                  kind="secondary"
                  style={{ flex: 1 }}
                  onPress={() => {
                    setName(me?.name ?? "");
                    setError(null);
                    setEditing(false);
                  }}
                />
                <Button title={busy === "name" ? "Saving…" : "Save"} busy={busy === "name"} style={{ flex: 1 }} onPress={() => void saveName()} />
              </View>
            </Animated.View>
          ) : (
            <Press
              onPress={() => {
                setName(me?.name ?? "");
                setEditing(true);
              }}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Pencil size={18} color={C.lime} />
              <View style={{ flex: 1 }}>
                <T weight="bold">Edit your name</T>
                <T size={13} color={C.ink2}>
                  {me?.name}
                </T>
              </View>
            </Press>
          )}
          <ErrorText>{error}</ErrorText>
        </Card>
      </Animated.View>

      <ProfileMore />

      <View style={{ flex: 1 }} />
      <Button title="Sign out" kind="quiet" icon={<LogOut size={18} color={C.ink} />} onPress={signOut} />
    </FormPage>
  );
}

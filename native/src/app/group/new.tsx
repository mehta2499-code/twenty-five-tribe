/** A new group chat: a name, an emoji, and who's in (people you're mutual with). */
import { router } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createGroup } from "@/lib/groups";
import { mutualFriends } from "@/lib/social";
import { Avatar, Button, buzz, ErrorText, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";

const GROUP_EMOJIS = ["💬", "🏖️", "🎉", "🍕", "🎮", "📚", "💪", "🎬", "✈️", "🔥", "🫶", "🏏"];

export default function NewGroup() {
  const inset = useSafeAreaInsets();
  const [step, setStep] = useState<"name" | "pick">("name");
  const [emoji, setEmoji] = useState(GROUP_EMOJIS[0]);
  const [name, setName] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const friends = mutualFriends();

  const make = async () => {
    setBusy(true);
    setError(null);
    try {
      const id = await createGroup(name.trim(), emoji, ids);
      buzz("success");
      router.replace({ pathname: "/group/[id]", params: { id } });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.surface }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingTop: Platform.OS === "ios" ? 14 : inset.top + 10, paddingHorizontal: 16, paddingBottom: 8 }}>
        <T weight="extrabold" size={19} style={{ flex: 1 }}>
          {step === "name" ? "New group" : `${emoji} ${name.trim()}`}
        </T>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={10} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>
          <X size={18} color={C.ink} />
        </Pressable>
      </View>
      {step === "name" ? (
        <Animated.View entering={FadeIn} style={{ padding: 20, gap: 16, flex: 1 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {GROUP_EMOJIS.map((e) => (
              <Pressable
                key={e}
                onPress={() => {
                  buzz("select");
                  setEmoji(e);
                }}
                accessibilityLabel={e}
                accessibilityState={{ selected: emoji === e }}
                style={{ width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: emoji === e ? C.lime : C.fill, borderWidth: 1.5, borderColor: C.edge }}
              >
                <T size={26}>{e}</T>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={name}
            onChangeText={(v) => setName(v.slice(0, 40))}
            placeholder="Goa gang, Flatmates, Chaos club…"
            placeholderTextColor={C.ink2}
            autoFocus
            keyboardAppearance="dark"
            selectionColor={C.lime}
            returnKeyType="next"
            onSubmitEditing={() => name.trim() && setStep("pick")}
            style={{ minHeight: 52, borderRadius: 16, paddingHorizontal: 16, backgroundColor: C.fill, color: C.ink, fontFamily: F.semibold, fontSize: 17 }}
          />
          <View style={{ flex: 1 }} />
          <Button title="Pick who's in" disabled={!name.trim()} onPress={() => setStep("pick")} style={{ marginBottom: inset.bottom }} />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInRight.springify().damping(18)} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 6 }}>
            {friends.length === 0 && (
              <T color={C.ink2} center style={{ marginTop: 20 }}>
                Groups are for people you're in each other's 25 with. Seat a few people first.
              </T>
            )}
            {friends.map((p) => {
              const on = ids.includes(p.id);
              return (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    buzz("select");
                    setIds((l) => (on ? l.filter((x) => x !== p.id) : [...l, p.id]));
                  }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={p.name}
                  style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 16, backgroundColor: pressed ? C.fill : "transparent" })}
                >
                  <Avatar src={p.avatar || undefined} initials={p.initials} color={p.color} size={46} />
                  <T weight="semibold" style={{ flex: 1 }}>
                    {p.name}
                  </T>
                  <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: on ? C.lime : C.fill2, backgroundColor: on ? C.lime : "transparent", alignItems: "center", justifyContent: "center" }}>
                    {on && <Check size={16} color={C.onAccent} strokeWidth={3} />}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={{ padding: 16, paddingBottom: inset.bottom + 16, gap: 8 }}>
            <ErrorText>{error}</ErrorText>
            <Button title={busy ? "Making it…" : ids.length ? `Start the group · ${ids.length + 1}` : "Pick at least one"} disabled={!ids.length} busy={busy} onPress={() => void make()} />
            <Button title="Back" kind="quiet" onPress={() => setStep("name")} />
          </View>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

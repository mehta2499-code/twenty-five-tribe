/** A birthday card your 25 sign. Yours opens on your birthday. Phone version of app.card.$id.tsx. */
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Cake } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bdayLabel, cardOpen, daysUntil, loadCard, loadMyCardYears, signCard, useBirthdays, type CardNote } from "@/lib/birthdays";
import { friendById, meView, useSocial } from "@/lib/social";
import { Avatar, Button, buzz, Card, T } from "~/ui/kit";
import { Confetti, useToast } from "~/ui/page";
import { C, F } from "~/ui/theme";

const TONES = [C.lime, C.pink, C.sky, C.sun];
const BLURS = [
  "Happy birthday you absolute legend, have the best day ever",
  "Another year of you being iconic, love you loads",
  "Wishing you all the cake and none of the drama",
  "So lucky to have you in my 25, party tonight?",
];

export default function BirthdayCard() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const mine = id === "me" || id === s.me?.id;
  const target = mine ? (s.me?.id ?? "me") : id;
  const person = mine ? meView() : friendById(id);
  const b = useBirthdays().find((x) => x.id === (mine ? "me" : id));
  const [notes, setNotes] = useState<CardNote[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [party, setParty] = useState(0);
  const [toast, say] = useToast();
  const [year, setYear] = useState<number | null>(null);
  const [years, setYears] = useState<{ year: number; wishes: number }[]>([]);
  const scroll = useRef<ScrollViewInstance>(null);

  const reload = () => void loadCard(target, year ?? undefined).then(setNotes);
  useEffect(reload, [target, year]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mine) void loadMyCardYears().then(setYears);
  }, [mine]);
  useEffect(() => {
    if (mine && b && daysUntil(b) === 0) setParty(1);
  }, [mine, b]);

  const first = person?.name.split(" ")[0] ?? "them";
  const locked = mine && year === null && !!b && !cardOpen(b);
  const thisYear = new Date().getFullYear();
  const memories = years.filter((y) => y.year !== (year ?? thisYear));
  const signed = notes?.some((n) => n.author === "me");
  const dleft = b ? daysUntil(b) : 0;

  const sign = async () => {
    setBusy(true);
    try {
      await signCard(target, text.trim());
      setText("");
      setParty((n) => n + 1);
      buzz("success");
      reload();
    } catch (e) {
      say((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: inset.bottom + 40 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={{ backgroundColor: C.surface, paddingTop: inset.top + 8, paddingBottom: 28, paddingHorizontal: 20, alignItems: "center", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
            accessibilityLabel="Back"
            hitSlop={8}
            style={{ alignSelf: "flex-start", width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}
          >
            <ArrowLeft size={18} color={C.ink} />
          </Pressable>
          <Cake size={48} color={C.pink} />
          <View style={{ marginTop: 10, borderRadius: 999, borderWidth: 4, borderColor: C.pink }}>
            <Avatar src={person?.avatar || undefined} initials={person?.initials ?? "?"} size={84} />
          </View>
          <T weight="chalk" size={30} center style={{ marginTop: 12 }}>
            {mine ? "Your birthday card" : `Happy birthday, ${first}!`}
          </T>
          {b && (
            <T color={C.ink2}>
              {bdayLabel(b)} · {dleft === 0 ? "TODAY" : `in ${dleft} day${dleft > 1 ? "s" : ""}`}
            </T>
          )}
        </View>

        {!mine && notes && !signed && (
          <Card style={{ marginHorizontal: 20, marginTop: 20 }}>
            <T weight="bold">Sign {first}'s card</T>
            <T size={13} color={C.ink2} style={{ marginTop: 2 }}>
              Only {first} can read the wishes. Your 25 just see who wished.
            </T>
            <TextInput
              value={text}
              onChangeText={(v) => setText(v.slice(0, 280))}
              placeholder={`Something only you would say to ${first}…`}
              placeholderTextColor={C.ink2}
              multiline
              keyboardAppearance="dark"
              selectionColor={C.lime}
              style={{ marginTop: 10, minHeight: 90, borderRadius: 14, padding: 12, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15, textAlignVertical: "top" }}
            />
            <Button title={busy ? "Signing…" : "Sign the card"} kind="danger" busy={busy} disabled={!text.trim()} onPress={() => void sign()} style={{ marginTop: 12 }} />
          </Card>
        )}

        {locked ? (
          <View style={{ alignItems: "center", paddingHorizontal: 30, marginTop: 30 }}>
            <T size={80}>🎂</T>
            <T weight="extrabold" size={20} style={{ marginTop: 8 }}>
              No peeking 👀
            </T>
            <T color={C.ink2} center style={{ marginTop: 6, lineHeight: 21 }}>
              Your card opens on your birthday{b ? `, ${bdayLabel(b)}` : ""}. Your 25 might be signing it right now.
            </T>
          </View>
        ) : (
          <Animated.View entering={FadeInDown.springify().damping(16)} style={{ marginHorizontal: 16, marginTop: 20, borderRadius: 28, overflow: "hidden" }}>
            <LinearGradient colors={["#FFF8F1", "#FDEFE6"]} style={{ padding: 20, paddingVertical: 28 }}>
              <LinearGradient colors={["rgba(242,125,166,0.35)", "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0.5 }} style={{ position: "absolute", inset: 0 }} />
              <T weight="chalk" size={36} center color="#E0457B">
                Happy Birthday
              </T>
              <T weight="extrabold" size={22} center color="#2A2233" style={{ marginTop: 2 }}>
                {mine ? (s.me?.name.split(" ")[0] ?? "you") : first} 🎉
              </T>
              <T size={13} weight="bold" center color="#2A2233" style={{ marginTop: 4, opacity: 0.6 }}>
                {notes?.length
                  ? `${notes.length} wish${notes.length > 1 ? "es" : ""} from ${mine ? "your" : "their"} 25`
                  : mine
                    ? "No wishes yet. They're coming 💌"
                    : "No wishes yet. Be the first!"}
              </T>
              <View style={{ marginTop: 18, gap: 12 }}>
                {(notes ?? []).map((n, i) => {
                  const who = n.author === "me" ? meView() : friendById(n.author);
                  return (
                    <View
                      key={i}
                      style={{
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "flex-start",
                        backgroundColor: TONES[i % TONES.length],
                        borderRadius: 18,
                        padding: 12,
                        transform: [{ rotate: `${i % 2 ? 0.8 : -0.8}deg` }],
                      }}
                    >
                      <View style={{ borderRadius: 99, borderWidth: 2, borderColor: "rgba(255,255,255,0.8)" }}>
                        <Avatar src={who?.avatar || undefined} initials={who?.initials ?? "?"} size={36} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T size={12} weight="extrabold" color={C.onAccent} style={{ opacity: 0.75 }}>
                          {n.author === "me" ? "You" : (who?.name.split(" ")[0] ?? "Someone")}
                        </T>
                        {n.body != null ? (
                          <T weight="bold" color={C.onAccent} style={{ lineHeight: 20 }}>
                            {n.body}
                          </T>
                        ) : (
                          // Not yours to read: a blurred stand-in (the real words never reach this phone).
                          <View accessible accessibilityLabel={`Only ${first} can read this`} style={{ overflow: "hidden", borderRadius: 8 }}>
                            <T weight="bold" color={C.onAccent} style={{ lineHeight: 20, opacity: Platform.OS === "android" ? 0.15 : 1 }}>
                              {BLURS[i % BLURS.length]}
                            </T>
                            {Platform.OS === "ios" && <BlurView intensity={18} tint="light" style={{ position: "absolute", inset: 0 }} />}
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
              <T size={12} weight="bold" center color="#2A2233" style={{ marginTop: 18, opacity: 0.5 }}>
                with love, from {mine ? "your" : `${first}'s`} 25 💛{year !== null ? ` · ${year}` : ""}
              </T>
            </LinearGradient>
          </Animated.View>
        )}

        {mine && (memories.length > 0 || year !== null) && (
          <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
            <T weight="extrabold" size={19}>
              Birthday memories
            </T>
            <T size={13} color={C.ink2}>
              Every card your 25 signed for you.
            </T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
              {year !== null && (
                <Memory label="This year" year={thisYear} tone={C.pink} onPress={() => setYear(null)} />
              )}
              {memories.map((y) => (
                <Memory
                  key={y.year}
                  label={`🎂 ${y.wishes} wish${y.wishes === 1 ? "" : "es"}`}
                  year={y.year}
                  onPress={() => {
                    setYear(y.year);
                    scroll.current?.scrollTo({ y: 0, animated: true });
                  }}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <Confetti fire={party} />
      {toast}
    </View>
  );
}

function Memory({ label, year, tone, onPress }: { label: string; year: number; tone?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ width: "47%", flexGrow: 1, borderRadius: 18, padding: 14, backgroundColor: C.surface, borderWidth: 1.5, borderColor: tone ?? C.glassLine }}>
      <T size={13} weight="bold" color={tone ?? C.ink2}>
        {label}
      </T>
      <T weight="extrabold" size={18} style={{ marginTop: 4 }}>
        {year}
      </T>
    </Pressable>
  );
}

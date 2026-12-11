/**
 * Vibe check: the this-or-that answers your friends have to guess to get a seat
 * at your Table, plus your birthday. Phone version of routes/vibe.tsx.
 */
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, Pressable, View } from "react-native";
import Animated, { FadeInRight, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleReload } from "@/lib/live";
import { latestAdultBirthday } from "@/lib/privacy";
import { useSocial } from "@/lib/social";
import { MONTHS, VIBE_QUESTIONS, myVibe, saveVibe, type Choice } from "@/lib/vibes";
import { Button, buzz, ErrorText, Press, T } from "~/ui/kit";
import { Confetti, Sticker } from "~/ui/page";
import { C } from "~/ui/theme";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function Vibe() {
  const s = useSocial();
  const inset = useSafeAreaInsets();
  const n = VIBE_QUESTIONS.length;
  const [step, setStep] = useState(0); // 0..n-1 questions, n = birthday, n+1 = done
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [birthday, setBirthday] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [showPicker, setShowPicker] = useState(Platform.OS === "ios");

  useEffect(() => {
    if (!s.me) return;
    void myVibe(s.me.id).then((v) => {
      if (!v) return;
      setAnswers((now) => ({ ...v.answers, ...now }));
      setBirthday((now) => now || v.birthday);
    });
  }, [s.me?.id]);

  const choose = (c: Choice) => {
    const q = VIBE_QUESTIONS[step];
    setPicked(c);
    buzz("select");
    setAnswers((a) => ({ ...a, [q.id]: c }));
    setTimeout(() => {
      setPicked(null);
      setStep((x) => x + 1);
    }, 260);
  };

  const finish = async () => {
    if (!s.me) return;
    if (!birthday) return setError("Pick your birthday so your people can guess it.");
    setBusy(true);
    setError(null);
    try {
      await saveVibe(s.me.id, answers, birthday);
      scheduleReload(0);
      buzz("success");
      setStep(n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const progress = step >= n ? 1 : step / (n + 1);
  const back = step > 0 && step <= n ? () => setStep(step - 1) : step === 0 ? () => (router.canGoBack() ? router.back() : router.replace("/home")) : undefined;
  const bar = useAnimatedStyle(() => ({ width: withSpring(`${Math.round(progress * 100)}%`, { damping: 18 }) }));

  return (
    <View style={{ flex: 1, backgroundColor: C.page, paddingTop: inset.top + 10, paddingBottom: inset.bottom + 20, paddingHorizontal: 22 }}>
      {step <= n && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 }}>
          {back ? (
            <Pressable onPress={back} accessibilityLabel="Back" hitSlop={10} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>
              <ArrowLeft size={18} color={C.ink} />
            </Pressable>
          ) : (
            <View style={{ width: 38 }} />
          )}
          <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: C.fill, overflow: "hidden" }}>
            <Animated.View style={[{ height: 8, backgroundColor: C.lime, borderRadius: 4 }, bar]} />
          </View>
        </View>
      )}

      {step > n ? (
        <Animated.View entering={FadeInRight.springify().damping(16)} style={{ flex: 1, justifyContent: "center" }}>
          <Sticker>vibe locked in</Sticker>
          <T weight="chalk" size={40} style={{ marginTop: 14, lineHeight: 44 }}>
            Your people better <T weight="chalk" size={40} color={C.lime}>know you</T>.
          </T>
          <T color={C.ink2} size={16} style={{ marginTop: 10, lineHeight: 23 }}>
            To get a seat at your table, friends get your birthday plus 6 of these at random, and need 4 of 7 right. No guessing, no seat.
          </T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 20 }}>
            {VIBE_QUESTIONS.map((q) => {
              const c = answers[q.id];
              const o = c ? q[c] : null;
              return o ? (
                <View key={q.id} style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.fill, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
                  <T size={16}>{o.emoji}</T>
                  <T size={14} weight="semibold">
                    {o.label}
                  </T>
                </View>
              ) : null;
            })}
          </View>
          <Button title="Let's go" onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))} style={{ marginTop: 30 }} />
          <Confetti fire={1} />
        </Animated.View>
      ) : step === n ? (
        <Animated.View key="bday" entering={FadeInRight.springify().damping(17)} style={{ flex: 1 }}>
          <Sticker tone="sun">last one</Sticker>
          <T weight="chalk" size={40} style={{ marginTop: 14 }}>
            When's your birthday?
          </T>
          <T color={C.ink2} style={{ marginTop: 6 }}>
            Friends have to guess the month. We never show the year.
          </T>
          <View style={{ marginTop: 20, alignItems: Platform.OS === "ios" ? "stretch" : "flex-start" }}>
            {Platform.OS !== "ios" && (
              <Button title={birthday ? birthday.split("-").reverse().join(" / ") : "Pick your birthday"} kind="secondary" onPress={() => setShowPicker(true)} />
            )}
            {showPicker && (
              <DateTimePicker
                value={birthday ? new Date(`${birthday}T12:00:00`) : new Date(2000, 0, 1)}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                maximumDate={new Date(`${latestAdultBirthday()}T12:00:00`)}
                themeVariant="dark"
                onChange={(e, d) => {
                  if (Platform.OS !== "ios") setShowPicker(false);
                  if (e.type === "set" && d) setBirthday(iso(d));
                }}
              />
            )}
          </View>
          {!!birthday && (
            <T color={C.ink2} style={{ marginTop: 10 }}>
              They'll need to guess: <T weight="bold">{MONTHS[Number(birthday.slice(5, 7)) - 1]}</T>
            </T>
          )}
          <ErrorText>{error}</ErrorText>
          <View style={{ flex: 1 }} />
          <Button title={busy ? "Saving…" : "Lock in my vibe"} busy={busy} disabled={!birthday} onPress={() => void finish()} />
        </Animated.View>
      ) : (
        <Animated.View key={step} entering={FadeInRight.springify().damping(17)} style={{ flex: 1 }}>
          <Sticker>
            vibe check · {step + 1} of {n}
          </Sticker>
          <T weight="chalk" size={44} style={{ marginTop: 14, lineHeight: 48 }}>
            {VIBE_QUESTIONS[step].ask}
          </T>
          <View style={{ flexDirection: "row", gap: 14, marginTop: 30 }}>
            {(["a", "b"] as const).map((c) => {
              const o = VIBE_QUESTIONS[step][c];
              const on = picked === c || (!picked && answers[VIBE_QUESTIONS[step].id] === c);
              return (
                <Press
                  key={c}
                  onPress={() => choose(c)}
                  haptic={false}
                  accessibilityLabel={o.label}
                  accessibilityState={{ selected: on }}
                  style={{
                    flex: 1,
                    aspectRatio: 0.85,
                    borderRadius: 28,
                    backgroundColor: on ? C.lime : C.surface,
                    borderWidth: 2,
                    borderColor: C.edge,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    transform: [{ scale: on ? 1.03 : 1 }],
                  }}
                >
                  <T size={64}>{o.emoji}</T>
                  <T weight="extrabold" size={19} color={on ? C.onAccent : C.ink}>
                    {o.label}
                  </T>
                </Press>
              );
            })}
          </View>
          <T color={C.ink2} center style={{ marginTop: 26 }}>
            Go with your gut. You can change these later.
          </T>
        </Animated.View>
      )}
    </View>
  );
}

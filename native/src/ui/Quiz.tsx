/**
 * "How well do you know them?" The quiz that seats someone: guess their
 * this-or-that answers and their birthday month (src/lib/vibes.ts; checked on
 * the server). Phone version of src/components/KnowThemQuiz.tsx.
 */
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeInRight, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { badgeOf, refreshQuiz } from "@/lib/quiz";
import type { Person } from "@/lib/social";
import { MONTHS, PASS_MARK, questionById, startQuiz, submitQuiz, type QuizMiss } from "@/lib/vibes";
import { Avatar, Button, buzz, Press, T } from "./kit";
import { Confetti, Sticker } from "./page";
import { C } from "./theme";

type Phase =
  | { kind: "loading" }
  | { kind: "error"; message: string; retry?: { attempt: string; guesses: Record<string, string> } }
  | { kind: "asking"; attempt: string; questions: string[]; index: number; guesses: Record<string, string> }
  | { kind: "checking" }
  | { kind: "result"; score: number; total: number; passed: boolean; wrong?: QuizMiss[] };

export function KnowThemQuiz({
  person,
  onClose,
  onPassed,
  actionLabel = "Put them in my 25",
}: {
  person: Person;
  onClose: () => void;
  onPassed: () => void | Promise<void>;
  actionLabel?: string;
}) {
  const inset = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const busy = useRef(false);
  const shownAt = useRef(Date.now());
  const first = person.name.split(" ")[0];

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await startQuiz(person.id);
        if (!alive) return;
        if (r.passed) {
          await onPassed();
          onClose();
        } else setPhase({ kind: "asking", attempt: r.attempt, questions: r.questions, index: 0, guesses: {} });
      } catch (e) {
        if (alive) setPhase({ kind: "error", message: (e as Error)?.message || "Something went wrong. Try again." });
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.id]);

  const finish = async (attempt: string, guesses: Record<string, string>) => {
    if (busy.current) return;
    busy.current = true;
    setPhase({ kind: "checking" });
    try {
      const result = await submitQuiz(attempt, guesses);
      if (result.passed) {
        buzz("success");
        await onPassed();
      } else buzz("heavy");
      setPhase({ kind: "result", ...result });
      void refreshQuiz();
    } catch (e) {
      setPhase({ kind: "error", message: (e as Error)?.message || "Something went wrong. Try again.", retry: { attempt, guesses } });
    } finally {
      busy.current = false;
    }
  };

  const answer = (v: string) => {
    if (phase.kind !== "asking" || busy.current) return;
    // A double tap shouldn't also answer the next question.
    if (Date.now() - shownAt.current < 300) return;
    shownAt.current = Date.now();
    buzz("select");
    const qid = phase.questions[phase.index];
    const guesses = { ...phase.guesses, [qid]: v };
    if (phase.index + 1 < phase.questions.length) setPhase({ ...phase, guesses, index: phase.index + 1 });
    else void finish(phase.attempt, guesses);
  };

  const badge = phase.kind === "result" ? badgeOf(phase) : null;

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.page, paddingTop: inset.top + 10, paddingBottom: inset.bottom + 16, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Avatar src={person.avatar || undefined} initials={person.initials} color={person.color} size={44} />
          <View style={{ flex: 1 }}>
            <T size={13} color={C.ink2}>
              How well do you know
            </T>
            <T weight="extrabold" size={17} numberOfLines={1}>
              {person.name}?
            </T>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close"
            hitSlop={8}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}
          >
            <X size={18} color={C.ink} />
          </Pressable>
        </View>

        {phase.kind === "asking" && (
          <View style={{ flexDirection: "row", gap: 6, marginTop: 20 }}>
            {phase.questions.map((_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 10,
                  borderRadius: 5,
                  borderWidth: 1,
                  borderColor: C.line,
                  backgroundColor: i < phase.index ? C.lime : i === phase.index ? C.ink2 : C.fill,
                }}
              />
            ))}
          </View>
        )}

        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 20 }}>
          {phase.kind === "loading" || phase.kind === "checking" ? (
            <T weight="extrabold" size={20} center>
              {phase.kind === "loading" ? "Shuffling their answers…" : "Checking…"}
            </T>
          ) : phase.kind === "error" ? (
            <Animated.View entering={FadeIn} style={{ alignItems: "center", gap: 14 }}>
              <Sticker tone="pink">hold up</Sticker>
              <T weight="extrabold" size={19} center>
                {phase.message}
              </T>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {phase.retry && <Button title="Try again" onPress={() => void finish(phase.retry!.attempt, phase.retry!.guesses)} />}
                <Button title={phase.retry ? "Close" : "OK"} kind="secondary" onPress={onClose} />
              </View>
            </Animated.View>
          ) : phase.kind === "result" ? (
            <Animated.View entering={FadeInDown.springify().damping(15)} style={{ alignItems: "center" }}>
              <Sticker tone={badge === "ride" ? "sun" : badge === "real" ? "sky" : phase.passed ? "lime" : "pink"}>
                {badge === "ride" ? "Ride or Die" : badge === "real" ? "Real One" : phase.passed ? "certified bestie" : "not quite"}
              </Sticker>
              <Animated.View entering={ZoomIn.springify().damping(10).delay(120)}>
                <T weight="chalk" size={84} color={C.lime} style={{ marginTop: 12 }}>
                  {phase.score}/{phase.total}
                </T>
              </Animated.View>
              <T weight="extrabold" size={26} center style={{ marginTop: 4 }}>
                {badge === "ride"
                  ? `Perfect. You're ${first}'s Ride or Die.`
                  : badge === "real"
                    ? "One off. A Real One."
                    : phase.passed
                      ? `You know ${first}.`
                      : `Do you even know ${first}?`}
              </T>
              {badge && (
                <T size={13} color={C.ink2} center style={{ marginTop: 4 }}>
                  {first} gets told, and you get a badge on each other's profiles.
                </T>
              )}
              <T color={C.ink2} center style={{ marginTop: 10, lineHeight: 21 }}>
                {phase.passed
                  ? actionLabel === "Seat them back"
                    ? "Mutual. Chats and games unlocked."
                    : "They're in your 25 now. They'll get pinged 👀"
                  : `You need ${PASS_MARK} right. Try again in 30 minutes, or ask ${first} something IRL.`}
              </T>
              {phase.passed && !!phase.wrong?.length && <Misses wrong={phase.wrong} name={first} />}
              <Button title={phase.passed ? "Yay" : "OK"} kind={phase.passed ? "primary" : "secondary"} onPress={onClose} style={{ alignSelf: "stretch", marginTop: 26 }} />
            </Animated.View>
          ) : (
            <Question key={phase.index} qid={phase.questions[phase.index]} name={first} onAnswer={answer} />
          )}
        </ScrollView>
      </View>
      {phase.kind === "result" && phase.passed && <Confetti fire={badge === "ride" ? 3 : 1} />}
    </Modal>
  );
}

function Question({ qid, name, onAnswer }: { qid: string; name: string; onAnswer: (v: string) => void }) {
  if (qid === "bday_month")
    return (
      <Animated.View entering={FadeInRight.springify().damping(17)}>
        <Sticker tone="sun">birthday round</Sticker>
        <T weight="chalk" size={34} style={{ marginTop: 14 }}>
          Which month is {name}'s birthday?
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
          {MONTHS.map((m, i) => (
            <Press
              key={m}
              onPress={() => onAnswer(String(i + 1))}
              haptic={false}
              accessibilityLabel={m}
              style={{ width: "31%", minHeight: 50, borderRadius: 16, backgroundColor: C.fill, borderWidth: 1.5, borderColor: C.glassLine, alignItems: "center", justifyContent: "center" }}
            >
              <T weight="bold">{m.slice(0, 3)}</T>
            </Press>
          ))}
        </View>
      </Animated.View>
    );
  const q = questionById(qid);
  if (!q) return null;
  return (
    <Animated.View entering={FadeInRight.springify().damping(17)}>
      <Sticker>what would {name} pick?</Sticker>
      <T weight="chalk" size={40} style={{ marginTop: 14 }}>
        {q.ask}
      </T>
      <View style={{ flexDirection: "row", gap: 14, marginTop: 26 }}>
        {(["a", "b"] as const).map((c) => (
          <Press
            key={c}
            onPress={() => onAnswer(c)}
            haptic={false}
            accessibilityLabel={q[c].label}
            style={{ flex: 1, aspectRatio: 0.9, borderRadius: 26, backgroundColor: C.surface, borderWidth: 2, borderColor: C.edge, alignItems: "center", justifyContent: "center", gap: 10 }}
          >
            <T size={58}>{q[c].emoji}</T>
            <T weight="extrabold" size={18} center>
              {q[c].label}
            </T>
          </Press>
        ))}
      </View>
    </Animated.View>
  );
}

/** Passed: what you got wrong, and what they actually picked. */
export function Misses({ wrong, name }: { wrong: QuizMiss[]; name: string }) {
  const label = (q: string, v: string | null) => {
    if (!v) return "No answer";
    if (q === "bday_month") return MONTHS[Number(v) - 1] ?? "No answer";
    const opt = questionById(q)?.[v as "a" | "b"];
    return opt ? `${opt.emoji} ${opt.label}` : "No answer";
  };
  return (
    <View style={{ alignSelf: "stretch", marginTop: 24, gap: 8 }}>
      <T size={12} weight="bold" color={C.ink2} style={{ textTransform: "uppercase", letterSpacing: 0.6 }}>
        What you got wrong
      </T>
      {wrong.map((w) => (
        <View key={w.q} style={{ backgroundColor: C.fill, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line }}>
          <T weight="bold">{w.q === "bday_month" ? `${name}'s birthday month` : questionById(w.q)?.ask}</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
            <T size={14} color={C.ink2} style={{ textDecorationLine: "line-through" }}>
              You: {label(w.q, w.guess)}
            </T>
            <T size={14} weight="bold" color={C.lime}>
              → {name}: {label(w.q, w.answer)}
            </T>
          </View>
        </View>
      ))}
    </View>
  );
}

/**
 * Your 25: find people, prove you know them (the quiz) to seat them, seat back
 * the ones who seated you, and remove seats. Phone version of app.people.tsx.
 */
import { router } from "expo-router";
import { Check, Eye, Handshake, MessageCircle, Search, UserPlus, X } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Alert, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { account, type Suggestion } from "@/lib/live";
import { badgeOf, useQuizBadges } from "@/lib/quiz";
import { useSocial, type Person } from "@/lib/social";
import { Avatar, Button, buzz, Card, Press, T } from "~/ui/kit";
import { Confetti, Page, RoundButton, SectionTitle, Sticker, useToast } from "~/ui/page";
import { KnowThemQuiz } from "~/ui/Quiz";
import { QuizBadge } from "~/ui/QuizBadge";
import { C, F } from "~/ui/theme";

const SEATS = 25;
const SUB = "Seat anyone you know. They see your posts. Mutual seats unlock chats and games.";

export default function People() {
  const s = useSocial();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [toast, say] = useToast();
  const [quiz, setQuiz] = useState<{ person: Person; mode: "request" | "accept" } | null>(null);

  const taken = s.people.length;
  const mutual = s.people.filter((p) => p.mutual).length;
  const incoming = s.requests.filter((r) => r.direction === "incoming");
  const inMine = new Set(s.people.map((p) => p.id));
  const seatedMe = new Set(incoming.map((r) => r.person.id));
  const full = taken >= SEATS;
  const vibeDone = !!s.me?.vibeDone;

  const act = async (key: string, fn: () => Promise<void>, done?: string, celebrate = false) => {
    setBusy(key);
    try {
      await fn();
      if (done) say(done);
      if (celebrate) {
        setBurst((b) => b + 1);
        buzz("success");
      }
    } catch (e) {
      say((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const seat = (p: Person) =>
    s.requests.find((r) => r.person.id === p.id)?.iPassed
      ? act(p.id, () => account.request(p.id), `${p.name} is in your 25. Chats unlocked.`, true)
      : setQuiz({ person: p, mode: seatedMe.has(p.id) ? "accept" : "request" });

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      account
        .search(q)
        .then(setResults)
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const confirmRemove = (p: Person) =>
    Alert.alert(
      `Take ${p.name.split(" ")[0]} out of your 25?`,
      `They stop seeing your posts${p.mutual ? ", and your chats lock" : ""}.`,
      [
        { text: "Keep", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: () => void act(p.id, () => account.remove(p.id), `${p.name}'s seat is open again.`) },
      ],
    );
  const confirmLeave = (p: Person) =>
    Alert.alert(
      `Remove yourself from ${p.name.split(" ")[0]}'s 25?`,
      "They'll be told, and can't add you again unless you add them.",
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Remove me",
          style: "destructive",
          onPress: () => void act(p.id, () => account.leaveTheir25(p.id), `You're out of ${p.name.split(" ")[0]}'s 25.`),
        },
      ],
    );

  return (
    <View style={{ flex: 1 }}>
      <Page title="Your 25" sub={SUB}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.fill, borderRadius: 16, paddingHorizontal: 14, minHeight: 50 }}>
            <Search size={18} color={C.ink2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Find someone by name or @username"
              placeholderTextColor={C.ink2}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardAppearance="dark"
              selectionColor={C.lime}
              accessibilityLabel="Find people"
              style={{ flex: 1, color: C.ink, fontFamily: F.medium, fontSize: 15, paddingVertical: 12 }}
            />
            {searching && <ActivityIndicator color={C.ink2} />}
          </View>
          {q.trim().length >= 2 && (
            <Card style={{ paddingVertical: 4 }}>
              {!searching && results.length === 0 && (
                <T size={14} color={C.ink2} style={{ paddingVertical: 12 }}>
                  Nobody by that name yet. Ask them to sign up, then search again.
                </T>
              )}
              {results.map((p) => (
                <Row key={p.id} p={p}>
                  {inMine.has(p.id) ? (
                    <T size={13} color={C.ink2}>
                      In your 25
                    </T>
                  ) : (
                    <Small
                      title={seatedMe.has(p.id) ? "Seat back" : "Prove it"}
                      icon={<UserPlus size={15} color={C.onAccent} />}
                      disabled={full || !vibeDone || busy === p.id}
                      onPress={() => seat(p)}
                    />
                  )}
                </Row>
              ))}
            </Card>
          )}

          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <T weight="semibold">
                {taken} of {SEATS} seats taken
              </T>
              <T size={13} color={C.ink2}>
                {full ? "Table's full" : `${SEATS - taken} open`}
              </T>
            </View>
            <View
              style={{ flexDirection: "row", gap: 3, marginTop: 10 }}
              accessible
              accessibilityLabel={`${mutual} mutual, ${taken - mutual} one-way, ${SEATS - taken} open`}
            >
              {Array.from({ length: SEATS }).map((_, i) => (
                <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < mutual ? C.lime : i < taken ? C.sun : C.fill2 }} />
              ))}
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 8 }}>
              <Legend icon={<Handshake size={14} color={C.lime} />} text={`${mutual} mutual`} />
              <Legend icon={<Eye size={14} color={C.sun} />} text={`${taken - mutual} one-way`} />
            </View>
            {full && (
              <T size={13} color={C.ink2} style={{ marginTop: 4 }}>
                Full. Remove someone to seat someone new.
              </T>
            )}
          </Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Sticker tone="pink">
              <Eye size={13} color={C.onAccent} />
              <T size={12} weight="black" color={C.onAccent}>
                you're in {s.seatedByCount} {s.seatedByCount === 1 ? "person's" : "people's"} 25
              </T>
            </Sticker>
            <T size={12} color={C.ink2}>
              only you see this
            </T>
          </View>
        </View>

        {s.me && !vibeDone && (
          <Card style={{ marginHorizontal: 20, marginTop: 16, borderColor: C.lime }}>
            <T weight="extrabold">Do your vibe check first</T>
            <T size={14} color={C.ink2} style={{ marginTop: 4 }}>
              Friends need something to guess before they can join your table.
            </T>
            <Button title="Start vibe check" onPress={() => router.push("/vibe")} style={{ marginTop: 12 }} />
          </Card>
        )}

        {vibeDone && !full && <Suggestions onPick={seat} />}

        {incoming.length > 0 && (
          <>
            <SectionTitle sub="You can see their posts. Seat them back to unlock chats and games. Don't know them? Tap ✕ to remove yourself.">
              They put you in their 25 · {incoming.length}
            </SectionTitle>
            <View style={{ paddingHorizontal: 20 }}>
              {incoming.map((r) => (
                <Row key={r.id} p={r.person} note={r.knew ? `Knew ${r.knew.score}/${r.knew.total} about you` : undefined}>
                  <Small
                    title={r.iPassed ? "Seat back" : "Prove it"}
                    icon={<Check size={15} color={C.onAccent} />}
                    disabled={busy === r.person.id || full || !vibeDone}
                    onPress={() => seat(r.person)}
                  />
                  <RoundButton label={`Remove yourself from ${r.person.name}'s 25`} onPress={() => confirmLeave(r.person)}>
                    <X size={18} color={C.ink2} />
                  </RoundButton>
                </Row>
              ))}
            </View>
          </>
        )}

        <SectionTitle>In your 25 · {s.people.length}</SectionTitle>
        <View style={{ paddingHorizontal: 20 }}>
          {s.people.length === 0 ? (
            <T color={C.ink2} center style={{ paddingVertical: 20, lineHeight: 21 }}>
              An empty table. Search for your first person above, or share your username: @{s.me?.username}
            </T>
          ) : (
            s.people.map((p) => (
              <Row key={p.id} p={p} note={p.mutual ? "Mutual" : "Hasn't seated you back"}>
                {p.mutual && (
                  <RoundButton label={`Message ${p.name}`} onPress={() => router.push({ pathname: "/chat/[id]", params: { id: p.id } })}>
                    <MessageCircle size={18} color={C.lime} />
                  </RoundButton>
                )}
                <Press onPress={() => confirmRemove(p)} accessibilityLabel={`Remove ${p.name}`} style={{ paddingHorizontal: 6, paddingVertical: 8 }}>
                  <T size={14} weight="semibold" color={C.ink2}>
                    Remove
                  </T>
                </Press>
              </Row>
            ))
          )}
        </View>
      </Page>
      {quiz && (
        <KnowThemQuiz
          person={quiz.person}
          actionLabel={quiz.mode === "accept" ? "Seat them back" : "Put them in my 25"}
          onClose={() => setQuiz(null)}
          onPassed={async () => {
            await account.request(quiz.person.id);
            setBurst((b) => b + 1);
          }}
        />
      )}
      <Confetti fire={burst} />
      {toast}
    </View>
  );
}

function Legend({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      {icon}
      <T size={13} color={C.ink2}>
        {text}
      </T>
    </View>
  );
}

function Small({ title, icon, onPress, disabled }: { title: string; icon?: ReactNode; onPress: () => void; disabled?: boolean }) {
  return (
    <Press
      onPress={disabled ? undefined : onPress}
      haptic={disabled ? false : "light"}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled }}
      style={{
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 999,
        backgroundColor: C.lime,
        borderWidth: 1.5,
        borderColor: C.edge,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {icon}
      <T size={14} weight="bold" color={C.onAccent}>
        {title}
      </T>
    </Press>
  );
}

function Row({ p, children, note }: { p: Person; children?: ReactNode; note?: string }) {
  const quiz = useQuizBadges();
  const badge = badgeOf(quiz.knowsMe[p.id]);
  return (
    <Animated.View layout={LinearTransition} entering={FadeIn} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 }}>
      <Press
        onPress={() => router.push({ pathname: "/seat/[id]", params: { id: p.id } })}
        accessibilityLabel={`Open ${p.name}`}
        style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}
      >
        <Avatar src={p.avatar || undefined} initials={p.initials} color={p.color} size={46} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T weight="semibold" numberOfLines={1}>
            {p.name}
          </T>
          {!!p.username && (
            <T size={13} color={C.ink2} numberOfLines={1}>
              @{p.username}
            </T>
          )}
          {!!note && (
            <View style={{ alignSelf: "flex-start", marginTop: 3, paddingHorizontal: 8, borderRadius: 99, backgroundColor: "rgba(193,239,98,0.12)" }}>
              <T size={12} weight="extrabold" color={C.lime}>
                {note}
              </T>
            </View>
          )}
          {badge && <QuizBadge badge={badge} />}
        </View>
      </Press>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{children}</View>
    </Animated.View>
  );
}

function reason(p: Suggestion) {
  if (p.reason === "seated_you") return "Seated you";
  if (p.reason === "mutuals" && p.via.length) {
    const more = p.mutuals - 1;
    return `Seated by ${p.via[0].name}${more > 0 ? ` + ${more} more` : ""}`;
  }
  if (p.reason === "quiz") return "Took your quiz";
  if (p.reason === "friends") return "Friend of a friend";
  return "New on 25";
}

const HIDDEN = "tf.sugg.hidden";
function Suggestions({ onPick }: { onPick: (p: Person) => void }) {
  const s = useSocial();
  const [list, setList] = useState<Suggestion[] | null>(null);
  const [hidden, setHidden] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(HIDDEN) ?? "[]") as string[];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    void account.suggestions(true).then(setList, () => setList([]));
  }, [s.me?.id, s.people.length]);
  const hide = (id: string) => {
    const next = [...hidden, id];
    setHidden(next);
    try {
      localStorage.setItem(HIDDEN, JSON.stringify(next.slice(-200)));
    } catch {
      // ignore
    }
  };
  const shown = (list ?? []).filter((p) => !hidden.includes(p.id)).slice(0, 20);
  if (!shown.length) return null;
  return (
    <>
      <SectionTitle>People you may know</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
        {shown.map((p) => (
          <View key={p.id} style={{ width: 150, backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.glassLine, padding: 12, alignItems: "center", gap: 4 }}>
            <Press onPress={() => hide(p.id)} accessibilityLabel={`Hide ${p.name}`} style={{ position: "absolute", right: 4, top: 4, padding: 6, zIndex: 2 }}>
              <X size={14} color={C.ink2} />
            </Press>
            <Avatar src={p.avatar || undefined} initials={p.initials} color={p.color} size={64} />
            <T weight="bold" numberOfLines={1}>
              {p.name.split(" ")[0]}
            </T>
            {!!p.username && (
              <T size={12} color={C.ink2} numberOfLines={1}>
                @{p.username}
              </T>
            )}
            <T size={11.5} color={C.ink2} numberOfLines={2} center style={{ minHeight: 30 }}>
              {reason(p)}
            </T>
            <Small title={p.reason === "seated_you" ? "Seat back" : "Prove it"} onPress={() => onPick(p)} />
          </View>
        ))}
      </ScrollView>
    </>
  );
}

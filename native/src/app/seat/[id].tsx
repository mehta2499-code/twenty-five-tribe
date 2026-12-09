/** Someone at your Table: who they are, what you've played, and what you can do together. Phone version of app.seat.$id.tsx. */
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Cake, ChevronDown, Eye, Handshake, Headphones, MoreHorizontal, Trophy } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ARCADE_META } from "@/lib/arcadeMeta";
import { bdayLabel, daysUntil, useBirthdays } from "@/lib/birthdays";
import { dayRanking, gameFor, thisWeek, today, useDaily, weekStandings } from "@/lib/daily";
import { loadStreaks } from "@/lib/drop";
import { cleanTitle, hoursLeft, isListening, mainArtist } from "@/lib/music";
import { badgeOf, knowsBest, useQuizBadges } from "@/lib/quiz";
import { loadRivalry, type Rivalry } from "@/lib/rivalry";
import { useSeasonWins } from "@/lib/seasons";
import { friendById, isMutual, meView, useSocial, type NowPlaying } from "@/lib/social";
import { myQuizMisses, type QuizMiss } from "@/lib/vibes";
import { Avatar, Button, Card, T } from "~/ui/kit";
import { QuizBadge } from "~/ui/QuizBadge";
import { useToast } from "~/ui/page";
import { PersonMenu } from "~/ui/PersonMenu";
import { Misses } from "~/ui/Quiz";
import { C } from "~/ui/theme";

export default function Seat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const f = friendById(id);
  const daily = useDaily();
  const bday = useBirthdays().find((b) => b.id === id);
  const quiz = useQuizBadges();
  const [menu, setMenu] = useState(false);
  const [toast, say] = useToast();

  if (!f)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: C.page }}>
        <T weight="semibold">That seat is empty.</T>
        <Button title="Your 25" kind="secondary" onPress={() => router.replace("/people")} />
      </View>
    );

  const first = f.name.split(" ")[0];
  const inMine = s.people.some((p) => p.id === id);
  const mutual = isMutual(f) && inMine;
  const posts = s.posts.filter((p) => p.by === id).length + s.reels.filter((r) => r.by === id).length;
  const week = weekStandings(daily, thisWeek());
  const pts = (who: string) => week.find((r) => r.id === who);
  const todayRows = dayRanking(daily, today());
  const avg = (who: string) => todayRows.find((r) => r.id === who)?.best;
  const weekRows = [
    { label: "Daily games · this week's points", you: pts("me")?.points, them: pts(id)?.points },
    { label: "Days won", you: pts("me")?.wins, them: pts(id)?.wins },
    { label: `Today · ${ARCADE_META[gameFor(today())]?.name ?? "daily game"}`, you: avg("me"), them: avg(id) },
  ];
  const dleft = bday ? daysUntil(bday) : 99;

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: inset.bottom + 40 }}>
        <View style={{ backgroundColor: C.surface, paddingTop: inset.top + 8, paddingBottom: 34, paddingHorizontal: 20, alignItems: "center", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignSelf: "stretch" }}>
            <Circle label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}>
              <ArrowLeft size={18} color={C.ink} />
            </Circle>
            <Circle label={`More options for ${f.name}`} onPress={() => setMenu(true)}>
              <MoreHorizontal size={18} color={C.ink} />
            </Circle>
          </View>
          <Animated.View entering={FadeInDown.springify().damping(15)} style={{ alignItems: "center" }}>
            <View style={{ borderRadius: 999, borderWidth: 4, borderColor: "rgba(255,255,255,0.7)" }}>
              <Avatar src={f.avatar || undefined} initials={f.initials} color={f.color} size={104} />
            </View>
            <T weight="chalk" size={34} center style={{ marginTop: 12 }}>
              {f.name}
            </T>
            {!!f.username && <T color={C.ink2}>@{f.username}</T>}
          </Animated.View>
          {bday && (
            <Pressable onPress={() => router.push({ pathname: "/card/[id]", params: { id } })} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
              <Cake size={14} color={C.pink} />
              <T size={14} color={C.ink2}>
                {bdayLabel(bday)}
                {dleft === 0 ? " · today! Sign the card" : dleft <= 7 ? ` · in ${dleft}d` : ""}
              </T>
            </Pressable>
          )}
          {bday && dleft <= 7 && (
            <Button
              title={`Wish ${first} ${dleft === 0 ? "· it's today!" : `· in ${dleft} day${dleft === 1 ? "" : "s"}`}`}
              kind="danger"
              icon={<Cake size={15} color={C.onAccent} />}
              onPress={() => router.push({ pathname: "/card/[id]", params: { id } })}
              style={{ marginTop: 10, minHeight: 40 }}
            />
          )}
          {isListening(f) && f.np && <Listening np={f.np} who={first} />}
          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              backgroundColor: mutual ? C.lime : inMine ? C.sun : C.pink,
              borderRadius: 99,
              borderWidth: 1.5,
              borderColor: C.edge,
              paddingHorizontal: 10,
              paddingVertical: 3,
              transform: [{ rotate: "-3deg" }],
            }}
          >
            {mutual ? <Handshake size={13} color={C.onAccent} /> : <Eye size={13} color={C.onAccent} />}
            <T size={12} weight="black" color={C.onAccent}>
              {mutual ? "in each other's 25" : inMine ? "in your 25 · not seated you back" : "has you in their 25"}
            </T>
          </View>
          <SeasonWins userId={id} />
          {(badgeOf(quiz.knowsMe[id]) || badgeOf(quiz.iKnow[id])) && (
            <View style={{ marginTop: 10, gap: 4 }}>
              {badgeOf(quiz.knowsMe[id]) && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <QuizBadge badge={badgeOf(quiz.knowsMe[id])} />
                  <T size={13} color={C.ink2}>
                    knows you {quiz.knowsMe[id].score}/{quiz.knowsMe[id].total}
                  </T>
                </View>
              )}
              {badgeOf(quiz.iKnow[id]) && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <QuizBadge badge={badgeOf(quiz.iKnow[id])} />
                  <T size={13} color={C.ink2}>
                    you know them {quiz.iKnow[id].score}/{quiz.iKnow[id].total}
                  </T>
                </View>
              )}
            </View>
          )}
          <T size={13} color={C.ink2} style={{ marginTop: 10 }}>
            {inMine ? "In your 25 for " : "You've been in theirs for "}
            {f.joinedDaysAgo <= 0 ? "less than a day" : `${f.joinedDaysAgo} day${f.joinedDaysAgo > 1 ? "s" : ""}`}.
          </T>
        </View>

        <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 20, marginTop: -20 }}>
          {[
            { n: String((s.chats[id] ?? []).length), l: "messages" },
            { n: String(posts), l: "scenes" },
          ].map((x) => (
            <Card key={x.l} style={{ flex: 1, alignItems: "center", paddingVertical: 12 }}>
              <T weight="bold" size={20}>
                {x.n}
              </T>
              <T size={12} color={C.ink2}>
                {x.l}
              </T>
            </Card>
          ))}
        </View>

        {!mutual ? (
          <Card style={{ marginHorizontal: 20, marginTop: 20 }}>
            <T weight="bold">{inMine ? "Waiting on them" : "Your move"}</T>
            <T size={14} color={C.ink2} style={{ marginTop: 4, lineHeight: 20 }}>
              {inMine
                ? `${first} can see your posts. Chats and games unlock when they seat you back.`
                : `You can see ${first}'s posts. Seat them back to unlock chats and games.`}
            </T>
            {!inMine && <Button title="Seat them back" onPress={() => router.push("/people")} style={{ marginTop: 12 }} />}
          </Card>
        ) : (
          <Button title="Message" onPress={() => router.push({ pathname: "/chat/[id]", params: { id } })} style={{ marginHorizontal: 20, marginTop: 20 }} />
        )}

        <DropStreak id={id} name={first} />
        <HeadToHead id={id} name={first} them={f} week={weekRows} />
        <MyProveIt id={id} name={first} />
        {mutual && <KnowsBest userId={id} title={`Knows ${first} best`} />}
      </ScrollView>
      {menu && <PersonMenu person={f} onClose={() => setMenu(false)} say={say} />}
      {toast}
    </View>
  );
}

function Circle({ children, onPress, label }: { children: React.ReactNode; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}
    >
      {children}
    </Pressable>
  );
}

export function Listening({ np, who }: { np: NowPlaying; who?: string }) {
  const left = hoursLeft({ np });
  return (
    <View style={{ marginTop: 14, alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.fill, borderRadius: 18, padding: 10 }}>
      {np.image ? (
        <Image source={{ uri: np.image }} style={{ width: 56, height: 56, borderRadius: 10 }} />
      ) : (
        <View style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: C.fill2 }} />
      )}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <Headphones size={13} color={C.lime} />
          <T size={11} weight="black" color={C.lime} style={{ letterSpacing: 0.9, textTransform: "uppercase" }}>
            {who ? `${who} is listening` : "Listening now"}
          </T>
        </View>
        <T weight="bold" numberOfLines={1}>
          {cleanTitle(np.title)}
        </T>
        <T size={13} color={C.ink2} numberOfLines={1}>
          {mainArtist(np.artist)}
          {left ? ` · ${left}h left` : ""}
        </T>
      </View>
    </View>
  );
}

function SeasonWins({ userId }: { userId: string }) {
  const wins = useSeasonWins(userId);
  if (!wins.length) return null;
  return (
    <View style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#F2C14E", borderRadius: 99, paddingLeft: 4, paddingRight: 12, paddingVertical: 4, borderWidth: 1.5, borderColor: "#9C6F14" }}>
      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#3A2606", alignItems: "center", justifyContent: "center" }}>
        <Trophy size={12} color="#F7C948" />
      </View>
      <T size={12.5} weight="extrabold" color="#3A2606">
        {wins.length === 1 ? `Season ${wins[0]} winner` : `${wins.length}× season winner`}
      </T>
    </View>
  );
}

function Label({ children }: { children: string }) {
  return (
    <T size={12} weight="black" color={C.ink2} style={{ textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
      {children}
    </T>
  );
}

function DropStreak({ id, name }: { id: string; name: string }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    loadStreaks([id]).then(
      (r) => alive && setN(r[id] ?? 0),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [id]);
  if (!n) return null;
  return (
    <Card style={{ marginHorizontal: 20, marginTop: 20, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <T size={26}>🔥</T>
      <View style={{ flex: 1 }}>
        <T weight="extrabold">Drop streak · Day {n}</T>
        <T size={12.5} color={C.ink2}>
          {name} has posted a Drop {n} day{n === 1 ? "" : "s"} in a row.
        </T>
      </View>
    </Card>
  );
}

function HeadToHead({
  id,
  name,
  them,
  week,
}: {
  id: string;
  name: string;
  them: { avatar?: string | null; initials: string; color?: string };
  week: { label: string; you?: number; them?: number }[];
}) {
  const [games, setGames] = useState<Rivalry | null>(null);
  useEffect(() => {
    let alive = true;
    setGames(null);
    loadRivalry(id).then(
      (r) => alive && setGames(r),
      () => alive && setGames([]),
    );
    return () => {
      alive = false;
    };
  }, [id]);
  const me = meView();
  const you = games?.reduce((a, g) => a + g.you, 0) ?? 0;
  const they = games?.reduce((a, g) => a + g.them, 0) ?? 0;
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
      <Label>head to head</Label>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 }} accessible accessibilityLabel={`You ${you}, ${name} ${they}`}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
            <Avatar src={me.avatar} initials={me.initials} size={40} />
            <T weight="bold">You</T>
          </View>
          <T weight="chalk" size={30}>
            <T weight="chalk" size={30} color={you >= they && you ? C.lime : C.ink}>
              {you}
            </T>
            <T weight="chalk" size={30} color={C.ink2}>
              {" – "}
            </T>
            <T weight="chalk" size={30} color={they > you ? C.pink : C.ink}>
              {they}
            </T>
          </T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1, justifyContent: "flex-end" }}>
            <T weight="bold" numberOfLines={1} style={{ flexShrink: 1 }}>
              {name}
            </T>
            <Avatar src={them.avatar || undefined} initials={them.initials} color={them.color} size={40} />
          </View>
        </View>
        {games === null ? (
          <T size={13} color={C.ink2} style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            Counting…
          </T>
        ) : games.length === 0 ? (
          <T size={13} color={C.ink2} style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            No games together yet. Challenge {name} from Games → Play with your 25.
          </T>
        ) : (
          <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 10 }}>
            {games.map((g) => {
              const total = g.you + g.them || 1;
              return (
                <Animated.View key={g.kind} entering={FadeIn}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <T size={14} weight="semibold">
                      {g.name}
                    </T>
                    <T size={14} weight="extrabold">
                      <T size={14} weight="extrabold" color={g.you > g.them ? C.lime : C.ink}>
                        {g.you}
                      </T>
                      <T size={14} color={C.ink2}>
                        {" – "}
                      </T>
                      <T size={14} weight="extrabold" color={g.them > g.you ? C.pink : C.ink}>
                        {g.them}
                      </T>
                    </T>
                  </View>
                  <View style={{ flexDirection: "row", height: 6, borderRadius: 3, overflow: "hidden", backgroundColor: C.fill, marginTop: 5 }}>
                    <View style={{ flex: g.you / total, backgroundColor: C.lime }} />
                    <View style={{ flex: g.them / total, backgroundColor: C.pink }} />
                  </View>
                </Animated.View>
              );
            })}
          </View>
        )}
        <View style={{ borderTopWidth: 1, borderTopColor: C.line }}>
          {week.map(({ label, you: y, them: t }) => (
            <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 }}>
              <T size={13} color={C.ink2} style={{ flex: 1 }}>
                {label}
              </T>
              <T size={13} weight="semibold">
                {y ?? "–"} – {t ?? "–"}
              </T>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

function MyProveIt({ id, name }: { id: string; name: string }) {
  const [res, setRes] = useState<{ score: number; total: number; wrong: QuizMiss[] } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let alive = true;
    setRes(null);
    setOpen(false);
    myQuizMisses(id).then(
      (r) => alive && setRes(r),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [id]);
  if (!res || !Array.isArray(res.wrong)) return null;
  const n = res.wrong.length;
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
      <Label>your prove it</Label>
      <Card>
        <Pressable onPress={() => n && setOpen((o) => !o)} accessibilityState={{ expanded: n ? open : undefined }} style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <T weight="semibold">
              You got {res.score}/{res.total} on {name}
            </T>
            <T size={14} color={C.ink2}>
              {n ? (open ? "Hide what you got wrong" : `See what you got wrong (${n})`) : "Perfect. Nothing wrong."}
            </T>
          </View>
          {n > 0 && <ChevronDown size={18} color={C.ink2} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />}
        </Pressable>
        {open && n > 0 && <Misses wrong={res.wrong} name={name} />}
      </Card>
    </View>
  );
}

function KnowsBest({ userId, title }: { userId: string; title: string }) {
  const s = useSocial();
  const [rows, setRows] = useState<{ guesser: string; score: number; total: number }[] | null>(null);
  useEffect(() => {
    void knowsBest(userId).then(setRows);
  }, [userId]);
  if (!rows?.length) return null;
  const me = meView();
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
      <Label>{title}</Label>
      <Card style={{ gap: 10 }}>
        {rows.map((r, i) => {
          const mine = r.guesser === s.me?.id;
          const p = mine ? { name: "You", avatar: me.avatar, initials: me.initials, color: undefined } : friendById(r.guesser);
          return (
            <View key={r.guesser} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <T weight="black" color={i === 0 ? C.sun : C.ink2} style={{ width: 18 }}>
                {i + 1}
              </T>
              <Avatar src={p?.avatar || undefined} initials={p?.initials ?? "?"} color={p?.color} size={34} />
              <T weight="semibold" style={{ flex: 1 }} numberOfLines={1}>
                {p?.name ?? "Someone"}
              </T>
              <T weight="extrabold">
                {r.score}/{r.total}
              </T>
            </View>
          );
        })}
      </Card>
    </View>
  );
}

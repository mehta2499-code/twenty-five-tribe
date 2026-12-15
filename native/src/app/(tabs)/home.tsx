/** Your Table: who's in your 25, a dice to surprise one of them, and today's games. */
import { router } from "expo-router";
import { BarChart3, ChevronRight, MessageCircle, UserPlus, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ARCADE_META } from "@/lib/arcadeMeta";
import { cutScoreOf, gameFor, today, untilMidnight, useDaily } from "@/lib/daily";
import { myVotesThisWeek, PER_WEEK } from "@/lib/polls";
import { seatedFriends, useSocial, type Person } from "@/lib/social";
import { unreadCount, useActivity } from "@/lib/activity";
import { Bell as BellIcon } from "lucide-react-native";
import { useFriendsNow } from "@/lib/status";
import { Avatar, Button, Press, SeatMark, T } from "~/ui/kit";
import { Table } from "~/ui/Table";
import { C, color } from "~/ui/theme";


export default function Home() {
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const now = useFriendsNow();
  const people = useMemo(
    () => [...seatedFriends()].sort((a, b) => Number(b.postedToday) - Number(a.postedToday)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.people, s.mode],
  );
  const here = useMemo(() => new Set([...now].filter(([, n]) => n.here).map(([id]) => id)), [now]);
  const [picked, setPicked] = useState<Person | null>(null);
  const pollsLeft = usePollsLeft();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: inset.top + 10, paddingBottom: inset.bottom + 110, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 }}>
          <SeatMark filled={Math.min(people.length, 25)} size={56} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <T size={15.5} weight="bold" numberOfLines={1}>
              Everyone else is noise.
            </T>
            <T size={12} color="rgba(245,241,250,0.55)" style={{ marginTop: 2 }}>
              {Math.min(people.length, 25)} of 25 seats filled
            </T>
          </View>
          <Bell />
          <Press onPress={() => router.push("/profile")} accessibilityLabel="Your profile" style={{ borderRadius: 99 }}>
            <Avatar src={s.me?.avatar} initials={s.me?.initials} size={42} />
          </Press>
        </View>

        {s.me && !s.me.vibeDone && (
          <Animated.View entering={FadeInDown.delay(200)} style={{ marginHorizontal: 16, marginTop: 14 }}>
            <Press
              onPress={() => router.push("/vibe")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                padding: 14,
                borderRadius: 18,
                backgroundColor: "rgba(193,239,98,0.12)",
                borderWidth: 1,
                borderColor: "rgba(193,239,98,0.3)",
              }}
            >
              <T size={22}>✨</T>
              <View style={{ flex: 1 }}>
                <T weight="bold">Finish your vibe check</T>
                <T size={13} color={C.ink2}>
                  Your 25 can quiz you once it’s done.
                </T>
              </View>
              <ChevronRight color={C.lime} size={18} />
            </Press>
          </Animated.View>
        )}

        {/* The table, with "add people" in the corner. */}
        <View style={{ flex: 1, minHeight: 420, marginTop: 6 }}>
          <Press
            onPress={() => router.push("/people")}
            accessibilityLabel="Add people"
            haptic="medium"
            style={{
              position: "absolute",
              right: 16,
              top: 6,
              zIndex: 5,
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: C.lime,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UserPlus size={22} strokeWidth={2.4} color={C.onAccent} />
          </Press>
          {people.length ? (
            <Table people={people} here={here} onPick={setPicked} onFace={setPicked} />
          ) : (
            <EmptyTable />
          )}
        </View>

        <TodayTiles />

        {pollsLeft !== null && pollsLeft > 0 && (
          <Animated.View entering={FadeInDown.delay(300)} style={{ alignItems: "center", marginTop: 16 }}>
            <Press
              onPress={() => router.push("/polls")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingLeft: 6,
                paddingRight: 14,
                paddingVertical: 6,
                borderRadius: 99,
                backgroundColor: C.pink,
              }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: C.onAccent,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BarChart3 size={15} strokeWidth={2.6} color={C.pink} />
              </View>
              <T size={14} weight="extrabold" color={C.onAccent}>
                Weekly Polls
              </T>
              <T size={12.5} weight="bold" color="rgba(23,21,31,0.7)">
                · {pollsLeft} left
              </T>
              <ChevronRight size={16} strokeWidth={2.6} color={C.onAccent} />
            </Press>
          </Animated.View>
        )}
      </ScrollView>

      {picked && <PickedCard person={picked} here={here.has(picked.id)} onClose={() => setPicked(null)} />}
    </View>
  );
}

function usePollsLeft() {
  const [voted, setVoted] = useState<number | null>(null);
  useEffect(() => {
    void myVotesThisWeek()
      .then((v) => setVoted(Object.keys(v).length))
      .catch(() => setVoted(PER_WEEK));
  }, []);
  return voted === null ? null : Math.max(0, PER_WEEK - voted);
}

function EmptyTable() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 12 }}>
      <SeatMark filled={0} size={110} />
      <T weight="chalk" size={30} center>
        Set your table
      </T>
      <T center color={C.ink2} style={{ maxWidth: 280 }}>
        25 seats. Only the people who matter. Add your first few.
      </T>
      <Button title="Add people" icon={<UserPlus size={20} color={C.onAccent} />} onPress={() => router.push("/people")} />
    </View>
  );
}

/** Today's four games, as a 2×2 grid under the table. Each opens full screen. */
function TodayTiles() {
  const d = useDaily();
  const day = today();
  const game = gameFor(day);
  const meta = ARCADE_META[game];
  const tries = d.board[day]?.me ?? [];
  const word = d.words[day]?.me;
  const tune = d.tunes[day]?.me;
  const cut = d.cuts[day]?.me;
  const tiles = [
    {
      key: "daily",
      emoji: meta.emoji,
      title: meta.name,
      sub: tries.length ? `Best ${Math.max(0, ...tries)} ${meta.unit}` : "Today’s game",
      tone: color(meta.tone),
      done: tries.length > 0,
    },
    {
      key: "word",
      emoji: "🔤",
      title: "Word Up",
      sub: word ? (word.guesses > 0 ? `Got it in ${word.guesses}` : "Missed it") : "5 letters, 6 tries",
      tone: C.sun,
      done: !!word,
    },
    {
      key: "tune",
      emoji: "🎵",
      title: "Name That Tune",
      sub: tune ? (tune.ms != null ? `${(tune.ms / 1000).toFixed(1)}s` : "Missed it") : "How fast can you name it?",
      tone: C.sky,
      done: !!tune,
    },
    {
      key: "cut",
      emoji: "💎",
      title: "Deep Cut",
      sub: cut ? `${cutScoreOf(d, day, "me") ?? cut.base} points` : "Rarer answers score more",
      tone: "#b79cf2",
      done: !!cut,
    },
  ];
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
        <T size={18} weight="extrabold">
          Today
        </T>
        <T size={12} color={C.ink2}>
          New games in {untilMidnight()}
        </T>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {tiles.map((t, i) => (
          <Animated.View
            key={t.key}
            entering={FadeInDown.delay(120 + i * 70).springify().damping(16)}
            style={{ width: "46%", flexGrow: 1 }}
          >
            <Press
              onPress={() => router.push({ pathname: "/room", params: { path: `/app/today/${t.key}` } })}
              style={{
                minHeight: 108,
                padding: 12,
                borderRadius: 20,
                backgroundColor: C.surface,
                borderWidth: 1,
                borderColor: t.done ? `${t.tone}66` : C.glassLine,
                justifyContent: "space-between",
              }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: `${t.tone}26`,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T size={20}>{t.emoji}</T>
              </View>
              <View>
                <T size={13.5} weight="extrabold" numberOfLines={2}>
                  {t.title}
                </T>
                <T size={11.5} color={t.done ? t.tone : C.ink2} weight="semibold" numberOfLines={2}>
                  {t.sub}
                </T>
              </View>
            </Press>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

/** Who the dice landed on (or whose face you tapped). */
function PickedCard({ person, here, onClose }: { person: Person; here: boolean; onClose: () => void }) {
  const inset = useSafeAreaInsets();
  return (
    <>
      <Animated.View entering={FadeInDown.duration(1)} exiting={FadeOutDown} style={{ position: "absolute", inset: 0 }}>
        <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)" }} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.springify().damping(18)}
        exiting={SlideOutDown.duration(200)}
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          bottom: inset.bottom + 96,
          borderRadius: 28,
          padding: 20,
          backgroundColor: C.surface,
          borderWidth: 1,
          borderColor: C.glassLine,
          alignItems: "center",
          gap: 10,
        }}
      >
        <Pressable onPress={onClose} hitSlop={10} style={{ position: "absolute", right: 14, top: 14 }} accessibilityLabel="Close">
          <X color={C.ink2} size={20} />
        </Pressable>
        <Avatar src={person.avatar || undefined} initials={person.initials} color={person.color} size={84} />
        <T size={22} weight="extrabold">
          {person.name}
        </T>
        <T size={13} color={here ? C.lime : C.ink2} weight="semibold">
          {here ? "In the app right now" : person.postedToday ? "Posted today" : "Surprise them"}
        </T>
        <Button
          title={`Say hi to ${person.name.split(" ")[0]}`}
          icon={<MessageCircle size={20} color={C.onAccent} />}
          style={{ alignSelf: "stretch", marginTop: 6 }}
          onPress={() => {
            onClose();
            if (person.mutual) router.push({ pathname: "/chat/[id]", params: { id: person.id } });
            else router.push({ pathname: "/seat/[id]", params: { id: person.id } });
          }}
        />
        <Button
          title="See their page"
          kind="quiet"
          style={{ alignSelf: "stretch" }}
          onPress={() => {
            onClose();
            router.push({ pathname: "/seat/[id]", params: { id: person.id } });
          }}
        />
      </Animated.View>
    </>
  );
}

/** Activity bell, with how many are new. */
function Bell() {
  const st = useActivity();
  const n = unreadCount(st);
  return (
    <Press onPress={() => router.push("/activity")} accessibilityLabel={n ? `Activity, ${n} new` : "Activity"} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}>
      <BellIcon size={20} color={C.ink} />
      {n > 0 && (
        <View style={{ position: "absolute", top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.pink, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: C.page }}>
          <T size={10} weight="black" color={C.onAccent}>
            {n > 9 ? "9+" : n}
          </T>
        </View>
      )}
    </Press>
  );
}

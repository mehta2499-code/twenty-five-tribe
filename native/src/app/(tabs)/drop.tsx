/**
 * The 25 Drop: once a day at a surprise time, 10 minutes to post a real photo.
 * Your 25's Drops stay blurred until you post yours.
 */
import { Image } from "expo-image";
import { router } from "expo-router";
import { CalendarDays, Camera, Heart, Lock, MessageCircle, Send } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, TextInput, View } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { commentOnDrop, phaseOf, toggleDropLike, WINDOW_MIN, type DropPost, type DropTeaser } from "@/lib/drop";
import { clock } from "@/lib/social";
import { reloadDrop, useDrop } from "~/lib/dropStore";
import { personOf } from "~/lib/people";
import { Avatar, Button, buzz, Press, T } from "~/ui/kit";
import { C, F } from "~/ui/theme";
import { CommentPhoto, CommentPhotoButton, isPhotoRef } from "~/ui/CommentPhoto";

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export default function Drop() {
  const inset = useSafeAreaInsets();
  const d = useDrop();
  const now = useNow();
  const [refreshing, setRefreshing] = useState(false);
  const [grid, setGrid] = useState(0);

  const head = (
    <View style={{ paddingHorizontal: 20, gap: 4, marginBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <T weight="chalk" size={36} style={{ flex: 1 }}>
          The 25 Drop
        </T>
        <Pressable
          onPress={() => router.push("/recap")}
          accessibilityLabel="Your monthly recap"
          hitSlop={8}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" }}
        >
          <CalendarDays size={19} color={C.ink} />
        </Pressable>
      </View>
      <T size={13} color={C.ink2} style={{ lineHeight: 19 }}>
        Once a day, at a surprise time. 10 minutes to post a real photo. Post yours to see theirs.
      </T>
    </View>
  );

  if (!d.loaded || d.at === null)
    return (
      <View style={{ flex: 1, paddingTop: inset.top + 12 }}>
        {head}
        <T center color={C.ink2} style={{ marginTop: 40 }}>
          Loading…
        </T>
      </View>
    );

  const phase = phaseOf(d.at, now);
  const left = Math.max(0, d.at + WINDOW_MIN * 60_000 - now);
  const mm = Math.floor(left / 60_000);
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, "0");
  const take = (slot: 1 | 2) => router.push({ pathname: "/drop/camera", params: { slot: String(slot) } });

  return (
    <FlatList
      data={d.mine ? d.others : []}
      keyExtractor={(p) => p.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={C.lime}
          onRefresh={() => {
            setRefreshing(true);
            void reloadDrop().finally(() => setRefreshing(false));
          }}
        />
      }
      contentContainerStyle={{ paddingTop: inset.top + 12, paddingBottom: inset.bottom + 120 }}
      ListHeaderComponent={
        <View>
          {head}

          {!d.mine && phase === "before" && (
            <View style={{ marginHorizontal: 20, padding: 24, borderRadius: 24, backgroundColor: C.surface, alignItems: "center", gap: 8 }}>
              <T size={44}>⏳</T>
              <T size={18} weight="bold" center>
                Today’s Drop hasn’t happened yet
              </T>
              <T center color={C.ink2}>
                It lands at a surprise time between 10 AM and 10 PM. Keep 25 close.
              </T>
            </View>
          )}

          {!d.mine && phase !== "before" && (
            <View style={{ paddingHorizontal: 20, gap: 14 }}>
              <Animated.View
                entering={ZoomIn.springify().damping(14)}
                style={{ borderRadius: 24, padding: 18, alignItems: "center", backgroundColor: phase === "now" ? C.lime : C.sun, borderWidth: 1.5, borderColor: C.edge }}
              >
                {phase === "now" ? (
                  <>
                    <T size={28} weight="black" color={C.onAccent}>
                      DROP TIME
                    </T>
                    <T size={42} weight="black" color={C.onAccent} style={{ fontVariant: ["tabular-nums"] }}>
                      {mm}:{ss}
                    </T>
                    <T size={13} weight="bold" color={C.onAccent}>
                      left to post on time
                    </T>
                  </>
                ) : (
                  <>
                    <T size={22} weight="black" color={C.onAccent} center>
                      The Drop was at {clock(d.at)}
                    </T>
                    <T size={13} weight="bold" color={C.onAccent} style={{ marginTop: 4 }} center>
                      You can still post. Everyone will see it’s late ⏰
                    </T>
                  </>
                )}
              </Animated.View>
              <BigShutter onPress={() => take(1)} hot={phase === "now"} />
            </View>
          )}

          {!d.mine && d.teasers.length > 0 && (
            <Animated.View entering={FadeInDown} style={{ paddingHorizontal: 20, marginTop: 18, marginBottom: 18 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 18, backgroundColor: C.surface }}>
                <Lock size={18} color={C.ink2} />
                <T size={14} color={C.ink2} style={{ flex: 1 }}>
                  {d.teasers.length} of your 25 dropped. Post yours to see them.
                </T>
              </View>
              <View onLayout={(e) => setGrid(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
                {d.teasers.map((t, i) => (
                  <Teaser key={t.id} t={t} i={i} w={grid ? (grid - 20) / 3 : 100} />
                ))}
              </View>
            </Animated.View>
          )}

          {d.mine && (
            <View style={{ paddingHorizontal: 20, gap: 12, marginBottom: 18 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                {(d.mine.streak ?? 0) > 0 && (
                  <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: C.sun, transform: [{ rotate: "-3deg" }] }}>
                    <T size={13} weight="extrabold" color={C.onAccent}>
                      🔥 Day {d.mine.streak}
                    </T>
                  </View>
                )}
                {!d.mine.image2 ? (
                  <Button title="Add a second Drop · 1 left" kind="secondary" icon={<Camera size={17} color={C.ink} />} style={{ flex: 1, minHeight: 44 }} onPress={() => take(2)} />
                ) : (
                  <T size={13} color={C.ink2} style={{ flex: 1 }}>
                    Both of today’s Drops are in. See you tomorrow.
                  </T>
                )}
              </View>
              <DropCard post={d.mine} />
              {d.others.length === 0 && (
                <T center color={C.ink2} style={{ marginTop: 8 }}>
                  No one else has dropped yet. They’ll show up here.
                </T>
              )}
            </View>
          )}
        </View>
      }
      renderItem={({ item, index }) => (
        <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 60)} style={{ paddingHorizontal: 20, marginBottom: 18 }}>
          <DropCard post={item} />
        </Animated.View>
      )}
    />
  );
}

function Teaser({ t, i, w }: { t: DropTeaser; i: number; w: number }) {
  const p = personOf(t.id);
  return (
    <Animated.View entering={ZoomIn.delay(i * 50).springify()} style={{ width: w, aspectRatio: 3 / 4, borderRadius: 16, overflow: "hidden", backgroundColor: C.fill }}>
      <Pressable style={{ flex: 1 }} onPress={() => (buzz("heavy"), Alert.alert("Locked 🔒", "Post your Drop to see theirs."))}>
        {t.blur && <Image source={{ uri: t.blur }} blurRadius={12} style={{ position: "absolute", inset: 0 }} contentFit="cover" />}
        <View style={{ position: "absolute", left: 8, bottom: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Avatar src={p.avatar} initials={p.initials} color={p.color} size={22} />
          <T size={12} weight="bold" numberOfLines={1} style={{ flex: 1, textShadowColor: "#000", textShadowRadius: 4 }}>
            {p.name.split(" ")[0]}
          </T>
        </View>
        <View style={{ position: "absolute", top: 8, right: 8 }}>
          <Lock size={16} color="#fff" />
        </View>
      </Pressable>
    </Animated.View>
  );
}

function BigShutter({ onPress, hot }: { onPress: () => void; hot: boolean }) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (!hot) return;
    const t = setInterval(() => {
      s.value = withSequence(withTiming(1.08, { duration: 380 }), withSpring(1, { damping: 8 }));
    }, 1600);
    return () => clearInterval(t);
  }, [hot, s]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Press
      onPress={onPress}
      haptic="medium"
      accessibilityLabel="Take your Drop"
      style={{ height: 230, borderRadius: 28, borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(255,255,255,0.3)", backgroundColor: C.fill, alignItems: "center", justifyContent: "center", gap: 12 }}
    >
      <Animated.View style={[{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" }, a]}>
        <Camera size={36} color={C.onAccent} />
      </Animated.View>
      <T weight="bold">Take your Drop</T>
      <T size={13} color={C.ink2}>
        A real photo, right now. No filters.
      </T>
    </Press>
  );
}

function DropCard({ post }: { post: DropPost }) {
  const p = personOf(post.id);
  const [likes, setLikes] = useState(post.likes ?? []);
  const [comments, setComments] = useState(post.comments ?? []);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const liked = likes.includes("me");
  const heart = useSharedValue(0);
  const heartStyle = useAnimatedStyle(() => ({ opacity: heart.value, transform: [{ scale: 0.6 + heart.value * 0.6 }] }));
  const [lastTap, setLastTap] = useState(0);
  const [page, setPage] = useState(0);
  const [cw, setCw] = useState(0);
  const shots = [{ image: post.image, caption: post.caption, at: post.at }, ...(post.image2 ? [{ image: post.image2, caption: post.caption2 ?? "", at: post.at2 ?? post.at }] : [])];

  useEffect(() => {
    setLikes(post.likes ?? []);
    setComments(post.comments ?? []);
  }, [post]);

  const like = (force?: boolean) => {
    if (!post.owner || post.id === "me") return;
    if (force && liked) return burst();
    buzz(liked ? "light" : "medium");
    setLikes((l) => (liked ? l.filter((x) => x !== "me") : [...l, "me"]));
    void toggleDropLike(post.owner, liked);
    if (!liked) burst();
  };
  const burst = () => {
    heart.value = withSequence(withSpring(1, { damping: 9 }), withTiming(0, { duration: 400 }));
  };
  const send = async (body?: string) => {
    const t = (body ?? text).trim();
    if (!t || !post.owner) return;
    if (!body) setText("");
    setComments((c) => [...c, { id: `${Date.now()}`, by: "me", body: t, at: Date.now() }]);
    buzz("light");
    try {
      await commentOnDrop(post.owner, t);
    } catch (e) {
      Alert.alert("Didn't send", e instanceof Error ? e.message : "Try again.");
    }
  };

  return (
    <View
      onLayout={(e) => setCw(e.nativeEvent.layout.width - 2)}
      style={{ borderRadius: 24, overflow: "hidden", backgroundColor: C.surface, borderWidth: 1, borderColor: C.glassLine }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 12 }}>
        <Avatar src={p.avatar} initials={p.initials} color={p.color} size={36} />
        <View style={{ flex: 1 }}>
          <T weight="bold">{p.name}</T>
          <T size={12} color={post.late ? C.sun : C.ink2}>
            {clock(post.at)}
            {post.late ? ` · ${post.late >= 60 ? `${Math.floor(post.late / 60)}h ` : ""}${post.late % 60}m late` : " · on time"}
          </T>
        </View>
        {(post.streak ?? 0) > 0 && (
          <T size={13} weight="extrabold" color={C.sun}>
            🔥 {post.streak}
          </T>
        )}
      </View>
      <Pressable
        onPress={() => {
          const t = Date.now();
          if (t - lastTap < 280) like(true);
          setLastTap(t);
        }}
      >
        <FlatList
          data={shots}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => String(i)}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / Math.max(1, e.nativeEvent.layoutMeasurement.width)))}
          renderItem={({ item }) => <Shot uri={item.image} width={cw} />}
        />
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }, heartStyle]}>
          <Heart size={110} color={C.pink} fill={C.pink} />
        </Animated.View>
        {shots.length > 1 && (
          <View style={{ position: "absolute", bottom: 10, alignSelf: "center", flexDirection: "row", gap: 6 }}>
            {shots.map((_, i) => (
              <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === page ? "#fff" : "rgba(255,255,255,0.4)" }} />
            ))}
          </View>
        )}
      </Pressable>
      {!!shots[page]?.caption && (
        <T style={{ paddingHorizontal: 14, paddingTop: 10 }}>{shots[page].caption}</T>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Pressable onPress={() => like()} hitSlop={8} accessibilityLabel={liked ? "Unlike" : "Like"} style={{ flexDirection: "row", alignItems: "center", gap: 6 }} disabled={post.id === "me"}>
          <Heart size={21} color={liked ? C.pink : C.ink2} fill={liked ? C.pink : "transparent"} />
          {likes.length > 0 && (
            <T size={13.5} color={C.ink2}>
              {likes.length}
            </T>
          )}
        </Pressable>
        <Pressable onPress={() => setOpen((o) => !o)} hitSlop={8} accessibilityLabel="Comments" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <MessageCircle size={20} color={C.ink2} />
          <T size={13.5} color={C.ink2}>
            {comments.length || "Comment"}
          </T>
        </Pressable>
      </View>
      {open && (
        <Animated.View entering={FadeIn} style={{ paddingHorizontal: 14, paddingBottom: 12, gap: 8 }}>
          {comments.map((c) => {
            const by = personOf(c.by);
            if (isPhotoRef(c.body))
              return (
                <View key={c.id}>
                  <T size={14} weight="bold">
                    {by.name.split(" ")[0]}
                  </T>
                  <CommentPhoto value={c.body} size={150} />
                </View>
              );
            return (
              <T key={c.id} size={14}>
                <T size={14} weight="bold">
                  {by.name.split(" ")[0]}
                </T>{" "}
                {c.body}
              </T>
            );
          })}
          {post.owner && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <CommentPhotoButton size={40} onPicked={(b) => void send(b)} />
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Say something…"
                placeholderTextColor="rgba(245,241,250,0.4)"
                keyboardAppearance="dark"
                maxLength={300}
                onSubmitEditing={() => void send()}
                returnKeyType="send"
                style={{ flex: 1, height: 40, borderRadius: 20, paddingHorizontal: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 14 }}
              />
              <Pressable onPress={() => void send()} accessibilityLabel="Send comment" hitSlop={8}>
                <Send size={20} color={text.trim() ? C.lime : C.ink2} />
              </Pressable>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

function Shot({ uri, width }: { uri: string; width: number }) {
  return (
    <Image
      source={{ uri }}
      style={{ width: width || 300, aspectRatio: 3 / 4, backgroundColor: C.fill }}
      contentFit="cover"
      transition={250}
      cachePolicy="memory-disk"
    />
  );
}

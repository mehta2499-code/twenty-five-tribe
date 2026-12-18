/** One scene in the feed: who, when, words, a photo/video, a voice note, a poll or an answered question. */
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { MessageCircle, MoreHorizontal } from "lucide-react-native";
import { memo, useState } from "react";
import { ActionSheetIOS, Alert, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { social, timeAgo, type Post } from "@/lib/social";
import { personOf } from "~/lib/people";
import { Avatar, buzz, T } from "../kit";
import { GameCallCard } from "./GameCall";
import { VoiceBubble } from "../chat/extras";
import { C } from "../theme";

export const Scene = memo(function Scene({ post, onOpen, onEdit }: { post: Post; onOpen: () => void; onEdit: () => void }) {
  const by = personOf(post.by);
  const n = post.comments.length;
  const word = post.text ? "Reply" : "Comment";

  const options = () => {
    buzz("medium");
    const del = () =>
      Alert.alert("Delete this scene?", "It disappears for everyone, along with its replies.", [
        { text: "Keep it", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => social.deletePost(post.id) },
      ]);
    if (post.ask) return del();
    if (Platform.OS === "ios")
      ActionSheetIOS.showActionSheetWithOptions(
        { options: [post.text ? "Edit text" : "Edit caption", "Delete scene", "Cancel"], destructiveButtonIndex: 1, cancelButtonIndex: 2, userInterfaceStyle: "dark" },
        (i) => (i === 0 ? onEdit() : i === 1 ? del() : undefined),
      );
    else
      Alert.alert("Your scene", undefined, [
        { text: post.text ? "Edit text" : "Edit caption", onPress: onEdit },
        { text: "Delete scene", style: "destructive", onPress: del },
        { text: "Cancel", style: "cancel" },
      ]);
  };

  return (
    <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.glassLine }}>
      <Avatar src={by.avatar} initials={by.initials} color={by.color} size={42} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <T size={15} weight="bold" numberOfLines={1} style={{ flexShrink: 1 }}>
            {by.name}
          </T>
          {by.username && (
            <T size={14} color="rgba(245,241,250,0.5)" numberOfLines={1} style={{ flexShrink: 2 }}>
              @{by.username}
            </T>
          )}
          <T size={14} color="rgba(245,241,250,0.5)">
            · {timeAgo(post.at)}
            {post.edited ? " · edited" : ""}
          </T>
          {post.by === "me" && (
            <Pressable onPress={options} hitSlop={10} accessibilityLabel="Scene options" style={{ marginLeft: "auto" }}>
              <MoreHorizontal size={18} color={C.ink2} />
            </Pressable>
          )}
        </View>

        <Pressable onPress={onOpen}>
          {post.ask && <AskCard post={post} />}
          {!!post.caption && !post.ask && (
            <T size={post.text ? 16 : 15} style={{ marginTop: 2, lineHeight: post.text ? 23 : 21 }}>
              {post.caption}
            </T>
          )}
        </Pressable>

        {post.voice && (
          <View style={{ marginTop: 8, maxWidth: 320, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 18, backgroundColor: C.fill }}>
            <VoiceBubble value={post.voice} mine={false} />
          </View>
        )}
        {post.poll && <PollView id={post.id} poll={post.poll} />}
        {post.call && <GameCallCard postId={post.id} call={post.call} mine={post.by === "me"} at={post.at} />}
        {!post.text && <Media post={post} />}

        <Pressable
          onPress={onOpen}
          hitSlop={6}
          accessibilityLabel={`${n} ${word.toLowerCase()}${n === 1 ? "" : "s"}`}
          style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10, alignSelf: "flex-start" }}
        >
          <MessageCircle size={17} color={C.ink2} />
          <T size={13.5} color={C.ink2}>
            {n > 0 ? n : word}
          </T>
        </Pressable>
      </View>
    </View>
  );
});

function Media({ post }: { post: Post }) {
  const [ratio, setRatio] = useState(4 / 5);
  if (post.video) return <Video uri={post.video} />;
  return (
    <View style={{ marginTop: 10, borderRadius: 18, overflow: "hidden", backgroundColor: C.fill, borderWidth: 1, borderColor: C.glassLine }}>
      {post.image ? (
        <Image
          source={{ uri: post.image }}
          onLoad={(e) => e.source.width && setRatio(Math.max(0.6, Math.min(1.6, e.source.width / e.source.height)))}
          style={{ width: "100%", aspectRatio: ratio, maxHeight: 560 }}
          contentFit="cover"
          transition={250}
          cachePolicy="memory-disk"
          accessibilityLabel={post.caption || "Photo"}
        />
      ) : (
        <View style={{ width: "100%", aspectRatio: 4 / 5 }} />
      )}
    </View>
  );
}

function Video({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
  });
  return (
    <View style={{ marginTop: 10, borderRadius: 18, overflow: "hidden", backgroundColor: "#000", aspectRatio: 4 / 5 }}>
      <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls />
    </View>
  );
}

function AskCard({ post }: { post: Post }) {
  const a = post.ask!;
  const p = personOf(a.pick);
  const name = a.pick === "me" ? "You" : p.name === "Someone" ? (a.pickName ?? "Someone") : p.name;
  const self = a.pick === post.by;
  return (
    <View style={{ marginTop: 8, borderRadius: 20, padding: 16, backgroundColor: C.sky, borderWidth: 1.5, borderColor: C.edge }}>
      <T size={12} weight="extrabold" color="rgba(23,21,31,0.75)">
        Someone asked me 🤫
      </T>
      <T size={21} weight="black" color={C.onAccent} style={{ marginTop: 4, lineHeight: 25 }}>
        {a.question}
      </T>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 }}>
        <Avatar src={p.avatar} initials={p.initials} color={p.color} size={34} />
        <T size={15} weight="extrabold" color={C.onAccent}>
          → {self ? "Myself 😌" : name}
        </T>
      </View>
      {a.reply && (
        <View style={{ marginTop: 10, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "rgba(255,255,255,0.45)" }}>
          <T size={14} weight="semibold" color={C.onAccent}>
            “{a.reply}”
          </T>
        </View>
      )}
    </View>
  );
}

function PollView({ id, poll }: { id: string; poll: NonNullable<Post["poll"]> }) {
  const voted = poll.mine.length > 0;
  const total = Math.max(1, poll.counts.reduce((a, b) => a + b, 0));
  return (
    <View style={{ marginTop: 10, gap: 8 }}>
      {poll.options.map((o, i) => {
        const pct = Math.round((poll.counts[i] / total) * 100);
        const mine = poll.mine.includes(i);
        return (
          <Pressable
            key={i}
            onPress={() => {
              buzz("select");
              social.votePoll(id, i);
            }}
            accessibilityState={{ selected: mine }}
            style={{
              minHeight: 44,
              borderRadius: 14,
              overflow: "hidden",
              backgroundColor: C.fill,
              borderWidth: 1.5,
              borderColor: mine ? C.lime : C.glassLine,
              justifyContent: "center",
            }}
          >
            {voted && <Bar pct={pct} mine={mine} />}
            <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 8 }}>
              <T size={15} weight={mine ? "bold" : "semibold"} style={{ flex: 1 }}>
                {o}
              </T>
              {voted && (
                <Animated.View entering={FadeIn}>
                  <T size={13} weight="bold" color={mine ? C.lime : C.ink2}>
                    {pct}%
                  </T>
                </Animated.View>
              )}
            </View>
          </Pressable>
        );
      })}
      <T size={12} color={C.ink2}>
        {poll.voters} {poll.voters === 1 ? "vote" : "votes"}
        {poll.multi ? " · pick any" : ""}
      </T>
    </View>
  );
}

function Bar({ pct, mine }: { pct: number; mine: boolean }) {
  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: mine ? "rgba(193,239,98,0.22)" : "rgba(255,255,255,0.07)" }}
    />
  );
}

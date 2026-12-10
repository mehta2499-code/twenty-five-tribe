/**
 * "Bow to the champion": the season's winner(s) in your 25, once per phone in
 * the first week of the next season. Bow, and they hear about it.
 */
import { Crown } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Modal, Pressable, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { bowTo, namesLine, useChampions, type ChampPerson } from "@/lib/champion";
import { Avatar, buzz, T } from "./kit";
import { Confetti } from "./page";
import { C } from "./theme";

const GOLD = "#F7C948";

/** Mount once in the tab layout; it shows itself when there's a champion to bow to. */
export function ChampionPopup() {
  const [data, done] = useChampions();
  const [bowed, setBowed] = useState(false);
  const [fire, setFire] = useState(0);
  useEffect(() => {
    if (data?.mine) {
      setFire(1);
      buzz("success");
    }
  }, [data?.mine]);
  if (!data) return null;

  const friends = data.people.filter((p) => !p.me && !data.bowed.includes(p.id));
  const names = namesLine(friends.map((p) => p.first));
  const size = data.people.length === 1 ? 112 : data.people.length === 2 ? 88 : 68;

  const bow = () => {
    buzz("heavy");
    setBowed(true);
    setFire((n) => n + 1);
    void bowTo(
      data.season,
      friends.map((p) => p.id),
    ).catch(() => undefined);
  };

  let title: string;
  let body: string;
  if (data.mine) {
    title = "You're the champion";
    const co = data.people.filter((p) => !p.me).map((p) => p.first);
    body =
      `You topped your 25 in Season ${data.season}. The title is yours.` +
      (co.length ? ` (${namesLine(co)} topped theirs too.)` : "") +
      (data.bows > 0 ? ` ${data.bows} ${data.bows === 1 ? "person has" : "people have"} bowed already.` : " Watch them bow.");
  } else if (bowed) {
    title = "Bowed 🙇";
    body = `${names} will know. Season ${data.season + 1} is on, and the crown's up for grabs.`;
  } else {
    title = friends.length > 1 ? "Bow to the champions" : "Bow to the champion";
    body = `${names} ${friends.length === 1 ? "topped" : friends.length === 2 ? "both topped" : "all topped"} your 25 in Season ${data.season}.`;
  }

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={done}>
      <View style={{ flex: 1, backgroundColor: "rgba(10,8,16,0.9)", alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
        <View pointerEvents="none" style={{ position: "absolute", top: "18%", width: 360, height: 360, borderRadius: 180, backgroundColor: "rgba(247,201,72,0.14)" }} />
        <Animated.View entering={FadeIn.duration(300)} style={{ width: "100%", maxWidth: 380, alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
            {data.people.slice(0, 3).map((p) => (
              <Champ key={p.id} p={p} size={size} bowed={bowed && !p.me} showName={data.people.length > 1} />
            ))}
          </View>
          <T size={13} weight="semibold" color={GOLD} style={{ marginTop: 20 }}>
            Season {data.season} champion{data.people.length > 1 ? "s" : ""}
          </T>
          <T size={32} weight="extrabold" center style={{ marginTop: 4 }}>
            {title}
          </T>
          <T size={15.5} color={C.ink2} center style={{ marginTop: 10, lineHeight: 22 }}>
            {body}
          </T>
          <View style={{ alignSelf: "stretch", marginTop: 26, gap: 6 }}>
            {!data.mine && !bowed ? (
              <>
                <GoldButton label="🙇 Bow" onPress={bow} />
                <Pressable onPress={done} style={{ height: 46, alignItems: "center", justifyContent: "center" }} accessibilityRole="button">
                  <T weight="semibold" color={C.ink2}>
                    Not now
                  </T>
                </Pressable>
              </>
            ) : (
              <GoldButton label={data.mine ? "Take a bow 👑" : "Done"} onPress={done} />
            )}
          </View>
        </Animated.View>
        <Confetti fire={fire} />
      </View>
    </Modal>
  );
}

function Champ({ p, size, bowed, showName }: { p: ChampPerson; size: number; bowed: boolean; showName: boolean }) {
  const still = useReducedMotion();
  const float = useSharedValue(0);
  const pop = useSharedValue(1);
  useEffect(() => {
    if (!still) float.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
  }, [still, float]);
  useEffect(() => {
    if (bowed && !still) pop.value = withSequence(withTiming(1.14, { duration: 180 }), withSpring(1, { damping: 8 }));
  }, [bowed, still, pop]);
  const crown = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 * float.value }, { rotate: `${-4 + 8 * float.value}deg` }],
  }));
  const face = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  return (
    <View style={{ alignItems: "center" }}>
      <Animated.View style={[{ marginBottom: -6, zIndex: 1 }, crown]}>
        <Crown size={Math.round(size * 0.36)} color={GOLD} fill={GOLD} />
      </Animated.View>
      <Animated.View
        style={[
          { borderWidth: 3, borderColor: GOLD, borderRadius: size, padding: 2, shadowColor: GOLD, shadowOpacity: 0.6, shadowRadius: 22, shadowOffset: { width: 0, height: 0 }, elevation: 12 },
          face,
        ]}
      >
        <Avatar src={p.avatar} initials={p.initials} color={p.color} size={size} />
      </Animated.View>
      {showName && (
        <T size={13} weight="semibold" style={{ marginTop: 6 }}>
          {p.first}
        </T>
      )}
    </View>
  );
}

function GoldButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ height: 56, borderRadius: 28, backgroundColor: GOLD, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.97 : 1 }] })}
    >
      <T size={17} weight="bold" color="#17151f">
        {label}
      </T>
    </Pressable>
  );
}

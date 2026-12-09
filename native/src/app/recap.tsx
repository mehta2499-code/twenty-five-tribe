/** Monthly Drop recap: your month in Drops, a few stats, a card to share. Phone version of app.recap.tsx. */
import { Image } from "expo-image";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { VideoView, useVideoPlayer } from "expo-video";
import { Camera, ChevronLeft, ChevronRight, Flame, Heart, Timer } from "lucide-react-native";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Pressable, View } from "react-native";
import ViewShot from "react-native-view-shot";
import { calendarDay as today } from "@/lib/daily";
import { addMonths, defaultRecapMonth, isVideo, loadRecap, monthKey, monthName, type Recap } from "@/lib/drop";
import { useSocial } from "@/lib/social";
import { Button, Card, SeatMark, T } from "~/ui/kit";
import { Page, useToast } from "~/ui/page";
import { C } from "~/ui/theme";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

export default function RecapScreen() {
  const s = useSocial();
  const [month, setMonth] = useState(defaultRecapMonth);
  const [recap, setRecap] = useState<Recap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [toast, say] = useToast();
  const shot = useRef<{ capture?: () => Promise<string> } | null>(null);

  useEffect(() => {
    setRecap(null);
    setError(null);
    loadRecap(month).then(setRecap, (e: Error) => setError(e.message));
  }, [month]);

  const isCurrent = month >= monthKey(today());
  const share = async () => {
    if (!recap || !shot.current?.capture) return;
    setSharing(true);
    try {
      const uri = await shot.current.capture();
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: `My ${monthName(month)} on 25` });
      else say("Sharing isn't available here.");
    } catch {
      say("Couldn't make the image. Try again.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Page title={`${monthName(month)} recap`} sub="Your month in Drops.">
        <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Pressable onPress={() => setMonth(addMonths(month, -1))} accessibilityLabel="Previous month" hitSlop={10} style={{ padding: 8 }}>
            <ChevronLeft size={22} color={C.ink} />
          </Pressable>
          <T weight="bold">{monthName(month, true)}</T>
          <Pressable onPress={() => !isCurrent && setMonth(addMonths(month, 1))} accessibilityLabel="Next month" accessibilityState={{ disabled: isCurrent }} hitSlop={10} style={{ padding: 8, opacity: isCurrent ? 0.3 : 1 }}>
            <ChevronRight size={22} color={C.ink} />
          </Pressable>
        </View>
        {!!error && (
          <T color={C.ink2} center style={{ marginTop: 20 }}>
            {error}
          </T>
        )}
        {!recap && !error && (
          <T color={C.ink2} center style={{ marginTop: 30 }}>
            Loading…
          </T>
        )}
        {recap && (
          <>
            <ViewShot ref={shot as never} options={{ format: "png", quality: 1 }} style={{ backgroundColor: C.page, paddingHorizontal: 20, paddingVertical: 10 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                <Stat Icon={Camera} big={`${recap.days.length}`} small={`of ${recap.daysSoFar || recap.daysInMonth} days dropped`} accent />
                <Stat Icon={Flame} big={`${recap.longestStreak}`} small="day best streak" />
                <Stat Icon={Timer} big={`${recap.onTime}`} small={`on time · ${recap.late} late`} />
                <Stat Icon={Heart} big={`${recap.reactions}`} small="likes + comments" />
              </View>
              <View style={{ flexDirection: "row", marginTop: 18 }}>
                {WEEK.map((d, i) => (
                  <T key={i} size={11} color={C.ink2} center style={{ flex: 1 }}>
                    {d}
                  </T>
                ))}
              </View>
              <Calendar recap={recap} />
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14 }}>
                <SeatMark size={22} />
                <T size={12} weight="bold" color={C.ink2}>
                  {s.me?.name.split(" ")[0] ?? "Me"} · {monthName(month, true)} · the25.world
                </T>
              </View>
            </ViewShot>

            {recap.best && recap.best.likes + recap.best.comments > 0 && (
              <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
                <T weight="extrabold" size={18}>
                  Your most-loved Drop
                </T>
                <Card style={{ padding: 0, overflow: "hidden", marginTop: 10 }}>
                  {isVideo(recap.best.image) ? <Loop uri={recap.best.image} /> : <Image source={{ uri: recap.best.image }} style={{ width: "100%", aspectRatio: 3 / 4 }} contentFit="cover" />}
                  <T size={13} color={C.ink2} style={{ padding: 12 }}>
                    {new Date(`${recap.best.day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}
                    {recap.best.caption ? ` · ${recap.best.caption}` : ""} · ❤️ {recap.best.likes} · 💬 {recap.best.comments}
                  </T>
                </Card>
              </View>
            )}

            {recap.days.length > 0 ? (
              <Button title={sharing ? "Making your card…" : "Share my recap"} busy={sharing} onPress={() => void share()} style={{ marginHorizontal: 20, marginTop: 22 }} />
            ) : (
              <Pressable onPress={() => router.navigate("/drop")} style={{ marginTop: 24 }}>
                <T color={C.ink2} center>
                  No Drops this month. <T color={C.lime}>Catch the next one</T>
                </T>
              </Pressable>
            )}
          </>
        )}
      </Page>
      {toast}
    </View>
  );
}

function Loop({ uri }: { uri: string }) {
  const p = useVideoPlayer(uri, (pl) => {
    pl.loop = true;
    pl.muted = true;
    pl.play();
  });
  return <VideoView player={p} style={{ width: "100%", aspectRatio: 3 / 4 }} nativeControls={false} contentFit="cover" />;
}

function Stat({ Icon, big, small, accent }: { Icon: ComponentType<{ size?: number; color?: string }>; big: string; small: string; accent?: boolean }) {
  return (
    <Card style={{ width: "47%", flexGrow: 1, padding: 14 }}>
      <Icon size={18} color={accent ? C.lime : C.ink2} />
      <T weight="chalk" size={30} color={accent ? C.lime : C.ink} style={{ marginTop: 6 }}>
        {big}
      </T>
      <T size={12.5} color={C.ink2}>
        {small}
      </T>
    </Card>
  );
}

function Calendar({ recap }: { recap: Recap }) {
  const [y, m] = recap.month.split("-").map(Number);
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const byDay = new Map(recap.days.map((d) => [Number(d.day.slice(8, 10)), d]));
  const cells: (number | null)[] = [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: recap.daysInMonth }, (_, i) => i + 1)];
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6 }}>
      {cells.map((n, i) => {
        const d = n ? byDay.get(n) : undefined;
        const future = !!n && recap.daysSoFar > 0 && n > recap.daysSoFar;
        return (
          <View key={i} style={{ width: `${100 / 7}%`, padding: 3 }}>
            {n ? (
              <View
                style={{
                  aspectRatio: 1,
                  borderRadius: 10,
                  backgroundColor: C.fill,
                  overflow: "hidden",
                  opacity: future ? 0.35 : 1,
                  borderWidth: d && d.late > 0 ? 2 : 0,
                  borderColor: C.sun,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {d?.image && !isVideo(d.image) ? (
                  <Image source={{ uri: d.image }} style={{ position: "absolute", inset: 0 }} contentFit="cover" />
                ) : d ? (
                  <View style={{ position: "absolute", inset: 0, backgroundColor: C.lime, opacity: 0.5 }} />
                ) : null}
                <T size={10} weight="bold" color={d ? "#fff" : C.ink2} style={{ textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 3 }}>
                  {n}
                </T>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

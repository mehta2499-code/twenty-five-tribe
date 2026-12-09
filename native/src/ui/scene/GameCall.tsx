/**
 * A game call on a Scene: "Who's up for Ludo?". Join, leave, or (yours) start
 * it; the game itself opens in the game room. Once it's over it becomes a
 * roast of whoever lost. Phone version of GameCallCard.tsx.
 */
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { CALL_GAMES, joinCall, leaveCall, roastLine, startCall } from "@/lib/gameCalls";
import { TRIVIA_PACKS } from "@/lib/data";
import { _get, friendById, type GameCall, type Person } from "@/lib/social";
import { personOf } from "~/lib/people";
import { Avatar, buzz, T } from "../kit";
import { C } from "../theme";

const CALL_HOURS = 12;
const EMOJI: Record<string, string> = { ludo: "🎲", trivia: "🧠", connect4: "🔴", chess: "♟️", penfight: "🖊️" };

export function GameCallCard({ postId, call, mine, at }: { postId: string; call: GameCall; mine: boolean; at: number }) {
  const [busy, setBusy] = useState(false);
  const g = CALL_GAMES[call.kind];
  const n = call.joined.length;
  const full = n >= call.spots;
  const inIt = call.joined.includes("me");
  const over = !call.gameId && Date.now() - at > CALL_HOURS * 3600_000;
  const open = (id: string) => router.push({ pathname: "/room", params: { path: `/app/play/${id}` } });

  const run = async (fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    buzz("light");
    try {
      await fn();
    } catch (e) {
      Alert.alert("Couldn't do that", (e as Error).message);
    }
    setBusy(false);
  };
  const start = () =>
    run(async () => {
      const people = call.joined.map((id): Person => {
        const f = friendById(id);
        if (f) return f;
        const p = personOf(id);
        return { id, name: p.name, initials: p.initials, avatar: p.avatar ?? "" } as Person;
      });
      open(await startCall(postId, call, people));
    });

  let action: { label: string; onPress?: () => void; primary?: boolean } = { label: "" };
  if (call.gameId) action = mine || inIt ? { label: "Open game", onPress: () => open(call.gameId!), primary: true } : { label: "Game's on" };
  else if (over) action = { label: "Ended" };
  else if (mine) action = n ? { label: "Start game", onPress: () => void start(), primary: true } : { label: "Waiting for people…" };
  else if (inIt) action = { label: "Leave", onPress: () => void run(() => leaveCall(postId)) };
  else if (full) action = { label: "Full" };
  else action = { label: "I'm in", onPress: () => void run(() => joinCall(postId)), primary: true };

  const spotsLeft = Math.max(0, call.spots - n);
  const topic = call.pack ? TRIVIA_PACKS.find((p) => p.id === call.pack)?.name : undefined;
  const title = topic ? `${g.name} · ${topic}` : g.name;

  if (call.result) {
    const meId = _get().me?.id;
    const who = (id: string) => personOf(id === meId ? "me" : id);
    const first = (id: string) => (id === meId ? "You" : who(id).name.split(" ")[0]);
    const w = who(call.result.winner);
    return (
      <View style={{ marginTop: 10, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: C.edge, backgroundColor: "rgba(247,201,72,0.16)" }}>
        <T size={12} weight="black" color={C.sun} style={{ letterSpacing: 0.8, textTransform: "uppercase" }}>
          {title} · game over
        </T>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 14, marginTop: 10 }}>
          <View style={{ alignItems: "center" }}>
            <T size={22}>👑</T>
            <Avatar src={w.avatar} initials={w.initials} color={w.color} size={56} />
            <T size={13} weight="bold" style={{ marginTop: 4 }}>
              {first(call.result.winner)}
            </T>
          </View>
          {call.result.losers.slice(0, 4).map((id) => {
            const p = who(id);
            return (
              <View key={id} style={{ alignItems: "center", opacity: 0.75 }}>
                <T size={18}>💀</T>
                <Avatar src={p.avatar} initials={p.initials} color={p.color} size={40} />
              </View>
            );
          })}
        </View>
        <T weight="bold" style={{ marginTop: 10, lineHeight: 21 }}>
          {roastLine(postId, g.name, first(call.result.winner), call.result.losers.map(first))}
        </T>
      </View>
    );
  }

  return (
    <View style={{ marginTop: 10, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.fill, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: C.fill2, alignItems: "center", justifyContent: "center" }}>
        <T size={28}>{EMOJI[call.kind] ?? "🎮"}</T>
      </View>
      <View style={{ flex: 1 }}>
        <T weight="extrabold">{title}</T>
        <T size={12.5} color={C.ink2}>
          {call.gameId ? "Playing now" : over ? "This call has ended" : spotsLeft ? `${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left · ${n} in` : "Full · waiting to start"}
        </T>
        {n > 0 && (
          <View style={{ flexDirection: "row", marginTop: 6 }}>
            {call.joined.slice(0, 5).map((id, i) => {
              const p = personOf(id);
              return (
                <View key={id} style={{ marginLeft: i ? -6 : 0, borderRadius: 99, borderWidth: 2, borderColor: C.page }}>
                  <Avatar src={p.avatar} initials={p.initials} color={p.color} size={24} />
                </View>
              );
            })}
          </View>
        )}
      </View>
      <Pressable
        onPress={action.onPress}
        disabled={!action.onPress || busy}
        accessibilityRole="button"
        style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 99, alignItems: "center", justifyContent: "center", backgroundColor: action.primary ? C.lime : "transparent", borderWidth: action.primary ? 0 : 1, borderColor: C.line, opacity: busy ? 0.6 : 1 }}
      >
        <T size={14} weight="bold" color={action.primary ? C.onAccent : C.ink2}>
          {busy ? "…" : action.label}
        </T>
      </Pressable>
    </View>
  );
}

/**
 * Game calls in Scenes: post "Who's up for Ludo?", people from your 25 tap
 * Join, and you start the game with whoever's in.
 */
import { supabase } from "@/integrations/supabase/client";
import { _get, _set, type CallKind, type GameCall, type Person } from "@/lib/social";
import {
  inviteToDuel,
  startChess,
  startConnect4,
  startLudo,
  startPenFight,
  startTriviaChallenge,
} from "@/lib/games";
import { TRIVIA_PACKS } from "@/lib/data";
import { thisWeekIds } from "@/lib/triviaWeeks";
import { track } from "@/lib/track";

export const CALL_GAMES: Record<
  CallKind,
  { name: string; art: string; max: number; line: string }
> = {
  ludo: { name: "Ludo", art: "ludo", max: 3, line: "Who's up for Ludo? 🎲" },
  trivia: { name: "Trivia", art: "trivia", max: 1, line: "Trivia duel, anyone? 🧠" },
  connect4: { name: "Connect 4", art: "connect4", max: 1, line: "Connect 4, who's in? 🔴🟡" },
  chess: { name: "Chess", art: "chess", max: 1, line: "Anyone for chess? ♟️" },
  penfight: { name: "Pen fight", art: "penfight", max: 5, line: "Pen fight, who's in? 🖊️" },
};

const live = () => _get().mode === "live";
const setCall = (postId: string, fn: (c: GameCall) => GameCall) =>
  _set((s) => ({
    ...s,
    posts: s.posts.map((p) => (p.id === postId && p.call ? { ...p, call: fn(p.call) } : p)),
  }));

export async function joinCall(postId: string) {
  setCall(postId, (c) => ({ ...c, joined: [...c.joined.filter((x) => x !== "me"), "me"] }));
  if (!live()) return;
  const me = _get().me!.id;
  const { error } = await supabase
    .from("post_game_joins" as never)
    .insert({ post_id: postId, user_id: me } as never);
  if (error) {
    setCall(postId, (c) => ({ ...c, joined: c.joined.filter((x) => x !== "me") }));
    throw new Error(error.message.replace(/^.*?: /, ""));
  }
  track("game_call_joined", {});
}

export async function leaveCall(postId: string) {
  setCall(postId, (c) => ({ ...c, joined: c.joined.filter((x) => x !== "me") }));
  if (!live()) return;
  await supabase
    .from("post_game_joins" as never)
    .delete()
    .eq("post_id" as never, postId as never)
    .eq("user_id" as never, _get().me!.id as never);
}

/** Start the game with everyone who joined. Returns the game's id. */
export async function startCall(postId: string, call: GameCall, people: Person[]) {
  if (!people.length) throw new Error("Nobody's joined yet.");
  if (!live()) throw new Error("Sign in to play.");
  let id: string;
  const one = people[0];
  switch (call.kind) {
    case "ludo":
      id = await startLudo(people.slice(0, 3));
      break;
    case "penfight":
      id = await startPenFight(people.slice(0, 5));
      break;
    case "chess":
      id = await startChess(one);
      break;
    case "connect4":
      id = await startConnect4(one);
      break;
    case "trivia": {
      const ids = thisWeekIds();
      const pack =
        TRIVIA_PACKS.find((p) => p.id === ids[Math.floor(Math.random() * ids.length)]) ??
        TRIVIA_PACKS[0];
      id = await startTriviaChallenge(pack.id, one);
      await inviteToDuel(id, one.id, pack.name);
      break;
    }
  }
  const { error } = await supabase.rpc(
    "start_game_call" as never,
    { p_post: postId, p_game: id } as never,
  );
  if (error) throw new Error(error.message);
  setCall(postId, (c) => ({ ...c, gameId: id }));
  return id;
}

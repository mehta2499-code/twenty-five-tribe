/**
 * "Bow to the champion": in the first week of a new season, everyone sees who
 * won the last one in their 25 (once per phone), and can bow. The champion
 * sees how many bowed (and gets a push for each, see season_bows).
 */
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { seasonOf } from "@/lib/daily";
import { friendById, isMutual, meView, useSocial } from "@/lib/social";

/** How many days into the new season the pop-up can still show. */
const SHOW_DAYS = 7;
const seenKey = (season: number) => `25.champ.${season}`;

export type ChampPerson = {
  id: string;
  me: boolean;
  name: string;
  first: string;
  avatar?: string;
  initials: string;
  color?: string;
};
export type Champions = {
  season: number;
  /** Champions in your 25 (you first, if you won). */
  people: ChampPerson[];
  /** You're one of them. */
  mine: boolean;
  /** Friends you've already bowed to. */
  bowed: string[];
  /** How many have bowed to you. */
  bows: number;
};

const seen = (season: number) => {
  try {
    return localStorage.getItem(seenKey(season)) === "1";
  } catch {
    return true;
  }
};

function personOf(id: string, me: string): ChampPerson {
  if (id === me) {
    const v = meView();
    return {
      id,
      me: true,
      name: "You",
      first: "You",
      avatar: v.avatar || undefined,
      initials: v.initials,
    };
  }
  const f = friendById(id);
  return {
    id,
    me: false,
    name: f?.name ?? "Someone",
    first: f?.name.split(" ")[0] ?? "Someone",
    avatar: f?.avatar || undefined,
    initials: f?.initials ?? "?",
    color: f?.color,
  };
}

/** The pop-up's data, or null when there's nothing to show. Call `done` when it closes. */
export function useChampions(): [Champions | null, () => void] {
  const s = useSocial();
  const [data, setData] = useState<Champions | null>(null);
  const now = seasonOf();
  const season = now.n - 1;
  const me = s.me?.id;
  const friends = s.people.filter(isMutual).map((p) => p.id);
  const key = friends.join(",");

  useEffect(() => {
    if (s.mode !== "live" || !me || season < 1 || now.dayNo > SHOW_DAYS || seen(season)) return;
    let alive = true;
    void (async () => {
      const mine = new Set([me, ...friends]);
      const { data: rows } = await supabase
        .from("season_winners" as never)
        .select("user_id, points")
        .eq("season" as never, season as never);
      const won = ((rows as { user_id: string; points: number }[] | null) ?? [])
        .filter((r) => mine.has(r.user_id))
        .sort((a, b) => (a.user_id === me ? -1 : b.user_id === me ? 1 : b.points - a.points))
        .map((r) => r.user_id);
      if (!alive || !won.length) return;
      const { data: bowRows } = await supabase
        .from("season_bows" as never)
        .select("champion, fan")
        .eq("season" as never, season as never);
      const list = (bowRows as { champion: string; fan: string }[] | null) ?? [];
      const bowed = list.filter((b) => b.fan === me).map((b) => b.champion);
      const others = won.filter((id) => id !== me);
      // Already bowed to everyone (on another phone): nothing new to show.
      if (!won.includes(me) && others.every((id) => bowed.includes(id))) return;
      if (!alive) return;
      setData({
        season,
        people: won.map((id) => personOf(id, me)),
        mine: won.includes(me),
        bowed,
        bows: list.filter((b) => b.champion === me).length,
      });
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.mode, me, season, key]);

  const done = useCallback(() => {
    if (data) {
      try {
        localStorage.setItem(seenKey(data.season), "1");
      } catch {
        // ignore
      }
    }
    setData(null);
  }, [data]);
  return [data, done];
}

/** Bow to these champions (friends only; already-bowed ones are skipped by the database). */
export async function bowTo(season: number, champions: string[]) {
  const me = (await supabase.auth.getUser()).data.user?.id;
  if (!me || !champions.length) return;
  await supabase
    .from("season_bows" as never)
    .upsert(champions.map((c) => ({ season, champion: c, fan: me })) as never, {
      onConflict: "season,champion,fan",
      ignoreDuplicates: true,
    });
}

/** "Asha", "Asha and Ravi", "Asha, Ravi and Meera". */
export function namesLine(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

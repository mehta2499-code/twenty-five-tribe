/**
 * The season on the Games page: a summary card (top 3, your place, the gap)
 * and the full board. Points come from the daily games only (from Season 2, the
 * arcade game and Deep Cut); live games with your 25 don't count.
 */
import { BigNum, Blocks, Kicker, ON_PASTEL, PASTEL } from "@/components/Pastel";
import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Ico } from "@/components/Ico";
import { Leaderboard, withRanks, type LeaderRow } from "@/components/Leaderboard";
import { wordDay } from "@/components/DayResults";
import { friendById, meView, useSocial } from "@/lib/social";
import {
  SEASON_DAYS,
  addDays,
  dayRanking,
  seasonOf,
  today,
  tuneRanking,
  cutRanking,
  useDaily,
} from "@/lib/daily";
import { Avatar } from "@/components/Avatar";
import { track } from "@/lib/track";
import { Sheet } from "@/components/SocialUI";
import { GemChip } from "@/components/GemWallet";
import { Crown } from "lucide-react";

function person(id: string) {
  if (id === "me") {
    const v = meView();
    return { name: "You", avatar: v.avatar, initials: v.initials, color: undefined };
  }
  const f = friendById(id);
  return {
    name: f?.name.split(" ")[0] ?? "Someone",
    avatar: f?.avatar || undefined,
    initials: f?.initials ?? "?",
    color: f?.color,
  };
}

/** Days in a row you've played the daily game, counting back from today (or yesterday). */
function playStreak(board: Record<string, Record<string, number[]>>) {
  let day = today();
  if (!board[day]?.me?.length) day = addDays(day, -1);
  let n = 0;
  while (board[day]?.me?.length) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Last season's champion(s) among you and your 25. */
function useLastChamps(season: number) {
  const s = useSocial();
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    if (season < 2 || s.mode !== "live" || !s.me) return;
    let alive = true;
    const me = s.me.id;
    void supabase
      .from("season_winners" as never)
      .select("user_id")
      .eq("season" as never, (season - 1) as never)
      .then(({ data }) => {
        if (!alive) return;
        const mine = new Set([me, ...s.people.filter((p) => p.mutual !== false).map((p) => p.id)]);
        setIds(
          ((data as { user_id: string }[] | null) ?? [])
            .map((r) => r.user_id)
            .filter((id) => mine.has(id))
            .map((id) => (id === me ? "me" : id)),
        );
      });
    return () => {
      alive = false;
    };
  }, [season, s.mode, s.me?.id, s.people.length]);
  return ids;
}

/** Season header: which season, how far in, and last season's champ. */
function SeasonBanner({
  season,
  champs,
}: {
  season: ReturnType<typeof seasonOf>;
  champs: string[];
}) {
  const pct = Math.round((season.dayNo / SEASON_DAYS) * 100);
  return (
    <div
      className="mt-5 rounded-[24px] p-4 relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 85% 10%, rgba(247,201,72,0.35), transparent 50%), linear-gradient(150deg, #3A2A6E, #1B1730)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <p className="label-caps" style={{ color: "#F7C948" }}>
        Season {season.n}
      </p>
      <p className="display mt-1" style={{ fontSize: 26, lineHeight: 1.05 }}>
        Day {season.dayNo} of {SEASON_DAYS}
      </p>
      <div
        className="mt-3 h-2.5 rounded-full overflow-hidden"
        style={{ background: "rgba(255,255,255,0.12)" }}
        role="progressbar"
        aria-valuenow={season.dayNo}
        aria-valuemin={1}
        aria-valuemax={SEASON_DAYS}
      >
        <span
          className="block h-full rounded-full"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg, #F7C948, #F27DA6)" }}
        />
      </div>
      <p className="meta mt-2.5" style={{ fontSize: 13 }}>
        {season.left === 0
          ? "Last day. Whoever's on top at midnight takes the title."
          : `${season.left} day${season.left === 1 ? "" : "s"} left. Top of your 25 wins the Season ${season.n} title.${season.n >= 2 ? " The arcade game and Deep Cut count. Word Up and Name That Tune earn gems." : ""}`}
      </p>
      {champs.length > 0 && (
        <div className="mt-3 flex items-center gap-2.5">
          <span className="flex -space-x-2">
            {champs.slice(0, 3).map((id) => {
              const p = person(id);
              return (
                <span key={id} className="rounded-full" style={{ border: "2px solid #F7C948" }}>
                  <Avatar src={p.avatar} initials={p.initials} color={p.color} size={28} />
                </span>
              );
            })}
          </span>
          <span className="font-semibold" style={{ fontSize: 13.5 }}>
            <Crown
              size={14}
              aria-hidden="true"
              className="inline -mt-0.5 mr-1"
              style={{ color: "#F7C948", fill: "#F7C948" }}
            />
            Season {season.n - 1} champ: {champs.map((id) => person(id).name).join(" & ")}
          </span>
        </div>
      )}
    </div>
  );
}

/** This season's standings among you and your 25 (arcade game and Deep Cut; all games in Season 1). */
function useSeasonRows() {
  const d = useDaily();
  const day = today();
  const season = seasonOf(day);
  const totals: Record<string, number> = {};
  const add = (id: string, n: number) => (totals[id] = (totals[id] ?? 0) + n);
  for (let k = season.start; k <= day; k = addDays(k, 1)) {
    for (const r of dayRanking(d, k)) add(r.id, r.points);
    for (const r of cutRanking(d, k)) add(r.id, r.points);
    // Season 1 counted every daily game; from Season 2 only the arcade game
    // and Deep Cut do. Word Up and Name That Tune still earn gems.
    if (season.n < 2) {
      for (const [id, w] of Object.entries(wordDay(d.words[k], d.points?.[k]?.word)))
        add(id, w.points);
      for (const r of tuneRanking(d, k)) add(r.id, r.points);
    }
  }
  const sorted = Object.entries(totals)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const rows: LeaderRow[] = withRanks(sorted, ([, n]) => n).map(({ r: [id, n], rank }) => ({
    id,
    rank,
    value: n,
    link: true,
    me: id === "me",
    ...person(id),
  }));
  // Your points on each of the last 7 days of the season, for the little chart.
  const days: { day: string; n: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const k = addDays(day, -i);
    if (k < season.start) continue;
    const n =
      (dayRanking(d, k).find((r) => r.id === "me")?.points ?? 0) +
      (cutRanking(d, k).find((r) => r.id === "me")?.points ?? 0);
    days.push({ day: k, n });
  }
  return { season, rows, streak: playStreak(d.board), days };
}

/** Your season points, place and play streak (for Profile). */
export function useMySeason() {
  const { season, rows, streak } = useSeasonRows();
  const me = rows.find((r) => r.me);
  return { season: season.n, points: me ? Number(me.value) : 0, rank: me?.rank ?? null, streak };
}

/**
 * Games home: the season at a glance (top 3, your place, the gap). Tap for
 * the full board.
 */
export function SeasonCard() {
  const { season, rows, streak, days } = useSeasonRows();
  const champs = useLastChamps(season.n);
  const [open, setOpen] = useState(false);
  const me = rows.find((r) => r.me);
  const ahead = me ? [...rows].reverse().find((r) => r.rank < me.rank) : undefined;
  const gap = me && ahead ? Number(ahead.value) - Number(me.value) : 0;
  const [a, b, c] = rows;
  return (
    <section className="px-5 mt-7" aria-label="Season">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <h2 className="display" style={{ fontSize: 19 }}>
          Season {season.n}
        </h2>
        <GemChip />
      </div>
      <button
        onClick={() => {
          setOpen(true);
          track("leaderboard_viewed", { board: "season" });
        }}
        className="w-full text-left rounded-[28px] p-[18px] active:scale-[0.99] transition-transform"
        style={{ background: PASTEL.sky, color: ON_PASTEL }}
        aria-label="Season board"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Kicker>Your season</Kicker>
            <BigNum size={50} style={{ marginTop: 8 }}>
              {me ? me.value : 0}
            </BigNum>
            <p className="font-bold mt-1.5" style={{ fontSize: 13.5, opacity: 0.72 }}>
              {!me
                ? "Play today to get on the board."
                : me.rank === 1
                  ? "points · 1st in your 25"
                  : `points · ${ordinalOf(me.rank)}${ahead ? `, ${gap} behind ${ahead.name}` : ""}`}
            </p>
          </div>
          <DayBars days={days} />
        </div>
        <div className="mt-4">
          <Blocks
            on={season.dayNo}
            total={SEASON_DAYS}
            height={14}
            label={`Day ${season.dayNo} of ${SEASON_DAYS}`}
          />
          <div
            className="flex justify-between mt-1.5 font-bold"
            style={{ fontSize: 12, opacity: 0.65 }}
          >
            <span>
              Day {season.dayNo} of {SEASON_DAYS}
            </span>
            <span>{SEASON_DAYS - season.dayNo} days left</span>
          </div>
        </div>
        {rows.length > 0 && (
          <div
            className="mt-3.5 rounded-[18px] px-3 py-2 flex items-center gap-2"
            style={{ background: "rgba(23,21,31,0.09)" }}
          >
            {[a, b, c].filter(Boolean).map((r, i) => (
              <span key={r!.id} className="flex items-center gap-1.5 min-w-0">
                <Avatar src={r!.avatar} initials={r!.initials} color={r!.color} size={26} />
                <span className="font-extrabold truncate" style={{ fontSize: 12.5, maxWidth: 62 }}>
                  {["🥇", "🥈", "🥉"][i]} {r!.me ? "You" : r!.name}
                </span>
              </span>
            ))}
            <span className="ml-auto shrink-0 font-extrabold" style={{ fontSize: 12.5 }}>
              Board ›
            </span>
          </div>
        )}
      </button>
      {open && (
        <div className="relative z-[70]">
          <Sheet title={`Season ${season.n}`} onClose={() => setOpen(false)}>
            <div className="-mt-5">
              <SeasonBanner season={season} champs={champs} />
            </div>
            {rows.length > 0 && (
              <div className="mt-6">
                <Leaderboard rows={rows} />
              </div>
            )}
            <p className="meta mt-4 text-center" style={{ fontSize: 12.5, lineHeight: 1.45 }}>
              Each daily game earns 2 to 10 points, by how you did against everyone on 25 who played
              it that day. So points are the same whoever's table you look at.
            </p>
            {streak > 0 && (
              <p className="text-center mt-6 font-extrabold" style={{ fontSize: 14 }}>
                <Ico i={Flame} size={15} /> Day {streak} of playing in a row
              </p>
            )}
            <p className="text-center meta mt-4 pb-4">
              Points from today's game and Deep Cut. Only your mutual 25 see your scores.
            </p>
          </Sheet>
        </div>
      )}
    </section>
  );
}

/** Your points day by day (today darker), like a little bar chart. */
function DayBars({ days }: { days: { day: string; n: number }[] }) {
  if (!days.length) return null;
  const max = Math.max(1, ...days.map((d) => d.n));
  return (
    <div
      className="flex items-end gap-[5px] shrink-0"
      style={{ height: 84 }}
      role="img"
      aria-label={`Your points, last ${days.length} days: ${days.map((d) => d.n).join(", ")}`}
    >
      {days.map((d, i) => {
        const last = i === days.length - 1;
        return (
          <span key={d.day} className="flex flex-col items-center justify-end h-full gap-1">
            {last && d.n > 0 && (
              <span className="font-extrabold tabular-nums" style={{ fontSize: 10.5 }}>
                {d.n}
              </span>
            )}
            <span
              className="block rounded-[6px]"
              style={{
                width: 14,
                height: `${Math.max(8, (d.n / max) * (last ? 66 : 72))}%`,
                background: last ? "#1F3F9A" : "rgba(23,21,31,0.22)",
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

const ordinalOf = (n: number) =>
  `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

/**
 * The season on the Games page: a summary card (top 3, your place, the gap)
 * and the full board. Points come from the daily games only (from Season 2, the
 * arcade game and Deep Cut); live games with your 25 don't count.
 */
import { BigNum, Blocks, Kicker, ON_PASTEL, PASTEL } from "@/components/Pastel";
import { useEffect, useState } from "react";
import { useChristmas } from "@/lib/christmas";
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
  return { season, rows, streak: playStreak(d.board) };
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
  const { season, rows, streak } = useSeasonRows();
  const champs = useLastChamps(season.n);
  const [open, setOpen] = useState(false);
  const xmas = useChristmas();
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
        <div>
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
          <div className="mt-4 rounded-[20px] p-2" style={{ background: "rgba(255,255,255,0.42)" }}>
            <ol aria-label="Top 3 in your 25">
              {[a, b, c].filter(Boolean).map((r, i) => (
                <li
                  key={r!.id}
                  className="flex items-center gap-2.5 rounded-[14px] px-2 py-1.5"
                  style={{ background: r!.me ? "rgba(23,21,31,0.08)" : undefined }}
                >
                  <span
                    className="display tabular-nums text-center shrink-0"
                    style={{ fontSize: 20, width: 22 }}
                    aria-label={`${ordinalOf(i + 1)}:`}
                  >
                    {i + 1}
                  </span>
                  <Avatar src={r!.avatar} initials={r!.initials} color={r!.color} size={32} />
                  <span className="flex-1 min-w-0 font-extrabold truncate" style={{ fontSize: 15 }}>
                    {r!.me ? "You" : r!.name}
                  </span>
                  {xmas ? (
                    // Christmas Day: a gift box for each of the top three, a star on first.
                    <span aria-hidden="true" className="relative shrink-0" style={{ width: 26 }}>
                      <img
                        src={`/assets/xmas/gift_${["gold", "red", "green"][i]}.webp`}
                        alt=""
                        style={{ width: 26, height: "auto", display: "block" }}
                      />
                      {i === 0 && (
                        <img
                          src="/assets/xmas/star.webp"
                          alt=""
                          className="absolute"
                          style={{ width: 15, top: -9, right: -5 }}
                        />
                      )}
                    </span>
                  ) : (
                    <span aria-hidden="true" style={{ fontSize: 16 }}>
                      {["🥇", "🥈", "🥉"][i]}
                    </span>
                  )}
                  <span
                    className="tabular-nums font-extrabold shrink-0 text-right"
                    style={{ fontSize: 14, minWidth: 34 }}
                  >
                    {r!.value}
                  </span>
                </li>
              ))}
            </ol>
            <div
              className="mt-1 flex items-center justify-center gap-1 rounded-[14px] font-extrabold"
              style={{ minHeight: 40, fontSize: 14, background: ON_PASTEL, color: "#fff" }}
            >
              See the full board ›
            </div>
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

const ordinalOf = (n: number) =>
  `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

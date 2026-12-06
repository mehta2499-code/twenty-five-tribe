/**
 * Admin panel: "What people use". Which features, games and screens people
 * use, whether they come back to them, and what they pick, with a verdict
 * per feature (keep / grow / fix / cut). All worked out in the database
 * (admin_insights); this only shows it.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Feature = {
  key: string;
  group: string;
  users: number;
  users_prev: number;
  actions: number;
  actions_prev: number;
  person_days: number;
  users_28: number;
  last_day: string | null;
  again: number;
  returned: number;
};
type Screen = {
  screen: string;
  users: number;
  users_prev: number;
  views: number;
  minutes: number;
  avg_sec: number | null;
};
type Data = {
  generated_at: string;
  days: number;
  period: { from: string; to: string; prev_from: string; prev_to: string };
  active: number;
  active_prev: number;
  baseline_return: number;
  features: Feature[];
  screens: Screen[];
  picks: {
    trivia_packs: { name: string; n: number }[];
    scene_calls: { name: string; posted: number; started: number }[];
    poll_questions: { name: string; n: number }[];
    daily_games: { name: string; days: number; players: number; per_day: number; tries: number }[];
  };
};

const GAME: Record<string, string> = {
  "tap-rush": "Tap Rush",
  "quick-math": "Quick Maths",
  "colour-clash": "Colour Clash",
  "pair-up": "Pair Up",
  "odd-one-out": "Odd One Out",
  pattern: "Pattern Recall",
  reflex: "Reflex",
  sec25: "25 Sec",
  "tile-dash": "Tile Dash",
  "stack-up": "Stack Up",
  "arrow-swipe": "Arrow Swipe",
  "one-to-25": "1 to 25",
  rickshaw: "Rickshaw Run",
  "chai-catch": "Chai Catch",
  "hot-cold": "Hot or Cold",
  pitch: "Perfect Pitch",
  word: "Word Up",
  word_up: "Word Up",
  earworm: "Earworm",
  kachuful: "Judgement",
  judgement: "Judgement",
  trivia: "Trivia",
  ludo: "Ludo",
  imposter: "Imposter",
  chess: "Chess",
  poker: "Poker",
  connect4: "Connect 4",
  penfight: "Pen Fight",
  word_challenge: "Word challenge",
};

const LABEL: Record<string, string> = {
  drop: "Drop (first photo)",
  drop_second: "Second Drop",
  drop_like: "Likes on Drops",
  drop_comment: "Comments on Drops",
  scene_photo: "Photo scene",
  scene_video: "Video scene",
  scene_text: "Text scene",
  scene_poll: "Poll scene",
  scene_roast: "Roast",
  scene_game_call: "Game call post",
  scene_like: "Likes on scenes",
  scene_comment: "Comments on scenes",
  scene_poll_vote: "Votes on scene polls",
  game_call_join: "Joined a game call",
  chat_message: "Chat messages (1:1)",
  chat_share: "Shared into a chat",
  blink: "Blinks sent",
  blink_reply: "Replies to Blinks",
  group_message: "Group messages",
  group_poll: "Group polls",
  group_poll_vote: "Votes on group polls",
  reaction: "Message reactions",
  seat: "Seated someone",
  vibe_quiz: "Vibe quiz (guessing)",
  weekly_poll: "Weekly polls",
  birthday_card: "Birthday cards",
  profile_song: "Profile song",
};

/** Features that should show up even with no use at all (to spot dead ones). */
const CATALOG: [string, string][] = [
  ...Object.keys(LABEL).map((k): [string, string] => [
    k,
    k.startsWith("drop")
      ? "Drops"
      : k.startsWith("scene") || k === "game_call_join"
        ? "Scenes"
        : ["seat", "vibe_quiz", "weekly_poll", "birthday_card", "profile_song"].includes(k)
          ? "Circle"
          : "Chats",
  ]),
  ...[
    "kachuful",
    "trivia",
    "word",
    "ludo",
    "imposter",
    "chess",
    "poker",
    "earworm",
    "connect4",
    "penfight",
  ].map((k): [string, string] => [`online:${k}`, "Games with friends"]),
];

const SCREEN: Record<string, string> = {
  home: "Home",
  feed: "Scenes",
  drop: "Drop",
  chats: "Chats list",
  chat: "A chat",
  group: "A group chat",
  games: "Games",
  arcade: "Arcade",
  play: "In a game",
  polls: "Weekly polls",
  people: "People",
  profile: "Profile",
  activity: "Activity",
  recap: "Recap",
  card: "Birthday card",
  seat: "Someone's page",
  privacy: "Privacy",
  "scenes/new": "New scene",
};

const pretty = (s: string) => s.replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function labelOf(key: string) {
  if (LABEL[key]) return LABEL[key];
  const [kind, id] = key.split(":");
  const name = GAME[id] ?? pretty(id ?? key);
  if (kind === "daily") return name;
  if (kind === "online") return name;
  if (kind === "solo") return `${name} (vs bots / solo)`;
  if (kind === "arcade") return `${name} (arcade)`;
  return pretty(key);
}

type Verdict = { text: string; color: string; why: string; rank: number };
function verdictOf(f: Feature, active: number): Verdict {
  const share = active ? f.users / active : 0;
  const repeat = f.users_prev ? f.again / f.users_prev : null;
  if (f.users_28 === 0)
    return {
      text: "Unused",
      color: "var(--pink)",
      why: "Nobody used it in 28 days. Candidate to remove.",
      rank: 0,
    };
  if (f.users < 3 && f.users_prev < 3)
    return {
      text: "Too few",
      color: "var(--ink-3)",
      why: "Fewer than 3 people both periods. Read it as a hint, not a verdict.",
      rank: 6,
    };
  if (f.users_prev >= 3 && f.users <= f.users_prev * 0.7)
    return {
      text: "Fading",
      color: "var(--pink)",
      why: "At least 30% fewer people than the period before.",
      rank: 1,
    };
  if (share >= 0.3 && (repeat ?? 0) >= 0.5)
    return {
      text: "Loved",
      color: "var(--lime)",
      why: "Used by 30%+ of active people, and half come back to it.",
      rank: 4,
    };
  if ((repeat ?? 0) >= 0.6)
    return {
      text: "Niche, loved",
      color: "var(--lime)",
      why: "Not many use it, but most who do use it again.",
      rank: 3,
    };
  if (f.users >= f.users_prev * 1.25 && f.users - f.users_prev >= 2)
    return {
      text: "Growing",
      color: "var(--sky)",
      why: "At least 25% more people than the period before.",
      rank: 5,
    };
  if (share < 0.1)
    return {
      text: "Barely used",
      color: "rgb(245,158,11)",
      why: "Under 10% of active people. Fix it, promote it, or cut it.",
      rank: 2,
    };
  return { text: "Steady", color: "var(--ink-3)", why: "No big change.", rank: 5 };
}

const pc = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);
const GROUPS = [
  "All",
  "Drops",
  "Scenes",
  "Chats",
  "Circle",
  "Daily games",
  "Games with friends",
  "Solo games",
];

function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full p-0.5" style={{ background: "var(--fill)" }}>
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          onClick={() => onChange(v)}
          className="px-3 min-h-[32px] rounded-full text-[13px] font-bold"
          style={
            v === value ? { background: "var(--lime)", color: "#121019" } : { color: "inherit" }
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Delta({ now, prev }: { now: number; prev: number }) {
  const d = now - prev;
  if (!prev && !now) return null;
  if (d === 0) return <span className="meta"> ·=</span>;
  return (
    <span style={{ color: d > 0 ? "rgb(16,185,129)" : "var(--pink)", fontSize: 11.5 }}>
      {" "}
      {d > 0 ? "▲" : "▼"}
      {Math.abs(d)}
    </span>
  );
}

export function AdminInsights({ refresh }: { refresh: string }) {
  const [days, setDays] = useState<7 | 28>(7);
  const [group, setGroup] = useState("All");
  const [showUnused, setShowUnused] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    const { data: d, error: e } = await supabase.rpc(
      "admin_insights" as never,
      { p_days: days } as never,
    );
    setError(!!e);
    if (!e) setData(d as Data);
  }, [days]);
  useEffect(() => void load(), [load, refresh]);

  const rows = useMemo(() => {
    if (!data) return [];
    const have = new Set(data.features.map((f) => f.key));
    const empty = (key: string, g: string): Feature => ({
      key,
      group: g,
      users: 0,
      users_prev: 0,
      actions: 0,
      actions_prev: 0,
      person_days: 0,
      users_28: 0,
      last_day: null,
      again: 0,
      returned: 0,
    });
    return [
      ...data.features,
      ...CATALOG.filter(([k]) => !have.has(k)).map(([k, g]) => empty(k, g)),
    ].map((f) => ({ f, v: verdictOf(f, data.active) }));
  }, [data]);

  if (error)
    return (
      <section className="mt-8">
        <h2 className="heading" style={{ fontSize: 20 }}>
          What people use
        </h2>
        <p className="card p-4 meta mt-3">Couldn't load this. Try Refresh.</p>
      </section>
    );
  if (!data) return <section className="mt-8 card p-4 meta">Loading what people use…</section>;

  const base = pc(data.baseline_return, data.active_prev);
  const shown = rows
    .filter((r) => group === "All" || r.f.group === group)
    .filter((r) => showUnused || r.f.users_28 > 0)
    .sort((a, b) => b.f.users - a.f.users || b.f.users_28 - a.f.users_28);
  const loved = rows
    .filter((r) => r.v.text === "Loved" || r.v.text === "Niche, loved")
    .sort((a, b) => b.f.users - a.f.users)
    .slice(0, 6);
  const fix = rows
    .filter((r) => r.v.text === "Fading" || r.v.text === "Barely used")
    .sort((a, b) => a.v.rank - b.v.rank || b.f.users_prev - a.f.users_prev)
    .slice(0, 8);
  const unused = rows.filter((r) => r.v.text === "Unused");
  const period = `${data.days === 7 ? "this week" : "these 4 weeks"}`;

  return (
    <>
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="heading" style={{ fontSize: 20 }}>
              What people use
            </h2>
            <p className="meta mt-0.5">
              Last {data.days} full days vs the {data.days} before · {data.active} people active
              {base !== null && ` · ${base}% of last period's people came back`}
            </p>
          </div>
          <Seg
            value={days}
            options={[
              [7, "7 days"],
              [28, "28 days"],
            ]}
            onChange={setDays}
          />
        </div>

        {/* The short version */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Summary
            title="Keep & build on"
            color="var(--lime)"
            empty="Nothing clear yet."
            items={loved.map((r) => [
              labelOf(r.f.key),
              `${pc(r.f.users, data.active) ?? 0}% use it · ${pc(r.f.again, r.f.users_prev) ?? 0}% again`,
            ])}
          />
          <Summary
            title="Fix or rethink"
            color="rgb(245,158,11)"
            empty="Nothing fading."
            items={fix.map((r) => [
              labelOf(r.f.key),
              r.v.text === "Fading"
                ? `${r.f.users_prev} → ${r.f.users} people`
                : `${r.f.users} people ${period}`,
            ])}
          />
          <div className="card p-4" style={{ borderColor: "var(--pink)" }}>
            <p className="font-extrabold" style={{ color: "var(--pink)" }}>
              Unused in 28 days
            </p>
            {unused.length === 0 ? (
              <p className="meta mt-1">Everything got used.</p>
            ) : (
              <>
                <p className="meta mt-0.5" style={{ fontSize: 11.5 }}>
                  Nobody touched these. Candidates to remove.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {unused.map((r) => (
                    <span
                      key={r.f.key}
                      className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold"
                      style={{ border: "1px solid var(--line)" }}
                    >
                      {labelOf(r.f.key)}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Every feature */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" data-noswipe>
          {GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className="chip whitespace-nowrap"
              style={{
                minHeight: 30,
                ...(g === group
                  ? { background: "var(--lime)", color: "#121019", borderColor: "var(--lime)" }
                  : {}),
              }}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="card mt-2 overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="meta text-left" style={{ fontSize: 11.5 }}>
                <th className="px-3 py-2 font-semibold">Feature</th>
                <th className="px-2 py-2 font-semibold text-right" title="Different people">
                  People
                </th>
                <th className="px-2 py-2 font-semibold text-right" title="% of active people">
                  Reach
                </th>
                <th className="px-2 py-2 font-semibold text-right" title="Times used">
                  Uses
                </th>
                <th
                  className="px-2 py-2 font-semibold text-right"
                  title="Days each person used it, on average"
                >
                  Days/pp
                </th>
                <th
                  className="px-2 py-2 font-semibold text-right"
                  title="Of last period's users: % who used it again this period"
                >
                  Again
                </th>
                <th
                  className="px-2 py-2 font-semibold text-right"
                  title="Of last period's users: % who came back to the app at all, vs everyone"
                >
                  Back
                </th>
                <th className="px-3 py-2 font-semibold hidden sm:table-cell">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ f, v }) => {
                const again = pc(f.again, f.users_prev);
                const back = pc(f.returned, f.users_prev);
                return (
                  <tr key={f.key} style={{ borderTop: "1px solid var(--line)" }}>
                    <td className="px-3 py-2">
                      <span className="block font-semibold leading-tight">{labelOf(f.key)}</span>
                      {group === "All" && (
                        <span className="meta" style={{ fontSize: 11 }}>
                          {f.group}
                        </span>
                      )}
                      <span
                        className="sm:hidden flex w-fit mt-1 rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
                        style={{ border: `1px solid ${v.color}`, color: v.color }}
                      >
                        {v.text}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums font-bold whitespace-nowrap">
                      {f.users}
                      <Delta now={f.users} prev={f.users_prev} />
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {pc(f.users, data.active) ?? 0}%
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">{f.actions}</td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {f.users ? (f.person_days / f.users).toFixed(1) : "–"}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {again === null ? "–" : `${again}%`}
                    </td>
                    <td
                      className="px-2 py-2 text-right tabular-nums"
                      style={{
                        color:
                          back === null || base === null
                            ? undefined
                            : back >= base + 5
                              ? "rgb(16,185,129)"
                              : back <= base - 5
                                ? "var(--pink)"
                                : undefined,
                      }}
                    >
                      {back === null ? "–" : `${back}%`}
                    </td>
                    <td className="px-3 py-2 hidden sm:table-cell">
                      <span
                        title={v.why}
                        className="inline-block rounded-full px-2 py-0.5 text-[11.5px] font-bold whitespace-nowrap"
                        style={{ border: `1px solid ${v.color}`, color: v.color }}
                      >
                        {v.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {unused.length > 0 && (
          <button onClick={() => setShowUnused((x) => !x)} className="btn-quiet mt-2 text-[13px]">
            {showUnused ? "Hide" : "Show"} {unused.length} unused features
          </button>
        )}
        <p className="meta mt-2" style={{ fontSize: 11.5 }}>
          Again: of last period's users, how many used it again. Back: of last period's users, how
          many came back to the app at all (green/red when 5+ points above/below everyone's{" "}
          {base ?? "–"}%). That shows what goes with coming back, not what causes it. Solo games and
          screens are counted from Dec 2026, when tracking started.
        </p>
      </section>

      <Screens screens={data.screens} />
      <Picks p={data.picks} />
    </>
  );
}

function Summary({
  title,
  color,
  items,
  empty,
}: {
  title: string;
  color: string;
  items: [string, string][];
  empty: string;
}) {
  return (
    <div className="card p-4" style={{ borderColor: color }}>
      <p className="font-extrabold" style={{ color }}>
        {title}
      </p>
      {items.length === 0 ? (
        <p className="meta mt-1">{empty}</p>
      ) : (
        <ul className="mt-1.5 grid gap-1.5">
          {items.map(([a, b]) => (
            <li key={a} className="leading-tight">
              <span className="font-semibold text-[13.5px]">{a}</span>
              <span className="block meta" style={{ fontSize: 11.5 }}>
                {b}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Screens({ screens }: { screens: Screen[] }) {
  const max = Math.max(1, ...screens.map((s) => s.minutes));
  return (
    <section className="mt-8">
      <h2 className="heading" style={{ fontSize: 20 }}>
        Screens
      </h2>
      <p className="meta mt-0.5">
        Where people spend their time in the app. Counted only while the app is open on screen.
      </p>
      {screens.length === 0 ? (
        <p className="card p-4 meta mt-3">
          No screen data yet. It starts filling in once this version is live.
        </p>
      ) : (
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="meta text-left" style={{ fontSize: 11.5 }}>
                <th className="px-3 py-2 font-semibold">Screen</th>
                <th className="px-2 py-2 font-semibold text-right">People</th>
                <th className="px-2 py-2 font-semibold text-right">Visits</th>
                <th className="px-2 py-2 font-semibold text-right">Avg visit</th>
                <th className="px-3 py-2 font-semibold w-[35%]">Total time</th>
              </tr>
            </thead>
            <tbody>
              {screens.map((s) => (
                <tr key={s.screen} style={{ borderTop: "1px solid var(--line)" }}>
                  <td className="px-3 py-2 font-semibold">{SCREEN[s.screen] ?? s.screen}</td>
                  <td className="px-2 py-2 text-right tabular-nums font-bold whitespace-nowrap">
                    {s.users}
                    <Delta now={s.users} prev={s.users_prev} />
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{s.views}</td>
                  <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">
                    {s.avg_sec === null
                      ? "–"
                      : s.avg_sec >= 60
                        ? `${Math.floor(s.avg_sec / 60)}m ${s.avg_sec % 60}s`
                        : `${s.avg_sec}s`}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 flex-1 rounded-full overflow-hidden"
                        style={{ background: "var(--fill)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(s.minutes / max) * 100}%`, background: "var(--sky)" }}
                        />
                      </div>
                      <span className="tabular-nums text-[12px] whitespace-nowrap">
                        {Math.round(s.minutes)}m
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Picks({ p }: { p: Data["picks"] }) {
  const chips = (list: { name: string; n: number }[], label = (s: string) => s) =>
    list.length === 0 ? (
      <p className="meta">None yet.</p>
    ) : (
      <div className="flex flex-wrap gap-2">
        {list.map((x) => (
          <span key={x.name} className="chip" style={{ minHeight: 28 }}>
            {label(x.name)} · <b className="tabular-nums">{x.n}</b>
          </span>
        ))}
      </div>
    );
  return (
    <section className="mt-8">
      <h2 className="heading" style={{ fontSize: 20 }}>
        What people pick
      </h2>
      <p className="meta mt-0.5">Last 28 days.</p>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="font-bold mb-1">Daily game, by game</p>
          <p className="meta mb-2" style={{ fontSize: 11.5 }}>
            The game changes daily, so compare players per day it ran.
          </p>
          {p.daily_games.length === 0 ? (
            <p className="meta">None yet.</p>
          ) : (
            <ul className="grid gap-1.5 text-[13px]">
              {p.daily_games.map((g) => (
                <li key={g.name} className="flex justify-between gap-2">
                  <span className="font-semibold">{GAME[g.name] ?? pretty(g.name)}</span>
                  <span className="tabular-nums meta">
                    <b style={{ color: "var(--cream)" }}>{g.per_day}</b>/day · {g.days}d · {g.tries}{" "}
                    tries
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-4">
          <p className="font-bold mb-2">Trivia topics chosen</p>
          {chips(p.trivia_packs)}
          <p className="font-bold mt-4 mb-2">Game calls on Scenes</p>
          {p.scene_calls.length === 0 ? (
            <p className="meta">None yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {p.scene_calls.map((c) => (
                <span key={c.name} className="chip" style={{ minHeight: 28 }}>
                  {GAME[c.name] ?? pretty(c.name)} ·{" "}
                  <b className="tabular-nums">
                    {c.started}/{c.posted}
                  </b>{" "}
                  started
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="card p-4 sm:col-span-2">
          <p className="font-bold mb-2">Weekly poll questions with the most votes</p>
          {p.poll_questions.length === 0 ? (
            <p className="meta">None yet.</p>
          ) : (
            <ol className="grid gap-1 text-[13px]">
              {p.poll_questions.map((q, i) => (
                <li key={q.name} className="flex justify-between gap-3">
                  <span>
                    {i + 1}. {q.name}
                  </span>
                  <b className="tabular-nums">{q.n}</b>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

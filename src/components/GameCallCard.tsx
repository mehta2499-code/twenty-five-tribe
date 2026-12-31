/**
 * A game call on a scene: "Ludo · 1 of 3 spots". Friends tap Join (or Leave);
 * the poster taps Start once people are in, and everyone gets the game.
 */
import { ON_PASTEL, PASTEL } from "@/components/Pastel";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "@tanstack/react-router";
import { Avatar } from "@/components/Avatar";
import { GameArt, type ArtKind } from "@/components/GameArt";
import { personOf } from "@/components/FeedUI";
import { Toast, buzz } from "@/components/SocialUI";
import { CALL_GAMES, joinCall, leaveCall, roastLine, startCall } from "@/lib/gameCalls";
import { TRIVIA_PACKS } from "@/lib/data";
import { _get, friendById, type GameCall, type Person } from "@/lib/social";

const CALL_HOURS = 12;

export function GameCallCard({
  postId,
  call,
  mine,
  at,
}: {
  postId: string;
  call: GameCall;
  /** You posted it. */
  mine: boolean;
  at: number;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const g = CALL_GAMES[call.kind];
  const n = call.joined.length;
  const full = n >= call.spots;
  const inIt = call.joined.includes("me");
  const over = !call.gameId && Date.now() - at > CALL_HOURS * 3600_000;

  const run = async (fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    buzz(12);
    try {
      await fn();
    } catch (e) {
      setToast((e as Error).message);
    }
    setBusy(false);
  };
  const open = (id: string) => navigate({ to: "/app/play/$id", params: { id } });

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

  let action: { label: string; onClick?: () => void; primary?: boolean } = { label: "" };
  if (call.gameId)
    action =
      mine || inIt
        ? { label: "Open game", onClick: () => open(call.gameId!), primary: true }
        : { label: "Game's on" };
  else if (over) action = { label: "Ended" };
  else if (mine)
    action = n
      ? { label: "Start game", onClick: start, primary: true }
      : { label: "Waiting for people…" };
  else if (inIt) action = { label: "Leave", onClick: () => run(() => leaveCall(postId)) };
  else if (full) action = { label: "Full" };
  else action = { label: "I'm in", onClick: () => run(() => joinCall(postId)), primary: true };

  const spotsLeft = Math.max(0, call.spots - n);
  const topic = call.pack ? TRIVIA_PACKS.find((p) => p.id === call.pack)?.name : undefined;
  const title = topic ? `${g.name} · ${topic}` : g.name;

  // It's over: the post is now a roast of whoever lost.
  if (call.result) {
    const meId = _get().me?.id;
    const who = (id: string) => personOf(id === meId ? "me" : id);
    const first = (id: string) => (id === meId ? "You" : who(id).name.split(" ")[0]);
    const w = who(call.result.winner);
    const losers = call.result.losers;
    return (
      <div
        className="mt-2.5 rounded-[22px] p-4 text-center"
        style={{ background: PASTEL.butter, color: ON_PASTEL }}
      >
        <p className="label-caps" style={{ fontSize: 11 }}>
          {title} · game over
        </p>
        <div className="mt-3 flex items-end justify-center gap-4">
          <span className="flex flex-col items-center gap-1">
            <span aria-hidden="true" style={{ fontSize: 22, lineHeight: 1 }}>
              👑
            </span>
            <Avatar src={w.avatar} initials={w.initials} color={w.color} size={56} />
            <span className="font-extrabold text-[13px]">{first(call.result.winner)}</span>
          </span>
          {losers.slice(0, 4).map((id) => {
            const p = who(id);
            return (
              <span key={id} className="flex flex-col items-center gap-1 opacity-80">
                <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>
                  💀
                </span>
                <span style={{ filter: "grayscale(0.6)" }}>
                  <Avatar src={p.avatar} initials={p.initials} color={p.color} size={40} />
                </span>
                <span className="font-bold text-[12px]" style={{ opacity: 0.7 }}>
                  {first(id)}
                </span>
              </span>
            );
          })}
        </div>
        <p className="mt-3 display" style={{ fontSize: 17, lineHeight: 1.3 }}>
          {roastLine(postId, g.name, first(call.result.winner), losers.map(first))}
        </p>
      </div>
    );
  }

  return (
    <div
      className="mt-2.5 rounded-[22px] p-3 flex items-center gap-3"
      style={{ background: PASTEL.sky, color: ON_PASTEL }}
    >
      <span className="shrink-0">
        <GameArt kind={g.art as ArtKind} size={52} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-extrabold" style={{ fontSize: 16 }}>
          {title}
        </p>
        <p className="font-bold" style={{ fontSize: 13, opacity: 0.68 }}>
          {call.gameId
            ? "Playing now"
            : over
              ? "This call has ended"
              : spotsLeft
                ? `${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left · ${n} in`
                : "Full · waiting to start"}
        </p>
        {n > 0 && (
          <div className="flex -space-x-2 mt-1.5" aria-label={`${n} joined`}>
            {call.joined.slice(0, 5).map((id) => {
              const p = personOf(id);
              return (
                <span
                  key={id}
                  className="rounded-full"
                  style={{ boxShadow: `0 0 0 2px ${PASTEL.sky}` }}
                >
                  <Avatar src={p.avatar} initials={p.initials} color={p.color} size={24} />
                </span>
              );
            })}
          </div>
        )}
      </div>
      <button
        onClick={action.onClick}
        disabled={!action.onClick || busy}
        className="shrink-0 rounded-full px-4 font-extrabold"
        style={{
          minHeight: 40,
          fontSize: 14,
          background: action.primary ? ON_PASTEL : "transparent",
          color: action.primary ? "#fff" : ON_PASTEL,
          border: action.primary ? "none" : "1.5px solid rgba(23,21,31,0.35)",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? "…" : action.label}
      </button>
      {toast && createPortal(<Toast text={toast} onDone={() => setToast(null)} />, document.body)}
    </div>
  );
}

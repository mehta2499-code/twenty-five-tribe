/**
 * A game call on a scene: "Ludo · 1 of 3 spots". Friends tap Join (or Leave);
 * the poster taps Start once people are in, and everyone gets the game.
 */
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Avatar } from "@/components/Avatar";
import { GameArt, type ArtKind } from "@/components/GameArt";
import { personOf } from "@/components/FeedUI";
import { Toast, buzz } from "@/components/SocialUI";
import { CALL_GAMES, joinCall, leaveCall, startCall } from "@/lib/gameCalls";
import { friendById, type GameCall, type Person } from "@/lib/social";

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
  return (
    <div
      className="mt-2.5 rounded-2xl p-3 flex items-center gap-3"
      style={{ border: "1px solid var(--line)", background: "var(--fill)" }}
    >
      <span className="shrink-0">
        <GameArt kind={g.art as ArtKind} size={52} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-extrabold text-cream" style={{ fontSize: 16 }}>
          {g.name}
        </p>
        <p className="meta" style={{ fontSize: 13 }}>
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
                  style={{ boxShadow: "0 0 0 2px var(--page)" }}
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
        className={`shrink-0 rounded-full px-4 font-bold ${action.primary ? "" : "text-cool"}`}
        style={{
          minHeight: 40,
          fontSize: 14,
          background: action.primary ? "var(--lime)" : "transparent",
          color: action.primary ? "var(--on-accent)" : undefined,
          border: action.primary ? "none" : "1px solid var(--line)",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? "…" : action.label}
      </button>
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

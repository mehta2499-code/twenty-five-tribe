/**
 * Weekly Polls, pinned at the top of Scenes: the next unanswered question,
 * voted on right here. Tap the header for all polls, Picked you and Ask.
 */
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, Lock, Shuffle } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { EmojiText } from "@/components/Glyph3D";
import { Gem } from "@/components/Leaderboard";
import { Blocks, ON_PASTEL, PASTEL } from "@/components/Pastel";
import { buzz } from "@/components/SocialUI";
import { mutualFriends } from "@/lib/social";
import { askedForMe, type AskForMe } from "@/lib/gems";
import {
  PER_WEEK,
  myVotesThisWeek,
  newPollsWhen,
  optionsFor,
  questionsFor,
  vote,
} from "@/lib/polls";

const TONES = [PASTEL.lilac, PASTEL.peach, PASTEL.mint, PASTEL.sky];
const first = (n: string) => n.split(" ")[0];

export function PollPin() {
  const [votes, setVotes] = useState<Record<string, string> | null>(null);
  const [asks, setAsks] = useState<AskForMe[] | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    void myVotesThisWeek()
      .then(setVotes)
      .catch(() => setVotes({}));
    void askedForMe()
      .then(setAsks)
      .catch(() => setAsks([]));
  }, []);
  if (mutualFriends().length < 2 || !votes || !asks) return null;

  const pending = asks.filter((a) => a.status === "pending");
  const qs = questionsFor().slice(0, Math.max(0, PER_WEEK - asks.length));
  const total = asks.length + qs.length;
  const done =
    asks.filter((a) => a.status === "answered").length + qs.filter((q) => votes[q]).length;
  const q = qs.find((x) => !votes[x]);
  const index = q ? qs.indexOf(q) : 0;

  const pick = async (id: string) => {
    if (!q || chosen) return;
    setChosen(id);
    buzz(15);
    try {
      await vote(q, id);
    } catch {
      setChosen(null);
      return;
    }
    setTimeout(() => {
      setVotes((v) => ({ ...(v ?? {}), [q]: id }));
      setChosen(null);
      setShuffle(0);
    }, 650);
  };

  return (
    <section className="px-4 pb-3">
      <div
        className="rounded-[24px] p-4"
        style={{ background: q ? TONES[index % 4] : PASTEL.butter, color: ON_PASTEL }}
      >
        <Link to="/app/polls" className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.08em] font-extrabold opacity-70 flex-1">
            🗳️ Weekly Polls · {done}/{total}
          </span>
          <span className="text-[12px] font-bold opacity-70 inline-flex items-center">
            All polls <ChevronRight size={15} />
          </span>
        </Link>
        {pending.length > 0 && (
          <Link
            to="/app/polls"
            className="mt-2 flex items-center gap-2 rounded-2xl px-3 py-2 text-[13px] font-bold"
            style={{ background: "rgba(0,0,0,0.08)" }}
          >
            <Gem size={14} />{" "}
            {pending.length === 1
              ? "A friend asked you something"
              : `${pending.length} friends asked you something`}
            <ChevronRight size={15} className="ml-auto" />
          </Link>
        )}
        {q ? (
          <div key={q} className="animate-soft-in">
            <h2 className="display mt-2" style={{ fontSize: 22, lineHeight: 1.15 }}>
              <EmojiText text={q} />
            </h2>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {optionsFor(q, shuffle).map((p) => {
                const on = chosen === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => void pick(p.id)}
                    disabled={!!chosen}
                    className="rounded-2xl py-2 flex flex-col items-center gap-1 transition-transform active:scale-95"
                    style={{
                      background: on ? "var(--lime)" : "rgba(255,255,255,0.45)",
                      transform: on ? "scale(1.06)" : undefined,
                      opacity: chosen && !on ? 0.5 : 1,
                    }}
                  >
                    <Avatar
                      src={p.avatar || undefined}
                      initials={p.initials}
                      color={p.color}
                      size={40}
                      noHat
                    />
                    <span className="font-bold text-[12px] truncate max-w-full px-1">
                      {first(p.name)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex-1 text-[11px] opacity-60 inline-flex items-center gap-1">
                <Lock size={11} /> Anonymous
              </span>
              <button
                onClick={() => setShuffle((n) => n + 1)}
                className="text-[12px] font-bold opacity-70 inline-flex items-center gap-1"
              >
                <Shuffle size={13} /> Shuffle
              </button>
            </div>
            <div className="mt-3">
              <Blocks on={done} total={total} height={6} label={`${done} of ${total} answered`} />
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[14px] font-bold">
            All done this week ✨ New polls {newPollsWhen()}.
          </p>
        )}
      </div>
    </section>
  );
}

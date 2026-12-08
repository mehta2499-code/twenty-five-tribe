/**
 * The gem wallet: a chip with your balance, and a sheet with how gems are
 * earned and spent, plus your recent history.
 */
import { useState } from "react";
import { Gem } from "@/components/Leaderboard";
import { Sheet } from "@/components/SocialUI";
import { ASK_COST, REVEAL_COST, useGems, type GemEntry } from "@/lib/gems";
import { timeAgo } from "@/lib/social";

const fmt = (n: number) => n.toLocaleString("en-IN");

export function GemChip({ className = "" }: { className?: string }) {
  const w = useGems();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`chip inline-flex items-center gap-1.5 font-extrabold tabular-nums ${className}`}
        style={{ minHeight: 34 }}
        aria-label={`Your gems: ${w ? w.balance : "loading"}. Open wallet`}
      >
        <Gem size={16} /> {w ? fmt(w.balance) : "…"}
      </button>
      {open && <WalletSheet onClose={() => setOpen(false)} />}
    </>
  );
}

function label(e: GemEntry) {
  if (e.reason === "play") {
    const d = new Date(`${e.ref}T00:00:00+05:30`);
    return `Daily games · ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}`;
  }
  return e.note ?? e.reason;
}

export function WalletSheet({ onClose }: { onClose: () => void }) {
  const w = useGems();
  return (
    <Sheet title="Your gems" onClose={onClose}>
      <div className="text-center">
        <p className="display tabular-nums inline-flex items-center gap-2" style={{ fontSize: 44 }}>
          <Gem size={34} /> {w ? fmt(w.balance) : "…"}
        </p>
        <p className="meta mt-1" style={{ fontSize: 12.5 }}>
          Gems never expire. They roll over from season to season.
        </p>
        {w && w.today > 0 && (
          <p className="meta mt-1">
            +{w.today} from today's games, added after midnight (it can still change as your 25
            play).
          </p>
        )}
      </div>

      <div className="mt-5 grid gap-3">
        <div className="card p-4">
          <p className="font-extrabold">How you earn</p>
          <p className="meta mt-1 text-[13.5px]">
            Every point you score in the daily games is a gem: the arcade game, Word Up and Name
            That Tune. The more players you beat, the more you earn: 2 to 10 per game a day.
          </p>
        </div>
        <div className="card p-4">
          <p className="font-extrabold">What you can do with them</p>
          <ul className="mt-1.5 grid gap-1.5 text-[13.5px]">
            <li className="flex justify-between gap-3">
              <span>See one person who picked you in a poll</span>
              <b className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
                <Gem size={13} /> {REVEAL_COST}
              </b>
            </li>
            <li className="flex justify-between gap-3">
              <span>Ask a friend your own poll question, anonymously</span>
              <b className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
                <Gem size={13} /> {ASK_COST}
              </b>
            </li>
          </ul>
          <p className="meta mt-2" style={{ fontSize: 12 }}>
            Both are in Weekly Polls. If a friend skips your question, you get the gems back.
          </p>
        </div>
        {w && w.history.length > 0 && (
          <div className="card p-4">
            <p className="font-extrabold mb-1.5">Recent</p>
            <ul className="grid gap-1.5 text-[13.5px]">
              {w.history.map((e, i) => (
                <li key={`${e.reason}-${e.ref}-${i}`} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate">{label(e)}</span>
                    <span className="meta" style={{ fontSize: 11.5 }}>
                      {timeAgo(Date.parse(e.at))}
                    </span>
                  </span>
                  <b
                    className="tabular-nums whitespace-nowrap"
                    style={{ color: e.amount > 0 ? "rgb(16,185,129)" : "var(--pink)" }}
                  >
                    {e.amount > 0 ? "+" : "−"}
                    {Math.abs(e.amount)}
                  </b>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Sheet>
  );
}

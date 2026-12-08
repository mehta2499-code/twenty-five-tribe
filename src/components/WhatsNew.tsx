import { useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Sheet } from "@/components/SocialUI";
import { Gem } from "@/components/Leaderboard";
import { ASK_COST, REVEAL_COST, useGems } from "@/lib/gems";

const KEY = "tf.new.gems";

/** Shown once per phone: the gems launch. */
export function shouldShowWhatsNew() {
  try {
    return (
      localStorage.getItem(KEY) !== "1" && localStorage.getItem("tf.walkthrough.done") !== null
    );
  } catch {
    return false;
  }
}

export function WhatsNew({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const w = useGems();
  const [step, setStep] = useState(0);
  const done = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore
    }
    onClose();
  };

  const steps: { emoji: ReactNode; title: string; body: ReactNode }[] = [
    {
      emoji: <Gem size={44} />,
      title: "Gems are here",
      body:
        w && w.balance > 0 ? (
          <>
            You have{" "}
            <b className="inline-flex items-center gap-1">
              <Gem size={15} /> {w.balance} gems
            </b>
            , earned from your daily games. They never expire.
          </>
        ) : (
          <>Play the daily games to earn 2 to 10 gems a game. They never expire.</>
        ),
    },
    {
      emoji: "👀",
      title: "See who picked you",
      body: (
        <>Someone picked you in Weekly Polls? Spend {REVEAL_COST} gems to see one person who did.</>
      ),
    },
    {
      emoji: "🤫",
      title: "Ask a friend anything",
      body: (
        <>
          For {ASK_COST} gems, your question replaces one of their weekly polls. You choose 4 people
          they can pick from (you can be one). You see their answer. They never know it was you.
          They can reply and share it to Scenes.
        </>
      ),
    },
    {
      emoji: "🏆",
      title: "Season 2 starts 11 Dec",
      body: (
        <>
          Daily arcade games count for the season leaderboard. Word Up and Name That Tune still earn
          gems, but don't count for the leaderboard.
        </>
      ),
    },
  ];
  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <Sheet title="New on 25" onClose={done} center>
      <div className="text-center pb-1">
        <div className="flex justify-center items-center h-14 text-[44px]" aria-hidden="true">
          {s.emoji}
        </div>
        <p className="heading mt-2">{s.title}</p>
        <p className="meta mt-2" style={{ fontSize: 15, lineHeight: 1.45 }}>
          {s.body}
        </p>
        <div className="flex gap-1.5 justify-center mt-4" aria-hidden="true">
          {steps.map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-6 rounded-full"
              style={{ background: i === step ? "var(--lime)" : "var(--fill-2)" }}
            />
          ))}
        </div>
        <div className="grid gap-2 mt-5">
          {last ? (
            <button
              onClick={() => {
                done();
                navigate({ to: "/app/polls", search: { tab: "asked" } as never });
              }}
              className="btn-primary w-full"
            >
              Ask someone now
            </button>
          ) : (
            <button onClick={() => setStep(step + 1)} className="btn-primary w-full">
              Next
            </button>
          )}
          <button onClick={done} className="btn-quiet w-full">
            {last ? "Later" : "Skip"}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

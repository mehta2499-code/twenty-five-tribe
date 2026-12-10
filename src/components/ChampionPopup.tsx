/**
 * "Bow to the champion": the season's winner(s) in your 25, once per phone in
 * the first week of the next season. Bow, and they hear about it.
 */
import { useState } from "react";
import { createPortal } from "react-dom";
import { Crown } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Confetti, buzz } from "@/components/SocialUI";
import { bowTo, namesLine, type Champions } from "@/lib/champion";

export function ChampionPopup({ data, onClose }: { data: Champions; onClose: () => void }) {
  const friends = data.people.filter((p) => !p.me && !data.bowed.includes(p.id));
  const [bowed, setBowed] = useState(false);
  const [fire, setFire] = useState(data.mine ? 1 : 0);
  const big = data.people.length === 1 ? 112 : data.people.length === 2 ? 88 : 68;
  const names = namesLine(friends.map((p) => p.first));

  const bow = () => {
    buzz(20);
    setBowed(true);
    setFire((n) => n + 1);
    void bowTo(
      data.season,
      friends.map((p) => p.id),
    ).catch(() => undefined);
  };

  let title: string;
  let body: string;
  if (data.mine) {
    title = "You're the champion";
    const co = data.people.filter((p) => !p.me).map((p) => p.first);
    body =
      `You topped your 25 in Season ${data.season}. The title is yours.` +
      (co.length ? ` (${namesLine(co)} topped theirs too.)` : "") +
      (data.bows > 0
        ? ` ${data.bows} ${data.bows === 1 ? "person has" : "people have"} bowed already.`
        : " Watch them bow.");
  } else if (bowed) {
    title = "Bowed 🙇";
    body = `${names} will know. Season ${data.season + 1} is on, and the crown's up for grabs.`;
  } else {
    title = friends.length > 1 ? "Bow to the champions" : "Bow to the champion";
    body = `${names} ${friends.length === 1 ? "topped" : friends.length === 2 ? "both topped" : "all topped"} your 25 in Season ${data.season}.`;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[96] flex items-center justify-center px-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        background:
          "radial-gradient(circle at 50% 32%, rgba(247,201,72,0.28), transparent 55%), rgba(10,8,16,0.86)",
        animation: "soft-in 260ms ease-out both",
      }}
    >
      <div className="w-full max-w-sm text-center">
        <div className="flex justify-center items-end gap-3">
          {data.people.slice(0, 3).map((p) => (
            <div key={p.id} className="flex flex-col items-center">
              <Crown
                size={Math.round(big * 0.36)}
                aria-hidden="true"
                className="champ-crown"
                style={{ color: "#F7C948", fill: "#F7C948", marginBottom: -6 }}
              />
              <span
                className={`rounded-full champ-glow ${bowed && !p.me ? "champ-bowed" : ""}`}
                style={{ border: "3px solid #F7C948", padding: 2 }}
              >
                <Avatar src={p.avatar} initials={p.initials} color={p.color} size={big} />
              </span>
              {data.people.length > 1 && (
                <span className="mt-1.5 font-semibold" style={{ fontSize: 13 }}>
                  {p.first}
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="label-caps mt-5" style={{ color: "#F7C948" }}>
          Season {data.season} champion{data.people.length > 1 ? "s" : ""}
        </p>
        <h2 className="title mt-1" style={{ fontSize: 34 }}>
          {title}
        </h2>
        <p className="mt-2.5 text-cream/85" style={{ fontSize: 15.5, lineHeight: 1.45, textWrap: "balance" }}>
          {body}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {!data.mine && !bowed ? (
            <>
              <button
                onClick={bow}
                className="h-14 rounded-full font-bold"
                style={{ background: "#F7C948", color: "#17151f", fontSize: 17 }}
              >
                🙇 Bow
              </button>
              <button onClick={onClose} className="h-11 font-semibold text-cream/70">
                Not now
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="h-14 rounded-full font-bold"
              style={{ background: "#F7C948", color: "#17151f", fontSize: 17 }}
            >
              {data.mine ? "Take a bow 👑" : "Done"}
            </button>
          )}
        </div>
      </div>
      <Confetti fire={fire} />
    </div>,
    document.body,
  );
}

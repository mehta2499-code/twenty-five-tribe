/** Pick the handwriting your notes in Scenes are shown in. */
import { useState } from "react";
import { Sheet, buzz } from "@/components/SocialUI";
import { account } from "@/lib/live";
import { HANDS, HAND_IDS, penOf, type Hand } from "@/lib/scenesTable";
import { meView } from "@/lib/social";

export function HandSheet({ onClose }: { onClose: () => void }) {
  const pen = penOf("me");
  const [on, setOn] = useState<Hand>(pen.hand);
  const [err, setErr] = useState<string | null>(null);
  const name = meView().name.split(" ")[0];
  const save = async () => {
    try {
      await account.setHand(on);
      onClose();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  return (
    <Sheet title="Pick your handwriting" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Handwriting">
        {HAND_IDS.map((h) => (
          <button
            key={h}
            role="radio"
            aria-checked={on === h}
            aria-label={`Handwriting ${HAND_IDS.indexOf(h) + 1}`}
            onClick={() => {
              buzz(8);
              setOn(h);
            }}
            className="paper px-3 flex items-center justify-center text-center"
            style={{
              minHeight: 78,
              borderRadius: 4,
              backgroundColor: "#fff",
              outline: on === h ? "3px solid var(--lime)" : "none",
              outlineOffset: 2,
              fontFamily: HANDS[h].font,
              fontWeight: HANDS[h].weight,
              fontSize: 23 * HANDS[h].size,
              lineHeight: HANDS[h].line,
              color: pen.ink,
            }}
          >
            {name} was here
          </button>
        ))}
      </div>
      {err && (
        <p className="mt-3 text-sm" style={{ color: "var(--coral-deep)" }} role="alert">
          {err}
        </p>
      )}
      <button onClick={() => void save()} className="btn-primary w-full mt-4">
        This is mine
      </button>
    </Sheet>
  );
}

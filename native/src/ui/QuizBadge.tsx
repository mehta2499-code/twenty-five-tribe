/** Ride or Die / Real One: how well someone did on your quiz (src/lib/quiz.ts). */
import { Crown, Medal } from "lucide-react-native";
import { T } from "./kit";
import { Sticker } from "./page";
import { C } from "./theme";

export function QuizBadge({ badge }: { badge: "ride" | "real" | null }) {
  if (!badge) return null;
  return (
    <Sticker tone={badge === "ride" ? "sun" : "sky"} style={{ marginTop: 4, paddingHorizontal: 8, paddingVertical: 1 }}>
      {badge === "ride" ? <Crown size={11} color={C.onAccent} /> : <Medal size={11} color={C.onAccent} />}
      <T size={11} weight="black" color={C.onAccent}>
        {badge === "ride" ? "Ride or Die" : "Real One"}
      </T>
    </Sticker>
  );
}


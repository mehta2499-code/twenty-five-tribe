import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { clientOnly } from "@/components/SocialUI";
import { DailyRunner } from "@/components/ArcadeGames";
import { WordDaily } from "@/components/WordUp";
import { DailyTune } from "@/components/Earworm";
import { DeepCutDaily } from "@/components/DeepCut";
import { gameFor, today } from "@/lib/daily";

export const Route = createFileRoute("/app/today/$kind")({
  component: clientOnly(TodayGame),
});

/**
 * One of today's games on its own page, so the phone app can open it full
 * screen from its Today tiles. Closing it goes back to the games list.
 */
function TodayGame() {
  const { kind } = Route.useParams();
  const navigate = useNavigate();
  const close = () => void navigate({ to: "/app/games" });
  if (kind === "word") return <WordDaily onClose={close} />;
  if (kind === "tune") return <DailyTune onClose={close} />;
  if (kind === "cut") return <DeepCutDaily onClose={close} />;
  return <DailyRunner game={gameFor(today())} onClose={close} />;
}

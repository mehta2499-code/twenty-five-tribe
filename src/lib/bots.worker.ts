/// <reference lib="webworker" />
/** The game bots think here, off the main thread, so the screen never freezes. */
import { botMove, type ChessState } from "@/lib/chess";
import { botShot, type PenState } from "@/lib/penfight";

export type BotJob =
  | { kind: "chess"; state: ChessState; level: 1 | 2 | 3 }
  | { kind: "pen"; state: PenState; level: 1 | 2 | 3 };

self.onmessage = (e: MessageEvent<{ id: number; job: BotJob }>) => {
  const { id, job } = e.data;
  let answer: unknown = null;
  try {
    answer = job.kind === "chess" ? botMove(job.state, job.level) : botShot(job.state, job.level);
  } catch {
    answer = null;
  }
  self.postMessage({ id, answer });
};

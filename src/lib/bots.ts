/**
 * Ask a game bot for its move without freezing the screen: it thinks in a
 * background worker (or here, if workers aren't available).
 */
import { botMove, type ChessState, type Move } from "@/lib/chess";
import { botShot, type PenState, type Shot } from "@/lib/penfight";
import type { BotJob } from "@/lib/bots.worker";

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (answer: unknown) => void>();

function getWorker(): Worker | null {
  if (worker || typeof Worker === "undefined") return worker;
  try {
    worker = new Worker(new URL("./bots.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<{ id: number; answer: unknown }>) => {
      waiting.get(e.data.id)?.(e.data.answer);
      waiting.delete(e.data.id);
    };
    worker.onerror = () => {
      // Broken worker: answer anyone waiting (they think here instead), stop using it.
      worker?.terminate();
      worker = null;
      for (const [, done] of waiting) done(null);
      waiting.clear();
    };
  } catch {
    worker = null;
  }
  return worker;
}

function ask<T>(job: BotJob, here: () => T): Promise<T> {
  const w = getWorker();
  if (!w) return Promise.resolve(here());
  const id = nextId++;
  return new Promise((done) => {
    waiting.set(id, (a) => done((a as T | null) ?? here()));
    w.postMessage({ id, job });
  });
}

export const botMoveAsync = (state: ChessState, level: 1 | 2 | 3): Promise<Move | null> =>
  ask({ kind: "chess", state, level }, () => botMove(state, level));

export const botShotAsync = (state: PenState, level: 1 | 2 | 3): Promise<Shot> =>
  ask({ kind: "pen", state, level }, () => botShot(state, level));

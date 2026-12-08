/**
 * Gems 💎: earned from the daily games (every point is a gem, paid into the
 * wallet once the day is over), spent on seeing who picked you in a poll and
 * on asking a friend a question. All rules and balances live in the database.
 */
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { _get } from "@/lib/social";

export const REVEAL_COST = 50;
export const ASK_COST = 50;

export type GemEntry = {
  amount: number;
  reason: string;
  ref: string;
  note: string | null;
  at: string;
};
export type Wallet = { balance: number; today: number; history: GemEntry[] };
export type Reveal = { question: string; voter: string; name: string; at: string };
export type AskForMe = {
  id: string;
  question: string;
  options: string[];
  status: "pending" | "answered";
  answer: string | null;
  reply: string | null;
  shared: boolean;
};
export type MyAsk = {
  id: string;
  target: string;
  target_name: string;
  question: string;
  options: string[];
  status: "pending" | "answered" | "skipped" | "expired" | "reported";
  answer: string | null;
  answer_name: string | null;
  reply: string | null;
  shared: boolean;
  created_at: string;
};

const live = () => _get().mode === "live" && !!_get().me;
const rpc = async <T>(fn: string, args?: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase.rpc(fn as never, args as never);
  if (error) throw new Error(error.message || "Something went wrong.");
  return data as T;
};

// ---------- Wallet (one copy shared by every screen) ----------
let wallet: Wallet | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function refreshGems() {
  if (!live()) {
    wallet = { balance: 0, today: 0, history: [] };
  } else {
    try {
      wallet = await rpc<Wallet>("my_gems");
    } catch {
      return;
    }
  }
  emit();
}

/** The wallet, kept fresh. null while loading. */
export function useGems() {
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    if (!wallet) void refreshGems();
    return () => void listeners.delete(l);
  }, []);
  return wallet;
}

// ---------- See who picked you ----------
export async function myReveals(): Promise<Reveal[]> {
  if (!live()) return [];
  return rpc<Reveal[]>("my_poll_reveals");
}

export async function revealVoter(question: string): Promise<{ voter: string; name: string }> {
  if (!live()) throw new Error("Sign in to use gems.");
  const r = await rpc<{ voter: string; name: string }>("reveal_poll_voter", {
    p_question: question,
  });
  void refreshGems();
  return r;
}

// ---------- Ask a friend ----------
/** People you and they both have (you included): the options to choose from. */
export async function sharedPeople(target: string): Promise<string[]> {
  if (!live()) return [];
  const rows = await rpc<string[] | { shared_poll_people: string }[]>("shared_poll_people", {
    p_target: target,
  });
  return (rows ?? []).map((r) => (typeof r === "string" ? r : r.shared_poll_people));
}

export async function askQuestion(target: string, question: string, options: string[]) {
  if (!live()) throw new Error("Sign in to use gems.");
  await rpc("ask_poll_question", { p_target: target, p_question: question, p_options: options });
  void refreshGems();
}

export async function askedForMe(): Promise<AskForMe[]> {
  if (!live()) return [];
  return rpc<AskForMe[]>("asked_for_me");
}

export async function myAsks(): Promise<MyAsk[]> {
  if (!live()) return [];
  return rpc<MyAsk[]>("my_asks");
}

export async function answerAsk(id: string, pick: string, reply?: string) {
  await rpc("answer_poll_ask", { p_id: id, p_pick: pick, p_reply: reply?.trim() || null });
}

/** Post your answer to Scenes as a card (the asker stays anonymous). */
export async function shareAnswer(id: string) {
  await rpc("share_poll_answer", { p_id: id });
}

export async function skipAsk(id: string, report = false) {
  await rpc("skip_poll_ask", { p_id: id, p_report: report });
}

/** Ideas for the question box. */
export const ASK_IDEAS = [
  "Who would you call at 3 AM?",
  "Who do you secretly think is the funniest?",
  "Who would you trust with your phone unlocked?",
  "Who would you take on a last-minute trip?",
  "Who gives the best advice?",
  "Who is most likely to become famous?",
  "Who would survive longest in a zombie movie?",
  "Who do you miss the most right now?",
];

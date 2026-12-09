/**
 * Who sees which screens. The shared store says whether you're signed in;
 * this adds what only the phone app needs: whether the saved session has been
 * checked yet, and a hold while you set a new password (the reset code signs
 * you in, but you should finish the reset before landing on your Table).
 */
import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

type Gate = { checked: boolean; hasSession: boolean; hold: boolean };
let gate: Gate = { checked: false, hasSession: false, hold: false };
const subs = new Set<() => void>();
const set = (p: Partial<Gate>) => {
  gate = { ...gate, ...p };
  subs.forEach((f) => f());
};

void supabase.auth.getSession().then(({ data }) => set({ checked: true, hasSession: !!data.session }));
supabase.auth.onAuthStateChange((_e, session) => set({ checked: true, hasSession: !!session }));

export const holdGate = (hold: boolean) => set({ hold });
export function useGate() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => gate,
  );
}

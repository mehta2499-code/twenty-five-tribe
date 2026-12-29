/**
 * "Our 2027": New Year, for the people in your 25. No points, no gems.
 *
 * From 29 December to 7 January (India time, every year) you can thank
 * someone, promise one person something, and write one thing for yourself.
 * After that the page still opens, to read and answer. The rules live in the
 * database (ny_* functions); keep the dates in sync with public.ny_year.
 *
 * Add ?ny=1 to any app link to try it on another day (?ny=0 stops). A try-out
 * uses your real 25 but nothing is sent or saved.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { _get, mutualFriends, useSocial } from "@/lib/social";

export type NoteKind = "thanks" | "promise" | "self";
export type Note = {
  id: string;
  kind: NoteKind;
  /** You wrote it (else it was written to you). */
  mine: boolean;
  body: string;
  /** The other person: who it's to, or who it's from. Null for your own thing. */
  other: string | null;
  other_name: string | null;
  /** False: a thank-you still waiting for midnight. */
  delivered: boolean;
  /** What they promised back. */
  reply: string | null;
  hearted: boolean;
  /** Who has said yes to sharing it in Scenes. */
  my_yes: boolean;
  their_yes: boolean;
  shared: boolean;
  /** Names of the people keeping you to it (your own thing). */
  keepers: string[];
};
export type CircleNote = {
  id: string;
  who: string;
  name: string;
  body: string;
  keepers: number;
  keeping: boolean;
};
export type NewYear = { year: number; notes: Note[]; circle: CircleNote[] };

/** The longest each kind can be. Same as public.ny_send. */
export const MAX: Record<NoteKind, number> = { thanks: 200, promise: 110, self: 110 };

const KEY = "tf.ny.preview";
const ist = (now: number) => new Date(now + 5.5 * 3600_000);

/** The new year being written about right now, or null when writing is closed. */
export function openYear(now = Date.now()): number | null {
  const d = ist(now);
  if (d.getUTCMonth() === 11 && d.getUTCDate() >= 29) return d.getUTCFullYear() + 1;
  if (d.getUTCMonth() === 0 && d.getUTCDate() <= 7) return d.getUTCFullYear();
  return null;
}

function trying(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("ny");
    if (q === "1") localStorage.setItem(KEY, "1");
    if (q === "0") localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** open: writing is open. practice: only a try-out, nothing leaves this phone. */
export type Season = { open: boolean; practice: boolean; year: number };
function seasonNow(): string {
  const y = openYear();
  const demo = _get().mode !== "live";
  if (y) return JSON.stringify({ open: true, practice: demo, year: y });
  const d = ist(Date.now());
  const next = d.getUTCFullYear() + (d.getUTCMonth() >= 6 ? 1 : 0);
  if (trying()) return JSON.stringify({ open: true, practice: true, year: next });
  return JSON.stringify({ open: false, practice: demo, year: d.getUTCFullYear() });
}
const watch = (f: () => void) => {
  const t = setInterval(f, 30_000);
  return () => clearInterval(t);
};
/** Turns itself on and off at midnight. */
export function useNewYear(): Season {
  useSocial();
  return JSON.parse(useSyncExternalStore(watch, seasonNow, seasonNow)) as Season;
}

/** 1 January hasn't started yet: thank-yous wait for midnight. */
export const beforeMidnight = (year: number) =>
  Date.now() < Date.parse(`${year}-01-01T00:00+05:30`);

// ---------- Try-out (and signed-out sample): kept in memory only ----------
let practice: NewYear | null = null;
function practiceState(year: number): NewYear {
  if (practice?.year === year) return practice;
  const f = mutualFriends();
  // Made-up words only ever go with the sample people, never your real friends.
  const sample = _get().mode !== "live" && f.length > 1;
  return (practice = {
    year,
    notes: sample
      ? [
          {
            ...blank("promise", f[0].id, f[0].name, "I'll call you more, not just on birthdays."),
            id: "sample",
            mine: false,
          },
        ]
      : [],
    circle: sample
      ? [
          {
            id: "c1",
            who: f[1].id,
            name: f[1].name,
            body: "Call home every Sunday",
            keepers: 1,
            keeping: false,
          },
        ]
      : [],
  });
}
function blank(kind: NoteKind, other: string | null, name: string | null, body: string): Note {
  return {
    id: `${kind}-${other ?? "me"}`,
    kind,
    mine: true,
    body,
    other,
    other_name: name,
    delivered: kind !== "thanks",
    reply: null,
    hearted: false,
    my_yes: false,
    their_yes: false,
    shared: false,
    keepers: [],
  };
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn as never, args as never);
  if (error) throw new Error(error.message || "Something went wrong.");
  return data as T;
}

/** Everything on the page, and the things you can do. Each action refreshes it. */
export function useNewYearNotes(season: Season) {
  const { practice: trial, year } = season;
  const [state, setState] = useState<NewYear | null>(null);
  const [failed, setFailed] = useState(false);
  const people = useSocial().people.length;

  const refresh = useCallback(async () => {
    if (trial) return setState({ ...practiceState(year) });
    try {
      setState(await rpc<NewYear>("ny_state"));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [trial, year]);

  useEffect(() => {
    void refresh();
    const again = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [refresh, people]);

  /** Change one note in a try-out; otherwise ask the server. */
  const act = async <T>(fn: string, args: Record<string, unknown>, local: (s: NewYear) => void) => {
    let out: T | null = null;
    if (trial) local(practiceState(year));
    else out = await rpc<T>(fn, args);
    await refresh();
    return out;
  };
  const edit = (id: string, change: Partial<Note>) => (s: NewYear) => {
    s.notes = s.notes.map((n) => (n.id === id ? { ...n, ...change } : n));
  };

  return {
    state,
    failed,
    refresh,
    /** Returns the note's id. */
    send: async (kind: NoteKind, to: string | null, name: string | null, body: string) => {
      const n = blank(kind, to, name, body);
      const id = await act<string>("ny_send", { p_kind: kind, p_to: to, p_body: body }, (s) => {
        s.notes = [n, ...s.notes.filter((x) => x.id !== n.id)];
      });
      return id ?? n.id;
    },
    reply: (id: string, body: string) =>
      act("ny_reply", { p_id: id, p_body: body }, edit(id, { reply: body })),
    heart: (id: string) => act("ny_heart", { p_id: id }, edit(id, { hearted: true })),
    /** True once it's in Scenes: a promise needs a yes from both, your own thing only yours. */
    share: (id: string) =>
      act<boolean>("ny_share", { p_id: id }, (s) => {
        const own = s.notes.find((n) => n.id === id)?.kind === "self";
        edit(id, own ? { shared: true } : { my_yes: true })(s);
      }),
    takeBack: (id: string) =>
      act("ny_delete", { p_id: id }, (s) => {
        s.notes = s.notes.filter((n) => n.id !== id);
      }),
    keep: (id: string, on: boolean) =>
      act("ny_keep", { p_id: id, p_on: on }, (s) => {
        s.circle = s.circle.map((c) =>
          c.id === id ? { ...c, keeping: on, keepers: c.keepers + (on ? 1 : -1) } : c,
        );
      }),
  };
}

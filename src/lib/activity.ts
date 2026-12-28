/**
 * Activity: what happened to you. Seated, seated back, likes, comments,
 * word results, anonymous poll picks. Stored in Supabase `notifications`.
 */
import { useEffect, useSyncExternalStore } from "react";
import {
  AtSign,
  Cake,
  Camera,
  Crown,
  DoorOpen,
  Eye,
  Gamepad2,
  Handshake,
  Heart,
  Megaphone,
  MessageCircle,
  Sparkles,
  Trophy,
  Type,
  Vote,
  type LucideIcon,
  Swords,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { _get, friendById, seatedFriends, showBanner, useSocial } from "@/lib/social";

export type Activity = {
  id: string;
  kind: "seated" | "seated_back" | "like" | "comment" | "word_done" | "poll" | "drop" | string;
  actor: string | null;
  /** Name of the person, filled in when we load it. */
  actorName?: string;
  ref: string | null;
  body: string;
  at: number;
  read: boolean;
};

type State = { items: Activity[]; loaded: boolean };
let store: State = { items: [], loaded: false };
const listeners = new Set<() => void>();
const set = (s: State) => {
  store = s;
  listeners.forEach((l) => l());
};

let liveFor: string | null = null;
let channel: ReturnType<typeof supabase.channel> | null = null;

async function load(me: string) {
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(80);
  const rows = (data ?? []) as {
    id: string;
    kind: string;
    actor: string | null;
    ref: string | null;
    body: string;
    created_at: string;
    read_at: string | null;
  }[];
  const ids = [...new Set(rows.map((r) => r.actor).filter(Boolean))] as string[];
  const names: Record<string, string> = {};
  if (ids.length) {
    const { data: ps } = await supabase.from("profiles").select("id,display_name").in("id", ids);
    for (const p of (ps ?? []) as { id: string; display_name: string }[])
      names[p.id] = p.display_name;
  }
  if (liveFor !== me) return;
  set({
    loaded: true,
    items: rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      actor: r.actor,
      actorName: r.actor ? names[r.actor] : undefined,
      ref: r.ref,
      body: r.body,
      at: new Date(r.created_at).getTime(),
      read: !!r.read_at,
    })),
  });
}

function demoItems(): Activity[] {
  const f = seatedFriends();
  const now = Date.now();
  const m = 60_000;
  const pick = (i: number) => f[i % Math.max(1, f.length)];
  return [
    { kind: "poll", actor: null, body: "Most likely to become famous", at: now - 9 * m },
    { kind: "seated_back", actor: pick(1)?.id, at: now - 40 * m },
    { kind: "like", actor: pick(2)?.id, ref: "post:p1", at: now - 2 * 60 * m },
    { kind: "comment", actor: pick(3)?.id, body: "this is SO you 😭", at: now - 5 * 60 * m },
    { kind: "seated", actor: pick(4)?.id, at: now - 26 * 60 * m },
    {
      kind: "word_done",
      actor: pick(0)?.id,
      body: "cracked your word in 4/6",
      at: now - 30 * 60 * m,
    },
  ].map((x, i) => ({
    id: `demo-${i}`,
    ref: null,
    body: "",
    read: i > 1,
    ...x,
    actor: x.actor ?? null,
    actorName: f.find((p) => p.id === x.actor)?.name,
  }));
}

function ensure() {
  const s = _get();
  if (s.mode === "live" && s.me) {
    if (liveFor === s.me.id) return;
    const me = s.me.id;
    liveFor = me;
    void load(me);
    if (channel) void supabase.removeChannel(channel);
    channel = supabase
      .channel(`activity:${me}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${me}` },
        ({ new: row }) => {
          void load(me).then(() => {
            const a = store.items.find((i) => i.id === (row as { id?: string }).id);
            if (!a) return;
            const f = a.actor ? friendById(a.actor) : undefined;
            showBanner({
              id: `act-${a.id}`,
              title: a.actorName ?? f?.name ?? "25",
              body: describe(a).text,
              to: linkFor(a),
              avatar: f?.avatar || undefined,
              initials: f?.initials ?? a.actorName?.slice(0, 2).toUpperCase() ?? "25",
              color: f?.color,
              onOpen: () => void markRead(a.id),
            });
          });
        },
      )
      .subscribe();
  } else if (s.mode === "demo" && liveFor !== "demo") {
    liveFor = "demo";
    if (channel) void supabase.removeChannel(channel);
    channel = null;
    set({ loaded: true, items: demoItems() });
  }
}

export function useActivity() {
  const s = useSocial();
  const st = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => store,
    () => store,
  );
  useEffect(ensure, [s.mode, s.me?.id]);
  return st;
}

export const unreadCount = (s: State) => s.items.filter((i) => !i.read).length;

/** Mark one notification read (tapping it, or its banner). */
export async function markRead(id?: string) {
  if (!id) return;
  const it = store.items.find((i) => i.id === id);
  if (!it || it.read) return;
  set({ ...store, items: store.items.map((i) => (i.id === id ? { ...i, read: true } : i)) });
  if (_get().mode === "live")
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
}

/** Where a notification takes you (same places as the phone notifications). */
export function linkFor(a: Activity): string {
  const ref = a.ref ?? "";
  switch (a.kind) {
    case "seated":
    case "seated_back":
    case "quiz_ace":
      return a.actor ? `/app/seat/${a.actor}` : "/app/people";
    case "quiz_try":
    case "unseated":
      return "/app/people";
    case "like":
    case "comment":
    case "reply":
    case "post":
    case "post_tag":
    case "post_tag_all":
    case "reply_tag":
    case "comment_tag":
      // Open that scene (ref is "post:<id>").
      return ref.includes(":") ? `/app/feed?post=${ref.split(":")[1]}` : "/app/feed";
    case "word_done":
      return ref.startsWith("game:") ? `/app/play/${ref.slice(5)}` : "/app/games";
    case "poll":
      return "/app/polls";
    case "ny_thanks":
    case "ny_promise":
    case "ny_back":
    case "ny_heart":
    case "ny_share":
      return `/app/new-year?note=${ref.slice(3)}`;
    case "ny_keep":
      return "/app/new-year";
    case "card_ready":
    case "card":
      return "/app/card/me";
    case "drop":
    case "drop_like":
    case "drop_comment":
      return "/app/drop";
    case "game_win":
    case "daily_score":
    case "daily_top":
    case "word_daily":
    case "beat":
      return "/app/games";
    case "mention_all":
      return ref.startsWith("group:") ? `/app/group/${ref.slice(6)}` : "/app/chats";
    default:
      return "/app/activity";
  }
}

export async function markAllRead() {
  if (!store.items.some((i) => !i.read)) return;
  set({ ...store, items: store.items.map((i) => ({ ...i, read: true })) });
  if (_get().mode === "live") {
    await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .is("read_at", null);
  }
}

/** One line of text for an activity item. */
export function describe(a: Activity): { Icon: LucideIcon; tone: string; text: string } {
  const who = a.actorName?.split(" ")[0] ?? "Someone";
  switch (a.kind) {
    case "seated":
      return {
        Icon: Eye,
        tone: "var(--sky)",
        text: `${who} put you in their 25. Seat them back, or remove yourself.`,
      };
    case "unseated":
      return {
        Icon: DoorOpen,
        tone: "var(--ink-3)",
        text: `${who} removed themselves from your 25`,
      };
    case "seated_back":
      return {
        Icon: Handshake,
        tone: "var(--lime)",
        text: `${who} seated you back. Chats unlocked.`,
      };
    case "like":
      return {
        Icon: Heart,
        tone: "var(--hot)",
        text: `${who} liked your ${a.ref?.startsWith("reel") ? "reel" : "post"}`,
      };
    case "comment":
      return { Icon: MessageCircle, tone: "var(--sky)", text: `${who} commented: ${a.body}` };
    case "word_done":
      return { Icon: Type, tone: "var(--sun)", text: `${who} ${a.body}` };
    case "poll":
      return {
        Icon: Vote,
        tone: "var(--pink)",
        text: `Someone in your 25 picked you for “${a.body}”`,
      };
    case "ny_thanks":
      return { Icon: Heart, tone: "var(--sun)", text: `${who} wanted to thank you. Open it.` };
    case "ny_promise":
      return { Icon: Handshake, tone: "var(--sun)", text: `${who} made you a promise. Open it.` };
    case "ny_back":
      return { Icon: Handshake, tone: "var(--lime)", text: `${who} promised you something back` };
    case "ny_heart":
      return { Icon: Heart, tone: "var(--hot)", text: `${who} loved what you wrote` };
    case "ny_share":
      return {
        Icon: Handshake,
        tone: "var(--sky)",
        text: `${who} wants to share your promise in Scenes. Only if you say yes too.`,
      };
    case "ny_keep":
      return {
        Icon: Handshake,
        tone: "var(--lime)",
        text: `${who} will keep you to it: ${a.body}`,
      };
    case "card_ready":
      return { Icon: Cake, tone: "var(--pink)", text: `Happy birthday! ${a.body}` };
    case "card":
      return { Icon: Cake, tone: "var(--pink)", text: `${who} signed your birthday card` };
    case "drop_like":
      return { Icon: Heart, tone: "var(--hot)", text: `${who} liked your Drop` };
    case "drop_comment":
      return {
        Icon: MessageCircle,
        tone: "var(--sky)",
        text: `${who} commented on your Drop: ${a.body}`,
      };
    case "quiz_ace":
      return {
        Icon: Crown,
        tone: "var(--sun)",
        text: `${who} got ${a.body} on your quiz. ${a.body?.split("/")[0] === a.body?.split("/")[1] ? "Ride or Die." : "A Real One."}`,
      };
    case "quiz_try":
      return {
        Icon: Eye,
        tone: "var(--sky)",
        text: `${who} tried to add you. Got ${a.body} on your quiz.`,
      };
    case "post":
      return {
        Icon: Camera,
        tone: "var(--pink)",
        text: `${who} shared a new scene${a.body && !/^New (post|reel|photo|video)$/.test(a.body) ? `: ${a.body}` : ""}`,
      };
    case "post_tag":
      return { Icon: AtSign, tone: "var(--lime)", text: `${who} tagged you in a scene: ${a.body}` };
    case "post_tag_all":
      return {
        Icon: Megaphone,
        tone: "var(--pink)",
        text: `${who} tagged everyone in a scene: ${a.body}`,
      };
    case "reply":
      return { Icon: MessageCircle, tone: "var(--sky)", text: `${who} replied: ${a.body}` };
    case "reply_tag":
      return { Icon: AtSign, tone: "var(--lime)", text: `${who} tagged you in a reply: ${a.body}` };
    case "comment_tag":
      return {
        Icon: AtSign,
        tone: "var(--lime)",
        text: `${who} tagged you in a comment: ${a.body}`,
      };
    case "game_win":
      return { Icon: Trophy, tone: "var(--sun)", text: `${who} won ${a.body}` };
    case "mention_all":
      return { Icon: Megaphone, tone: "var(--pink)", text: `${who} mentioned everyone: ${a.body}` };
    case "daily_score":
      return { Icon: Gamepad2, tone: "var(--lime)", text: `${who} scored ${a.body}` };
    case "word_daily":
      return { Icon: Type, tone: "var(--sun)", text: `${who} ${a.body}` };
    case "beat":
      return {
        Icon: Swords,
        tone: "var(--pink)",
        text: `${who} just beat you in ${a.body}. Hit back!`,
      };
    case "daily_top":
      return { Icon: Crown, tone: "var(--sun)", text: `${who} took #1 in today's game: ${a.body}` };
    case "drop":
      return { Icon: Camera, tone: "var(--lime)", text: `${who} posted their Drop` };
    default:
      return { Icon: Sparkles, tone: "var(--sun)", text: a.body || "Something happened" };
  }
}

/**
 * Go to a link like "/app/feed?post=123" (the router wants the ?query passed
 * separately, not inside the path).
 */
export function openLink(
  navigate: (o: { to: string; search?: Record<string, string> }) => unknown,
  url: string,
) {
  const [path, query] = url.split("?");
  const search = query ? Object.fromEntries(new URLSearchParams(query)) : undefined;
  navigate({ to: path, ...(search ? { search } : {}) });
}

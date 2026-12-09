/**
 * Chat extras shared by the web and phone apps: emoji reactions, voice notes,
 * GIFs and stickers. The web components (ChatExtras.tsx, GifPicker.tsx) draw
 * them; this is the data side.
 */
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { _get, _set, useSocial } from "@/lib/social";
import { uploadMediaAt } from "@/lib/live";
import { uuid } from "@/lib/uuid";

export const REACTIONS = ["❤️", "😂", "😮", "😭", "🔥", "👍"];

// ---------- Reactions store ----------
type RState = Record<string, Record<string, string>>; // msg -> person ("me") -> emoji
let rstore: RState = {};
const rlisteners = new Set<() => void>();
const rset = (s: RState) => {
  rstore = s;
  rlisteners.forEach((l) => l());
  if (_get().mode !== "live") {
    try {
      localStorage.setItem("tf.reactions.v1", JSON.stringify(rstore));
    } catch {
      // ignore
    }
  }
};
let rFor: string | null = null;
let rChannel: ReturnType<typeof supabase.channel> | null = null;
let rTimer: ReturnType<typeof setTimeout> | null = null;

async function loadReactions(me: string) {
  const { data } = await supabase.from("reactions").select("msg_id,user_id,emoji").limit(5000);
  const next: RState = {};
  for (const r of (data ?? []) as { msg_id: string; user_id: string; emoji: string }[])
    (next[r.msg_id] ??= {})[r.user_id === me ? "me" : r.user_id] = r.emoji;
  if (rFor === me) {
    rstore = next;
    rlisteners.forEach((l) => l());
  }
}

export function useReactions() {
  const s = useSocial();
  const st = useSyncExternalStore(
    (l) => {
      rlisteners.add(l);
      return () => rlisteners.delete(l);
    },
    () => rstore,
    () => rstore,
  );
  useEffect(() => {
    if (s.mode === "live" && s.me) {
      if (rFor === s.me.id) return;
      const me = s.me.id;
      rFor = me;
      void loadReactions(me);
      if (rChannel) void supabase.removeChannel(rChannel);
      rChannel = supabase
        .channel(`reactions:${me}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, () => {
          if (rTimer) clearTimeout(rTimer);
          rTimer = setTimeout(() => void loadReactions(me), 400);
        })
        .subscribe();
    } else if (s.mode === "demo" && rFor !== "demo") {
      rFor = "demo";
      try {
        rstore = JSON.parse(localStorage.getItem("tf.reactions.v1") ?? "{}");
      } catch {
        rstore = {};
      }
      rlisteners.forEach((l) => l());
    }
  }, [s.mode, s.me]);
  return st;
}

export async function react(msgId: string, emoji: string | null) {
  const cur = { ...(rstore[msgId] ?? {}) };
  if (emoji) cur.me = emoji;
  else delete cur.me;
  rset({ ...rstore, [msgId]: cur });
  const s = _get();
  if (s.mode !== "live" || !s.me) return;
  if (emoji)
    await supabase
      .from("reactions")
      .upsert({ msg_id: msgId, user_id: s.me.id, emoji }, { onConflict: "msg_id,user_id" });
  else await supabase.from("reactions").delete().eq("msg_id", msgId).eq("user_id", s.me.id);
}

/** "voice:<path or url>|<seconds>" */
export const voiceRef = (src: string, secs: number) => `voice:${src}|${Math.round(secs)}`;
export function parseVoice(ref?: string) {
  if (!ref?.startsWith("voice:")) return null;
  const [src, secs] = ref.slice(6).split("|");
  return { src, secs: Number(secs) || 0 };
}

/** Where a recording goes: a Blob (web) or a file on the phone. */
const extOf = (source: string | Blob, fallback = "m4a") =>
  typeof source === "string"
    ? (/\.(\w+)(?:\?|$)/.exec(source)?.[1] ?? fallback)
    : source.type.includes("mp4")
      ? "m4a"
      : source.type.includes("ogg")
        ? "ogg"
        : "webm";

/** Send a voice note in a 1:1 chat (a recorded Blob, or a file path on the phone). */
export async function sendVoice(friendId: string, source: string | Blob, secs: number) {
  const s = _get();
  const id = uuid();
  const local = typeof source === "string" ? source : URL.createObjectURL(source);
  _set((st) => ({
    ...st,
    chats: {
      ...st.chats,
      [friendId]: [
        ...(st.chats[friendId] ?? []),
        {
          id,
          from: "me",
          text: "Voice note",
          sharedPostId: voiceRef(local, secs),
          at: Date.now(),
          status: "sent",
        },
      ],
    },
  }));
  if (s.mode !== "live" || !s.me) return;
  const path = await uploadMediaAt("", source, extOf(source));
  const { error } = await supabase.from("messages").insert({
    id,
    sender: s.me.id,
    recipient: friendId,
    body: "Voice note",
    shared_ref: voiceRef(path, secs),
  });
  if (error) throw new Error(error.message);
}
export { extOf as voiceExt };

// ---------- GIFs and stickers ----------

export type Gif = { id: string; url: string; w: number; h: number };

/** GIPHY search through our server (keeps the key there). */
export async function searchGifs(q: string): Promise<Gif[]> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const r = await fetch(`${window.location.origin}/api/gif?q=${encodeURIComponent(q)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const body = (await r.json().catch(() => null)) as Gif[] | { error?: string } | null;
  if (!r.ok || !Array.isArray(body))
    throw new Error(
      (body as { error?: string } | null)?.error ?? "GIFs aren't available right now.",
    );
  return body;
}

/** Send a GIF ("gif:<url>") or sticker ("sticker:<id>") to a friend. */
export async function sendRichToFriend(friendId: string, ref: string) {
  const s = _get();
  const id = uuid();
  _set((st) => ({
    ...st,
    chats: {
      ...st.chats,
      [friendId]: [
        ...(st.chats[friendId] ?? []),
        { id, from: "me", sharedPostId: ref, at: Date.now(), status: "sent" },
      ],
    },
  }));
  if (s.mode !== "live" || !s.me) return;
  const { error } = await supabase
    .from("messages")
    .insert({ id, sender: s.me.id, recipient: friendId, body: null, shared_ref: ref });
  if (error) throw new Error(error.message);
}

/** Group chats with people from your mutual 25. */
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  _get,
  friendById,
  mutualFriends,
  showBanner,
  useSocial,
  tapPoll,
  type Poll,
} from "@/lib/social";
import { signedMedia, uploadMediaAt } from "@/lib/live";
import { prepareMedia } from "@/lib/chatMedia";
import { uuid } from "@/lib/uuid";
import { voiceExt } from "@/lib/chatExtras";

export type GMsg = {
  id: string;
  from: string;
  text?: string;
  ref?: string;
  at: number;
  /** A poll ("ref" is "poll"; the question is "text"). */
  poll?: Poll;
  /** The message this one replies to. */
  replyTo?: string;
  /** Deleted for everyone by the sender. */
  deleted?: boolean;
};
export type Group = {
  id: string;
  name: string;
  emoji: string;
  /** Group photo (signed link), if one was set. */
  avatar?: string;
  createdBy: string;
  members: string[];
};
export type Member = {
  id: string;
  name: string;
  initials: string;
  avatar?: string;
  color?: string;
  username?: string;
};

type State = {
  groups: Group[];
  msgs: Record<string, GMsg[]>;
  people: Record<string, Member>;
  /** When each member last read each group: readAt[groupId][memberId] (ms). */
  readAt: Record<string, Record<string, number>>;
  loaded: boolean;
};
let store: State = { groups: [], msgs: {}, people: {}, readAt: {}, loaded: false };
const listeners = new Set<() => void>();
function set(fn: (s: State) => State) {
  store = fn(store);
  listeners.forEach((l) => l());
  if (_get().mode !== "live") {
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify({ groups: store.groups, msgs: store.msgs }));
    } catch {
      // ignore
    }
  }
}

const DEMO_KEY = "tf.groups.v1";
const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function demoState(): State {
  const f = mutualFriends().slice(0, 4);
  const now = Date.now();
  const g: Group = {
    id: "demo-goa",
    name: "Goa gang",
    emoji: "🏖️",
    createdBy: "me",
    members: ["me", ...f.map((x) => x.id)],
  };
  const lines = [
    "December plan is ON?",
    "only if someone else books 😭",
    "I'll make the itinerary",
    "famous last words",
  ];
  const msgs = {
    [g.id]: f.map((x, i) => ({
      id: `dg${i}`,
      from: x.id,
      text: lines[i],
      at: now - (4 - i) * 900_000,
    })),
  };
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY) ?? "null") as Pick<
      State,
      "groups" | "msgs"
    > | null;
    if (saved?.groups?.length)
      return { groups: saved.groups, msgs: saved.msgs, people: {}, readAt: {}, loaded: true };
  } catch {
    // ignore
  }
  return { groups: [g], msgs, people: {}, readAt: {}, loaded: true };
}

let liveFor: string | null = null;
let channel: ReturnType<typeof supabase.channel> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

async function load(me: string) {
  const { data: gs } = await supabase
    .from("groups")
    .select("id,name,emoji,created_by,avatar_path" as "id,name,emoji,created_by");
  const groups = (gs ?? []) as {
    id: string;
    name: string;
    emoji: string;
    created_by: string;
    avatar_path?: string | null;
  }[];
  const photos = await signedMedia(groups.map((g) => g.avatar_path ?? "").filter(Boolean));
  const ids = groups.map((g) => g.id);
  const [mem, msg] = ids.length
    ? await Promise.all([
        supabase.from("group_members").select("group_id,user_id,last_read_at").in("group_id", ids),
        supabase
          .from("group_messages")
          .select(
            "id,group_id,sender,body,shared_ref,created_at,poll_options,poll_multi,reply_to,deleted" as "id,group_id,sender,body,shared_ref,created_at",
          )
          .in("group_id", ids)
          .order("created_at", { ascending: false })
          .limit(1500),
      ])
    : [{ data: [] }, { data: [] }];
  const who = (id: string) => (id === me ? "me" : id);
  const members: Record<string, string[]> = {};
  const readAt: State["readAt"] = {};
  for (const r of (mem.data ?? []) as {
    group_id: string;
    user_id: string;
    last_read_at?: string | null;
  }[]) {
    (members[r.group_id] ??= []).push(who(r.user_id));
    if (r.last_read_at) (readAt[r.group_id] ??= {})[who(r.user_id)] = Date.parse(r.last_read_at);
    if (r.user_id === me && r.last_read_at)
      serverSeen[r.group_id] = Math.max(serverSeen[r.group_id] ?? 0, Date.parse(r.last_read_at));
  }
  const msgs: Record<string, GMsg[]> = {};
  for (const r of (
    (msg.data ?? []) as {
      id: string;
      group_id: string;
      sender: string;
      body: string | null;
      shared_ref: string | null;
      created_at: string;
      poll_options?: string[] | null;
      poll_multi?: boolean;
      reply_to?: string | null;
      deleted?: boolean | null;
    }[]
  ).reverse())
    (msgs[r.group_id] ??= []).push({
      id: r.id,
      from: who(r.sender),
      text: r.body ?? undefined,
      ref: r.shared_ref ?? undefined,
      at: Date.parse(r.created_at),
      replyTo: r.reply_to ?? undefined,
      deleted: !!r.deleted || undefined,
      poll: r.poll_options?.length
        ? {
            options: r.poll_options,
            multi: !!r.poll_multi,
            counts: r.poll_options.map(() => 0),
            mine: [],
            voters: 0,
            by: r.poll_options.map(() => []),
          }
        : undefined,
    });
  // Poll votes (everyone in the group can see who picked what).
  const polls = new Map(
    Object.values(msgs)
      .flat()
      .filter((m) => m.poll)
      .map((m) => [m.id, m.poll!] as const),
  );
  if (polls.size) {
    const { data: votes } = await supabase
      .from("group_poll_votes" as never)
      .select("message_id,user_id,option")
      .in("message_id", [...polls.keys()]);
    const seen = new Map<string, Set<string>>();
    for (const v of (votes ?? []) as { message_id: string; user_id: string; option: number }[]) {
      const p = polls.get(v.message_id);
      if (!p || v.option >= p.options.length) continue;
      p.counts[v.option] += 1;
      p.by![v.option].push(who(v.user_id));
      if (v.user_id === me) p.mine.push(v.option);
      const s = seen.get(v.message_id) ?? new Set();
      s.add(v.user_id);
      seen.set(v.message_id, s);
    }
    for (const [id, s] of seen) polls.get(id)!.voters = s.size;
  }
  // Names for members who aren't in your 25.
  const unknown = [...new Set(Object.values(members).flat())].filter(
    (id) => id !== "me" && !friendById(id),
  );
  const people: Record<string, Member> = {};
  if (unknown.length) {
    const { data } = await supabase
      .from("profiles")
      .select("id,display_name,username")
      .in("id", unknown);
    for (const p of (data ?? []) as { id: string; display_name: string; username?: string }[])
      people[p.id] = {
        id: p.id,
        name: p.display_name,
        initials: initials(p.display_name),
        username: p.username ?? undefined,
      };
  }
  if (liveFor !== me) return;
  store = {
    loaded: true,
    people,
    msgs,
    readAt,
    groups: groups.map((g) => ({
      id: g.id,
      name: g.name,
      emoji: g.emoji,
      avatar: g.avatar_path ? photos[g.avatar_path] : undefined,
      createdBy: who(g.created_by),
      members: members[g.id] ?? [],
    })),
  };
  listeners.forEach((l) => l());
}

export function useGroups() {
  const s = useSocial();
  const st = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => store,
    () => store,
  );
  useEffect(() => {
    if (s.mode === "live" && s.me) {
      if (liveFor === s.me.id) return;
      const me = s.me.id;
      liveFor = me;
      void load(me);
      if (channel) void supabase.removeChannel(channel);
      const reload = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => void load(me), 300);
      };
      channel = supabase
        .channel(`groups:${me}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "group_messages" },
          ({ new: row }) => {
            const m = row as {
              id: string;
              group_id: string;
              sender: string;
              body: string | null;
              shared_ref: string | null;
            };
            if (m.sender !== me) {
              const g = store.groups.find((x) => x.id === m.group_id);
              const who = member(m.sender, store);
              if (g)
                showBanner({
                  id: m.id,
                  title: `${g.emoji} ${g.name}`,
                  body: `${who.name.split(" ")[0]}: ${m.shared_ref === "poll" ? "📊 " : ""}${m.body ?? "New message"}`,
                  to: `/app/group/${g.id}`,
                  avatar: who.avatar,
                  initials: who.initials,
                  color: who.color,
                });
            }
            reload();
          },
        )
        // Someone read a group: just update their "read up to" mark.
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "group_members" },
          ({ new: row }) => {
            const r = row as { group_id: string; user_id: string; last_read_at: string | null };
            if (!r.last_read_at) return;
            const id = r.user_id === me ? "me" : r.user_id;
            const at = Date.parse(r.last_read_at);
            if (r.user_id === me)
              serverSeen[r.group_id] = Math.max(serverSeen[r.group_id] ?? 0, at);
            set((st) => ({
              ...st,
              readAt: { ...st.readAt, [r.group_id]: { ...st.readAt[r.group_id], [id]: at } },
            }));
          },
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "group_members" },
          reload,
        )
        .on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "group_members" },
          reload,
        )
        // A message deleted for everyone.
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "group_messages" },
          reload,
        )
        .on("postgres_changes", { event: "*", schema: "public", table: "groups" }, reload)
        .on("postgres_changes", { event: "*", schema: "public", table: "group_poll_votes" }, reload)
        .subscribe();
    } else if (s.mode === "demo" && liveFor !== "demo") {
      liveFor = "demo";
      if (channel) void supabase.removeChannel(channel);
      channel = null;
      store = demoState();
      listeners.forEach((l) => l());
    }
  }, [s.mode, s.me]);
  return st;
}

/**
 * Back in the app (or a notification was tapped): reload groups, since live
 * updates can be missed while the phone sleeps.
 */
let groupsHiddenAt = 0;
export function refreshGroups() {
  if (liveFor && liveFor !== "demo") void load(liveFor);
}
if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") groupsHiddenAt = Date.now();
    else if (Date.now() - groupsHiddenAt > 3000) refreshGroups();
  });

/** Display info for anyone in a group. */
export function member(id: string, st: State): Member {
  if (id === "me") {
    const me = _get().me;
    return {
      id,
      name: "You",
      initials: me?.initials ?? "YO",
      avatar: me?.avatar,
      username: me?.username,
    };
  }
  const f = friendById(id);
  if (f)
    return {
      id,
      name: f.name,
      initials: f.initials,
      avatar: f.avatar || undefined,
      color: f.color,
      username: (f as { username?: string }).username,
    };
  return st.people[id] ?? { id, name: "Someone", initials: "?" };
}

// ---------- Unread ----------
// Saved on the server per member (follows you across devices), with a local
// copy so opening a group clears its badge instantly.
const serverSeen: Record<string, number> = {};
const SEEN_KEY = "tf.groups.seen";
function seenMap(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function markSeen(groupId: string) {
  const m = seenMap();
  m[groupId] = Date.now();
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(m));
  } catch {
    // ignore
  }
  // Tell the server, so other devices and future logins know too.
  if (mine()) {
    serverSeen[groupId] = Date.now();
    // (A Supabase request is only sent once something waits on it.)
    void supabase
      .rpc("mark_group_read" as never, { p_group: groupId } as never)
      .then(() => undefined);
  }
}
/** Who in the group has read a message (everyone but the sender), and when. */
export function seenBy(st: State, groupId: string, msg: GMsg) {
  const g = st.groups.find((x) => x.id === groupId);
  const marks = st.readAt[groupId] ?? {};
  return (g?.members ?? [])
    .filter((m) => m !== msg.from && m !== "me")
    .map((m) => ({ id: m, at: (marks[m] ?? 0) >= msg.at ? marks[m] : null }));
}

export function unreadIn(st: State, groupId: string) {
  const since = Math.max(seenMap()[groupId] ?? 0, serverSeen[groupId] ?? 0);
  return (st.msgs[groupId] ?? []).filter((m) => m.from !== "me" && m.at > since).length;
}

// ---------- Actions ----------
const mine = () => _get().mode === "live" && _get().me;

export async function createGroup(name: string, emoji: string, memberIds: string[]) {
  const id = uuid();
  if (!mine()) {
    set((s) => ({
      ...s,
      groups: [{ id, name, emoji, createdBy: "me", members: ["me", ...memberIds] }, ...s.groups],
    }));
    return id;
  }
  const me = _get().me!.id;
  const g = await supabase.from("groups").insert({ id, name, emoji, created_by: me });
  if (g.error) throw new Error(g.error.message);
  const self = await supabase.from("group_members").insert({ group_id: id, user_id: me });
  if (self.error) throw new Error(self.error.message);
  if (memberIds.length) {
    const r = await supabase
      .from("group_members")
      .insert(memberIds.map((u) => ({ group_id: id, user_id: u })));
    if (r.error) throw new Error(r.error.message);
  }
  await load(me);
  return id;
}

function pushLocal(groupId: string, m: GMsg) {
  set((s) => ({ ...s, msgs: { ...s.msgs, [groupId]: [...(s.msgs[groupId] ?? []), m] } }));
}

export async function sendToGroup(groupId: string, text: string, replyTo?: string) {
  const t = text.trim();
  if (!t) return;
  const id = uuid();
  pushLocal(groupId, { id, from: "me", text: t, at: Date.now(), replyTo });
  if (!mine()) return;
  const { error } = await supabase.from("group_messages").insert({
    id,
    group_id: groupId,
    sender: _get().me!.id,
    body: t,
    ...(replyTo ? { reply_to: replyTo } : {}),
  });
  if (error) throw new Error(error.message);
}

/** Delete your own group message for everyone. */
export async function deleteGroupMessage(groupId: string, msgId: string) {
  set((s) => ({
    ...s,
    msgs: {
      ...s.msgs,
      [groupId]: (s.msgs[groupId] ?? []).map((m) =>
        m.id === msgId
          ? {
              ...m,
              text: undefined,
              ref: undefined,
              poll: undefined,
              replyTo: undefined,
              deleted: true,
            }
          : m,
      ),
    },
  }));
  if (!mine()) return;
  const { error } = await supabase.rpc("delete_group_message" as never, { p_id: msgId } as never);
  if (error) throw new Error(error.message);
}

/** A voice note to a group: a recorded Blob (web) or a file on the phone. */
export async function sendGroupVoice(groupId: string, source: string | Blob, secs: number) {
  const id = uuid();
  const ref = (src: string) => `voice:${src}|${Math.round(secs)}`;
  pushLocal(groupId, {
    id,
    from: "me",
    text: "Voice note",
    ref: ref(typeof source === "string" ? source : URL.createObjectURL(source)),
    at: Date.now(),
  });
  if (!mine()) return;
  const path = await uploadMediaAt(`g/${groupId}`, source, voiceExt(source));
  const { error } = await supabase.from("group_messages").insert({
    id,
    group_id: groupId,
    sender: _get().me!.id,
    body: "Voice note",
    shared_ref: ref(path),
  });
  if (error) throw new Error(error.message);
}

export async function addMembers(groupId: string, ids: string[]) {
  if (!mine()) {
    set((s) => ({
      ...s,
      groups: s.groups.map((g) =>
        g.id === groupId ? { ...g, members: [...new Set([...g.members, ...ids])] } : g,
      ),
    }));
    return;
  }
  const { error } = await supabase
    .from("group_members")
    .insert(ids.map((u) => ({ group_id: groupId, user_id: u })));
  if (error)
    throw new Error(
      /25/.test(error.message)
        ? error.message
        : "Couldn't add them. Only people in your mutual 25.",
    );
  await load(_get().me!.id);
}

export async function leaveGroup(groupId: string) {
  set((s) => ({ ...s, groups: s.groups.filter((g) => g.id !== groupId) }));
  if (!mine()) return;
  await supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", _get().me!.id);
}

/** Delete a group for everyone (only the person who made it can). */
export async function deleteGroup(groupId: string) {
  if (mine()) {
    const { error } = await supabase.rpc("delete_group" as never, { p_group: groupId } as never);
    if (error) throw new Error(error.message);
  }
  set((s) => {
    const msgs = { ...s.msgs };
    delete msgs[groupId];
    return { ...s, groups: s.groups.filter((g) => g.id !== groupId), msgs };
  });
}

/** Send a photo or video to a group. */
export async function sendGroupMedia(groupId: string, file: File) {
  const { blob, kind, ext } = await prepareMedia(file);
  await sendGroupMediaFrom(groupId, blob, kind, ext, URL.createObjectURL(blob));
}

/** Send a photo or video from any source (a Blob on the web, a file on the phone). */
export async function sendGroupMediaFrom(
  groupId: string,
  source: string | Blob,
  kind: "img" | "vid",
  ext: string,
  preview: string,
) {
  const id = uuid();
  const label = kind === "vid" ? "Video" : "Photo";
  pushLocal(groupId, { id, from: "me", text: label, ref: `${kind}:${preview}`, at: Date.now() });
  if (!mine()) return;
  const path = await uploadMediaAt(`g/${groupId}`, source, ext);
  const { error } = await supabase.from("group_messages").insert({
    id,
    group_id: groupId,
    sender: _get().me!.id,
    body: label,
    shared_ref: `${kind}:${path}`,
  });
  if (error) throw new Error(error.message);
}

/** Send a poll: a question and 2-4 options, single or multiple choice. */
export async function sendGroupPoll(
  groupId: string,
  question: string,
  options: string[],
  multi: boolean,
) {
  const q = question.trim();
  const opts = options.map((o) => o.trim()).filter(Boolean);
  if (!q || opts.length < 2) return;
  const id = uuid();
  const poll: Poll = {
    options: opts,
    multi,
    counts: opts.map(() => 0),
    mine: [],
    voters: 0,
    by: opts.map(() => []),
  };
  pushLocal(groupId, { id, from: "me", text: q, ref: "poll", poll, at: Date.now() });
  if (!mine()) return;
  const { error } = await supabase.from("group_messages").insert({
    id,
    group_id: groupId,
    sender: _get().me!.id,
    body: q,
    shared_ref: "poll",
    poll_options: opts,
    poll_multi: multi,
  } as never);
  if (error) throw new Error(error.message);
}

const pollQueue: Record<string, Promise<void>> = {};

/** Tap an option on a group poll: counts straight away (tap again to undo). */
export async function voteGroupPoll(groupId: string, msgId: string, option: number) {
  const before = store.msgs[groupId]?.find((m) => m.id === msgId);
  if (!before?.poll) return;
  const { next, added, removed } = tapPoll(before.poll, option);
  set((s) => ({
    ...s,
    msgs: {
      ...s.msgs,
      [groupId]: (s.msgs[groupId] ?? []).map((x) => (x.id === msgId ? { ...x, poll: next } : x)),
    },
  }));
  if (!mine()) return;
  const me = _get().me!.id;
  const run = (pollQueue[msgId] ?? Promise.resolve()).then(async () => {
    if (removed.length) {
      const { error } = await supabase
        .from("group_poll_votes" as never)
        .delete()
        .eq("message_id" as never, msgId as never)
        .eq("user_id" as never, me as never)
        .in("option" as never, removed as never);
      if (error) throw new Error(error.message);
    }
    if (added.length) {
      const { error } = await supabase
        .from("group_poll_votes" as never)
        .insert(added.map((o) => ({ message_id: msgId, user_id: me, option: o })) as never);
      if (error) throw new Error(error.message);
    }
  });
  pollQueue[msgId] = run.catch(() => undefined);
  try {
    await run;
  } catch (e) {
    if (liveFor) void load(liveFor);
    throw e;
  }
}

/** Send a GIF ("gif:<url>") or sticker ("sticker:<id>") to a group. */
export async function sendGroupRich(groupId: string, ref: string) {
  const id = uuid();
  pushLocal(groupId, { id, from: "me", ref, at: Date.now() });
  if (!mine()) return;
  const { error } = await supabase
    .from("group_messages")
    .insert({ id, group_id: groupId, sender: _get().me!.id, body: null, shared_ref: ref });
  if (error) throw new Error(error.message);
}

/** Set the group's photo (any member can). */
export async function setGroupPhoto(groupId: string, file: File) {
  const { blob, kind, ext } = await prepareMedia(file);
  if (kind !== "img") throw new Error("Pick a photo, not a video.");
  const local = URL.createObjectURL(blob);
  set((s) => ({
    ...s,
    groups: s.groups.map((g) => (g.id === groupId ? { ...g, avatar: local } : g)),
  }));
  if (!mine()) return;
  const path = await uploadMediaAt(`g/${groupId}`, blob, ext);
  const { error } = await supabase
    .from("groups")
    .update({ avatar_path: path } as never)
    .eq("id", groupId);
  if (error) throw new Error(error.message);
}

/** "@aman hey" → the @-word being typed at the end of the text, or null. */
export function mentionQuery(text: string) {
  const m = /(^|\s)@([\w.]*)$/.exec(text);
  return m ? m[2].toLowerCase() : null;
}

/** Split message text into plain parts and @mentions of group members. */
export function splitMentions(text: string, members: Member[]) {
  const byName = new Map(
    members.filter((m) => m.username).map((m) => [m.username!.toLowerCase(), m]),
  );
  const parts: { text: string; who?: Member }[] = [];
  let last = 0;
  for (const m of text.matchAll(/@([\w.]+)/g)) {
    const handle = m[1].replace(/\.+$/, "").toLowerCase();
    // @all / @everyone counts as mentioning you too.
    const who =
      handle === "all" || handle === "everyone"
        ? { id: "me", name: "everyone", initials: "" }
        : byName.get(handle);
    if (!who) continue;
    const start = m.index!;
    const end = start + 1 + handle.length;
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ text: text.slice(start, end), who });
    last = end;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

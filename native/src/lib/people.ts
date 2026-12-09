/** Name and face for anyone who shows up in Scenes, chats or comments. */
import { _get, friendById, meView } from "@/lib/social";

export function personOf(id: string) {
  if (id === "me") {
    const me = meView();
    const s = _get();
    return { name: "You", avatar: me.avatar, initials: me.initials, color: undefined as string | undefined, username: s.me?.username };
  }
  const f = friendById(id) ?? _get().others[id];
  return {
    name: f?.name ?? "Someone",
    avatar: f?.avatar || undefined,
    initials: f?.initials ?? "?",
    color: f?.color,
    username: (f as { username?: string } | undefined)?.username,
  };
}

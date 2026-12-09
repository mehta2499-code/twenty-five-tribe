/**
 * Send a photo or video in a 1:1 chat: it shows right away (from a local
 * preview), then uploads and saves. Shared by the web and phone apps.
 */
import { supabase } from "@/integrations/supabase/client";
import { uploadMediaAt } from "@/lib/live";
import { _get, _set, fileToImage } from "@/lib/social";
import { uuid } from "@/lib/uuid";

/** Biggest video you can send in a chat. */
export const MAX_CHAT_VIDEO_MB = 50;

export async function sendMediaTo(
  friendId: string,
  source: string | Blob,
  kind: "img" | "vid",
  ext: string,
  /** Something the phone or browser can show before the upload finishes. */
  preview: string,
) {
  const s = _get();
  const id = uuid();
  const label = kind === "vid" ? "Video" : "Photo";
  _set((st) => ({
    ...st,
    chats: {
      ...st.chats,
      [friendId]: [
        ...(st.chats[friendId] ?? []),
        {
          id,
          from: "me",
          text: label,
          sharedPostId: `${kind}:${preview}`,
          at: Date.now(),
          status: "sent",
        },
      ],
    },
  }));
  if (s.mode !== "live" || !s.me) return;
  const path = await uploadMediaAt("", source, ext);
  const { error } = await supabase.from("messages").insert({
    id,
    sender: s.me.id,
    recipient: friendId,
    body: label,
    shared_ref: `${kind}:${path}`,
  });
  if (error) throw new Error(error.message);
}

/** Read a picked file: photos are downscaled, videos checked for size. */
export async function prepareMedia(
  file: File,
): Promise<{ blob: Blob; kind: "img" | "vid"; ext: string }> {
  if (file.type.startsWith("video/")) {
    if (file.size > MAX_CHAT_VIDEO_MB * 1024 * 1024)
      throw new Error(`Videos can be up to ${MAX_CHAT_VIDEO_MB} MB.`);
    return { blob: file, kind: "vid", ext: file.type.includes("quicktime") ? "mov" : "mp4" };
  }
  const dataUrl = await fileToImage(file, 1600);
  const blob = await (await fetch(dataUrl)).blob();
  return { blob, kind: "img", ext: "jpg" };
}

/** Voice notes (chats and Scenes): how a recording is referred to and stored. */

/** "voice:<path or url>|<seconds>" */
export const voiceRef = (src: string, secs: number) => `voice:${src}|${Math.round(secs)}`;
export function parseVoice(ref?: string) {
  if (!ref?.startsWith("voice:")) return null;
  const [src, secs] = ref.slice(6).split("|");
  return { src, secs: Number(secs) || 0 };
}

/** Where a recording goes: a Blob (web) or a file on the phone. */
export const extOf = (source: string | Blob, fallback = "m4a") =>
  typeof source === "string"
    ? (/\.(\w+)(?:\?|$)/.exec(source)?.[1] ?? fallback)
    : source.type.includes("mp4")
      ? "m4a"
      : source.type.includes("ogg")
        ? "ogg"
        : "webm";

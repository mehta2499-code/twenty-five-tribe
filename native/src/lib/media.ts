/** Signed links for stored photos/videos, with local files passed straight through. */
import { useEffect, useState } from "react";
import { signedMedia } from "@/lib/live";

const LOCAL = /^(blob:|https?:|data:|file:|content:|ph:)/;

/** "img:<path>" / "vid:<path>" refs used by chat messages. */
export function parseMedia(ref?: string) {
  if (!ref) return null;
  if (ref.startsWith("img:")) return { kind: "img" as const, src: ref.slice(4) };
  if (ref.startsWith("vid:")) return { kind: "vid" as const, src: ref.slice(4) };
  return null;
}

export function useMediaUrl(src?: string | null) {
  const [url, setUrl] = useState<string | null>(src && LOCAL.test(src) ? src : null);
  useEffect(() => {
    if (!src) return setUrl(null);
    if (LOCAL.test(src)) return setUrl(src);
    let alive = true;
    void signedMedia([src]).then((x) => alive && setUrl(x[src] ?? null));
    return () => {
      alive = false;
    };
  }, [src]);
  return url;
}

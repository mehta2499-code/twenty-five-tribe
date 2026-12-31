/**
 * Photos in comments (Scenes and the Drop). A photo comment is stored as
 * "photo:<path in your media folder>", like GIFs are "gif:<url>". Anyone who
 * can see the comment can see the photo (a storage rule checks that).
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, Loader2 } from "lucide-react";
import { signedMedia, uploadMediaAt } from "@/lib/live";
import { _get, fileToImage } from "@/lib/social";

export const isPhotoRef = (v?: string | null) => !!v && v.startsWith("photo:");

/** Shrink, upload, and return the comment body for a picked photo. */
export async function uploadCommentPhoto(file: File): Promise<string> {
  const data = await fileToImage(file, 1280);
  // Demo mode: no upload, keep the picture in the comment itself.
  if (_get().mode !== "live") return `photo:${data}`;
  const path = await uploadMediaAt("", data, "jpg");
  return `photo:${path}`;
}

/** The photo in a comment. Tap it to see it full size. */
export function CommentPhoto({ value, size = 220 }: { value: string; size?: number }) {
  const ref = value.slice("photo:".length);
  const local = ref.startsWith("data:") || ref.startsWith("blob:");
  const [url, setUrl] = useState<string | null>(local ? ref : null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (local) return;
    let alive = true;
    void signedMedia([ref]).then((m) => alive && setUrl(m[ref] ?? null));
    return () => {
      alive = false;
    };
  }, [ref, local]);
  return (
    <>
      <button
        type="button"
        onClick={() => url && setOpen(true)}
        aria-label="Open photo"
        className="block mt-1 rounded-xl overflow-hidden"
        style={{
          width: size,
          maxWidth: "100%",
          background: "var(--fill)",
          minHeight: url ? 0 : 120,
        }}
      >
        {url && (
          <img
            src={url}
            alt="Photo"
            loading="lazy"
            decoding="async"
            className="block w-full h-auto"
            style={{ maxHeight: size * 1.4, objectFit: "cover" }}
          />
        )}
      </button>
      {open &&
        url &&
        createPortal(
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close photo"
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.9)" }}
          >
            <img src={url} alt="Photo" className="max-w-full max-h-full rounded-xl" />
          </button>,
          document.body,
        )}
    </>
  );
}

/** The photo button for a comment box. Calls onPicked with the comment body. */
export function CommentPhotoButton({
  onPicked,
  onError,
  className,
  style,
}: {
  onPicked: (body: string) => void;
  onError?: (msg: string) => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label="Add a photo"
        className={
          className ??
          "w-9 h-9 shrink-0 rounded-full flex items-center justify-center hover:bg-[var(--fill)]"
        }
        style={style ?? { color: "var(--lime)" }}
      >
        {busy ? <Loader2 size={19} className="animate-spin" /> : <ImagePlus size={20} />}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          try {
            onPicked(await uploadCommentPhoto(f));
          } catch (err) {
            onError?.((err as Error).message || "Couldn't add that photo.");
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

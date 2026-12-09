/**
 * How photos become upload bodies. The web reads them with fetch + canvas;
 * the phone app swaps in its own reader (no canvas there).
 */
export type UploadBody = { body: Blob | ArrayBuffer; type?: string };

export const files: {
  /** Turn a photo/video source into something storage can upload. */
  read: (source: string | Blob) => Promise<UploadBody>;
  /** A small square-ish JPEG copy for avatars, or null to use the web canvas. */
  thumb: null | ((source: string | Blob, px: number) => Promise<UploadBody>);
  /** A tiny blurred JPEG data URL (Drop teasers), or null to use the web canvas. */
  blur: null | ((image: string) => Promise<string | undefined>);
} = {
  read: async (source) => {
    const blob = typeof source === "string" ? await (await fetch(source)).blob() : source;
    return { body: blob, type: blob.type || undefined };
  },
  thumb: null,
  blur: null,
};

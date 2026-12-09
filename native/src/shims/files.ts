/**
 * Phone version of the shared photo reader: no canvas or Blob uploads here,
 * so photos are resized with expo-image-manipulator and sent as bytes.
 */
import { SaveFormat, ImageManipulator } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import { files } from "@/lib/files";

function bytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function jpeg(uri: string, maxPx: number, compress: number, shortSide = false) {
  const ctx = ImageManipulator.manipulate(uri);
  const probe = await ImageManipulator.manipulate(uri).renderAsync();
  const { width, height } = probe;
  const side = shortSide ? Math.min(width, height) : Math.max(width, height);
  if (side > maxPx) {
    const k = maxPx / side;
    ctx.resize({ width: Math.round(width * k), height: Math.round(height * k) });
  }
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ base64: true, compress, format: SaveFormat.JPEG });
  return { body: bytes(out.base64 ?? ""), type: "image/jpeg" };
}

const TYPES: Record<string, string> = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  m4v: "video/mp4",
  m4a: "audio/mp4",
  aac: "audio/aac",
  mp3: "audio/mpeg",
  caf: "audio/x-caf",
  "3gp": "video/3gpp",
  webm: "video/webm",
};

if (Platform.OS !== "web") {
  files.read = async (source) => {
    if (typeof source !== "string") return { body: source, type: source.type || undefined };
    // Photos: keep them sharp but not huge. Anything else: send the bytes as they are.
    if (/\.(jpe?g|png|heic|heif|webp)$/i.test(source) || source.startsWith("data:image"))
      return jpeg(source, 2048, 0.86);
    const ext = /\.(\w+)(?:\?|$)/.exec(source)?.[1]?.toLowerCase() ?? "";
    if (source.startsWith("file:")) {
      // Videos and voice notes on the phone: read the file straight from disk.
      const f = new File(source);
      return { body: await f.arrayBuffer(), type: TYPES[ext] ?? (f.type || undefined) };
    }
    const res = await fetch(source);
    return { body: await res.arrayBuffer(), type: res.headers.get("content-type") ?? TYPES[ext] };
  };
  // Drop teasers: a 24px-wide copy; stretched back up, it's a soft blur.
  files.blur = async (image) => {
    const img = await ImageManipulator.manipulate(image).resize({ width: 24 }).renderAsync();
    const out = await img.saveAsync({ base64: true, compress: 0.5, format: SaveFormat.JPEG });
    const url = `data:image/jpeg;base64,${out.base64 ?? ""}`;
    return out.base64 && url.length <= 4000 ? url : undefined;
  };
  files.thumb = async (source, px) => {
    if (typeof source !== "string") throw new Error("thumb needs a file");
    return jpeg(source, px, 0.82, true);
  };
}

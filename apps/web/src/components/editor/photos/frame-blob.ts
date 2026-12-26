import type { Framing } from "../draft-history";

// A draft id always refers to the same source. Avoid re-encoding on every keystroke.
const cache = new Map<string, Promise<Blob>>();

async function crop(blob: Blob, frame: Framing) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const w = image.naturalWidth * 100 / frame.zoom;
    const h = image.naturalHeight * 100 / frame.zoom;
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không thể căn ảnh trên thiết bị này.");
    ctx.drawImage(image, (image.naturalWidth - w) * frame.x / 100,
      (image.naturalHeight - h) * frame.y / 100, w, h, 0, 0, canvas.width, canvas.height);
    const result = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", 0.92));
    if (!result || result.size > 4194304) throw new Error("Không thể lưu vùng ảnh. Hãy đặt lại vùng ảnh.");
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function framedBlob(item: { id: string; blob: Blob; frame?: Framing }) {
  if (!item.frame) return Promise.resolve(item.blob);
  const { zoom, x, y } = item.frame;
  const key = [item.id, zoom, x, y].join(":");
  const existing = cache.get(key);
  if (existing) return existing;
  const pending = crop(item.blob, item.frame).catch(error => {
    cache.delete(key);
    throw error;
  });
  if (cache.size >= 12) cache.delete(cache.keys().next().value!);
  cache.set(key, pending);
  return pending;
}

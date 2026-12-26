import { trialFocus } from "./face-focus";

// Nén ảnh phía trình duyệt trước khi lưu nháp hoặc tải lên để ảnh chụp điện thoại (> 4 MB) luôn gửi được mượt.
const MAX_DIMENSION = 2048;
const SKIP_BELOW_BYTES = 1.5 * 1024 * 1024;
const TARGET_MAX_BYTES = 3.5 * 1024 * 1024;

type PhotoAnalysis = { ratio?: number; focus?: 20 | 50 | 80; sample?: Uint8ClampedArray; digest?: string };

export async function prepareDraftImage(raw: File) {
  if (!/^image\/(jpeg|png|webp)$/i.test(raw.type)) throw new Error("Chọn ảnh JPG, PNG hoặc WebP.");
  const analysis: PhotoAnalysis = {};
  const file = await compressImage(raw, analysis);
  try {
    if (file.size <= 4 * 1024 * 1024 && globalThis.crypto?.subtle) {
      const bytes = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      analysis.digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
    }
  } catch { /* A missing checksum must not block importing the photo. */ }
  if (!analysis.sample) {
    // Compression can fall back to the input even when bitmap decoding failed.
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      image.src = url;
      await image.decode();
      analysis.ratio = image.naturalWidth / image.naturalHeight;
    } catch {
      throw new Error("Không đọc được ảnh. Hãy chọn tệp khác.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh sau nén vẫn vượt 4 MB.");
  return { file, analysis };
}

export async function compressImage(file: File, analysis?: PhotoAnalysis): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    if (analysis) {
      analysis.ratio = width / height;
      analysis.focus = await trialFocus(bitmap);
      try {
        const thumb = document.createElement("canvas");
        thumb.width = thumb.height = 8;
        const context = thumb.getContext("2d");
        if (context) {
          context.imageSmoothingQuality = "high";
          context.drawImage(bitmap, 0, 0, 8, 8);
          analysis.sample = context.getImageData(0, 0, 8, 8).data;
        }
      } catch { /* Keep the original compression path on restricted browsers. */ }
    }
    const needsResize = width > MAX_DIMENSION || height > MAX_DIMENSION;
    if (!needsResize && file.size <= SKIP_BELOW_BYTES) {
      return file;
    }

    const scale = needsResize ? MAX_DIMENSION / Math.max(width, height) : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const qualities = [0.84, 0.72, 0.6];
    let bestBlob: Blob | null = null;
    for (const q of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", q)
      );
      if (blob) {
        bestBlob = blob;
        if (blob.size <= TARGET_MAX_BYTES) break;
      }
    }

    if (!bestBlob) return file;
    if (!needsResize && bestBlob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "anh-cuoi";
    return new File([bestBlob], `${baseName}.webp`, { type: bestBlob.type || "image/webp" });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

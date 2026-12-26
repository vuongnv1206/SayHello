// Nén ảnh phía trình duyệt trước khi lưu nháp hoặc tải lên để ảnh chụp điện thoại (> 4 MB) luôn gửi được mượt.
const MAX_DIMENSION = 2048;
const SKIP_BELOW_BYTES = 1.5 * 1024 * 1024;
const TARGET_MAX_BYTES = 3.5 * 1024 * 1024;

export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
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

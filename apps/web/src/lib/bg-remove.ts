import "server-only";
import sharp from "sharp";

export class BgRemoveConfigError extends Error {}

export function bgRemoveReady(): boolean {
  const provider = (process.env.BG_REMOVE_PROVIDER || "").trim().toLowerCase();
  if (provider === "mock") return true;
  return Boolean((process.env.BG_REMOVE_API_KEY || "").trim());
}

/**
 * Tách nền ảnh cưới bằng AI (mặc định BiRefNet trên fal.ai, hoặc provider custom/mock).
 * Trả về buffer WebP có kênh alpha (trong suốt) tối đa 2400px.
 */
export async function removeBackground(inputBuffer: Buffer): Promise<Buffer> {
  const provider = (process.env.BG_REMOVE_PROVIDER || "fal").trim().toLowerCase();
  const apiKey = (process.env.BG_REMOVE_API_KEY || "").trim();

  if (provider === "mock") {
    const meta = await sharp(inputBuffer).metadata();
    const w = Math.min(meta.width || 480, 1200);
    const h = Math.min(meta.height || 640, 1600);
    // Tạo mặt nạ elip mềm mô phỏng chủ thể ở giữa trên nền trong suốt
    const mask = Buffer.from(
      `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="${Math.round(w / 2)}" cy="${Math.round(h * 0.52)}" rx="${Math.round(w * 0.34)}" ry="${Math.round(h * 0.42)}" fill="white"/>
      </svg>`
    );
    return sharp(inputBuffer)
      .rotate()
      .resize(w, h, { fit: "cover" })
      .ensureAlpha()
      .composite([{ input: mask, blend: "dest-in" }])
      .webp({ quality: 88, alphaQuality: 95 })
      .toBuffer();
  }

  if (!apiKey) {
    throw new BgRemoveConfigError("Tính năng tách nền AI chưa được kích hoạt trên máy chủ");
  }

  let rawResult: Buffer;
  if (provider === "custom") {
    const endpoint = (process.env.BG_REMOVE_API_URL || "").trim();
    if (!endpoint) throw new BgRemoveConfigError("Thiếu BG_REMOVE_API_URL");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/octet-stream" },
      body: new Uint8Array(inputBuffer),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error(`BG_REMOVE custom: HTTP ${response.status}`);
    rawResult = Buffer.from(await response.arrayBuffer());
  } else {
    const normalized = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toBuffer();
    const dataUrl = `data:image/jpeg;base64,${normalized.toString("base64")}`;
    const response = await fetch("https://fal.run/fal-ai/birefnet/v2", {
      method: "POST",
      headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: dataUrl,
        model: "General Use (Heavy)",
        operating_resolution: "1024x1024",
        output_format: "png",
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error(`BiRefNet HTTP ${response.status}`);
    const payload = (await response.json()) as { image?: { url?: string } };
    const imageUrl = payload?.image?.url;
    if (!imageUrl || !/^https:\/\//.test(imageUrl)) throw new Error("BiRefNet không trả URL ảnh");
    const fileRes = await fetch(imageUrl, { signal: AbortSignal.timeout(30000) });
    if (!fileRes.ok) throw new Error(`Không tải được ảnh đã tách nền: HTTP ${fileRes.status}`);
    rawResult = Buffer.from(await fileRes.arrayBuffer());
  }

  return sharp(rawResult, { limitInputPixels: 40000000, animated: false })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .webp({ quality: 88, alphaQuality: 95 })
    .toBuffer();
}

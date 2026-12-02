// Việc chung của các đường API dành cho cặp đôi: trả lời JSON, chống CSRF, đọc JSON có giới hạn, giới hạn tần suất.
export const reply = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Trang web (không phải trang khác) mới được gửi yêu cầu ghi: Origin phải cùng máy chủ với yêu cầu. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const isSecure = (request: Request) =>
  (request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "")) === "https";

export function siteOrigin(request: Request): string {
  const fixed = process.env.SITE_URL?.replace(/\/$/, "");
  if (fixed) return fixed;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost";
  return `${isSecure(request) ? "https" : "http"}://${host}`;
}

export function clientIp(request: Request): string {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

/** Kiểm tra yêu cầu ghi; trả về lỗi để gửi lại, hoặc nội dung JSON đã đọc. */
export async function readJson(request: Request, max = 12000): Promise<{ body: unknown } | { error: Response }> {
  if (!sameOrigin(request)) return { error: reply({ error: "Yêu cầu không hợp lệ" }, 403) };
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return { error: reply({ error: "Cần gửi JSON" }, 415) };
  if (Number(request.headers.get("content-length") || 0) > max * 4) return { error: reply({ error: "Nội dung quá dài" }, 413) };
  const text = await request.text();
  if (text.length > max) return { error: reply({ error: "Nội dung quá dài" }, 413) };
  try {
    return { body: JSON.parse(text) };
  } catch {
    return { error: reply({ error: "JSON không hợp lệ" }, 400) };
  }
}

// Giới hạn tần suất trong bộ nhớ của từng tiến trình: đủ chặn gửi dồn, và Supabase còn giới hạn riêng ở phía họ
const hits = new Map<string, number[]>();
export function tooMany(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] >= windowMs) hits.delete(k);
  return false;
}

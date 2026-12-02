// Trang xác nhận đọc token trên phần # của đường dẫn rồi gửi vào đây; máy chủ kiểm tra rồi đặt cookie phiên httpOnly.
import { isSecure, readJson, reply } from "@/lib/api";
import { setSession, userOf } from "@/lib/auth";

export async function POST(request: Request) {
  const parsed = await readJson(request, 8000);
  if ("error" in parsed) return parsed.error;
  const { access_token: access, refresh_token: refresh, expires_in: expires } = (parsed.body || {}) as Record<string, unknown>;
  if (typeof access !== "string" || typeof refresh !== "string" || !access || !refresh || access.length > 4096 || refresh.length > 4096) {
    return reply({ error: "Liên kết đăng nhập không hợp lệ" }, 400);
  }
  try {
    const user = await userOf(access);
    if (!user) return reply({ error: "Liên kết đã hết hạn hoặc đã dùng rồi, bạn xin liên kết mới" }, 401);
    await setSession({ access_token: access, refresh_token: refresh, expires_in: Number(expires) || 3600 }, isSecure(request));
    return reply({ ok: true, email: user.email });
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa xác nhận được, bạn thử lại" }, 502);
  }
}

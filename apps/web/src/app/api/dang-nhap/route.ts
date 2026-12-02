// Gửi email chứa liên kết đăng nhập. Không mật khẩu: bấm liên kết là vào, người mới tự có tài khoản.
import { clientIp, readJson, reply, siteOrigin, tooMany } from "@/lib/api";
import { authReady, sendLoginLink } from "@/lib/auth";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const parsed = await readJson(request, 1000);
  if ("error" in parsed) return parsed.error;
  const raw = (parsed.body as { email?: unknown } | null)?.email;
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) return reply({ error: "Email chưa đúng, bạn kiểm tra lại" }, 400);
  if (!authReady()) return reply({ error: "Chưa bật đăng nhập" }, 503);

  // 3 lượt mỗi email và 10 lượt mỗi địa chỉ IP trong 10 phút
  if (tooMany(`mail:${email}`, 3, 600_000) || tooMany(`ip:${clientIp(request)}`, 10, 600_000)) {
    return reply({ error: "Bạn đã yêu cầu nhiều lần, hãy kiểm tra hộp thư hoặc thử lại sau ít phút" }, 429);
  }
  try {
    const sent = await sendLoginLink(email, `${siteOrigin(request)}/dang-nhap/xac-nhan/`);
    if (sent.ok) return reply({ ok: true });
    return reply({ error: sent.limited ? "Hệ thống gửi email đang bận, bạn thử lại sau ít phút" : "Chưa gửi được email, bạn thử lại" }, sent.limited ? 429 : 502);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa gửi được email, bạn thử lại" }, 502);
  }
}

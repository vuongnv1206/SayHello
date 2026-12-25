// API quản trị đơn thanh toán đang chờ duyệt: chỉ tài khoản có email trong ADMIN_EMAILS mới truy cập được.
import { readJson, reply } from "@/lib/api";
import { requireAdmin } from "@/lib/require-admin";
import { callGuestFunction } from "@/lib/guest-store";

export async function GET(request: Request) {
  const gate = await requireAdmin(request);
  if ("error" in gate) return gate.error;
  const items = await callGuestFunction<unknown[]>("list_pending_orders", {});
  return reply({ items: items || [], email: gate.user.email });
}

export async function POST(request: Request) {
  const gate = await requireAdmin(request);
  if ("error" in gate) return gate.error;
  const parsed = await readJson(request, 1000);
  if ("error" in parsed) return parsed.error;
  const raw = (parsed.body && typeof parsed.body === "object" ? parsed.body : {}) as { code?: unknown };
  const code = typeof raw.code === "string" ? raw.code.trim().toUpperCase() : "";
  if (!/^SH[A-Z0-9]{6}$/.test(code)) return reply({ error: "Mã đơn không hợp lệ." }, 400);

  const status = await callGuestFunction<string>("activate_order", { p_code: code });
  if (status === "not_found") return reply({ error: "Không tìm thấy đơn này." }, 404);
  if (status !== "ok" && status !== "already_paid") return reply({ error: `Không duyệt được (${status}).` }, 400);
  return reply({ ok: true, code, status });
}

// Tạo đơn thanh toán VietQR cho một thiệp của chủ tài khoản đang đăng nhập.
import { isInviteSlug } from "@sayhello/engine";
import { isSecure, readJson, reply } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { applyPromo, paymentConfig, paymentQrUrl, priceOf } from "@/lib/payment";

type OrderResult = { status: string; code?: string; amount?: number; promo_code?: string; activated_at?: string };

export async function POST(request: Request) {
  const cfg = paymentConfig();
  if (!cfg) return reply({ error: "Cổng thanh toán chưa được bật." }, 503);
  if (!guestStoreReady()) return reply({ error: "Nơi lưu thiệp chưa được bật." }, 503);

  const user = await currentUser(isSecure(request));
  if (!user) return reply({ error: "Bạn cần đăng nhập trước." }, 401);

  const parsed = await readJson(request, 2000);
  if ("error" in parsed) return parsed.error;
  const raw = (parsed.body && typeof parsed.body === "object" ? parsed.body : {}) as { slug?: unknown; promo?: unknown };
  const slug = typeof raw.slug === "string" ? raw.slug.trim().toLowerCase() : "";
  if (!isInviteSlug(slug)) return reply({ error: "Địa chỉ thiệp không hợp lệ." }, 400);
  const rawPromo = typeof raw.promo === "string" ? raw.promo.trim().slice(0, 32) : "";
  // giá theo mẫu đang chọn của thiệp, đọc ở máy chủ
  const invite = await callGuestFunction<{ theme: string } | null>("get_my_invitation", { p_owner: user.id, p_slug: slug });
  if (!invite) return reply({ error: "Không tìm thấy thiệp của bạn." }, 404);
  const priced = applyPromo(priceOf(cfg, invite.theme), rawPromo);
  if (rawPromo && !priced.promo) return reply({ error: "Mã ưu đãi không hợp lệ hoặc đã hết hạn." }, 400);

  const result = await callGuestFunction<OrderResult>("create_order", {
    p_owner: user.id,
    p_slug: slug,
    p_amount: priced.amount,
    p_promo: priced.promo,
  });

  if (result.status === "not_found") return reply({ error: "Không tìm thấy thiệp của bạn." }, 404);
  if (result.status === "already_activated") return reply({ activated: true, activated_at: result.activated_at });
  if (result.status !== "ok" || !result.code || !result.amount) return reply({ error: "Chưa tạo được đơn thanh toán, bạn thử lại." }, 500);

  return reply({
    activated: false,
    code: result.code,
    amount: result.amount,
    promo: priced.promo,
    discountPct: priced.discountPct,
    bankCode: cfg.bankCode,
    accountNumber: cfg.accountNumber,
    accountName: cfg.accountName,
    qrUrl: paymentQrUrl(cfg, result.code, result.amount),
  });
}

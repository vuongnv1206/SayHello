// Cấu hình thanh toán theo từng thiệp qua VietQR (chỉ dùng ở máy chủ).
import { timingSafeEqual } from "node:crypto";
import { THEMES, THEME_LIST } from "@/lib/themes";

// Mỗi tấm thiệp là một sản phẩm theo 3 phân khúc (Tiêu chuẩn / Cao cấp / Signature) dựa vào theme.tier.
export const PREMIUM_THEMES: readonly string[] = THEME_LIST.filter((entry) => entry.theme.tier === "premium").map((entry) => entry.id);
export const SIGNATURE_THEMES: readonly string[] = THEME_LIST.filter((entry) => entry.theme.tier === "signature").map((entry) => entry.id);

export const priceOf = (cfg: PaymentConfig, theme: string) => {
  const tier = Object.hasOwn(THEMES, theme) ? THEMES[theme].theme.tier : undefined;
  if (tier === "basic") return cfg.price;
  if (tier === "premium") return cfg.premiumPrice;
  if (tier === "signature") return cfg.signaturePrice;
  throw new Error(`Mẫu chưa có phân loại giá: ${theme}`);
};

export type PaymentConfig = {
  price: number;
  premiumPrice: number;
  signaturePrice: number;
  bankCode: string;
  accountNumber: string;
  accountName: string;
};

export function paymentConfig(): PaymentConfig | null {
  const price = Number(process.env.PRICE_PER_INVITE || 0);
  const premiumPrice = Number(process.env.PRICE_PER_PREMIUM_INVITE || 0);
  const rawSignature = process.env.PRICE_PER_SIGNATURE_INVITE;
  const signaturePrice = rawSignature ? Number(rawSignature) : Math.round((premiumPrice * 1.6) / 1000) * 1000;
  const bankCode = (process.env.PAYMENT_BANK_CODE || "").trim().toUpperCase();
  const accountNumber = (process.env.PAYMENT_ACCOUNT_NUMBER || "").replace(/\D/g, "");
  const accountName = (process.env.PAYMENT_ACCOUNT_NAME || "").trim().toUpperCase();
  if (
    !Number.isInteger(price) || price <= 0 ||
    !Number.isInteger(premiumPrice) || premiumPrice <= price ||
    !Number.isInteger(signaturePrice) || signaturePrice <= premiumPrice ||
    !bankCode || accountNumber.length < 6 || !accountName
  ) return null;
  return { price, premiumPrice, signaturePrice, bankCode, accountNumber, accountName };
}

export function paymentQrUrl(cfg: PaymentConfig, code: string, amount: number): string {
  const q = new URLSearchParams({
    amount: String(amount),
    addInfo: code,
    accountName: cfg.accountName,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankCode)}-${encodeURIComponent(cfg.accountNumber)}-compact2.png?${q}`;
}

/** Rút mã đơn hàng dạng SH + 6 ký tự chữ/số từ nội dung chuyển khoản ngân hàng. */
export function extractOrderCode(text: string): string {
  const match = /\b(SH[A-Z0-9]{6})\b/i.exec(String(text || ""));
  return match ? match[1].toUpperCase() : "";
}

/** So sánh bí mật webhook theo thời gian hằng, tránh lộ độ dài. */
export function verifyWebhookSecret(request: Request): boolean {
  const expected = (process.env.PAYMENT_WEBHOOK_SECRET || "").trim();
  if (!expected) return false;
  const auth = request.headers.get("authorization") || "";
  const token = auth.replace(/^(Apikey|Bearer)\s+/i, "").trim() || (request.headers.get("x-webhook-secret") || "").trim();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Áp mã ưu đãi / mã đối tác studio từ biến môi trường PAYMENT_PROMO_CODES (vd: "BANBE50:50,STUDIO30:30").
 * Giá trị sau dấu ":" là % giảm giá (1..90). Trả về số tiền sau giảm và mã hợp lệ (hoặc "" nếu không khớp).
 */
export function applyPromo(basePrice: number, rawCode: string, envList = process.env.PAYMENT_PROMO_CODES || ""): { amount: number; promo: string; discountPct: number } {
  const code = String(rawCode || "").trim().toUpperCase().slice(0, 32);
  if (!code || !envList.trim()) return { amount: basePrice, promo: "", discountPct: 0 };
  for (const entry of envList.split(",")) {
    const [k, v] = entry.split(":").map((s) => s.trim());
    const pct = Number(v);
    if (k && k.toUpperCase() === code && Number.isFinite(pct) && pct >= 1 && pct <= 90) {
      const amount = Math.max(1000, Math.round((basePrice * (100 - pct)) / 100 / 1000) * 1000);
      return { amount, promo: code, discountPct: pct };
    }
  }
  return { amount: basePrice, promo: "", discountPct: 0 };
}

/** Kiểm tra email có nằm trong danh sách quản trị ADMIN_EMAILS (phân tách dấu phẩy) không. */
export function isAdminEmail(email: string, envList = process.env.ADMIN_EMAILS || ""): boolean {
  const target = String(email || "").trim().toLowerCase();
  if (!target || !envList.trim()) return false;
  return envList.split(",").some((e) => e.trim().toLowerCase() === target);
}

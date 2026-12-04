// Webhook nhận biến động số dư (tương thích SePay / Casso) để tự động kích hoạt thiệp theo mã đơn SHxxxxxx.
import { reply } from "@/lib/api";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { extractOrderCode, verifyWebhookSecret } from "@/lib/payment";

type WebhookBody = {
  content?: string;
  description?: string;
  transferAmount?: number;
  amount?: number;
  transferType?: string;
  data?: Array<{ description?: string; amount?: number }>;
};

export async function POST(request: Request) {
  if (!verifyWebhookSecret(request)) return reply({ error: "Không hợp lệ" }, 401);
  if (!guestStoreReady()) return reply({ error: "Nơi lưu thiệp chưa được bật" }, 503);

  let body: WebhookBody;
  try {
    body = (await request.json()) as WebhookBody;
  } catch {
    return reply({ error: "JSON không hợp lệ" }, 400);
  }

  // Hỗ trợ cả SePay (object đơn) và Casso (mảng data[])
  const records = Array.isArray(body.data)
    ? body.data.map((d) => ({ text: d.description || "", amount: Number(d.amount || 0) }))
    : [{ text: body.content || body.description || "", amount: Number(body.transferAmount ?? body.amount ?? 0) }];

  if (body.transferType && body.transferType !== "in") {
    return reply({ ok: true, ignored: true });
  }

  const results: Array<{ code: string; status: string }> = [];
  for (const rec of records) {
    const code = extractOrderCode(rec.text);
    if (!code || !Number.isFinite(rec.amount) || rec.amount <= 0) continue;
    const status = await callGuestFunction<string>("activate_order", {
      p_code: code,
      p_paid_amount: Math.floor(rec.amount),
    });
    results.push({ code, status });
  }

  return reply({ ok: true, results });
}

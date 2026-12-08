// Nơi nhận hồi âm và lời chúc của một thiệp. Trình duyệt của khách chỉ nói chuyện với đường dẫn này,
// không giữ khoá Supabase nào. Thiệp bật bằng cách khai `apiUrl: "/api/thiep"` trong dữ liệu.
import { isInviteSlug, parseGuestInput } from "@sayhello/engine";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";

const MAX_BODY = 6500;
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

type Outcome = "ok" | "not_found" | "closed" | "rate_limited";
const FAILURES: Record<Exclude<Outcome, "ok">, [number, string]> = {
  not_found: [404, "Không có thiệp này"],
  closed: [403, "Thiệp đã ngừng nhận hồi âm"],
  rate_limited: [429, "Đang có quá nhiều lượt gửi, bạn thử lại sau ít phút"],
};

export async function GET(_request: Request, { params }: RouteContext<"/api/thiep/[slug]">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: FAILURES.not_found[1] }, 404);
  if (!guestStoreReady()) return reply({ error: "Chưa bật nơi nhận hồi âm" }, 503);
  try {
    const rows = await callGuestFunction<{ name: string; message: string; keepsake?: unknown }[]>("list_wishes", { p_slug: slug });
    return reply({
      wishes: rows.map((w) => (w.keepsake ? { name: w.name, message: w.message, keepsake: w.keepsake } : { name: w.name, message: w.message })),
    });
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa đọc được lời chúc" }, 502);
  }
}

export async function POST(request: Request, { params }: RouteContext<"/api/thiep/[slug]">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: FAILURES.not_found[1] }, 404);
  // Bắt buộc JSON: trang khác nguồn muốn gửi kiểu này phải qua preflight CORS, mà ta không mở CORS
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply({ error: "Cần gửi JSON" }, 415);
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY * 4) return reply({ error: "Nội dung quá dài" }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY) return reply({ error: "Nội dung quá dài" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ error: "JSON không hợp lệ" }, 400);
  }
  const input = parseGuestInput(body);
  if (!input.ok) return reply({ error: input.error }, 400);
  if (!guestStoreReady()) return reply({ error: "Chưa bật nơi nhận hồi âm" }, 503);

  const v = input.value;
  try {
    const outcome = v.type === "wish"
      ? await callGuestFunction<Outcome>("submit_wish", { p_slug: slug, p_name: v.name, p_message: v.message, p_keepsake: v.keepsake ?? null })
      : await callGuestFunction<Outcome>("submit_rsvp", {
          p_slug: slug, p_guest_key: v.guestKey, p_name: v.name, p_attending: v.attending, p_guests: v.guests,
          p_side: v.side, p_events: v.events, p_note: v.note, p_wish: v.wish,
        });
    if (outcome === "ok") return reply({ ok: true });
    const [status, error] = FAILURES[outcome];
    return reply({ error }, status);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa gửi được, bạn thử lại" }, 502);
  }
}

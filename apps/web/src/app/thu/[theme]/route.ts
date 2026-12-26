// Xem thử một mẫu với tên và ngày cưới khách gõ ở trang chủ. Dựng lúc có yêu cầu, không lưu gì.
import type { NextRequest } from "next/server";
import { renderDocument } from "@sayhello/engine";
import { withStudioLink } from "@/lib/demo-studio";
import { THEMES } from "@/lib/themes";

type Person = { short?: string; full?: string };
type Event = { date?: string; lunar?: string; main?: boolean };

const clean = (value: string | null) => (value || "").replace(/\s+/g, " ").trim().slice(0, 30);

export async function GET(request: NextRequest, { params }: { params: Promise<{ theme: string }> }) {
  const query = request.nextUrl.searchParams;
  const { theme: id } = await params;
  const entry = Object.hasOwn(THEMES, id) ? THEMES[id] : undefined;
  if (!entry) return new Response("Không có mẫu này", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const data: Record<string, unknown> = { ...entry.demo, slug: `thu-${id}` };
  for (const [key, field] of [["chu", "groom"], ["dau", "bride"]] as const) {
    const name = clean(query.get(key));
    if (name) data[field] = { ...(entry.demo[field] as Person), short: name, full: name };
  }

  const day = query.get("ngay") || "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(`${day}T00:00:00+07:00`))) {
    // Giữ giờ của từng buổi, đổi sang ngày khách chọn; ngày âm của thiệp mẫu không còn đúng nên bỏ
    const move = (date?: string) => (date ? `${day}${date.slice(10)}` : `${day}T17:30:00+07:00`);
    data.date = move(entry.demo.date);
    data.events = ((entry.demo.events as Event[] | undefined) || []).map((event) => ({ ...event, date: move(event.date), lunar: undefined }));
  }

  const body = renderDocument(entry.theme, data, { assetBase: entry.assetBase, topic: clean(query.get("topic")) });
  return new Response(withStudioLink(body, id), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

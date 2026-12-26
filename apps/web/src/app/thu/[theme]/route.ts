// Xem thử một mẫu với tên và ngày cưới khách gõ ở trang chủ. Dựng lúc có yêu cầu, không lưu gì.
import type { NextRequest } from "next/server";
import { lunarText, renderDocument } from "@sayhello/engine";
import { illustration } from "@/lib/demo-cases";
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

  const sample = illustration(id, entry.demo);
  const data: Record<string, unknown> = { ...sample, simulate: true, apiUrl: "", sheetUrl: "" };
  for (const [key, field] of [["chu", "groom"], ["dau", "bride"]] as const) {
    const name = clean(query.get(key));
    if (name) data[field] = { ...(sample[field] as Person), short: name, full: name };
  }

  const day = query.get("ngay") || "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day)) {
    // Giữ giờ của từng buổi, đổi sang ngày khách chọn; tính lại ngày âm theo ngày khách nhập
    const move = (date?: string) => (date ? `${day}${date.slice(10)}` : `${day}T17:30:00+07:00`);
    data.date = move(sample.date);
    data.events = ((sample.events as Event[] | undefined) || []).map((event) => ({ ...event, date: move(event.date), lunar: lunarText(move(event.date)) }));
  }

  const body = renderDocument(entry.theme, data, { assetBase: entry.assetBase, topic: clean(query.get("topic")) });
  return new Response(withStudioLink(body, id), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

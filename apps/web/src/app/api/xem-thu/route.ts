// Dựng HTML xem trước tức thì cho trình soạn thiệp (/tao-thiep/). Không ghi database; chỉ nhận yêu cầu cùng nguồn.
import { buildInviteData, parseInvitationInput, renderDocument } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
import { THEMES, getThemeVariants } from "@/lib/themes";
import { currentUser } from "@/lib/auth";
import { isSecure } from "@/lib/api";
import { listPhotos, withPhotos } from "@/lib/photos";

type PreviewPayload = Record<string, unknown> & {
  theme?: string;
  palette?: string;
  kind?: string;
  events?: Array<{ title?: string; date?: string; venue?: string; address?: string; lunar?: string }>;
};

export async function POST(request: Request) {
  const parsed = await readJson(request, 14000);
  if ("error" in parsed) return parsed.error;
  const raw = (parsed.body && typeof parsed.body === "object" && !Array.isArray(parsed.body)
    ? parsed.body
    : {}) as PreviewPayload;

  const themeId = typeof raw.theme === "string" && Object.hasOwn(THEMES, raw.theme) ? raw.theme : Object.keys(THEMES)[0];
  const entry = THEMES[themeId];
  if (!entry) return reply({ error: "Không có mẫu này" }, 404);

  const variants = getThemeVariants(entry);
  const palette = typeof raw.palette === "string" && variants.some((v) => v.id === raw.palette) ? raw.palette : "";

  // Điền giá trị mẫu tạm khi người dùng đang gõ dở để xem trước không bị báo lỗi thiếu trường
  const demo = entry.demo as {
    groom?: { short?: string };
    bride?: { short?: string };
    events?: Array<{ title: string; date: string; venue: string; address?: string; lunar?: string }>;
  };
  const rawEvents = Array.isArray(raw.events) ? raw.events : [];
  const validEvents = rawEvents.filter((e) => e && e.title?.trim() && e.date && e.venue?.trim());
  const fallbackEvents = (demo.events || []).slice(0, 2).map((e) => ({
    title: e.title,
    date: String(e.date).slice(0, 16),
    venue: e.venue,
    address: e.address || "",
    lunar: e.lunar || "",
  }));

  const normalized = parseInvitationInput({
    ...raw,
    slug: "xem-thu",
    theme: themeId,
    palette,
    published: true,
    accepting: true,
    groom: typeof raw.groom === "string" && raw.groom.trim() ? raw.groom : demo.groom?.short || "Nhật Minh",
    bride: typeof raw.bride === "string" && raw.bride.trim() ? raw.bride : demo.bride?.short || "Thanh Trúc",
    events: themeId === "tin-hy" ? rawEvents : validEvents.length > 0 ? validEvents : fallbackEvents,
    main: validEvents.length > 0 ? raw.main : 0,
  });

  let photoDemo = entry.demo;
  if (typeof raw.photoSlug === "string" && /^[a-z0-9-]{3,64}$/.test(raw.photoSlug)) {
    const user = await currentUser(isSecure(request));
    if (user) photoDemo = withPhotos(entry.demo, raw.photoSlug, await listPhotos(raw.photoSlug, user.id) || []);
  }
  const data = normalized.ok
    ? { ...buildInviteData(photoDemo, normalized.value.content, "xem-thu"), apiUrl: "" }
    : { ...entry.demo, apiUrl: "" };

  const isAnnounce = raw.kind === "bao-hy" && Boolean(entry.theme.announce);
  const html = renderDocument(entry.theme, isAnnounce ? { ...data, kind: "bao-hy" } : data, {
    assetBase: entry.assetBase,
    topic: palette,
  });

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

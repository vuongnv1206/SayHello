// Thiệp của cặp đôi tại /t/<slug>/: mặc định của mẫu gộp với nội dung đã lưu, hồi âm gửi về chính thiệp này.
// Thiệp chưa công khai chỉ chủ xem được (kèm dải báo "bản xem thử"); khách thấy 404.
import { buildInviteData, isInviteSlug, renderDocument } from "@sayhello/engine";
import { isSecure } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { THEMES } from "@/lib/themes";

type Stored = { slug: string; theme: string; palette: string; content: Record<string, unknown>; accepting?: boolean };

const page = (status: number, title: string, text: string) =>
  new Response(
    `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>` +
      `<body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#14110f;color:#f4ede1;font:17px/1.6 system-ui,sans-serif;text-align:center">` +
      `<main><h1 style="font:500 34px Georgia,serif;margin:0 0 12px;color:#d9a86c">${title}</h1><p style="margin:0 0 24px;color:#c9bca6">${text}</p>` +
      `<a href="/" style="color:#d9a86c">Về trang chủ SayHello</a></main>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );

const PREVIEW_BAR =
  `<div style="position:fixed;left:0;right:0;bottom:0;z-index:99999;padding:10px 16px;background:#14110f;color:#f4ede1;font:14px/1.4 system-ui,sans-serif;text-align:center;border-top:1px solid #d9a86c">` +
  `Bản xem thử: thiệp chưa công khai nên chỉ bạn thấy. <a href="/quan-ly/" style="color:#d9a86c">Về trang quản lý</a></div>`;

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return page(404, "Không có thiệp này", "Đường dẫn thiệp chưa đúng, bạn kiểm tra lại giúp nhé.");
  if (!guestStoreReady()) return page(503, "Thiệp chưa mở được", "Nơi lưu thiệp chưa được bật.");

  try {
    let stored = await callGuestFunction<Stored | null>("get_public_invitation", { p_slug: slug });
    let preview = false;
    if (!stored) {
      const user = await currentUser(isSecure(request));
      stored = user ? await callGuestFunction<Stored | null>("get_my_invitation", { p_owner: user.id, p_slug: slug }) : null;
      preview = stored !== null;
    }
    const entry = stored && Object.hasOwn(THEMES, stored.theme) ? THEMES[stored.theme] : undefined;
    if (!stored || !entry) return page(404, "Không có thiệp này", "Thiệp chưa được công khai hoặc đường dẫn đã đổi.");

    const origin = new URL(request.url).origin;
    const body = renderDocument(entry.theme, buildInviteData(entry.demo, stored.content, slug, { accepting: stored.accepting }), {
      assetBase: entry.assetBase, topic: stored.palette, url: preview ? "" : `${origin}/t/${slug}/`, ogImage: preview ? "" : `${origin}/t/${slug}/anh/`,
    });
    return new Response(preview ? body.replace("</body>", `${PREVIEW_BAR}</body>`) : body, {
      headers: preview
        ? { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" }
        : { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error(error);
    return page(502, "Thiệp chưa mở được", "Có trục trặc khi đọc thiệp, bạn thử tải lại sau ít phút.");
  }
}

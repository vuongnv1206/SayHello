// Thiệp của cặp đôi: mặc định của mẫu gộp với nội dung đã lưu, hồi âm gửi về chính thiệp này.
// /t/<slug>/ là thiệp mời; /bao-hy/, /an-hoi/, /cam-on/ là thiệp báo hỷ, ăn hỏi, cảm ơn. Thiệp chưa công khai chỉ chủ xem được (kèm dải báo "bản xem thử"); khách thấy 404.
import { buildInviteData, isInviteSlug, kindReady, renderDocument } from "@sayhello/engine";
import { createHash } from "node:crypto";
import { after } from "next/server";
import { isSecure } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { CARD_KIND_PAGES, type CardKind } from "@/lib/card-kinds";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { THEMES } from "@/lib/themes";
import { photoData } from "@/lib/photos";

type Stored = { slug: string; theme: string; palette: string; content: Record<string, unknown>; accepting?: boolean };

// Use only public image inputs. Do not expose the edit revision, storage keys or guest data.
function imageUrl(origin:string, slug:string, stored:Stored, kind:CardKind|undefined, images:unknown) {
  const {groom,bride,order,city,date,events,shareTextOnly} = stored.content;
  const photo = images as {hero?:string;focus?:Record<string,number>};
  const hero = shareTextOnly===true ? "" : photo?.hero || "";
  const version = createHash("sha256").update(JSON.stringify([
    "share-png-v1", stored.theme, stored.palette, kind, (groom as {short?:string})?.short, (bride as {short?:string})?.short, order, city, date,
    Array.isArray(events) ? events.map(e=>[e.title,e.date,e.main,e.venue]) : [],
    hero, hero ? photo.focus?.[hero] ?? 50 : null,
  ])).digest("hex").slice(0,16);
  const query = new URLSearchParams();
  if (kind) query.set("loai",kind);
  query.set("v",version);
  return `${origin}/t/${slug}/anh/?${query}`;
}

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
  `Bản xem thử · Chỉ bạn thấy. Xác nhận và lời chúc thử sẽ không được lưu. <a href="/quan-ly/" style="color:#d9a86c">Về trang quản lý</a></div>`;

export async function cardPage(request: Request, slug: string, { kind }: { kind?: CardKind } = {}) {
  if (!isInviteSlug(slug)) return page(404, "Không có thiệp này", "Đường dẫn thiệp chưa đúng, bạn kiểm tra lại giúp nhé.");
  if (!guestStoreReady()) return page(503, "Thiệp chưa mở được", "Nơi lưu thiệp chưa được bật.");

  try {
    let stored = await callGuestFunction<Stored | null>("get_public_invitation", { p_slug: slug });
    let preview = false;
    let previewOwner: string | null = null;
    if (!stored) {
      const user = await currentUser(isSecure(request));
      stored = user ? await callGuestFunction<Stored | null>("get_my_invitation", { p_owner: user.id, p_slug: slug }) : null;
      preview = stored !== null;
      previewOwner = user?.id || null;
    }
    const entry = stored && Object.hasOwn(THEMES, stored.theme) ? THEMES[stored.theme] : undefined;
    if (!stored || !entry) return page(404, "Không có thiệp này", "Thiệp chưa được công khai hoặc đường dẫn đã đổi.");

    const spec = kind ? CARD_KIND_PAGES[kind] : null;
    if (spec && !entry.theme[spec.themeKey]) return page(404, "Không có thiệp này", `Mẫu này chưa có ${spec.name}.`);

    const origin = new URL(request.url).origin;
    const decorated = await photoData(entry.demo, slug, preview ? previewOwner : null, stored.theme);
    const data = buildInviteData(decorated, stored.content, slug, { accepting: stored.accepting });
    // thiệp chưa khai đúng buổi lễ thì không có gì để mời hay báo
    if (spec && (!kindReady(kind!, data.events))) return page(404, `Chưa có ${spec.name}`, spec.needs);
    // An owner can keep this tab open even after another tab publishes the invitation.
    const view = preview ? { ...data, simulate: true, apiUrl: "", sheetUrl: "" } : data;
    const body = renderDocument(entry.theme, kind ? { ...view, kind } : view, {
      assetBase: entry.assetBase, topic: stored.palette,
      url: preview ? "" : `${origin}/t/${slug}/${kind ? `${kind}/` : ""}`,
      ogImage: preview ? "" : imageUrl(origin,slug,stored,kind,decorated.images),
      ogPng: !preview,
    });
    // đếm lượt mở ẩn danh sau khi trả trang; lỗi (kể cả database chưa có hàm đếm) không được ảnh hưởng thiệp
    if (!preview && !kind) after(() => callGuestFunction("increment_invitation_view", { p_slug: slug }).catch(() => {}));
    return new Response(preview ? body.replace("</body>", `${PREVIEW_BAR}</body>`) : body, {
      headers: preview
        ? { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" }
        : { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(error);
    return page(502, "Thiệp chưa mở được", "Có trục trặc khi đọc thiệp, bạn thử tải lại sau ít phút.");
  }
}

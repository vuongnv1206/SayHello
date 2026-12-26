// Ảnh xem trước khi gửi link thiệp (Zalo, Messenger): tên cặp đôi, ngày cưới và nơi tổ chức, cỡ 1200×630.
// Chỉ thiệp đã công khai mới có ảnh. Phông nằm sẵn trong assets/fonts nên không gửi chữ nào ra dịch vụ ngoài.
import { isInviteSlug } from "@sayhello/engine";
import { shareCover } from "@/lib/photos";
import { shareImage } from "@/lib/share-image";
import { isCardKind } from "@/lib/card-kinds";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { THEMES } from "@/lib/themes";

type Stored = { theme: string; palette: string; content: Record<string, unknown> };

const missing = () => new Response("Không có ảnh này", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/anh">) {
  const { slug } = await params;
  const loai = new URL(request.url).searchParams.get("loai") || "";
  const kind = isCardKind(loai) ? loai : undefined;
  if (!isInviteSlug(slug) || !guestStoreReady()) return missing();
  try {
    const stored = await callGuestFunction<Stored | null>("get_public_invitation", { p_slug: slug });
    const entry = stored && Object.hasOwn(THEMES, stored.theme) ? THEMES[stored.theme] : undefined;
    if (!stored || !entry) return missing();

    const query = new URL(request.url).searchParams;
    const portrait = query.get("kho")==="doc";
    const textOnly = query.get("anh")==="an" || (!portrait && stored.content.shareTextOnly===true);
    const cover = textOnly ? undefined : await shareCover(slug,null,stored.theme);
    return await shareImage({entry, slug, kind, cover, palette:stored.palette, content:stored.content,
      portrait});
  } catch (error) {
    console.error(error);
    return new Response("Chưa dựng được ảnh", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
}

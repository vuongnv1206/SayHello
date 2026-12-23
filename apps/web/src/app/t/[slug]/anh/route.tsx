// Ảnh xem trước khi gửi link thiệp (Zalo, Messenger): tên cặp đôi, ngày cưới và nơi tổ chức, cỡ 1200×630.
// Chỉ thiệp đã công khai mới có ảnh. Phông nằm sẵn trong assets/fonts nên không gửi chữ nào ra dịch vụ ngoài.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { buildContext, buildInviteData, fmt, isInviteSlug } from "@sayhello/engine";
import { ImageResponse } from "next/og";
import { CARD_KIND_PAGES, isCardKind } from "@/lib/card-kinds";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { THEMES } from "@/lib/themes";

type Stored = { theme: string; content: Record<string, unknown> };

const missing = () => new Response("Không có ảnh này", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
const font = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/anh">) {
  const { slug } = await params;
  const loai = new URL(request.url).searchParams.get("loai") || "";
  const kind = isCardKind(loai) ? loai : undefined;
  if (!isInviteSlug(slug) || !guestStoreReady()) return missing();
  try {
    const stored = await callGuestFunction<Stored | null>("get_public_invitation", { p_slug: slug });
    const entry = stored && Object.hasOwn(THEMES, stored.theme) ? THEMES[stored.theme] : undefined;
    if (!stored || !entry) return missing();

    const data = buildInviteData(entry.demo, stored.content, slug);
    const ctx = buildContext(entry.theme, kind ? { ...data, kind } : data, { assetBase: entry.assetBase });
    if (kind && ctx.kind !== kind) return missing();
    const names: string[] = [ctx.names.first, ctx.names.second];
    const long = Math.max(...names.map((n) => n.length));
    const size = long > 18 ? 58 : long > 12 ? 74 : 96;
    // thiệp cảm ơn gửi sau ngày cưới: không ghi nơi tổ chức
    const place = kind === "cam-on" ? "" : [ctx.main?.venue, ctx.data.city].filter(Boolean).join(", ").slice(0, 80);
    const [regular, bold] = await Promise.all([font("BeVietnamPro-Regular.ttf"), font("BeVietnamPro-SemiBold.ttf")]);

    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, background: "#f7efe2" }}>
          <div style={{ flex: 1, display: "flex", padding: 10, border: "3px solid #b98a3e", borderRadius: 28 }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "1px solid #b98a3e", borderRadius: 18, background: "#fffaf2", color: "#3d2a1e", textAlign: "center", padding: "0 48px" }}>
              <div style={{ display: "flex", fontSize: 28, letterSpacing: 8, color: "#8a642a" }}>{kind ? CARD_KIND_PAGES[kind].ogLabel : ctx.announce ? CARD_KIND_PAGES["bao-hy"].ogLabel : "THIỆP MỜI CƯỚI"}</div>
              <div style={{ display: "flex", marginTop: 22, fontSize: size, fontWeight: 600, color: "#8f1f2f", lineHeight: 1.25 }}>{names[0]}</div>
              <div style={{ display: "flex", fontSize: 40, color: "#b98a3e", lineHeight: 1.2 }}>&amp;</div>
              <div style={{ display: "flex", fontSize: size, fontWeight: 600, color: "#8f1f2f", lineHeight: 1.25 }}>{names[1]}</div>
              <div style={{ display: "flex", marginTop: 24, fontSize: 34 }}>{String(fmt.long(ctx.date))}</div>
              {place ? <div style={{ display: "flex", marginTop: 8, fontSize: 28, color: "#6d5646" }}>{place}</div> : null}
            </div>
          </div>
        </div>
      ),
      {
        width: 1200, height: 630,
        fonts: [{ name: "Be Vietnam Pro", data: regular, weight: 400, style: "normal" }, { name: "Be Vietnam Pro", data: bold, weight: 600, style: "normal" }],
        headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600" },
      },
    );
  } catch (error) {
    console.error(error);
    return new Response("Chưa dựng được ảnh", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
}

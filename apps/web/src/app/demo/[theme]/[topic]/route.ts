// Thiệp mẫu theo từng chủ đề (?topic= hoặc /demo/<theme>/<topic>/) và thiệp báo hỷ mẫu (/demo/<theme>/bao-hy/).
import { renderDocument } from "@sayhello/engine";
import { THEMES, getThemeVariants } from "@/lib/themes";

const ANNOUNCE = "bao-hy";

export function generateStaticParams() {
  const params: Array<{ theme: string; topic: string }> = [];
  for (const [themeId, entry] of Object.entries(THEMES)) {
    for (const variant of getThemeVariants(entry)) {
      if (variant?.id) params.push({ theme: themeId, topic: variant.id });
    }
    if (entry.theme.announce) params.push({ theme: themeId, topic: ANNOUNCE });
  }
  return params;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ theme: string; topic: string }> }
) {
  const { theme: id, topic } = await params;
  const entry = Object.hasOwn(THEMES, id) ? THEMES[id] : undefined;
  if (!entry) {
    return new Response("Không có mẫu này", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const variants = getThemeVariants(entry);
  const announce = topic === ANNOUNCE && !!entry.theme.announce;
  if (!announce && !variants.some((v) => v.id === topic)) {
    return new Response("Không có chủ đề này", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const body = renderDocument(entry.theme, announce ? { ...entry.demo, kind: ANNOUNCE } : entry.demo, {
    assetBase: entry.assetBase,
    topic: announce ? "" : topic,
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

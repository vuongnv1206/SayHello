// Thiệp mẫu theo từng chủ đề (?topic= hoặc /demo/<theme>/<topic>/) và theo loại thiệp (/demo/<theme>/bao-hy|an-hoi|cam-on/).
import { renderDocument } from "@sayhello/engine";
import { withStudioLink } from "@/lib/demo-studio";
import { CARD_KIND_PAGES, isCardKind, type CardKind } from "@/lib/card-kinds";
import { THEMES, getThemeVariants } from "@/lib/themes";
import type { ThemeRegistryEntry } from "@/lib/theme-types";

// Thiệp mẫu theo loại. Dữ liệu mẫu của thiệp mời không có lễ ăn hỏi: mẫu để riêng trong demo.engagementEvent
function demoOfKind({ demo }: ThemeRegistryEntry, kind: CardKind) {
  const hoi = demo.engagementEvent as { title: string; address?: string; date: string } | undefined;
  if (kind !== "an-hoi" || !hoi) return { ...demo, kind };
  return { ...demo, kind, events: [hoi], date: hoi.date, places: [{ label: hoi.title, address: hoi.address }] };
}

export function generateStaticParams() {
  const params: Array<{ theme: string; topic: string }> = [];
  for (const [themeId, entry] of Object.entries(THEMES)) {
    for (const variant of getThemeVariants(entry)) {
      if (variant?.id) params.push({ theme: themeId, topic: variant.id });
    }
    for (const [kind, spec] of Object.entries(CARD_KIND_PAGES)) {
      if (entry.theme[spec.themeKey]) params.push({ theme: themeId, topic: kind });
    }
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
  const kind = isCardKind(topic) && entry.theme[CARD_KIND_PAGES[topic].themeKey] ? topic : undefined;
  if (!kind && !variants.some((v) => v.id === topic)) {
    return new Response("Không có chủ đề này", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const body = renderDocument(entry.theme, kind ? demoOfKind(entry, kind) : entry.demo, {
    assetBase: entry.assetBase,
    topic: kind ? "" : topic,
  });
  return new Response(kind ? body : withStudioLink(body, id), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

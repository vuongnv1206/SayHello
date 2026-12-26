// Thiệp mẫu: HTML dựng sẵn bởi bộ máy thiệp (không React), tạo lúc build cho từng mẫu.
// Tên khách (?k=) do trình duyệt điền nên trang vẫn cache chung được.
import { renderDocument } from "@sayhello/engine";
import { withStudioLink } from "@/lib/demo-studio";
import { caseData, demoCases, demoThemeId } from "@/lib/demo-cases";
import { THEMES } from "@/lib/themes";

export function generateStaticParams() {
  return Object.keys(THEMES).map((theme) => ({ theme }));
}

export async function GET(_req: Request, { params }: RouteContext<"/demo/[theme]">) {
  const { theme: id } = await params;
  const theme = demoThemeId(id);
  const entry = Object.hasOwn(THEMES, theme) ? THEMES[theme] : undefined;
  if (!entry) return new Response("Không có mẫu này", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const demo = theme === "gio-lanh" ? caseData(demoCases[0]) : entry.demo;
  const body = renderDocument(entry.theme, demo, { assetBase: entry.assetBase });
  return new Response(withStudioLink(body, theme), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

// Tự động nạp toàn bộ mẫu từ packages/themes/* qua scripts/sync-engine.mjs -> themes.generated.ts.
export type { ThemeDemoData, ThemeMoment, ThemeRegistryEntry, ThemeSpec, ThemeTopic } from "./theme-types";
export { THEMES, THEME_LIST } from "./themes.generated";
import { THEME_LIST } from "./themes.generated";

export function getThemeVariants(entry: (typeof THEME_LIST)[number]) {
  const topics = entry.theme.topics?.length ? entry.theme.topics : entry.theme.palettes || [];
  return topics;
}

// Danh sách mẫu đang mở bán, theo thứ tự hiển thị.
// Không xóa khỏi registry vì thiệp đã lưu vẫn cần đúng thiết kế và giá cũ.
const archivedThemeIds = new Set([
  "bien-som", "dao-xuan", "gio-lanh", "mam-qua", "phong-thu",
  "gio-lanh-standard", "gio-lanh-nhat-quang", "son-mai-vip", "dam-sen-v2", "da-yen",
  "lich-ban", "hoa-ep", "le-duong-premium", "le-duong-vip", "thiep-noi-anh-vip",
  "so-luu-niem", "ban-do-hen-uoc", "buu-thiep-que-nha", "ao-dai", "hong-trang",
  "le-duong", "trang-nga", "hong-thiep", "thu-tay", "linh-lan",
  "tap-chi-cuoi", "den-trang-bac", "cuon-phim-am-ban", "tan-cay-chang-vang", "tap-chi-an-pham",
  "hai-mien", "phong-su-cuoi", "hong-thiep-premium", "trau-cau-premium", "ao-dai-premium",
]);

export function isArchivedTheme(id: string) {
  return archivedThemeIds.has(id);
}

const activeThemeIds = ["exhibit", "botanical-pressed-wildflower", "stitch", "heritage", "hiyori-b", "vows", "tin-hy"];
const activeThemeRanks = new Map(activeThemeIds.map((id, index) => [id, index]));
const rank = (id: string) => activeThemeRanks.get(id) ?? activeThemeIds.length;

export const themeChoices = [...THEME_LIST]
  .sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id))
  .map(entry => ({ entry, archived: isArchivedTheme(entry.id) }));

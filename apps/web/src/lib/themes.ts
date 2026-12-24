// Tự động nạp toàn bộ mẫu từ packages/themes/* qua scripts/sync-engine.mjs -> themes.generated.ts.
export type { ThemeDemoData, ThemeMoment, ThemeRegistryEntry, ThemeSpec, ThemeTopic } from "./theme-types";
export { THEMES, THEME_LIST } from "./themes.generated";
import { THEME_LIST } from "./themes.generated";

export function getThemeVariants(entry: (typeof THEME_LIST)[number]) {
  const topics = entry.theme.topics?.length ? entry.theme.topics : entry.theme.palettes || [];
  return topics;
}

// Danh sách mẫu đang mở bán, theo thứ tự hiển thị.
const activeThemeIds = ["exhibit", "botanical-pressed-wildflower", "stitch", "heritage", "hiyori-b", "vows", "hong-thiep-premium", "trau-cau-premium", "ao-dai-premium", "hai-mien", "phong-su-cuoi", "tin-hy", "le-duong-premium", "le-duong-vip", "thiep-noi-anh-vip", "lich-ban", "hoa-ep", "so-luu-niem", "ban-do-hen-uoc", "buu-thiep-que-nha", "den-trang-bac", "ao-dai", "hong-trang", "le-duong", "trang-nga", "cuon-phim-am-ban", "tan-cay-chang-vang", "hong-thiep", "linh-lan", "tap-chi-cuoi", "tap-chi-an-pham", "thu-tay", "dao-xuan", "gio-lanh-standard", "bien-som", "dam-sen-v2", "gio-lanh", "mam-qua", "phong-thu", "gio-lanh-nhat-quang", "son-mai-vip", "da-yen"];
const activeThemeRanks = new Map(activeThemeIds.map((id, index) => [id, index]));
const rank = (id: string) => activeThemeRanks.get(id) ?? activeThemeIds.length;

export const themeChoices = [...THEME_LIST]
  .sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id))
  .map(entry => ({ entry, archived: false }));

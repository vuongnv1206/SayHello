// Tự động nạp toàn bộ mẫu từ packages/themes/* qua scripts/sync-engine.mjs -> themes.generated.ts.
export type { ThemeDemoData, ThemeMoment, ThemeRegistryEntry, ThemeSpec, ThemeTopic } from "./theme-types";
export { THEMES, THEME_LIST } from "./themes.generated";
import { THEME_LIST } from "./themes.generated";

export function getThemeVariants(entry: (typeof THEME_LIST)[number]) {
  const topics = entry.theme.topics?.length ? entry.theme.topics : entry.theme.palettes || [];
  return topics;
}

// Chỉ áp dụng cho trang chủ và bộ chọn mới. Giữ đầy đủ registry cho thiệp cũ.
const archived = new Set([
  // Tạm gác
  "cua-dong-duong", "dam-sen", "hop-nhan", "khan-voan", "son-mai", "thap-ly", "trau-cau",
]);

const featured = ["hong-thiep", "linh-lan", "tap-chi-cuoi", "thu-tay", "bien-som", "gio-lanh", "mam-qua", "phong-thu"];
const rank = (id: string) => featured.includes(id) ? featured.indexOf(id) : featured.length;

export const themeChoices = [...THEME_LIST]
  .sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id))
  .map(entry => ({ entry, archived: archived.has(entry.id) }));

import type { ThemeCategory } from "@/lib/theme-types";
import type { TryNamesState } from "./names-context";

export type WeddingStyle = "truyen-thong" | "toi-gian" | "hoa-la" | "tap-chi" | "tiec-toi";
export type ColorTone = "do-son" | "trang-kem" | "hong-phan" | "xanh" | "toi-anh-kim";

export type GalleryItem = {
  id: string;
  collection: "premium" | "standard" | "signature";
  name: string;
  tagline: string;
  verbLabel: string;
  poster: string;
  hasAnnounce: boolean;
  category: ThemeCategory;
  styles: WeddingStyle[];
  tones: ColorTone[];
  variants: { id: string; name: string; swatch: string[] }[];
};

export const COLLECTION_LABELS: Record<GalleryItem["collection"], string> = {
  standard: "Standard",
  premium: "Premium",
  signature: "VIP",
};

export const HANDOFF_STORAGE_KEY = "sayhello:chon-mau";

export function buildCreateHref(themeId: string, names: TryNamesState, palette = "", guest = "") {
  const query = new URLSearchParams({ mau: themeId });
  if (palette) query.set("mau-sac", palette);
  if (names.chu.trim()) query.set("chu", names.chu.trim());
  if (names.dau.trim()) query.set("dau", names.dau.trim());
  if (names.ngay) query.set("ngay", names.ngay);
  if (guest.trim()) query.set("guest", guest.trim());
  return `/tao-thiep/?${query}`;
}

export function saveHandoff(themeId: string, names: TryNamesState, palette = "", guest = "") {
  try {
    window.sessionStorage.setItem(
      HANDOFF_STORAGE_KEY,
      JSON.stringify({
        mau: themeId,
        palette,
        chu: names.chu.trim(),
        dau: names.dau.trim(),
        ngay: names.ngay,
        guest: guest.trim(),
      })
    );
  } catch {
    /* trình duyệt chặn lưu thì vẫn truyền qua query string */
  }
}

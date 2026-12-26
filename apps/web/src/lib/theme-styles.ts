export type WeddingStyle = "truyen-thong" | "toi-gian" | "hoa-la" | "tap-chi" | "tiec-toi";
export type WeddingStyleFilter = WeddingStyle | "all";

export const WEDDING_STYLE_FILTERS: readonly {
  id: WeddingStyleFilter;
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "Tất cả phong cách", shortLabel: "Tất cả" },
  { id: "truyen-thong", label: "Truyền thống", shortLabel: "Truyền thống" },
  { id: "toi-gian", label: "Tối giản & Thanh lịch", shortLabel: "Tối giản" },
  { id: "hoa-la", label: "Hoa lá & Thiên nhiên", shortLabel: "Hoa lá" },
  { id: "tap-chi", label: "Tạp chí & Ảnh cưới", shortLabel: "Tạp chí" },
  { id: "tiec-toi", label: "Sang trọng & Tiệc tối", shortLabel: "Tiệc tối" },
];

export const THEME_STYLES: Record<string, WeddingStyle[]> = {
  // Mẫu nổi bật & mở bán
  "exhibit": ["tap-chi", "toi-gian"],
  "botanical-pressed-wildflower": ["hoa-la", "toi-gian"],
  "stitch": ["truyen-thong", "toi-gian"],
  "heritage": ["truyen-thong"],
  "hiyori-b": ["hoa-la", "truyen-thong"],
  "vows": ["tap-chi"],
  "hong-thiep-premium": ["truyen-thong"],
  "trau-cau-premium": ["truyen-thong", "hoa-la"],
  "ao-dai-premium": ["truyen-thong"],
  "hai-mien": ["truyen-thong"],
  "phong-su-cuoi": ["tap-chi"],
  "tin-hy": ["toi-gian", "truyen-thong"],
  "le-duong-premium": ["toi-gian", "tiec-toi"],
  "le-duong-vip": ["tiec-toi"],
  "thiep-noi-anh-vip": ["tap-chi", "toi-gian"],
  "lich-ban": ["toi-gian", "tap-chi"],
  "hoa-ep": ["hoa-la", "toi-gian"],
  "so-luu-niem": ["toi-gian", "tap-chi"],
  "ban-do-hen-uoc": ["toi-gian"],
  "buu-thiep-que-nha": ["truyen-thong"],
  "den-trang-bac": ["tap-chi", "toi-gian"],
  "ao-dai": ["truyen-thong"],
  "hong-trang": ["hoa-la", "toi-gian"],
  "le-duong": ["toi-gian"],
  "trang-nga": ["toi-gian"],
  "cuon-phim-am-ban": ["tap-chi"],
  "tan-cay-chang-vang": ["hoa-la", "tiec-toi"],
  "hong-thiep": ["truyen-thong"],
  "linh-lan": ["hoa-la", "toi-gian"],
  "tap-chi-cuoi": ["tap-chi"],
  "tap-chi-an-pham": ["tap-chi"],
  "thu-tay": ["toi-gian"],
  "dao-xuan": ["hoa-la", "truyen-thong"],
  "gio-lanh-standard": ["truyen-thong"],
  "bien-som": ["hoa-la", "tap-chi"],
  "dam-sen-v2": ["truyen-thong", "hoa-la"],
  "gio-lanh": ["truyen-thong"],
  "mam-qua": ["truyen-thong"],
  "phong-thu": ["toi-gian"],
  "gio-lanh-nhat-quang": ["truyen-thong", "tiec-toi"],
  "son-mai-vip": ["truyen-thong", "tiec-toi"],
  "da-yen": ["tiec-toi"],

  // Các mẫu bổ sung trong THEME_LIST
  "wild-stems": ["hoa-la"],
  "starlit": ["tiec-toi"],
  "xitie-chinese": ["truyen-thong"],
  "hiyori-winter": ["hoa-la", "toi-gian"],
  "herbier": ["hoa-la", "toi-gian"],
  "a-good-day": ["toi-gian", "tap-chi"],
  "papercloud": ["toi-gian"],
  "kappan": ["toi-gian", "tap-chi"],
  "omniweb": ["toi-gian"],
  "alwaysus": ["tap-chi", "toi-gian"],
  "ecardgarden": ["hoa-la"],
  "everafter": ["tap-chi", "toi-gian"],
  "chi-hong": ["truyen-thong"],
  "moc-ban": ["truyen-thong", "toi-gian"],
  "sao-roi": ["tiec-toi"],
  "trang-non": ["toi-gian", "hoa-la"],
  "but-nghien": ["truyen-thong", "toi-gian"],
  "gam-son": ["truyen-thong", "tiec-toi"],
  "hiyori-a": ["hoa-la", "toi-gian"],
  "lanna": ["truyen-thong", "hoa-la"],
  "jardim": ["hoa-la"],
  "korean": ["toi-gian", "tap-chi"],

  // Bí danh cũ giữ tương thích
  "thiep-noi-vip": ["tiec-toi"],
  "den-trang": ["tap-chi", "toi-gian"],
  "cuon-phim": ["tap-chi"],
  "tiec-duoi-tan-cay": ["hoa-la", "tiec-toi"],
  "gio-lanh-vip": ["truyen-thong", "tiec-toi"],
  "dam-sen": ["truyen-thong", "hoa-la"],
  "son-mai": ["truyen-thong", "tiec-toi"],
  "cua-dong-duong": ["truyen-thong"],
  "trau-cau": ["truyen-thong", "hoa-la"],
  "thap-ly": ["tiec-toi"],
  "khan-voan": ["toi-gian"],
};

export function getThemeStyles(id: string): WeddingStyle[] {
  return THEME_STYLES[id] ?? ["toi-gian"];
}

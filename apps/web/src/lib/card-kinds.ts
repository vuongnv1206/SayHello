// Các loại thiệp đi kèm thiệp mời. Khoá là đoạn đường dẫn và cũng là invite.kind của bộ máy.
export const CARD_KIND_PAGES = {
  "an-hoi": {
    themeKey: "engagement",
    name: "thiệp ăn hỏi",
    ogLabel: "THIỆP MỜI ĂN HỎI",
    needs: "Thiệp ăn hỏi cần một buổi “Lễ ăn hỏi” (hoặc “Lễ đính hôn”); bạn thêm buổi này khi sửa thiệp.",
  },
  "bao-hy": {
    themeKey: "announce",
    name: "thiệp báo hỷ",
    ogLabel: "THIỆP BÁO HỶ",
    needs: "Thiệp báo hỷ cần một buổi lễ thành hôn hoặc vu quy.",
  },
  "cam-on": {
    themeKey: "thankyou",
    name: "thiệp cảm ơn",
    ogLabel: "THIỆP CẢM ƠN",
    needs: "",
  },
} as const;

export type CardKind = keyof typeof CARD_KIND_PAGES;

export const isCardKind = (value: string): value is CardKind => Object.hasOwn(CARD_KIND_PAGES, value);

import { existsSync } from "node:fs";
import { join } from "node:path";
import { NamesProvider, Phone, TryNames } from "@/components/showcase";
import { EffectsShowcase } from "@/components/effects-showcase";
import { Gallery, type GalleryItem, type GalleryTag } from "@/components/gallery";
import { SiteHeader } from "@/components/site-header";
import { paymentConfig } from "@/lib/payment";
import { themeChoices, getThemeVariants } from "@/lib/themes";
import type { ThemeCategory } from "@/lib/theme-types";
import Link from "next/link";

const THEME_TAGS: Record<string, GalleryTag[]> = {
  "le-duong-premium": ["sang"],
  "le-duong-vip": ["tuong-tac"],
  "thiep-noi-anh-vip": ["tuong-tac"],
  "lich-ban": ["sang","tuong-tac"],
  "hoa-ep": ["sang"],
  "so-luu-niem": ["tuong-tac"],
  "ban-do-hen-uoc": ["sang", "tuong-tac"],
  "buu-thiep-que-nha": ["truyen-thong", "tuong-tac"],
  "den-trang-bac": ["sang", "tuong-tac"],
  "cuon-phim-am-ban": ["sang", "tuong-tac"],
  "tan-cay-chang-vang": ["sang", "tuong-tac"],
  "tap-chi-an-pham": ["sang", "tuong-tac"],
  "den-trang": ["sang", "tuong-tac"],
  "ao-dai": ["truyen-thong", "tuong-tac"],
  "hong-trang": ["sang"],
  "le-duong": ["sang", "tuong-tac"],
  "bien-som": ["sang", "tuong-tac"],
  "mam-qua": ["truyen-thong", "tuong-tac"],
  "da-yen": ["tuong-tac"],
  "son-mai-vip": ["truyen-thong", "tuong-tac"],
  "son-mai": ["truyen-thong", "tuong-tac"],
  "phong-thu": ["sang", "tuong-tac"],
  "dam-sen-v2": ["sang", "truyen-thong"],
  "dam-sen": ["sang", "truyen-thong"],
  "hong-thiep": ["truyen-thong"],
  "trang-nga": ["sang"],
  "cuon-phim": ["sang", "tuong-tac"],
  "tiec-duoi-tan-cay": ["sang", "tuong-tac"],
  "thu-tay": ["sang"],
  "linh-lan": ["sang"],
  "tap-chi-cuoi": ["sang", "tuong-tac"],
  "cua-dong-duong": ["truyen-thong", "tuong-tac"],
  "trau-cau": ["truyen-thong", "tuong-tac"],
  "thap-ly": ["tuong-tac"],
  "khan-voan": ["sang", "tuong-tac"],
  "gio-lanh-standard": ["truyen-thong"],
  "gio-lanh-nhat-quang": ["truyen-thong", "tuong-tac"],
  "gio-lanh": ["truyen-thong", "tuong-tac"],
};

const ORDERED = themeChoices.filter((t) => !t.archived).map((t) => t.entry);

const STEPS = [
  ["01", "Chọn mẫu thiệp", "Mỗi mẫu là một cách mở thiệp và nhịp đọc riêng, không phải một khung đổi màu."],
  ["02", "Điền thông tin & tải ảnh", "Tên hai họ, giờ lễ, địa điểm, ảnh cưới và tài khoản mừng cưới của hai bạn."],
  ["03", "Nhận đường dẫn riêng", "Ghi sẵn tên từng khách mời, gửi qua Zalo mở xem mượt trên điện thoại."],
  ["04", "Đón phản hồi", "Theo dõi khách xác nhận tham dự, số bàn dự kiến và sổ lời chúc theo thời gian thực."],
];

// Ảnh bìa chụp từ chính mẫu (tests/make-posters.mjs); mẫu chưa có thì dùng ảnh xem trước
const posterOf = (id: string, preview: string) =>
  existsSync(join(process.cwd(), "public", "posters", `${id}.jpg`)) ? `/posters/${id}.jpg` : preview;

export default function HomePage() {
  const cfg = paymentConfig();
  const fmtVnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;
  const prices = {
    standard: fmtVnd(cfg?.price || 299000),
    premium: fmtVnd(cfg?.premiumPrice || 499000),
    signature: fmtVnd(cfg?.signaturePrice || 799000),
  };
  const hero = ORDERED.slice(0, 3);
  const items: GalleryItem[] = ORDERED.map((entry) => ({
    id: entry.id,
    collection: entry.collection,
    name: entry.theme.name,
    tagline: entry.theme.tagline || `Mẫu thiệp ${entry.theme.name}.`,
    verbLabel: entry.theme.moment?.verbLabel || "",
    poster: posterOf(entry.id, entry.preview),
    hasAnnounce: Boolean(entry.theme.announce),
    category: (entry.theme.category || "doc-ban") as ThemeCategory,
    tags: THEME_TAGS[entry.id] || ["truyen-thong"],
    variants: getThemeVariants(entry).map((v) => ({
      id: v.id,
      name: v.name || v.id,
      swatch: [...(v.swatch || [])],
    })),
  }));

  return (
    <NamesProvider>
      <div className="trang-chu min-h-screen w-full overflow-x-clip bg-canvas text-ink">
        <SiteHeader variant="home" wide="full" />

        <header className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-14 pt-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pb-20 lg:pt-16">
          <div>
            <p className="text-[14px] font-medium text-accent">Thiệp cưới trực tuyến cho đôi uyên ương Việt</p>
            <h1 className="mt-4 font-[family-name:var(--font-serif)] text-[clamp(44px,8.2vw,84px)] font-medium leading-[1.03] tracking-[-0.02em] text-ink">
              Tấm thiệp mở ra như một món quà gửi khách
            </h1>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-[1.65] text-ink-muted sm:text-[17px]">
              Mỗi mẫu thiệp có chất liệu, cách mở và nhịp kể chuyện riêng. Dễ dàng thay ảnh cưới, gửi qua Zalo và nhận hồi âm ngay trên điện thoại.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#mau"
                className="inline-flex min-h-[50px] items-center justify-center rounded-[4px] bg-accent px-7 text-[15px] font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover"
              >
                Khám phá {ORDERED.length} mẫu thiệp
              </a>
              <Link
                href="/tao-thiep/"
                className="inline-flex min-h-[50px] items-center justify-center rounded-[4px] border border-line-strong bg-elevated/70 px-7 text-[15px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Tạo thiệp ngay
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center">
            {hero.map((entry, index) => (
              <div
                key={entry.id}
                className={
                  index === 1
                    ? "relative z-10 w-full max-w-[268px]"
                    : `hidden w-full max-w-[204px] opacity-90 sm:block ${index === 0 ? "-mr-8 -rotate-3" : "-ml-8 rotate-3"}`
                }
              >
                <Phone
                  id={entry.id}
                  name={entry.theme.name}
                  poster={posterOf(entry.id, entry.preview)}
                  compact={index !== 1}
                  className="mx-auto"
                />
              </div>
            ))}
          </div>
        </header>

        <section
          className="relative z-20 border-y border-line bg-elevated/55 px-5 py-6 sm:px-8 sm:py-7"
          aria-label="Thử tên lên thiệp"
        >
          <TryNames />
        </section>

        <main id="mau" className="gallery mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-[family-name:var(--font-serif)] text-[clamp(34px,5.5vw,52px)] font-medium leading-tight text-ink">
                Bộ sưu tập mẫu thiệp
              </h2>
              <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-muted">
                Chạm vào điện thoại để mở thử thiệp thật với tên của hai bạn, hoặc chọn hai mẫu để đặt cạnh so sánh.
              </p>
            </div>
          </div>
          <Gallery themes={items} />
        </main>

        <EffectsShowcase prices={prices} />

        <section
          id="quy-trinh"
          aria-labelledby="h-quy-trinh"
          className="mx-auto w-full max-w-6xl border-t border-line px-5 py-16 sm:px-8"
        >
          <div className="max-w-xl">
            <h2 id="h-quy-trinh" className="font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,46px)] font-medium leading-tight text-ink">
              Bốn bước hoàn thiện thiệp cưới
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
              Làm trực tiếp trên điện thoại hoặc máy tính, chỉnh sửa linh hoạt cho tới sát ngày cưới.
            </p>
          </div>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([number, title, text]) => (
              <li key={number} className="border-t border-line pt-5">
                <span className="block font-[family-name:var(--font-serif)] text-[44px] font-medium italic leading-none text-accent">
                  {number}
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <footer className="border-t border-line bg-elevated/40 px-5 py-10 sm:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-ink">SayHello</p>
              <p className="mt-1 text-[14px] text-ink-muted">Thiệp cưới trực tuyến dành cho ngày vui của hai bạn.</p>
            </div>
            <nav aria-label="Liên kết cuối trang" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-ink-muted">
              <a href="#mau" className="py-1 transition-colors hover:text-ink">Mẫu thiệp</a>
              <a href="#hieu-ung" className="py-1 transition-colors hover:text-ink">Hiệu ứng</a>
              <a href="#bang-gia" className="py-1 transition-colors hover:text-ink">Bảng giá</a>
              <Link href="/tao-thiep/" className="py-1 transition-colors hover:text-ink">Tạo thiệp</Link>
              <Link href="/quan-ly/" className="py-1 transition-colors hover:text-ink">Thiệp của tôi</Link>
            </nav>
          </div>
        </footer>
      </div>
    </NamesProvider>
  );
}

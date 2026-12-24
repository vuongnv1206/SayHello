import { existsSync } from "node:fs";
import { join } from "node:path";
import { NamesProvider } from "@/components/showcase/names-context";
import { TryNames } from "@/components/showcase/try-names";
import { Phone } from "@/components/showcase/phone-preview";
import { EffectsShowcase } from "@/components/showcase/effects-showcase";
import { Gallery, type GalleryItem, type WeddingStyle, type ColorTone } from "@/components/showcase/gallery";
import { SiteHeader } from "@/components/layout/site-header";
import { paymentConfig } from "@/lib/payment";
import { themeChoices, getThemeVariants } from "@/lib/themes";
import type { ThemeCategory } from "@/lib/theme-types";
import Link from "next/link";

const THEME_STYLES: Record<string, WeddingStyle[]> = {
  "le-duong-premium": ["toi-gian", "tiec-toi"],
  "le-duong-vip": ["tiec-toi"],
  "thiep-noi-anh-vip": ["tap-chi", "toi-gian"],
  "thiep-noi-vip": ["tiec-toi"],
  "hai-mien": ["truyen-thong"],
  "phong-su-cuoi": ["tap-chi"],
  "tin-hy": ["toi-gian", "truyen-thong"],
  "lich-ban": ["toi-gian", "tap-chi"],
  "hoa-ep": ["hoa-la", "toi-gian"],
  "so-luu-niem": ["toi-gian", "tap-chi"],
  "ban-do-hen-uoc": ["toi-gian"],
  "buu-thiep-que-nha": ["truyen-thong"],
  "den-trang-bac": ["tap-chi", "toi-gian"],
  "den-trang": ["tap-chi", "toi-gian"],
  "ao-dai": ["truyen-thong"],
  "hong-trang": ["hoa-la", "toi-gian"],
  "le-duong": ["toi-gian"],
  "trang-nga": ["toi-gian"],
  "cuon-phim-am-ban": ["tap-chi"],
  "cuon-phim": ["tap-chi"],
  "tan-cay-chang-vang": ["hoa-la", "tiec-toi"],
  "tiec-duoi-tan-cay": ["hoa-la", "tiec-toi"],
  "hong-thiep": ["truyen-thong"],
  "linh-lan": ["hoa-la", "toi-gian"],
  "tap-chi-cuoi": ["tap-chi"],
  "heritage": ["truyen-thong"],
  "hiyori-b": ["hoa-la", "truyen-thong"],
  "vows": ["tap-chi"],
  "tap-chi-an-pham": ["tap-chi"],
  "thu-tay": ["toi-gian"],
  "dao-xuan": ["hoa-la", "truyen-thong"],
  "gio-lanh-standard": ["truyen-thong"],
  "gio-lanh": ["truyen-thong"],
  "gio-lanh-vip": ["truyen-thong", "tiec-toi"],
  "gio-lanh-nhat-quang": ["truyen-thong", "tiec-toi"],
  "bien-som": ["hoa-la", "tap-chi"],
  "dam-sen-v2": ["truyen-thong", "hoa-la"],
  "dam-sen": ["truyen-thong", "hoa-la"],
  "mam-qua": ["truyen-thong"],
  "phong-thu": ["toi-gian"],
  "son-mai-vip": ["truyen-thong", "tiec-toi"],
  "son-mai": ["truyen-thong", "tiec-toi"],
  "da-yen": ["tiec-toi"],
  "cua-dong-duong": ["truyen-thong"],
  "trau-cau": ["truyen-thong", "hoa-la"],
  "thap-ly": ["tiec-toi"],
  "khan-voan": ["toi-gian"],
};

const THEME_TONES: Record<string, ColorTone[]> = {
  "le-duong-premium": ["trang-kem", "toi-anh-kim"],
  "le-duong-vip": ["toi-anh-kim", "trang-kem"],
  "thiep-noi-anh-vip": ["trang-kem", "do-son"],
  "thiep-noi-vip": ["trang-kem", "toi-anh-kim"],
  "hong-thiep-premium": ["do-son", "trang-kem"],
  "trau-cau-premium": ["do-son", "trang-kem"],
  "ao-dai-premium": ["trang-kem"],
  "hai-mien": ["do-son", "trang-kem"],
  "phong-su-cuoi": ["trang-kem"],
  "tin-hy": ["hong-phan", "trang-kem"],
  "lich-ban": ["trang-kem", "do-son"],
  "hoa-ep": ["trang-kem", "hong-phan"],
  "so-luu-niem": ["trang-kem", "xanh"],
  "ban-do-hen-uoc": ["xanh", "trang-kem"],
  "buu-thiep-que-nha": ["trang-kem", "do-son", "xanh"],
  "den-trang-bac": ["trang-kem", "hong-phan"],
  "den-trang": ["trang-kem", "toi-anh-kim"],
  "ao-dai": ["do-son", "trang-kem"],
  "hong-trang": ["trang-kem", "hong-phan"],
  "le-duong": ["trang-kem"],
  "trang-nga": ["trang-kem"],
  "cuon-phim-am-ban": ["trang-kem", "toi-anh-kim"],
  "cuon-phim": ["trang-kem"],
  "tan-cay-chang-vang": ["xanh", "toi-anh-kim"],
  "tiec-duoi-tan-cay": ["xanh", "toi-anh-kim"],
  "hong-thiep": ["do-son"],
  "linh-lan": ["trang-kem", "xanh"],
  "tap-chi-cuoi": ["trang-kem", "toi-anh-kim"],
  "hiyori-b": ["trang-kem"],
  "vows": ["trang-kem"],
  "tap-chi-an-pham": ["trang-kem", "do-son"],
  "thu-tay": ["trang-kem"],
  "dao-xuan": ["hong-phan", "trang-kem"],
  "gio-lanh-standard": ["do-son", "trang-kem"],
  "gio-lanh": ["do-son", "toi-anh-kim"],
  "gio-lanh-vip": ["do-son", "toi-anh-kim"],
  "gio-lanh-nhat-quang": ["do-son", "toi-anh-kim"],
  "bien-som": ["xanh", "trang-kem"],
  "dam-sen-v2": ["hong-phan", "xanh"],
  "dam-sen": ["hong-phan", "xanh"],
  "mam-qua": ["do-son"],
  "phong-thu": ["trang-kem", "xanh"],
  "son-mai-vip": ["toi-anh-kim", "do-son"],
  "son-mai": ["toi-anh-kim", "do-son"],
  "da-yen": ["toi-anh-kim"],
  "cua-dong-duong": ["xanh", "trang-kem"],
  "trau-cau": ["xanh", "do-son"],
  "thap-ly": ["do-son", "toi-anh-kim"],
  "khan-voan": ["hong-phan", "trang-kem"],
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
    styles: THEME_STYLES[entry.id] || ["toi-gian"],
    tones: THEME_TONES[entry.id] || ["trang-kem"],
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
                className="inline-flex min-h-[50px] items-center justify-center rounded-[6px] bg-accent px-7 text-[15px] font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover"
              >
                Khám phá {ORDERED.length} mẫu thiệp
              </a>
              <Link
                href="/tao-thiep/"
                className="inline-flex min-h-[50px] items-center justify-center rounded-[6px] border border-line-strong bg-elevated/70 px-7 text-[15px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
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

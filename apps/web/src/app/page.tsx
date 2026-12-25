import { existsSync } from "node:fs";
import { join } from "node:path";
import { NamesProvider } from "@/components/showcase/names-context";
import { HeroTabletop } from "@/components/showcase/hero-tabletop";
import { FlowingWall } from "@/components/showcase/flowing-wall";
import { TryNames } from "@/components/showcase/try-names";
import { AfterSentStory } from "@/components/showcase/after-sent-story";
import { PictureVsPage } from "@/components/showcase/picture-vs-page";
import { EffectsShowcase } from "@/components/showcase/effects-showcase";
import { PersonalClosing } from "@/components/showcase/personal-closing";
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
const SPOTLIGHT_PREFERRED = ["botanical-pressed-wildflower", "hiyori-b", "le-duong-premium"];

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

  const heroDemoId = items.find((item) => item.id === "vows")?.id || items[0]?.id || "gio-lanh";
  const spotlightItems = [
    ...SPOTLIGHT_PREFERRED.map((id) => items.find((item) => item.id === id)).filter(
      (item): item is GalleryItem => Boolean(item)
    ),
    ...items.filter((item) => !SPOTLIGHT_PREFERRED.includes(item.id)),
  ].slice(0, 3);

  return (
    <NamesProvider>
      <div className="trang-chu min-h-screen w-full overflow-x-clip bg-canvas text-ink">
        <SiteHeader variant="home" wide="full" />

        <HeroTabletop demoThemeId={heroDemoId} totalThemes={ORDERED.length} />

        <FlowingWall themes={items} />

        <main id="mau" className="gallery scroll-mt-20 mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-[13.5px] font-medium tracking-[0.08em] text-accent">
              Phòng thử &amp; Bộ sưu tập đầy đủ
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-serif)] text-[clamp(34px,5.5vw,52px)] font-medium leading-[1.1] text-ink">
              Chọn mẫu và thử trực tiếp tên hai bạn
            </h2>
            <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-muted">
              Nhập tên chú rể, cô dâu và ngày cưới rồi chạm vào bất kỳ điện thoại nào để mở thử thiệp thật, hoặc chọn hai mẫu đặt cạnh so sánh.
            </p>
          </div>

          <div className="mt-8">
            <TryNames />
          </div>

          <Gallery themes={items} />
        </main>

        <AfterSentStory />

        <PictureVsPage />

        <EffectsShowcase prices={prices} spotlight={spotlightItems} />

        <PersonalClosing demoThemeId={heroDemoId} />

        <footer className="border-t border-line bg-elevated px-5 py-14 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="font-[family-name:var(--font-serif)] text-[26px] font-semibold text-ink">SayHello</p>
              <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-ink-muted">
                Thiệp cưới trực tuyến gọi tên từng vị khách, thiết kế riêng cho lễ cưới Việt Nam.
              </p>
              <Link
                href="/tao-thiep/"
                className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-accent px-6 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Tạo thiệp miễn phí
              </Link>
            </div>

            <nav aria-label="Khám phá" className="space-y-3">
              <p className="text-[13.5px] font-semibold tracking-[0.06em] text-ink">Khám phá</p>
              <ul className="space-y-2 text-[14.5px] text-ink-muted">
                <li><a href="#wall" className="inline-block py-0.5 transition-colors hover:text-ink">Dải mẫu nổi bật</a></li>
                <li><a href="#mau" className="inline-block py-0.5 transition-colors hover:text-ink">Bộ sưu tập {ORDERED.length} mẫu</a></li>
                <li><a href="#hanh-trinh" className="inline-block py-0.5 transition-colors hover:text-ink">Sau khi gửi qua Zalo</a></li>
                <li><a href="#hieu-ung" className="inline-block py-0.5 transition-colors hover:text-ink">Chất liệu tương tác</a></li>
                <li><a href="#bang-gia" className="inline-block py-0.5 transition-colors hover:text-ink">Bảng giá &amp; Câu hỏi</a></li>
              </ul>
            </nav>

            <nav aria-label="Dành cho cặp đôi" className="space-y-3">
              <p className="text-[13.5px] font-semibold tracking-[0.06em] text-ink">Dành cho cặp đôi</p>
              <ul className="space-y-2 text-[14.5px] text-ink-muted">
                <li><Link href="/tao-thiep/" className="inline-block py-0.5 transition-colors hover:text-ink">Tạo thiệp mới</Link></li>
                <li><Link href="/quan-ly/" className="inline-block py-0.5 transition-colors hover:text-ink">Quản lý thiệp &amp; khách mời</Link></li>
                <li><Link href="/dang-nhap/" className="inline-block py-0.5 transition-colors hover:text-ink">Đăng nhập</Link></li>
              </ul>
            </nav>
          </div>

          <div className="mx-auto mt-10 flex w-full max-w-6xl flex-col items-start justify-between gap-2 border-t border-line pt-6 text-[13.5px] text-ink-soft sm:flex-row sm:items-center">
            <p>© 2026 SayHello · Thiệp cưới trực tuyến tương tác</p>
            <p>Tương thích Zalo, Safari iOS &amp; chế độ giảm chuyển động</p>
          </div>
        </footer>
      </div>
    </NamesProvider>
  );
}

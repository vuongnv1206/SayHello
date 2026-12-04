import { existsSync } from "node:fs";
import { join } from "node:path";
import { Cormorant_Garamond } from "next/font/google";
import { NamesProvider, Phone, TryNames } from "@/components/showcase";
import { THEME_LIST, getThemeVariants } from "@/lib/themes";
import Link from "next/link";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

// Mẫu nổi bật đứng trước; mẫu mới thêm tự xếp sau theo thứ tự tên
const FEATURED = ["mam-qua", "phong-thu", "dam-sen", "hy-khoi", "vuon-trang", "thap-ly", "khan-voan", "duong-ruoc-dau", "gio-lanh", "song-hy"];
const ORDERED = [...THEME_LIST].sort((a, b) => {
  const rank = (id: string) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length);
  return rank(a.id) - rank(b.id) || a.id.localeCompare(b.id);
});

const STEPS = [
  ["01", "Chọn mẫu", "Mỗi mẫu là một cách mở thiệp riêng, không phải cùng một khung đổi màu."],
  ["02", "Gửi ảnh và thông tin", "Tên, ngày giờ, địa điểm, ảnh cưới, tài khoản mừng cưới."],
  ["03", "Nhận đường dẫn riêng", "Ghi sẵn tên từng khách mời, gửi qua Zalo là mở được ngay."],
  ["04", "Đón khách", "Khách xác nhận tham dự và gửi lời chúc ngay trên điện thoại."],
];

// Ảnh bìa chụp từ chính mẫu (tests/make-posters.mjs); mẫu chưa có thì dùng ảnh xem trước
const posterOf = (id: string, preview: string) =>
  existsSync(join(process.cwd(), "public", "posters", `${id}.jpg`)) ? `/posters/${id}.jpg` : preview;

export default function HomePage() {
  const hero = ORDERED.slice(0, 3);
  return (
    <NamesProvider>
      <div className={`${serif.variable} trang-chu min-h-screen w-full overflow-x-clip bg-[#14110F] text-[#F4EDE1]`}>
        <nav aria-label="Điều hướng chính" className="sticky top-0 z-30 border-b border-[#F4EDE1]/8 bg-[#14110F]/85 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.38em] text-[#D9A86C]">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#D9A86C] shadow-[0_0_10px_rgba(217,168,108,0.65)]" />
              SayHello
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <a
                href="#mau"
                className="inline-flex min-h-[40px] items-center rounded-full px-3.5 text-[14px] text-[#C9BCA6] transition-colors hover:bg-white/[0.05] hover:text-[#F4EDE1]"
              >
                Mẫu thiệp
              </a>
              <a
                href="#quy-trinh"
                className="hidden min-h-[40px] items-center rounded-full px-3.5 text-[14px] text-[#C9BCA6] transition-colors hover:bg-white/[0.05] hover:text-[#F4EDE1] sm:inline-flex"
              >
                Quy trình
              </a>
              <Link
                href="/quan-ly/"
                className="inline-flex min-h-[40px] items-center rounded-full border border-[#D9A86C]/40 bg-[#D9A86C]/10 px-4 text-[14px] font-medium text-[#D9A86C] transition-colors hover:border-[#D9A86C] hover:bg-[#D9A86C] hover:text-[#1A140F]"
              >
                Thiệp của tôi
              </Link>
            </div>
          </div>
        </nav>

        <header className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-16">
          <div>
            <p className="text-[13px] uppercase tracking-[0.42em] text-[#D9A86C]">Thiệp cưới trực tuyến</p>
            <h1 className="mt-5 font-[family-name:var(--font-serif)] text-[clamp(46px,9vw,92px)] font-medium leading-[1.02] tracking-[-0.015em]">
              Mỗi tấm thiệp, <em className="text-[#D9A86C]">một câu chuyện</em>.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] font-light leading-relaxed text-[#C9BCA6]">
              Thiệp cưới online mở ra như một món quà: chữ Song Hỷ ghép đôi, cổng hoa nở,
              tấm voan vén lên, xe hoa chạy tới tiệc. Khách hồi âm và gửi lời chúc ngay trên điện thoại.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#mau"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-b from-[#E2B57B] to-[#D19E5E] px-8 text-[16px] font-semibold text-[#1A140F] shadow-[0_14px_34px_rgba(217,168,108,0.22),inset_0_1px_0_rgba(255,255,255,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#EAC18B] hover:to-[#D9A86C]"
              >
                Xem {ORDERED.length} mẫu thiệp
                <span aria-hidden="true">↓</span>
              </a>
              <Link
                href="/quan-ly/"
                className="inline-flex min-h-[52px] items-center rounded-full border border-[#F4EDE1]/18 bg-white/[0.02] px-7 text-[16px] font-medium text-[#F4EDE1] transition-colors hover:border-[#D9A86C] hover:text-[#D9A86C]"
              >
                Tạo thiệp của bạn
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-center">
            {hero.map((entry, index) => (
              <div
                key={entry.id}
                className={
                  index === 1
                    ? "relative z-10 w-full max-w-[270px]"
                    : `hidden w-full max-w-[210px] opacity-90 sm:block ${index === 0 ? "-mr-8 -rotate-3" : "-ml-8 rotate-3"}`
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

        <section className="relative z-20 border-y border-[#F4EDE1]/10 bg-white/[0.015] px-5 py-10 sm:px-8 sm:py-12" aria-label="Thử tên">
          <TryNames />
        </section>

        <main id="mau" className="gallery mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="text-center font-[family-name:var(--font-serif)] text-[clamp(36px,6vw,58px)] font-medium leading-tight">
            Các mẫu thiệp
          </h2>
          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {ORDERED.map((entry, index) => {
              const { theme, preview } = entry;
              const variants = getThemeVariants(entry);
              return (
                <article key={entry.id} className="flex flex-col items-center">
                  <div className={`w-full max-w-[300px] transition-transform duration-500 hover:-translate-y-2 hover:rotate-0 ${index % 2 ? "rotate-[1.6deg]" : "-rotate-[1.6deg]"}`}>
                    <Phone id={entry.id} name={theme.name} poster={posterOf(entry.id, preview)} />
                  </div>
                  <div className="mt-6 flex w-full max-w-[320px] flex-col gap-3">
                    <p className="font-[family-name:var(--font-serif)] text-[15px] tracking-[0.28em] text-[#D9A86C]">
                      MẪU {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-[family-name:var(--font-serif)] text-[38px] font-medium leading-[1.05]">{theme.name}</h3>
                    {theme.moment?.verbLabel && (
                      <p className="text-[13px] uppercase tracking-[0.14em] text-[#E9DFCD]">{theme.moment.verbLabel}</p>
                    )}
                    <p className="text-[15px] font-light leading-relaxed text-[#C9BCA6]">{theme.tagline || `Mẫu thiệp ${theme.name}.`}</p>
                    {variants.length > 0 && (
                      <ul className="flex flex-wrap gap-2" aria-label={`Chủ đề của mẫu ${theme.name}`}>
                        {variants.map((variant) => (
                          <li key={variant.id}>
                            <a
                              href={`/demo/${entry.id}/${encodeURIComponent(variant.id)}/`}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F4EDE1]/14 bg-white/[0.03] px-3.5 text-[13px] text-[#D8CCB6] transition-all duration-200 hover:border-[#D9A86C]/60 hover:bg-[#D9A86C]/10 hover:text-[#F4EDE1]"
                            >
                              <span
                                aria-hidden="true"
                                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                                style={{ background: `linear-gradient(135deg, ${variant.swatch?.[0] || "#D9A86C"} 50%, ${variant.swatch?.[1] || "#8E1B2C"} 50%)` }}
                              />
                              {variant.name || variant.id}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-5">
                      <a
                        href={`/demo/${entry.id}/`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 border-b border-[#D9A86C] text-[15px] font-medium tracking-wide text-[#F4EDE1] transition-colors hover:text-[#D9A86C]"
                      >
                        Xem thiệp mẫu
                        <span aria-hidden="true">→</span>
                      </a>
                      <a
                        href={`/demo/${entry.id}/?tier=lite`}
                        className="inline-flex min-h-[44px] items-center text-[14px] text-[#A89B86] underline decoration-[#A89B86]/40 underline-offset-4 transition-colors hover:text-[#F4EDE1]"
                      >
                        Bản nhẹ cho máy yếu
                      </a>
                      {theme.announce && (
                        <a
                          href={`/demo/${entry.id}/bao-hy/`}
                          className="inline-flex min-h-[44px] items-center text-[14px] text-[#A89B86] underline decoration-[#A89B86]/40 underline-offset-4 transition-colors hover:text-[#F4EDE1]"
                        >
                          Thiệp báo hỷ
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        <section id="quy-trinh" className="mx-auto grid w-full max-w-6xl gap-10 border-t border-[#F4EDE1]/10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4" aria-label="Quy trình">
          {STEPS.map(([number, title, text]) => (
            <div key={number}>
              <b className="block font-[family-name:var(--font-serif)] text-[54px] font-medium italic leading-none text-[#D9A86C]">{number}</b>
              <h3 className="mt-3 text-[17px] font-medium">{title}</h3>
              <p className="mt-1.5 text-[15px] font-light leading-relaxed text-[#C9BCA6]">{text}</p>
            </div>
          ))}
        </section>

        <footer className="border-t border-[#F4EDE1]/10 px-5 py-8 text-center text-[14px] text-[#A89B86]">SayHello · Thiệp cưới online</footer>
      </div>
    </NamesProvider>
  );
}

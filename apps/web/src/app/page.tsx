import { existsSync } from "node:fs";
import { join } from "node:path";
import { Cormorant_Garamond } from "next/font/google";
import { NamesProvider, Phone, TryNames } from "@/components/showcase";
import { THEME_LIST, getThemeVariants } from "@/lib/themes";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

// Mẫu nổi bật đứng trước; mẫu mới thêm tự xếp sau theo thứ tự tên
const FEATURED = ["photobooth", "the-len-may-bay", "album-nhac", "chieu-sau", "thiep-gap-doi", "hop-ky-uc"];
const ORDERED = [...THEME_LIST].sort((a, b) => {
  const rank = (id: string) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length);
  return rank(a.id) - rank(b.id) || a.id.localeCompare(b.id);
});

// Giọng lời mời của mẫu, dùng cho bộ lọc (ẩn hiện bằng CSS trong globals.css)
const TONES = [
  { id: "tat-ca", label: "Tất cả" },
  { id: "trang-trong", label: "Trang trọng, mời hai họ" },
  { id: "than-mat", label: "Thân mật, mời bạn bè" },
];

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
        <header className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-20">
          <div>
            <p className="text-[13px] uppercase tracking-[0.42em] text-[#D9A86C]">SayHello</p>
            <h1 className="mt-5 font-[family-name:var(--font-serif)] text-[clamp(46px,9vw,92px)] font-medium leading-[1.02] tracking-[-0.015em]">
              Mỗi tấm thiệp, <em className="text-[#D9A86C]">một câu chuyện</em>.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] font-light leading-relaxed text-[#C9BCA6]">
              Thiệp cưới online mở ra như một món quà: bảng giờ bay lật chữ mang tên khách, đĩa than rút khỏi bìa,
              dải ảnh in ra từ góc chụp. Khách hồi âm và gửi lời chúc ngay trên điện thoại.
            </p>
            <a
              href="#mau"
              className="mt-8 inline-flex min-h-[52px] items-center rounded-full bg-[#D9A86C] px-8 text-[16px] font-medium text-[#1A140F] transition-transform hover:-translate-y-0.5"
            >
              Xem {ORDERED.length} mẫu thiệp
            </a>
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
                <Phone id={entry.id} name={entry.theme.name} poster={posterOf(entry.id, entry.preview)} className="mx-auto" />
              </div>
            ))}
          </div>
        </header>

        <section className="border-y border-[#F4EDE1]/10 bg-white/[0.02] px-5 py-12 sm:px-8" aria-label="Thử tên">
          <TryNames />
        </section>

        <main id="mau" className="gallery mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="text-center font-[family-name:var(--font-serif)] text-[clamp(36px,6vw,58px)] font-medium leading-tight">
            Các mẫu thiệp
          </h2>
          <fieldset className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <legend className="sr-only">Giọng lời mời</legend>
            {TONES.map((tone, i) => (
              <label
                key={tone.id}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/20 px-5 text-[14px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C] has-[:checked]:border-[#D9A86C] has-[:checked]:bg-[#D9A86C] has-[:checked]:text-[#1A140F] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#F4EDE1]"
              >
                <input type="radio" name="tone" id={`tone-${tone.id}`} defaultChecked={i === 0} className="sr-only" />
                {tone.label}
              </label>
            ))}
          </fieldset>

          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {ORDERED.map((entry, index) => {
              const { theme, preview } = entry;
              const variants = getThemeVariants(entry);
              return (
                <article key={entry.id} data-voice={theme.voice || "than-mat"} className="flex flex-col items-center">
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
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F4EDE1]/15 px-3.5 text-[13px] text-[#D8CCB6] transition-colors hover:border-[#D9A86C] hover:text-[#F4EDE1]"
                            >
                              <span
                                aria-hidden="true"
                                className="inline-block h-3.5 w-3.5 rounded-full border border-white/25"
                                style={{ background: `linear-gradient(135deg, ${variant.swatch?.[0] || "#D9A86C"} 50%, ${variant.swatch?.[1] || "#8E1B2C"} 50%)` }}
                              />
                              {variant.name || variant.id}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-6">
                      <a href={`/demo/${entry.id}/`} className="inline-flex min-h-[44px] items-center border-b border-[#D9A86C] text-[15px] tracking-wide text-[#F4EDE1]">
                        Xem thiệp mẫu →
                      </a>
                      <a href={`/demo/${entry.id}/?tier=lite`} className="inline-flex min-h-[44px] items-center text-[14px] text-[#A89B86] underline underline-offset-4">
                        Bản nhẹ cho máy yếu
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        <section className="mx-auto grid w-full max-w-6xl gap-10 border-t border-[#F4EDE1]/10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4" aria-label="Quy trình">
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

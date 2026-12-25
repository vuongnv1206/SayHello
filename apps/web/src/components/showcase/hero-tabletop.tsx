"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { formatViDate } from "@/components/ui/date-picker";
import { GUEST_PRESETS, previewUrl, useNames } from "./names-context";

export function HeroTabletop({
  demoThemeId,
  totalThemes,
}: {
  demoThemeId: string;
  totalThemes: number;
}) {
  const { names, guest, setGuest, activeGuest } = useNames();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const groom = names.chu.trim() || "Nhật Minh";
  const bride = names.dau.trim() || "Thanh Trúc";
  const weddingDate = formatViDate(names.ngay) || "24 tháng 10, 2027";
  const demoHref = previewUrl(demoThemeId, names, false, "", activeGuest);
  const inputChars = Math.min(13, Math.max(5.5, (guest || "tên khách").length + 0.8));

  return (
    <header
      id="top"
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-between overflow-hidden border-b border-line pt-20 pb-8 sm:pt-24 lg:pt-28"
    >
      {/* Nền bàn giấy ngập nắng chiều & bóng cành lá ô-liu (tự thích ứng Light/Dark) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 72% 68% at 84% 26%, color-mix(in srgb, var(--accent-primary) 9%, transparent) 0%, transparent 66%), radial-gradient(ellipse 64% 62% at 14% 78%, color-mix(in srgb, #c8b590 16%, transparent) 0%, transparent 64%), linear-gradient(125deg, color-mix(in srgb, var(--surface-subtle) 58%, var(--surface-canvas)) 0%, var(--surface-canvas) 54%, color-mix(in srgb, var(--surface-subtle) 78%, var(--surface-canvas)) 100%)",
        }}
      />

      {/* Bóng cành lá ô-liu mềm hắt trên mặt giấy bên trái dưới */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        fill="none"
        className="pointer-events-none absolute -bottom-16 -left-20 -z-10 h-[340px] w-[340px] opacity-[0.075] blur-[2px] sm:h-[460px] sm:w-[460px]"
      >
        <path
          d="M24 396C98 332 162 248 258 134M128 286C96 244 88 202 104 166C136 184 152 222 140 272M176 226C218 228 256 210 282 182C250 162 208 172 184 214M208 188C184 146 184 102 204 68C234 92 242 134 220 176M248 144C292 140 330 118 356 84C320 68 278 84 256 130"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="114" cy="218" rx="16" ry="44" transform="rotate(-18 114 218)" fill="currentColor" />
        <ellipse cx="236" cy="198" rx="15" ry="42" transform="rotate(64 236 198)" fill="currentColor" />
        <ellipse cx="212" cy="120" rx="15" ry="42" transform="rotate(-12 212 120)" fill="currentColor" />
        <ellipse cx="308" cy="108" rx="14" ry="40" transform="rotate(54 308 108)" fill="currentColor" />
      </svg>

      {/* Cành ô-liu nhỏ góc trên phải */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 220"
        fill="none"
        className="pointer-events-none absolute -right-10 -top-6 -z-10 hidden h-[220px] w-[280px] text-accent opacity-20 lg:block"
      >
        <path d="M268 18C214 48 168 86 122 142" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="218" cy="68" rx="11" ry="32" transform="rotate(42 218 68)" fill="currentColor" />
        <ellipse cx="176" cy="52" rx="10" ry="29" transform="rotate(-24 176 52)" fill="currentColor" />
        <ellipse cx="164" cy="112" rx="11" ry="30" transform="rotate(56 164 112)" fill="currentColor" />
        <ellipse cx="126" cy="96" rx="9" ry="26" transform="rotate(-18 126 96)" fill="currentColor" />
      </svg>

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-4 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
        {/* Cánh trái: Lời mời tương tác gọi đúng tên vị khách */}
        <div className="order-2 lg:order-1">
          <h1 className="font-[family-name:var(--font-serif)] text-[16px] font-medium tracking-[0.08em] text-ink-muted sm:text-[18px]">
            Thiệp cưới trực tuyến gọi tên từng khách mời
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-[family-name:var(--font-serif)] text-[clamp(36px,6.2vw,68px)] font-medium leading-[1.08] tracking-[-0.015em] text-ink">
            <span>Thân mời</span>
            <span className="inline-flex max-w-full items-baseline">
              <label htmlFor={inputId} className="sr-only">
                Nhập tên một vị khách mời để xem thiệp gọi tên
              </label>
              <input
                id={inputId}
                ref={inputRef}
                type="text"
                value={guest}
                maxLength={26}
                placeholder="tên khách"
                onChange={(e) => setGuest(e.target.value)}
                style={{ width: `${inputChars}ch` }}
                className="max-w-[calc(100vw-48px)] border-b-2 border-accent bg-transparent pb-0.5 font-[family-name:var(--font-serif)] font-semibold text-accent placeholder:text-ink-soft/60 transition-colors focus:border-ink focus:text-ink focus:outline-none"
              />
              <span aria-hidden="true" className="ml-0.5 text-ink">
                ,
              </span>
            </span>
          </div>

          <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-ink-muted sm:text-[17px]">
            Một trăm vị khách, một trăm lời mời riêng. Ai mở ra cũng thấy đúng tên mình, đúng buổi lễ được mời và hồi âm ngay trên điện thoại.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Chọn nhanh tên khách mời thử">
            <span className="mr-1 text-[13px] font-medium text-ink-soft">Đổi thử khách mời</span>
            {GUEST_PRESETS.map((preset) => {
              const selected = activeGuest === preset && guest.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setGuest(preset)}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 text-[14px] font-medium transition-colors ${
                    selected
                      ? "bg-accent text-accent-ink shadow-xs"
                      : "border border-line-strong bg-elevated/85 text-ink hover:border-accent hover:text-accent"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setGuest("");
                inputRef.current?.focus();
              }}
              className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-dashed border-line-strong bg-elevated/55 px-4 text-[14px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink"
            >
              Tự gõ tên
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/tao-thiep/"
              className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-accent px-8 text-[15px] font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover"
            >
              Tạo thiệp miễn phí
            </Link>
            <a
              href={demoHref}
              className="group inline-flex min-h-[44px] items-center text-[15px] font-medium text-ink transition-colors hover:text-accent"
            >
              <span className="border-b border-ink/45 pb-0.5 transition-colors group-hover:border-accent">
                Mở thử thiệp gửi «{activeGuest}»
              </span>
            </a>
          </div>

          <p className="mt-5 text-[13.5px] text-ink-soft">
            {totalThemes} mẫu thiệp thiết kế riêng · tạo và xem thử không giới hạn trước khi kích hoạt.
          </p>
        </div>

        {/* Cánh phải: Bàn giấy tĩnh vật với phong bì dấu sáp ô-liu và chiếc điện thoại sống */}
        <div className="order-1 flex items-center justify-center lg:order-2 lg:justify-end">
          <div className="relative flex w-full max-w-[330px] items-center justify-center py-2 sm:max-w-[440px] lg:max-w-[490px]">
            {/* Phong bì giấy cotton gắn dấu sáp xanh ô-liu đặt nghiêng sau điện thoại */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 top-1/2 hidden h-[270px] w-[212px] -translate-y-1/2 -rotate-3 overflow-hidden rounded-[6px] border border-[#343b2f]/18 bg-[#F4F0E6] shadow-[0_20px_44px_rgba(26,31,23,0.14)] sm:block lg:-left-4 lg:h-[312px] lg:w-[244px]"
            >
              <svg viewBox="0 0 244 312" fill="none" className="h-full w-full">
                <rect width="244" height="312" fill="#F4F0E6" />
                <path d="M0 0L128 156L0 312" stroke="#22271F" strokeOpacity="0.12" strokeWidth="1.2" />
                <path d="M244 0L116 156L244 312" stroke="#22271F" strokeOpacity="0.1" strokeWidth="1.2" />
                <path d="M0 0L122 148L244 0" fill="#ECE6D8" fillOpacity="0.55" />
                <path d="M0 312L122 164L244 312" fill="#E6DFCE" fillOpacity="0.45" />
              </svg>
              {/* Dấu sáp xanh ô-liu trầm ở khe phong bì */}
              <div className="absolute left-[44%] top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#3F4D3A] shadow-[0_6px_16px_rgba(26,31,23,0.28),inset_0_2px_4px_rgba(255,255,255,0.22)] ring-4 ring-[#3F4D3A]/35">
                <span className="font-[family-name:var(--font-serif)] text-[20px] font-semibold text-[#F4F2EA]">
                  囍
                </span>
              </div>
            </div>

            {/* Hai chiếc lá ô-liu ép tĩnh vật đặt cạnh phong bì */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 80"
              fill="none"
              className="pointer-events-none absolute -bottom-3 left-6 hidden h-16 w-24 text-[#5B6B51] opacity-75 sm:block"
            >
              <ellipse cx="44" cy="48" rx="28" ry="8" transform="rotate(-14 44 48)" fill="currentColor" />
              <path d="M18 54L70 42" stroke="#313D2D" strokeWidth="1" strokeOpacity="0.5" />
              <ellipse cx="86" cy="24" rx="20" ry="6" transform="rotate(28 86 24)" fill="currentColor" fillOpacity="0.7" />
            </svg>

            {/* Chiếc điện thoại đặt phẳng trên bàn giấy, màn hình đổi tên sống theo input */}
            <div className="relative z-10 w-[228px] sm:ml-24 sm:w-[258px] lg:ml-28 lg:w-[276px]">
              <div
                className="relative aspect-[400/810] w-full rounded-[38px] bg-[#1A1D18] p-[8px]"
                style={{ boxShadow: "var(--shadow-phone)" }}
              >
                {/* Tai thỏ thanh mảnh */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-[12px] z-20 h-[16px] w-[76px] -translate-x-1/2 rounded-full bg-[#1A1D18]"
                />
                {/* Màn hình tấm thiệp sống */}
                <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[31px] bg-[#FAF8F3] px-5 pb-7 pt-11 text-center text-[#22271F]">
                  {/* Khung viền giấy mảnh bên trong màn hình */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#3F4D3A]/18"
                  />

                  <div className="relative z-10 mt-2">
                    <p className="text-[13px] font-medium tracking-[0.14em] text-[#5C6256]">
                      LỄ THÀNH HÔN
                    </p>
                    <p className="mt-2 font-[family-name:var(--font-serif)] text-[24px] font-semibold leading-[1.16] text-[#22271F] sm:text-[26px]">
                      <span className="block">{groom}</span>
                      <span className="block text-[0.72em] font-normal italic text-[#5C6256]">&amp;</span>
                      <span className="block">{bride}</span>
                    </p>
                    <p className="mt-1.5 text-[13px] text-[#5C6256]">{weddingDate}</p>
                  </div>

                  <div className="relative z-10 flex w-full flex-col items-center py-2">
                    <span aria-hidden="true" className="mb-4 h-px w-10 bg-[#3F4D3A]/35" />
                    <p className="text-[13px] tracking-[0.1em] text-[#5C6256]">Thân mời</p>
                    <p
                      aria-live="polite"
                      className="mt-1.5 max-w-full break-words font-[family-name:var(--font-serif)] text-[30px] font-semibold leading-[1.12] text-[#3F4D3A] sm:text-[34px]"
                    >
                      {activeGuest}
                    </p>
                    <p className="mt-3 max-w-[20ch] text-[13px] leading-[1.55] text-[#4E5449]">
                      Trân trọng kính mời tới chung vui cùng gia đình chúng mình
                    </p>
                  </div>

                  <div className="relative z-10 w-full">
                    <a
                      href={demoHref}
                      className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full bg-[#3F4D3A] px-4 text-[13.5px] font-medium text-[#F5F4EF] transition-colors hover:bg-[#313D2D]"
                    >
                      Mở thiệp &amp; Hồi âm
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chỉ báo cuộn mảnh ở đáy màn hình Hero */}
      <div className="mt-2 hidden justify-center lg:flex">
        <a
          href="#wall"
          className="group inline-flex flex-col items-center gap-1.5 text-[13px] tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
        >
          <span>CUỘN XEM</span>
          <span
            aria-hidden="true"
            className="h-6 w-px bg-line-strong transition-transform duration-300 group-hover:translate-y-0.5"
          />
        </a>
      </div>
    </header>
  );
}

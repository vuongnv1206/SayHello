"use client";

import Link from "next/link";
import { previewUrl, useNames } from "./names-context";

export function PersonalClosing({ demoThemeId }: { demoThemeId: string }) {
  const { names, activeGuest } = useNames();
  const demoHref = previewUrl(demoThemeId, names, false, "", activeGuest);

  return (
    <section
      aria-labelledby="h-loi-ket"
      className="w-full bg-[#3F4D3A] px-5 py-16 text-center text-[#F5F4EF] sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-2xl">
        <p className="font-[family-name:var(--font-serif)] text-[22px] italic text-[#DCE5D5] sm:text-[26px]">
          Thân mời {activeGuest},
        </p>
        <h2
          id="h-loi-ket"
          className="mt-3 font-[family-name:var(--font-serif)] text-[clamp(32px,5.2vw,50px)] font-medium leading-[1.15] text-[#F5F4EF]"
        >
          Chúng mình cũng muốn gửi lời mời trân trọng như thế tới từng vị khách của hai bạn.
        </h2>
        <p className="mx-auto mt-4 max-w-[48ch] text-[16px] leading-relaxed text-[#E3E7DD]">
          Hoàn thiện thiệp trong khoảng 15 phút, xem thử miễn phí ngay trên điện thoại và thoải mái chỉnh sửa cho đến sát ngày đại hỷ.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/tao-thiep/"
            className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#F5F4EF] px-8 text-[15px] font-semibold text-[#22271F] shadow-sm transition-colors hover:bg-white"
          >
            Tạo thiệp miễn phí
          </Link>
          <a
            href={demoHref}
            className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-[#F5F4EF]/55 px-7 text-[15px] font-medium text-[#F5F4EF] transition-colors hover:border-[#F5F4EF] hover:bg-[#F5F4EF]/12"
          >
            Mở thử thiệp gửi «{activeGuest}»
          </a>
        </div>
      </div>
    </section>
  );
}

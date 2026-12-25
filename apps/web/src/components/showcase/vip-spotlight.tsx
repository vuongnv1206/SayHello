"use client";

import type { GalleryItem } from "./gallery-types";
import { demoHrefFor, useNames } from "./names-context";

export function VipSpotlight({ items }: { items: GalleryItem[] }) {
  const { activeGuest } = useNames();

  if (!items.length) return null;

  return (
    <section
      aria-labelledby="h-doc-ban"
      className="w-full border-y border-white/10 bg-[#1C201A] py-16 text-[#F1EFE8] sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,4.5fr)_minmax(0,7.5fr)] lg:gap-12">
        <div>
          <p className="text-[13.5px] font-medium tracking-[0.12em] text-[#B8CAAE]">
            Tuyển tập kiến trúc riêng
          </p>
          <h2
            id="h-doc-ban"
            className="mt-2 font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,48px)] font-medium leading-[1.12] text-[#F5F4EF]"
          >
            Mỗi đám cưới một cấu trúc, không chỉ đổi màu nền
          </h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-[#C6C9BE]">
            Từ ấn phẩm tạp chí lật trang, đường kim mũi chỉ thêu tên đến cánh cửa nghi lễ truyền thống — mỗi mẫu là một nhịp mở thiệp và bố cục kể chuyện độc lập.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#mau"
              className="inline-flex min-h-[46px] items-center rounded-full border border-[#B8CAAE]/50 px-6 text-[14px] font-medium text-[#F5F4EF] transition-colors hover:border-[#B8CAAE] hover:bg-[#B8CAAE] hover:text-[#141912]"
            >
              Xem toàn bộ bộ sưu tập
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {items.slice(0, 3).map((item, idx) => (
            <a
              key={item.id}
              href={demoHrefFor(item.id, activeGuest)}
              className="group flex flex-col overflow-hidden rounded-[14px] border border-white/12 bg-[#252A22] transition-colors hover:border-[#B8CAAE]/60"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#141713]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.poster}
                  alt={`Mẫu thiệp tiêu biểu ${item.name}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="font-[family-name:var(--font-serif)] text-[14px] italic text-[#B8CAAE]">
                    No. 0{idx + 1}
                  </p>
                  <h3 className="mt-0.5 font-[family-name:var(--font-serif)] text-[24px] font-medium leading-tight text-[#F5F4EF]">
                    {item.name}
                  </h3>
                </div>
                <p className="mt-2 text-[13.5px] text-[#C1C4B8]">
                  {item.verbLabel || "Mở thử với tên khách"}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

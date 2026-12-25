"use client";

import { useMemo, useState } from "react";
import { COLLECTION_LABELS, type GalleryItem } from "./gallery-types";
import { demoHrefFor, useNames } from "./names-context";

function WallRow({
  items,
  activeGuest,
  reverse = false,
}: {
  items: GalleryItem[];
  activeGuest: string;
  reverse?: boolean;
}) {
  const trackClass = reverse ? "sh-wall-track-reverse" : "sh-wall-track";

  return (
    <div className="overflow-hidden py-2">
      <div className={trackClass}>
        {[0, 1].map((dup) => (
          <ul
            key={dup}
            aria-hidden={dup === 1 || undefined}
            className="flex shrink-0 items-start gap-5 pr-5 sm:gap-7 sm:pr-7"
          >
            {items.map((item) => (
              <li key={`${dup}-${item.id}`} className="w-[162px] shrink-0 sm:w-[196px]">
                <a
                  href={demoHrefFor(item.id, activeGuest)}
                  tabIndex={dup === 1 ? -1 : undefined}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <div className="overflow-hidden rounded-[26px] bg-[#181B16] p-[6px] shadow-[0_14px_32px_rgba(26,31,23,0.14)] transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-1">
                    <div className="aspect-[400/822] w-full overflow-hidden rounded-[21px] bg-[#222620]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.poster}
                        alt={dup === 1 ? "" : `Mẫu thiệp ${item.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                  <div className="mt-3 px-1">
                    <p className="truncate font-[family-name:var(--font-serif)] text-[19px] font-medium leading-tight text-ink transition-colors group-hover:text-accent">
                      {item.name}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-ink-muted">
                      {item.verbLabel || COLLECTION_LABELS[item.collection]}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function FlowingWall({ themes }: { themes: GalleryItem[] }) {
  const { activeGuest } = useNames();
  const [paused, setPaused] = useState(false);

  const [rowTop, rowBottom] = useMemo(() => {
    const picked: GalleryItem[] = [];
    // Trải đều qua toàn bộ kho mẫu để 2 hàng trôi đa dạng màu sắc và cấu trúc
    const step = Math.max(1, Math.floor(themes.length / 20));
    for (let i = 0; i < themes.length && picked.length < 20; i += step) {
      picked.push(themes[i]);
    }
    const sample = picked.length >= 8 ? picked : themes.slice(0, 20);
    const a: GalleryItem[] = [];
    const b: GalleryItem[] = [];
    sample.forEach((item, idx) => {
      if (idx % 2 === 0) a.push(item);
      else b.push(item);
    });
    return [a.length ? a : sample, b.length ? b : sample];
  }, [themes]);

  if (!themes.length) return null;

  return (
    <section
      id="wall"
      aria-labelledby="h-wall"
      className="scroll-mt-20 w-full overflow-hidden border-b border-line py-16 sm:py-20"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-5 sm:flex-row sm:items-end sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[13.5px] font-medium tracking-[0.08em] text-accent">
            {themes.length} thiết kế · mỗi mẫu một nhịp mở riêng
          </p>
          <h2
            id="h-wall"
            className="mt-2 font-[family-name:var(--font-serif)] text-[clamp(30px,5vw,48px)] font-medium leading-[1.12] text-ink"
          >
            {themes.length} tấm thiệp, luôn có một tấm mang dáng dấp của hai bạn
          </h2>
          <p className="mt-3 max-w-[54ch] text-[16px] leading-relaxed text-ink-muted">
            Chạm vào bất kỳ mẫu nào để mở thử ngay bằng tên{" "}
            <strong className="font-semibold text-accent">«{activeGuest}»</strong>, hoặc cuộn xuống phòng thử để ghép tên hai bạn và so sánh.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-elevated px-4 text-[13.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          <span aria-hidden="true">{paused ? "▶" : "❚❚"}</span>
          <span>{paused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động"}</span>
        </button>
      </div>

      <div
        className="sh-wall-rows mt-9 space-y-5 sm:mt-11 sm:space-y-6"
        data-paused={paused ? "true" : undefined}
      >
        <WallRow items={rowTop} activeGuest={activeGuest} />
        <WallRow items={rowBottom} activeGuest={activeGuest} reverse />
      </div>
    </section>
  );
}

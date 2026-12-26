"use client";

import { useEffect, useRef, useState } from "react";
import { previewUrl, useNames } from "./names-context";

const SCREEN_WIDTH = 400;
const SCREEN_HEIGHT = 822;

export function Phone({
  id,
  name,
  poster,
  className = "",
  compact = false,
  announce = false,
  onTry,
  variant = "",
}: {
  id: string;
  name: string;
  poster: string;
  className?: string;
  compact?: boolean;
  announce?: boolean;
  onTry?: () => void;
  variant?: string;
}) {
  const { names, activeGuest } = useNames();
  const [live, setLive] = useState("");
  const [scale, setScale] = useState(0.7);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setScale(el.clientWidth / SCREEN_WIDTH));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const targetUrl = previewUrl(id, names, announce, variant, activeGuest);
  const needsRefresh = Boolean(live && live !== targetUrl);

  return (
    <div className={`relative w-full max-w-[300px] ${className}`}>
      <div
        className="relative aspect-[400/822] w-full rounded-[38px] bg-[#181B16] p-[8px] transition-shadow duration-300"
        style={{ boxShadow: "var(--shadow-phone)" }}
      >
        <div ref={screen} className="relative h-full w-full overflow-hidden rounded-[31px] bg-[#222620]">
          {live ? (
            <iframe
              src={live}
              title={`Xem thử mẫu ${name}`}
              allow="autoplay"
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT, transform: `scale(${scale})` }}
            />
          ) : (
            <button
              type="button"
              onClick={onTry || (() => setLive(targetUrl))}
              className="group absolute inset-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.02]" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="sr-only">Chạm để xem thử mẫu {name}</span>
            </button>
          )}
        </div>
      </div>

      {live ? (
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[13px]">
          <button
            type="button"
            onClick={() => setLive("")}
            className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-line-strong bg-elevated px-4 font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Đóng
          </button>
          {needsRefresh && (
            <button
              type="button"
              onClick={() => setLive(targetUrl)}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full bg-accent px-4 font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Cập nhật tên
            </button>
          )}
        </div>
      ) : (
        !compact && (
          <p className="mt-2.5 text-center text-[13px] text-ink-soft">
            {onTry ? "Chạm để thử với ảnh của tôi" : `Chạm màn hình để mở thử gửi «${activeGuest}»`}
          </p>
        )
      )}
    </div>
  );
}

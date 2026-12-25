"use client";

import { useRef, useState } from "react";
import { RangeSlider } from "@/components/ui/form-controls";
import { formatViDate } from "@/components/ui/date-picker";
import { useNames } from "./names-context";

export function PictureVsPage() {
  const { activeGuest, names } = useNames();
  const [split, setSplit] = useState(68);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const groom = names.chu.trim() || "Nhật Minh";
  const bride = names.dau.trim() || "Thanh Trúc";
  const weddingDate = formatViDate(names.ngay) || "24 tháng 10, 2027";

  function updateFromClientX(clientX: number) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / (rect.width || 1)) * 100;
    setSplit(Math.round(Math.max(15, Math.min(85, pct))));
  }

  return (
    <section
      aria-labelledby="h-anh-vs-trang"
      className="mx-auto w-full max-w-6xl border-t border-line px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <div>
          <p className="text-[13.5px] font-medium tracking-[0.08em] text-accent">
            Ảnh tĩnh &amp; Trang thiệp sống
          </p>
          <h2
            id="h-anh-vs-trang"
            className="mt-2 font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,48px)] font-medium leading-[1.12] text-ink"
          >
            Khác gì so với nhờ làm một tấm ảnh thiệp?
          </h2>

          <dl className="mt-7 space-y-5 border-t border-line pt-6">
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[120px_1fr] sm:gap-4">
              <dt className="font-[family-name:var(--font-serif)] text-[20px] font-semibold text-ink-soft">
                Một tấm ảnh
              </dt>
              <dd className="text-[16px] leading-relaxed text-ink-muted">
                Một trăm người nhận cùng một tệp hình giống hệt nhau; ai đi hay vắng vẫn phải nhắn hỏi rồi ghi tay từng người.
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1.5 border-t border-line pt-5 sm:grid-cols-[120px_1fr] sm:gap-4">
              <dt className="font-[family-name:var(--font-serif)] text-[20px] font-semibold text-accent">
                Một trang thiệp
              </dt>
              <dd className="text-[16px] leading-relaxed text-ink">
                Mở ra gọi đúng tên <strong className="font-semibold text-accent">«{activeGuest}»</strong>, xác nhận tham dự ngay trên thiệp, tự cộng số khách và dẫn thẳng tới Google Maps.
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-[14px] text-ink-soft">
            Kéo tay nắm ở giữa khung hình hoặc thanh trượt bên dưới để đối chiếu trực tiếp.
          </p>
        </div>

        <div className="space-y-4">
          <div
            ref={stageRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              draggingRef.current = true;
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            className="relative h-[360px] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[18px] border border-line-strong bg-elevated shadow-[var(--shadow-card)] sm:h-[400px]"
          >
            {/* Lớp nền phải: Một tấm ảnh tĩnh */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center bg-[#E4E1D9] px-6 text-center text-[#55544F]"
            >
              <span className="absolute right-4 top-4 rounded-full border border-[#55544F]/25 bg-[#F2F0EA]/90 px-3.5 py-1 text-[13px] font-medium text-[#464540]">
                Một tấm ảnh
              </span>
              <div className="w-full max-w-[260px] translate-x-10 rounded-[8px] border border-[#55544F]/20 bg-[#EFECE5] px-6 py-8 sm:translate-x-14">
                <p className="text-[13px] tracking-[0.16em] text-[#66655F]">TRÂN TRỌNG KÍNH MỜI</p>
                <p className="mt-3 font-[family-name:var(--font-serif)] text-[28px] font-medium text-[#3F3E3A]">
                  {groom} &amp; {bride}
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#5E5D57]">
                  Kính mời Quý khách tới dự bữa cơm thân mật ngày {weddingDate}.
                </p>
                <p className="mt-4 text-[13px] text-[#6E6D67]">
                  (Ảnh tĩnh — không có nút hồi âm hay bản đồ)
                </p>
              </div>
            </div>

            {/* Lớp trên bên trái: Một trang thiệp sống */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF8F2] px-6 text-center text-[#22271F]"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              <span className="absolute left-4 top-4 rounded-full bg-[#3F4D3A] px-3.5 py-1 text-[13px] font-medium text-[#F5F4EF]">
                Một trang thiệp
              </span>
              <div className="w-full max-w-[290px] -translate-x-6 rounded-[16px] border border-[#3F4D3A]/20 bg-white px-6 py-7 shadow-[0_12px_30px_rgba(34,39,31,0.08)] sm:-translate-x-10">
                <p className="text-[13px] tracking-[0.1em] text-[#5C6256]">Thân mời</p>
                <p className="mt-1 font-[family-name:var(--font-serif)] text-[32px] font-semibold leading-tight text-[#3F4D3A]">
                  {activeGuest}
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-[#4E5449]">
                  Tới chung vui lễ cưới {groom} &amp; {bride} · {weddingDate}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-[13px] font-medium">
                  <span className="flex min-h-[38px] items-center justify-center rounded-full bg-[#3F4D3A] text-[#F5F4EF]">
                    Sẽ tham dự
                  </span>
                  <span className="flex min-h-[38px] items-center justify-center rounded-full border border-[#3F4D3A]/35 text-[#3F4D3A]">
                    Báo bận
                  </span>
                </div>
                <p className="mt-3.5 text-[13px] font-medium text-[#3F4D3A]">
                  + Lưu lịch · Chỉ đường Google Maps
                </p>
              </div>
            </div>

            {/* Vạch chia & tay nắm kéo trực tiếp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-[#3F4D3A]"
              style={{ left: `${split}%` }}
            >
              <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FAF8F2] bg-[#3F4D3A] text-[15px] font-semibold text-[#F5F4EF] shadow-lg">
                ↔
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 px-1">
            <span className="shrink-0 text-[13px] font-medium text-accent">Trang thiệp</span>
            <RangeSlider
              min={15}
              max={85}
              step={1}
              value={split}
              onChange={setSplit}
              ariaLabel="Kéo để đối chiếu một tấm ảnh tĩnh và một trang thiệp sống"
            />
            <span className="shrink-0 text-[13px] font-medium text-ink-soft">Tấm ảnh</span>
          </div>
        </div>
      </div>
    </section>
  );
}

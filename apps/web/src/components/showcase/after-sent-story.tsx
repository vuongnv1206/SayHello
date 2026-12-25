"use client";

import { useState } from "react";
import Link from "next/link";
import { formatViDate } from "@/components/ui/date-picker";
import { useNames } from "./names-context";

type BeatId = "01" | "02" | "03" | "04";

type Beat = {
  no: BeatId;
  short: string;
  title: string;
  body: string;
  note: string;
};

const BEATS: Beat[] = [
  {
    no: "01",
    short: "Gửi qua Zalo",
    title: "Dán vào Zalo, tự bung thành thẻ ảnh cưới trang trọng",
    body: "Không phải một dòng đường dẫn khô khan. Mỗi thiệp tự sinh ảnh xem trước 1200×630 mang tên hai bạn; tin nhắn có trôi xa, bấm lại vẫn mở trọn tấm thiệp.",
    note: "Có sẵn ở mọi phân khúc",
  },
  {
    no: "02",
    short: "Mở đúng tên",
    title: "Ai mở ra cũng thấy câu chào viết riêng cho mình",
    body: "Tạo link hoặc mã QR riêng cho từng khách, tách rõ nhóm Nhà trai và Nhà gái để tự hiện đúng buổi lễ được mời. Chữ rõ ràng từ 16px, ông bà đọc dễ dàng.",
    note: "Đường dẫn cá nhân & phân nhóm buổi lễ",
  },
  {
    no: "03",
    short: "Hồi âm 30 giây",
    title: "Xác nhận tham dự, chỉ đường và mừng cưới ngay trên thiệp",
    body: "Khách không cần tải ứng dụng hay đăng nhập. Chạm chọn có mặt, số người đi cùng, mở Google Maps, lưu lịch hoặc quét VietQR mừng cưới chỉ trong vài chạm.",
    note: "Hồi âm trực tiếp · Bản đồ · VietQR",
  },
  {
    no: "04",
    short: "Trước ngày tiệc",
    title: "Chốt số bàn với nhà hàng chỉ bằng một ánh nhìn",
    body: "Trang quản lý tự cộng tổng khách dự kiến, lọc riêng người chưa hồi âm để chép lời nhắc lịch sự, duyệt sổ lời chúc, xuất file CSV và in tờ mã QR cho từng khách.",
    note: "Trang /quan-ly/ đồng bộ thời gian thực",
  },
];

function BeatVisual({
  no,
  activeGuest,
  groom,
  bride,
  weddingDate,
}: {
  no: BeatId;
  activeGuest: string;
  groom: string;
  bride: string;
  weddingDate: string;
}) {
  if (no === "01") {
    return (
      <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[24px] border border-line-strong bg-elevated shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between border-b border-line bg-subtle/75 px-4 py-3 text-[13.5px] font-medium text-ink">
          <span>‹ Gia đình &amp; Bạn thân (64)</span>
          <span className="text-[13px] text-ink-muted">Zalo</span>
        </div>
        <div className="space-y-3 p-4 text-[14px]">
          <p className="text-center text-[13px] text-ink-soft">Hôm nay</p>
          <div className="max-w-[85%] rounded-[14px] rounded-tl-[4px] border border-line bg-subtle/70 px-3.5 py-2.5 text-ink">
            Cả nhà ơi, hai đứa gửi thiệp cưới ngày {weddingDate} ạ!
          </div>
          <div className="overflow-hidden rounded-[14px] border border-line-strong bg-canvas">
            <div className="bg-[#3F4D3A] px-4 py-5 text-center text-[#F5F4EF]">
              <p className="text-[13px] tracking-[0.14em] opacity-85">THIỆP MỜI CƯỚI</p>
              <p className="mt-1.5 font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight">
                {groom} &amp; {bride}
              </p>
              <p className="mt-1 text-[13px] opacity-90">{weddingDate} · Trân trọng kính mời</p>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 text-[13px]">
              <span className="font-medium text-ink">sayhello.vn/t/minh-truc</span>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent">
                Mở thiệp
              </span>
            </div>
          </div>
          <div className="ml-auto max-w-[85%] rounded-[14px] rounded-tr-[4px] bg-accent px-3.5 py-2.5 text-accent-ink">
            <p className="text-[13px] opacity-85">{activeGuest}</p>
            <p className="mt-0.5">Chúc mừng hai cháu! Nhất định có mặt chung vui nhé.</p>
          </div>
        </div>
      </div>
    );
  }

  if (no === "02") {
    return (
      <div className="mx-auto w-full max-w-[360px] space-y-3 rounded-[24px] border border-line-strong bg-elevated p-5 shadow-[var(--shadow-card)]">
        <div className="rounded-[16px] border border-line bg-canvas p-5 text-center">
          <p className="text-[13px] tracking-[0.12em] text-ink-soft">LỜI MỜI RIÊNG</p>
          <p className="mt-2 font-[family-name:var(--font-serif)] text-[32px] font-semibold leading-tight text-accent">
            Thân mời {activeGuest}
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
            Trân trọng kính mời tới dự lễ thành hôn của {groom} &amp; {bride}.
          </p>
        </div>
        <div className="space-y-2 rounded-[14px] border border-line bg-subtle/50 p-4 text-[13.5px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-ink">Nhóm khách Nhà gái</span>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[13px] font-medium text-accent">
              ?n=nha-gai
            </span>
          </div>
          <p className="text-ink-muted">
            Tự hiển thị đúng <strong>Lễ Vu Quy · 09:00</strong> và <strong>Tiệc Cưới · 17:30</strong>, không làm rối lịch của khách.
          </p>
        </div>
      </div>
    );
  }

  if (no === "03") {
    return (
      <div className="mx-auto w-full max-w-[360px] space-y-4 rounded-[24px] border border-line-strong bg-elevated p-5 shadow-[var(--shadow-card)]">
        <div>
          <p className="text-[13px] font-medium text-accent">Xác nhận tham dự</p>
          <p className="mt-1 font-[family-name:var(--font-serif)] text-[24px] font-medium text-ink">
            {activeGuest}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[13.5px]">
          <span className="flex min-h-[40px] items-center justify-center rounded-full bg-accent font-semibold text-accent-ink">
            Sẽ tham dự (2 người)
          </span>
          <span className="flex min-h-[40px] items-center justify-center rounded-full border border-line-strong text-ink-muted">
            Báo bận
          </span>
        </div>
        <div className="rounded-[12px] border border-line bg-subtle/50 p-3.5 text-[13.5px] text-ink-muted">
          “Chúc {groom} &amp; {bride} trăm năm hạnh phúc!”
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[13px] font-medium text-ink">
          <span className="rounded-full border border-line bg-canvas px-3 py-1.5">Google Maps</span>
          <span className="rounded-full border border-line bg-canvas px-3 py-1.5">Thêm vào lịch</span>
          <span className="rounded-full border border-line bg-canvas px-3 py-1.5">Mừng cưới VietQR</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[360px] space-y-4 rounded-[24px] border border-line-strong bg-elevated p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div>
          <p className="text-[13px] text-ink-soft">Quản lý khách mời</p>
          <p className="font-[family-name:var(--font-serif)] text-[22px] font-medium text-ink">
            {groom} &amp; {bride}
          </p>
        </div>
        <span className="rounded-full bg-accent-soft px-3 py-1 text-[13px] font-semibold text-accent">
          148 khách dự kiến
        </span>
      </div>

      <div className="space-y-2 text-[13.5px]">
        {[
          [activeGuest, "Sẽ đến · 2 người", true],
          ["Anh Tuấn phòng dự án", "Sẽ đến · 1 người", true],
          ["Bác Tư (Nhà gái)", "Chưa hồi âm", false],
        ].map(([who, status, ok]) => (
          <div
            key={String(who)}
            className="flex items-center justify-between gap-2 rounded-[10px] border border-line bg-canvas px-3 py-2"
          >
            <span className="truncate font-medium text-ink">{who}</span>
            <span className={`shrink-0 text-[13px] ${ok ? "font-medium text-accent" : "text-ink-soft"}`}>
              {status}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 pt-1 text-[13px] font-medium">
        <span className="rounded-full border border-line-strong bg-subtle px-3.5 py-1.5 text-ink">
          Chép lời nhắc
        </span>
        <span className="rounded-full border border-line-strong bg-subtle px-3.5 py-1.5 text-ink">
          Tải CSV báo bàn
        </span>
        <span className="rounded-full border border-line-strong bg-subtle px-3.5 py-1.5 text-ink">
          In tờ mã QR
        </span>
      </div>
    </div>
  );
}

export function AfterSentStory() {
  const { activeGuest, names } = useNames();
  const [active, setActive] = useState<BeatId>("01");

  const groom = names.chu.trim() || "Nhật Minh";
  const bride = names.dau.trim() || "Thanh Trúc";
  const weddingDate = formatViDate(names.ngay) || "24/10/2027";
  const currentBeat = BEATS.find((b) => b.no === active) || BEATS[0];

  return (
    <section
      id="hanh-trinh"
      aria-labelledby="h-hanh-trinh"
      className="scroll-mt-20 border-t border-line bg-elevated/55 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[13.5px] font-medium tracking-[0.08em] text-accent">
            Sau khi gửi thiệp
          </p>
          <h2
            id="h-hanh-trinh"
            className="mt-2 font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,50px)] font-medium leading-[1.1] text-ink"
          >
            Khác biệt không nằm ở một tấm hình, mà ở sau khi gửi đi
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">
            Theo chân <strong className="font-semibold text-accent">«{activeGuest}»</strong>, xem một tấm thiệp SayHello đi từ khung chat Zalo đến ngày chốt bàn tiệc.
          </p>
        </div>

        {/* Desktop: thanh 4 chặng tương tác + sân khấu 2 cột với chữ số serif chìm */}
        <div className="mt-10 hidden lg:block">
          <div
            role="tablist"
            aria-label="Hành trình sau khi gửi thiệp"
            className="flex flex-wrap items-center gap-2 border-b border-line pb-5"
          >
            {BEATS.map((beat) => {
              const selected = beat.no === active;
              return (
                <button
                  key={beat.no}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(beat.no)}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full px-5 text-[14px] font-medium transition-colors ${
                    selected
                      ? "bg-accent text-accent-ink shadow-xs"
                      : "border border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                  }`}
                >
                  <span className="font-[family-name:var(--font-serif)] text-[16px] italic">
                    {beat.no}
                  </span>
                  <span>{beat.short}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-12 grid grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center gap-12">
            <div className="relative pt-8">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-2 -top-10 select-none font-[family-name:var(--font-serif)] text-[150px] italic leading-none text-accent opacity-[0.09]"
              >
                {currentBeat.no}
              </span>
              <p className="text-[13.5px] font-semibold tracking-[0.14em] text-accent">
                {currentBeat.no} · {currentBeat.short}
              </p>
              <h3 className="mt-3 font-[family-name:var(--font-serif)] text-[36px] font-medium leading-[1.18] text-ink">
                {currentBeat.title}
              </h3>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.75] text-ink-muted">
                {currentBeat.body}
              </p>
              <p className="mt-5 inline-flex rounded-full border border-line bg-canvas px-4 py-1.5 text-[13.5px] font-medium text-ink">
                {currentBeat.note}
              </p>
            </div>

            <div className="flex justify-center">
              <BeatVisual
                no={currentBeat.no}
                activeGuest={activeGuest}
                groom={groom}
                bride={bride}
                weddingDate={weddingDate}
              />
            </div>
          </div>
        </div>

        {/* Mobile / Tablet: 4 chặng xếp dọc mạch lạc để đọc tự nhiên */}
        <ol className="mt-10 space-y-10 lg:hidden">
          {BEATS.map((beat) => (
            <li key={beat.no} className="space-y-5 border-t border-line pt-7">
              <div>
                <p className="flex items-baseline gap-2.5 text-[13.5px] font-semibold text-accent">
                  <span className="font-[family-name:var(--font-serif)] text-[28px] italic leading-none">
                    {beat.no}
                  </span>
                  <span>{beat.short}</span>
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">
                  {beat.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-relaxed text-ink-muted">{beat.body}</p>
                <p className="mt-3 inline-flex rounded-full border border-line bg-canvas px-3.5 py-1 text-[13px] font-medium text-ink">
                  {beat.note}
                </p>
              </div>
              <BeatVisual
                no={beat.no}
                activeGuest={activeGuest}
                groom={groom}
                bride={bride}
                weddingDate={weddingDate}
              />
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[14.5px] text-ink-muted">
          <p className="max-w-[54ch]">
            Bạn có thể tạo thiệp, điền thông tin và thử đủ luồng xem trước miễn phí trước khi kích hoạt.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#bang-gia"
              className="border-b border-ink/40 pb-0.5 font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Xem ba phân khúc
            </a>
            <Link
              href="/tao-thiep/"
              className="inline-flex min-h-[44px] items-center rounded-full bg-accent px-6 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Bắt đầu tạo thiệp
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

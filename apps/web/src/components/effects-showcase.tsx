"use client";

import { useRef, useState } from "react";

export function EffectsShowcase({
  prices,
}: {
  prices: { standard: string; premium: string; signature: string };
}) {
  const [depth, setDepth] = useState({ x: 0, y: 0 });
  const [foil, setFoil] = useState({ x: 45, y: 35 });
  const [strokes, setStrokes] = useState<string[]>([
    "M28 62 C55 24, 92 24, 96 58 C100 84, 132 78, 158 46 C174 28, 212 42, 238 56",
  ]);
  const activeStroke = useRef<[number, number][]>([]);
  const [draftPath, setDraftPath] = useState("");
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function onDepthMove(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 2;
    setDepth({ x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) });
  }

  function onFoilMove(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setFoil({
      x: Math.max(8, Math.min(92, ((e.clientX - r.left) / (r.width || 1)) * 100)),
      y: Math.max(8, Math.min(92, ((e.clientY - r.top) / (r.height || 1)) * 100)),
    });
  }

  function svgPoint(e: React.PointerEvent<SVGSVGElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(4, Math.min(276, Math.round(((e.clientX - r.left) / (r.width || 1)) * 280))),
      Math.max(4, Math.min(96, Math.round(((e.clientY - r.top) / (r.height || 1)) * 100))),
    ];
  }

  function toggleDemoAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    audio.currentTime = 15;
    audio.volume = 0.55;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }

  const TIER_CARDS = [
    {
      name: "Tiêu chuẩn",
      price: prices.standard,
      badge: "Thanh lịch & Nhanh gọn",
      items: [
        "Mở thiệp mượt ≤ 450ms, bản nhẹ cho Zalo",
        "Hoa rơi & hạt ánh sáng né chạm tay",
        "RSVP theo buổi, QR mừng cưới, lịch Google/ICS",
      ],
    },
    {
      name: "Cao cấp",
      price: prices.premium,
      badge: "Phổ biến nhất",
      highlight: true,
      items: [
        "Đầy đủ tính năng gói Tiêu chuẩn",
        "AI tách nền 1 chạm + Ảnh chiều sâu 2.5D",
        "Ánh kim / Ép nhũ phản quang theo góc nghiêng",
        "Chọn đoạn điệp khúc & nhạc fade-in khi mở bìa",
      ],
    },
    {
      name: "Signature",
      price: prices.signature,
      badge: "Đỉnh cao nghệ thuật",
      items: [
        "Đủ bộ hiệu ứng Cao cấp + WebGL / 3D riêng",
        "Khách ký tên tay SVG & đóng dấu lưu niệm",
        "In chữ ký & dấu triện vào Sổ Lưu Bút PDF",
      ],
    },
  ];

  return (
    <section
      id="hieu-ung"
      aria-labelledby="h-hieu-ung"
      className="mx-auto w-full max-w-6xl border-t border-[#F4EDE1]/10 px-5 py-16 sm:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[13px] uppercase tracking-[0.34em] text-[#D9A86C]">Trải nghiệm thủ công số</p>
        <h2 id="h-hieu-ung" className="mt-3 font-[family-name:var(--font-serif)] text-[clamp(34px,5.5vw,52px)] font-medium leading-tight">
          Vì sao SayHello khác biệt
        </h2>
        <p className="mt-3 text-[15px] font-light leading-relaxed text-[#C9BCA6]">
          Không chỉ là ảnh ghép trên web — chạm thử 4 lớp hiệu ứng trực tiếp dưới đây.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div
          onPointerMove={onDepthMove}
          onPointerLeave={() => setDepth({ x: 0, y: 0 })}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F4EDE1]/12 bg-[#1A1512] p-5"
        >
          <div>
            <span className="text-[12px] uppercase tracking-[0.22em] text-[#D9A86C]">01 · AI 2.5D</span>
            <h3 className="mt-1.5 font-[family-name:var(--font-serif)] text-[24px] leading-snug">Tách nền 1 chạm</h3>
            <p className="mt-1.5 text-[14px] font-light text-[#C9BCA6]">Rê chuột để thấy lớp chữ &amp; khung tách khỏi chủ thể.</p>
          </div>
          <div className="relative mt-5 h-36 overflow-hidden rounded-2xl border border-[#F4EDE1]/12 bg-gradient-to-br from-[#2B2019] to-[#120E0C]">
            <div
              className="absolute inset-0 flex items-center justify-center font-[family-name:var(--font-serif)] text-[34px] italic text-[#D9A86C]/35 transition-transform duration-150"
              style={{ transform: `translate3d(${(-depth.x * 6).toFixed(1)}px, ${(-depth.y * 6).toFixed(1)}px, 0)` }}
            >
              Minh &amp; Trúc
            </div>
            <div
              className="absolute inset-x-6 bottom-0 top-5 rounded-t-full border border-[#D9A86C]/50 bg-gradient-to-t from-[#D9A86C]/25 to-[#F4EDE1]/12 shadow-lg transition-transform duration-150"
              style={{ transform: `translate3d(${(depth.x * 11).toFixed(1)}px, ${(depth.y * 11).toFixed(1)}px, 0)` }}
            />
          </div>
        </div>

        <div
          onPointerMove={onFoilMove}
          className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F4EDE1]/12 bg-[#1A1512] p-5"
        >
          <div>
            <span className="text-[12px] uppercase tracking-[0.22em] text-[#D9A86C]">02 · Ánh kim</span>
            <h3 className="mt-1.5 font-[family-name:var(--font-serif)] text-[24px] leading-snug">Ép nhũ phản quang</h3>
            <p className="mt-1.5 text-[14px] font-light text-[#C9BCA6]">Ánh vàng dịch chuyển theo góc nghiêng điện thoại.</p>
          </div>
          <div
            className="mt-5 flex h-36 items-center justify-center rounded-2xl border border-[#D9A86C]/35 text-center"
            style={{
              background: `radial-gradient(circle 140px at ${foil.x}% ${foil.y}%, rgba(255,232,175,0.34), rgba(217,168,108,0.08) 55%, #16110E 85%)`,
            }}
          >
            <span className="font-[family-name:var(--font-serif)] text-[28px] tracking-[0.18em] text-[#F4EDE1]">
              SONG HỶ
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#F4EDE1]/12 bg-[#1A1512] p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[12px] uppercase tracking-[0.22em] text-[#D9A86C]">03 · Signature</span>
              <h3 className="mt-1.5 font-[family-name:var(--font-serif)] text-[24px] leading-snug">Ký tên lưu niệm</h3>
            </div>
            <button
              type="button"
              onClick={() => { setStrokes([]); setDraftPath(""); }}
              className="min-h-[32px] cursor-pointer rounded-full border border-[#F4EDE1]/20 px-3 text-[12px] text-[#C9BCA6] hover:border-[#D9A86C] hover:text-[#F4EDE1]"
            >
              Xoá nét
            </button>
          </div>
          <svg
            viewBox="0 0 280 100"
            aria-label="Vẽ chữ ký thử"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              activeStroke.current = [svgPoint(e)];
            }}
            onPointerMove={(e) => {
              if (!activeStroke.current.length) return;
              const pt = svgPoint(e);
              activeStroke.current.push(pt);
              const pts = activeStroke.current;
              setDraftPath(`M${pts[0][0]} ${pts[0][1]} ${pts.slice(1).map(([x, y]) => `L${x} ${y}`).join(" ")}`);
            }}
            onPointerUp={() => {
              if (draftPath) setStrokes((prev) => [...prev.slice(-6), draftPath]);
              activeStroke.current = [];
              setDraftPath("");
            }}
            className="mt-4 h-36 w-full cursor-crosshair touch-none rounded-2xl border border-dashed border-[#D9A86C]/35 bg-[#FAF6EE]/95"
          >
            {strokes.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#2D2218" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {draftPath && (
              <path d={draftPath} fill="none" stroke="#8E1B2C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#F4EDE1]/12 bg-[#1A1512] p-5">
          <div>
            <span className="text-[12px] uppercase tracking-[0.22em] text-[#D9A86C]">04 · Audio Craft</span>
            <h3 className="mt-1.5 font-[family-name:var(--font-serif)] text-[24px] leading-snug">Đúng đoạn điệp khúc</h3>
            <p className="mt-1.5 text-[14px] font-light text-[#C9BCA6]">Tự chọn giây bắt đầu, nhạc fade-in mượt khi mở thiệp.</p>
          </div>
          <div className="mt-5 flex h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-[#F4EDE1]/10 bg-black/25 p-4">
            <audio ref={audioRef} src="/assets/music/binh-minh.mp3" preload="none" onEnded={() => setPlaying(false)} />
            <button
              type="button"
              onClick={toggleDemoAudio}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#D9A86C] px-5 text-[14px] font-semibold text-[#1A140F] transition-colors hover:bg-[#E4B87E]"
            >
              {playing ? "❚❚ Tạm dừng" : "▶ Nghe từ 0:15"}
            </button>
            <span className="text-[12px] text-[#A89B86]">Fade-in 1.2s · Tự động hợp lệ trên Zalo</span>
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="Bảng giá 3 phân khúc">
        {TIER_CARDS.map((t) => (
          <div
            key={t.name}
            className={`flex flex-col justify-between rounded-3xl border p-6 ${
              t.highlight
                ? "border-[#D9A86C]/60 bg-gradient-to-b from-[#D9A86C]/12 to-white/[0.02]"
                : "border-[#F4EDE1]/12 bg-white/[0.02]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-serif)] text-[28px] font-medium">{t.name}</h3>
                <span className="rounded-full border border-[#D9A86C]/40 px-3 py-0.5 text-[12px] text-[#D9A86C]">
                  {t.badge}
                </span>
              </div>
              <p className="mt-2 font-[family-name:var(--font-serif)] text-[34px] font-semibold text-[#F4EDE1]">
                {t.price}
              </p>
              <ul className="mt-4 space-y-2 text-[14px] font-light text-[#C9BCA6]">
                {t.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-1 text-[#D9A86C]">✦</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="#mau"
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#D9A86C]/45 text-[14px] font-medium text-[#D9A86C] transition-colors hover:bg-[#D9A86C] hover:text-[#1A140F]"
            >
              Xem mẫu {t.name}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

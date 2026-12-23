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
      name: "Standard",
      price: prices.standard,
      badge: "Thanh lịch & Nhanh gọn",
      items: [
        "Mở thiệp mượt dưới 450ms, có bản nhẹ cho Zalo",
        "Hoa rơi dịu nhẹ, chạm tay gợn sóng tối giản, có nút tắt",
        "Album 8 ảnh cuộn vòng nối tiếp, RSVP, QR, lưu lịch Google/ICS",
      ],
    },
    {
      name: "Premium",
      price: prices.premium,
      badge: "Phổ biến nhất",
      highlight: true,
      items: [
        "Đầy đủ tính năng gói Standard & thanh tiến độ đọc ánh kim",
        "Tách nền ảnh 1 chạm, chiều sâu 2.5D & ép nhũ phản quang trên bìa",
        "Hoa rơi 2 tầng chiều sâu, chạm tay bung cánh & né gió con trỏ",
        "Album 8 ảnh cuộn phim nổi tiêu điểm, nhạc fade-in đúng điệp khúc",
      ],
    },
    {
      name: "VIP",
      price: prices.signature,
      badge: "Trải nghiệm đặc biệt",
      items: [
        "Đủ bộ hiệu ứng Premium cùng quét sáng mở bìa & bung cánh chào mừng",
        "Chiều sâu 3D Tilt, Ken Burns theo cuộn & album Coverflow 3D",
        "Khách ký tên tay lưu niệm, đóng dấu triện & xuất Sổ Lưu Bút PDF",
      ],
    },
  ];

  return (
    <>
      <section
        id="hieu-ung"
        aria-labelledby="h-hieu-ung"
        className="mx-auto w-full max-w-6xl border-t border-line px-5 py-16 sm:px-8"
      >
        <div className="max-w-xl">
          <h2 id="h-hieu-ung" className="font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,48px)] font-medium leading-tight text-ink">
            Chạm thử chất liệu trên tấm thiệp
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
            Bốn lớp tương tác thật được dùng trực tiếp trong thiệp cưới SayHello — rê chuột, ký tay hoặc nghe thử ngay bên dưới.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div
            onPointerMove={onDepthMove}
            onPointerLeave={() => setDepth({ x: 0, y: 0 })}
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Tách lớp chiều sâu 2.5D
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Rê chuột để thấy chữ nền và khung ảnh chuyển động theo hai lớp riêng.
              </p>
            </div>
            <div className="relative mt-5 h-36 overflow-hidden rounded-[6px] border border-line bg-gradient-to-br from-[#2B2019] to-[#14100D]">
              <div
                className="absolute inset-0 flex items-center justify-center font-[family-name:var(--font-serif)] text-[32px] italic text-[#E6C28B]/45 transition-transform duration-150 motion-reduce:transition-none"
                style={{ transform: `translate3d(${(-depth.x * 6).toFixed(1)}px, ${(-depth.y * 6).toFixed(1)}px, 0)` }}
              >
                Minh &amp; Trúc
              </div>
              <div
                className="absolute inset-x-7 bottom-0 top-5 rounded-t-full border border-[#E6C28B]/55 bg-gradient-to-t from-[#DCA969]/25 to-[#F5EFE4]/12 shadow-lg transition-transform duration-150 motion-reduce:transition-none"
                style={{ transform: `translate3d(${(depth.x * 11).toFixed(1)}px, ${(depth.y * 11).toFixed(1)}px, 0)` }}
              />
            </div>
          </div>

          <div
            onPointerMove={onFoilMove}
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Ép nhũ ánh kim
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Ánh nhũ dịch chuyển dịu theo góc tay cầm điện thoại khi mở thiệp.
              </p>
            </div>
            <div
              className="mt-5 flex h-36 items-center justify-center rounded-[6px] border border-[#DCA969]/40 text-center"
              style={{
                background: `radial-gradient(circle 140px at ${foil.x}% ${foil.y}%, rgba(255,232,175,0.36), rgba(217,168,108,0.12) 55%, #1A1410 85%)`,
              }}
            >
              <span className="font-[family-name:var(--font-serif)] text-[28px] tracking-[0.16em] text-[#F5EFE4]">
                SONG HỶ
              </span>
            </div>
          </div>

          <div
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                  Ký tên lưu niệm
                </h3>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-muted">
                  Khách ký trực tiếp để in vào sổ lưu bút.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStrokes([]);
                  setDraftPath("");
                }}
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-[6px] border border-line-strong px-3.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink"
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
              className="mt-4 h-36 w-full cursor-crosshair touch-none rounded-[6px] border border-dashed border-line-strong bg-[#FAF6EE]"
            >
              {strokes.map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#2D2218" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              ))}
              {draftPath && (
                <path d={draftPath} fill="none" stroke="#8F2432" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </div>

          <div
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Đúng đoạn điệp khúc
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Chọn sẵn giây bắt đầu để nhạc vang lên êm ái ngay khi khách mở bìa.
              </p>
            </div>
            <div className="mt-5 flex h-36 flex-col items-center justify-center gap-3 rounded-[6px] border border-line bg-subtle p-4">
              <audio ref={audioRef} src="/assets/music/binh-minh.mp3" preload="none" onEnded={() => setPlaying(false)} />
              <button
                type="button"
                onClick={toggleDemoAudio}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                {playing ? "❚❚ Tạm dừng" : "▶ Nghe từ 0:15"}
              </button>
              <span className="text-center text-[13px] text-ink-muted">Vào nhạc 1.2 giây, có nút tắt mở</span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="bang-gia"
        aria-labelledby="h-bang-gia"
        className="mx-auto w-full max-w-6xl border-t border-line px-5 py-16 sm:px-8"
      >
        <div className="max-w-xl">
          <h2 id="h-bang-gia" className="font-[family-name:var(--font-serif)] text-[clamp(32px,5vw,48px)] font-medium leading-tight text-ink">
            Ba phân khúc, thanh toán một lần theo thiệp
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
            Tạo và xem thử miễn phí trước khi kích hoạt. Không giới hạn số khách mở thiệp và gửi lời chúc.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="Bảng giá 3 phân khúc">
          {TIER_CARDS.map((t) => (
            <div
              key={t.name}
              className={`flex flex-col justify-between rounded-[6px] border p-6 ${
                t.highlight
                  ? "border-accent bg-elevated ring-1 ring-accent/30"
                  : "border-line bg-elevated/80"
              }`}
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-serif)] text-[30px] font-medium text-ink">{t.name}</h3>
                  <span
                    className={`rounded-[6px] px-3 py-1 text-[13px] font-medium ${
                      t.highlight
                        ? "bg-accent text-accent-ink"
                        : "border border-line bg-subtle text-ink-muted"
                    }`}
                  >
                    {t.badge}
                  </span>
                </div>
                <p className="mt-3 font-[family-name:var(--font-serif)] text-[38px] font-semibold leading-none text-ink tabular-nums">
                  {t.price}
                </p>
                <ul className="mt-5 space-y-2.5 text-[14px] leading-relaxed text-ink-muted">
                  {t.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-1 text-accent">✦</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#mau"
                className={`mt-7 inline-flex min-h-[46px] items-center justify-center rounded-[6px] text-[14px] font-semibold transition-colors ${
                  t.highlight
                    ? "bg-accent text-accent-ink hover:bg-accent-hover"
                    : "border border-line-strong bg-subtle/60 text-ink hover:border-accent hover:text-accent"
                }`}
              >
                Xem mẫu {t.name}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-line pt-12" aria-labelledby="h-faq">
          <h3 id="h-faq" className="font-[family-name:var(--font-serif)] text-[clamp(26px,4vw,36px)] font-medium text-ink">
            Câu hỏi thường gặp
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              [
                "Sửa nội dung sau khi đã gửi khách có bị đổi link không?",
                "Không. Đường dẫn /t/ten-hai-ban/ giữ nguyên vĩnh viễn. Bạn đổi giờ tiệc, thêm ảnh hay sửa lời mời thì khách mở lại link cũ sẽ thấy ngay bản mới nhất.",
              ],
              [
                "Gửi link qua Zalo có bị lỗi font tiếng Việt hay mất nhạc không?",
                "Mọi mẫu đều dùng font tiếng Việt chuẩn, ảnh nén nhẹ và có bản giảm chuyển động cho máy yếu. Nhạc nền và hiệu ứng hoa rơi đều có nút bật/tắt ngay trên thiệp.",
              ],
              [
                "Có được tạo thử trước khi thanh toán không?",
                "Có. Bạn tạo thiệp, điền đủ tên hai họ, tải ảnh và xem trước miễn phí. Chỉ khi ưng ý và muốn kích hoạt bản chính thức mới cần thanh toán một lần theo thiệp.",
              ],
              [
                "Thiệp có giới hạn số khách mở hay số lời chúc không?",
                "Không giới hạn số lượt xem, số người xác nhận tham dự (RSVP) và số lời chúc. Bạn còn xuất được sổ lời chúc ra bản in PDF lưu niệm.",
              ],
            ].map(([q, a]) => (
              <details
                key={q}
                className="group rounded-[6px] border border-line bg-elevated p-4 open:border-accent/50"
              >
                <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <span aria-hidden="true" className="shrink-0 font-mono text-[18px] text-accent transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-[14px] leading-relaxed text-ink-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

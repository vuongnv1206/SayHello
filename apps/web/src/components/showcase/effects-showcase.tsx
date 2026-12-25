"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CHORUS_POINTS = [
  { sec: 0, label: "0:00", note: "Mở đầu" },
  { sec: 15, label: "0:15", note: "Điệp khúc" },
  { sec: 32, label: "0:32", note: "Cao trào" },
] as const;

const SCRATCH_COLS = 10;
const SCRATCH_ROWS = 4;
const SCRATCH_THRESHOLD = 10;

function paintSealCover(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.globalCompositeOperation = "source-over";
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#E7D5B3");
  grad.addColorStop(0.5, "#CFA86E");
  grad.addColorStop(1, "#B88C52");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Vân giấy mảnh để lớp cào trông như dải nhũ thật
  ctx.strokeStyle = "rgba(255, 250, 240, 0.28)";
  ctx.lineWidth = 1;
  for (let x = 8; x < width; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 14, height);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(31, 25, 21, 0.72)";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Cào nhẹ để mở lời nhắn", width / 2, height / 2);
}

export function EffectsShowcase({
  prices,
}: {
  prices: { standard: string; premium: string; signature: string };
}) {
  // 1. Nghi thức mở giấy biên tập
  const [paperOpen, setPaperOpen] = useState(false);

  // 2. Chiều sâu 2.5D & Ép nhũ ánh kim
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // 3. Cào mở lời nhắn niêm phong
  const [revealed, setRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [scratchSeed, setScratchSeed] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const cellsRef = useRef<Set<number>>(new Set());

  // 4. Nhạc nền vào đúng điệp khúc
  const [playing, setPlaying] = useState(false);
  const [startSec, setStartSec] = useState<number>(15);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    cellsRef.current.clear();
    paintSealCover(canvas);
  }, [scratchSeed]);

  useEffect(() => {
    return () => {
      if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);
    };
  }, []);

  function onTiltMove(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 2;
    setTilt({ x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) });
  }

  const scratchAt = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || 1)) * canvas.width;
    const y = ((clientY - rect.top) / (rect.height || 1)) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    const col = Math.max(0, Math.min(SCRATCH_COLS - 1, Math.floor((x / canvas.width) * SCRATCH_COLS)));
    const row = Math.max(0, Math.min(SCRATCH_ROWS - 1, Math.floor((y / canvas.height) * SCRATCH_ROWS)));
    cellsRef.current.add(row * SCRATCH_COLS + col);
    const hit = cellsRef.current.size;
    setScratchPct(Math.min(100, Math.round((hit / SCRATCH_THRESHOLD) * 100)));
    if (hit >= SCRATCH_THRESHOLD) {
      setRevealed(true);
    }
  }, []);

  function resetScratch() {
    setRevealed(false);
    setScratchPct(0);
    setScratchSeed((s) => s + 1);
  }

  function startFadeIn(audio: HTMLAudioElement, target = 0.55, durationMs = 1200) {
    if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);
    const t0 = performance.now();
    audio.volume = 0.02;
    const step = (now: number) => {
      const progress = Math.min(1, (now - t0) / durationMs);
      audio.volume = 0.02 + (target - 0.02) * progress;
      if (progress < 1 && !audio.paused) {
        fadeFrameRef.current = requestAnimationFrame(step);
      }
    };
    fadeFrameRef.current = requestAnimationFrame(step);
  }

  function playFrom(sec: number) {
    const audio = audioRef.current;
    if (!audio) return;
    setStartSec(sec);
    audio.currentTime = sec;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        startFadeIn(audio);
      })
      .catch(() => setPlaying(false));
  }

  function toggleDemoAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);
      audio.pause();
      setPlaying(false);
      return;
    }
    playFrom(startSec);
  }

  const foilX = Math.round(50 + tilt.x * 38);
  const foilY = Math.round(45 + tilt.y * 35);

  const TIER_CARDS = [
    {
      name: "Standard",
      price: prices.standard,
      badge: "Thanh lịch & Nhanh gọn",
      items: [
        "Mở thiệp mượt theo nhịp từng mẫu, có bản nhẹ (?tier=lite) cho Zalo",
        "Đầy đủ nghi thức mở, câu chuyện, lịch lễ, chỉ đường, RSVP và mừng cưới QR",
        "Album từ 8 ảnh cưới nguyên khung, hộp xem ảnh chạm mượt và nút tắt hiệu ứng ✦",
      ],
    },
    {
      name: "Premium",
      price: prices.premium,
      badge: "Phổ biến nhất",
      highlight: true,
      items: [
        "Đầy đủ tính năng Standard cùng bộ tài sản mỹ thuật và cách mở nhận diện riêng",
        "Chiều sâu 2.5D, ép nhũ ánh kim phản quang và thanh tiến độ đọc tinh tế",
        "Cánh hoa rơi 2 tầng chiều sâu, tương tác chạm dịu nhẹ và nhạc fade-in đúng điệp khúc",
        "Bố cục thân thiệp và album biên tập riêng theo tinh thần từng chủ đề",
      ],
    },
    {
      name: "VIP",
      price: prices.signature,
      badge: "Trải nghiệm đặc biệt",
      items: [
        "Thiết kế và nhịp chuyển cảnh vượt trội từ bìa mở đầu đến lời cảm ơn cuối trang",
        "Tường ảnh theo cuộn, tương tác chất liệu độc bản và phân cấp biên tập ấn phẩm",
        "Hoàn chỉnh ở cả chế độ giảm chuyển động, truy cập lịch lễ và RSVP trong 1 chạm",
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
            Bốn lớp tương tác thật đang chạy trên thiệp cưới SayHello — mở bìa giấy, nghiêng ánh nhũ, cào lời nhắn niêm phong hoặc nghe nhạc đúng đoạn điệp khúc.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* 1. Nghi thức mở giấy biên tập */}
          <div
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                  Nghi thức mở giấy
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                  Hai cánh giấy tách nhẹ 820ms để lộ tấm thiệp bên trong, có lối vào ngay cho máy yếu.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                aria-pressed={paperOpen}
                onClick={() => setPaperOpen((o) => !o)}
                className="relative h-36 w-full cursor-pointer overflow-hidden rounded-[6px] border border-line-strong bg-[#F7F1E4] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {/* Nội dung thiệp bên trong */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center text-[#1F1915]">
                  <span className="text-[13px] tracking-[0.14em] text-[#8F2432]">TRÂN TRỌNG KÍNH MỜI</span>
                  <span className="mt-1 font-[family-name:var(--font-serif)] text-[26px] font-semibold leading-none">
                    Minh &amp; Trúc
                  </span>
                  <span className="mt-1.5 text-[13px] text-[#574D43]">24 · 10 · 2027 · Huế</span>
                </div>

                {/* Cánh giấy trái */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#C9B99B]/80 bg-gradient-to-br from-[#EFE6D5] to-[#E2D4BC] shadow-[4px_0_16px_rgba(31,25,21,0.14)] transition-transform duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ transform: paperOpen ? "translateX(-94%)" : "translateX(0)" }}
                />

                {/* Cánh giấy phải */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#C9B99B]/80 bg-gradient-to-bl from-[#EFE6D5] to-[#DFD0B6] shadow-[-4px_0_16px_rgba(31,25,21,0.14)] transition-transform duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ transform: paperOpen ? "translateX(94%)" : "translateX(0)" }}
                />

                {/* Triện ở khe giữa */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5EFE4]/40 bg-[#8F2432] font-[family-name:var(--font-serif)] text-[16px] font-semibold text-[#FFFDF9] shadow-md transition-all duration-300 motion-reduce:transition-none"
                  style={{
                    opacity: paperOpen ? 0 : 1,
                    transform: paperOpen ? "translate(-50%, -50%) scale(0.75)" : "translate(-50%, -50%) scale(1)",
                  }}
                >
                  Hỷ
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaperOpen((o) => !o)}
                className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-[6px] border border-line-strong bg-subtle/60 px-3 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                {paperOpen ? "Gấp lại bìa giấy" : "Chạm để mở bìa"}
              </button>
            </div>
          </div>

          {/* 2. Chiều sâu 2.5D & Ép nhũ ánh kim */}
          <div
            onPointerMove={onTiltMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Chiều sâu 2.5D &amp; Ép nhũ
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Rê tay hoặc chọn góc nghiêng để thấy lớp chữ, khung vòm và ánh nhũ dịch chuyển dịu.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <div
                className="relative h-36 overflow-hidden rounded-[6px] border border-[#DCA969]/45 bg-[#1A1410]"
                style={{
                  backgroundColor: "#1A1410",
                  backgroundImage: `radial-gradient(circle 140px at ${foilX}% ${foilY}%, rgba(255,232,175,0.34), rgba(217,168,108,0.12) 52%, rgba(26,20,16,0.96) 86%)`,
                }}
              >
                <div
                  className="absolute inset-0 flex items-center justify-center font-[family-name:var(--font-serif)] text-[30px] italic text-[#E6C28B]/55 transition-transform duration-150 motion-reduce:transition-none"
                  style={{
                    transform: `translate3d(${(-tilt.x * 7).toFixed(1)}px, ${(-tilt.y * 6).toFixed(1)}px, 0)`,
                  }}
                >
                  Minh &amp; Trúc
                </div>
                <div
                  className="absolute inset-x-7 bottom-0 top-5 flex items-end justify-center rounded-t-full border border-[#E6C28B]/60 bg-gradient-to-t from-[#DCA969]/22 to-[#F5EFE4]/10 pb-3 shadow-lg transition-transform duration-150 motion-reduce:transition-none"
                  style={{
                    transform: `translate3d(${(tilt.x * 11).toFixed(1)}px, ${(tilt.y * 9).toFixed(1)}px, 0)`,
                  }}
                >
                  <span className="font-[family-name:var(--font-serif)] text-[14px] tracking-[0.2em] text-[#F5EFE4]">
                    SONG HỶ
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-[6px] border border-line bg-subtle p-1" role="group" aria-label="Chọn góc nghiêng thử">
                {([
                  [-0.85, "Trái"],
                  [0, "Giữa"],
                  [0.85, "Phải"],
                ] as const).map(([nx, label]) => {
                  const active = Math.abs(tilt.x - nx) < 0.25;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTilt({ x: nx, y: nx === 0 ? 0 : -0.25 })}
                      className={`min-h-[30px] cursor-pointer rounded-[4px] text-[13px] font-medium transition-colors ${
                        active ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Cào mở lời nhắn niêm phong */}
          <div
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Cào mở lời nhắn
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Lớp giấy nhũ phủ lên câu nhắn bí mật của đôi cưới — luôn kèm nút mở ngay cho mọi khách.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <div className="relative h-36 overflow-hidden rounded-[6px] border border-line-strong bg-[#FAF5EA]">
                <div className="flex h-full flex-col items-center justify-center px-4 text-center text-[#1F1915]">
                  <span className="text-[13px] font-medium text-[#8F2432]">Lời nhắn riêng</span>
                  <p className="mt-1 font-[family-name:var(--font-serif)] text-[20px] font-medium leading-snug">
                    “Hẹn bạn dưới ánh đèn vàng lúc 17:30 Chủ Nhật nhé!”
                  </p>
                </div>

                {!revealed && (
                  <canvas
                    ref={canvasRef}
                    width={280}
                    height={144}
                    aria-label="Kéo để cào mở lời nhắn niêm phong"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      scratchingRef.current = true;
                      scratchAt(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (!scratchingRef.current) return;
                      scratchAt(e.clientX, e.clientY);
                    }}
                    onPointerUp={() => {
                      scratchingRef.current = false;
                    }}
                    onPointerCancel={() => {
                      scratchingRef.current = false;
                    }}
                    className="absolute inset-0 h-full w-full cursor-pointer touch-none"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                {revealed ? (
                  <button
                    type="button"
                    onClick={resetScratch}
                    className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-[6px] border border-line-strong bg-subtle/60 px-3 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Niêm phong lại
                  </button>
                ) : (
                  <>
                    <span className="text-[13px] text-ink-muted tabular-nums">
                      {scratchPct > 0 ? `Đã cào ${scratchPct}%` : "Kéo ngón tay lên thẻ"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center rounded-[6px] border border-line-strong bg-subtle/60 px-3 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Mở ngay
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 4. Nhạc nền vào đúng điệp khúc */}
          <div
            className="flex flex-col justify-between rounded-[6px] border border-line bg-elevated p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-medium leading-snug text-ink">
                Đúng đoạn điệp khúc
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                Chọn sẵn giây bắt đầu để nhạc vang lên êm ái 1,2 giây ngay khi khách mở bìa.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <div className="flex h-36 flex-col items-center justify-center gap-3 rounded-[6px] border border-line bg-subtle p-4">
                <audio
                  ref={audioRef}
                  src="/assets/music/binh-minh.mp3"
                  preload="none"
                  onEnded={() => setPlaying(false)}
                />
                <div aria-hidden="true" className="flex h-6 items-end gap-1">
                  {[12, 22, 16, 24, 14, 20, 10].map((h, idx) => (
                    <span
                      key={idx}
                      className={`w-1 rounded-full bg-accent transition-all duration-300 motion-reduce:transition-none ${
                        playing ? "animate-pulse opacity-100" : "opacity-35"
                      }`}
                      style={{
                        height: playing ? `${h}px` : "6px",
                        animationDelay: `${idx * 90}ms`,
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={toggleDemoAudio}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {playing
                    ? "❚❚ Tạm dừng"
                    : `▶ Nghe từ ${CHORUS_POINTS.find((c) => c.sec === startSec)?.label ?? "0:15"}`}
                </button>
                <span className="text-center text-[13px] text-ink-muted">
                  Vào nhạc mượt 1,2s · có nút tắt mở
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-[6px] border border-line bg-subtle p-1" role="group" aria-label="Chọn mốc bắt đầu nhạc">
                {CHORUS_POINTS.map((pt) => {
                  const active = startSec === pt.sec;
                  return (
                    <button
                      key={pt.sec}
                      type="button"
                      aria-pressed={active}
                      onClick={() => (playing ? playFrom(pt.sec) : setStartSec(pt.sec))}
                      className={`min-h-[30px] cursor-pointer rounded-[4px] font-mono text-[13px] font-medium tabular-nums transition-colors ${
                        active ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {pt.label}
                    </button>
                  );
                })}
              </div>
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
                "Không giới hạn số lượt xem, số người xác nhận tham dự (RSVP) và số lời chúc gửi về trang quản lý của hai bạn.",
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

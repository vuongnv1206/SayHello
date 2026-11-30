"use client";

// Phần tương tác của trang chủ: ô thử tên hai bạn và khung điện thoại chạy thiệp thật khi khách chạm.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Names = { chu: string; dau: string; ngay: string };
const EMPTY: Names = { chu: "", dau: "", ngay: "" };

const NamesContext = createContext<{ names: Names; set: (next: Names) => void }>({ names: EMPTY, set: () => {} });

export function NamesProvider({ children }: { children: ReactNode }) {
  const [names, set] = useState<Names>(EMPTY);
  return <NamesContext.Provider value={{ names, set }}>{children}</NamesContext.Provider>;
}

const hasNames = (n: Names) => Boolean(n.chu.trim() || n.dau.trim() || n.ngay);

// Đường dẫn thiệp xem thử: có tên khách gõ vào thì dựng riêng ở /thu/, không thì dùng thiệp mẫu dựng sẵn
function previewUrl(id: string, names: Names) {
  if (!hasNames(names)) return `/demo/${id}/?k=${encodeURIComponent("Khách mời")}`;
  const query = new URLSearchParams({ k: "Khách mời" });
  for (const [key, value] of Object.entries(names)) if (value.trim()) query.set(key, value.trim());
  return `/thu/${id}/?${query}`;
}

export function TryNames() {
  const { names, set } = useContext(NamesContext);
  const field = (key: keyof Names, label: string, type = "text") => (
    <label className="flex min-w-0 flex-1 basis-44 flex-col gap-1.5 text-[13px] text-[#C9BCA6]">
      {label}
      <input
        type={type}
        value={names[key]}
        maxLength={type === "text" ? 30 : undefined}
        placeholder={type === "text" ? label : undefined}
        onChange={(event) => set({ ...names, [key]: event.target.value })}
        className="min-h-[48px] w-full rounded-full border border-[#F4EDE1]/20 bg-white/[0.04] px-5 text-[16px] text-[#F4EDE1] placeholder:text-[#A89B86] focus:border-[#D9A86C] focus:outline-none [color-scheme:dark]"
      />
    </label>
  );
  return (
    <fieldset className="mx-auto flex w-full max-w-3xl flex-wrap items-end gap-3">
      <legend className="mb-4 w-full text-center font-[family-name:var(--font-serif)] text-[28px] italic text-[#F4EDE1]">
        Thử tên hai bạn lên thiệp
      </legend>
      {field("chu", "Tên chú rể")}
      {field("dau", "Tên cô dâu")}
      {field("ngay", "Ngày cưới", "date")}
      <p className="w-full text-center text-[14px] text-[#A89B86]" aria-live="polite">
        {hasNames(names) ? "Chạm vào một chiếc điện thoại để xem thiệp mang tên hai bạn." : "Điền tên rồi chạm vào chiếc điện thoại bạn thích."}
      </p>
    </fieldset>
  );
}

const SCREEN_WIDTH = 400;
const SCREEN_HEIGHT = 822;

export function Phone({ id, name, poster, className = "" }: { id: string; name: string; poster: string; className?: string }) {
  const { names } = useContext(NamesContext);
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

  return (
    <div className={`relative w-full max-w-[300px] ${className}`}>
      <div className="relative aspect-[400/822] w-full rounded-[38px] bg-black p-[9px] shadow-[0_0_0_1px_rgba(244,237,225,0.18),0_40px_80px_rgba(0,0,0,0.65)]">
        <div ref={screen} className="relative h-full w-full overflow-hidden rounded-[30px] bg-[#221c18]">
          {live ? (
            <iframe
              src={live}
              title={`Xem thử mẫu ${name}`}
              allow="autoplay"
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT, transform: `scale(${scale})` }}
            />
          ) : (
            <button type="button" onClick={() => setLive(previewUrl(id, names))} className="group absolute inset-0 cursor-pointer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/35 bg-black/75 px-4 py-2.5 text-[13px] font-medium text-white transition-colors group-hover:bg-[#D9A86C] group-hover:text-[#1A140F]">
                ▶ Chạm để xem thử
              </span>
              <span className="sr-only">mẫu {name}</span>
            </button>
          )}
        </div>
      </div>
      {live && (
        <div className="mt-3 flex justify-center gap-5 text-[14px]">
          <button type="button" onClick={() => setLive("")} className="min-h-[44px] cursor-pointer text-[#C9BCA6] underline underline-offset-4">
            Đóng
          </button>
          <a href={live} target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center text-[#D9A86C] underline underline-offset-4">
            Mở toàn màn hình
          </a>
        </div>
      )}
    </div>
  );
}

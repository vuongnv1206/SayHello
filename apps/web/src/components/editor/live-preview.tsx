"use client";

// Khung điện thoại xem trước tức thì cho trình tạo/sửa thiệp (/tao-thiep/).
import { useCallback, useEffect, useRef, useState } from "react";
import { card, ghost } from "@/components/ui/couple-styles";

const SCREEN_W = 400;
const SCREEN_H = 822;

export type LivePreviewPayload = {
  vows?: import("./sections/vows-fields").VowsCopy;
  photoSlug?: string;
  photoRevision?: number;
  theme: string;
  palette: string;
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  order: string;
  city: string;
  voice: string;
  music: string;
  effects: boolean;
  fxPreset?: string;
  revealStyle?: string;
  rsvpLead: string;
  thanks: string;
  main: number;
  events: { title: string; date: string; venue: string; address: string; lunar: string }[];
  families: { side: string; father: string; mother: string; address: string }[];
  accounts: { who: string; bankCode: string; number: string; name: string }[];
};

export function LivePreview({
  payload,
  themeName,
  poster,
  hasAnnounce,
  autoStart = false,
}: {
  payload: LivePreviewPayload;
  themeName: string;
  poster: string;
  hasAnnounce: boolean;
  autoStart?: boolean;
}) {
  const [kind, setKind] = useState<"thiep" | "bao-hy">("thiep");
  const [active, setActive] = useState(autoStart);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scale, setScale] = useState(0.75);
  const screenRef = useRef<HTMLDivElement>(null);
  const payloadKey = JSON.stringify(payload);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth > 0) setScale(el.clientWidth / SCREEN_W);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/xem-thu/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...JSON.parse(payloadKey), kind }),
          signal,
        });
        if (!res.ok) throw new Error("Chưa dựng được bản xem trước");
        setHtml(await res.text());
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        setError("Chưa tải được bản xem trước");
      } finally {
        setLoading(false);
      }
    },
    [payloadKey, kind]
  );

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void refresh(controller.signal);
    }, 550);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [active, refresh]);

  return (
    <div className={`${card} flex flex-col items-center !p-4 sm:!p-5`}>
      <div className="mb-3 flex w-full items-center justify-between gap-2">
        <div>
          <p className="text-[13px] font-medium text-accent">Xem trước trực tiếp</p>
          <p className="text-[15px] font-semibold text-ink">{themeName}</p>
        </div>
        {hasAnnounce && (
          <div className="inline-flex rounded-[6px] border border-line bg-subtle p-0.5 text-[13px]" role="group" aria-label="Chế độ xem trước">
            <button
              type="button"
              aria-pressed={kind === "thiep"}
              onClick={() => { setKind("thiep"); setActive(true); }}
              className={`min-h-[36px] cursor-pointer rounded-[6px] px-3 font-medium transition-colors ${
                kind === "thiep" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Thiệp mời
            </button>
            <button
              type="button"
              aria-pressed={kind === "bao-hy"}
              onClick={() => { setKind("bao-hy"); setActive(true); }}
              className={`min-h-[36px] cursor-pointer rounded-[6px] px-3 font-medium transition-colors ${
                kind === "bao-hy" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Báo hỷ
            </button>
          </div>
        )}
      </div>

      <div className="relative w-full max-w-[300px]">
        <div
          className="relative aspect-[400/822] w-full rounded-[36px] bg-[#161311] p-[8px]"
          style={{ boxShadow: "var(--shadow-phone)" }}
        >
          <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#221c18]">
            {active && html ? (
              <iframe
                srcDoc={html}
                title={`Xem trước ${themeName}`}
                className="absolute left-0 top-0 origin-top-left border-0"
                style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setActive(true)}
                className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center focus:outline-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={poster} alt="" className="h-full w-full object-cover object-top opacity-80 transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-black/35" aria-hidden="true" />
                <span className="relative z-10 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink shadow-lg">
                  {loading ? "Đang dựng..." : "Bật xem trước"}
                </span>
              </button>
            )}
            {active && loading && (
              <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                <span className="rounded-[6px] bg-elevated/95 px-3 py-1 text-[13px] font-medium text-accent shadow">
                  Đang cập nhật...
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-[13px] text-danger">{error}</p>}

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
        {active ? (
          <button type="button" onClick={() => void refresh()} disabled={loading} className={`${ghost} !px-4 text-[13px]`}>
            Làm mới
          </button>
        ) : (
          <p className="text-center text-[13px] text-ink-muted">Bấm vào khung để xem thiệp cập nhật theo nội dung bạn nhập.</p>
        )}
      </div>
    </div>
  );
}

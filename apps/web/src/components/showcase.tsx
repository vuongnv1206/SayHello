"use client";

// Phần tương tác của trang chủ: thanh thử tên + lịch chọn ngày cưới tuỳ chỉnh và khung điện thoại xem thử thiệp thật.
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

export type TryNamesState = { chu: string; dau: string; ngay: string };
const EMPTY: TryNamesState = { chu: "", dau: "", ngay: "" };

const NamesContext = createContext<{ names: TryNamesState; set: (next: TryNamesState) => void }>({ names: EMPTY, set: () => {} });

export function useNames() {
  return useContext(NamesContext);
}

export function NamesProvider({ children }: { children: ReactNode }) {
  const [names, set] = useState<TryNamesState>(EMPTY);
  return <NamesContext.Provider value={{ names, set }}>{children}</NamesContext.Provider>;
}

const hasNames = (n: TryNamesState) => Boolean(n.chu.trim() || n.dau.trim() || n.ngay);

// Đường dẫn thiệp xem thử: có tên/ngày khách nhập thì dựng riêng ở /thu/, không thì dùng thiệp mẫu dựng sẵn
function previewUrl(id: string, names: TryNamesState, announce = false, variant = "") {
  if (announce) return `/demo/${id}/bao-hy/?k=${encodeURIComponent("Khách mời")}`;
  if (!hasNames(names)) {
    return variant
      ? `/demo/${id}/${encodeURIComponent(variant)}/?k=${encodeURIComponent("Khách mời")}`
      : `/demo/${id}/?k=${encodeURIComponent("Khách mời")}`;
  }
  const query = new URLSearchParams({ k: "Khách mời" });
  if (variant) query.set("topic", variant);
  for (const [key, value] of Object.entries(names)) if (value.trim()) query.set(key, value.trim());
  return `/thu/${id}/?${query}`;
}

const MONTHS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
  "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
];
const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function parseIsoDate(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

function toIsoDate(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function formatViDate(iso: string) {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  return `${parsed.d} tháng ${parsed.m}, ${parsed.y}`;
}

function WeddingDatePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parsed = parseIsoDate(value);
  const [todayIso, setTodayIso] = useState("");
  const [view, setView] = useState(() => ({
    y: parsed?.y ?? 2027,
    m: parsed?.m ?? 10,
  }));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const labelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open) {
      const now = new Date();
      setTodayIso(toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate()));
      setView(parsed ? { y: parsed.y, m: parsed.m } : { y: now.getFullYear(), m: now.getMonth() + 1 });
    }
    setOpen((prev) => !prev);
  };

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const total = prev.y * 12 + (prev.m - 1) + delta;
      return { y: Math.floor(total / 12), m: (total % 12 + 12) % 12 + 1 };
    });
  };

  const firstWeekday = (new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const display = formatViDate(value);

  return (
    <div ref={rootRef} className="relative flex min-w-0 flex-1 flex-col gap-1.5">
      <span id={labelId} className="text-[13px] font-medium text-ink-muted">
        Ngày cưới
      </span>
      <div
        className={`relative flex min-h-[48px] items-center rounded-[4px] border transition-all duration-150 ${
          open
            ? "border-accent ring-2 ring-[var(--accent-ring)]"
            : "border-line-strong hover:border-accent/60 focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)]"
        }`}
        style={{ background: "var(--surface-input)" }}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={dialogId}
          onClick={toggleOpen}
          className="flex min-h-[46px] flex-1 cursor-pointer items-center gap-2.5 rounded-[4px] px-3.5 text-left text-[15px] focus:outline-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-[18px] w-[18px] shrink-0 text-accent"
          >
            <rect x="2.5" y="4" width="15" height="13.5" rx="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M6.5 2.25V5.25M13.5 2.25V5.25M2.5 8H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className={`min-w-0 truncate ${display ? "font-medium text-ink" : "text-ink-soft"}`}>
            {display || "Chọn ngày cưới"}
          </span>
        </button>

        {value ? (
          <button
            type="button"
            aria-label="Xoá ngày cưới"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
              <path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <span aria-hidden="true" className="pointer-events-none pr-3.5 text-ink-soft">
            <svg viewBox="0 0 16 16" fill="none" className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180 text-accent" : ""}`}>
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-label="Lịch chọn ngày cưới"
          className="absolute right-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2.5rem))] rounded-[4px] border border-line-strong bg-elevated p-4 text-ink shadow-xl"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Tháng trước"
              onClick={() => shiftMonth(-1)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-line bg-subtle text-ink transition-colors hover:border-accent"
            >
              ‹
            </button>
            <div className="flex items-center gap-1.5 text-center">
              <span className="font-[family-name:var(--font-serif)] text-[22px] font-medium text-ink">
                {MONTHS[view.m - 1]}
              </span>
              <div className="flex items-center rounded-[4px] border border-line bg-subtle px-1.5 py-0.5 text-[14px] font-medium text-accent tabular-nums">
                <button
                  type="button"
                  aria-label="Năm trước"
                  onClick={() => shiftMonth(-12)}
                  className="px-1.5 py-0.5 text-ink-muted hover:text-ink"
                >
                  ‹
                </button>
                <span className="px-1">{view.y}</span>
                <button
                  type="button"
                  aria-label="Năm sau"
                  onClick={() => shiftMonth(12)}
                  className="px-1.5 py-0.5 text-ink-muted hover:text-ink"
                >
                  ›
                </button>
              </div>
            </div>
            <button
              type="button"
              aria-label="Tháng sau"
              onClick={() => shiftMonth(1)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-line bg-subtle text-ink transition-colors hover:border-accent"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-medium text-ink-muted">
            {WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 tabular-nums">
            {Array.from({ length: firstWeekday }, (_, idx) => (
              <span key={`pad-${idx}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const iso = toIsoDate(view.y, view.m, day);
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-[4px] text-[14px] transition-colors ${
                    isSelected
                      ? "bg-accent font-semibold text-accent-ink"
                      : isToday
                        ? "border border-accent/60 bg-accent-soft font-medium text-ink hover:bg-accent/20"
                        : "text-ink hover:bg-subtle"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13px]">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-[4px] px-3 text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              Xoá ngày
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const iso = toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
                setTodayIso(iso);
                onChange(iso);
                setView({ y: now.getFullYear(), m: now.getMonth() + 1 });
                setOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-[4px] px-3 font-medium text-accent transition-colors hover:bg-accent-soft"
            >
              Hôm nay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TextControl({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const inputId = useId();
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={inputId} className="text-[13px] font-medium text-ink-muted">
        {label}
      </label>
      <div
        className="relative flex min-h-[48px] items-center rounded-[4px] border border-line-strong transition-all duration-150 hover:border-accent/60 focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)]"
        style={{ background: "var(--surface-input)" }}
      >
        <input
          id={inputId}
          type="text"
          value={value}
          maxLength={30}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[46px] w-full bg-transparent px-3.5 pr-10 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
        />
        {value && (
          <button
            type="button"
            aria-label={`Xoá ${label.toLowerCase()}`}
            onClick={() => onChange("")}
            className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
              <path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export function TryNames() {
  const { names, set } = useContext(NamesContext);
  const active = hasNames(names);
  const summary = [
    [names.chu.trim(), names.dau.trim()].filter(Boolean).join(" & "),
    formatViDate(names.ngay),
  ].filter(Boolean);

  return (
    <fieldset className="mx-auto w-full max-w-6xl">
      <legend className="sr-only">Thử tên hai bạn lên thiệp</legend>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-5">
        <div className="lg:w-64 lg:shrink-0">
          <h2 className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-ink">
            Thử tên hai bạn lên thiệp
          </h2>
          <p className="mt-1 text-[14px] leading-snug text-ink-muted" aria-live="polite">
            {active ? (
              <>
                Đang áp dụng: <strong className="font-medium text-accent">{summary.join(" — ")}</strong>
              </>
            ) : (
              "Nhập tên hoặc ngày cưới rồi chạm điện thoại bên dưới."
            )}
          </p>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <TextControl
            label="Tên chú rể"
            placeholder="Nhật Minh"
            value={names.chu}
            onChange={(chu) => set({ ...names, chu })}
          />
          <TextControl
            label="Tên cô dâu"
            placeholder="Thanh Trúc"
            value={names.dau}
            onChange={(dau) => set({ ...names, dau })}
          />
          <WeddingDatePicker
            value={names.ngay}
            onChange={(ngay) => set({ ...names, ngay })}
          />
        </div>

        {active && (
          <button
            type="button"
            onClick={() => set(EMPTY)}
            className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink"
          >
            Đặt lại
          </button>
        )}
      </div>
    </fieldset>
  );
}

const SCREEN_WIDTH = 400;
const SCREEN_HEIGHT = 822;

export function Phone({
  id,
  name,
  poster,
  className = "",
  compact = false,
  announce = false,
  variant = "",
}: {
  id: string;
  name: string;
  poster: string;
  className?: string;
  compact?: boolean;
  announce?: boolean;
  variant?: string;
}) {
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

  const targetUrl = previewUrl(id, names, announce, variant);
  const needsRefresh = Boolean(live && live !== targetUrl);

  return (
    <div className={`relative w-full max-w-[300px] ${className}`}>
      <div
        className="relative aspect-[400/822] w-full rounded-[38px] bg-[#161311] p-[9px] transition-shadow duration-300"
        style={{ boxShadow: "var(--shadow-phone)" }}
      >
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
            <button
              type="button"
              onClick={() => setLive(targetUrl)}
              className="group absolute inset-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.02]" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[4px] border border-line-strong bg-elevated px-4 font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Đóng
          </button>
          {needsRefresh && (
            <button
              type="button"
              onClick={() => setLive(targetUrl)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[4px] border border-accent bg-accent-soft px-4 font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink"
            >
              Cập nhật tên mới
            </button>
          )}
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-4 font-medium text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Toàn màn hình
          </a>
        </div>
      ) : (
        !compact && (
          <div className="mt-3.5 flex justify-center">
            <button
              type="button"
              onClick={() => setLive(targetUrl)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[4px] border border-line-strong bg-elevated px-4 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
            >
              <span aria-hidden="true" className="text-[12px]">▶</span>
              Chạm để xem thử
            </button>
          </div>
        )
      )}
    </div>
  );
}

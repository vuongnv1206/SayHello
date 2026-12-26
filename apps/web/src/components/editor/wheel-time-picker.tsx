"use client";

// Bộ chọn ngày giờ dạng con lăn (scroll-wheel) tối giản: hỗ trợ Dương lịch & Âm lịch, lướt chuột, kéo cuộn touch và bấm chọn.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  getLunarLeapMonth,
  lunarMonthDays,
  lunarToSolarDate,
  solarToLunarInfo,
} from "@/lib/lunar-convert";

const ITEM_H = 34;

export type WheelItem = {
  value: string;
  label: string;
};

type CalendarMode = "solar" | "lunar";

type SolarDateTime = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

type LunarDateState = {
  year: number;
  month: number;
  day: number;
  leap: boolean;
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function parseIsoLocal(iso: string): SolarDateTime {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || "");
  if (m) {
    return {
      year: Number(m[1]),
      month: Number(m[2]),
      day: Number(m[3]),
      hour: Number(m[4]),
      minute: Number(m[5]),
    };
  }
  const now = new Date();
  now.setMonth(now.getMonth() + 3);
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: Math.min(18, daysInMonth(now.getFullYear(), now.getMonth() + 1)),
    hour: 9,
    minute: 0,
  };
}

function toIsoLocal(p: SolarDateTime): string {
  const maxDay = daysInMonth(p.year, p.month);
  const safeDay = Math.max(1, Math.min(maxDay, p.day));
  return `${p.year}-${pad2(p.month)}-${pad2(safeDay)}T${pad2(p.hour)}:${pad2(p.minute)}`;
}

function WheelColumn({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: WheelItem[];
  value: string;
  onChange: (next: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const suppressScrollRef = useRef(true);
  const scrollTimerRef = useRef<number | null>(null);
  const valueRef = useRef(value);
  const itemsRef = useRef(items);
  const onChangeRef = useRef(onChange);
  const foundIndex = items.findIndex((item) => item.value === value);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;

  useEffect(() => {
    valueRef.current = value;
    itemsRef.current = items;
    onChangeRef.current = onChange;
  }, [value, items, onChange]);

  // Đặt vị trí ban đầu tức thì (không kích hoạt onScroll làm nhảy về mục đầu)
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = currentIndex * ITEM_H;
    suppressScrollRef.current = true;
    if (!initializedRef.current) {
      el.scrollTop = targetTop;
      initializedRef.current = true;
      window.requestAnimationFrame(() => {
        suppressScrollRef.current = false;
      });
    } else if (Math.abs(el.scrollTop - targetTop) > 2) {
      // Đặt vị trí tức thì khi đổi giá trị từ bên ngoài (vd. chuyển Dương lịch ↔ Âm lịch) để tránh onScroll đọc nhầm vị trí giữa chừng
      el.scrollTop = targetTop;
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        suppressScrollRef.current = false;
      }, 80);
    } else {
      suppressScrollRef.current = false;
    }
  }, [currentIndex]);

  // Lắng nghe wheel ở chế độ passive: false để ngăn cuộn trang nền mà không gây cảnh báo console
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (Math.abs(e.deltaY) < 4) return;
      const list = itemsRef.current;
      const curIdx = Math.max(0, list.findIndex((item) => item.value === valueRef.current));
      const nextIdx = Math.max(0, Math.min(list.length - 1, curIdx + (e.deltaY > 0 ? 1 : -1)));
      if (nextIdx !== curIdx && list[nextIdx]) {
        onChangeRef.current(list[nextIdx].value);
      }
    };
    wrap.addEventListener("wheel", handleWheel, { passive: false });
    return () => wrap.removeEventListener("wheel", handleWheel);
  }, []);

  useEffect(() => () => {
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
  }, []);

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <span className="mb-1 whitespace-nowrap text-[13px] font-medium text-[var(--studio-muted)]">
        {label}
      </span>
      <div
        ref={wrapRef}
        className="w-full rounded-[10px] border border-[var(--studio-line)] bg-[var(--studio-input)] select-none"
        style={{
          height: ITEM_H * 3,
          minHeight: ITEM_H * 3,
          maxHeight: ITEM_H * 3,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Vạch tâm chọn tinh tế */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2 rounded-[7px] border border-[var(--studio-line)] bg-[var(--studio-hover)]"
          style={{ height: ITEM_H }}
        />
        <div
          ref={listRef}
          role="listbox"
          aria-label={label}
          className="no-scrollbar"
          style={{ height: "100%", overflowY: "auto", scrollSnapType: "y mandatory", overflowAnchor: "none" }}
          onScroll={(e) => {
            if (suppressScrollRef.current) return;
            const idx = Math.round(e.currentTarget.scrollTop / ITEM_H);
            const clamped = Math.max(0, Math.min(items.length - 1, idx));
            const picked = items[clamped];
            if (picked && picked.value !== value) {
              onChange(picked.value);
            }
          }}
        >
          <div style={{ height: ITEM_H, minHeight: ITEM_H }} aria-hidden="true" />
          {items.map((item) => {
            const selected = item.value === value;
            return (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onChange(item.value)}
                style={{ height: ITEM_H, minHeight: ITEM_H, scrollSnapAlign: "center" }}
                className={`flex w-full cursor-pointer items-center justify-center whitespace-nowrap text-[13.5px] sm:text-[15px] tabular-nums transition-colors ${
                  selected
                    ? "font-semibold text-[var(--studio-ink)]"
                    : "font-normal text-[var(--studio-muted)] opacity-65 hover:opacity-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div style={{ height: ITEM_H, minHeight: ITEM_H }} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export function WheelTimePicker({
  value,
  embedded = false,
  onPreview,
  onCommit,
  onCancel,
}: {
  value: string;
  embedded?: boolean;
  onPreview?: (iso: string) => void;
  onCommit: (iso: string) => void;
  onCancel: () => void;
}) {
  const initial = useMemo(() => parseIsoLocal(value), [value]);
  const initialLunar = useMemo(
    () => solarToLunarInfo(initial.year, initial.month, initial.day),
    [initial.year, initial.month, initial.day]
  );

  const [calendarMode, setCalendarMode] = useState<CalendarMode>("solar");
  const [draft, setDraft] = useState<SolarDateTime>(initial);
  const [lunarDraft, setLunarDraft] = useState<LunarDateState>(() => ({
    year: initialLunar.year,
    month: initialLunar.month,
    day: initialLunar.day,
    leap: initialLunar.leap,
  }));
  const draftRef = useRef<SolarDateTime>(draft);
  const lunarDraftRef = useRef<LunarDateState>(lunarDraft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  useEffect(() => {
    lunarDraftRef.current = lunarDraft;
  }, [lunarDraft]);

  const currentSolarInfo = useMemo(
    () => solarToLunarInfo(draft.year, draft.month, draft.day),
    [draft.year, draft.month, draft.day]
  );

  const activeLunarYear = calendarMode === "lunar" ? lunarDraft.year : currentSolarInfo.year;

  const yearItems = useMemo<WheelItem[]>(() => {
    const currentYear = new Date().getFullYear();
    const start = Math.min(currentYear - 1, initial.year, activeLunarYear);
    const end = Math.max(currentYear + 5, initial.year, activeLunarYear);
    const list: WheelItem[] = [];
    for (let y = start; y <= end; y++) {
      list.push({ value: String(y), label: String(y) });
    }
    return list;
  }, [initial.year, activeLunarYear]);

  const solarMonthItems = useMemo<WheelItem[]>(
    () => Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: pad2(i + 1) })),
    []
  );

  const lunarLeapMonth = useMemo(
    () => getLunarLeapMonth(lunarDraft.year),
    [lunarDraft.year]
  );

  const lunarMonthItems = useMemo<WheelItem[]>(() => {
    const list: WheelItem[] = [];
    for (let m = 1; m <= 12; m++) {
      list.push({ value: String(m), label: pad2(m) });
      if (lunarLeapMonth === m) {
        list.push({ value: `${m}L`, label: `${pad2(m)}*` });
      }
    }
    return list;
  }, [lunarLeapMonth]);

  const maxSolarDay = daysInMonth(draft.year, draft.month);
  const maxLunarDay = useMemo(
    () => lunarMonthDays(lunarDraft.year, lunarDraft.month, lunarDraft.leap),
    [lunarDraft.year, lunarDraft.month, lunarDraft.leap]
  );

  const dayItems = useMemo<WheelItem[]>(() => {
    const count = calendarMode === "lunar" ? maxLunarDay : maxSolarDay;
    return Array.from({ length: count }, (_, i) => ({ value: String(i + 1), label: pad2(i + 1) }));
  }, [calendarMode, maxLunarDay, maxSolarDay]);

  const hourItems = useMemo<WheelItem[]>(
    () => Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: pad2(i) })),
    []
  );

  const minuteItems = useMemo<WheelItem[]>(() => {
    const base = Array.from({ length: 12 }, (_, i) => i * 5);
    if (!base.includes(initial.minute)) base.push(initial.minute);
    return base
      .sort((a, b) => a - b)
      .map((m) => ({ value: String(m), label: pad2(m) }));
  }, [initial.minute]);

  useEffect(() => {
    if (embedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [embedded, onCancel]);

  function switchMode(nextMode: CalendarMode) {
    if (nextMode === calendarMode) return;
    if (nextMode === "lunar") {
      const cur = draftRef.current;
      const info = solarToLunarInfo(cur.year, cur.month, cur.day);
      const nextLunar: LunarDateState = {
        year: info.year,
        month: info.month,
        day: info.day,
        leap: info.leap,
      };
      lunarDraftRef.current = nextLunar;
      setLunarDraft(nextLunar);
    }
    setCalendarMode(nextMode);
  }

  function updateSolar(patch: Partial<SolarDateTime>) {
    const next = { ...draftRef.current, ...patch };
    const safeMax = daysInMonth(next.year, next.month);
    if (next.day > safeMax) next.day = safeMax;
    draftRef.current = next;
    setDraft(next);
    onPreview?.(toIsoLocal(next));
  }

  function updateLunar(patch: Partial<LunarDateState>) {
    const next: LunarDateState = { ...lunarDraftRef.current, ...patch };
    if (next.leap && getLunarLeapMonth(next.year) !== next.month) {
      next.leap = false;
    }
    const safeMax = lunarMonthDays(next.year, next.month, next.leap);
    if (next.day > safeMax) next.day = safeMax;
    lunarDraftRef.current = next;
    setLunarDraft(next);
    const converted = lunarToSolarDate(next.day, next.month, next.year, next.leap);
    if (converted) {
      const nextSolar: SolarDateTime = {
        ...draftRef.current,
        year: converted.year,
        month: converted.month,
        day: converted.day,
      };
      draftRef.current = nextSolar;
      setDraft(nextSolar);
      onPreview?.(toIsoLocal(nextSolar));
    }
  }

  const dayValue = String(calendarMode === "lunar" ? lunarDraft.day : draft.day);
  const monthValue =
    calendarMode === "lunar"
      ? lunarDraft.leap && lunarLeapMonth === lunarDraft.month
        ? `${lunarDraft.month}L`
        : String(lunarDraft.month)
      : String(draft.month);
  const yearValue = String(calendarMode === "lunar" ? lunarDraft.year : draft.year);

  return (
    <div
      role={embedded ? "group" : "dialog"}
      aria-label="Chỉnh ngày và giờ cưới"
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="w-full max-w-[min(calc(100vw-24px),360px)] max-h-[calc(100%-16px)] overflow-y-auto overflow-x-hidden rounded-[16px] border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-3 sm:p-4 text-[var(--studio-ink)] shadow-2xl"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-tight">Ngày &amp; giờ {embedded ? "buổi lễ" : "lễ chính"}</p>
          <p className="mt-0.5 text-[13px] text-[var(--studio-muted)]">
            {calendarMode === "lunar" && lunarLeapMonth ? "* là tháng nhuận" : "Lướt chuột hoặc kéo lên xuống để chỉnh"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Đóng"
          onClick={onCancel}
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[17px] text-[var(--studio-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
        >
          ×
        </button>
      </div>

      <div
        role="group"
        aria-label="Chế độ lịch"
        className="mb-3 grid grid-cols-2 gap-1 rounded-[10px] border border-[var(--studio-line)] bg-[var(--studio-input)] p-1"
      >
        <button
          type="button"
          aria-pressed={calendarMode === "solar"}
          onClick={() => switchMode("solar")}
          className={`min-h-[32px] cursor-pointer rounded-[7px] px-2 text-[13px] transition-colors ${
            calendarMode === "solar"
              ? "bg-[var(--studio-ink)] font-medium text-[var(--studio-bg)]"
              : "text-[var(--studio-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
          }`}
        >
          Dương lịch
        </button>
        <button
          type="button"
          aria-pressed={calendarMode === "lunar"}
          onClick={() => switchMode("lunar")}
          className={`min-h-[32px] cursor-pointer rounded-[7px] px-2 text-[13px] transition-colors ${
            calendarMode === "lunar"
              ? "bg-[var(--studio-ink)] font-medium text-[var(--studio-bg)]"
              : "text-[var(--studio-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
          }`}
        >
          Âm lịch
        </button>
      </div>

      <div className="flex min-w-0 items-start gap-1 sm:gap-1.5">
        <WheelColumn
          key={calendarMode + "-day"}
          label="Ngày"
          items={dayItems}
          value={dayValue}
          onChange={(val) => {
            const nextDay = Number(val);
            if (calendarMode === "lunar") updateLunar({ day: nextDay });
            else updateSolar({ day: nextDay });
          }}
        />
        {/* Tháng 6 dương và tháng 5 nhuận cùng chỉ số. Tạo lại cột để trình duyệt
            không giữ điểm cuộn trên nút tháng 6 khi chèn tháng nhuận. */}
        <WheelColumn
          key={calendarMode === "lunar" ? "lunar-" + lunarLeapMonth : "solar"}
          label="Tháng"
          items={calendarMode === "lunar" ? lunarMonthItems : solarMonthItems}
          value={monthValue}
          onChange={(val) => {
            if (calendarMode === "lunar") {
              const leap = val.endsWith("L");
              const month = Number(leap ? val.slice(0, -1) : val);
              updateLunar({ month, leap });
            } else {
              updateSolar({ month: Number(val) });
            }
          }}
        />
        <WheelColumn
          label="Năm"
          items={yearItems}
          value={yearValue}
          onChange={(val) => {
            const nextYear = Number(val);
            if (calendarMode === "lunar") updateLunar({ year: nextYear });
            else updateSolar({ year: nextYear });
          }}
        />
        <span
          aria-hidden="true"
          className="mt-9 shrink-0 px-0.5 text-[14px] text-[var(--studio-muted)]"
        >
          ·
        </span>
        <WheelColumn
          label="Giờ"
          items={hourItems}
          value={String(draft.hour)}
          onChange={(val) => updateSolar({ hour: Number(val) })}
        />
        <WheelColumn
          label="Phút"
          items={minuteItems}
          value={String(draft.minute)}
          onChange={(val) => updateSolar({ minute: Number(val) })}
        />
      </div>

      <div
        aria-live="polite"
        className="mt-2.5 rounded-[8px] border border-[var(--studio-line)] bg-[var(--studio-input)] px-2.5 py-1.5 text-[13px] text-[var(--studio-muted)]"
      >
        {calendarMode === "solar"
          ? `Âm lịch: ${currentSolarInfo.text || "—"}`
          : `Dương lịch: ${pad2(draft.day)}/${pad2(draft.month)}/${draft.year}`}
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 border-t border-[var(--studio-line)] pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-8 cursor-pointer items-center rounded-full px-3 text-[13px] text-[var(--studio-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
        >
          Huỷ
        </button>
        <button
          type="button"
          onClick={() => onCommit(toIsoLocal(draft))}
          className="inline-flex h-8 cursor-pointer items-center rounded-full bg-[var(--studio-ink)] px-4 text-[13px] font-medium text-[var(--studio-bg)] transition-opacity hover:opacity-90"
        >
          Áp dụng
        </button>
      </div>
    </div>
  );
}

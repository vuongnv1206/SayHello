"use client";

import { useId, useRef, useState } from "react";
import { Popover as RadixPopover } from "radix-ui";

const MONTHS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
  "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
];
const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const TIME_PRESETS = ["08:00", "08:30", "09:00", "10:30", "11:00", "11:30", "17:00", "17:30", "18:00", "18:30"];

type ParsedDateTime = { y: number; m: number; d: number; hh: number; mm: number };

function parseIsoDate(iso: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 ? { y, m: mo, d } : null;
}

function parseIsoDateTime(value: string): ParsedDateTime | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value.trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]), hh = Number(m[4]), mm = Number(m[5]);
  return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && hh <= 23 && mm <= 59 ? { y, m: mo, d, hh, mm } : null;
}

function parseInputDateTime(raw: string): string | null {
  const trimmed = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/.exec(trimmed);
  if (iso) {
    const c = `${iso[1]}-${iso[2]}-${iso[3]}T${iso[4]}:${iso[5]}`;
    return parseIsoDateTime(c) ? c : null;
  }
  const vi = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s*[·\-]\s*|\s+)(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (vi) {
    const c = `${vi[3]}-${vi[2].padStart(2, "0")}-${vi[1].padStart(2, "0")}T${vi[4].padStart(2, "0")}:${vi[5]}`;
    return parseIsoDateTime(c) ? c : null;
  }
  return null;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
export const toIsoDate = (y: number, m: number, d: number) => `${y}-${pad2(m)}-${pad2(d)}`;
const toIsoDateTime = (y: number, m: number, d: number, hh: number, mm: number) => `${toIsoDate(y, m, d)}T${pad2(hh)}:${pad2(mm)}`;

export function formatViDate(iso: string) {
  const p = parseIsoDate(iso);
  return p ? `${p.d} tháng ${p.m}, ${p.y}` : "";
}

function formatDateTimeDisplay(value: string) {
  const p = parseIsoDateTime(value);
  return p ? `${pad2(p.d)}/${pad2(p.m)}/${p.y} · ${pad2(p.hh)}:${pad2(p.mm)}` : "";
}

function CalendarGrid({
  view,
  todayIso,
  selectedY,
  selectedM,
  selectedD,
  hasSelection,
  onShiftMonth,
  onPickDate,
}: {
  view: { y: number; m: number };
  todayIso: string;
  selectedY: number;
  selectedM: number;
  selectedD: number;
  hasSelection: boolean;
  onShiftMonth: (delta: number) => void;
  onPickDate: (y: number, m: number, d: number) => void;
}) {
  const firstWeekday = (new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-1.5">
        <button type="button" aria-label="Tháng trước" onClick={() => onShiftMonth(-1)} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-ink transition-colors hover:border-line-strong hover:bg-elevated">‹</button>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="font-[family-name:var(--font-serif)] text-[17px] font-medium whitespace-nowrap text-ink">{MONTHS[view.m - 1]}</span>
          <div className="flex items-center rounded-[6px] border border-line bg-subtle px-1 py-0.5 text-[13px] font-medium text-accent tabular-nums">
            <button type="button" aria-label="Năm trước" onClick={() => onShiftMonth(-12)} className="inline-flex h-8 w-6 cursor-pointer items-center justify-center text-base text-ink-muted hover:text-ink">‹</button>
            <span className="px-1">{view.y}</span>
            <button type="button" aria-label="Năm sau" onClick={() => onShiftMonth(12)} className="inline-flex h-8 w-6 cursor-pointer items-center justify-center text-base text-ink-muted hover:text-ink">›</button>
          </div>
        </div>
        <button type="button" aria-label="Tháng sau" onClick={() => onShiftMonth(1)} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-ink transition-colors hover:border-line-strong hover:bg-elevated">›</button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-medium text-ink-muted">
        {WEEKDAYS.map((day) => <span key={day} className="py-1">{day}</span>)}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1 tabular-nums">
        {Array.from({ length: firstWeekday }, (_, idx) => <span key={`pad-${idx}`} aria-hidden="true" />)}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const day = idx + 1;
          const dayIso = toIsoDate(view.y, view.m, day);
          const isSelected = Boolean(hasSelection && selectedY === view.y && selectedM === view.m && selectedD === day);
          const isToday = dayIso === todayIso;
          return (
            <button
              key={dayIso}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onPickDate(view.y, view.m, day)}
              className={`flex h-9 w-full cursor-pointer items-center justify-center rounded-[6px] text-[13.5px] transition-colors ${
                isSelected
                  ? "bg-accent font-semibold text-accent-ink"
                  : isToday
                    ? "border border-line-strong bg-accent-soft font-medium text-ink hover:bg-accent/15"
                    : "text-ink hover:bg-subtle"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function WeddingDatePicker({ value, onChange, label = "Ngày cưới" }: { value: string; onChange: (next: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const parsed = parseIsoDate(value);
  const [todayIso, setTodayIso] = useState("");
  const [view, setView] = useState(() => ({ y: parsed?.y ?? 2027, m: parsed?.m ?? 10 }));
  const labelId = useId();

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      const now = new Date();
      setTodayIso(toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate()));
      setView(parsed ? { y: parsed.y, m: parsed.m } : { y: now.getFullYear(), m: now.getMonth() + 1 });
    }
    setOpen(nextOpen);
  }

  const shiftMonth = (delta: number) => setView((prev) => {
    const total = prev.y * 12 + (prev.m - 1) + delta;
    return { y: Math.floor(total / 12), m: ((total % 12) + 12) % 12 + 1 };
  });

  const display = formatViDate(value);

  return (
    <RadixPopover.Root open={open} onOpenChange={handleOpenChange}>
      <div className="relative flex min-w-0 flex-1 flex-col gap-1.5">
        <span id={labelId} className="text-[13px] font-medium text-ink-muted">{label}</span>
        <RadixPopover.Anchor asChild>
          <div className="flex min-h-[48px] items-center rounded-[8px] border border-line bg-[var(--surface-input)] transition-colors duration-150 hover:border-line-strong focus-within:border-accent focus-within:bg-[var(--surface-input-focus)] focus-within:ring-2 focus-within:ring-[var(--accent-ring)]">
            <RadixPopover.Trigger asChild>
              <button type="button" aria-labelledby={labelId} className="group flex min-h-[46px] flex-1 cursor-pointer items-center justify-between gap-2 px-3.5 text-left text-[16px] sm:text-[15px] focus:outline-none">
                <span className={display ? "text-ink" : "text-ink-soft"}>{display || "Chọn ngày cưới"}</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px] shrink-0 text-ink-muted transition-colors group-hover:text-ink">
                  <rect x="2.5" y="4" width="15" height="13.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M6.5 2.25V5.25M13.5 2.25V5.25M2.5 8H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </RadixPopover.Trigger>
            {value && (
              <button type="button" aria-label="Xoá ngày cưới" onClick={() => onChange("")} className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink">
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4"><path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
            )}
          </div>
        </RadixPopover.Anchor>
      </div>
      <RadixPopover.Portal>
        <RadixPopover.Content
          sideOffset={8}
          collisionPadding={12}
          align="end"
          aria-label="Chọn ngày cưới"
          className="z-[60] w-[300px] max-w-[calc(100vw-24px)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain rounded-[10px] border border-line bg-elevated p-2 sm:p-4 text-ink shadow-[var(--shadow-card)] outline-none"
        >
          <CalendarGrid view={view} todayIso={todayIso} selectedY={parsed?.y ?? view.y} selectedM={parsed?.m ?? view.m} selectedD={parsed?.d ?? 1} hasSelection={Boolean(parsed)} onShiftMonth={shiftMonth} onPickDate={(y, m, d) => { onChange(toIsoDate(y, m, d)); setOpen(false); }} />
          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13px]">
            <button type="button" onClick={() => { onChange(""); setOpen(false); }} className="min-h-[36px] cursor-pointer rounded-[6px] px-3 text-ink-muted transition-colors hover:bg-subtle hover:text-ink">Xoá ngày</button>
            <button type="button" onClick={() => { const now = new Date(); onChange(toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())); setOpen(false); }} className="min-h-[36px] cursor-pointer rounded-[6px] px-3 font-medium text-accent transition-colors hover:bg-accent-soft">Hôm nay</button>
          </div>
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}

export function WeddingDateTimePicker({ id, value, onChange, required = false }: { id: string; value: string; onChange: (next: string) => void; required?: boolean }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const parsed = parseIsoDateTime(value);
  const [todayIso, setTodayIso] = useState("");
  const [view, setView] = useState(() => ({ y: parsed?.y ?? 2027, m: parsed?.m ?? 10 }));
  const inputRef = useRef<HTMLInputElement>(null);

  function openPopover() {
    const now = new Date();
    setTodayIso(toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate()));
    setView(parsed ? { y: parsed.y, m: parsed.m } : { y: now.getFullYear(), m: now.getMonth() + 1 });
    setOpen(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) openPopover();
    else setOpen(false);
  }

  function shiftMonth(delta: number) {
    setView((prev) => {
      const total = prev.y * 12 + (prev.m - 1) + delta;
      return { y: Math.floor(total / 12), m: ((total % 12) + 12) % 12 + 1 };
    });
  }

  const activeY = parsed?.y ?? view.y, activeM = parsed?.m ?? view.m, activeD = parsed?.d ?? 1, activeHH = parsed?.hh ?? 11, activeMM = parsed?.mm ?? 0;
  const pickDate = (y: number, m: number, d: number) => { setDraft(null); onChange(toIsoDateTime(y, m, d, activeHH, activeMM)); };
  const pickTime = (hh: number, mm: number) => {
    setDraft(null);
    if (parsed) onChange(toIsoDateTime(parsed.y, parsed.m, parsed.d, hh, mm));
    else { const now = new Date(); onChange(toIsoDateTime(view.y || now.getFullYear(), view.m || now.getMonth() + 1, 15, hh, mm)); }
  };
  const stepTime = (kind: "h" | "m", delta: number) => kind === "h" ? pickTime((activeHH + delta + 24) % 24, activeMM) : pickTime(activeHH, (Math.round(activeMM / 5) * 5 + delta + 60) % 60);
  const timeStr = `${pad2(activeHH)}:${pad2(activeMM)}`;

  return (
    <RadixPopover.Root open={open} onOpenChange={handleOpenChange}>
      <RadixPopover.Anchor asChild>
        <div
          className={`flex min-h-[44px] w-full items-center rounded-[8px] border bg-[var(--surface-input)] transition-colors duration-150 focus-within:border-accent focus-within:bg-[var(--surface-input-focus)] focus-within:ring-2 focus-within:ring-[var(--accent-ring)] ${
            open ? "border-accent ring-2 ring-[var(--accent-ring)]" : "border-line hover:border-line-strong"
          }`}
        >
          <input
            ref={inputRef} id={id} type="text" required={required} value={draft ?? formatDateTimeDisplay(value)} placeholder="dd/mm/yyyy · 17:30" autoComplete="off"
            onClick={() => { if (!open) openPopover(); }}
            onChange={(e) => {
              const raw = e.target.value;
              if (!raw.trim()) { setDraft(null); onChange(""); return; }
              const nextIso = parseInputDateTime(raw);
              if (nextIso) { setDraft(null); onChange(nextIso); } else { setDraft(raw); }
            }}
            onBlur={() => setDraft(null)}
            className="min-h-[42px] min-w-0 flex-1 bg-transparent px-3.5 text-[16px] sm:text-[15px] text-ink placeholder:text-ink-soft tabular-nums focus:outline-none"
          />
          <RadixPopover.Trigger asChild>
            <button type="button" aria-label="Mở lịch chọn ngày và giờ" className="mr-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]">
                <rect x="2.5" y="4" width="15" height="13.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M6.5 2.25V5.25M13.5 2.25V5.25M2.5 8H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </RadixPopover.Trigger>
        </div>
      </RadixPopover.Anchor>
      <RadixPopover.Portal>
        <RadixPopover.Content
          sideOffset={8}
          collisionPadding={12}
          align="start"
          aria-label="Chọn ngày và giờ buổi lễ"
          onOpenAutoFocus={(e) => {
            if (document.activeElement === inputRef.current) e.preventDefault();
          }}
          className="z-[60] w-[min(520px,calc(100vw-24px))] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain rounded-[10px] border border-line bg-elevated p-4 text-ink shadow-[var(--shadow-card)] outline-none"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
            <CalendarGrid view={view} todayIso={todayIso} selectedY={activeY} selectedM={activeM} selectedD={activeD} hasSelection={Boolean(parsed)} onShiftMonth={shiftMonth} onPickDate={pickDate} />
            <div className="flex flex-col justify-between border-t border-line pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[13px] font-medium text-ink-muted">Giờ buổi lễ</span>
                  <span className="rounded-[6px] border border-line bg-subtle px-2 py-0.5 font-mono text-[13px] font-semibold text-ink tabular-nums">{timeStr}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TIME_PRESETS.map((preset) => {
                    const [ph, pm] = preset.split(":").map(Number);
                    const isActive = Boolean(parsed && activeHH === ph && activeMM === pm);
                    return (
                      <button key={preset} type="button" aria-pressed={isActive} onClick={() => pickTime(ph, pm)} className={`min-h-[34px] cursor-pointer rounded-[6px] border font-mono text-[13px] tabular-nums transition-colors ${isActive ? "border-accent bg-accent text-accent-ink font-semibold" : "border-line bg-subtle/60 text-ink-muted hover:border-line-strong hover:text-ink"}`}>{preset}</button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
                <div className="flex items-center justify-between rounded-[6px] border border-line bg-subtle/50 px-1.5 py-1">
                  <button type="button" aria-label="Giảm giờ" onClick={() => stepTime("h", -1)} className="h-7 w-7 cursor-pointer rounded-[6px] text-ink-muted hover:bg-elevated hover:text-ink">−</button>
                  <span className="font-mono text-[13px] font-medium tabular-nums">{pad2(activeHH)}h</span>
                  <button type="button" aria-label="Tăng giờ" onClick={() => stepTime("h", 1)} className="h-7 w-7 cursor-pointer rounded-[6px] text-ink-muted hover:bg-elevated hover:text-ink">+</button>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-line bg-subtle/50 px-1.5 py-1">
                  <button type="button" aria-label="Giảm phút" onClick={() => stepTime("m", -5)} className="h-7 w-7 cursor-pointer rounded-[6px] text-ink-muted hover:bg-elevated hover:text-ink">−</button>
                  <span className="font-mono text-[13px] font-medium tabular-nums">{pad2(activeMM)}p</span>
                  <button type="button" aria-label="Tăng phút" onClick={() => stepTime("m", 5)} className="h-7 w-7 cursor-pointer rounded-[6px] text-ink-muted hover:bg-elevated hover:text-ink">+</button>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3 text-[13px]">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => { setDraft(null); onChange(""); setOpen(false); }} className="min-h-[36px] cursor-pointer rounded-[6px] px-3 text-ink-muted transition-colors hover:bg-subtle hover:text-ink">Xoá</button>
              <button type="button" onClick={() => { const now = new Date(); setView({ y: now.getFullYear(), m: now.getMonth() + 1 }); pickDate(now.getFullYear(), now.getMonth() + 1, now.getDate()); }} className="min-h-[36px] cursor-pointer rounded-[6px] px-3 font-medium text-accent transition-colors hover:bg-accent-soft">Hôm nay</button>
            </div>
            <button type="button" onClick={() => { setOpen(false); inputRef.current?.focus(); }} className="min-h-[36px] cursor-pointer rounded-[6px] bg-accent px-4 font-semibold text-accent-ink transition-colors hover:bg-accent-hover">Xong</button>
          </div>
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}

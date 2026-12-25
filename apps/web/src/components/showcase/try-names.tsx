"use client";

import { useId } from "react";
import { WeddingDatePicker, formatViDate } from "@/components/ui/date-picker";
import { EMPTY_NAMES, hasNames, useNames } from "./names-context";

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
        className="relative flex min-h-[48px] items-center rounded-[6px] border border-line-strong transition-all duration-150 hover:border-accent/60 focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)]"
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
            className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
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
  const { names, set } = useNames();
  const active = hasNames(names);
  const summary = [
    [names.chu.trim(), names.dau.trim()].filter(Boolean).join(" & "),
    formatViDate(names.ngay),
  ].filter(Boolean);

  return (
    <fieldset className="w-full rounded-[14px] border border-line bg-elevated/80 p-5 sm:p-6">
      <legend className="sr-only">Thử tên hai bạn lên thiệp</legend>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-6">
        <div className="lg:w-64 lg:shrink-0">
          <h3 className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-ink">
            Thử ghép tên hai bạn
          </h3>
          <p className="mt-1 text-[14px] leading-snug text-ink-muted" aria-live="polite">
            {active ? (
              <>
                Đang áp dụng: <strong className="font-medium text-accent">{summary.join(" — ")}</strong>
              </>
            ) : (
              "Điền tên chú rể, cô dâu và ngày cưới rồi chạm điện thoại bên dưới."
            )}
          </p>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <TextControl label="Tên chú rể" placeholder="Nhật Minh" value={names.chu} onChange={(chu) => set({ ...names, chu })} />
          <TextControl label="Tên cô dâu" placeholder="Thanh Trúc" value={names.dau} onChange={(dau) => set({ ...names, dau })} />
          <WeddingDatePicker value={names.ngay} onChange={(ngay) => set({ ...names, ngay })} />
        </div>

        {active && (
          <button
            type="button"
            onClick={() => set(EMPTY_NAMES)}
            className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-elevated px-5 text-[14px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink"
          >
            Đặt lại
          </button>
        )}
      </div>
    </fieldset>
  );
}

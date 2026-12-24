"use client";

import type { ReactNode } from "react";
import { field } from "@/components/ui/couple-styles";

export function Select({ id, value, onChange, children }: { id: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <div className="relative">
      <select id={id} className={`${field} appearance-none pr-10`} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[14px] text-accent">▾</span>
    </div>
  );
}

export function Toggle({ title, note, checked, onChange, className }: { title: string; note: string; checked: boolean; onChange: (value: boolean) => void; className: string }) {
  return (
    <label className={`flex cursor-pointer items-center justify-between gap-4 rounded-[6px] border p-4 transition-colors ${checked ? "border-accent/60 bg-accent-soft" : "border-line bg-subtle/50"} ${className}`}>
      <div>
        <p className="text-[15px] font-medium text-ink">{title}</p>
        <p className="text-[13.5px] text-ink-muted">{note}</p>
      </div>
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--accent-primary)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function SectionHeader({ step, id, title, note }: { step: string; id: string; title: string; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-3">
      <div>
        <span className="text-[12px] font-semibold tracking-wider text-accent uppercase">Bước {step}</span>
        <h2 id={id} className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-ink">
          {title}
        </h2>
        {note && <p className="mt-1 text-[13.5px] text-ink-muted">{note}</p>}
      </div>
    </div>
  );
}

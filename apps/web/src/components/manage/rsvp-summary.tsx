"use client";

import { useState } from "react";
import { card, subCard } from "@/components/ui/couple-styles";
import type { breakdown } from "@/lib/guests";

export function RsvpSummary({
  stats,
  tables,
}: {
  stats: { coming: number; declined: number; people: number; wishes: number };
  tables: ReturnType<typeof breakdown> | null;
}) {
  const [tableSize, setTableSize] = useState<6 | 10>(10);
  const numbers: [string, number][] = [
    ["Người xác nhận đến", stats.coming],
    ["Người từ chối", stats.declined],
    ["Tổng khách dự kiến", stats.people],
    ["Lời chúc", stats.wishes],
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Tóm tắt">
        {numbers.map(([name, value]) => (
          <div key={name} className={`${card} relative overflow-hidden !p-4 sm:!p-5`}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-accent/40 via-accent/15 to-transparent" />
            <dd className="font-[family-name:var(--font-serif)] text-[42px] font-medium leading-none text-accent [font-variant-numeric:lining-nums]">
              {value}
            </dd>
            <dt className="mt-2.5 text-[13px] font-medium text-ink-muted">{name}</dt>
          </div>
        ))}
      </dl>

      {tables && stats.people > 0 && (
        <section className={`${card} mt-6`} aria-labelledby="h-mam">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="h-mam" className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-ink">
                Ước tính đặt mâm cỗ
              </h2>
              <p className="mt-1 text-[14px] text-ink-muted">Tính từ các khách đã xác nhận tham dự.</p>
            </div>
            <div className="inline-flex rounded-[6px] border border-line bg-subtle p-1 text-[13px]" role="group" aria-label="Số người mỗi mâm">
              {([6, 10] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={tableSize === size}
                  onClick={() => setTableSize(size)}
                  className={`cursor-pointer rounded-[6px] px-3.5 py-1.5 font-medium transition-colors ${
                    tableSize === size ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {size} người / mâm
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[
              ["Theo buổi lễ", tables.byEvent],
              ["Theo nhóm khách", tables.bySide],
            ].map(([heading, rows]) => (
              <div key={heading as string} className={subCard}>
                <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">{heading as string}</p>
                <ul className="flex flex-col gap-2 text-[14px]">
                  {(rows as [string, number][]).map(([label, count]) => (
                    <li key={label} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-b-0 last:pb-0">
                      <span className="text-ink [overflow-wrap:anywhere]">{label}</span>
                      <span className="shrink-0 tabular-nums text-ink-muted">
                        <strong className="font-semibold text-ink">{count}</strong> khách ·{" "}
                        <strong className="font-semibold text-accent">{Math.ceil(count / tableSize)}</strong> mâm
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

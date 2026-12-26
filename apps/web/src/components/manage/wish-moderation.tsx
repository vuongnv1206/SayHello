"use client";

import { useState } from "react";
import { card, danger, ghost } from "@/components/ui/couple-styles";
import { formatTime, type Wish } from "@/lib/guests";

export function WishModeration({
  wishes,
  busy,
  notice,
  onPrint,
  onToggle,
  onRemove,
}: {
  wishes: Wish[];
  busy: number | null;
  notice: string;
  onPrint: () => void;
  onToggle: (id: number, hidden: boolean) => void;
  onRemove: (id: number) => void;
}) {
  const [doomed, setDoomed] = useState<number | null>(null);
  const visibleCount = wishes.filter((w) => !w.hidden).length;

  return (
    <section className="mt-14" aria-labelledby="h-wish">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="h-wish" className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight sm:text-[34px]">
            Sổ lời chúc
          </h2>
          <p className="mt-2 max-w-xl text-[15px] text-ink-muted">
            Khi bật sổ công khai, chỉ lời chúc đã duyệt mới hiện trên thiệp. Lời gửi riêng chỉ bạn đọc được.
          </p>
        </div>
        {visibleCount > 0 && (
          <button type="button" onClick={onPrint} className={ghost}>
            In sổ lưu bút ({visibleCount})
          </button>
        )}
      </div>
      {notice && (
        <p role="alert" className="mt-3 rounded-[6px] border border-danger-border bg-danger-soft px-4 py-2.5 text-[14px] text-danger">
          {notice}
        </p>
      )}
      {wishes.length === 0 ? (
        <p className={`${card} mt-5 text-[16px] text-ink-muted`}>Chưa có lời chúc nào.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {wishes.map((w) => (
            <li key={w.id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${w.hidden ? "opacity-65" : ""}`}>
              <div className="min-w-0 border-l-2 border-accent/40 pl-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <b className="text-[16px] font-medium text-ink [overflow-wrap:anywhere]">{w.name}</b>
                  {w.hidden && (
                    <span className="rounded-[6px] border border-line-strong bg-white/[0.06] px-2.5 py-0.5 text-[13px] text-ink-muted">
                      {w.consent ? "Chưa công khai" : "Gửi riêng"}
                    </span>
                  )}
                  <span className="text-[13px] text-ink-muted">{formatTime(w.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink [overflow-wrap:anywhere]">{w.message}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                {doomed === w.id ? (
                  <>
                    <button type="button" disabled={busy === w.id} onClick={() => onRemove(w.id)} className={danger} aria-label={`Xác nhận xoá lời chúc của ${w.name}`}>
                      Xác nhận xoá
                    </button>
                    <button type="button" autoFocus onClick={() => setDoomed(null)} className={`${ghost} !min-h-[38px] !px-4 text-[13px]`}>
                      Giữ lại
                    </button>
                  </>
                ) : (
                  <>
                    {w.consent && <button
                      type="button"
                      disabled={busy === w.id}
                      onClick={() => onToggle(w.id, !w.hidden)}
                      className={`${ghost} !min-h-[38px] !px-4 text-[13px] disabled:opacity-60`}
                      aria-label={`${w.hidden ? "Duyệt" : "Ẩn"} lời chúc của ${w.name}`}
                    >
                      {w.hidden ? "Duyệt" : "Ẩn"}
                    </button>}
                    <button type="button" onClick={() => setDoomed(w.id)} className={danger} aria-label={`Xoá vĩnh viễn lời chúc của ${w.name}`}>
                      Xoá vĩnh viễn
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

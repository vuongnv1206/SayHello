import { MAX_MILESTONES, validTime } from "@sayhello/engine/milestones";
import type { Milestone } from "./types";

function formatTime(text: string) {
  const digits = text.replace(/\D/g, "");
  if (/^\d:\d{2}$/.test(text)) return "0" + text;
  if (digits.length === 3) return "0" + digits[0] + ":" + digits.slice(1);
  if (digits.length === 4) return digits.slice(0, 2) + ":" + digits.slice(2);
  return text;
}

export function EventMilestones({ rows, inputClass, onChange }: {
  rows: Milestone[];
  inputClass: string;
  onChange: (next: Milestone[]) => void;
}) {
  const blank = { time: "", label: "" };
  const invalid = rows.some(row => !validTime(row.time) || !row.label.trim());
  function update(index: number, patch: Partial<Milestone>) {
    const next = rows.slice();
    next[index] = { ...(next[index] || blank), ...patch };
    onChange(next);
  }
  return (
    <details className="group text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
        {invalid ? "Kiểm tra mốc giờ" : rows.length ? "Mốc giờ · " + rows.length : "Thêm mốc giờ"}
        <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
      </summary>
      <div className="grid gap-2">
        {(rows.length ? rows : [blank]).map(({ time, label }, i) => (
          <div key={i} className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)_2.5rem] items-center gap-1">
            <input type="text" inputMode="numeric" className={inputClass} placeholder="17:30"
              aria-label={"Giờ hoạt động " + (i + 1)} maxLength={5} value={time}
              onChange={e => update(i, { time: e.target.value })}
              onBlur={() => { if (time !== formatTime(time)) update(i, { time: formatTime(time) }); }} />
            <input className={inputClass} placeholder="Đón khách" maxLength={48}
              aria-label={"Tên hoạt động " + (i + 1)} value={label} onChange={e => update(i, { label: e.target.value })} />
            {rows.length > 0 && <button type="button" className="min-h-11 cursor-pointer text-lg"
              aria-label={"Xóa mốc giờ " + (i + 1)} onClick={() => onChange(rows.filter((_, j) => i !== j))}>×</button>}
          </div>
        ))}
        <p className="text-[13px] text-[var(--studio-muted)]" role="status">
          {invalid ? "Điền giờ từ 00:00 đến 23:59 và tên hoạt động, hoặc xóa dòng chưa dùng."
            : "Thiệp tự sắp xếp theo giờ trong ngày."}
        </p>
        {rows.length > 0 && rows.length < MAX_MILESTONES &&
          <button type="button" disabled={invalid} className="min-h-11 cursor-pointer justify-self-start disabled:opacity-50"
            onClick={() => onChange([...rows, blank])}>Thêm hoạt động</button>}
      </div>
    </details>
  );
}

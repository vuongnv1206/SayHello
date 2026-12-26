"use client";

import { useState } from "react";
import { card, field, label, ghost } from "@/components/ui/couple-styles";
import { Checkbox } from "@/components/ui/form-controls";

type Memory = { photo?: number; date: string; title: string; text: string };
export type VowsCopy = {
  story: Memory[];
  dressCode: string;
  dressColors: string[];
  privateNote: string;
  program?: string;
  tips?: string;
  deadline?: string;
  contacts?: string;
  paperInvite?: boolean;
  stays?: string;
  travel?: string;
};
export const blankVows: VowsCopy = { story: [], dressCode: "", dressColors: [], privateNote: "" };

const editorialNames = new Map([
  ["everafter", "eCard Demo"],
  ["ecardgarden", "eCard Botanical"],
  ["alwaysus", "Always Us"],
  ["omniweb", "OMNIWEB Japanese"],
  ["kappan", "Kappan"],
  ["a-good-day", "A Good Day"],
  ["papercloud", "Papercloud"],
  ["herbier", "Herbier"],
  ["chi-hong", "Chỉ Hồng Se Duyên"],
  ["moc-ban", "Mộc Bản Trao Duyên"],
  ["sao-roi", "Sao Rơi Đúng Hẹn"],
  ["trang-non", "Trăng Non Hẹn Rằm"],
  ["but-nghien", "Bút Nghiên Thảo Ước"],
  ["gam-son", "Gấm Son Thêu Hỷ"],
  ["vows", "VOWS"],
  ["hiyori-a", "Hiyori A"],
  ["lanna", "Lanna"],
  ["jardim", "Jardim"],
  ["korean", "Korean"],
  ["hiyori-b", "Hiyori B"],
  ["exhibit", "Exhibit"],
  ["botanical-pressed-wildflower", "Hoa Đồng Nội"],
  ["wild-stems", "Wild Stems"],
  ["heritage", "Heritage"],
  ["stitch", "Stitch"],
  ["starlit", "Đêm Sao"],
  ["hiyori-winter", "Mùa Đông"],
  ["xitie-chinese", "Song Hỷ"],
]);
export const hasEditorialFields = (theme: string) => editorialNames.has(theme);

function parsePipeRows(raw: string | undefined, cols: number): string[][] {
  if (!raw?.trim()) return [];
  return raw
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, 12)
    .map((line) => {
      const parts = line.split("|").map((s) => s.trim());
      return Array.from({ length: cols }, (_, i) => parts[i] || "");
    });
}

function serializePipeRows(rows: string[][]): string {
  return rows
    .map((cols) => {
      const cleaned = cols.map((c) => c.replace(/\|/g, "/").trim());
      while (cleaned.length > 0 && !cleaned[cleaned.length - 1]) cleaned.pop();
      return cleaned.join(" | ");
    })
    .filter(Boolean)
    .join("\n");
}

function StructuredRowsField({
  title,
  value,
  placeholders,
  addLabel,
  onChange,
}: {
  title: string;
  value?: string;
  placeholders: string[];
  addLabel: string;
  onChange: (next: string) => void;
}) {
  const [extraEmpty, setExtraEmpty] = useState(0);
  const parsedRows = parsePipeRows(value, placeholders.length);
  const rows = [
    ...parsedRows,
    ...Array.from({ length: Math.min(extraEmpty, Math.max(0, 12 - parsedRows.length)) }, () =>
      placeholders.map(() => "")
    ),
  ];

  function updateRow(idx: number, colIdx: number, nextVal: string) {
    const nextRows = rows.map((r, i) => (i === idx ? r.map((c, j) => (j === colIdx ? nextVal : c)) : r));
    const nonEmptyCount = nextRows.filter((cols) => cols.some((c) => c.trim())).length;
    setExtraEmpty(Math.max(0, nextRows.length - nonEmptyCount));
    onChange(serializePipeRows(nextRows));
  }

  function addRow() {
    if (rows.length >= 12) return;
    setExtraEmpty((n) => n + 1);
  }

  function removeRow(idx: number) {
    const nextRows = rows.filter((_, i) => i !== idx);
    const nonEmptyCount = nextRows.filter((cols) => cols.some((c) => c.trim())).length;
    setExtraEmpty(Math.max(0, nextRows.length - nonEmptyCount));
    onChange(serializePipeRows(nextRows));
  }

  const visibleRows = rows;

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={`${label} !mb-0`}>{title}</p>
        {visibleRows.length < 12 && (
          <button
            type="button"
            onClick={addRow}
            className={`${ghost} !min-h-[34px] !px-3 text-[13px]`}
          >
            + {addLabel}
          </button>
        )}
      </div>
      {visibleRows.length === 0 ? (
        <p className="text-[13px] text-ink-soft">Chưa thêm mục nào. Bỏ trống thì thiệp tự ẩn mục này.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleRows.map((cols, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              {placeholders.map((ph, colIdx) => (
                <input
                  key={colIdx}
                  value={cols[colIdx]}
                  placeholder={ph}
                  onChange={(e) => updateRow(i, colIdx, e.target.value)}
                  className={`${field} !min-h-[42px] min-w-[110px] flex-1 text-[14px] ${colIdx === 0 && placeholders.length >= 2 ? "sm:max-w-[160px]" : ""}`}
                />
              ))}
              <button
                type="button"
                aria-label={`Xoá dòng ${i + 1}`}
                onClick={() => removeRow(i)}
                className="inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line text-[16px] text-ink-muted hover:border-danger-border hover:text-danger"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function VowsFields({ value, onChange, theme }: { theme: string; value: VowsCopy; onChange: (v: VowsCopy) => void }) {
  const botanical = ["botanical-pressed-wildflower", "wild-stems"].includes(theme);
  const exhibit = theme === "exhibit";
  const set = (fields: Partial<VowsCopy>) => onChange({ ...value, ...fields });
  const memory = (i: number, patch: Partial<Memory>) => set({ story: value.story.map((row, j) => (i === j ? { ...row, ...patch } : row)) });

  const hasData = Boolean(
    value.stays ||
      value.travel ||
      value.program ||
      value.tips ||
      value.deadline ||
      value.contacts ||
      value.paperInvite ||
      value.story.length ||
      value.dressCode ||
      value.dressColors.length ||
      value.privateNote
  );

  return (
    <section className={card} aria-labelledby="vows-heading">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 id="vows-heading" className="text-[19px] font-semibold text-ink">
              Trang riêng của {editorialNames.get(theme)}
            </h2>
            <p className="mt-1 text-[13.5px] text-ink-muted">Không bắt buộc. Thiệp chỉ hiện những mục đã điền.</p>
          </div>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
            {hasData ? "Đã điền" : "Tuỳ chọn"}
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </summary>

        <div className="mt-2">
          {botanical && (
            <>
              <StructuredRowsField
                title="Nơi lưu trú (tối đa 12 nơi)"
                value={value.stays}
                placeholders={["Tên nơi ở", "Địa chỉ / ghi chú", "Liên kết https:// (tuỳ chọn)"]}
                addLabel="Thêm nơi ở"
                onChange={(stays) => set({ stays })}
              />
              <StructuredRowsField
                title="Hướng dẫn đi lại (tối đa 12 mục)"
                value={value.travel}
                placeholders={["Phương tiện", "Giờ / hướng dẫn"]}
                addLabel="Thêm hướng dẫn"
                onChange={(travel) => set({ travel })}
              />
            </>
          )}

          {!botanical && (
            <>
              <StructuredRowsField
                title="Sau giờ lễ chính (tối đa 12 hoạt động)"
                value={value.program}
                placeholders={["18:30", "Hoạt động", "Ghi chú"]}
                addLabel="Thêm hoạt động"
                onChange={(program) => set({ program })}
              />
              <StructuredRowsField
                title="Lưu ý cho khách (tối đa 12 mục)"
                value={value.tips}
                placeholders={["Chủ đề (vd: Gửi xe)", "Chi tiết"]}
                addLabel="Thêm lưu ý"
                onChange={(tips) => set({ tips })}
              />
              <label className={`${label} mt-5 block`}>
                Lời nhắc hạn hồi âm
                <input className={field} maxLength={150} value={value.deadline || ""} onChange={(e) => set({ deadline: e.target.value })} placeholder="Vui lòng hồi âm trước ngày 15/10" />
              </label>
            </>
          )}

          {(theme === "vows" || exhibit || theme === "stitch" || theme === "starlit" || theme === "korean") && (
            <>
              <div className="mt-4">
                <Checkbox checked={!!value.paperInvite} onChange={(checked) => set({ paperInvite: checked })}>
                  Hỏi khách có muốn nhận thiệp giấy khi hồi âm
                </Checkbox>
              </div>
              <StructuredRowsField
                title="Liên hệ cuối thiệp"
                value={value.contacts}
                placeholders={["Tên (vd: Cô dâu)", "SĐT / Zalo / Facebook"]}
                addLabel="Thêm liên hệ"
                onChange={(contacts) => set({ contacts })}
              />
              <p className="mt-1.5 text-[13px] text-ink-muted">Chỉ nhập thông tin bạn đồng ý chia sẻ với mọi người có liên kết.</p>
            </>
          )}

          <div className="mt-6 border-t border-line pt-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-ink">Chuyện chúng mình</h3>
              {value.story.length < 6 && (
                <button type="button" className={`${ghost} !min-h-[34px] !px-3 text-[13px]`} onClick={() => set({ story: [...value.story, { date: "", title: "", text: "" }] })}>
                  + Thêm kỷ niệm
                </button>
              )}
            </div>
            {value.story.map((row, i) => (
              <fieldset className="mt-3 grid gap-3 rounded-[6px] border border-line bg-subtle/40 p-3.5" key={i}>
                <div className="flex items-center justify-between">
                  <legend className="text-[13px] font-semibold text-accent">Mốc {i + 1}</legend>
                  <button type="button" className="cursor-pointer text-[13px] text-danger hover:underline" onClick={() => set({ story: value.story.filter((_, j) => j !== i) })}>
                    Bỏ mốc
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={label}>
                    Năm hoặc tháng.năm
                    <input className={field} placeholder="2024.09" maxLength={7} value={row.date} onChange={(e) => memory(i, { date: e.target.value })} />
                  </label>
                  <label className={label}>
                    Tiêu đề
                    <input className={field} maxLength={64} value={row.title} onChange={(e) => memory(i, { title: e.target.value })} placeholder="Lần đầu gặp nhau" />
                  </label>
                </div>
                {theme === "vows" && (
                  <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-ink-muted">
                    <span>Ảnh kèm từ album:</span>
                    <button type="button" className={`${ghost} !min-h-[34px] !px-3 text-[13px]`} onClick={() => memory(i, { photo: row.photo && row.photo > 1 ? row.photo - 1 : undefined })}>−</button>
                    <span className="min-w-[68px] text-center font-medium text-ink tabular-nums">{row.photo ? `Ảnh #${row.photo}` : "Không gắn"}</span>
                    <button type="button" className={`${ghost} !min-h-[34px] !px-3 text-[13px]`} onClick={() => memory(i, { photo: Math.min(20, (row.photo || 0) + 1) })}>+</button>
                  </div>
                )}
                <label className={label}>
                  Kỷ niệm
                  <textarea className={`${field} py-3`} rows={2} maxLength={300} value={row.text} onChange={(e) => memory(i, { text: e.target.value })} />
                </label>
              </fieldset>
            ))}
          </div>

          {!exhibit && !botanical && (
            <>
              <label className={`${label} mt-6 block`}>
                Gợi ý trang phục
                <input className={field} maxLength={200} value={value.dressCode} onChange={(e) => set({ dressCode: e.target.value })} placeholder="Tông kem, be hoặc xanh lá dịu" />
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {value.dressColors.map((hex, i) => (
                  <label key={i} className="inline-flex items-center gap-2 rounded-[6px] border border-line bg-subtle/50 px-2.5 py-1.5 text-[13px] text-ink-muted">
                    <span>Màu {i + 1}</span>
                    <input className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent" type="color" value={hex} onChange={(e) => set({ dressColors: value.dressColors.map((v, j) => (j === i ? e.target.value : v)) })} />
                  </label>
                ))}
                {value.dressColors.length < 4 && (
                  <button type="button" className={`${ghost} !min-h-[36px] !px-3 text-[13px]`} onClick={() => set({ dressColors: [...value.dressColors, ["#8a9a7b", "#f0e9dc", "#c8b89a", "#5f6b52"][value.dressColors.length]] })}>
                    + Thêm màu
                  </button>
                )}
                {value.dressColors.length > 0 && (
                  <button type="button" className={`${ghost} !min-h-[36px] !px-3 text-[13px]`} onClick={() => set({ dressColors: value.dressColors.slice(0, -1) })}>
                    Bỏ màu cuối
                  </button>
                )}
              </div>
            </>
          )}

          {!botanical && (
            <>
              <label className={`${label} mt-6 block`}>
                {theme === "starlit" ? "Lời nhắn dưới lớp tinh vân" : theme === "stitch" ? "Lời nhắn dưới miếng vải" : theme === "heritage" || theme === "hiyori-b" ? "Lời mời mở đầu" : "Lời nhắn dưới lớp giấy"}
                <textarea className={`${field} py-3`} maxLength={400} rows={3} value={value.privateNote} onChange={(e) => set({ privateNote: e.target.value })} />
              </label>
              <p className="text-[13px] text-ink-muted">Mọi người có liên kết thiệp đều đọc được lời nhắn này.</p>
            </>
          )}
        </div>
      </details>
    </section>
  );
}

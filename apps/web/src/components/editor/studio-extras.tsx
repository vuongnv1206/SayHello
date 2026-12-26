"use client";

import { editorialScenes, type EditorialKey } from "@/lib/studio-sections";
import { Accordion } from "radix-ui";
import type { VowsCopy } from "./sections/vows-fields";
import type { SceneEntry } from "./scene-index";

const blank = { date: "", title: "", text: "" };
const input = "w-full min-h-11 rounded-lg border border-[var(--studio-line)] bg-[var(--studio-input)] px-3 py-2 text-base placeholder:text-[var(--studio-muted)]";
const action = "min-h-11 cursor-pointer text-[14px] font-medium";

export function StudioExtras({ focus, theme, value, onChange, sections, toggleSection }: {
  focus?: EditorialKey;
  theme: string;
  value: VowsCopy;
  onChange: (next: VowsCopy) => void;
  sections: SceneEntry[];
  toggleSection: (token: string) => void;
}) {
  const scenes = editorialScenes(theme);
  if (!scenes) return null;
  const items = [
    ["story", theme === "hiyori-b" ? "Chuyện chúng mình" : "Chuyện đôi mình", scenes.story],
    ["program", "Lịch trình buổi tiệc", scenes.program],
    ["dressCode", "Gợi ý trang phục", scenes.dressCode],
    ["tips", "Lưu ý cho khách", scenes.tips],
    ["privateNote", theme === "hiyori-b" ? "Lời mời" : "Lời nhắn", scenes.privateNote],
  ] as const;
  const story = value.story.length ? value.story : [blank];

  return (
    <Accordion.Root type="single" defaultValue={focus} collapsible>
      {items.map(([key, label, id]) => {
        if (!id || (focus && focus !== key)) return null;
        const scene = sections.find(s => s.id === id);
        const hidden = scene?.hidden && !scene.autoHidden;
        return (
          <Accordion.Item key={key} value={key}>
            {!focus && <Accordion.Header>
              <Accordion.Trigger className="group flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 text-left text-base hover:bg-[var(--studio-hover)]">
                {label}
                <span aria-hidden="true" className="group-data-[state=open]:rotate-90">›</span>
              </Accordion.Trigger>
            </Accordion.Header>}
            <Accordion.Content className="grid gap-2 px-2 pb-4">
              {hidden && <button type="button" className={action} onClick={() => toggleSection("hide:" + id)}>
                Hiện lại {scene.title} trên thiệp
              </button>}
              {key === "story" ? (
                <>
                  {story.map((row, index) => {
                    const update = (patch: Partial<typeof blank>) => onChange({
                      ...value, story: story.map((item, i) => i === index ? { ...item, ...patch } : item),
                    });
                    return (
                      <fieldset key={index} className="grid min-w-0 gap-2">
                        <legend className="mb-2 text-[13px] text-[var(--studio-muted)]">Kỷ niệm {index + 1}</legend>
                        <input className={input} aria-label="Thời gian" maxLength={7} placeholder={theme === "vows" ? "Năm-tháng (2027-03)" : "Tháng/năm"} value={row.date} onChange={e => update({ date: e.target.value })} />
                        <input className={input} aria-label="Tên kỷ niệm" maxLength={64} placeholder="Ngày đầu gặp nhau" value={row.title} onChange={e => update({ title: e.target.value })} />
                        <textarea className={input} aria-label="Câu chuyện" rows={3} maxLength={300} placeholder="Kể một kỷ niệm của hai bạn…" value={row.text} onChange={e => update({ text: e.target.value })} />
                        {value.story.length > 0 && <button type="button" className={action} onClick={() => onChange({ ...value, story: story.filter((_, i) => i !== index) })}>Xóa kỷ niệm {index + 1}</button>}
                      </fieldset>
                    );
                  })}
                  {story.length < 6 && <button type="button" className={action} onClick={() => onChange({ ...value, story: [...story, blank] })}>Thêm kỷ niệm</button>}
                </>
              ) : key === "tips" ? (
                <GuestRows kind="tips" value={value.tips || ""} onChange={tips => onChange({ ...value, tips })} />
              ) : key === "program" ? (
                <GuestRows kind="program" value={value.program || ""} onChange={program => onChange({ ...value, program })} />
              ) : (
                <textarea className={input} aria-label={label} rows={3} maxLength={key === "dressCode" ? 200 : 400}
                  placeholder={key === "dressCode" ? "Ví dụ, tông kem và xanh lá" : "Viết vài dòng gửi khách mời…"}
                  value={value[key] || ""} onChange={e => onChange({ ...value, [key]: e.target.value })} />
              )}
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );
}

// Keep unfinished rows while typing. Empty rows serialize to blank lines, which the engine drops.
function GuestRows({ kind, value, onChange }: {
  kind: "tips" | "program"; value: string; onChange: (next: string) => void;
}) {
  const program = kind === "program";
  const rows = value.split("\n");
  const noun = program ? "hoạt động" : "lưu ý";
  const labels = program ? ["Giờ", "Hoạt động", "Ghi chú"] : ["Lưu ý", "Chi tiết"];
  const hints = program ? ["18:30", "Đón khách", "Ghi chú (tùy chọn)"] : ["Ví dụ, gửi xe ở cổng bên", "Chi tiết (tùy chọn)"];
  return (
    <>
      {rows.map((row, index) => {
        const columns = row.split("|");
        function update(column: number, text: string) {
          const next = columns.slice();
          next[column] = text.replaceAll("|", "/");
          const line = next.some(cell => cell.trim()) ? next.join("|") : "";
          onChange(rows.map((old, i) => i === index ? line : old).join("\n"));
        }
        return (
          <fieldset key={index} className="grid min-w-0 gap-2">
            {labels.map((label, col) => (
              <input key={label} className={input} aria-label={`${label} ${index + 1}`} placeholder={hints[col]}
                maxLength={program ? [12, 110, 116][col] : 119} value={columns[col] || ""}
                onChange={e => update(col, e.target.value)} />
            ))}
            {rows.length > 1 && <button type="button" className={action}
              onClick={() => onChange(rows.filter((_, i) => i !== index).join("\n"))}>Xóa {noun} {index + 1}</button>}
          </fieldset>
        );
      })}
      {rows.length < 12 && <button type="button" className={action}
        onClick={() => onChange([...rows, ""].join("\n"))}>Thêm {noun}</button>}
    </>
  );
}

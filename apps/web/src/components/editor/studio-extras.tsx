"use client";

import { Accordion } from "radix-ui";
import type { VowsCopy } from "./sections/vows-fields";
import type { SceneEntry } from "./scene-index";

const blank = { date: "", title: "", text: "" };
const input = "w-full min-h-11 rounded-lg border border-[var(--studio-line)] bg-[var(--studio-input)] px-3 py-2 text-base placeholder:text-[var(--studio-muted)]";
const action = "min-h-11 cursor-pointer text-[14px] font-medium";

export function StudioExtras({ theme, value, onChange, sections, toggleSection }: {
  theme: string;
  value: VowsCopy;
  onChange: (next: VowsCopy) => void;
  sections: SceneEntry[];
  toggleSection: (token: string) => void;
}) {
  if (theme !== "stitch" && theme !== "hiyori-b") return null;
  const stitch = theme === "stitch";
  const items = [
    ["story", stitch ? "Chuyện đôi mình" : "Chuyện chúng mình", "chuyen"],
    ["dressCode", "Gợi ý trang phục", stitch ? "mau" : "trang-phuc"],
    ["tips", "Lưu ý cho khách", stitch ? "mau" : "luu-y"],
    ["privateNote", stitch ? "Lời nhắn" : "Lời mời", stitch ? "loi-nhan" : "loi-moi"],
  ] as const;
  const story = value.story.length ? value.story : [blank];
  const tips = (value.tips || "").split("\n");
  return (
    <Accordion.Root type="single" collapsible>
      {items.map(([key, label, id]) => {
        const scene = sections.find(s => s.id === id);
        const hidden = scene?.hidden && !scene.autoHidden;
        return (
          <Accordion.Item key={key} value={key}>
            <Accordion.Header>
              <Accordion.Trigger className="group flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 text-left text-base hover:bg-[var(--studio-hover)]">
                {label}
                <span aria-hidden="true" className="group-data-[state=open]:rotate-90">›</span>
              </Accordion.Trigger>
            </Accordion.Header>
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
                        <input className={input} aria-label="Thời gian" maxLength={7} placeholder="Tháng/năm" value={row.date} onChange={e => update({ date: e.target.value })} />
                        <input className={input} aria-label="Tên kỷ niệm" maxLength={64} placeholder="Ngày đầu gặp nhau" value={row.title} onChange={e => update({ title: e.target.value })} />
                        <textarea className={input} aria-label="Câu chuyện" rows={3} maxLength={300} placeholder="Kể một kỷ niệm của hai bạn…" value={row.text} onChange={e => update({ text: e.target.value })} />
                        {value.story.length > 0 && <button type="button" className={action} onClick={() => onChange({ ...value, story: story.filter((_, i) => i !== index) })}>Xóa kỷ niệm {index + 1}</button>}
                      </fieldset>
                    );
                  })}
                  {story.length < 6 && <button type="button" className={action} onClick={() => onChange({ ...value, story: [...story, blank] })}>Thêm kỷ niệm</button>}
                </>
              ) : key === "tips" ? (
                <>
                  {tips.map((line, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <input className={input} aria-label={`Lưu ý ${i + 1}`} placeholder="Ví dụ, gửi xe ở cổng bên" maxLength={240} value={line}
                        onChange={e => onChange({ ...value, tips: tips.map((text, j) => i === j ? e.target.value : text).join("\n") })} />
                      {tips.length > 1 && <button type="button" className="min-h-11 min-w-11 cursor-pointer" aria-label={`Xóa lưu ý ${i + 1}`}
                        onClick={() => onChange({ ...value, tips: tips.filter((_, j) => i !== j).join("\n") })}>×</button>}
                    </div>
                  ))}
                  {tips.length < 12 && <button type="button" className={action} onClick={() => onChange({ ...value, tips: [...tips, ""].join("\n") })}>Thêm lưu ý</button>}
                </>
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

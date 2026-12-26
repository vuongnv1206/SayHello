"use client";

import { useState } from "react";

export type SceneEntry = { unused: boolean; autoHidden: boolean; optional: boolean; hidden: boolean; swap: string; id: string; title: string; gate: boolean; image: string; excerpt: string };

const fallbackTitles: Record<string, string> = {
  "loi-moi": "Lời mời", "hai-nha": "Hai gia đình", "thoi-gian": "Thời gian và địa điểm",
  album: "Album ảnh", "xac-nhan": "Xác nhận tham dự", "mung-cuoi": "Mừng cưới",
  "loi-chuc": "Lời chúc", "cam-on": "Cảm ơn",
};

export function readSceneIndex(doc: Document): SceneEntry[] {
  const counts = new Map<string, number>();
  return Array.from(doc.querySelectorAll<HTMLElement>(".sh-gate[data-scene], .sh-scene[data-scene], template[data-hidden-scene]"))
    .filter(section => section.dataset.kind === "gate" || !section.hidden)
    .map(section => {
      const id = section.dataset.hiddenScene || section.id;
      const label = section.getAttribute("aria-label") || fallbackTitles[id] || id;
      const count = (counts.get(label) || 0) + 1;
      counts.set(label, count);
      const img = Array.from(section.querySelectorAll("img")).find(image =>
        !image.closest('[aria-hidden="true"],[hidden],dialog') &&
        /^(blob:|\/[^/])/.test(image.getAttribute("src") || ""));
      const heading = section.querySelector("h1,h2,h3,time");
      return {
        id, title: count > 1 ? `${label} ${count}` : label,
        unused: section.dataset.unused === "1",
        autoHidden: section.dataset.autoHidden === "1",
        hidden: !!section.dataset.hiddenScene,
        optional: !!section.dataset.editOptional || !!section.dataset.hiddenScene,
        swap: section.dataset.swap || "",
        gate: section.dataset.kind === "gate",
        image: img?.src || "",
        excerpt: heading?.textContent?.replace(/\s+/g, " ").trim().slice(0, 45) || "",
      };
    });
}

export function SceneIndex({ entries, onSelect, onToggle }: {
  onToggle: (token: string | string[]) => void;
  entries: SceneEntry[];
  onSelect: (scene: SceneEntry) => void;
}) {
  const [mode, setMode] = useState<"closed" | "list" | "grid">("closed");
  const [editing, setEditing] = useState(false);
  const unused = entries.filter(e => e.unused).map(e => "unused:" + e.id);
  const grid = mode === "grid";
  if (!entries.length) return null;
  return (
    <section aria-label="Các phần trên thiệp" className="rounded-xl border border-[var(--studio-line)]">
      <div className="flex items-center gap-1 px-3">
        <button type="button" aria-expanded={mode !== "closed"}
          onClick={() => setMode(mode === "closed" ? "list" : "closed")}
          className="flex min-h-11 flex-1 cursor-pointer items-center gap-2 text-left text-[14px] font-medium">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10" />
          </svg>
          Mục lục · {entries.length}
        </button>
        <button type="button" aria-label="Tổng quan dạng lưới" aria-pressed={grid}
          onClick={() => setMode(grid ? "list" : "grid")}
          className="flex min-h-11 cursor-pointer items-center gap-1.5 text-[13px] text-[var(--studio-muted)]">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor">
            <path d="M1 1h5v5H1zM8 1h5v5H8zM1 8h5v5H1zM8 8h5v5H8z" />
          </svg>
          {grid ? "Danh sách" : "Tổng quan"}
        </button>
      </div>
      {mode !== "closed" && entries.some(e => e.optional) && (
        <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)}
          className="min-h-11 w-full cursor-pointer border-t border-[var(--studio-line)] text-[14px] font-medium">
          {editing ? "Xong" : "Sắp xếp và ẩn"}
        </button>
      )}
      {mode !== "closed" && editing && unused.length > 0 && (
        <button type="button" onClick={() => onToggle(unused)}
          className="min-h-11 w-full cursor-pointer bg-[var(--studio-hover)] text-[13px] font-medium">
          Ẩn các phần chưa dùng ({unused.length})
        </button>
      )}
      {mode !== "closed" && (
        <ol className={`grid gap-1 p-1 pt-0 ${grid ? "grid-cols-2 min-[390px]:grid-cols-3" : "grid-cols-1"}`}>
          {entries.map((entry, i) => (
            <li key={entry.id} className="min-w-0">
              <button type="button" disabled={entry.hidden} aria-label={`${entry.hidden ? "Đã ẩn" : "Đến"} ${entry.title}`} onClick={() => onSelect(entry)}
                className={`flex w-full cursor-pointer items-center rounded-lg p-1.5 hover:bg-[var(--studio-hover)] ${grid ? "flex-col gap-1.5" : "gap-3 text-left"}`}>
                <span aria-hidden="true" className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--studio-line)] bg-[var(--studio-hover)] text-[var(--studio-muted)] ${grid ? "aspect-[4/3] w-full" : "h-11 w-10"}`}>
                  {entry.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Existing theme image or local object URL.
                    <img alt="" src={entry.image} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  ) : <span className="line-clamp-3 break-words px-1 text-center font-serif text-[13px] leading-tight">
                    {grid && entry.excerpt ? entry.excerpt : String(i + 1).padStart(2, "0")}
                  </span>}
                </span>
                <span className="text-[13px] font-medium leading-snug">{entry.title}{entry.hidden && " · Đã ẩn"}</span>
              </button>
              {editing && entry.optional && (
                <div className="flex flex-wrap justify-center gap-1 rounded-lg bg-[var(--studio-hover)] text-[13px]">
                  {entry.swap && [-1, 1].map(step => entries[i + step]?.swap === entry.swap && (
                    <button key={step} type="button" onClick={() => onToggle(entry.swap)}
                      aria-label={`Đưa ${entry.title} ${step < 0 ? "lên" : "xuống"}`}
                      className="min-h-11 min-w-11 cursor-pointer text-lg">{step < 0 ? "↑" : "↓"}</button>
                  ))}
                  <button type="button" onClick={() => onToggle((entry.autoHidden ? "unused:" : "hide:") + entry.id)}
                    aria-label={`${entry.hidden ? "Hiện" : "Ẩn"} ${entry.title}`}
                    className="min-h-11 min-w-11 cursor-pointer">{entry.hidden ? "Hiện" : "Ẩn"}</button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

import { useEffect, useState } from "react";
import { wishStyle } from "@sayhello/engine/wish-motion";
import { originalDesign, type DraftDesign } from "./draft-history";
import type { LivePreviewPayload } from "./live-preview";
import type { ThemeChoice } from "./types";
import { StudioCanvas } from "./studio-canvas";

const ignore = () => {};

export function ThemeTrial({ theme, variant, payload, saved, wishes, cancel, apply }: {
  theme: ThemeChoice;
  variant?: string;
  payload: LivePreviewPayload;
  saved?: Partial<DraftDesign>;
  wishes: Record<string, string>;
  cancel: () => void;
  apply: () => void;
}) {
  const [holding, hold] = useState(false);
  const { palette, effects, fxPreset, revealStyle, sectionLayout, placements } = saved ?? originalDesign();
  const color = variant ?? palette ?? "";
  const topic = theme.topics.find(t => t.id === color);
  useEffect(() => {
    const release = () => hold(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, []);
  return (
    <section role="dialog" aria-label={"Thử mẫu " + theme.name}
      className="absolute inset-0 z-50 flex flex-col"
      onKeyDown={e => { if (e.key === "Escape") cancel(); }}>
      <p aria-live="polite" className="flex h-[52px] shrink-0 items-center justify-center border-b border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] px-3 text-[14px] font-medium">
        <span className="truncate">{holding ? "Thiệp đang sửa" : "Thử mẫu · " + theme.name}</span>
      </p>
      <div inert={holding} className={`flex min-h-0 flex-1 bg-[var(--studio-bg)] ${holding ? "invisible" : ""}`}>
        <StudioCanvas readOnly comparing starting={false} missingCount={0} structuralVersion={0}
          themeName={theme.name} defaultHost={(topic ?? theme.topics[0])?.host}
          payload={{ ...payload, theme: theme.id, palette: color, effects: effects ?? true, fxPreset, revealStyle, sectionLayout,
            defaultMusic: topic?.music ?? theme.defaultMusic ?? "",
            wishMotion: wishStyle(theme.id, color, wishes[theme.id + "/" + color]) }}
          placements={placements} destination={null} onSections={ignore} onCoverFrame={ignore}
          setPlacements={ignore} onInlineCommit={ignore} onQuickEdit={ignore} onOpenSheet={ignore} />
      </div>
      <div className="flex shrink-0 items-center justify-center gap-1 border-t border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-1 pb-[max(4px,env(safe-area-inset-bottom))] text-[13px] font-medium">
        <button type="button" onClick={cancel} className="min-h-11 min-w-11 cursor-pointer rounded-full hover:bg-[var(--studio-hover)]">Hủy</button>
        <button type="button" aria-pressed={holding}
          className="min-h-11 touch-none cursor-pointer select-none rounded-full border border-[var(--studio-line)] px-3 aria-pressed:bg-[var(--studio-hover)]"
          onContextMenu={e => e.preventDefault()}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            hold(true);
          }}
          onLostPointerCapture={() => hold(false)}
          onPointerUp={() => hold(false)} onPointerCancel={() => hold(false)}
          onBlur={() => hold(false)}
          onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); hold(true); } }}
          onKeyUp={() => hold(false)}>
          Giữ để so sánh
        </button>
        <button type="button" onClick={apply}
          className="min-h-11 cursor-pointer rounded-full bg-[var(--studio-ink)] px-3 text-[var(--studio-bg)]">Dùng mẫu này</button>
      </div>
    </section>
  );
}

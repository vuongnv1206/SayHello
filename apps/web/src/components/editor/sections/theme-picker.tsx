"use client";

import { useMemo, useState } from "react";
import { subCard } from "@/components/ui/couple-styles";
import { SectionHeader } from "@/components/ui/form-controls";
import type { ThemeCategory } from "@/lib/theme-types";
import type { ThemeChoice } from "../types";

export function ThemePicker({
  themes,
  theme,
  palette,
  onSelectTheme,
  onSelectPalette,
}: {
  themes: ThemeChoice[];
  theme: string;
  palette: string;
  onSelectTheme: (id: string) => void;
  onSelectPalette: (id: string) => void;
}) {
  const [themeCategory, setThemeCategory] = useState<"all" | ThemeCategory>("all");
  const [qualityTier, setQualityTier] = useState<"all" | "basic" | "premium" | "signature">("all");
  const filteredThemes = useMemo(
    () => themes.filter((t) => (qualityTier === "all" || t.tier === qualityTier) && (themeCategory === "all" || (t.category || "doc-ban") === themeCategory)),
    [themes, themeCategory, qualityTier]
  );
  const current = themes.find((t) => t.id === theme);

  return (
    <section aria-labelledby="h-mau" className="scroll-mt-32">
      <SectionHeader step="01" id="h-mau" title="Chọn mẫu thiệp" note="Mỗi mẫu có hiệu ứng mở thiệp và bố cục riêng." />
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Phân hạng chất lượng">
        {([["all", "Tất cả hạng"], ["signature", "VIP"], ["premium", "Premium"], ["basic", "Standard"]] as const)
          .filter(([id]) => id === "all" || themes.some((t) => t.tier === id))
          .map(([id, title]) => (
            <button key={id} type="button" aria-pressed={qualityTier === id} onClick={() => setQualityTier(id)} className={`min-h-[44px] cursor-pointer rounded-[6px] border px-4 py-2 text-[14px] ${qualityTier === id ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-ink-muted"}`}>
              {title} ({id === "all" ? themes.length : themes.filter((t) => t.tier === id).length})
            </button>
          ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Danh mục mẫu">
        {([["all", "Tất cả"], ["doc-ban", "Độc bản & Sáng tạo"], ["hien-dai", "Hiện đại & Thanh lịch"]] as const).map(([cid, clabel]) => {
          const cCount = cid === "all" ? themes.length : themes.filter((t) => (t.category || "doc-ban") === cid).length;
          const cActive = themeCategory === cid;
          return (
            <button key={cid} type="button" aria-pressed={cActive} onClick={() => setThemeCategory(cid)} className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${cActive ? "border-accent bg-accent text-accent-ink" : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"}`}>
              <span>{clabel}</span>
              <span className="opacity-75">({cCount})</span>
            </button>
          );
        })}
      </div>
      <div role="radiogroup" aria-labelledby="h-mau" className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {filteredThemes.map((t) => {
          const active = t.id === theme;
          return (
            <label key={t.id} className={`group relative cursor-pointer overflow-hidden rounded-[6px] border p-2 transition-all duration-200 ${active ? "border-accent bg-accent-soft shadow-[0_12px_30px_rgba(217,168,108,0.18)]" : "border-line bg-elevated/60 hover:-translate-y-0.5 hover:border-accent"}`}>
              <input type="radio" name="theme" value={t.id} checked={active} onChange={() => onSelectTheme(t.id)} className="peer sr-only" />
              <div className="overflow-hidden rounded-[6px] bg-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu */}
                <img src={t.poster} alt="" width={600} height={1233} loading="lazy" className="aspect-[600/1233] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
              <span className={`mt-2.5 block px-1 pb-1 text-[14px] font-medium leading-tight ${active ? "text-accent" : "text-ink"}`}>{t.name}</span>
              <span className="block px-1 pb-2 text-[13px] text-ink-muted">{t.tier === "signature" ? "VIP" : t.tier === "premium" ? "Premium" : "Standard"}</span>
              <span aria-hidden="true" className={`absolute right-3.5 top-3.5 grid h-6 w-6 place-items-center rounded-[6px] bg-accent text-[13px] font-bold text-accent-ink shadow-md ${active ? "" : "hidden"}`}>✓</span>
              <span className="pointer-events-none absolute inset-0 hidden rounded-[6px] ring-2 ring-accent ring-offset-2 ring-offset-canvas peer-focus-visible:block" />
            </label>
          );
        })}
      </div>

      {current && current.topics.length > 1 && (
        <fieldset className={`${subCard} mt-5`}>
          <legend className="px-1 text-[13px] font-medium tracking-wide text-ink">Chủ đề của mẫu {current.name}</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[{ id: "", name: "Mặc định", swatch: [] as string[] }, ...current.topics].map((p) => {
              const active = p.id === palette;
              return (
                <label key={p.id} className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] border px-3.5 text-[14px] transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${active ? "border-accent bg-accent-soft font-medium text-ink" : "border-line bg-elevated/60 text-ink-muted hover:border-accent hover:text-ink"}`}>
                  <input type="radio" name="palette" value={p.id} checked={active} onChange={() => onSelectPalette(p.id)} className="sr-only" />
                  {p.swatch.length > 0 && <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-[6px] border border-white/25" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1] || p.swatch[0]} 50%)` }} />}
                  {p.name}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
    </section>
  );
}

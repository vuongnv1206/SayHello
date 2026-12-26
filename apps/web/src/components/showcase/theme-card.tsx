"use client";

import { demoHrefFor, previewUrl, type TryNamesState } from "./names-context";
import { FavoriteHeart } from "../design-favorites";
import { Phone } from "./phone-preview";
import { buildCreateHref, COLLECTION_LABELS, saveHandoff, type GalleryItem } from "./gallery-types";

export function ThemeCard({
  entry,
  names,
  activeGuest,
  announceMode,
  isPicked,
  activeVariant,
  onTry,
  savedOnly,
  onTogglePick,
  onSelectVariant,
}: {
  entry: GalleryItem;
  names: TryNamesState;
  activeGuest: string;
  announceMode: boolean;
  isPicked: boolean;
  activeVariant: string;
  onTry?: () => void;
  savedOnly: boolean;
  onTogglePick: () => void;
  onSelectVariant: (variantId: string) => void;
}) {
  const demoHref = previewUrl(entry.id, names, announceMode && entry.hasAnnounce, activeVariant, activeGuest);
  const liteHref = demoHrefFor(entry.id, activeGuest, activeVariant) + "&tier=lite";
  const selected = entry.variants.find(v => v.id === activeVariant);

  return (
    <article data-gallery-card={entry.id} className="flex flex-col items-center">
      <div className="w-full max-w-[248px] transition-transform duration-300 motion-reduce:transition-none sm:max-w-[276px] sm:hover:-translate-y-1.5">
        <Phone key={onTry ? "personal" : "demo"} onTry={onTry}
          id={entry.id}
          name={entry.name}
          poster={entry.poster}
          announce={announceMode && entry.hasAnnounce}
          variant={activeVariant}
        />
      </div>

      <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2.5 border-t border-line pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 break-words">
            <h3 className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-[1.08] text-ink">
              {entry.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent">
                {COLLECTION_LABELS[entry.collection]}
              </span>
              {entry.verbLabel && <span className="text-ink-muted">{entry.verbLabel}</span>}
            </div>
          </div>
          <div className="flex shrink-0 justify-end text-accent">
            <FavoriteHeart theme={entry.id} variant={activeVariant} name={selected ? entry.name + " · " + selected.name : entry.name} />
          </div>
        </div>

        <p className="text-[14px] leading-relaxed text-ink-muted">{entry.tagline}</p>

        {entry.variants.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5" role="group" aria-label={`Chọn bảng màu cho mẫu ${entry.name}`}>
            {entry.variants.map((variant) => {
              const isSelected = activeVariant === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectVariant(variant.id)}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors ${
                    isSelected
                      ? "border-accent bg-accent-soft font-medium text-accent"
                      : "border-line bg-elevated/80 text-ink-muted hover:border-accent hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 shrink-0 rounded-full border border-line-strong"
                    style={{
                      background: `linear-gradient(135deg, ${variant.swatch[0] || "#A8BC9B"} 50%, ${variant.swatch[1] || "#3F4D3A"} 50%)`,
                    }}
                  />
                  {variant.name}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <a
            href={buildCreateHref(entry.id, names, activeVariant, activeGuest) + (savedOnly && !activeVariant ? "&mau-sac=" : "")}
            onClick={() => saveHandoff(entry.id, names, activeVariant, activeGuest)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Dùng mẫu này
          </a>
          {onTry ? <button type="button" onClick={onTry} className="min-h-11 cursor-pointer text-[14px] underline">Thử ảnh</button> : <a
            href={demoHref}
            className="inline-flex min-h-[44px] items-center justify-center border-b border-ink/40 px-1 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            {announceMode && entry.hasAnnounce ? "Xem báo hỷ" : "Xem mẫu"}
          </a>}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <button
            type="button"
            aria-pressed={isPicked}
            onClick={onTogglePick}
            className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
              isPicked
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-elevated/80 text-ink-muted hover:border-accent hover:text-ink"
            }`}
          >
            {isPicked ? "Đã chọn" : "+ So sánh"}
          </button>
          <a
            href={liteHref}
            className="inline-flex min-h-[36px] items-center underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
          >
            Bản nhẹ
          </a>
          {entry.hasAnnounce && (
            <a
              href={demoHrefFor(entry.id, activeGuest, activeVariant, true)}
              className="inline-flex min-h-[36px] items-center underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
            >
              Thiệp báo hỷ
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

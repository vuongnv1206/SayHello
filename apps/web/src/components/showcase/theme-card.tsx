"use client";

import type { TryNamesState } from "./names-context";
import { Phone } from "./phone-preview";
import { buildCreateHref, COLLECTION_LABELS, saveHandoff, type GalleryItem } from "./gallery-types";

export function ThemeCard({
  entry,
  names,
  announceMode,
  isPicked,
  activeVariant,
  onTogglePick,
  onSelectVariant,
}: {
  entry: GalleryItem;
  names: TryNamesState;
  announceMode: boolean;
  isPicked: boolean;
  activeVariant: string;
  onTogglePick: () => void;
  onSelectVariant: (variantId: string) => void;
}) {
  const demoHref = announceMode && entry.hasAnnounce
    ? `/demo/${entry.id}/bao-hy/`
    : activeVariant
      ? `/demo/${entry.id}/${encodeURIComponent(activeVariant)}/`
      : `/demo/${entry.id}/`;

  return (
    <article className="flex flex-col items-center rounded-[6px] border border-line bg-elevated/70 p-5 sm:border-transparent sm:bg-transparent sm:p-0">
      <div className="w-full max-w-[248px] transition-transform duration-300 motion-reduce:transition-none sm:max-w-[282px] sm:hover:-translate-y-1.5">
        <Phone
          id={entry.id}
          name={entry.name}
          poster={entry.poster}
          announce={announceMode && entry.hasAnnounce}
          variant={activeVariant}
        />
      </div>

      <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-[family-name:var(--font-serif)] text-[32px] font-medium leading-[1.08] text-ink">
              {entry.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="rounded-[6px] bg-accent-soft px-2.5 py-0.5 font-medium text-accent">
                {COLLECTION_LABELS[entry.collection]}
              </span>
              {entry.verbLabel && <span className="text-ink-muted">{entry.verbLabel}</span>}
            </div>
          </div>
          <button
            type="button"
            aria-pressed={isPicked}
            onClick={onTogglePick}
            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${
              isPicked
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
            }`}
          >
            {isPicked ? "Đã chọn" : "+ So sánh"}
          </button>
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
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-[13px] transition-colors ${
                    isSelected
                      ? "border-accent bg-accent-soft font-medium text-accent"
                      : "border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 shrink-0 rounded-[6px] border border-line-strong"
                    style={{
                      background: `linear-gradient(135deg, ${variant.swatch[0] || "#D9A86C"} 50%, ${variant.swatch[1] || "#8E1B2C"} 50%)`,
                    }}
                  />
                  {variant.name}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
          <a
            href={buildCreateHref(entry.id, names, activeVariant)}
            onClick={() => saveHandoff(entry.id, names, activeVariant)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Dùng mẫu này
          </a>
          <a
            href={demoHref}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            {announceMode && entry.hasAnnounce ? "Xem báo hỷ" : "Xem mẫu"}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <a
            href={`/demo/${entry.id}/?tier=lite`}
            className="inline-flex min-h-[36px] items-center underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
          >
            Bản nhẹ
          </a>
          {entry.hasAnnounce && (
            <a
              href={`/demo/${entry.id}/bao-hy/`}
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

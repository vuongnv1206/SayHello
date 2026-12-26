"use client";

import { useEffect, useRef } from "react";
import { demoHrefFor, previewUrl, type TryNamesState } from "./names-context";
import { Phone } from "./phone-preview";
import { buildCreateHref, COLLECTION_LABELS, saveHandoff, type GalleryItem } from "./gallery-types";

export function CompareDialog({
  pair,
  announce,
  names,
  activeGuest,
  selectedVariants = {},
  onClose,
}: {
  pair: [GalleryItem, GalleryItem];
  announce: boolean;
  names: TryNamesState;
  activeGuest: string;
  selectedVariants?: Record<string, string>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="h-so-sanh"
      className="m-auto max-h-[92vh] w-[min(96vw,880px)] overflow-y-auto rounded-[16px] border border-line-strong bg-elevated p-5 text-ink shadow-2xl backdrop:bg-black/70 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-[13px] font-medium text-accent">So sánh trực tiếp · Khách «{activeGuest}»</p>
          <h2 id="h-so-sanh" className="mt-0.5 font-[family-name:var(--font-serif)] text-[30px] leading-tight text-ink">
            {pair[0].name} &amp; {pair[1].name}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-line-strong px-5 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Đóng
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {pair.map((item) => {
          const activeVariant = selectedVariants[item.id] || "";
          return (
          <div key={item.id} className="flex flex-col items-center rounded-[12px] border border-line bg-subtle/45 p-5">
            <Phone id={item.id} name={item.name} poster={item.poster} announce={announce && item.hasAnnounce} variant={activeVariant} />
            <div className="mt-5 flex items-center gap-2">
              <h3 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">{item.name}</h3>
              <span className="rounded-full border border-accent/35 bg-accent-soft px-2.5 py-0.5 text-[13px] font-medium text-accent">
                {COLLECTION_LABELS[item.collection]}
              </span>
            </div>
            {item.verbLabel && <p className="mt-1 text-[13px] font-medium text-ink-muted">{item.verbLabel}</p>}
            <p className="mt-2 text-center text-[14px] leading-relaxed text-ink-muted">{item.tagline}</p>
            {item.variants.length > 0 && (
              <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label={`Bảng màu của ${item.name}`}>
                {item.variants.map((v) => (
                  <li key={v.id}>
                    <a
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line-strong bg-elevated px-3 text-[13px] text-ink transition-colors hover:border-accent"
                      href={demoHrefFor(item.id, activeGuest, v.id)}
                    >
                      <span aria-hidden="true" className="h-3 w-3 rounded-full border border-line-strong" style={{ background: v.swatch[0] || "#f7f2e9" }} />
                      {v.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <a
                href={buildCreateHref(item.id, names, activeVariant, activeGuest)}
                onClick={() => saveHandoff(item.id, names, activeVariant, activeGuest)}
                className="inline-flex min-h-[44px] items-center rounded-full bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Dùng mẫu này
              </a>
              <a
                href={previewUrl(item.id, names, announce && item.hasAnnounce, activeVariant, activeGuest)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Mở toàn màn hình
              </a>
            </div>
          </div>
          );
        })}
      </div>
    </dialog>
  );
}

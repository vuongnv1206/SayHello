"use client";

import { Checkbox } from "@/components/ui/form-controls";
import type { ColorTone, GalleryItem, WeddingStyle } from "./gallery-types";

const STYLES: [WeddingStyle | "all", string][] = [
  ["all", "Tất cả phong cách"],
  ["truyen-thong", "Truyền thống"],
  ["toi-gian", "Tối giản & Thanh lịch"],
  ["hoa-la", "Hoa lá & Thiên nhiên"],
  ["tap-chi", "Tạp chí & Ảnh cưới"],
  ["tiec-toi", "Sang trọng & Tiệc tối"],
];

const TONES: [ColorTone | "all", string, string][] = [
  ["all", "Mọi màu sắc", ""],
  ["do-son", "Đỏ son", "#9E2A2B"],
  ["trang-kem", "Trắng kem", "#EAE2D3"],
  ["hong-phan", "Hồng phấn", "#DFABA8"],
  ["xanh", "Xanh lá / Biển", "#3F6E5C"],
  ["toi-anh-kim", "Tối & Ánh kim", "#241D18"],
];

export function GalleryFilters({
  themes,
  byTier,
  byStyle,
  search,
  collection,
  style,
  tone,
  announceMode,
  onSearch,
  onCollection,
  onStyle,
  onTone,
  onAnnounceMode,
}: {
  themes: GalleryItem[];
  byTier: GalleryItem[];
  byStyle: GalleryItem[];
  search: string;
  collection: "all" | "premium" | "standard" | "signature";
  style: WeddingStyle | "all";
  tone: ColorTone | "all";
  announceMode: boolean;
  onSearch: (next: string) => void;
  onCollection: (next: "all" | "premium" | "standard" | "signature") => void;
  onStyle: (next: WeddingStyle | "all") => void;
  onTone: (next: ColorTone | "all") => void;
  onAnnounceMode: (next: boolean) => void;
}) {
  return (
    <div className="mt-7 space-y-3.5 rounded-[6px] border border-line bg-elevated p-4" style={{ boxShadow: "var(--shadow-card)" }}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div
          className="relative flex min-h-[46px] flex-1 items-center rounded-[6px] border border-line-strong transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)]"
          style={{ background: "var(--surface-input)" }}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="ml-3.5 h-[18px] w-[18px] shrink-0 text-ink-soft">
            <circle cx="9" cy="9" r="5.75" stroke="currentColor" strokeWidth="1.6" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={search}
            aria-label="Tìm mẫu thiệp"
            placeholder="Tìm tên mẫu, hoa cưới, tạp chí, đỏ son, sân vườn..."
            className="min-h-[44px] w-full bg-transparent px-3 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
            onChange={(e) => onSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              aria-label="Xoá từ khoá tìm kiếm"
              onClick={() => onSearch("")}
              className="mr-1.5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                <path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0" role="group" aria-label="Hạng mẫu và mức giá">
            {(
              [
                ["all", "Tất cả"],
                ["standard", "Standard"],
                ["premium", "Premium"],
                ["signature", "VIP"],
              ] as const
            )
              .filter(([id]) => id === "all" || themes.some((t) => t.collection === id))
              .map(([id, label]) => {
                const count = id === "all" ? themes.length : themes.filter((t) => t.collection === id).length;
                const active = collection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onCollection(id)}
                    className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3.5 text-[14px] font-medium transition-colors ${
                      active
                        ? "bg-accent text-accent-ink"
                        : "border border-line bg-subtle/70 text-ink-muted hover:border-accent/60 hover:text-ink"
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`text-[13px] ${active ? "opacity-80" : "text-ink-soft"}`}>({count})</span>
                  </button>
                );
              })}
          </div>

          <Checkbox
            checked={announceMode}
            onChange={onAnnounceMode}
            className={`min-h-[44px] shrink-0 rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${
              announceMode
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-subtle/60 text-ink hover:border-accent"
            }`}
          >
            <span>Bản Báo Hỷ</span>
          </Checkbox>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-3.5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-24">Phong cách</span>
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Phong cách thiệp cưới">
            {STYLES.map(([id, label]) => {
              const count = id === "all" ? byTier.length : byTier.filter((t) => t.styles.includes(id)).length;
              const active = style === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStyle(id)}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                    active ? "border border-accent bg-accent-soft text-accent" : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span>{label}</span>
                  <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-24">Tông màu</span>
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Tông màu chủ đạo">
            {TONES.map(([id, label, hex]) => {
              const count = id === "all" ? byStyle.length : byStyle.filter((t) => t.tones.includes(id)).length;
              const active = tone === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTone(id)}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                    active ? "bg-ink text-canvas" : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {hex && <span aria-hidden="true" className="inline-block h-3 w-3 shrink-0 rounded-[3px] border border-line-strong" style={{ background: hex }} />}
                  <span>{label}</span>
                  <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { PhotoNote } from "./photo-note";
import { useState } from "react";
import { ghost } from "@/components/ui/couple-styles";
import { Checkbox, Select } from "@/components/ui/form-controls";
import { roles, type PhotoLayout } from "@/lib/photo-layout";
import type { Photo } from "./use-photo-upload";

export function AlbumManager({
  theme,
  library,
  presentation,
  loaded,
  busy,
  progress,
  failed,
  onAddFiles,
  onSave,
  onMove,
  onRemove,
}: {
  theme: string;
  library: Photo[];
  presentation: PhotoLayout;
  loaded: boolean;
  busy: string;
  progress: string;
  failed: File[];
  onAddFiles: (files: File[]) => void;
  onSave: (next: PhotoLayout) => void;
  onMove: (id: string, delta: number) => void;
  onRemove: (photo: Photo) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const target = theme === "gio-lanh-vip" ? 12 : theme === "gio-lanh" ? 8 : 6;
  const hint = theme === "gio-lanh-vip" ? "12–16" : theme === "gio-lanh" ? "8–12" : "6–8";
  const met = library.length >= target;

  return (
    <fieldset disabled={!loaded || !!busy} className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">Thư viện ảnh chung</legend>
      <div className="rounded-[6px] border border-line bg-elevated p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-[19px] font-semibold leading-snug text-ink">Thư viện ảnh chung</h3>
            <p className="mt-0.5 text-[13.5px] text-ink-muted">Tải nhiều ảnh một lần · Chọn riêng hai chân dung để tránh nhầm người.</p>
          </div>
          <span className={`inline-flex items-center rounded-[6px] border px-2.5 py-1 text-[12.5px] font-medium ${met ? "border-accent/40 bg-accent-soft/40 text-accent" : "border-line bg-subtle text-ink-muted"}`}>
            Đã tải {library.length} ảnh · Gợi ý {hint}
          </span>
        </div>

        <label
          onDragOver={(e) => { e.preventDefault(); if (!busy && loaded) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (busy || !loaded) return;
            const files = Array.from(e.dataTransfer.files || []);
            if (files.length) onAddFiles(files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-[6px] border-2 border-dashed px-4 py-6 text-center transition-colors ${dragging ? "border-accent bg-accent-soft/40" : "border-line-strong bg-subtle/60 hover:border-accent/70 hover:bg-subtle"} ${!loaded || !!busy ? "pointer-events-none opacity-60" : ""}`}
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label="Tải nhiều ảnh cưới"
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = "";
              if (files.length) onAddFiles(files);
            }}
          />
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mb-2 text-accent">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
          </svg>
          <span className="text-[15px] font-semibold text-ink">{progress || "+ Tải ảnh cưới lên"}</span>
          <span className="mt-1 text-[13px] text-ink-muted">Chọn nhiều ảnh cùng lúc hoặc kéo thả vào đây · JPEG, PNG, WebP (tối đa 4 MB/ảnh)</span>
        </label>

        {progress && <p role="status" className="mt-2 text-[13px] font-medium text-accent">{progress}</p>}

        {failed.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-danger-border bg-danger-soft/40 px-3 py-2.5">
            <span className="text-[13px] text-danger">Có {failed.length} ảnh chưa tải lên được.</span>
            <button type="button" className={`${ghost} !min-h-[34px] !px-3 text-[13px]`} onClick={() => onAddFiles(failed)}>
              Thử lại {failed.length} ảnh lỗi
            </button>
          </div>
        )}

        {library.length > 0 && (
          <div className="mt-4 rounded-[6px] border border-line bg-subtle/50 p-3.5 sm:p-4">
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-ink-muted">Ảnh quan trọng · ghi nhớ riêng cho mẫu này</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(roles).map(([role, title]) => {
                const selectedId = presentation.roles[role] || "";
                const selectedPhoto = library.find((p) => p.id === selectedId);
                return (
                  <div key={role} className="flex items-center gap-2.5">
                    {selectedPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element -- ảnh riêng cần kiểm tra quyền
                      <img src={selectedPhoto.url} alt={title} className="h-11 w-11 shrink-0 rounded-[6px] border border-line object-cover" style={{ objectPosition: `50% ${presentation.focus[selectedPhoto.id] ?? 50}%` }} />
                    ) : (
                      <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-dashed border-line-strong bg-elevated text-[11px] text-ink-soft">Mẫu</div>
                    )}
                    <div className="min-w-0 flex-1 text-[13px] font-medium text-ink-muted">
                      <span className="mb-1 block truncate">{title}</span>
                      <Select
                        size="sm"
                        ariaLabel={title}
                        value={selectedId}
                        onChange={(next) => {
                          const assigned = { ...presentation.roles };
                          if (next) assigned[role] = next;
                          else delete assigned[role];
                          onSave({ ...presentation, roles: assigned });
                        }}
                      >
                        <option value="">Theo mẫu</option>
                        {library.map((p, i) => <option key={p.id} value={p.id}>Ảnh {i + 1}</option>)}
                      </Select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {library.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {library.map((p, i) => {
              const index = presentation.order.indexOf(p.id);
              const inAlbum = index >= 0;
              return (
                <div key={p.id} className={`min-w-0 overflow-hidden rounded-[6px] border bg-elevated transition-colors ${inAlbum ? "border-accent/60" : "border-line opacity-80"}`}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
                    {/* eslint-disable-next-line @next/next/no-img-element -- ảnh riêng cần kiểm tra quyền */}
                    <img src={p.url} alt={`Ảnh ${i + 1}`} className="h-full w-full object-cover" style={{ objectPosition: `50% ${presentation.focus[p.id] ?? 50}%` }} />
                    <span className={`absolute left-2 top-2 rounded-[6px] px-2 py-0.5 text-[11.5px] font-semibold ${inAlbum ? "bg-accent text-accent-ink" : "bg-black/65 text-white"}`}>
                      {inAlbum ? `#${index + 1}` : `Ảnh ${i + 1}`}
                    </span>
                    {p.slot.startsWith("library-") && (
                      <button type="button" aria-label={`Xóa ảnh ${i + 1}`} onClick={() => onRemove(p)} className="absolute right-2 top-2 cursor-pointer rounded-[6px] bg-black/65 px-2 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-danger">Xóa</button>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 p-2.5">
                    <div className="flex items-center justify-between gap-1">
                      <Checkbox
                        checked={inAlbum}
                        onChange={() => onSave({ ...presentation, order: inAlbum ? presentation.order.filter((id) => id !== p.id) : [...presentation.order, p.id] })}
                        className="text-[13px] font-medium text-ink"
                      >
                        <span className="truncate">Ảnh {i + 1}</span>
                      </Checkbox>
                      {inAlbum && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button type="button" aria-label={`Đưa ảnh ${i + 1} lên trước`} disabled={!index} onClick={() => onMove(p.id, -1)} className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-[13px] text-ink hover:border-accent disabled:pointer-events-none disabled:opacity-40">←</button>
                          <button type="button" aria-label={`Đưa ảnh ${i + 1} xuống sau`} disabled={index === presentation.order.length - 1} onClick={() => onMove(p.id, 1)} className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-[13px] text-ink hover:border-accent disabled:pointer-events-none disabled:opacity-40">→</button>
                        </div>
                      )}
                    </div>
                    <Select
                      size="xs"
                      ariaLabel={`Vùng hiển thị ảnh ${i + 1}`}
                      value={String(presentation.focus[p.id] ?? 50)}
                      onChange={(next) => onSave({ ...presentation, focus: { ...presentation.focus, [p.id]: Number(next) } })}
                    >
                      <option value="20">Phía trên</option>
                      <option value="50">Ở giữa</option>
                      <option value="80">Phía dưới</option>
                    </Select>
                    {theme === "korean" && inAlbum && p.id !== (presentation.roles.hero || presentation.order[0]) &&
                      p.id !== (presentation.roles.thanks || presentation.order.at(-1)) && (
                      <PhotoNote key={presentation.notes?.[p.id]} index={i} value={presentation.notes?.[p.id]}
                        onCommit={note => onSave({ ...presentation, notes: { ...presentation.notes, [p.id]: note } })} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </fieldset>
  );
}

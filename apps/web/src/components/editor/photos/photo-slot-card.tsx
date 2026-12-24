"use client";

import { field, ghost, label, subCard } from "@/components/ui/couple-styles";
import type { Chapters, CropMode, Photo } from "./use-photo-upload";

const CROP_STYLES: Record<CropMode, string> = {
  full: "mb-3 max-h-64 max-w-full rounded-[6px] object-contain",
  portrait: "mb-3 aspect-[3/4] w-44 rounded-[6px] border border-line object-cover object-top",
  landscape: "mb-3 aspect-[4/3] w-64 max-w-full rounded-[6px] border border-line object-cover object-center",
};

export function PhotoSlotCard({
  slot,
  name,
  photo,
  cropMode,
  busy,
  loaded,
  chapters,
  setChapters,
  onUpload,
  onRemove,
  onMoveAlbum,
}: {
  slot: string;
  name: string;
  photo?: Photo;
  cropMode: CropMode;
  busy: string;
  loaded: boolean;
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  onUpload: (slot: string, file: File) => void;
  onRemove: (photo: Photo) => void;
  onMoveAlbum: (index: number, delta: -1 | 1) => void;
}) {
  const albumMatch = /^album-(\d+)$/.exec(slot);
  const albumIndex = albumMatch ? Number(albumMatch[1]) : 0;

  return (
    <div className={subCard}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={`photo-${slot}`} className={`${label} !mb-0`}>
          {name}
        </label>
        {albumMatch && photo && (
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={!!busy || albumIndex <= 1} onClick={() => onMoveAlbum(albumIndex, -1)} className={`${ghost} !min-h-[36px] !px-3 text-[13px]`} aria-label={`Đưa ${name} lên trước`}>
              ↑ Lên
            </button>
            <button type="button" disabled={!!busy || albumIndex >= 8} onClick={() => onMoveAlbum(albumIndex, 1)} className={`${ghost} !min-h-[36px] !px-3 text-[13px]`} aria-label={`Đưa ${name} xuống sau`}>
              ↓ Xuống
            </button>
          </div>
        )}
      </div>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh riêng phục vụ qua API kiểm tra quyền
        <img src={photo.url} alt={name} className={CROP_STYLES[cropMode]} />
      )}
      {chapters && albumMatch && photo && (
        <label className={label}>
          Tên chương bắt đầu từ ảnh này
          <input
            className={field}
            maxLength={60}
            value={chapters[slot] || ""}
            placeholder="Để trống nếu cùng chương"
            onChange={(ev) => {
              const title = ev.target.value;
              setChapters((current) => ({ ...current, [slot]: title }));
            }}
          />
        </label>
      )}
      <input
        id={`photo-${slot}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={!!busy || !loaded}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(slot, file);
          e.target.value = "";
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label htmlFor={`photo-${slot}`} className={`${ghost} !min-h-[40px] !px-4 text-[13.5px] ${!!busy || !loaded ? "pointer-events-none opacity-50" : ""}`}>
          {photo ? "Đổi ảnh" : "Chọn ảnh"}
        </label>
        {photo && (
          <button type="button" className={`${ghost} !min-h-[40px] !px-4 text-[13.5px]`} disabled={!!busy} onClick={() => onRemove(photo)}>
            Gỡ {name.toLowerCase()}
          </button>
        )}
      </div>
      {busy === slot && <p role="status" className="mt-2 text-[13px] text-accent">Đang lưu ảnh…</p>}
    </div>
  );
}

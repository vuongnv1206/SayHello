"use client";

import { useState } from "react";
import { subCard } from "@/components/ui/couple-styles";
import { AlbumManager } from "./album-manager";
import { PhotoSlotCard } from "./photo-slot-card";
import { usePhotoUpload, type Chapters, type CropMode } from "./use-photo-upload";

const slots = [
  ["hero", "Ảnh đôi"],
  ["groom", "Ảnh chú rể"],
  ["bride", "Ảnh cô dâu"],
  ...Array.from({ length: 8 }, (_, i) => [`album-${i + 1}`, `Ảnh album ${i + 1}`]),
];

export function PhotoEditor({
  flush,
  slug,
  onChange,
  chapters,
  setChapters,
  theme,
  palette,
  restorePalette,
}: {
  flush: { current: null | (() => Promise<void>) };
  theme: string;
  palette: string;
  restorePalette: (value: string) => void;
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  slug: string;
  onChange: () => void;
}) {
  const [cropMode, setCropMode] = useState<CropMode>("full");
  const uploadState = usePhotoUpload({ flushRef: flush, slug, onChange, chapters, setChapters, theme, palette, restorePalette });

  if (!slug) {
    return <p className="text-[14px] text-ink-muted">Tạo thiệp trước, sau đó chọn Sửa thiệp để tải ảnh cưới của hai bạn.</p>;
  }

  const renderSlots = (list: string[][]) =>
    list.map(([slot, name]) => (
      <PhotoSlotCard
        key={slot}
        slot={slot}
        name={name}
        photo={uploadState.photos.find((p) => p.slot === slot)}
        cropMode={cropMode}
        busy={uploadState.busy}
        loaded={uploadState.loaded}
        chapters={chapters}
        setChapters={setChapters}
        onUpload={(s, f) => void uploadState.upload(s, f)}
        onRemove={(p) => void uploadState.remove(p)}
        onMoveAlbum={(idx, delta) => void uploadState.moveAlbum(idx, delta)}
      />
    ));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-ink-muted">JPEG, PNG hoặc WebP, tối đa 4 MB mỗi ảnh. Ảnh được lưu ngay sau khi tải lên.</p>
        <div className="inline-flex items-center gap-1 rounded-[6px] border border-line bg-subtle p-1 text-[13px]" role="group" aria-label="Xem trước khung cắt ảnh">
          {([["full", "Toàn ảnh"], ["portrait", "Khung 3:4"], ["landscape", "Khung 4:3"]] as const).map(([mode, text]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={cropMode === mode}
              onClick={() => setCropMode(mode)}
              className={`min-h-[34px] cursor-pointer rounded-[6px] px-2.5 font-medium transition-colors ${cropMode === mode ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"}`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <AlbumManager
          theme={theme}
          library={uploadState.photos}
          presentation={uploadState.presentation}
          loaded={uploadState.loaded}
          busy={uploadState.busy}
          progress={uploadState.progress}
          failed={uploadState.failed}
          onAddFiles={(files) => void uploadState.addFiles(files)}
          onSave={(next) => void uploadState.save(next)}
          onMove={uploadState.move}
          onRemove={(p) => void uploadState.remove(p)}
        />
        {renderSlots(slots.slice(0, 3))}
        <details className={`group ${subCard}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[15px] font-medium text-ink [&::-webkit-details-marker]:hidden">
            <span>Các vị trí album cũ (8 ảnh)</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="mt-4 flex flex-col gap-4">{renderSlots(slots.slice(3, 11))}</div>
        </details>
      </div>
      {uploadState.error && <p role="alert" className="mt-3 text-danger">{uploadState.error}</p>}
    </div>
  );
}

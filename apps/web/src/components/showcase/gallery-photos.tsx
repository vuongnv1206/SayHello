"use client";

import { useEffect, useState } from "react";
import { bindPreviewPhotos, previewPhotoIndices } from "../editor/photos/preview-photos";
import { framedBlob } from "../editor/photos/frame-blob";
import { listDraftPhotos, type DraftPhotoRecord } from "../editor/photos/draft-photos";
import { arrangeDraftPhotos, readPlacements } from "../editor/draft-history";
import { DRAFT_KEY } from "../editor/types";
import type { TryNamesState } from "./names-context";

export type PhotoTrial = DraftPhotoRecord[];

export function GalleryPhotos({ photos, change }: { photos: PhotoTrial | null; change: (photos: PhotoTrial | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<{file: File; message: string}[]>([]);
  const [progress, setProgress] = useState("");
  async function load(files: File[] = []) {
    setBusy(true);
    setError("");
    try {
      if (files.length) {
        const { importGalleryPhotos } = await import("../editor/photos/draft-import");
        const failures = await importGalleryPhotos(files, setProgress);
        setFailed(previous => [...previous.filter(entry => !files.includes(entry.file)), ...failures]);
      }
      change(await listDraftPhotos(true));
    } catch {
      setError("Chưa đọc được ảnh. Kiểm tra quyền lưu trên trình duyệt.");
    } finally { setProgress(""); setBusy(false); }
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
      <button type="button" disabled={busy} aria-pressed={photos !== null}
        onClick={() => { setError(""); if (photos) change(null); else void load(); }}
        className="min-h-11 cursor-pointer rounded-full border border-line px-4 font-medium text-ink aria-pressed:bg-accent-soft aria-pressed:text-accent">
        {busy ? progress || "Đang chuẩn bị ảnh…" : photos ? "Trở về mẫu gốc" : "Thử với ảnh của tôi"}
      </button>
      {photos && <>
        <label className="relative inline-flex min-h-11 cursor-pointer items-center rounded-full bg-accent px-4 text-accent-ink focus-within:ring-2">
          {photos.length ? "Thêm ảnh" : "Chọn ảnh"}
          <input type="file" aria-label="Chọn ảnh thử thiệp" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy}
            onChange={e => {
              const files = Array.from(e.target.files || []);
              e.target.value = "";
              if (files.length) void load(files);
            }} />
        </label>
        <p className="text-[13px] text-ink-muted">{photos.length ? "Chạm vào mẫu để thử. " : ""}Ảnh được lưu vào bản nháp trên thiết bị này.</p>
      </>}
      {error && <p className="min-w-0 [overflow-wrap:anywhere]" role="alert">{error}</p>}
      {photos && !busy && failed.length > 0 && <div className="w-full min-w-0">
        <ul role="alert" className="max-h-32 overflow-auto [overflow-wrap:anywhere]">
          {failed.map(({file,message},i) => <li key={i}>{file.name} · {message}</li>)}
        </ul>
        <button type="button" className="min-h-11 cursor-pointer underline underline-offset-4"
          onClick={() => void load(failed.map(entry => entry.file))}>Thử lại {failed.length} ảnh lỗi</button>
        <button type="button" className="ml-4 min-h-11 cursor-pointer text-ink-muted"
          onClick={() => setFailed([])}>Bỏ qua ảnh lỗi</button>
      </div>}
    </div>
  );
}

function visiblePhotos(photos: PhotoTrial, theme: string) {
  const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}");
  const design = draft?.theme === theme ? draft : draft?.savedDesigns?.[theme];
  return arrangeDraftPhotos(photos, readPlacements(design?.placements)).filter(p => !p.hidden);
}

// Only role and focus codes leave the browser. Blob URLs belong to one preview.
export function usePhotoTrial(photos: PhotoTrial | null, theme: string, palette: string, names: TryNamesState, announce: boolean) {
  const [attempt, setAttempt] = useState(0);
  const [html, setHtml] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!photos?.length) return;
    const controller = new AbortController();
    const urls: string[] = [];
    async function render(records: PhotoTrial) {
      const items = visiblePhotos(records, theme);
      const response = await fetch("/api/xem-thu/", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({
          theme, palette, studio: true, hasDraftPhotos: true, kind: announce ? "bao-hy" : undefined,
          groom: names.chu, bride: names.dau, events: [names.ngay ? { date: names.ngay + "T11:00" } : {}],
          draftRoles: items.map(p => p.role[0] || "a").join(""),
          draftFocus: items.map(p => p.focus === 20 ? "t" : p.focus === 80 ? "b" : "c").join(""),
        }),
      });
      if (!response.ok) throw new Error("preview");
      const result = await response.text();
      if (controller.signal.aborted) return;
      for (const index of previewPhotoIndices(result, items.length)) {
        const blob = await framedBlob(items[index]);
        if (controller.signal.aborted) return;
        urls[index] = URL.createObjectURL(blob);
      }
      setHtml(bindPreviewPhotos(result, urls));
    }
    render(photos).catch(() => {
      if (!controller.signal.aborted) setError("Chưa tải được bản thử ảnh.");
    });
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [photos, theme, palette, names, announce, attempt]);
  function retry() {
    setError("");
    setAttempt(n => n + 1);
  }
  return { html, error, retry };
}

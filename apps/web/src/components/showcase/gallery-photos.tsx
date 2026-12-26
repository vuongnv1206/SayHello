"use client";

import { useEffect, useState } from "react";
import { framedBlob } from "../editor/photos/frame-blob";
import { listDraftPhotos, putDraftPhoto, type DraftPhotoRecord } from "../editor/photos/draft-photos";
import { arrangeDraftPhotos, readPlacements } from "../editor/draft-history";
import { DRAFT_KEY } from "../editor/types";
import type { TryNamesState } from "./names-context";

export type PhotoTrial = DraftPhotoRecord[];

export function GalleryPhotos({ photos, change }: { photos: PhotoTrial | null; change: (photos: PhotoTrial | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function load(files: File[] = []) {
    setBusy(true);
    setError("");
    try {
      const records = await listDraftPhotos(true);
      if (files.length) {
        const { prepareDraftImage } = await import("../editor/photos/image-tools");
        let order = records.reduce((max, r) => Math.max(max, r.order), -1) + 1;
        for (const file of files) {
          if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("format");
          const { file: blob, analysis } = await prepareDraftImage(file);
          const record: DraftPhotoRecord = {
            id: "draft-" + crypto.getRandomValues(new Uint32Array(4)).join("-"), name: blob.name, createdAt: Date.now(),
            ...analysis, preserved: true, original: blob === file ? undefined : file, order, focus: analysis.focus ?? 50, role: order === 0 ? "hero" : "", blob,
          };
          await putDraftPhoto(record);
          records.push(record);
          order++;
        }
      }
      change(records);
    } catch (e) {
      setError(e instanceof Error && e.message === "size" ? "Ảnh vẫn quá lớn sau khi nén. Hãy chọn ảnh nhỏ hơn." :
        "Chưa đọc hoặc lưu được ảnh. Kiểm tra quyền lưu và chọn ảnh JPEG, PNG hoặc WebP.");
      change(await listDraftPhotos());
    } finally { setBusy(false); }
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
      <button type="button" disabled={busy} aria-pressed={photos !== null}
        onClick={() => { setError(""); if (photos) change(null); else void load(); }}
        className="min-h-11 cursor-pointer rounded-full border border-line px-4 font-medium text-ink aria-pressed:bg-accent-soft aria-pressed:text-accent">
        {busy ? "Đang chuẩn bị ảnh…" : photos ? "Trở về mẫu gốc" : "Thử với ảnh của tôi"}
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
      {error && <p role="alert">{error}</p>}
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
      for (const item of items) {
        const blob = await framedBlob(item);
        if (controller.signal.aborted) return;
        urls.push(URL.createObjectURL(blob));
      }
      setHtml(result.replace(/\/api\/thiep\/xem-thu\/anh\/draft-(\d+)\//g, (_, index) => urls[Number(index)] || ""));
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

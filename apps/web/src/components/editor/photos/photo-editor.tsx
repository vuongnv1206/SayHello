"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertDialog, DropdownMenu } from "radix-ui";
import { swapDraftPhotos, arrangeDraftPhotos, photoMatch, rotateUnpinned, type PhotoPlacement } from "../draft-history";
import { subCard } from "@/components/ui/couple-styles";
import { Select } from "@/components/ui/form-controls";
import { suggestCover, type CoverFrame } from "./cover-fit";
import { framedBlob } from "./frame-blob";
import { FrameDialog } from "./frame-dialog";
import { PhotoNote } from "./photo-note";
import { AlbumManager } from "./album-manager";
import {
  deleteDraftPhoto, downloadDraftOriginal,
  listDraftPhotos,
  type DraftPhotoRecord,
  type DraftPhotoItem,
} from "./draft-photos";
import { dismissFailures, importPhotos, importState, subscribeImport, subscribePhotos } from "./draft-import";
import { PhotoSlotCard } from "./photo-slot-card";
import { usePhotoUpload, type Chapters, type CropMode } from "./use-photo-upload";

const slots = [
  ["hero", "Ảnh đôi"],
  ["groom", "Ảnh chú rể"],
  ["bride", "Ảnh cô dâu"],
  ...Array.from({ length: 8 }, (_, i) => [`album-${i + 1}`, `Ảnh album ${i + 1}`]),
];

const FOCUS_LABELS: Record<20 | 50 | 80, string> = { 20: "Trên", 50: "Giữa", 80: "Dưới" };

type PlacementProps = { coverFrame?: CoverFrame; placements?: PhotoPlacement[]; setPlacements: (items: PhotoPlacement[]) => void };

type LibraryItem = DraftPhotoItem & PhotoPlacement & { blob: Blob };

function PreviewImage({ item, index }: { item: LibraryItem; index: number }) {
  const target = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!target.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "240px" });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, []);
  const visible = near || typeof IntersectionObserver === "undefined";
  const [preview, setPreview] = useState<{ url: string; frame: PhotoPlacement["frame"] }>();
  const { id, blob, frame } = item;
  useEffect(() => {
    if (!visible || !frame) return;
    let active = true;
    let url = "";
    framedBlob({ id, blob, frame }).then(result => {
      if (active) {
        url = URL.createObjectURL(result);
        setPreview({ url, frame });
      }
    }).catch(() => { if (active) setPreview(undefined); });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, blob, frame, visible]);
  // eslint-disable-next-line @next/next/no-img-element -- local draft
  return <img ref={target} decoding="async" src={visible ? (frame && preview?.frame === frame && preview.url) || item.url : undefined} alt={`Ảnh nháp ${index + 1}`} className="h-full w-full object-cover" style={{ objectPosition: `50% ${item.focus}%` }} />;
}

function ImportProgress() {
  const { status } = useSyncExternalStore(subscribeImport, importState);
  return status || "+ Kéo thả hoặc chọn ảnh cưới";
}

function DraftPhotoUploader({ coverFrame, theme, onChange, placements, setPlacements }: PlacementProps & { theme: string; onChange: () => void }) {
  const [editingId, editFrame] = useState("");
  const [swapping, setSwapping] = useState("");
  const [library, setItems] = useState<LibraryItem[]>([]);
  const items = arrangeDraftPhotos(library, placements);
  const [removeId, confirmRemove] = useState("");
  const removing = items.find(item => item.id === removeId);
  const suggestion = suggestCover(items, coverFrame);
  const editing = items.find(item => item.id === editingId);
  const originals = new Map<string, number>();
  const matches = items.map((item, i) => {
    if (item.digest) {
      const first = originals.get(item.digest);
      if (first !== undefined) return "Trùng ảnh " + (first + 1);
      originals.set(item.digest, i);
    }
    for (let j = i - 1; j >= Math.max(0, i - 12); j--) {
      if (photoMatch(item, items[j]) === "similar") return "Gần giống ảnh " + (j + 1);
    }
    return "";
  });
  const busy = useSyncExternalStore(subscribeImport, () => !!importState().status);
  const failed = useSyncExternalStore(subscribeImport, () => importState().failed);
  const addedUrls = useRef(new Set<string>());
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const urls = addedUrls.current;
    const seen = new Set<string>();
    function append(records: DraftPhotoRecord[]) {
      if (!active) return;
      const mapped: LibraryItem[] = [];
      for (const r of records) {
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        const url = URL.createObjectURL(r.blob);
        urls.add(url);
        mapped.push({ ratio: r.ratio, blob: r.blob, preserved: r.preserved, sample: r.sample, digest: r.digest, id: r.id, name: r.name, role: r.role, focus: r.focus, order: r.order, createdAt: r.createdAt, url, size: r.blob.size });
      }
      if (mapped.length) setItems(prev => [...prev, ...mapped].sort((a,b) => a.order - b.order || a.createdAt - b.createdAt));
    }
    const unsubscribe = subscribePhotos(append);
    listDraftPhotos(true).then(append).catch(() => {
      if (active) setError("Chưa đọc được ảnh nháp. Kiểm tra quyền lưu trên trình duyệt.");
    });
    return () => {
      active = false;
      unsubscribe();
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function addFiles(files: File[]) {
    setError("");
    importPhotos(files, onChange);
  }

  function changePlacement(id: string, patch: Partial<PhotoPlacement>) {
    setPlacements(items.map(it => it.id === id ? { ...it, ...patch }
      : patch.role && it.role === patch.role ? { ...it, role: "" } : it));
  }

  async function remove(item: DraftPhotoItem) {
    try { await deleteDraftPhoto(item.id); }
    catch { setError("Chưa xoá được ảnh. Vui lòng thử lại."); return; }
    URL.revokeObjectURL(item.url);
    setItems((prev) => prev.filter((it) => it.id !== item.id));
    addedUrls.current.delete(item.url);
    onChange();
  }

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const files = Array.from(e.dataTransfer.files || []);
          if (files.length) void addFiles(files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-[6px] border-2 border-dashed px-4 py-7 text-center transition-colors ${dragging ? "border-accent bg-accent-soft/40" : "border-line-strong bg-subtle/60 hover:border-accent/70 hover:bg-subtle"}`}
      >
        <input
          type="file"
          multiple
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Tải ảnh cưới nháp"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            if (files.length) void addFiles(files);
          }}
        />
        <span className="text-[15px] font-semibold text-ink"><ImportProgress /></span>
        <span className="mt-1 text-[13px] text-ink-muted">Giữ ảnh gốc trên thiết bị đến khi lưu thiệp. Chỉ tải bản dùng cho thiệp lên máy chủ.</span>
      </label>

      {error && <p role="alert" className="mt-2.5 text-[13px] text-danger">{error}</p>}

      {failed.length > 0 && !busy && (
        <div role="alert" className="mt-3 text-[13px]">
          <ul className="max-h-32 overflow-auto text-danger">
            {failed.map(({ file, message }, index) => (
              <li key={index} className="break-all">{file.name} · {message}</li>
            ))}
          </ul>
          <button type="button" className="min-h-11 font-semibold text-ink underline" onClick={() => void addFiles(failed.map(entry => entry.file))}>
            Thử lại ảnh lỗi
          </button>
          <button type="button" className="ml-4 min-h-11 text-ink-muted" onClick={dismissFailures}>Bỏ qua</button>
        </div>
      )}
      {editing && <FrameDialog url={editing.url} initial={editing.frame} close={() => editFrame("")} apply={frame => {
        changePlacement(editing.id, { frame, pinned: true, focus: 50 });
        editFrame("");
      }} />}
      {!busy && !swapping && suggestion && (
        <button type="button" className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-xl bg-subtle p-2 text-left text-sm text-ink"
          onClick={() => setPlacements(swapDraftPhotos(items, suggestion.hero, items[suggestion.index].id))}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local draft */}
          <img alt="" className="size-12 shrink-0 rounded-lg object-cover" src={items[suggestion.index].url} />
          <span>Thử ảnh {suggestion.index + 1} làm bìa<span className="block text-[13px] text-ink-muted">Ảnh này ít bị cắt hơn trong khung hiện tại.</span></span>
        </button>
      )}
      {swapping && (
        <div className="sticky top-0 z-10 mt-2 flex items-center justify-between rounded-lg bg-subtle px-3 text-[13px] text-ink">
          Chọn ảnh đổi với ảnh {items.findIndex(item => item.id === swapping) + 1}
          <button type="button" className="min-h-11 px-2 underline" onClick={() => setSwapping("")}>Hủy</button>
        </div>
      )}
      {!swapping && items.filter(item => !item.pinned && !item.hidden).length > 1 && (
        <button type="button" className="mt-3 min-h-11 cursor-pointer text-[14px] underline underline-offset-4"
          onClick={() => setPlacements(rotateUnpinned(items))}>Thử cách sắp ảnh khác</button>
      )}
      {items.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item, idx) => (
            <div key={item.id} className="overflow-hidden rounded-[6px] border border-line bg-subtle/40">
              <div
                title="Chạm lên phần trên / giữa / dưới ảnh để chọn vùng hiển thị"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
                  const nextFocus: 20 | 50 | 80 = relY < 0.34 ? 20 : relY > 0.66 ? 80 : 50;
                  changePlacement(item.id, { focus: nextFocus, pinned: true });
                }}
                className="relative aspect-[4/5] cursor-crosshair overflow-hidden bg-subtle"
              >
                <PreviewImage item={item} index={idx} />
                <span className="absolute bottom-7 left-1 rounded-[4px] bg-black/65 px-2 py-0.5 text-[13px] font-medium text-white">
                  #{idx + 1} · {FOCUS_LABELS[item.focus]}
                </span>
                {matches[idx] && <span className="pointer-events-none absolute inset-x-1 bottom-1 rounded bg-black/75 px-1 text-center text-[13px] text-white">
                  {matches[idx]}
                </span>}
                {swapping ? (
                  <button type="button" disabled={!!item.hidden} aria-label={`Đổi với ảnh ${idx + 1}`}
                    className="absolute inset-0 grid place-items-center bg-black/40 text-[13px] font-semibold text-white disabled:bg-black/70"
                    onClick={e => {
                      e.stopPropagation();
                      if (swapping !== item.id) setPlacements(swapDraftPhotos(items, swapping, item.id));
                      setSwapping("");
                    }}>
                    {item.hidden ? "Đã ẩn" : swapping === item.id ? "Hủy" : "Đổi chỗ"}
                  </button>
                ) : (
                  <div className="absolute right-1 top-1" onClick={e => e.stopPropagation()}>
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger aria-label={`Tùy chọn ảnh ${idx + 1}`} className="grid size-10 place-items-center rounded-full bg-black/65 text-white">•••</DropdownMenu.Trigger>
                      <DropdownMenu.Portal>
                        <DropdownMenu.Content align="end" collisionPadding={8} className="z-[9999] rounded-xl border border-line bg-subtle p-1 text-sm text-ink shadow-lg">
                          {!item.hidden && <DropdownMenu.Item className="cursor-pointer rounded-lg px-4 py-3 focus:bg-accent-soft" onSelect={() => editFrame(item.id)}>Căn ảnh</DropdownMenu.Item>}
                          {!item.hidden && items.some(other => !other.hidden && other.id !== item.id) &&
                            <DropdownMenu.Item className="cursor-pointer rounded-lg px-4 py-3 focus:bg-accent-soft" onSelect={() => setSwapping(item.id)}>Đổi chỗ</DropdownMenu.Item>}
                          {item.preserved && <DropdownMenu.Item className="cursor-pointer rounded-lg px-4 py-3 focus:bg-accent-soft"
                            onSelect={() => void downloadDraftOriginal(item.id).catch(() => setError("Chưa tải được ảnh gốc trên thiết bị này."))}>Tải ảnh gốc</DropdownMenu.Item>}
                          <DropdownMenu.Item aria-label={`Xoá ảnh nháp ${idx + 1}`} className="cursor-pointer rounded-lg px-4 py-3 text-danger focus:bg-accent-soft" onSelect={() => confirmRemove(item.id)}>Xoá khỏi kho…</DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                  </div>
                )}
              </div>
              <div hidden={!!swapping} className="p-2">
                <button type="button" aria-label={`${item.hidden ? "Hiện" : "Ẩn"} ảnh ${idx + 1}`}
                  className="min-h-10 w-full cursor-pointer text-[13px] underline underline-offset-4"
                  onClick={() => changePlacement(item.id, { hidden: !item.hidden })}>
                  {item.hidden ? "Hiện lại trên thiệp" : "Ẩn trên mẫu này"}
                </button>
                {!item.hidden && <>
                <button type="button" aria-pressed={!!item.pinned} aria-label={`Ghim ảnh ${idx + 1}`}
                  className="mb-1 min-h-10 w-full cursor-pointer rounded-lg text-[13px] aria-pressed:bg-[var(--studio-hover)]"
                  onClick={() => changePlacement(item.id, { pinned: !item.pinned })}>
                  {item.pinned ? "Đã ghim" : "Ghim vị trí"}
                </button>
                <Select size="xs" ariaLabel={`Vai trò ảnh ${idx + 1}`} value={item.role} onChange={(next) => changePlacement(item.id, { role: next as DraftPhotoItem["role"], pinned: true })}>
                  <option value="">Trong album</option>
                  <option value="hero">Ảnh đôi chính</option>
                  <option value="bride">Cô dâu</option>
                  <option value="groom">Chú rể</option>
                  <option value="thanks">Ảnh kết</option>
                </Select>
                {theme === "korean" && item.id !== (items.find(it => !it.hidden && it.role === "hero") ?? items.find(it => !it.hidden))?.id &&
                  item.id !== (items.find(it => !it.hidden && it.role === "thanks") ?? items.filter(it => !it.hidden).at(-1))?.id && (
                  <PhotoNote key={item.note} index={idx} value={item.note} onCommit={note => changePlacement(item.id, { note })} />
                )}
                </>}
              </div>
            </div>
          ))}
        </div>
      )}
      {removing && <AlertDialog.Root open onOpenChange={open => { if (!open) confirmRemove(""); }}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-[160] bg-black/45" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[161] max-h-[90dvh] w-[min(92vw,400px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--studio-chrome-solid,var(--background))] p-5 text-ink shadow-xl">
            <AlertDialog.Title className="text-lg font-semibold">Xóa ảnh khỏi kho?</AlertDialog.Title>
            <div className="my-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- Local draft thumbnail */}
              <img src={removing.url} alt="Ảnh sắp xóa" className="size-16 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 text-sm [overflow-wrap:anywhere]">{removing.name}</span>
            </div>
            <AlertDialog.Description className="text-base">
              Ảnh sẽ bị xóa khỏi tất cả mẫu trong bản nháp trên thiết bị này. Bạn không thể hoàn tác việc xóa.
            </AlertDialog.Description>
            <div className="mt-4 grid gap-2">
              {!removing.hidden && <AlertDialog.Action className="min-h-11 cursor-pointer rounded-xl bg-accent text-accent-ink"
                onClick={() => changePlacement(removing.id, { hidden: true })}>Chỉ ẩn trên mẫu này</AlertDialog.Action>}
              <AlertDialog.Action className="min-h-11 cursor-pointer text-danger" onClick={() => void remove(removing)}>Xóa khỏi kho</AlertDialog.Action>
              <AlertDialog.Cancel className="min-h-11 cursor-pointer rounded-xl border border-line">Huỷ</AlertDialog.Cancel>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>}
    </div>
  );
}

export function PhotoEditor({
  studioRevision,
  coverFrame,
  placements, setPlacements,
  flush,
  slug,
  onChange,
  chapters,
  setChapters,
  theme,
  palette,
  restorePalette,
}: {
  coverFrame?: CoverFrame;
  placements?: PhotoPlacement[];
  setPlacements: (items: PhotoPlacement[]) => void;
  flush: { current: null | (() => Promise<void>) };
  theme: string;
  palette: string;
  restorePalette: (value: string) => void;
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  studioRevision?: string;
  slug: string;
  onChange: () => void;
}) {
  const [cropMode, setCropMode] = useState<CropMode>("full");
  const uploadState = usePhotoUpload({ studioRevision, flushRef: flush, slug, onChange, chapters, setChapters, theme, palette, restorePalette });

  if (!slug) {
    return <DraftPhotoUploader coverFrame={coverFrame} theme={theme} onChange={onChange} placements={placements} setPlacements={setPlacements} />;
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
        <p className="text-[13.5px] text-ink-muted">{studioRevision ? "Ảnh được lưu vào nháp. Khách chỉ thấy thay đổi sau khi bạn lưu thiệp." : "Ảnh được nén và lưu ngay sau khi chọn."}</p>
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
        <details className={`group ${subCard}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[14px] font-medium text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            <span>Vị trí ảnh cố định (nâng cao / dữ liệu cũ)</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="mt-4 flex flex-col gap-4">{renderSlots(slots)}</div>
        </details>
      </div>
      {uploadState.error && <p role="alert" className="mt-3 text-danger">{uploadState.error}</p>}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { field, ghost, label, subCard } from "@/components/couple-styles";

type Photo = { slot: string; id: string; url: string };
type CropMode = "full" | "portrait" | "landscape";

const slots = [
  ["hero", "Ảnh đôi"],
  ["groom", "Ảnh chú rể"],
  ["bride", "Ảnh cô dâu"],
  ...Array.from({ length: 8 }, (_, i) => [`album-${i + 1}`, `Ảnh album ${i + 1}`]),
  ["hero-cutout", "Ảnh đôi tách nền"],
  ["groom-cutout", "Chú rể tách nền"],
  ["bride-cutout", "Cô dâu tách nền"],
];

const CROP_STYLES: Record<CropMode, string> = {
  full: "mb-3 max-h-64 max-w-full rounded-[6px] object-contain",
  portrait: "mb-3 aspect-[3/4] w-44 rounded-[6px] border border-line object-cover object-top",
  landscape: "mb-3 aspect-[4/3] w-64 max-w-full rounded-[6px] border border-line object-cover object-center",
};

type Chapters = Record<string, string>;
export function PhotoEditor({ slug, onChange, chapters, setChapters }: {
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  slug: string | null; onChange: () => void }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [cropMode, setCropMode] = useState<CropMode>("full");

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/cua-toi/thiep/${slug}/anh/`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) {
          setPhotos(data.photos);
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  async function uploadBlob(slot: string, blob: Blob) {
    const response = await fetch(`/api/cua-toi/thiep/${slug}/anh/?slot=${slot}`, {
      method: "POST",
      headers: { "Content-Type": blob.type || "image/webp" },
      body: blob,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data.photo as Photo;
  }

  async function upload(slot: string, file: File) {
    if (file.size > 4 * 1024 * 1024) return setError("Ảnh tối đa 4 MB. Vui lòng giảm kích thước rồi thử lại.");
    setBusy(slot);
    setError("");
    try {
      const photo = await uploadBlob(slot, file);
      setPhotos((list) => [...list.filter((p) => p.slot !== slot), photo]);
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa tải được ảnh");
    } finally {
      setBusy("");
    }
  }

  async function remove(photo: Photo) {
    setBusy(photo.slot);
    setError("");
    try {
      const r = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot: photo.slot, id: photo.id }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setPhotos((list) => list.filter((p) => p.id !== photo.id));
      if (chapters) setChapters(current => ({...current, [photo.slot]: ""}));
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa xoá được ảnh");
    } finally {
      setBusy("");
    }
  }

  async function moveAlbum(fromIndex: number, delta: -1 | 1) {
    const toIndex = fromIndex + delta;
    if (toIndex < 1 || toIndex > 8) return;
    const fromSlot = `album-${fromIndex}`;
    const toSlot = `album-${toIndex}`;
    const fromPhoto = photos.find((p) => p.slot === fromSlot);
    if (!fromPhoto) return;
    const toPhoto = photos.find((p) => p.slot === toSlot);

    setBusy(fromSlot);
    setError("");
    try {
      const fromBlob = await fetch(fromPhoto.url).then((r) => {
        if (!r.ok) throw new Error("Không đọc được ảnh để đổi vị trí");
        return r.blob();
      });
      const toBlob = toPhoto
        ? await fetch(toPhoto.url).then((r) => {
            if (!r.ok) throw new Error("Không đọc được ảnh đích để đổi vị trí");
            return r.blob();
          })
        : null;

      const movedTo = await uploadBlob(toSlot, fromBlob);
      if (toBlob) {
        const movedFrom = await uploadBlob(fromSlot, toBlob);
        setPhotos((list) => [
          ...list.filter((p) => p.slot !== fromSlot && p.slot !== toSlot),
          movedTo,
          movedFrom,
        ]);
      } else {
        const delRes = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slot: fromSlot, id: fromPhoto.id }),
        });
        if (!delRes.ok) throw new Error("Đã sao chép sang vị trí mới nhưng chưa gỡ ảnh cũ");
        setPhotos((list) => [
          ...list.filter((p) => p.slot !== fromSlot && p.slot !== toSlot),
          movedTo,
        ]);
      }
      if (chapters) setChapters(current => ({...current, [toSlot]: current[fromSlot] || "", [fromSlot]: current[toSlot] || ""}));
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa đổi được thứ tự ảnh");
    } finally {
      setBusy("");
    }
  }

  async function aiCutout(sourceSlot: string) {
    setBusy(`${sourceSlot}-ai`);
    setError("");
    try {
      const response = await fetch(`/api/cua-toi/thiep/${slug}/anh/tach-nen/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceSlot }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPhotos((list) => [...list.filter((p) => p.slot !== data.photo.slot), data.photo]);
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa tách nền được ảnh");
    } finally {
      setBusy("");
    }
  }

  const AI_SOURCES = new Set(["hero", "groom", "bride"]);
  const renderSlots = (list: string[][]) =>
    list.map(([slot, name]) => {
      const photo = photos.find((p) => p.slot === slot);
      const cutout = AI_SOURCES.has(slot) ? photos.find((p) => p.slot === `${slot}-cutout`) : undefined;
      const albumMatch = /^album-(\d+)$/.exec(slot);
      const albumIndex = albumMatch ? Number(albumMatch[1]) : 0;

      return (
        <div key={slot} className={subCard}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`photo-${slot}`} className={`${label} !mb-0`}>
              {name}
            </label>
            {photo && albumIndex > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!!busy || albumIndex <= 1}
                  onClick={() => void moveAlbum(albumIndex, -1)}
                  className={`${ghost} !min-h-[36px] !px-3 text-[13px]`}
                  aria-label={`Đưa ${name} lên trước`}
                >
                  ↑ Lên
                </button>
                <button
                  type="button"
                  disabled={!!busy || albumIndex >= 8}
                  onClick={() => void moveAlbum(albumIndex, 1)}
                  className={`${ghost} !min-h-[36px] !px-3 text-[13px]`}
                  aria-label={`Đưa ${name} xuống sau`}
                >
                  ↓ Xuống
                </button>
              </div>
            )}
          </div>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh riêng phục vụ qua API kiểm tra quyền
            <img src={photo.url} alt={name} className={CROP_STYLES[cropMode]} />
          )}
          {chapters && albumMatch && photo && <label className={label}>
            Tên chương bắt đầu từ ảnh này
            <input className={field} maxLength={60} value={chapters[slot] || ""} placeholder="Để trống nếu cùng chương"
              onChange={ev => { const title = ev.target.value; setChapters(current => ({...current, [slot]: title})); }} />
          </label>}
          <input
            id={`photo-${slot}`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={!!busy || !loaded}
            className={field}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(slot, file);
              e.target.value = "";
            }}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {photo && AI_SOURCES.has(slot) && (
              <button type="button" className={ghost} disabled={!!busy} onClick={() => aiCutout(slot)}>
                {busy === `${slot}-ai` ? "AI đang tách nền…" : cutout ? "Tách nền AI lại (2.5D)" : "Tách nền AI (2.5D)"}
              </button>
            )}
            {photo && (
              <button type="button" className={ghost} disabled={!!busy} onClick={() => remove(photo)}>
                Gỡ {name.toLowerCase()}
              </button>
            )}
          </div>
          {cutout && (
            <div className="mt-3 rounded-[6px] border border-accent/30 bg-black/25 p-2.5">
              <p className="mb-1.5 text-[13px] text-accent">Bản tách nền 2.5D sẵn sàng:</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh cutout phục vụ qua API kiểm tra quyền */}
              <img src={cutout.url} alt={`${name} tách nền`} className="max-h-36 max-w-full rounded-[6px] object-contain" />
            </div>
          )}
          {busy === slot && <p role="status" className="mt-2 text-[13px] text-accent">Đang lưu ảnh…</p>}
        </div>
      );
    });

  if (!slug) {
    return <p className="text-[14px] text-ink-muted">Tạo thiệp trước, sau đó chọn Sửa thiệp để tải ảnh cưới của hai bạn.</p>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-ink-muted">
          JPEG, PNG hoặc WebP, tối đa 4 MB mỗi ảnh. Ảnh được lưu ngay sau khi tải lên.
        </p>
        <div className="inline-flex items-center gap-1 rounded-[6px] border border-line bg-subtle p-1 text-[13px]" role="group" aria-label="Xem trước khung cắt ảnh">
          {(
            [
              ["full", "Toàn ảnh"],
              ["portrait", "Khung 3:4"],
              ["landscape", "Khung 4:3"],
            ] as const
          ).map(([mode, text]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={cropMode === mode}
              onClick={() => setCropMode(mode)}
              className={`min-h-[34px] cursor-pointer rounded-[6px] px-2.5 font-medium transition-colors ${
                cropMode === mode ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {renderSlots(slots.slice(0, 3))}
        <details className={subCard}>
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Album ảnh cưới (tối đa 8 ảnh — có nút đổi thứ tự)</summary>
          <div className="mt-4 flex flex-col gap-4">{renderSlots(slots.slice(3, 11))}</div>
        </details>
        <details className={subCard}>
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Ảnh tách nền (không bắt buộc)</summary>
          <p className="my-3 text-[14px] text-ink-muted">Dùng cho khung có hiệu ứng người nhô ra. Bạn có thể tải PNG trong suốt đã chuẩn bị sẵn.</p>
          <div className="flex flex-col gap-4">{renderSlots(slots.slice(11))}</div>
        </details>
      </div>
      {error && <p role="alert" className="mt-3 text-danger">{error}</p>}
    </div>
  );
}

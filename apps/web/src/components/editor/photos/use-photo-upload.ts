"use client";

import { useEffect, useRef, useState } from "react";
import { arrange, roles, type PhotoLayout } from "@/lib/photo-layout";

export type Photo = { slot: string; id: string; url: string };
export type CropMode = "full" | "portrait" | "landscape";
export type Chapters = Record<string, string>;

export function usePhotoUpload({
  flushRef,
  slug,
  onChange,
  setChapters,
  chapters,
  theme,
  palette,
  restorePalette,
}: {
  flushRef: { current: null | (() => Promise<void>) };
  slug: string;
  onChange: () => void;
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  theme: string;
  palette: string;
  restorePalette: (value: string) => void;
}) {
  const [layout, setLayout] = useState<PhotoLayout | null>(null);
  const revision = useRef(0);
  const lastPalette = useRef(palette);
  const [progress, setProgress] = useState("");
  const [failed, setFailed] = useState<File[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const queue = useRef(Promise.resolve());
  const saveError = useRef("");

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/cua-toi/thiep/${slug}/anh/?theme=${encodeURIComponent(theme)}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) {
          setPhotos(data.photos);
          const saved = data.layout?.data;
          revision.current = data.layout?.revision || 0;
          if (saved) {
            setLayout(arrange(data.photos, saved));
            if (!lastPalette.current && saved.palette) {
              lastPalette.current = saved.palette;
              restorePalette(saved.palette);
            }
          }
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [slug, theme, restorePalette]);

  const presentation = arrange(photos, layout);

  function save(next: PhotoLayout) {
    setLayout(next);
    queue.current = queue.current
      .then(async () => {
        const response = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme, revision: revision.current, data: { ...next, palette } }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        revision.current = result.revision;
        saveError.current = "";
        setError("");
        onChange();
      })
      .catch((e) => {
        saveError.current = e.message || "Chưa lưu được bố cục";
        setError(saveError.current);
      });
    return queue.current;
  }

  useEffect(() => {
    flushRef.current = async () => {
      if (busy) throw new Error("Vui lòng chờ ảnh tải xong.");
      await queue.current;
      if (saveError.current) throw new Error(saveError.current);
      if (loaded && !layout && photos.some((p) => p.slot.startsWith("library-"))) {
        await save(presentation);
        if (saveError.current) throw new Error(saveError.current);
      }
    };
    return () => {
      flushRef.current = null;
    };
  });

  useEffect(() => {
    if (loaded && lastPalette.current !== palette) {
      lastPalette.current = palette;
      void save(presentation);
    }
  });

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

  async function addFiles(files: File[]) {
    setBusy("library");
    setError("");
    const retry: File[] = [];
    const added: Photo[] = [];
    const wide: Photo[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Đang tải ảnh ${index + 1} / ${files.length}`);
        try {
          if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh quá 4 MB");
          const image = await createImageBitmap(file);
          const landscape = image.width > image.height;
          image.close();
          const item = await uploadBlob("library", file);
          added.push(item);
          if (landscape) wide.push(item);
        } catch {
          retry.push(file);
        }
      }
      if (added.length) {
        setPhotos([...photos, ...added]);
        const next = { ...presentation, order: [...presentation.order, ...added.map((p) => p.id)] };
        next.roles.hero ||= (wide[0] || added[0]).id;
        if (next.order.length > 1) next.roles.thanks ||= next.order.at(-1)!;
        await save(next);
      }
      setFailed(retry);
    } finally {
      setBusy("");
      setProgress("");
    }
  }

  function move(id: string, delta: number) {
    const order = [...presentation.order];
    const index = order.indexOf(id);
    if (index < 0 || index + delta < 0 || index + delta >= order.length) return;
    [order[index], order[index + delta]] = [order[index + delta], order[index]];
    void save({ ...presentation, order });
  }

  async function upload(slot: string, file: File) {
    if (file.size > 4 * 1024 * 1024) return setError("Ảnh tối đa 4 MB. Vui lòng giảm kích thước rồi thử lại.");
    setBusy(slot);
    setError("");
    try {
      const photo = await uploadBlob(slot, file);
      if (layout) {
        const previous = photos.find((p) => p.slot === slot);
        const next = { ...presentation, roles: { ...presentation.roles } };
        if (previous) {
          next.order = next.order.map((id) => (id === previous.id ? photo.id : id));
          for (const key of Object.keys(next.roles)) if (next.roles[key] === previous.id) next.roles[key] = photo.id;
          delete next.focus[previous.id];
        } else if (slot.startsWith("album-")) next.order.push(photo.id);
        if (Object.hasOwn(roles, slot)) next.roles[slot] = photo.id;
        await save(next);
      }
      setPhotos((list) => [...list.filter((p) => p.slot !== slot), photo]);
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa tải được ảnh");
    } finally {
      setBusy("");
    }
  }

  async function remove(photo: Photo) {
    if (photo.slot.startsWith("library-") && !confirm("Xóa ảnh khỏi thư viện và mọi mẫu đang dùng ảnh này? Muốn giữ ảnh, hãy bỏ chọn trong album.")) return;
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
      if (chapters) setChapters((current) => ({ ...current, [photo.slot]: "" }));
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
        setPhotos((list) => [...list.filter((p) => p.slot !== fromSlot && p.slot !== toSlot), movedTo, movedFrom]);
      } else {
        const delRes = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slot: fromSlot, id: fromPhoto.id }),
        });
        if (!delRes.ok) throw new Error("Đã sao chép sang vị trí mới nhưng chưa gỡ ảnh cũ");
        setPhotos((list) => [...list.filter((p) => p.slot !== fromSlot && p.slot !== toSlot), movedTo]);
      }
      if (chapters) setChapters((current) => ({ ...current, [toSlot]: current[fromSlot] || "", [fromSlot]: current[toSlot] || "" }));
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa đổi được thứ tự ảnh");
    } finally {
      setBusy("");
    }
  }

  return { photos, presentation, busy, error, loaded, progress, failed, save, addFiles, move, upload, remove, moveAlbum };
}

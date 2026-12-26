"use client";

import { useEffect, useRef, useState } from "react";
import { arrange, roles, type LayoutRecord, type PhotoLayout } from "@/lib/photo-layout";
import { compressImage } from "./image-tools";

export type Photo = { slot: string; id: string; url: string };
export type CropMode = "full" | "portrait" | "landscape";
export type Chapters = Record<string, string>;

export function usePhotoUpload({
  studioRevision,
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
  studioRevision?: string;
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
          headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": "application/json" },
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
      headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": blob.type || "image/webp" },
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
      for (const [index, rawFile] of files.entries()) {
        setProgress(`Đang xử lý & tải ảnh ${index + 1} / ${files.length}`);
        try {
          const file = await compressImage(rawFile);
          if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh quá 4 MB");
          const image = await createImageBitmap(file);
          const landscape = image.width > image.height;
          image.close();
          const item = await uploadBlob("library", file);
          added.push(item);
          if (landscape) wide.push(item);
        } catch {
          retry.push(rawFile);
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

  async function upload(slot: string, rawFile: File) {
    setBusy(slot);
    setError("");
    try {
      const file = await compressImage(rawFile);
      if (file.size > 4 * 1024 * 1024) return setError("Ảnh tối đa 4 MB. Vui lòng chọn ảnh nhỏ hơn.");
      const photo = await uploadBlob(slot, file);
      if (layout) {
        const previous = photos.find((p) => p.slot === slot);
        const next = { ...presentation, roles: { ...presentation.roles } };
        if (previous) {
          next.order = next.order.map((id) => (id === previous.id ? photo.id : id));
          for (const key of Object.keys(next.roles)) if (next.roles[key] === previous.id) next.roles[key] = photo.id;
          delete next.focus[previous.id];
          if (next.notes) delete next.notes[previous.id];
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
        headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": "application/json" },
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
          headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": "application/json" },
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

export type ServerPhotoUploadResult =
  | { ok: true; photo: Photo; layout: PhotoLayout; revision: number }
  | { ok: false; needsAuth?: boolean; conflict?: boolean; error: string };

/** Tải một ảnh lên thiệp đã lưu (GET layout -> POST ?slot=library -> PATCH layout), tự thử lại 1 lần khi 409. */
export async function uploadInvitePhotoForRole(params: {
  studioRevision?: string;
  slug: string;
  theme: string;
  palette?: string;
  blob: Blob;
  role?: "" | "hero" | "bride" | "groom" | "thanks";
  replacePhotoId?: string;
}): Promise<ServerPhotoUploadResult> {
  const { studioRevision, slug, theme, palette = "", blob, role = "", replacePhotoId } = params;
  const encodedSlug = encodeURIComponent(slug);
  const getUrl = `/api/cua-toi/thiep/${encodedSlug}/anh/?theme=${encodeURIComponent(theme)}`;

  const fetchState = async (): Promise<
    | { ok: true; photos: Photo[]; layout: LayoutRecord | null }
    | { ok: false; needsAuth?: boolean; error: string }
  > => {
    const res = await fetch(getUrl, { cache: "no-store" });
    if (res.status === 401) return { ok: false, needsAuth: true, error: "Vui lòng đăng nhập để lưu ảnh." };
    const body = (await res.json().catch(() => null)) as {
      error?: string;
      photos?: Photo[];
      layout?: LayoutRecord | null;
    } | null;
    if (!res.ok || !body?.photos) {
      return { ok: false, error: body?.error || "Chưa đọc được ảnh thiệp." };
    }
    return { ok: true, photos: body.photos, layout: body.layout ?? null };
  };

  const initial = await fetchState();
  if (!initial.ok) {
    return { ok: false, needsAuth: initial.needsAuth, error: initial.error };
  }

  const uploadRes = await fetch(`/api/cua-toi/thiep/${encodedSlug}/anh/?slot=library`, {
    method: "POST",
    headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": blob.type || "image/webp" },
    body: blob,
  });
  if (uploadRes.status === 401) {
    return { ok: false, needsAuth: true, error: "Vui lòng đăng nhập để lưu ảnh." };
  }
  const uploadData = (await uploadRes.json().catch(() => null)) as { photo?: Photo; error?: string } | null;
  if (!uploadRes.ok || !uploadData?.photo) {
    return { ok: false, error: uploadData?.error || "Chưa tải được ảnh lên." };
  }
  const uploaded = uploadData.photo;

  const buildNextLayout = (photos: Photo[], saved: PhotoLayout | null): PhotoLayout => {
    const base = arrange(photos, saved);
    const nextRoles = { ...base.roles };
    let nextOrder = [...base.order];

    if (replacePhotoId && nextOrder.includes(replacePhotoId)) {
      nextOrder = nextOrder
        .filter((id) => id !== uploaded.id)
        .map((id) => (id === replacePhotoId ? uploaded.id : id));
    } else if (!role || nextOrder.length === 0) {
      if (!nextOrder.includes(uploaded.id)) nextOrder.push(uploaded.id);
    }

    if (role && Object.hasOwn(roles, role)) {
      nextRoles[role] = uploaded.id;
    }

    return {
      roles: nextRoles,
      order: nextOrder,
      palette: base.palette || palette,
      focus: base.focus,
      ...(base.notes ? { notes: base.notes } : {}),
    };
  };

  const patchLayout = async (revision: number, data: PhotoLayout) => {
    const res = await fetch(`/api/cua-toi/thiep/${encodedSlug}/anh/`, {
      method: "PATCH",
      headers: { ...(studioRevision ? {"X-Studio-Revision":studioRevision} : {}), "Content-Type": "application/json" },
      body: JSON.stringify({ theme, revision, data }),
    });
    const body = (await res.json().catch(() => null)) as (LayoutRecord & { error?: string }) | null;
    return { status: res.status, ok: res.ok, body };
  };

  let nextLayout = buildNextLayout(initial.photos, initial.layout?.data ?? null);
  let patchRes = await patchLayout(initial.layout?.revision ?? 0, nextLayout);

  if (patchRes.status === 409) {
    const refreshed = await fetchState();
    if (!refreshed.ok) {
      return { ok: false, conflict: true, needsAuth: refreshed.needsAuth, error: refreshed.error };
    }
    nextLayout = buildNextLayout(refreshed.photos, refreshed.layout?.data ?? null);
    patchRes = await patchLayout(refreshed.layout?.revision ?? 0, nextLayout);
  }

  if (patchRes.status === 401) {
    return { ok: false, needsAuth: true, error: "Vui lòng đăng nhập để lưu ảnh." };
  }
  if (!patchRes.ok || !patchRes.body) {
    return {
      ok: false,
      conflict: patchRes.status === 409,
      error: patchRes.body?.error || "Chưa lưu được bố cục ảnh.",
    };
  }

  return {
    ok: true,
    photo: uploaded,
    layout: patchRes.body.data || nextLayout,
    revision: patchRes.body.revision,
  };
}

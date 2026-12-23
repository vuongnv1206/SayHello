"use client";
import {arrange, roles, type PhotoLayout} from "@/lib/photo-layout";
import { useEffect, useState, useRef } from "react";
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
export function PhotoEditor({ flush, slug, onChange, chapters, setChapters, theme, palette, restorePalette }: {
  flush: {current:null | (()=>Promise<void>)};
  theme:string; palette:string; restorePalette:(value:string)=>void;
  chapters?: Chapters;
  setChapters: (update: (current: Chapters) => Chapters) => void;
  slug: string | null; onChange: () => void }) {
  const [layout,setLayout] = useState<PhotoLayout|null>(null);
  const revision = useRef(0);
  const lastPalette = useRef(palette);
  const [progress,setProgress] = useState("");
  const [failed,setFailed] = useState<File[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [cropMode, setCropMode] = useState<CropMode>("full");
  const [dragging, setDragging] = useState(false);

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
            setLayout(arrange(data.photos,saved));
            if (!lastPalette.current && saved.palette) {
              lastPalette.current = saved.palette;
              restorePalette(saved.palette);
            }
          }
          // A new draft uses the library in upload order. Do not change an existing published layout on GET.
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [slug,theme,restorePalette]);

  const presentation = arrange(photos,layout);
  const library = photos.filter(p=>!p.slot.endsWith("-cutout"));
  const queue = useRef(Promise.resolve());
  const saveError = useRef("");
  useEffect(()=>{
    flush.current=async()=>{
      if(busy) throw new Error("Vui lòng chờ ảnh tải xong.");
      await queue.current;
      if(saveError.current) throw new Error(saveError.current);
      if(loaded && !layout && library.some(p=>p.slot.startsWith("library-"))) {
        await save(presentation);
        if(saveError.current) throw new Error(saveError.current);
      }
    };
    return ()=>{flush.current=null;};
  });
  function save(next:PhotoLayout) {
    setLayout(next);
    queue.current = queue.current.then(async()=>{
      const response = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, {
        method:"PATCH",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({theme,revision:revision.current,data:{...next,palette}})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      revision.current=result.revision;
      saveError.current="";
      setError("");
      onChange();
    }).catch(e=>{
      saveError.current=e.message || "Chưa lưu được bố cục";
      setError(saveError.current);
    });
    return queue.current;
  }
  useEffect(()=>{
    if (loaded && lastPalette.current!==palette) {
      lastPalette.current=palette;
      save(presentation);
    }
  });

  async function addFiles(files:File[]) {
    setBusy("library");
    setError("");
    const retry:File[]=[];
    const added:Photo[]=[];
    const wide:Photo[]=[];
    try {
      for(const [index,file] of files.entries()) {
        setProgress(`Đang tải ảnh ${index+1} / ${files.length}`);
        try {
          if (file.size>4*1024*1024) throw new Error("Ảnh quá 4 MB");
          const image=await createImageBitmap(file);
          const landscape=image.width>image.height;
          image.close();
          const item=await uploadBlob("library",file);
          added.push(item);
          if(landscape)wide.push(item);
        } catch { retry.push(file); }
      }
      if(added.length) {
        setPhotos([...photos,...added]);
        const next={...presentation,order:[...presentation.order,...added.map(p=>p.id)]};
        next.roles.hero ||= (wide[0] || added[0]).id;
        if(next.order.length>1)next.roles.thanks ||= next.order.at(-1)!;
        await save(next);
      }
      setFailed(retry);
    } finally {setBusy("");setProgress("");}
  }
  function move(id:string,delta:number) {
    const order=[...presentation.order];
    const index=order.indexOf(id);
    if(index<0||index+delta<0||index+delta>=order.length)return;
    [order[index],order[index+delta]]=[order[index+delta],order[index]];
    void save({...presentation,order});
  }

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
      if(layout && !slot.endsWith("-cutout")){
        const previous = photos.find(p=>p.slot===slot);
        const next = {...presentation, roles:{...presentation.roles}};
        if(previous){
          next.order=next.order.map(id=>id===previous.id?photo.id:id);
          for(const key of Object.keys(next.roles))if(next.roles[key]===previous.id)next.roles[key]=photo.id;
          delete next.focus[previous.id];
        }else if(slot.startsWith("album-")) next.order.push(photo.id);
        if(Object.hasOwn(roles,slot))next.roles[slot]=photo.id;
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
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(slot, file);
              e.target.value = "";
            }}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label
              htmlFor={`photo-${slot}`}
              className={`${ghost} !min-h-[40px] !px-4 text-[13.5px] ${!!busy || !loaded ? "pointer-events-none opacity-50" : ""}`}
            >
              {photo ? "Đổi ảnh" : "Chọn ảnh"}
            </label>
            {photo && AI_SOURCES.has(slot) && (
              <button type="button" className={`${ghost} !min-h-[40px] !px-4 text-[13.5px]`} disabled={!!busy} onClick={() => aiCutout(slot)}>
                {busy === `${slot}-ai` ? "AI đang tách nền…" : cutout ? "Tách nền AI lại (2.5D)" : "Tách nền AI (2.5D)"}
              </button>
            )}
            {photo && (
              <button type="button" className={`${ghost} !min-h-[40px] !px-4 text-[13.5px]`} disabled={!!busy} onClick={() => remove(photo)}>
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
        <fieldset disabled={!loaded || !!busy} className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">Thư viện ảnh chung</legend>
          <div className="rounded-[6px] border border-line bg-elevated p-4 shadow-[var(--shadow-card)] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-[19px] font-semibold leading-snug text-ink">
                  Thư viện ảnh chung
                </h3>
                <p className="mt-0.5 text-[13.5px] text-ink-muted">
                  Tải nhiều ảnh một lần · Chọn riêng hai chân dung để tránh nhầm người.
                </p>
              </div>
              {(() => {
                const target = theme === "gio-lanh-vip" ? 12 : theme === "gio-lanh" ? 8 : 6;
                const hint = theme === "gio-lanh-vip" ? "12–16" : theme === "gio-lanh" ? "8–12" : "6–8";
                const met = library.length >= target;
                return (
                  <span
                    className={`inline-flex items-center rounded-[6px] border px-2.5 py-1 text-[12.5px] font-medium ${
                      met
                        ? "border-accent/40 bg-accent-soft/40 text-accent"
                        : "border-line bg-subtle text-ink-muted"
                    }`}
                  >
                    Đã tải {library.length} ảnh · Gợi ý {hint}
                  </span>
                );
              })()}
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                if (!busy && loaded) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (busy || !loaded) return;
                const files = Array.from(e.dataTransfer.files || []);
                if (files.length) void addFiles(files);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-[6px] border-2 border-dashed px-4 py-6 text-center transition-colors ${
                dragging
                  ? "border-accent bg-accent-soft/40"
                  : "border-line-strong bg-subtle/60 hover:border-accent/70 hover:bg-subtle"
              } ${!loaded || !!busy ? "pointer-events-none opacity-60" : ""}`}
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
                  if (files.length) void addFiles(files);
                }}
              />
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mb-2 text-accent"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
              <span className="text-[15px] font-semibold text-ink">
                {progress || "+ Tải ảnh cưới lên"}
              </span>
              <span className="mt-1 text-[13px] text-ink-muted">
                Chọn nhiều ảnh cùng lúc hoặc kéo thả vào đây · JPEG, PNG, WebP (tối đa 4 MB/ảnh)
              </span>
            </label>

            {progress && (
              <p role="status" className="mt-2 text-[13px] font-medium text-accent">
                {progress}
              </p>
            )}

            {failed.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-danger-border bg-danger-soft/40 px-3 py-2.5">
                <span className="text-[13px] text-danger">
                  Có {failed.length} ảnh chưa tải lên được.
                </span>
                <button
                  type="button"
                  className={`${ghost} !min-h-[34px] !px-3 text-[13px]`}
                  onClick={() => void addFiles(failed)}
                >
                  Thử lại {failed.length} ảnh lỗi
                </button>
              </div>
            )}

            {library.length > 0 && (
              <div className="mt-4 rounded-[6px] border border-line bg-subtle/50 p-3.5 sm:p-4">
                <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-ink-muted">
                  Ảnh quan trọng · ghi nhớ riêng cho mẫu này
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Object.entries(roles).map(([role, title]) => {
                    const selectedId = presentation.roles[role] || "";
                    const selectedPhoto = library.find((p) => p.id === selectedId);
                    return (
                      <div key={role} className="flex items-center gap-2.5">
                        {selectedPhoto ? (
                          // eslint-disable-next-line @next/next/no-img-element -- ảnh riêng cần kiểm tra quyền
                          <img
                            src={selectedPhoto.url}
                            alt={title}
                            className="h-11 w-11 shrink-0 rounded-[6px] border border-line object-cover"
                            style={{ objectPosition: `50% ${presentation.focus[selectedPhoto.id] ?? 50}%` }}
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-dashed border-line-strong bg-elevated text-[11px] text-ink-soft"
                          >
                            Mẫu
                          </div>
                        )}
                        <label className="min-w-0 flex-1 text-[13px] font-medium text-ink-muted">
                          <span className="mb-1 block truncate">{title}</span>
                          <select
                            className={`${field} !min-h-[40px] !px-2.5 !text-[13.5px]`}
                            value={selectedId}
                            onChange={(e) => {
                              const assigned = { ...presentation.roles };
                              if (e.target.value) assigned[role] = e.target.value;
                              else delete assigned[role];
                              void save({ ...presentation, roles: assigned });
                            }}
                          >
                            <option value="">Theo mẫu</option>
                            {library.map((p, i) => (
                              <option key={p.id} value={p.id}>
                                Ảnh {i + 1}
                              </option>
                            ))}
                          </select>
                        </label>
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
                    <div
                      key={p.id}
                      className={`min-w-0 overflow-hidden rounded-[6px] border bg-elevated transition-colors ${
                        inAlbum ? "border-accent/60" : "border-line opacity-80"
                      }`}
                    >
                      <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
                        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh riêng cần kiểm tra quyền */}
                        <img
                          src={p.url}
                          alt={`Ảnh ${i + 1}`}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: `50% ${presentation.focus[p.id] ?? 50}%` }}
                        />
                        <span
                          className={`absolute left-2 top-2 rounded-[6px] px-2 py-0.5 text-[11.5px] font-semibold ${
                            inAlbum ? "bg-accent text-accent-ink" : "bg-black/65 text-white"
                          }`}
                        >
                          {inAlbum ? `#${index + 1}` : `Ảnh ${i + 1}`}
                        </span>
                        {p.slot.startsWith("library-") && (
                          <button
                            type="button"
                            aria-label={`Xóa ảnh ${i + 1}`}
                            onClick={() => void remove(p)}
                            className="absolute right-2 top-2 cursor-pointer rounded-[6px] bg-black/65 px-2 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-danger"
                          >
                            Xóa
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 p-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-ink">
                            <input
                              type="checkbox"
                              checked={inAlbum}
                              className="h-4 w-4 rounded-[4px] accent-[var(--accent)]"
                              onChange={() => {
                                const order = inAlbum
                                  ? presentation.order.filter((id) => id !== p.id)
                                  : [...presentation.order, p.id];
                                void save({ ...presentation, order });
                              }}
                            />
                            <span className="truncate">Ảnh {i + 1}</span>
                          </label>
                          {inAlbum && (
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Đưa ảnh ${i + 1} lên trước`}
                                disabled={!index}
                                onClick={() => move(p.id, -1)}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-[13px] text-ink hover:border-accent disabled:pointer-events-none disabled:opacity-40"
                              >
                                ←
                              </button>
                              <button
                                type="button"
                                aria-label={`Đưa ảnh ${i + 1} xuống sau`}
                                disabled={index === presentation.order.length - 1}
                                onClick={() => move(p.id, 1)}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-subtle text-[13px] text-ink hover:border-accent disabled:pointer-events-none disabled:opacity-40"
                              >
                                →
                              </button>
                            </div>
                          )}
                        </div>
                        <select
                          aria-label={`Vùng hiển thị ảnh ${i + 1}`}
                          className={`${field} !min-h-[36px] !px-2.5 !text-[12.5px]`}
                          value={presentation.focus[p.id] ?? 50}
                          onChange={(e) =>
                            void save({
                              ...presentation,
                              focus: { ...presentation.focus, [p.id]: Number(e.target.value) },
                            })
                          }
                        >
                          <option value="20">Phía trên</option>
                          <option value="50">Ở giữa</option>
                          <option value="80">Phía dưới</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </fieldset>
        {renderSlots(slots.slice(0, 3))}
        <details className={subCard}>
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Các vị trí album cũ (8 ảnh)</summary>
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

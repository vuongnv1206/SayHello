"use client";
import { useEffect, useState } from "react";
import { field, ghost, label, subCard } from "@/components/couple-styles";

type Photo = { slot: string; id: string; url: string };
const slots = [["hero", "Ảnh đôi"], ["groom", "Ảnh chú rể"], ["bride", "Ảnh cô dâu"], ...Array.from({ length: 8 }, (_, i) => [`album-${i + 1}`, `Ảnh album ${i + 1}`]), ["hero-cutout", "Ảnh đôi tách nền"], ["groom-cutout", "Chú rể tách nền"], ["bride-cutout", "Cô dâu tách nền"]];

export function PhotoEditor({ slug, onChange }: { slug: string | null; onChange: () => void }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/cua-toi/thiep/${slug}/anh/`).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      if (active) { setPhotos(data.photos); setLoaded(true); }
    }).catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [slug]);

  async function upload(slot: string, file: File) {
    if (file.size > 4 * 1024 * 1024) return setError("Ảnh tối đa 4 MB. Vui lòng giảm kích thước rồi thử lại.");
    setBusy(slot); setError("");
    try {
      const response = await fetch(`/api/cua-toi/thiep/${slug}/anh/?slot=${slot}`, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPhotos((list) => [...list.filter((p) => p.slot !== slot), data.photo]);
      onChange();
    } catch (e) { setError(e instanceof Error ? e.message : "Chưa tải được ảnh"); }
    finally { setBusy(""); }
  }
  async function remove(photo: Photo) {
    setBusy(photo.slot); setError("");
    try {
      const r = await fetch(`/api/cua-toi/thiep/${slug}/anh/`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slot: photo.slot, id: photo.id }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setPhotos((list) => list.filter((p) => p.id !== photo.id)); onChange();
    } catch (e) { setError(e instanceof Error ? e.message : "Chưa xoá được ảnh"); }
    finally { setBusy(""); }
  }
  async function aiCutout(sourceSlot: string) {
    setBusy(`${sourceSlot}-ai`); setError("");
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
    } catch (e) { setError(e instanceof Error ? e.message : "Chưa tách nền được ảnh"); }
    finally { setBusy(""); }
  }
  const AI_SOURCES = new Set(["hero", "groom", "bride"]);
  const renderSlots = (list: string[][]) => list.map(([slot, name]) => {
        const photo = photos.find((p) => p.slot === slot);
        const cutout = AI_SOURCES.has(slot) ? photos.find((p) => p.slot === `${slot}-cutout`) : undefined;
        return <div key={slot} className={subCard}>
          <label htmlFor={`photo-${slot}`} className={label}>{name}</label>
          {photo && <>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh riêng phục vụ qua API kiểm tra quyền */}
            <img src={photo.url} alt={name} className="mb-3 max-h-64 max-w-full rounded-xl object-contain" />
          </>}
          <input id={`photo-${slot}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={!!busy || !loaded} className={field} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(slot, file); e.target.value = ""; }} />
          <div className="mt-2 flex flex-wrap gap-2">
            {photo && AI_SOURCES.has(slot) && (
              <button type="button" className={ghost} disabled={!!busy} onClick={() => aiCutout(slot)}>
                {busy === `${slot}-ai` ? "AI đang tách nền…" : cutout ? "Tách nền AI lại (2.5D)" : "Tách nền AI (2.5D)"}
              </button>
            )}
            {photo && <button type="button" className={ghost} disabled={!!busy} onClick={() => remove(photo)}>Gỡ {name.toLowerCase()}</button>}
          </div>
          {cutout && (
            <div className="mt-3 rounded-xl border border-[#D9A86C]/25 bg-black/25 p-2.5">
              <p className="mb-1.5 text-[13px] text-[#D9A86C]">Bản tách nền 2.5D sẵn sàng:</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh cutout phục vụ qua API kiểm tra quyền */}
              <img src={cutout.url} alt={`${name} tách nền`} className="max-h-36 max-w-full rounded-lg object-contain" />
            </div>
          )}
          {busy === slot && <p role="status">Đang lưu ảnh…</p>}
        </div>;
      });
  if (!slug) return <p className="text-[14px] text-[#C9BCA6]">Tạo thiệp trước, sau đó chọn Sửa thiệp để tải ảnh cưới của hai bạn.</p>;
  return <div>
    <p className="mb-4 text-[14px] text-[#C9BCA6]">JPEG, PNG hoặc WebP, tối đa 4 MB mỗi ảnh. Ảnh được lưu ngay sau khi tải lên. Khi có ảnh riêng, thiệp dùng ảnh của hai bạn cho mọi khung.</p>
    <div className="flex flex-col gap-4">
      {renderSlots(slots.slice(0, 3))}
      <details className={subCard}>
        <summary className="cursor-pointer text-[15px] text-[#F4EDE1]">Album ảnh cưới (tối đa 8 ảnh)</summary>
        <div className="mt-4 flex flex-col gap-4">{renderSlots(slots.slice(3, 11))}</div>
      </details>
      <details className={subCard}>
        <summary className="cursor-pointer text-[15px] text-[#F4EDE1]">Ảnh tách nền (không bắt buộc)</summary>
        <p className="my-3 text-[14px] text-[#C9BCA6]">Dùng cho khung có hiệu ứng người nhô ra. Bạn có thể tải PNG trong suốt đã chuẩn bị sẵn.</p>
        <div className="flex flex-col gap-4">{renderSlots(slots.slice(11))}</div>
      </details>
    </div>
    {error && <p role="alert" className="mt-3 text-[#F0A08A]">{error}</p>}
  </div>;
}

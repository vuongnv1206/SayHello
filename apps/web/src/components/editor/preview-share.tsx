"use client";

import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import qrcode from "qrcode-generator";
import { uploadId } from "@sayhello/engine/music";
import { ghost, primary } from "@/components/ui/couple-styles";
import type { LivePreviewPayload } from "./live-preview";
import { arrangeDraftPhotos, type PhotoPlacement } from "./draft-history";
import { framedBlob } from "./photos/frame-blob";
import { listDraftPhotos } from "./photos/draft-photos";
import { draftMusic } from "./draft-music";

type RecordKey = {editor:string; id?:string; url?:string; expires?:number; signature?:string};
type Props = { payload:LivePreviewPayload; placements?:PhotoPlacement[]; missing:number; editing:boolean; complete:()=>void };

function read(key:string):RecordKey | null {
  try {
    const info = JSON.parse(localStorage.getItem(key) || "null");
    if (info?.editor && (!info.expires || info.expires>Date.now())) return info;
  } catch { /* storage unavailable */ }
  return null;
}

// Compare the shared inputs locally without storing another copy of wedding details.
async function signature(p: LivePreviewPayload, photos: PhotoPlacement[]) {
  const content = JSON.stringify({
    ...p, guest: undefined, accounts: undefined, photoRevision: p.photoSlug ? p.photoRevision : undefined,
    photos: photos.map(({id,role,focus,frame,note}) => ({id,role,focus,frame,note})),
  }, (_, value) => value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(k => [k,value[k]])) : value);
  const hash = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(content));
  return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("");
}

function qrUrl(link:string) {
  const qr = qrcode(0,"M");
  qr.addData(link);
  qr.make();
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(qr.createSvgTag({cellSize:6,margin:24,scalable:true}));
}

async function requestPreview(editor:string, data:object, file?:Blob) {
  const response = await fetch("/api/ban-xem/"+(file ? "?"+new URLSearchParams(data as Record<string,string>) : ""),{
    method:file ? "PUT":"POST",
    headers:{"Content-Type":file?.type || "application/json","X-Preview-Editor":editor},
    body:file || JSON.stringify(data),
  });
  const result = await response.json().catch(()=>null);
  if (!result || !response.ok) {
    throw new Error(result?.error || "Chưa lưu được bản xem. Hãy thử lại.");
  }
  return result;
}

export function PreviewShare({payload:p,placements,missing,editing,complete}:Props) {
  const [open,setOpen] = useState(false);
  const key = "sayhello:preview:"+(p.photoSlug || "draft");
  const [saved,setSaved] = useState<RecordKey|null>(null);
  const [busy,progress] = useState("");
  const [notice,report] = useState("");
  const [manual,setManual] = useState(false);
  const [current,setCurrent] = useState("");
  useEffect(()=>{
    if (!open || editing || !saved?.url) return;
    let cancelled=false;
    async function compare() {
      const photos=p.photoSlug ? [] : arrangeDraftPhotos(await listDraftPhotos(true),placements).filter(photo=>!photo.hidden);
      return signature(p,photos);
    }
    compare().then(value=>{if(!cancelled)setCurrent(value);},()=>{if(!cancelled)setCurrent("");});
    const timer=saved.expires ? window.setTimeout(()=>{setSaved(null);report("Link đã hết hạn. Bạn có thể tạo link mới.");},Math.max(0,saved.expires-Date.now())) : undefined;
    return ()=>{cancelled=true; window.clearTimeout(timer);};
  },[open,editing,saved,p,placements]);
  function remember(value:RecordKey) {
    localStorage.setItem(key,JSON.stringify(value));
    setSaved(value);
  }
  async function save() {
    if (busy || missing) return;
    report("");
    setManual(false);
    progress("Đang chuẩn bị…");
    try {
      const editor = saved?.editor || crypto.randomUUID();
      remember({...saved,editor});
      const photos = p.photoSlug ? [] : arrangeDraftPhotos(await listDraftPhotos(true),placements).filter(photo=>!photo.hidden);
      const shared = await signature(p,photos).catch(()=>undefined);
      const fields = {...p,accounts:[],guest:"",draftRoles:photos.map(photo=>photo.role?.[0] || "a").join(""),
        draftNotes:photos.map(photo=>photo.note || ""),draftFocus:photos.map(photo=>photo.focus===20?"t":photo.focus===80?"b":"c").join("")};
      const {id,version,sources} = await requestPreview(editor,{action:"stage",id:saved?.id,fields});
      for (const [slot,src] of (sources as string[]).entries()) {
        progress("Đang tải "+(slot+1)+"/"+sources.length+"…");
        const index = /^\/api\/thiep\/xem-thu\/anh\/draft-(\d+)\/$/.exec(src);
        const audio = src.includes("/nhac/");
        let file = index && photos[Number(index[1])] ? await framedBlob(photos[Number(index[1])]) : undefined;
        if (audio) file = await draftMusic(uploadId(p.music));
        if (!file && p.photoSlug) {
          const path = audio ? "/api/thiep/"+p.photoSlug+"/nhac/"+uploadId(p.music)+"/" : src;
          if (path.startsWith("/api/thiep/"+p.photoSlug+"/")) {
            const response = await fetch(path);
            if (response.ok) file=await response.blob();
          }
        }
        if (!file) throw new Error("Không tìm thấy tệp trên thiết bị. Kiểm tra lại ảnh và nhạc.");
        await requestPreview(editor,{id,version,slot:String(slot)},file);
      }
      const {url} = await requestPreview(editor,{action:"commit",id,version});
      setCurrent(shared || "");
      remember({editor,id,url,signature:shared,expires:Date.now()+86400000});
      report(saved?.id ? "Đã cập nhật. Tải lại trang trên điện thoại để xem." : "Đã tạo bản xem trong 24 giờ.");
    } catch (err) {
      report(err instanceof Error ? err.message : "Chưa tạo được bản xem.");
    } finally { progress(""); }
  }

  async function revoke() {
    if (!saved?.id || busy) return;
    progress("Đang thu hồi…");
    try {
      const response=await fetch("/api/ban-xem/",{method:"POST",headers:{"Content-Type":"application/json","X-Preview-Editor":saved.editor},
        body:JSON.stringify({action:"remove",id:saved.id})});
      if (!response.ok && response.status!==404) throw Error();
      localStorage.removeItem(key);
      setSaved(null);
      setManual(false);
      report("Đã thu hồi link xem trước.");
    } catch {report("Chưa thu hồi được. Hãy thử lại.");}
    finally {progress("");}
  }
  const url=saved?.url;
  return <Dialog.Root open={open && !editing} onOpenChange={next=>{setOpen(next);if(next){setCurrent("");setSaved(read(key));report("");setManual(false);}}}>
    <Dialog.Trigger aria-label="Chia sẻ bản xem thử" className="h-10 px-2 text-sm font-medium">QR</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[150] bg-black/40" />
      <Dialog.Content className="fixed left-1/2 top-1/2 z-[151] max-h-[92dvh] w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--studio-chrome-solid,var(--background))] p-5 text-ink shadow-xl">
        <div className="flex items-center justify-between">
          <Dialog.Title className="text-lg font-semibold">Chia sẻ bản xem thử</Dialog.Title>
          <Dialog.Close aria-label="Đóng bản chia sẻ" className="size-10 text-2xl">×</Dialog.Close>
        </div>
        <Dialog.Description className="mt-2 text-base">
          Bất kỳ ai có link đều xem được thiệp, ảnh và nhạc trong 24 giờ. Đã ẩn tài khoản mừng cưới. Phản hồi thử không được lưu.
        </Dialog.Description>
        {url && <>
          {saved?.signature && current && saved.signature !== current && (
            <p role="status" className="mt-3 text-sm font-medium">Link và mã QR vẫn mở bản cũ. Chọn “Cập nhật link” để chia sẻ thay đổi.</p>
          )}
          {saved?.expires && <p className="mt-2 text-sm text-ink-muted">Hết hạn lúc {new Date(saved.expires).toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})}</p>}
          {/* eslint-disable-next-line @next/next/no-img-element -- QR generated locally */}
          <img className="mx-auto my-3 max-w-full rounded-lg bg-white" src={qrUrl(url)} width="216" height="216" alt="QR xem thử trên điện thoại" />
          <p className="text-sm text-ink-muted">Quét để xem bản đã chia sẻ. Mọi thay đổi chỉ hiện khi bạn cập nhật link.</p>
          {/^http:\/\/(localhost|127\.|192\.168\.|10\.|172\.)/.test(url) && <p className="mt-2 text-sm">Khi chạy thử nội bộ, dùng cùng mạng Wi-Fi với máy chủ.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={ghost} onClick={async()=>{
              try {await navigator.clipboard.writeText(url); report("Đã chép link.");}
              catch {setManual(true);report("Chọn link bên dưới để sao chép.");}
            }}>Chép link</button>
            <a className={ghost} href={url} target="_blank" rel="noreferrer">Mở bản xem</a>
          </div>
          {manual && <input aria-label="Link xem thử" className="mt-2 w-full" readOnly value={url} onFocus={e=>e.target.select()} />}
        </>}
        {!!missing && <p className="mt-3 text-sm">Hoàn thiện {missing} mục còn thiếu trước khi chia sẻ.</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {missing ? (
            <button type="button" className={primary} disabled={!!busy} onClick={complete}>Hoàn thiện nhanh</button>
          ) : (
            <button type="button" disabled={!!busy} className={primary} onClick={save}>{busy || (url?"Cập nhật link":"Tạo link và QR")}</button>
          )}
          {url && <button type="button" disabled={!!busy} className="min-h-11 text-sm text-danger underline" onClick={revoke}>Thu hồi link</button>}
        </div>
        <p role="status" className="mt-2 text-sm">{notice}</p>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

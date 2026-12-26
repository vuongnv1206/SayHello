"use client";

import { useEffect, useState } from "react";
import { Collapsible } from "radix-ui";
import { Toggle } from "@/components/ui/form-controls";
import { ghost } from "@/components/ui/couple-styles";
import type { LivePreviewPayload } from "./editor/live-preview";

import type { PhotoPlacement } from "./editor/draft-history";
import { shareFrame, shareCrop } from "@/lib/share-frame";

type Source = {textOnly?:boolean; onTextOnly?:(value:boolean)=>void; draft: LivePreviewPayload; slug?: never; placements?: PhotoPlacement[]} | {slug: string; draft?: never; placements?: never; textOnly?:never; onTextOnly?:never};

async function localCover(placements?: PhotoPlacement[]) {
  const [{arrangeDraftPhotos},{listDraftPhotos},{framedBlob}] = await Promise.all([
    import("./editor/draft-history"),import("./editor/photos/draft-photos"),import("./editor/photos/frame-blob")
  ]);
  const photos = arrangeDraftPhotos(await listDraftPhotos(true),placements).filter(photo=>!photo.hidden);
  const item = photos.find(photo=>photo.role==="hero") || photos[0];
  if (item) return {blob:await framedBlob(item),focus:item.focus};
}

async function composite(img:HTMLImageElement, cover: {blob:Blob;focus?:number}, portrait:boolean, reverse:boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được ảnh.");
  ctx.drawImage(img,0,0);
  const photo = await createImageBitmap(cover.blob);
  try {
    const src = shareCrop(portrait,photo.width,photo.height,cover.focus);
    const dst = shareFrame(portrait, reverse);
    ctx.drawImage(photo,src.left,src.top,src.width,src.height,dst.left,dst.top,dst.width,dst.height);
  } finally { photo.close(); }
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),"image/png"));
}

function ImagePanel({draft,slug,placements,textOnly,onTextOnly}:Source) {
  const [downloadText,hidePhoto] = useState(false);
  const [hasPhoto,showOption] = useState(false);
  const [portrait,select] = useState(false);
  const savedText = !portrait && textOnly;
  const hide = Boolean(savedText || downloadText);
  const filename=(slug || "thiep-cuoi")+(portrait?"-doc":"-ngang")+".png";
  const [url,setUrl] = useState("");
  const [file,setFile] = useState<File>();
  const [attempt,retry] = useState(0);
  const [notice,notify] = useState("");
  async function share() {
    if (!file) return;
    notify("");
    try {
      await navigator.share({files:[file]});
    } catch (err) {
      if (!(err instanceof Error && err.name==="AbortError")) notify("Chưa chia sẻ được. Bạn có thể tải ảnh PNG để gửi.");
    }
  }
  const [error,report] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    async function load() {
      setUrl("");
      setFile(undefined);
      notify("");
      report("");
      const cover = draft && !draft.photoSlug && !hide ? await localCover(placements) : undefined;
      if (controller.signal.aborted) return;
      const response = draft ? await fetch("/api/xem-thu/anh/",{
        method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,
        body:JSON.stringify({theme:draft.theme,palette:draft.palette,groom:draft.groom,bride:draft.bride,
          order:draft.order,events:draft.events,city:draft.city,main:draft.main,portrait,reserve:!!cover,photoSlug:hide?undefined:draft.photoSlug}),
      }) : await fetch("/t/"+slug+"/anh/"+"?kho="+(portrait?"doc":"ngang")+(hide?"&anh=an":""),{signal:controller.signal});
      if (!response.ok) {
        const message = (await response.json().catch(()=>null))?.error;
        throw new Error(message || (response.status===404?"Chỉ tải được ảnh khi thiệp đã công khai.":"Chưa dựng được ảnh."));
      }
      let blob = await response.blob();
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.src = objectUrl;
      await img.decode();
      if (controller.signal.aborted) return;
      if (img.naturalWidth !== (portrait?1080:1200) || img.naturalHeight !== (portrait?1350:630)) {
        throw new Error("Kích thước ảnh chưa đúng.");
      }
      if (cover) {
        const output = await composite(img,cover,portrait,response.headers.get("X-Share-Side")==="right");
        if (controller.signal.aborted) return;
        URL.revokeObjectURL(objectUrl);
        blob = output;
        objectUrl = URL.createObjectURL(blob);
      }
      showOption(hide || response.headers.get("X-Share-Photo")==="1");
      // Prepare the file before the tap so sharing keeps the browser's user activation.
      if (typeof navigator.share === "function" && typeof navigator.canShare === "function") {
        try {
          const png = new File([blob],filename,{type:"image/png"});
          if (navigator.canShare({files:[png]})) setFile(png);
        } catch { /* Download remains available in restricted webviews. */ }
      }
      setUrl(objectUrl);
    }
    load().catch(err => {
      if (!controller.signal.aborted) report(err instanceof Error && err.name==="Error" ? err.message : "Không đọc được ảnh. Hãy thử lại.");
    });
    return () => {controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl);};
  },[draft,slug,portrait,placements,hide,attempt,filename]);
  return <div className="mt-3 grid min-w-0 gap-3">
    <div className="flex flex-wrap gap-2">
      {["Ảnh đường dẫn","Thiệp ảnh dọc"].map((label,i) => <button key={label} type="button"
        className={ghost+" aria-pressed:underline underline-offset-4"} aria-pressed={portrait===Boolean(i)}
        onClick={()=>{if (portrait!==Boolean(i)) hidePhoto(false); select(Boolean(i));}}>{label}</button>)}
    </div>
    {error ? <>
      <p role="alert" className="text-sm">{error}</p>
      <button type="button" className={ghost} onClick={()=>retry(n=>n+1)}>Thử lại</button>
    </> : !url ? <p role="status">Đang dựng ảnh…</p> :
      <>
        {/* eslint-disable-next-line @next/next/no-img-element -- private object URL */}
        <img alt={portrait?"Thiệp ảnh dọc":"Ảnh xem trước đường dẫn"} src={url}
          className="mx-auto max-h-[46dvh] max-w-full rounded-xl object-contain"/>
        {!portrait && onTextOnly && hide && <Toggle
          title="Dùng bản chữ khi chia sẻ đường dẫn"
          note="Áp dụng sau khi lưu thiệp. Ảnh bên trong thiệp vẫn giữ nguyên."
          checked={!!textOnly} onChange={value=>{hidePhoto(false);onTextOnly(value);}}/>}
        {hasPhoto && !savedText && <button type="button" className="min-h-11 text-sm underline underline-offset-4"
          onClick={()=>hidePhoto(!hide)}>{hide?"Dùng ảnh chính":"Chỉ tải bản chữ"}</button>}
        {file && <button type="button" className={ghost} onClick={share}>Chia sẻ ảnh</button>}
        {notice && <p role="status" className="text-sm">{notice}</p>}
        <a className={ghost} href={url} download={filename}>
          Tải ảnh PNG · {portrait?"1080 × 1350":"1200 × 630"}
        </a>
      </>}
  </div>;
}

export function ShareImages(props:Source) {
  return <Collapsible.Root>
    <Collapsible.Trigger type="button" className="min-h-11 text-sm font-medium underline underline-offset-4">
      Xem và tải ảnh thiệp
    </Collapsible.Trigger>
    <Collapsible.Content><ImagePanel {...props}/></Collapsible.Content>
  </Collapsible.Root>;
}

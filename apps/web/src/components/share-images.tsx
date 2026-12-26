"use client";

import { useEffect, useState } from "react";
import { Collapsible } from "radix-ui";
import { ghost } from "@/components/ui/couple-styles";
import type { LivePreviewPayload } from "./editor/live-preview";

type Source = {draft: LivePreviewPayload; slug?: never} | {slug: string; draft?: never};

function ImagePanel({draft,slug}:Source) {
  const [portrait,select] = useState(false);
  const [url,setUrl] = useState("");
  const [error,report] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    async function load() {
      setUrl("");
      report("");
      const response = draft ? await fetch("/api/xem-thu/anh/",{
        method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,
        body:JSON.stringify({theme:draft.theme,palette:draft.palette,groom:draft.groom,bride:draft.bride,
          order:draft.order,events:draft.events,city:draft.city,main:draft.main,portrait}),
      }) : await fetch("/t/"+slug+"/anh/"+(portrait?"?kho=doc":""),{signal:controller.signal});
      if (!response.ok) {
        const message = (await response.json().catch(()=>null))?.error;
        throw new Error(message || (response.status===404?"Chỉ tải được ảnh khi thiệp đã công khai.":"Chưa dựng được ảnh."));
      }
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.src = objectUrl;
      await img.decode();
      if (controller.signal.aborted) return;
      if (img.naturalWidth !== (portrait?1080:1200) || img.naturalHeight !== (portrait?1350:630)) {
        throw new Error("Kích thước ảnh chưa đúng.");
      }
      setUrl(objectUrl);
    }
    load().catch(err => {
      if (!controller.signal.aborted) report(err instanceof Error && err.name==="Error" ? err.message : "Không đọc được ảnh. Hãy thử lại.");
    });
    return () => {controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl);};
  },[draft,slug,portrait]);
  return <div className="mt-3 grid min-w-0 gap-3">
    <div className="flex flex-wrap gap-2">
      {["Ảnh đường dẫn","Thiệp ảnh dọc"].map((label,i) => <button key={label} type="button"
        className={ghost+" aria-pressed:underline underline-offset-4"} aria-pressed={portrait===Boolean(i)}
        onClick={()=>select(Boolean(i))}>{label}</button>)}
    </div>
    {error ? <p role="alert" className="text-sm">{error}</p> : !url ? <p role="status">Đang dựng ảnh…</p> :
      <>
        {/* eslint-disable-next-line @next/next/no-img-element -- private object URL */}
        <img alt={portrait?"Thiệp ảnh dọc":"Ảnh xem trước đường dẫn"} src={url}
          className="mx-auto max-h-[46dvh] max-w-full rounded-xl object-contain"/>
        <a className={ghost} href={url} download={(slug || "thiep-cuoi")+(portrait?"-doc":"-ngang")+".png"}>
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

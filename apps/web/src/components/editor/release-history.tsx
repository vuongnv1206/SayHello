import { useEffect, useState } from "react";
import { Collapsible } from "radix-ui";
import type { Stored } from "./types";

export type Release = Pick<Stored,"theme"|"palette"|"content"> & {
  id:string; savedAt:string; title:string; available:boolean; photoCount:number|null;
};

type Props = {slug:string; revision?:string; onPhotos:()=>void; restore:(item:Release)=>void};

function Entries({slug,restore,revision,onPhotos}:Props) {
  const [busy,setBusy] = useState("");
  async function includePhotos(item:Release) {
    if (busy || !revision) return;
    setBusy(item.id);
    try {
      const response = await fetch("/api/cua-toi/thiep/"+encodeURIComponent(slug)+"/lich-su/",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({revision,release:item.id}),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) return report(data.error || "Chưa mở được ảnh cũ.");
      onPhotos();
      restore(item);
    } catch {
      report("Mất kết nối. Hãy tải lại để kiểm tra ảnh nháp.");
    } finally { setBusy(""); }
  }
  const [items,setItems] = useState<Release[]>();
  const [error,report] = useState("");
  useEffect(()=>{
    const controller = new AbortController();
    fetch("/api/cua-toi/thiep/"+encodeURIComponent(slug)+"/lich-su/",{signal:controller.signal,cache:"no-store"})
      .then(async response=>{
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.items)) throw new Error();
        if (!controller.signal.aborted) setItems(data.items);
      }).catch(()=>{
        if (!controller.signal.aborted) report("Chưa đọc được lịch sử. Hãy đóng và mở lại để thử.");
      });
    return ()=>controller.abort();
  },[slug]);
  if (error) return <p role="alert">{error}</p>;
  if (!items?.length) return <p role="status">{items?"Chưa có bản phát hành cũ.":"Đang đọc lịch sử…"}</p>;
  return <>
    <p className="mb-2 text-sm">Mở bản cũ để sửa và xem thử. Mặc định giữ ảnh hiện tại. Nếu chọn cả ảnh cũ, ảnh hiện tại vẫn còn trong thư viện. Nhạc, tài khoản mừng cưới và phản hồi được giữ lại. Khách chỉ thấy nội dung mới khi bạn lưu.</p>
    <ol className="max-h-[35dvh] overflow-auto">
      {items.map((item,index)=>{
        const {groom,bride,events} = item.content;
        const main = events?.find(event=>event.main) || events?.[0];
        const time = new Date(item.savedAt).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",dateStyle:"short",timeStyle:"short"});
        return <li key={item.id}>
          <button type="button" disabled={!!busy || !item.available} onClick={()=>restore(item)}
            className="block w-full rounded-lg p-3 text-left hover:bg-[var(--studio-hover)] disabled:opacity-60">
            <span className="block text-sm">{index===0?"Gần nhất · ":""}{time} · {item.title}</span>
            <span className="block break-words text-base font-medium">{groom?.short} &amp; {bride?.short}</span>
            {main && <span className="block break-words text-sm">{main.date.slice(0,10).split("-").reverse().join("/")} {main.date.slice(11,16)} · {main.venue}</span>}
            <span className="text-sm underline underline-offset-4">{item.available?"Mở trong Studio":"Mẫu đã ngừng nhận thiệp mới"}</span>
          </button>
          {item.available && revision && !!item.photoCount && <button type="button" disabled={!!busy}
            className="min-h-11 px-3 text-sm font-medium underline underline-offset-4 disabled:opacity-60"
            onClick={()=>includePhotos(item)}>
            {busy===item.id?"Đang mở ảnh…":"Mở kèm "+item.photoCount+" ảnh cũ"}
          </button>}
        </li>;
      })}
    </ol>
  </>;
}

export function ReleaseHistory(props:Props) {
  return <Collapsible.Root>
    <Collapsible.Trigger type="button" className="min-h-11 text-sm font-medium underline underline-offset-4">Lịch sử phát hành</Collapsible.Trigger>
    <Collapsible.Content><Entries {...props}/></Collapsible.Content>
  </Collapsible.Root>;
}

import { useState } from "react";
import { readAccount } from "./vietqr";
import type { AccountForm } from "./types";

async function scan(file: File) {
  if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > 12*1024*1024) {
    throw new Error("Chọn ảnh PNG, JPG hoặc WebP tối đa 12 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1,1400/Math.max(img.width,img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width*scale);
    canvas.height = Math.round(img.height*scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const {default: decode} = await import("jsqr");
    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height);
    const code = decode(pixels.data,canvas.width,canvas.height);
    return code && readAccount(code.data);
  } finally { URL.revokeObjectURL(url); }
}

export function QrImport({who,banks,apply}: {
  who:string;
  banks:[string,string][];
  apply:(account:AccountForm) => void;
}) {
  const [pending,setPending] = useState<ReturnType<typeof readAccount>>(null);
  const [busy,setBusy] = useState(false);
  const [message,report] = useState("");
  return <div className="text-[13px]">
    <label className="inline-flex min-h-10 cursor-pointer items-center underline underline-offset-4 focus-within:outline">
      {busy ? "Đang đọc…" : "Đọc từ ảnh QR"}
      <input className="sr-only" type="file" aria-label={"Đọc QR "+who} accept="image/png,image/jpeg,image/webp"
        disabled={busy} onChange={async e => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          setPending(null);
          report("");
          try {
            const result = await scan(file);
            if (result && banks.some(([id]) => id === result.bankCode)) setPending(result);
            else report("Chưa nhận ra tài khoản. Chọn ảnh rõ một mã VietQR hoặc nhập tay.");
          } catch (err) {
            report(err instanceof Error && err.message.startsWith("Chọn ảnh") ? err.message : "Không đọc được ảnh. Bạn có thể nhập tay.");
          } finally { setBusy(false); }
        }} />
    </label>
    {message && <p role="status">{message}</p>}
    {pending && <div className="rounded-lg bg-subtle p-3" role="status">
      <p className="break-words text-base font-medium">{banks.find(([id]) => id === pending.bankCode)?.[1]} · {pending.number}</p>
      <p>Kiểm tra trước khi thay tài khoản. Bạn cần nhập lại tên chủ tài khoản.</p>
      <div className="flex gap-5">
        <button type="button" className="min-h-11 font-semibold" onClick={() => {
          apply({...pending,name:""});
          setPending(null);
          report("Nhập tên chủ tài khoản theo ứng dụng ngân hàng.");
        }}>Dùng tài khoản này</button>
        <button type="button" onClick={() => setPending(null)}>Hủy</button>
      </div>
    </div>}
  </div>;
}

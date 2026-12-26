import { snapshot, validKey } from "@/lib/studio-preview";

export async function GET(request:Request, {params}:RouteContext<"/xem/[id]/[[...asset]]">) {
  const {id,asset} = await params;
  const headers = new Headers({"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow, noarchive",
    "Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
    "Content-Security-Policy":"frame-ancestors 'self'; object-src 'none'; base-uri 'none'"});
  const missing = () => new Response("Bản xem không còn khả dụng.",{headers,status:404});
  if (!validKey(id)) return missing();
  if (!asset) {
    const html = await snapshot("page",id);
    if (!html) return missing();
    headers.set("Content-Type","text/html; charset=utf-8");
    const label = '<aside style="position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:90;pointer-events:none;background:#231f20ed;color:white;padding:6px 12px;border-radius:24px;font:13px/1.4 system-ui;text-align:center;width:max-content;max-width:70vw">Xem thử · Không lưu phản hồi</aside>';
    return new Response(html.replace("</body>",label+"</body>"),{headers});
  }
  if (asset.length!==2 || !validKey(asset[0]) || !/^\d{1,6}$/.test(asset[1])) return missing();
  const encoded = await snapshot("file",id,null,asset[0],Number(asset[1]));
  if (!encoded) return missing();
  const bytes=Buffer.from(encoded,"base64");
  const image=bytes.toString("ascii",0,4)==="RIFF";
  headers.set("Content-Type",image?"image/webp":"audio/mpeg");
  headers.set("Accept-Ranges","bytes");
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  const start = range ? (range[1] ? Number(range[1]) : Math.max(0,bytes.length-Number(range[2]))) : 0;
  const end = range?.[1] && range[2] ? Math.min(bytes.length-1,Number(range[2])) : bytes.length-1;
  if (start>end) {
    headers.set("Content-Range","bytes */"+bytes.length);
    return new Response(null,{status:416,headers});
  }
  if (range) headers.set("Content-Range","bytes "+start+"-"+end+"/"+bytes.length);
  headers.set("Content-Length",String(end-start+1));
  return new Response(bytes.subarray(start,end+1),{headers,status:range?206:200});
}

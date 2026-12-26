import { randomUUID } from "node:crypto";
import { networkInterfaces } from "node:os";
import sharp from "sharp";
import { validMp3, maxAudioBytes } from "@sayhello/engine/music";
import { clientIp, readJson, reply, sameOrigin, tooMany } from "@/lib/api";
import { renderPreview } from "@/lib/render-preview";
import { snapshot, validKey } from "@/lib/studio-preview";

function address(request:Request,id:string) {
  const url = new URL(request.headers.get("origin")!);
  if (process.env.NODE_ENV==="development" && ["localhost","127.0.0.1","[::1]"].includes(url.hostname)) {
    const local = Object.values(networkInterfaces()).flat().find(n=>n && !n.internal &&
      n.family==="IPv4" && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address));
    if (local) url.hostname = local.address;
  }
  return url.origin+"/xem/"+id+"/";
}

const missing = () => reply({error:"Bản xem đã hết hạn, bị thu hồi hoặc đã thay đổi."},404);
const unavailable = () => reply({error:"Chưa kết nối được kho bản xem. Bản nháp vẫn ở trên thiết bị."},503);

export async function POST(request:Request) {
  const parsed = await readJson(request,64000);
  if ("error" in parsed) return parsed.error;
  const editor = request.headers.get("X-Preview-Editor") || "";
  const {id,version,action,fields} = (parsed.body || {}) as {id?:string;version?:string;action?:string;fields?:Record<string,unknown>};
  if (!validKey(editor) || (id !== undefined && (typeof id!=="string" || !validKey(id)))) return reply({},400);
  if (tooMany("preview:"+clientIp(request),60,60000)) return reply({error:"Vui lòng thử lại sau một phút."},429);
  try {
    if (action==="remove" && id) return await snapshot("remove",id,editor) ? reply({ok:true}) : missing();
    if (action==="commit" && id && typeof version==="string" && validKey(version)) {
      return await snapshot("commit",id,editor,version) ? reply({ok:true,url:address(request,id)}) : missing();
    }
    if (action!=="stage" || !fields || typeof fields!=="object") return reply({},400);
    const key = id || randomUUID();
    const rev = randomUUID();
    // Render trusted markup here. Never store HTML supplied by the editor.
    const rendered = await renderPreview(request,{
      ...fields, guestPreview:true, studio:false, accounts:[], guest:"", guestbook:false,
    });
    if (!rendered.ok) return rendered;
    const sources:string[] = [];
    const html = (await rendered.text()).replace(/\/api\/thiep\/([a-z0-9-]+)\/(anh|nhac)\/([a-z0-9-]+)\//g,
      (src,slug,kind,value)=>{
        if (slug!=="xem-thu" && slug!==fields.photoSlug) return "";
        if (kind==="anh" && slug==="xem-thu" && !/^draft-\d+$/.test(value)) return "";
        if (kind==="nhac" && !validKey(value)) return "";
        let slot = sources.indexOf(src);
        if (slot===-1) slot = sources.push(src)-1;
        return "/xem/"+key+"/"+rev+"/"+slot+"/";
      });
    if (html.length>1500000) return reply({error:"Bản xem quá lớn. Hãy giảm số ảnh."},413);
    const ok = await snapshot(id ? "stage":"create",key,editor,rev,sources.length,html);
    return ok ? reply({id:key,version:rev,sources}) : missing();
  } catch { return unavailable(); }
}

export async function PUT(request:Request) {
  if (!sameOrigin(request)) return reply({},403);
  const editor = request.headers.get("X-Preview-Editor") || "";
  const args = new URL(request.url).searchParams;
  const id=args.get("id") || "", rev=args.get("version") || "", slot=Number(args.get("slot"));
  if (![id,rev,editor].every(validKey) || !args.has("slot") || !Number.isSafeInteger(slot) || slot<0 || !request.body) return reply({},400);
  if (tooMany("preview-media:"+clientIp(request),200,60000)) return reply({error:"Tải quá nhanh. Vui lòng thử lại sau một phút."},429);
  const reader = request.body.getReader();
  const chunks = [];
  let size=0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    size+=value.length;
    if (size>maxAudioBytes) {
      await reader.cancel();
      return reply({error:"Tệp xem thử vượt quá 4 MB."},413);
    }
    chunks.push(value);
  }
  let bytes:Buffer = Buffer.concat(chunks);
  if (request.headers.get("content-type")==="audio/mpeg") {
    if (!validMp3(bytes)) return reply({},415);
  } else {
    try {
      bytes=await sharp(bytes,{limitInputPixels:25000000}).rotate().webp({quality:90}).toBuffer();
    } catch { return reply({error:"Chưa đọc được ảnh."},415); }
  }
  if (bytes.length>maxAudioBytes) return reply({},413);
  try {
    return await snapshot("upload",id,editor,rev,slot,bytes.toString("base64")) ? reply({ok:true}) : missing();
  } catch { return unavailable(); }
}

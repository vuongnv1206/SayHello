import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { shareCrop, shareFrame } from "./share-frame";
import { ImageResponse } from "next/og";
import { buildContext, buildInviteData, fmt } from "@sayhello/engine";
import { CARD_KIND_PAGES, type CardKind } from "./card-kinds";
import { shareArt, Ornament } from "./share-art";
import type { ThemeRegistryEntry } from "./themes";

const font = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));
type Options = { entry: ThemeRegistryEntry; palette: string; slug: string; content: Record<string,unknown>;
  portrait: boolean; kind?: CardKind; privateDraft?: boolean; reserve?: boolean; cover?: {bytes:Buffer;focus:number} };

export async function shareImage({entry, palette, slug, content, portrait, kind, privateDraft, reserve, cover}: Options) {
  const data = buildInviteData(entry.demo, content, slug);
  const ctx = buildContext(entry.theme, kind ? {...data,kind} : data, {assetBase:entry.assetBase});
  if (kind && ctx.kind !== kind) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  const {ink,line,paper,font:display,family,reverse} = shareArt(entry,palette);
  const editorial = family === "exhibit";
  const framed = !!(reserve || cover);
  const frame = shareFrame(portrait,reverse);
  const names: string[] = [ctx.names.first,ctx.names.second];
  const units = (s: string) => [...s].reduce((n,c)=>n+(/[MW]/.test(c)?1.1:/[ ilI]/.test(c)?.36:.8),0);
  const size = Math.min(framed ? (portrait?78:62) : portrait ? 105 : 90, Math.floor((portrait?840:framed?555:980)/Math.max(1,...names.map(units))));
  const label = kind ? CARD_KIND_PAGES[kind].ogLabel : ctx.announce ? CARD_KIND_PAGES["bao-hy"].ogLabel : "THIỆP MỜI CƯỚI";
  const when = ctx.date ? String(portrait && !ctx.announce && kind !== "cam-on" ? fmt.full(ctx.date) : fmt.long(ctx.date)) : "";
  const place = kind === "cam-on" ? "" : [ctx.main?.venue, portrait ? ctx.main?.address : "", ctx.data.city]
    .filter((s,i,a)=>s && a.indexOf(s)===i).join(", ");
  const [regular,bold] = await Promise.all([font("BeVietnamPro-Regular.ttf"),font("BeVietnamPro-SemiBold.ttf")]);
  const face = display ? await readFile(join(process.cwd(),"public/_e/standard-kit/assets/garamond.ttf")) : null;
  const nameStyle = {display:"flex",fontSize:size,fontWeight:600,lineHeight:1.25,
    fontFamily:face?"Display":"Be Vietnam Pro"} as const;
  const response = new ImageResponse(
    <div style={{display:"flex",width:"100%",height:"100%",background:paper,color:ink,padding:portrait?52:26,
      paddingLeft:framed && !portrait && !reverse ? 532 : portrait?52:26,
      paddingRight:framed && !portrait && reverse ? 532 : portrait?52:26,
      paddingTop:framed && portrait ? frame.top+frame.height+20 : portrait?52:26}}>
      <div style={{display:"flex",flexDirection:"column",width:"100%",alignItems:editorial?"flex-start":"center",justifyContent:"center",
        textAlign:editorial?"left":"center",border:editorial?"0":family==="stitch"?"2px dashed "+line:"2px solid "+line,
        borderRadius:family==="seal" || editorial ? 0 : family==="paper"? (portrait?80:46) : 12,padding:framed?22:portrait?50:32}}>
        <div style={{display:"flex",fontSize:portrait?32:24,letterSpacing:7}}>{label}</div>
        <div style={{display:"flex",marginTop:framed?8:18,marginBottom:framed?8:18}}><Ornament family={family} line={line}/></div>
        <div style={nameStyle}>{names[0]}</div>
        <div style={{display:"flex",fontSize:portrait?52:36,lineHeight:1.15}}>&amp;</div>
        <div style={nameStyle}>{names[1]}</div>
        <div style={{display:"flex",width:editorial?"100%":100,height:2,background:line,marginTop:framed?14:portrait?60:20,marginBottom:framed?14:portrait?60:20}}/>
        {when && <div style={{display:"flex",fontWeight:600,fontSize:portrait?36:31}}>{when}</div>}
        {place && <div style={{display:"flex",maxWidth:"100%",fontSize:framed?(portrait?27:21):portrait?30:24,marginTop:portrait?24:10,
          lineHeight:1.45,wordBreak:"break-word"}}>{place}</div>}
      </div>
    </div>,
    {width:portrait?1080:1200,height:portrait?1350:630,fonts:[
      {name:"Be Vietnam Pro",data:regular,weight:400,style:"normal"},
      {name:"Be Vietnam Pro",data:bold,weight:600,style:"normal"},
      ...(face?[{name:"Display",data:face,weight:600 as const,style:"normal" as const}]:[]),
    ]});
  // Finish the PNG before sending success so the client can report rendering errors.
  let png = await response.arrayBuffer();
  if (cover) {
    const photo = sharp(cover.bytes,{limitInputPixels:25000000});
    const {width,height} = await photo.metadata();
    if (!width || !height) throw new Error("Ảnh không hợp lệ");
    const input = await photo.extract(shareCrop(portrait,width,height,cover.focus))
      .resize(frame.width,frame.height,{fit:"fill"}).png().toBuffer();
    const result = await sharp(Buffer.from(png)).composite([{input,left:frame.left,top:frame.top}]).png().toBuffer();
    png = Uint8Array.from(result).buffer;
  }
  return new Response(png, {headers:{"Content-Type":"image/png",
    "Cache-Control":privateDraft?"private, no-store":"public, max-age=0, must-revalidate",
    "X-Share-Side":reverse?"right":"left","X-Share-Photo": framed?"1":"0","X-Robots-Tag":"noindex"}});
}

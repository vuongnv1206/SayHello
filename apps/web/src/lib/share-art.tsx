import type { ThemeRegistryEntry } from "./themes";
import { getThemeVariants } from "./themes";

const families = {
  exhibit: ["exhibit","korean","phong-su-cuoi","tap-chi-cuoi","tap-chi-an-pham","cuon-phim-am-ban"],
  botanical: ["botanical-pressed-wildflower","wild-stems","herbier","ecardgarden","jardim","vows","hoa-ep","linh-lan"],
  seal: ["heritage","xitie-chinese","chi-hong","moc-ban","gam-son","but-nghien","lanna","trau-cau-premium","hong-thiep-premium","mam-qua","hong-thiep","dao-xuan"],
  sky: ["starlit","trang-non","sao-roi","hiyori-winter","den-trang-bac"],
  stitch: ["stitch","ao-dai","ao-dai-premium","so-luu-niem"],
  paper: ["hiyori-a","hiyori-b","everafter","papercloud","alwaysus","a-good-day","tin-hy","kappan","omniweb"],
};

function lightness(hex:string) {
  const [r,g,b] = [1,3,5].map(i=>{
    const c = parseInt(hex.slice(i,i+2),16)/255;
    return c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
  });
  return .2126*r+.7152*g+.0722*b;
}

export function shareArt(entry:ThemeRegistryEntry,palette:string) {
  const options = getThemeVariants(entry);
  const topic = options.find(t=>t.id===palette) || options.find(t=>t.id===entry.theme.defaultTopic) || options[0];
  const colors = [...(topic?.swatch || []),topic?.themeColor].filter((v):v is string=>!!v && /^#[0-9a-f]{6}$/i.test(v));
  const family = Object.entries(families).find(([,ids])=>ids.includes(entry.id))?.[0] || "paper";
  const paper = colors[0] || "#fff9f0";
  const lum = lightness(paper);
  const contrast = (color:string) => (Math.max(lum,lightness(color))+.05)/(Math.min(lum,lightness(color))+.05);
  const ink = colors.slice(1).reverse().find(c=>contrast(c)>=4.5) || (lum>.18?"#000000":"#ffffff");
  const line = colors.slice(1).find(c=>contrast(c)>1.6) || ink;
  // Satori requires a static face. The kit's Playfair and Cormorant are variable.
  const font = family==="exhibit" ? "" : "garamond";
  return {family,paper,ink,line,font,reverse:family==="exhibit" || (entry.id==="hiyori-b" && ["blue","tea"].includes(topic?.id || ""))};
}

// Original vector ornaments for the PNG renderer. No external asset requests.
export function Ornament({family,line}:{family:string;line:string}) {
  if (family==="botanical") return <svg width="130" height="40" viewBox="0 0 130 40">
    <path d="M4 32 Q58 32 118 6" fill="none" stroke={line} strokeWidth="2"/>
    <path d="M37 30 Q20 25 19 12 Q36 13 37 30 M61 24 Q42 19 43 4 Q59 9 61 24 M80 19 Q72 3 91 1 Q92 9 80 19 M51 27 Q69 26 79 37 Q64 41 51 27 M83 18 Q101 12 112 24 Q94 30 83 18 M103 11 Q118 0 128 5 Q118 16 103 11" fill={line}/>
  </svg>;
  if (family==="sky") return <svg width="170" height="40" viewBox="0 0 170 40">
    <path fill={line} d="M85 0 Q86 19 100 20 Q86 21 85 40 Q84 21 70 20 Q84 19 85 0 M43 10 L46 18 L54 20 L46 22 L43 30 L40 22 L32 20 L40 18 Z M127 10 L130 18 L138 20 L130 22 L127 30 L124 22 L116 20 L124 18 Z"/>
    <circle cx="6" cy="20" r="2" fill={line}/><circle cx="164" cy="20" r="2" fill={line}/>
  </svg>;
  if (family==="seal") return <svg width="160" height="40" viewBox="0 0 160 40">
    <path stroke={line} strokeWidth="2" fill="none" d="M0 20 H58 L76 2 L94 20 L76 38 L58 20 M160 20 H102 L84 2 L66 20 L84 38 L102 20"/>
    <path fill={line} d="M80 13 L87 20 L80 27 L73 20 Z"/>
  </svg>;
  if (family==="stitch") return <svg width="160" height="26" viewBox="0 0 160 26">
    <path d="M0 14H10 M16 14H26 M32 14H42 M48 14H58 M102 14H112 M118 14H128 M134 14H144 M150 14H160 M80 22C54 8 77 -4 80 8C83 -4 106 8 80 22Z" fill="none" stroke={line} strokeWidth="2.5"/>
  </svg>;
  return <div style={{display:"flex",background:line,width:family==="exhibit"?68:108,height:family==="exhibit"?6:2}}/>;
}

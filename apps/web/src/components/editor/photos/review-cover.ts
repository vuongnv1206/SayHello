import { detectRegions } from "./face-focus";

function color(value: string) {
  const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(value);
  return rgb ? { channels: rgb.slice(1,4).map(Number), alpha: Number(rgb[4] ?? 1) } : null;
}

function luminance(channels: number[]) {
  const [r,g,b] = channels.map(v => {
    const s = v/255;
    return s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}

// Bound every sRGB channel across the gradient. Only warn if even the
// highest possible contrast is insufficient, regardless of text position.
function gradientContrast(css: CSSStyleDeclaration, ink: number[]) {
  if (css.backgroundBlendMode !== "normal" || css.backgroundSize !== "auto" ||
      css.backgroundClip !== "border-box" || css.backgroundRepeat !== "repeat") return false;
  const stops: number[][] = [];
  const shape = css.backgroundImage.replace(/rgb\(\d+, \d+, \d+\)/g, value => {
    stops.push(color(value)!.channels);
    return "C";
  });
  if (!/^linear-gradient\((?:(?:-?[\d.]+deg|to (?:left|right|top|bottom)), )?C(?: -?[\d.]+(?:%|px))?(?:, C(?: -?[\d.]+(?:%|px))?)+\)$/.test(shape)) return false;
  const light = luminance([0,1,2].map(i=>Math.max(...stops.map(stop=>stop[i]))));
  const dark = luminance([0,1,2].map(i=>Math.min(...stops.map(stop=>stop[i]))));
  const fg = luminance(ink);
  return (light+.05)/(fg+.05)<4.5 && (fg+.05)/(dark+.05)<4.5;
}

export function lowContrast(el: HTMLElement, bounds: DOMRect) {
  const win = el.ownerDocument.defaultView!;
  const style = win.getComputedStyle(el);
  const ink = color(style.color);
  if (!ink || !ink.alpha || style.textShadow !== "none" || parseFloat(style.webkitTextStrokeWidth)>0) return false;
  const paper = [0,0,0];
  let remaining = 1;
  for (let node: HTMLElement|null = el; node; node = node.parentElement) {
    const css = win.getComputedStyle(node);
    if (css.opacity !== "1" || css.mixBlendMode !== "normal" ||
        css.filter !== "none" || css.backdropFilter && css.backdropFilter !== "none") return false;
    // A positioned photograph or a pseudo-element can paint over the parent's solid fill.
    if (["::before","::after"].some(pseudo=>win.getComputedStyle(node!,pseudo).content !== "none")) return false;
    if (node !== el && node.querySelector("img,picture,svg,video,canvas")) return false;
    if (css.backgroundImage !== "none") {
      const box = node.getBoundingClientRect();
      return remaining === 1 && ink.alpha === 1 && bounds.left >= box.left && bounds.right <= box.right &&
        bounds.top >= box.top && bounds.bottom <= box.bottom && gradientContrast(css,ink.channels);
    }
    const layer = color(css.backgroundColor);
    if (!layer) return false;
    if (layer.alpha) {
      const box = node.getBoundingClientRect();
      if (bounds.left < box.left-2 || bounds.right > box.right+2 ||
          bounds.top < box.top-2 || bounds.bottom > box.bottom+2) return false;
      for (let i=0; i<3; i++) paper[i] += remaining*layer.alpha*layer.channels[i];
      remaining *= 1-layer.alpha;
      if (!remaining) {
        const fg = luminance(ink.channels.map((v,i)=>v*ink.alpha+paper[i]*(1-ink.alpha)));
        const bg = luminance(paper);
        return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05) < 4.5;
      }
    }
    if (node === el.ownerDocument.body) break;
  }
  return false;
}

export async function coverCheck(doc: Document, hero: string | undefined) {
  const img = [...doc.images].find(image => image.src === hero && image.naturalWidth) ||
    doc.querySelector<HTMLImageElement>('img[data-contrast-photo="personal"][src]');
  if (!img?.naturalWidth) return;
  const {faces} = await detectRegions(img);
  if (!faces.length) return;
  return (issues: Set<string>, lines: DOMRect[]) => {
    const css = doc.defaultView!.getComputedStyle(img);
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height || css.objectFit !== "cover" || css.transform !== "none") return;
    const position = css.objectPosition.split(" ");
    if (position.length !== 2 || !position.every(v => /^\d+(\.\d+)?%$/.test(v))) return;
    const [x,y] = position.map(v => parseFloat(v)/100);
    const scale = Math.max(box.width/img.naturalWidth,box.height/img.naturalHeight);
    const w = img.naturalWidth*scale, h = img.naturalHeight*scale;
    for (const face of faces) {
      const cx = box.left + (box.width-w)*x + w*face.x;
      const cy = box.top + (box.height-h)*y + h*face.y;
      const dx = w*face.w*.4, dy = h*face.h*.4;
      if (cx-dx < box.left || cx+dx > box.right || cy-dy < box.top || cy+dy > box.bottom) {
        issues.add("Khung ảnh có thể cắt khuôn mặt. Hãy kiểm tra cách căn ảnh chính trong mục Ảnh.");
      } else if (lines.some(line => line.left < cx+dx && line.right > cx-dx &&
          line.top < cy+dy && line.bottom > cy-dy)) {
        issues.add("Chữ có thể che khuôn mặt. Hãy kiểm tra ảnh chính trong mục Ảnh.");
      }
    }
  };
}

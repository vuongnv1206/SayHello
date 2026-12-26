import { detectRegions } from "./face-focus";

function luminance(value: string) {
  const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value);
  if (!rgb) return null;
  const [r,g,b] = rgb.slice(1).map(v => {
    const s = Number(v)/255;
    return s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}

// Only make a claim for a known solid backing. A photograph or gradient needs sampling.
export function lowContrast(style: CSSStyleDeclaration) {
  if (style.backgroundImage !== "none" || style.textShadow !== "none" ||
      style.opacity !== "1" || style.mixBlendMode !== "normal" || style.filter !== "none") return false;
  const ink = luminance(style.color);
  const paper = luminance(style.backgroundColor);
  return ink !== null && paper !== null &&
    (Math.max(ink,paper)+.05)/(Math.min(ink,paper)+.05) < 4.5;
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

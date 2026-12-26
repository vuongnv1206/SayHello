import type { PhotoPlacement } from "../draft-history";

export type CoverFrame = { id: string; ratio: number };
type Candidate = PhotoPlacement & { ratio?: number; digest?: string };

export function observeCover(doc: Document, url: string | undefined, id: string | undefined, report: (frame?: CoverFrame) => void) {
  if (!url || !id) {
    report();
    return;
  }
  const images = Array.from(doc.querySelectorAll<HTMLImageElement>(
    "#doi-uyen-uong img, [data-hero] img, img[data-role=hero], .st-intro img, .bf-hero-wrap img"
  )).filter(img => (img.currentSrc || img.src) === url);
  if (!images.length) {
    report();
    return;
  }
  function measure() {
    let area = 0;
    let frame: CoverFrame | undefined;
    for (const img of images) {
      const style = doc.defaultView?.getComputedStyle(img);
      if (!id || (img.currentSrc || img.src) !== url || style?.objectFit !== "cover" || style.visibility === "hidden") continue;
      const width = img.clientWidth, height = img.clientHeight;
      if (Math.min(width, height) < 100 || width * height <= area) continue;
      area = width * height;
      frame = { id, ratio: width / height };
    }
    report(frame);
  }
  const observer = new ResizeObserver(measure);
  for (const img of images) observer.observe(img);
  measure();
  return () => observer.disconnect();
}

// For object-fit: cover, the fraction of the source still visible is the
// smaller aspect ratio divided by the larger. Framing preserves aspect ratio.
export function suggestCover(items: Candidate[], frame?: CoverFrame) {
  if (!frame || !(frame.ratio > 0)) return;
  const hero = items.find(item => item.role === "hero" && !item.hidden) ?? items.find(item => !item.hidden);
  if (!hero?.ratio || hero.id !== frame.id || hero.pinned || hero.frame || (hero.role && hero.role !== "hero")) return;
  const kept = (ratio: number) => Math.min(ratio / frame.ratio, frame.ratio / ratio);
  const current = kept(hero.ratio);
  if (current >= .7) return;
  let score = current;
  let index = -1;
  for (const [i, item] of items.entries()) {
    if (!item.ratio || item.hidden || item.role || item.pinned || item.frame || item.id === hero.id) continue;
    if (hero.digest && hero.digest === item.digest) continue;
    const fit = kept(item.ratio);
    if (fit > score) {
      score = fit;
      index = i;
    }
  }
  if (index < 0 || score < .65 || score - current < .2) return;
  return { hero: hero.id, index };
}

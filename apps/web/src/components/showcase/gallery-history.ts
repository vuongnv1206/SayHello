import { favoriteId } from "../design-favorites";
import { readComparisonView, type ComparisonView, type Comparison } from "./compare-dialog";
import type { ColorTone, GalleryItem, WeddingStyle } from "./gallery-types";

type BrowseState = {
  collection: "all" | GalleryItem["collection"];
  style: "all" | WeddingStyle;
  tone: "all" | ColorTone;
  page: number;
  showAll: boolean;
  announceMode: boolean;
  savedOnly: boolean;
  search: string;
  selectedVariants: Record<string, string>;
  picked: Comparison[];
  comparison?: ComparisonView;
};

type Position = { id: string; top: number };

function visibleCard(): Position | undefined {
  let closest: Position | undefined;
  for (const card of document.querySelectorAll<HTMLElement>("[data-gallery-card]")) {
    const { top, bottom } = card.getBoundingClientRect();
    if (bottom <= 0 || top >= innerHeight) continue;
    if (!closest || Math.abs(top) < Math.abs(closest.top)) {
      closest = { id: card.dataset.galleryCard!, top };
    }
  }
  return closest;
}

// A reload may snapshot history before pagehide. Keep the last position in
// this tab under a per-entry key so a fresh home-page visit stays unfiltered.
function entryKey() {
  const current = history.state?.shGalleryKey;
  if (typeof current === "string" && /^sayhello:gallery:\d+-\d+$/.test(current)) return current;
  const key = "sayhello:gallery:" + crypto.getRandomValues(new Uint32Array(2)).join("-");
  history.replaceState({ ...history.state, shGalleryKey: key }, "");
  return key;
}
export function rememberGallery(state: BrowseState) {
  try {
    const picked = state.picked.map(({ item, variant }) => ({ id: item.id, variant }));
    const key = entryKey();
    sessionStorage.setItem(key, JSON.stringify({ ...state, picked, position: visibleCard() }));
  } catch { /* Browser history may be unavailable during teardown. */ }
}

export function readGallery(themes: GalleryItem[]): (BrowseState & { position?: Position }) | null {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(entryKey()) || "null"); }
  catch { return null; }
  if (!saved || typeof saved !== "object") return null;
  const selectedVariants: Record<string, string> = {};
  const picked: Comparison[] = [];
  for (const item of themes) {
    const variant = saved.selectedVariants?.[item.id];
    if (variant === "" || item.variants.some(v => v.id === variant)) selectedVariants[item.id] = variant;
  }
  if (Array.isArray(saved.picked)) {
    for (const choice of saved.picked.slice(0, 2)) {
      const item = themes.find(t => t.id === choice?.id);
      if (!item || (choice.variant !== "" && !item.variants.some(v => v.id === choice.variant))) continue;
      const key = favoriteId(item.id, choice.variant);
      if (!picked.some(p => p.key === key)) picked.push({ item, variant: choice.variant, key });
    }
  }
  return {
    collection: themes.some(t => t.collection === saved.collection) ? saved.collection : "all",
    style: themes.some(t => t.styles.includes(saved.style)) ? saved.style : "all",
    tone: themes.some(t => t.tones.includes(saved.tone)) ? saved.tone : "all",
    page: Number.isSafeInteger(saved.page) && saved.page > 0 ? saved.page : 1,
    showAll: saved.showAll === true,
    announceMode: saved.announceMode === true,
    savedOnly: saved.savedOnly === true,
    search: typeof saved.search === "string" ? saved.search : "",
    selectedVariants, picked,
    comparison: picked.length === 2 ? readComparisonView(saved.comparison) : undefined,
    position: Number.isFinite(saved.position?.top) && themes.some(t => t.id === saved.position.id)
      ? saved.position : undefined,
  };
}

export function restoreCard(position: Position) {
  const card = document.querySelector<HTMLElement>(`[data-gallery-card="${CSS.escape(position.id)}"]`);
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const top = Math.max(48 - rect.height, Math.min(position.top, innerHeight - 48));
  window.scrollBy({ top: rect.top - top, behavior: "instant" });
}

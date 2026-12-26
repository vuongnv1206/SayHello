"use client";

import { favoriteId, useDesignFavorites } from "../design-favorites";
import { matchesTheme } from "@/lib/theme-search";
import { readGallery, rememberGallery, restoreCard } from "./gallery-history";
import { useEffect, useMemo, useState } from "react";
import { useNames } from "./names-context";
import { GalleryFilters } from "./gallery-filters";
import { ThemeCard } from "./theme-card";
import { GalleryPhotos, type PhotoTrial } from "./gallery-photos";
import { CompareDialog, type Comparison, type ComparisonView, comparisonName } from "./compare-dialog";
import type { ColorTone, GalleryItem, WeddingStyle } from "./gallery-types";

export { HANDOFF_STORAGE_KEY, type ColorTone, type GalleryItem, type WeddingStyle } from "./gallery-types";

const PAGE_SIZE = 12;

export function Gallery({ themes }: { themes: GalleryItem[] }) {
  const { names, activeGuest } = useNames();
  const [collection, setCollection] = useState<"all" | "premium" | "standard" | "signature">("all");
  const [style, setStyle] = useState<WeddingStyle | "all">("all");
  const [tone, setTone] = useState<ColorTone | "all">("all");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [announceMode, setAnnounceMode] = useState(false);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Comparison[]>([]);
  const [photos, setPhotos] = useState<PhotoTrial | null>(null);
  const [trial, setTrial] = useState<Comparison | null>(null);
  const [comparison, setComparison] = useState<ComparisonView>();
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const favorites = useDesignFavorites();
  const [savedOnly, setSavedOnly] = useState(false);
  const savedThemes = useMemo(() => themes.flatMap(t => {
    const variants = [{ id: "", name: "Mặc định", swatch: [] }, ...t.variants]
      .filter(v => favorites.has(favoriteId(t.id, v.id)));
    return variants.length ? [{ ...t, variants }] : [];
  }), [themes, favorites]);
  const catalog = savedOnly ? savedThemes : themes;
  const activeVariants = useMemo(() => savedOnly ? Object.fromEntries(savedThemes.map(t => [
    t.id, t.variants.find(v => v.id === selectedVariants[t.id])?.id ?? t.variants[0].id,
  ])) : selectedVariants, [savedOnly, savedThemes, selectedVariants]);
  const byTier = useMemo(() => catalog.filter((t) => collection === "all" || t.collection === collection), [catalog, collection]);
  const byStyle = useMemo(() => byTier.filter((t) => style === "all" || t.styles.includes(style)), [byTier, style]);
  const visible = useMemo(
    () => byStyle.filter((t) => (tone === "all" || t.tones.includes(tone)) && matchesTheme(t, search)),
    [byStyle, tone, search]
  );

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const displayed = useMemo(
    () => (showAll ? visible : visible.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)),
    [visible, showAll, safePage]
  );

  useEffect(() => {
    const saved = readGallery(themes);
    if (!saved) return;
    let cancelled = false;
    const cancel = () => { cancelled = true; };
    const frame = requestAnimationFrame(() => {
      setCollection(saved.collection);
      setStyle(saved.style);
      setTone(saved.tone);
      setPage(saved.page);
      setShowAll(saved.showAll);
      setAnnounceMode(saved.announceMode);
      setSavedOnly(saved.savedOnly);
      setSearch(saved.search);
      setSelectedVariants(saved.selectedVariants);
      setPicked(saved.picked);
      if (!cancelled) setComparison(saved.comparison);
      const position = saved.position;
      if (!position) return;
      requestAnimationFrame(() => {
        if (!cancelled) restoreCard(position);
        void document.fonts.ready.then(() => {
          if (!cancelled) restoreCard(position);
        });
      });
    });
    const events = ["pointerdown", "wheel", "touchstart", "keydown"];
    events.forEach(type => window.addEventListener(type, cancel, { passive: true }));
    return () => {
      cancel();
      cancelAnimationFrame(frame);
      events.forEach(type => window.removeEventListener(type, cancel));
    };
  }, [themes]);

  useEffect(() => {
    const save = () => rememberGallery({
      collection, style, tone, page: safePage, showAll, announceMode, savedOnly, search, selectedVariants, picked,
      comparison: photos?.length ? undefined : comparison,
    });
    const onVisibility = () => { if (document.hidden) save(); };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [collection, style, tone, safePage, showAll, announceMode, savedOnly, search, selectedVariants, picked, photos, comparison]);

  const resetFilters = () => {
    setSavedOnly(false);
    setSearch("");
    setCollection("all");
    setStyle("all");
    setTone("all");
    setPage(1);
  };

  function goToPage(next: number) {
    setShowAll(false);
    setPage(next);
    document.getElementById("mau")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const togglePick = (design: Comparison) => {
    setPicked((current) => {
      if (current.some(x => x.key === design.key)) return current.filter(x => x.key !== design.key);
      return [...current.slice(-1), design];
    });
  };

  const comparePair: [Comparison, Comparison] | null = picked.length === 2 ? [picked[0], picked[1]] : null;

  const hasActiveFilter = Boolean(search.trim() || collection !== "all" || style !== "all" || tone !== "all");

  return (
    <>
      <GalleryFilters
        themes={themes}
        byTier={byTier}
        byStyle={byStyle}
        search={search}
        collection={collection}
        style={style}
        tone={tone}
        announceMode={announceMode}
        onSearch={(next) => { setSearch(next); setPage(1); setShowAll(false); }}
        onCollection={(next) => { setCollection(next); setPage(1); setShowAll(false); }}
        onStyle={(next) => { setStyle(next); setPage(1); setShowAll(false); }}
        onTone={(next) => { setTone(next); setPage(1); setShowAll(false); }}
        onAnnounceMode={setAnnounceMode}
      />

      <GalleryPhotos photos={photos} change={setPhotos} />
      {(savedThemes.length > 0 || savedOnly) && (
        <button type="button" aria-pressed={savedOnly}
          onClick={() => { setSavedOnly(!savedOnly); setPage(1); }}
          className="mt-3 min-h-11 cursor-pointer rounded-full border border-line px-4 text-[14px] aria-pressed:bg-accent-soft aria-pressed:text-accent">
          ♥ Yêu thích ({savedThemes.length})
        </button>
      )}
      {hasActiveFilter && visible.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[14px] text-ink-muted">
          <p>
            Đang hiển thị <strong className="font-semibold text-ink">{visible.length}</strong> mẫu phù hợp.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[36px] cursor-pointer text-[14px] font-medium text-accent underline underline-offset-4 hover:opacity-80"
          >
            Xoá bộ lọc
          </button>
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:mt-12 sm:grid-cols-2 sm:gap-y-16 lg:grid-cols-3">
        {!visible.length && (
          <div role="status" className="col-span-full rounded-[14px] border border-line bg-elevated p-8 text-center">
            <p className="text-[16px] text-ink">Chưa có mẫu thiệp khớp với bộ lọc hiện tại.</p>
            <button
              type="button"
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-accent px-6 text-[14px] font-semibold text-accent-ink hover:bg-accent-hover"
              onClick={resetFilters}
            >
              Xem lại tất cả mẫu
            </button>
          </div>
        )}

        {displayed.map((entry) => (
          <ThemeCard
            key={entry.id}
            entry={entry}
            names={names}
            activeGuest={activeGuest}
            announceMode={announceMode}
            isPicked={picked.some(x => x.key === favoriteId(entry.id, activeVariants[entry.id] || ""))}
            onTry={photos?.length ? () => {
              const variant = activeVariants[entry.id] || "";
              setTrial({ key: favoriteId(entry.id, variant), item: entry, variant });
            } : undefined}
            savedOnly={savedOnly}
            activeVariant={activeVariants[entry.id] || ""}
            onTogglePick={() => {
              const variant = activeVariants[entry.id] || "";
              togglePick({ key: favoriteId(entry.id, variant), item: themes.find(t => t.id === entry.id) || entry, variant });
            }}
            onSelectVariant={(variantId) =>
              setSelectedVariants((prev) => ({
                ...prev,
                [entry.id]: !savedOnly && prev[entry.id] === variantId ? "" : variantId,
              }))
            }
          />
        ))}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Phân trang mẫu thiệp" className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-[14px] text-ink-muted tabular-nums">
            {showAll ? `Đang hiển thị tất cả ${visible.length} mẫu` : `Trang ${safePage} / ${totalPages} (${visible.length} mẫu)`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {!showAll && (
              <>
                <button type="button" disabled={safePage <= 1} onClick={() => goToPage(safePage - 1)} className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40">
                  Trước
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    aria-current={num === safePage ? "page" : undefined}
                    onClick={() => goToPage(num)}
                    className={`inline-flex h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full px-3 text-[14px] font-medium tabular-nums transition-colors ${
                      num === safePage ? "border border-accent bg-accent text-accent-ink" : "border border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button type="button" disabled={safePage >= totalPages} onClick={() => goToPage(safePage + 1)} className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40">
                  Sau
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-line-strong bg-subtle px-5 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              {showAll ? "Thu gọn theo trang" : `Xem tất cả (${visible.length})`}
            </button>
          </div>
        </nav>
      )}

      {picked.length > 0 && (
        <div role="region" aria-label="Thanh so sánh mẫu" className="fixed bottom-4 left-1/2 z-40 flex w-[min(94vw,560px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-elevated px-5 py-2.5 text-[14px] text-ink shadow-2xl">
          <span className="text-ink-muted">
            So sánh: <strong className="font-semibold text-ink">{picked.map(comparisonName).join(" & ")}</strong> ({picked.length}/2)
          </span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={!comparePair} onClick={() => setComparison({ part: "cover", side: 0 })} className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-accent px-4 text-[13.5px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45">
              So sánh ngay
            </button>
            <button type="button" onClick={() => { setPicked([]); setComparison(undefined); }} className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-line-strong px-4 text-[13.5px] font-medium text-ink-muted hover:border-accent hover:text-ink">
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {trial && (
        <CompareDialog pair={[trial]} photos={photos} announce={announceMode} names={names}
          activeGuest={activeGuest} onClose={() => setTrial(null)} />
      )}
      {comparison && comparePair && (
        <CompareDialog
          photos={photos}
          pair={comparePair}
          initial={comparison}
          onView={setComparison}
          announce={announceMode}
          names={names}
          activeGuest={activeGuest}
          onClose={() => setComparison(undefined)}
        />
      )}
    </>
  );
}

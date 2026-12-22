"use client";

import { matchesTheme } from "@/lib/theme-search";
import { useEffect, useMemo, useRef, useState } from "react";
import { Phone, useNames, type TryNamesState } from "@/components/showcase";
import type { ThemeCategory } from "@/lib/theme-types";

export type WeddingStyle = "truyen-thong" | "toi-gian" | "hoa-la" | "tap-chi" | "tiec-toi";
export type ColorTone = "do-son" | "trang-kem" | "hong-phan" | "xanh" | "toi-anh-kim";

const STYLES: [WeddingStyle | "all", string][] = [
  ["all", "Tất cả phong cách"],
  ["truyen-thong", "Truyền thống"],
  ["toi-gian", "Tối giản & Thanh lịch"],
  ["hoa-la", "Hoa lá & Thiên nhiên"],
  ["tap-chi", "Tạp chí & Ảnh cưới"],
  ["tiec-toi", "Sang trọng & Tiệc tối"],
];

const TONES: [ColorTone | "all", string, string][] = [
  ["all", "Mọi màu sắc", ""],
  ["do-son", "Đỏ son", "#9E2A2B"],
  ["trang-kem", "Trắng kem", "#EAE2D3"],
  ["hong-phan", "Hồng phấn", "#DFABA8"],
  ["xanh", "Xanh lá / Biển", "#3F6E5C"],
  ["toi-anh-kim", "Tối & Ánh kim", "#241D18"],
];

export type GalleryItem = {
  id: string;
  collection: "premium" | "standard" | "signature";
  name: string;
  tagline: string;
  verbLabel: string;
  poster: string;
  hasAnnounce: boolean;
  category: ThemeCategory;
  styles: WeddingStyle[];
  tones: ColorTone[];
  variants: { id: string; name: string; swatch: string[] }[];
};

const COLLECTION_LABELS: Record<GalleryItem["collection"], string> = {
  standard: "Standard",
  premium: "Premium",
  signature: "VIP",
};

export const HANDOFF_STORAGE_KEY = "sayhello:chon-mau";

function buildCreateHref(themeId: string, names: TryNamesState, palette = "") {
  const query = new URLSearchParams({ mau: themeId });
  if (palette) query.set("mau-sac", palette);
  if (names.chu.trim()) query.set("chu", names.chu.trim());
  if (names.dau.trim()) query.set("dau", names.dau.trim());
  if (names.ngay) query.set("ngay", names.ngay);
  return `/tao-thiep/?${query}`;
}

function saveHandoff(themeId: string, names: TryNamesState, palette = "") {
  try {
    window.sessionStorage.setItem(
      HANDOFF_STORAGE_KEY,
      JSON.stringify({
        mau: themeId,
        palette,
        chu: names.chu.trim(),
        dau: names.dau.trim(),
        ngay: names.ngay,
      })
    );
  } catch {
    /* trình duyệt chặn lưu thì vẫn truyền qua query string */
  }
}

function CompareDialog({
  pair,
  announce,
  names,
  onClose,
}: {
  pair: [GalleryItem, GalleryItem];
  announce: boolean;
  names: TryNamesState;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="h-so-sanh"
      className="m-auto max-h-[92vh] w-[min(96vw,880px)] overflow-y-auto rounded-[6px] border border-line-strong bg-elevated p-5 text-ink shadow-2xl backdrop:bg-black/70 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-[13px] font-medium text-accent">So sánh trực tiếp</p>
          <h2 id="h-so-sanh" className="mt-0.5 font-[family-name:var(--font-serif)] text-[30px] leading-tight text-ink">
            {pair[0].name} &amp; {pair[1].name}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong px-5 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Đóng
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {pair.map((item) => (
          <div key={item.id} className="flex flex-col items-center rounded-[6px] border border-line bg-subtle/50 p-5">
            <Phone id={item.id} name={item.name} poster={item.poster} announce={announce && item.hasAnnounce} />
            <div className="mt-5 flex items-center gap-2">
              <h3 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">{item.name}</h3>
              <span className="rounded-[6px] border border-accent/35 bg-accent-soft px-2.5 py-0.5 text-[13px] font-medium text-accent">
                {COLLECTION_LABELS[item.collection]}
              </span>
            </div>
            {item.verbLabel && (
              <p className="mt-1 text-[13px] font-medium text-ink-muted">{item.verbLabel}</p>
            )}
            <p className="mt-2 text-center text-[14px] leading-relaxed text-ink-muted">{item.tagline}</p>
            {item.variants.length > 0 && (
              <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label={`Bảng màu của ${item.name}`}>
                {item.variants.map((v) => (
                  <li key={v.id}>
                    <a
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-line-strong bg-elevated px-3 text-[13px] text-ink transition-colors hover:border-accent"
                      href={`/demo/${item.id}/${encodeURIComponent(v.id)}/`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-[6px] border border-line-strong"
                        style={{ background: v.swatch[0] || "#f7f2e9" }}
                      />
                      {v.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <a
                href={buildCreateHref(item.id, names)}
                onClick={() => saveHandoff(item.id, names)}
                className="inline-flex min-h-[44px] items-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Dùng mẫu này
              </a>
              <a
                href={announce && item.hasAnnounce ? `/demo/${item.id}/bao-hy/` : `/demo/${item.id}/`}
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Mở toàn màn hình
              </a>
            </div>
          </div>
        ))}
      </div>
    </dialog>
  );
}

const PAGE_SIZE = 12;

export function Gallery({ themes }: { themes: GalleryItem[] }) {
  const { names } = useNames();
  const [collection, setCollection] = useState<"all" | "premium" | "standard" | "signature">("all");
  const [style, setStyle] = useState<WeddingStyle | "all">("all");
  const [tone, setTone] = useState<ColorTone | "all">("all");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [announceMode, setAnnounceMode] = useState(false);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const byTier = useMemo(
    () => themes.filter((t) => collection === "all" || t.collection === collection),
    [themes, collection]
  );

  const byStyle = useMemo(
    () => byTier.filter((t) => style === "all" || t.styles.includes(style)),
    [byTier, style]
  );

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

  function goToPage(next: number) {
    setShowAll(false);
    setPage(next);
    document.getElementById("mau")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const togglePick = (id: string) => {
    setPicked((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= 2) return [current[1], id];
      return [...current, id];
    });
  };

  const comparePair = useMemo<[GalleryItem, GalleryItem] | null>(() => {
    if (picked.length !== 2) return null;
    const a = themes.find((t) => t.id === picked[0]);
    const b = themes.find((t) => t.id === picked[1]);
    return a && b ? [a, b] : null;
  }, [picked, themes]);

  const hasActiveFilter = Boolean(search.trim() || collection !== "all" || style !== "all" || tone !== "all");

  return (
    <>
      <div className="mt-7 space-y-3.5 rounded-[6px] border border-line bg-elevated p-4" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            className="relative flex min-h-[46px] flex-1 items-center rounded-[6px] border border-line-strong transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)]"
            style={{ background: "var(--surface-input)" }}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="ml-3.5 h-[18px] w-[18px] shrink-0 text-ink-soft">
              <circle cx="9" cy="9" r="5.75" stroke="currentColor" strokeWidth="1.6" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={search}
              aria-label="Tìm mẫu thiệp"
              placeholder="Tìm tên mẫu, hoa cưới, tạp chí, đỏ son, sân vườn..."
              className="min-h-[44px] w-full bg-transparent px-3 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
                setShowAll(false);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0" role="group" aria-label="Hạng mẫu và mức giá">
              {(
                [
                  ["all", "Tất cả"],
                  ["standard", "Standard"],
                  ["premium", "Premium"],
                  ["signature", "VIP"],
                ] as const
              )
                .filter(([id]) => id === "all" || themes.some((t) => t.collection === id))
                .map(([id, label]) => {
                  const count = id === "all" ? themes.length : themes.filter((t) => t.collection === id).length;
                  const active = collection === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setCollection(id);
                        setPage(1);
                        setShowAll(false);
                      }}
                      className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3.5 text-[14px] font-medium transition-colors ${
                        active
                          ? "bg-accent text-accent-ink"
                          : "border border-line bg-subtle/70 text-ink-muted hover:border-accent/60 hover:text-ink"
                      }`}
                    >
                      <span>{label}</span>
                      <span className={`text-[13px] ${active ? "opacity-80" : "text-ink-soft"}`}>({count})</span>
                    </button>
                  );
                })}
            </div>

            <label className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-[6px] border border-line bg-subtle/60 px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-accent">
              <input
                type="checkbox"
                checked={announceMode}
                onChange={(e) => setAnnounceMode(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              <span>Bản Báo Hỷ</span>
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-3.5">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-24">Phong cách</span>
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Phong cách thiệp cưới">
              {STYLES.map(([id, label]) => {
                const count = id === "all" ? byTier.length : byTier.filter((t) => t.styles.includes(id)).length;
                const active = style === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setStyle(id);
                      setPage(1);
                      setShowAll(false);
                    }}
                    className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                      active
                        ? "border border-accent bg-accent-soft text-accent"
                        : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    <span>{label}</span>
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-24">Tông màu</span>
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Tông màu chủ đạo">
              {TONES.map(([id, label, hex]) => {
                const count = id === "all" ? byStyle.length : byStyle.filter((t) => t.tones.includes(id)).length;
                const active = tone === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTone(id);
                      setPage(1);
                      setShowAll(false);
                    }}
                    className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-ink text-canvas"
                        : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {hex && (
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 shrink-0 rounded-[3px] border border-line-strong"
                        style={{ background: hex }}
                      />
                    )}
                    <span>{label}</span>
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {hasActiveFilter && visible.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[14px] text-ink-muted">
          <p>
            Đang hiển thị <strong className="font-semibold text-ink">{visible.length}</strong> mẫu phù hợp.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCollection("all");
              setStyle("all");
              setTone("all");
              setPage(1);
            }}
            className="min-h-[36px] cursor-pointer text-[14px] font-medium text-accent underline underline-offset-4 hover:opacity-80"
          >
            Xoá bộ lọc
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:mt-10 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-3">
        {!visible.length && (
          <div role="status" className="col-span-full rounded-[6px] border border-line bg-elevated p-8 text-center">
            <p className="text-[16px] text-ink">Chưa có mẫu thiệp khớp với bộ lọc hiện tại.</p>
            <button
              type="button"
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink hover:bg-accent-hover"
              onClick={() => {
                setSearch("");
                setCollection("all");
                setStyle("all");
                setTone("all");
                setPage(1);
              }}
            >
              Xem lại tất cả mẫu
            </button>
          </div>
        )}

        {displayed.map((entry) => {
          const isPicked = picked.includes(entry.id);
          const activeVariant = selectedVariants[entry.id] || "";
          const demoHref = announceMode && entry.hasAnnounce
            ? `/demo/${entry.id}/bao-hy/`
            : activeVariant
              ? `/demo/${entry.id}/${encodeURIComponent(activeVariant)}/`
              : `/demo/${entry.id}/`;
          return (
            <article
              key={entry.id}
              className="flex flex-col items-center rounded-[6px] border border-line bg-elevated/70 p-5 sm:border-transparent sm:bg-transparent sm:p-0"
            >
              <div className="w-full max-w-[248px] transition-transform duration-300 motion-reduce:transition-none sm:max-w-[282px] sm:hover:-translate-y-1.5">
                <Phone
                  id={entry.id}
                  name={entry.name}
                  poster={entry.poster}
                  announce={announceMode && entry.hasAnnounce}
                  variant={activeVariant}
                />
              </div>

              <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-[family-name:var(--font-serif)] text-[32px] font-medium leading-[1.08] text-ink">
                      {entry.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="rounded-[6px] bg-accent-soft px-2.5 py-0.5 font-medium text-accent">
                        {COLLECTION_LABELS[entry.collection]}
                      </span>
                      {entry.verbLabel && <span className="text-ink-muted">{entry.verbLabel}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => togglePick(entry.id)}
                    className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${
                      isPicked
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                    }`}
                  >
                    {isPicked ? "Đã chọn" : "+ So sánh"}
                  </button>
                </div>

                <p className="text-[14px] leading-relaxed text-ink-muted">{entry.tagline}</p>

                {entry.variants.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5" role="group" aria-label={`Chọn bảng màu cho mẫu ${entry.name}`}>
                    {entry.variants.map((variant) => {
                      const isSelected = activeVariant === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [entry.id]: prev[entry.id] === variant.id ? "" : variant.id,
                            }))
                          }
                          className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-[13px] transition-colors ${
                            isSelected
                              ? "border-accent bg-accent-soft font-medium text-accent"
                              : "border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block h-3 w-3 shrink-0 rounded-[6px] border border-line-strong"
                            style={{
                              background: `linear-gradient(135deg, ${variant.swatch[0] || "#D9A86C"} 50%, ${variant.swatch[1] || "#8E1B2C"} 50%)`,
                            }}
                          />
                          {variant.name}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildCreateHref(entry.id, names, activeVariant)}
                    onClick={() => saveHandoff(entry.id, names, activeVariant)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    Dùng mẫu này
                  </a>
                  <a
                    href={demoHref}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    {announceMode && entry.hasAnnounce ? "Xem báo hỷ" : "Xem mẫu"}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
                  <a
                    href={`/demo/${entry.id}/?tier=lite`}
                    className="inline-flex min-h-[36px] items-center underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
                  >
                    Bản nhẹ
                  </a>
                  {entry.hasAnnounce && (
                    <a
                      href={`/demo/${entry.id}/bao-hy/`}
                      className="inline-flex min-h-[36px] items-center underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
                    >
                      Thiệp báo hỷ
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Phân trang mẫu thiệp"
          className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row"
        >
          <p className="text-[14px] text-ink-muted tabular-nums">
            {showAll
              ? `Đang hiển thị tất cả ${visible.length} mẫu`
              : `Trang ${safePage} / ${totalPages} (${visible.length} mẫu)`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {!showAll && (
              <>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Trước
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    aria-current={num === safePage ? "page" : undefined}
                    onClick={() => goToPage(num)}
                    className={`inline-flex h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[6px] px-3 text-[14px] font-medium tabular-nums transition-colors ${
                      num === safePage
                        ? "border border-accent bg-accent text-accent-ink"
                        : "border border-line bg-elevated text-ink-muted hover:border-accent hover:text-ink"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong bg-elevated px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sau
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong bg-subtle px-4 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              {showAll ? "Thu gọn theo trang" : `Xem tất cả (${visible.length})`}
            </button>
          </div>
        </nav>
      )}

      {picked.length > 0 && (
        <div
          role="region"
          aria-label="Thanh so sánh mẫu"
          className="fixed bottom-4 left-1/2 z-40 flex w-[min(94vw,560px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-[6px] border border-accent/40 bg-elevated px-4 py-3 text-[14px] text-ink shadow-2xl"
        >
          <span className="text-ink-muted">
            So sánh:{" "}
            <strong className="font-semibold text-ink">
              {picked.map((id) => themes.find((t) => t.id === id)?.name || id).join(" & ")}
            </strong>{" "}
            ({picked.length}/2)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!comparePair}
              onClick={() => setComparing(true)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] bg-accent px-4 text-[13px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              So sánh ngay
            </button>
            <button
              type="button"
              onClick={() => {
                setPicked([]);
                setComparing(false);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong px-4 text-[13px] font-medium text-ink-muted hover:border-accent hover:text-ink"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {comparing && comparePair && (
        <CompareDialog
          pair={comparePair}
          announce={announceMode}
          names={names}
          onClose={() => setComparing(false)}
        />
      )}
    </>
  );
}

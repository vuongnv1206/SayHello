"use client";

import { matchesTheme } from "@/lib/theme-search";
import { useEffect, useMemo, useRef, useState } from "react";
import { Phone, useNames, type TryNamesState } from "@/components/showcase";
import type { ThemeCategory } from "@/lib/theme-types";

export type GalleryTag = "sang" | "truyen-thong" | "tuong-tac";
type CategoryFilter = "all" | ThemeCategory;

const CATEGORIES: [CategoryFilter, string, string][] = [
  ["all", "Tất cả mẫu", "Toàn bộ bộ sưu tập"],
  ["doc-ban", "Độc bản & Sáng tạo", "Nghi thức mở & mạch chuyện riêng"],
  ["hien-dai", "Hiện đại & Thanh lịch", "Bố cục quen thuộc, dễ tham khảo"],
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
  tags: GalleryTag[];
  variants: { id: string; name: string; swatch: string[] }[];
};

type FilterId = "all" | GalleryTag;

const FILTERS: [FilterId, string][] = [
  ["all", "Tất cả"],
  ["sang", "Tông sáng & Thanh lịch"],
  ["truyen-thong", "Nghi lễ truyền thống"],
  ["tuong-tac", "Kéo · Mài · Xoay"],
];

const COLLECTION_LABELS: Record<GalleryItem["collection"], string> = {
  standard: "Phân khúc Standard",
  premium: "Phân khúc Premium",
  signature: "Phân khúc VIP",
};

export const HANDOFF_STORAGE_KEY = "sayhello:chon-mau";

function buildCreateHref(themeId: string, names: TryNamesState) {
  const query = new URLSearchParams({ mau: themeId });
  if (names.chu.trim()) query.set("chu", names.chu.trim());
  if (names.dau.trim()) query.set("dau", names.dau.trim());
  if (names.ngay) query.set("ngay", names.ngay);
  return `/tao-thiep/?${query}`;
}

function saveHandoff(themeId: string, names: TryNamesState) {
  try {
    window.sessionStorage.setItem(
      HANDOFF_STORAGE_KEY,
      JSON.stringify({
        mau: themeId,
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
      className="m-auto max-h-[92vh] w-[min(96vw,880px)] overflow-y-auto rounded-3xl border border-[#F4EDE1]/14 bg-[#181411] p-5 text-[#F4EDE1] shadow-[0_32px_90px_rgba(0,0,0,0.8)] backdrop:bg-black/75 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EDE1]/10 pb-4">
        <div>
          <p className="text-[13px] uppercase tracking-[0.26em] text-[#D9A86C]">So sánh trực tiếp</p>
          <h2 id="h-so-sanh" className="mt-1 font-[family-name:var(--font-serif)] text-[30px] leading-tight">
            {pair[0].name} <span className="text-[#D9A86C]">&amp;</span> {pair[1].name}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/16 px-4 text-[14px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C] hover:text-[#D9A86C]"
        >
          Đóng
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {pair.map((item) => (
          <div key={item.id} className="flex flex-col items-center rounded-2xl border border-[#F4EDE1]/10 bg-white/[0.02] p-5">
            <Phone id={item.id} name={item.name} poster={item.poster} announce={announce && item.hasAnnounce} />
            <h3 className="mt-5 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight">{item.name}</h3>
            <p className="mt-2 text-[14px] text-[#D9A86C]">{COLLECTION_LABELS[item.collection]}</p>
            {item.verbLabel && (
              <p className="mt-1 text-[13px] uppercase tracking-[0.14em] text-[#D9A86C]">{item.verbLabel}</p>
            )}
            <p className="mt-2 text-center text-[14px] font-light leading-relaxed text-[#C9BCA6]">{item.tagline}</p>
<ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label={"Bảng màu của " + item.name}>
{item.variants.map(v => <li key={v.id}><a className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs text-[#E9DFCD] hover:border-white/60 focus-visible:outline-2" href={"/demo/" + item.id + "/" + encodeURIComponent(v.id) + "/"}><span aria-hidden="true" className="h-3 w-3 rounded-full border border-white/25" style={{background:v.swatch[0] || '#f7f2e9'}}/>{v.name}</a></li>)}
</ul>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <a
                href={buildCreateHref(item.id, names)}
                onClick={() => saveHandoff(item.id, names)}
                className="inline-flex min-h-[42px] items-center rounded-full bg-gradient-to-b from-[#E2B57B] to-[#D19E5E] px-5 text-[14px] font-semibold text-[#1A140F] transition-all hover:from-[#EAC18B] hover:to-[#D9A86C]"
              >
                Dùng mẫu này
              </a>
              <a
                href={announce && item.hasAnnounce ? `/demo/${item.id}/bao-hy/` : `/demo/${item.id}/`}
                className="inline-flex min-h-[42px] items-center rounded-full border border-[#F4EDE1]/18 px-4 text-[14px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C] hover:text-[#D9A86C]"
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
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [collection, setCollection] = useState<"all" | "premium" | "standard" | "signature">("all");
  const [filter, setFilter] = useState<FilterId>("all");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [announceMode, setAnnounceMode] = useState(false);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const byCategory = useMemo(
    () => themes.filter(t => (collection === "all" || t.collection === collection) && (category === "all" || t.category === category)),
    [themes, category, collection]
  );

  const visible = useMemo(
    () => byCategory.filter(t => (filter === "all" || t.tags.includes(filter)) && matchesTheme(t, search)),
    [byCategory, filter, search]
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

  return (
    <>
      <input type="search" value={search} aria-label="Tìm mẫu thiệp" placeholder="Tìm mẫu, màu, kiểu ảnh hoặc nơi tổ chức"
        className="mt-8 w-full rounded-xl border border-white/30 bg-transparent px-4 py-3 text-[#F4EDE1] placeholder:text-[#C9BCA6]"
        onChange={event => {setSearch(event.target.value);setPage(1);setShowAll(false);}} />
      <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Bộ sản phẩm và mức giá">
        {([['all','Tất cả'],['signature','VIP'],['premium','Premium'],['standard','Standard']] as const).filter(([id]) => id === 'all' || themes.some(t => t.collection === id)).map(([id,label]) => (
          <button key={id} type="button" aria-pressed={collection === id} onClick={() => {setCollection(id);setPage(1);setShowAll(false);}} className={`min-h-[44px] rounded-full border px-5 py-2 ${collection === id ? 'border-[#D9A86C] bg-[#D9A86C]/15 text-[#F4EDE1]' : 'border-white/20 text-[#C9BCA6]'}`}>
            {label} ({id === 'all' ? themes.length : themes.filter(t => t.collection === id).length})
          </button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3" role="group" aria-label="Danh mục mẫu thiệp">
        {CATEGORIES.map(([id, title, desc]) => {
          const count = id === "all" ? themes.length : themes.filter((t) => t.category === id).length;
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => { setCategory(id); setFilter("all"); setPage(1); setShowAll(false); }}
              className={`flex cursor-pointer flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all ${
                active
                  ? "border-[#D9A86C] bg-[#D9A86C]/14 text-[#F4EDE1] shadow-[0_8px_24px_rgba(217,168,108,0.12)]"
                  : "border-[#F4EDE1]/10 bg-white/[0.02] text-[#C9BCA6] hover:border-[#D9A86C]/45 hover:text-[#F4EDE1]"
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2 text-[14px] font-semibold">
                <span>{title}</span>
                <span className={`text-[13px] ${active ? "text-[#D9A86C]" : "text-[#8F8372]"}`}>({count})</span>
              </span>
              <span className="mt-0.5 text-[13px] text-[#A89B86]">{desc}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#F4EDE1]/10 bg-white/[0.02] p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Lọc mẫu thiệp">
          {FILTERS.map(([id, label]) => {
            const count = id === "all" ? byCategory.length : byCategory.filter((t) => t.tags.includes(id)).length;
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => { setFilter(id); setPage(1); setShowAll(false); }}
                className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-all ${
                  active
                    ? "bg-[#D9A86C] text-[#1A140F] shadow-sm"
                    : "border border-[#F4EDE1]/12 bg-white/[0.02] text-[#C9BCA6] hover:border-[#D9A86C]/50 hover:text-[#F4EDE1]"
                }`}
              >
                <span>{label}</span>
                <span className={`text-[13px] ${active ? "text-[#1A140F]/75" : "text-[#8F8372]"}`}>({count})</span>
              </button>
            );
          })}
        </div>

        <label className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2.5 self-start rounded-full border border-[#F4EDE1]/14 bg-[#120F0D]/80 px-4 text-[13px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C]/50 sm:self-auto">
          <input
            type="checkbox"
            checked={announceMode}
            onChange={(e) => setAnnounceMode(e.target.checked)}
            className="h-4 w-4 accent-[#D9A86C]"
          />
          <span>Xem bản Thiệp Báo Hỷ</span>
        </label>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:mt-12 sm:grid-cols-2 sm:gap-y-16 lg:grid-cols-3">
        {!visible.length && <p role="status" className="col-span-full py-5 text-[#F4EDE1]">
          Chưa có mẫu phù hợp. <button type="button" className="underline" onClick={() => {
            setSearch(""); setCollection("all"); setCategory("all"); setFilter("all"); setPage(1);
          }}>Xem lại tất cả mẫu</button>
        </p>}
        {displayed.map((entry, index) => {
          const isPicked = picked.includes(entry.id);
          const demoHref = announceMode && entry.hasAnnounce ? `/demo/${entry.id}/bao-hy/` : `/demo/${entry.id}/`;
          return (
            <article
              key={entry.id}
              className="flex flex-col items-center rounded-3xl border border-[#F4EDE1]/10 bg-white/[0.025] p-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
            >
              <div
                className={`w-full max-w-[244px] transition-transform duration-500 hover:-translate-y-2 hover:rotate-0 sm:max-w-[290px] ${
                  index % 2 ? "sm:rotate-[1.2deg]" : "sm:-rotate-[1.2deg]"
                }`}
              >
                <Phone
                  id={entry.id}
                  name={entry.name}
                  poster={entry.poster}
                  announce={announceMode && entry.hasAnnounce}
                />
              </div>
              <div className="mt-6 flex w-full max-w-[320px] flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-[family-name:var(--font-serif)] text-[15px] tracking-[0.28em] text-[#D9A86C]">
                    MẪU {String(themes.findIndex((t) => t.id === entry.id) + 1).padStart(2, "0")}
                  </p>
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => togglePick(entry.id)}
                    className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                      isPicked
                        ? "border-[#D9A86C] bg-[#D9A86C]/18 text-[#D9A86C]"
                        : "border-[#F4EDE1]/14 bg-white/[0.02] text-[#A89B86] hover:border-[#D9A86C]/50 hover:text-[#F4EDE1]"
                    }`}
                  >
                    {isPicked ? "✓ Đã chọn so sánh" : "+ So sánh"}
                  </button>
                </div>
                <h3 className="font-[family-name:var(--font-serif)] text-[38px] font-medium leading-[1.05]">{entry.name}</h3>
                <p className="text-[14px] font-medium text-[#D9A86C]">{COLLECTION_LABELS[entry.collection]}</p>
                {entry.verbLabel && (
                  <p className="text-[13px] uppercase tracking-[0.14em] text-[#E9DFCD]">{entry.verbLabel}</p>
                )}
                <p className="text-[15px] font-light leading-relaxed text-[#C9BCA6]">{entry.tagline}</p>
                {entry.variants.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label={`Chủ đề của mẫu ${entry.name}`}>
                    {entry.variants.map((variant) => (
                      <li key={variant.id}>
                        <a
                          href={`/demo/${entry.id}/${encodeURIComponent(variant.id)}/`}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F4EDE1]/14 bg-white/[0.03] px-3 text-[13px] text-[#D8CCB6] transition-all duration-200 hover:border-[#D9A86C]/60 hover:bg-[#D9A86C]/10 hover:text-[#F4EDE1]"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                            style={{ background: `linear-gradient(135deg, ${variant.swatch[0] || "#D9A86C"} 50%, ${variant.swatch[1] || "#8E1B2C"} 50%)` }}
                          />
                          {variant.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={buildCreateHref(entry.id, names)}
                    onClick={() => saveHandoff(entry.id, names)}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-gradient-to-b from-[#E2B57B] to-[#D19E5E] px-5 text-[14px] font-semibold text-[#1A140F] shadow-[0_8px_20px_rgba(217,168,108,0.18)] transition-all hover:-translate-y-0.5 hover:from-[#EAC18B] hover:to-[#D9A86C]"
                  >
                    Dùng mẫu này
                  </a>
                  <a
                    href={demoHref}
                    className="inline-flex min-h-[42px] items-center gap-1.5 border-b border-[#D9A86C] text-[14px] font-medium tracking-wide text-[#F4EDE1] transition-colors hover:text-[#D9A86C]"
                  >
                    {announceMode && entry.hasAnnounce ? "Xem báo hỷ" : "Xem thiệp mẫu"}
                    <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href={`/demo/${entry.id}/?tier=lite`}
                    className="inline-flex min-h-[40px] items-center text-[13px] text-[#A89B86] underline decoration-[#A89B86]/40 underline-offset-4 transition-colors hover:text-[#F4EDE1]"
                  >
                    Bản nhẹ
                  </a>
                  {entry.hasAnnounce && (
                    <a
                      href={`/demo/${entry.id}/bao-hy/`}
                      className="inline-flex min-h-[40px] items-center text-[13px] text-[#A89B86] underline decoration-[#A89B86]/40 underline-offset-4 transition-colors hover:text-[#F4EDE1]"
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
        <nav aria-label="Phân trang mẫu thiệp" className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:mt-14">
          {!showAll && (
            <>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/16 px-4 text-[14px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C] hover:text-[#D9A86C] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ‹ Trước
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-current={num === safePage ? "page" : undefined}
                  onClick={() => goToPage(num)}
                  className={`inline-flex h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full px-3 text-[14px] font-medium transition-all ${
                    num === safePage
                      ? "bg-[#D9A86C] text-[#1A140F] shadow-sm"
                      : "border border-[#F4EDE1]/14 bg-white/[0.02] text-[#C9BCA6] hover:border-[#D9A86C]/60 hover:text-[#F4EDE1]"
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/16 px-4 text-[14px] text-[#E9DFCD] transition-colors hover:border-[#D9A86C] hover:text-[#D9A86C] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau ›
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/14 bg-white/[0.02] px-4 text-[13px] text-[#A89B86] transition-colors hover:border-[#D9A86C]/50 hover:text-[#F4EDE1]"
          >
            {showAll ? "Thu gọn theo trang" : `Xem tất cả (${visible.length})`}
          </button>
        </nav>
      )}

      {picked.length > 0 && (
        <div
          role="region"
          aria-label="Thanh so sánh mẫu"
          className="fixed bottom-4 left-1/2 z-40 flex w-[min(94vw,540px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9A86C]/40 bg-[#1B1613]/95 px-4 py-3 text-[14px] text-[#F4EDE1] shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-md"
        >
          <span className="text-[#E9DFCD]">
            So sánh:{" "}
            <strong className="font-medium text-[#D9A86C]">
              {picked.map((id) => themes.find((t) => t.id === id)?.name || id).join(" & ")}
            </strong>{" "}
            ({picked.length}/2)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!comparePair}
              onClick={() => setComparing(true)}
              className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full bg-[#D9A86C] px-4 text-[13px] font-semibold text-[#1A140F] transition-colors hover:bg-[#E4B87E] disabled:cursor-not-allowed disabled:opacity-45"
            >
              So sánh ngay
            </button>
            <button
              type="button"
              onClick={() => { setPicked([]); setComparing(false); }}
              className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/16 px-3.5 text-[13px] text-[#C9BCA6] hover:text-[#F4EDE1]"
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

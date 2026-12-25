"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { bindScratch } from "@sayhello/engine";
import { RangeSlider, Select } from "@/components/ui/form-controls";
import { field } from "@/components/ui/couple-styles";
import type { Catalog, Entry } from "./catalog";

export const SECTIONS: Record<string, string> = {
  bia: "Bìa",
  "loi-moi": "Lời mời",
  chuyen: "Câu chuyện",
  album: "Album",
  lich: "Lịch lễ",
  "su-kien": "Lịch lễ",
  "dia-diem": "Phụ lục",
  "loi-nhan": "Lời nhắn",
  rsvp: "Hồi âm",
  "cam-on": "Kết thiệp",
  "luu-tru": "Lưu trú",
};

export function entryKey(item: Entry) {
  const cleanTarget = item.target ? "-" + item.target.replace(/[^a-z0-9]+/gi, "") : "";
  return `${item.theme}-${item.section}${cleanTarget}`;
}

export function entryThumb(item: Entry) {
  return `/creative/${item.theme}-${item.target === ".choices" ? "seal" : item.section}.webp`;
}

type ViewportPreset = "320" | "390" | "1440";

type Props = {
  item: Entry;
  items: Entry[];
  data: Catalog;
  isPinned: boolean;
  onTogglePin: (entry: Entry) => void;
  select: (item: Entry) => void;
  close: () => void;
};

const LONG_GUEST_NAME = "Gia đình Bác Nguyễn Hoàng Phương Thảo";

function buildDemoUrl(item: Entry, lite: boolean, longGuest: boolean) {
  const params = new URLSearchParams();
  if (item.section !== "bia") params.set("open", "1");
  if (lite) params.set("tier", "lite");
  if (longGuest) params.set("k", LONG_GUEST_NAME);
  const qs = params.toString();
  return `/demo/${item.theme}/${qs ? `?${qs}` : ""}`;
}

function prepareFrame(
  iframe: HTMLIFrameElement | null,
  targetItem: Entry,
  opts: {
    alone: boolean;
    speed: number;
    threshold: number;
    text: string;
    photo: string;
  },
  onError?: (msg: string) => void
) {
  const doc = iframe?.contentDocument;
  const scene = doc?.getElementById(targetItem.section);
  if (!doc || !scene) {
    onError?.("Demo chưa có cảnh này. Hãy kiểm tra lại dữ liệu mẫu.");
    return;
  }
  onError?.("");
  // Giữ tương tác cục bộ trong phòng thử, không điều hướng hay gửi biểu mẫu ra ngoài.
  doc.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );
  doc.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element)?.closest?.("a")) event.preventDefault();
    },
    true
  );

  function setPlaybackRate(event: Event) {
    (event.target as HTMLElement)
      .getAnimations()
      .forEach((animation) => {
        animation.playbackRate = opts.speed;
      });
  }
  doc.getAnimations().forEach((animation) => {
    animation.playbackRate = opts.speed;
  });
  doc.addEventListener("animationstart", setPlaybackRate, true);
  doc.addEventListener("transitionrun", setPlaybackRate, true);

  if (opts.alone && targetItem.section !== "bia") {
    doc.querySelectorAll<HTMLElement>("[data-scene],body > [data-sh]").forEach((node) => {
      if (node !== scene) node.style.setProperty("display", "none", "important");
    });
    if (targetItem.threshold && targetItem.theme === "vows") {
      for (const child of scene.children) {
        if (!child.matches(targetItem.target)) (child as HTMLElement).style.display = "none";
      }
    }
  }

  const target = (targetItem.target && scene.querySelector<HTMLElement>(targetItem.target)) || scene;
  if (targetItem.threshold) {
    const canvas = target.querySelector("canvas");
    const context = canvas?.getContext("2d");
    const openBtn = scene.querySelector<HTMLButtonElement>(".unseal, .ex-unseal");
    if (opts.text) {
      const p = target.querySelector("p");
      if (p) p.textContent = opts.text;
    }
    if (canvas && context && openBtn && !canvas.hidden) {
      bindScratch(canvas, context, () => openBtn.click(), targetItem.theme === "vows"
        ? { brush: 44, coverage: opts.threshold / 100 }
        : { threshold: opts.threshold });
    } else {
      onError?.("Lớp cào đang tắt (có thể đang bật Bản nhẹ, giảm chuyển động hoặc tắt ✦).");
    }
  } else if (opts.text) {
    const heading = scene.querySelector("h1") ?? scene.querySelector("h2,h3");
    if (heading) heading.textContent = opts.text;
  }

  if (opts.photo) {
    const image = scene.querySelector("img");
    if (image) {
      image.removeAttribute("srcset");
      image.src = opts.photo;
    }
  }

  if (targetItem.section !== "bia") {
    target.scrollIntoView({ behavior: "instant", block: targetItem.target ? "center" : "start" });
  }
}

export function Studio(props: Props) {
  return (
    <RadixDialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) props.close();
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="atelier-overlay" />
        <RadixDialog.Content aria-describedby={undefined} className="atelier-dialog">
          <RadixDialog.Title className="sr-only">
            Phòng thử hiệu ứng: {props.item.title}
          </RadixDialog.Title>
          <Trial key={entryKey(props.item)} {...props} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

function Trial({ item, items, data, isPinned, onTogglePin, select, close }: Props) {
  const variants = data.entries.filter((candidate) => candidate.technique === item.technique);
  const currentKey = entryKey(item);
  const defaultCompare =
    variants.find((candidate) => entryKey(candidate) !== currentKey) ??
    data.entries.find((candidate) => entryKey(candidate) !== currentKey) ??
    item;

  const [alone, setAlone] = useState(Boolean(item.threshold));
  const [viewport, setViewport] = useState<ViewportPreset>("390");
  const [lite, setLite] = useState(false);
  const [longGuest, setLongGuest] = useState(false);
  const [split, setSplit] = useState(false);
  const [compareKey, setCompareKey] = useState(() => entryKey(defaultCompare));
  const [speed, setSpeed] = useState(1);
  const [threshold, setThreshold] = useState(item.threshold);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [copiedPath, setCopiedPath] = useState(false);

  const primaryFrame = useRef<HTMLIFrameElement>(null);
  const compareFrame = useRef<HTMLIFrameElement>(null);

  const source = data.sources[item.theme];
  const compareItem = data.entries.find((e) => entryKey(e) === compareKey) ?? defaultCompare;
  const compareSource = data.sources[compareItem.theme];
  const independent = item.section !== "bia";
  const isAlbum = item.section === "album";
  const currentIndex = items.findIndex((candidate) => entryKey(candidate) === currentKey);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < items.length - 1;

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName;
      const role = active?.getAttribute("role");
      if (tag === "INPUT" || tag === "TEXTAREA" || active?.isContentEditable) return;
      if (active?.getAttribute("aria-expanded") === "true") return;
      if (role === "slider" || role === "option" || role === "listbox" || role === "combobox") return;
      if (document.querySelector("[data-radix-popper-content-wrapper]")) return;
      if (e.key === "ArrowLeft" && hasPrev) {
        e.preventDefault();
        select(items[currentIndex - 1]);
      } else if (e.key === "ArrowRight" && hasNext) {
        e.preventDefault();
        select(items[currentIndex + 1]);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentIndex, hasNext, hasPrev, items, select]);

  const frameWidth =
    viewport === "320" ? "320px" : viewport === "390" ? "390px" : "100%";
  const codePath = `packages/themes/${item.theme}/basic/${item.file}`;

  function resetAll() {
    setThreshold(item.threshold);
    setSpeed(1);
    setText("");
    setPhoto("");
    setPhotoName("");
    setLite(false);
    setLongGuest(false);
    setRevision((r) => r + 1);
  }

  async function copyCodePath() {
    try {
      await navigator.clipboard.writeText(codePath);
      setCopiedPath(true);
      setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      setCopiedPath(false);
    }
  }

  return (
    <div className="atelier-workbench">
      <aside className="atelier-sidebar">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-elevated/95 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && select(items[currentIndex - 1])}
              aria-label="Mục trước"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[6px] border border-line bg-subtle/70 px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-40"
            >
              ← Trước
            </button>
            <span className="px-2 text-[13px] font-medium text-ink-muted tabular-nums">
              {currentIndex >= 0 ? `${currentIndex + 1} / ${items.length}` : "—"}
            </span>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && select(items[currentIndex + 1])}
              aria-label="Mục tiếp theo"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[6px] border border-line bg-subtle/70 px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-40"
            >
              Tiếp →
            </button>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Đóng phòng thử"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-line-strong bg-elevated text-[18px] text-ink transition-colors hover:border-accent hover:text-accent"
          >
            ×
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-muted">
              <span className="font-medium text-accent">{source.name}</span>
              <span aria-hidden="true">·</span>
              <span>{SECTIONS[item.section] ?? item.section}</span>
              <span aria-hidden="true">·</span>
              <span>{item.action}</span>
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-serif)] text-[30px] font-medium leading-[1.12] text-ink">
              {item.title}
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{item.lesson}</p>

            <button
              type="button"
              onClick={() => onTogglePin(item)}
              className={`mt-3 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] border px-3.5 text-[13.5px] font-medium transition-colors ${
                isPinned
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line-strong bg-subtle/60 text-ink hover:border-accent hover:text-accent"
              }`}
            >
              {isPinned ? "✓ Đã ghim vào bản phối" : "+ Ghim vào khay phối mẫu"}
            </button>
          </div>

          {variants.length > 1 && !split && (
            <div>
              <span className="mb-1.5 block text-[13px] font-medium text-ink-muted">
                Biến thể cùng kỹ thuật ({variants.length})
              </span>
              <Select
                size="sm"
                ariaLabel="Chọn biến thể cùng kỹ thuật"
                value={currentKey}
                onChange={(nextKey) => {
                  const found = variants.find((v) => entryKey(v) === nextKey);
                  if (found) select(found);
                }}
                options={variants.map((v) => ({
                  value: entryKey(v),
                  label: `${data.sources[v.theme].name} — ${v.title}`,
                  hint: v.action,
                }))}
              />
            </div>
          )}

          {item.threshold > 0 && (
            <div className="rounded-[8px] border border-line bg-subtle/50 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2 text-[13.5px]">
                <label htmlFor="studio-threshold" className="font-medium text-ink">
                  Ngưỡng mở lớp cào
                </label>
                <span className="rounded-[4px] bg-accent-soft px-2 py-0.5 font-mono text-[13px] font-semibold text-accent tabular-nums">
                  {threshold}{item.theme === "vows" ? "%" : " ô"}
                </span>
              </div>
              <RangeSlider
                id="studio-threshold"
                min={1}
                max={item.theme === "vows" ? 95 : 48}
                value={threshold}
                onChange={setThreshold}
                ariaLabel={item.theme === "vows" ? "Phần trăm diện tích cần chà" : "Ngưỡng số ô cào để mở"}
              />
              <div className="mt-1 flex justify-between text-[13px] text-ink-soft">
                <span>{item.theme === "vows" ? "1%" : "1 ô"} (mở rất nhanh)</span>
                <span>{item.theme === "vows" ? "95%" : "48 ô"} (cào kỹ)</span>
              </div>
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-ink-muted">
              Tốc độ chuyển động CSS
            </span>
            <div
              className="grid grid-cols-3 gap-1 rounded-[7px] border border-line bg-subtle p-1"
              role="group"
              aria-label="Tốc độ chuyển động CSS"
            >
              {([
                [1, "1× Chuẩn"],
                [0.5, "0,5× Chậm"],
                [0.25, "0,25× Soi"],
              ] as const).map(([rate, label]) => (
                <button
                  key={rate}
                  type="button"
                  aria-pressed={speed === rate}
                  onClick={() => setSpeed(rate)}
                  className={`min-h-[36px] cursor-pointer rounded-[5px] text-[13px] font-medium transition-colors ${
                    speed === rate
                      ? "bg-accent text-accent-ink shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {isAlbum && (
            <div className="rounded-[8px] border border-line bg-subtle/50 p-3.5">
              <span className="mb-2 block text-[13px] font-medium text-ink-muted">
                Thử ảnh thật ở vị trí đầu album
              </span>
              <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-dashed border-line-strong bg-elevated px-3 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent">
                <input
                  key={photo}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setPhoto(URL.createObjectURL(file));
                      setPhotoName(file.name);
                    }
                  }}
                />
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-accent">
                  <rect x="2.5" y="3.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="7.5" cy="8" r="1.4" fill="currentColor" />
                  <path d="M17 13.5L13 9.5L6.5 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{photo ? "Đổi ảnh thử khác" : "Chọn ảnh JPEG / PNG / WebP"}</span>
              </label>
              {photo && (
                <div className="mt-2.5 flex items-center gap-2.5 rounded-[6px] border border-line bg-elevated p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt="Ảnh thử đã chọn" className="h-10 w-10 shrink-0 rounded-[4px] object-cover" />
                  <span className="min-w-0 flex-1 truncate text-[13px] text-ink-muted">{photoName || "Ảnh đã chọn"}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto("");
                      setPhotoName("");
                    }}
                    className="min-h-[32px] cursor-pointer rounded-[5px] border border-line px-2.5 text-[13px] text-ink-muted hover:border-accent hover:text-ink"
                  >
                    Gỡ
                  </button>
                </div>
              )}
            </div>
          )}

          {(item.threshold > 0 || item.group === "Kiểu chữ") && (
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="studio-text" className="text-[13px] font-medium text-ink-muted">
                  {item.threshold ? "Lời nhắn thử" : "Tiêu đề thử"}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setText(
                      item.threshold
                        ? "Hẹn gặp gia đình bạn lúc 17:30 tại sân vườn, có bàn riêng sát giàn hoa giấy nhé!"
                        : "Nguyễn Hoàng Nhật Minh & Huỳnh Thị Ngọc Thanh Trúc"
                    )
                  }
                  className="cursor-pointer text-[13px] font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Thử câu dài
                </button>
              </div>
              <input
                id="studio-text"
                value={text}
                maxLength={140}
                onChange={(e) => setText(e.target.value)}
                placeholder="Dùng nội dung mẫu"
                className={`${field} !min-h-[42px] !text-[14px]`}
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRevision((r) => r + 1)}
              className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] bg-accent px-3.5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              ↻ {split ? "Phát lại cả hai" : "Phát lại"}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-[6px] border border-line-strong bg-elevated px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Đặt lại
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-3 py-2 text-[13.5px] text-danger">
              {error}
            </p>
          )}

          <details open className="group rounded-[8px] border border-line bg-subtle/40 p-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[14px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span>Cách làm và gợi ý phối</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180"
              >
                <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <div className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed text-ink-muted">
              <p className="text-ink">{data.applications[item.technique]}</p>
              <p>
                <strong className="font-medium text-ink">Phong cách:</strong> {source.style}
              </p>
              <p>{source.direction}</p>
              <div className="flex items-center justify-between gap-2 rounded-[6px] border border-line bg-elevated px-2.5 py-2">
                <code className="min-w-0 flex-1 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">
                  {codePath}
                </code>
                <button
                  type="button"
                  onClick={() => void copyCodePath()}
                  className="shrink-0 cursor-pointer rounded-[5px] border border-line px-2 py-1 text-[13px] font-medium text-accent hover:border-accent"
                >
                  {copiedPath ? "Đã chép" : "Chép"}
                </button>
              </div>
              {item.threshold > 0 && (
                <code className="block rounded-[6px] border border-line bg-elevated px-2.5 py-1.5 font-mono text-[13px] text-ink-muted">
                  packages/engine/src/touch.js · bindScratch
                </code>
              )}
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Xem mẫu gốc ↗
                </a>
                <a
                  href={buildDemoUrl(item, lite, longGuest)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-ink underline underline-offset-4 hover:text-accent"
                >
                  Mở demo tab riêng ↗
                </a>
              </div>
            </div>
          </details>
        </div>
      </aside>

      <div className="atelier-stage-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/95 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-0.5 rounded-[7px] border border-line bg-subtle p-0.5"
              role="group"
              aria-label="Kích thước màn hình kiểm chứng"
            >
              {(["320", "390", "1440"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={viewport === preset}
                  onClick={() => setViewport(preset)}
                  className={`min-h-[34px] cursor-pointer rounded-[5px] px-2.5 font-mono text-[13px] font-medium tabular-nums transition-colors ${
                    viewport === preset
                      ? "bg-accent text-accent-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {preset === "1440" ? "1440 Rộng" : `${preset}px`}
                </button>
              ))}
            </div>

            <div
              className="inline-flex items-center gap-0.5 rounded-[7px] border border-line bg-subtle p-0.5"
              role="group"
              aria-label="Chế độ chuyển động"
            >
              <button
                type="button"
                aria-pressed={!lite}
                onClick={() => setLite(false)}
                className={`min-h-[34px] cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium transition-colors ${
                  !lite ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                Chuẩn
              </button>
              <button
                type="button"
                aria-pressed={lite}
                onClick={() => setLite(true)}
                className={`min-h-[34px] cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium transition-colors ${
                  lite ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                Bản nhẹ (lite)
              </button>
            </div>

            {independent && (
              <div
                className="inline-flex items-center gap-0.5 rounded-[7px] border border-line bg-subtle p-0.5"
                role="group"
                aria-label="Phạm vi hiển thị cảnh"
              >
                <button
                  type="button"
                  aria-pressed={alone}
                  onClick={() => setAlone(true)}
                  className={`min-h-[34px] cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium transition-colors ${
                    alone ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Thử riêng
                </button>
                <button
                  type="button"
                  aria-pressed={!alone}
                  onClick={() => setAlone(false)}
                  className={`min-h-[34px] cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium transition-colors ${
                    !alone ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Trong thiệp
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={longGuest}
              onClick={() => setLongGuest((v) => !v)}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${
                longGuest
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-subtle/70 text-ink-muted hover:border-accent hover:text-ink"
              }`}
            >
              Tên khách dài
            </button>

            <button
              type="button"
              aria-pressed={split}
              onClick={() => {
                setSplit((prev) => {
                  const next = !prev;
                  if (next && viewport === "1440") setViewport("390");
                  return next;
                });
              }}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${
                split
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line-strong bg-elevated text-ink hover:border-accent hover:text-accent"
              }`}
            >
              So sánh đôi
            </button>
          </div>
        </div>

        <div className="atelier-stage-canvas">
          <div className="atelier-pane">
            <div className="atelier-device" style={{ width: frameWidth }}>
              <div className="flex items-center justify-between gap-2 border-b border-line bg-subtle/60 px-3 py-2 text-[13px]">
                <span className="min-w-0 truncate font-medium text-ink">
                  {source.name} · {item.title}
                </span>
                <span className="shrink-0 font-mono text-[13px] text-ink-muted tabular-nums">
                  {viewport === "1440" ? "Rộng" : `${viewport}px`}
                  {lite ? " · lite" : ""}
                </span>
              </div>
              <iframe
                ref={primaryFrame}
                title={item.title}
                key={[revision, alone, viewport, lite, longGuest, threshold, speed, text, photo].join("-")}
                onLoad={() =>
                  prepareFrame(
                    primaryFrame.current,
                    item,
                    { alone, speed, threshold, text, photo },
                    setError
                  )
                }
                src={buildDemoUrl(item, lite, longGuest)}
              />
            </div>
          </div>

          {split && (
            <div className="atelier-pane">
              <div className="atelier-device" style={{ width: frameWidth }}>
                <div className="flex items-center justify-between gap-2 border-b border-line bg-subtle/60 px-2.5 py-1.5">
                  <div className="min-w-0 flex-1">
                    <Select
                      size="xs"
                      ariaLabel="Chọn mục so sánh bên phải"
                      value={entryKey(compareItem)}
                      onChange={setCompareKey}
                      options={[
                        ...variants
                          .filter((v) => entryKey(v) !== currentKey)
                          .map((v) => ({
                            value: entryKey(v),
                            label: `${data.sources[v.theme].name} · ${v.title}`,
                            hint: "Cùng kỹ thuật",
                          })),
                        ...data.entries
                          .filter((e) => e.technique !== item.technique)
                          .map((e) => ({
                            value: entryKey(e),
                            label: `${data.sources[e.theme].name} · ${e.title}`,
                            hint: e.technique,
                          })),
                      ]}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-[13px] text-ink-muted tabular-nums">
                    {compareSource.name}
                  </span>
                </div>
                <iframe
                  ref={compareFrame}
                  title={`So sánh: ${compareItem.title}`}
                  key={[
                    "cmp",
                    entryKey(compareItem),
                    revision,
                    alone,
                    viewport,
                    lite,
                    longGuest,
                    speed,
                  ].join("-")}
                  onLoad={() =>
                    prepareFrame(compareFrame.current, compareItem, {
                      alone,
                      speed,
                      threshold: compareItem.threshold,
                      text: "",
                      photo: "",
                    })
                  }
                  src={buildDemoUrl(compareItem, lite, longGuest)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

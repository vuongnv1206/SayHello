"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { usePhotoTrial, type PhotoTrial } from "./gallery-photos";
import { FavoriteHeart } from "../design-favorites";
import { previewUrl, type TryNamesState } from "./names-context";
import { buildCreateHref, saveHandoff, type GalleryItem } from "./gallery-types";

export type Comparison = { key: string; item: GalleryItem; variant: string };
export function comparisonName({ item, variant }: Comparison) {
  const name = item.variants.find(v => v.id === variant)?.name;
  return item.name + (name ? " · " + name : item.variants.length ? " · Mặc định" : "");
}

const mobileQuery = "(width < 48rem)";
function listenWidth(notify: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const parts = [
  ["cover", "Bìa"], ["when", "Lịch lễ"], ["where", "Địa điểm"],
  ["story", "Câu chuyện"], ["album", "Album"], ["rsvp", "Hồi âm"],
] as const;
type Part = typeof parts[number][0];
export type ComparisonView = { part: Part; side: number };
export function readComparisonView(input: unknown): ComparisonView | undefined {
  if (!input || typeof input !== "object" || !("part" in input) || !("side" in input)) return;
  const part = parts.find(([key]) => key === input.part)?.[0];
  if (part && (input.side === 0 || input.side === 1)) return { part, side: input.side };
}
type Runtime = {
  open: () => void;
  opened: boolean;
  theme: { scenes: { id: string; provides: string[] }[] };
};

function runtime(frame: HTMLIFrameElement) {
  return (frame.contentWindow as (Window & { __sayhello?: Runtime }) | null)?.__sayhello;
}

function locate(frame: HTMLIFrameElement, part: Part) {
  const doc = frame.contentDocument;
  const scenes = runtime(frame)?.theme.scenes || [];
  const candidates = scenes.filter(s => s.provides.includes(part) && doc?.getElementById(s.id));
  const match = (part === "where" && candidates.find(s => s.provides.includes("map"))) || candidates[0];
  return match && doc?.getElementById(match.id);
}

const pill = "min-h-11 shrink-0 cursor-pointer rounded-full px-3 text-[14px] text-ink-muted hover:bg-subtle aria-pressed:bg-accent-soft aria-pressed:text-accent";

// Touch events inside an invitation do not bubble to the comparison dialog.
function listenSwipe(root: HTMLElement, switchSide: (side: number) => void, card = false) {
  let start: Touch | undefined;
  const begin = (event: TouchEvent) => {
    start = undefined;
    if (event.touches.length !== 1 || event.defaultPrevented) return;
    const point = event.touches[0];
    if (card) {
      const target = event.target as Element;
      if (target.closest("button,a,input,textarea,select,canvas,video,dialog,[role=slider],[data-album],[contenteditable]")) return;
      for (let node = target.parentElement; node && node !== root; node = node.parentElement) {
        if (node.scrollWidth > node.clientWidth + 2 &&
          /auto|scroll/.test(root.ownerDocument.defaultView?.getComputedStyle(node).overflowX ?? "")) return;
      }
    }
    start = point;
  };
  const cancel = () => { start = undefined; };
  const end = (event: TouchEvent) => {
    const from = start;
    cancel();
    const to = event.changedTouches[0];
    if (!from || !to || event.defaultPrevented || event.touches.length || from.identifier !== to.identifier) return;
    const dx = to.clientX - from.clientX;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(to.clientY - from.clientY) * 2) {
      switchSide(dx < 0 ? 1 : 0);
    }
  };
  root.addEventListener("touchstart", begin, { passive: true });
  root.addEventListener("touchend", end, { passive: true });
  root.addEventListener("touchcancel", cancel);
  return () => {
    root.removeEventListener("touchstart", begin);
    root.removeEventListener("touchend", end);
    root.removeEventListener("touchcancel", cancel);
  };
}

function ComparisonPanel({ switchSide, photos, announce, design, url, part, active, jump, names, guest }: {
  switchSide?: (side: number) => void;
  photos: PhotoTrial | null; announce: boolean; design: Comparison; url: string; part: Part; active: boolean; jump: number; names: TryNamesState; guest: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [missing, setMissing] = useState(false);
  const { item, variant } = design;
  const label = comparisonName(design);
  const createHref = buildCreateHref(item.id, names, variant, guest) + (variant ? "" : "&mau-sac=");
  function updateDestination(link: HTMLAnchorElement) {
    const frame = ref.current;
    const doc = frame?.contentDocument;
    const url = new URL(createHref, window.location.href);
    if (!missing && doc?.documentElement.classList.contains("sh-open")) {
      url.searchParams.set("mo", String(Math.max(0, Math.round(frame?.contentWindow?.scrollY ?? 0))));
      // The two panels may be scrolled independently, even within the same scene.
      for (const scene of doc.querySelectorAll<HTMLElement>(".sh-scene[data-scene]")) {
        const rect = scene.getBoundingClientRect();
        if (rect.top <= 1 && rect.bottom > 1 && scene.dataset.scene) {
          url.searchParams.set("moc", scene.dataset.scene + ":" + Math.round(rect.top));
          break;
        }
      }
    }
    link.href = url.href;
  }
  useEffect(() => {
    const root = ref.current?.contentDocument?.documentElement;
    if (loaded && root && active && switchSide) return listenSwipe(root, switchSide, true);
  }, [loaded, active, switchSide]);
  const { html, error, retry } = usePhotoTrial(photos, item.id, variant, names, announce);
  useEffect(() => {
    const frame = ref.current;
    if (!frame || !loaded || part === "cover") return;
    let attempts = 0;
    let timer = 0;
    function move(el: HTMLIFrameElement) {
      const ctx = runtime(el);
      if (!ctx && attempts++ < 80) {
        timer = window.setTimeout(() => move(el), 80);
        return;
      }
      const target = locate(el, part);
      setMissing(!target);
      if (!ctx || !target) return;
      if (!ctx.opened) ctx.open();
      const gate = el.contentDocument?.querySelector<HTMLElement>(".sh-gate");
      if (gate) gate.hidden = true;
      el.contentWindow?.scrollTo({ top: target.getBoundingClientRect().top + (el.contentWindow.scrollY || 0), behavior: "instant" });
    }
    timer = window.setTimeout(() => move(frame), 0);
    return () => window.clearTimeout(timer);
  }, [loaded, part, jump]);

  return (
    <section aria-label={label} style={{ visibility: active ? "visible" : "hidden" }} className="col-start-1 row-start-1 flex min-w-0 flex-col items-center md:col-auto md:row-auto">
      <div className="hidden w-full items-center justify-between gap-2 md:flex">
        <h3 className="truncate font-medium">{label}</h3>
        <FavoriteHeart theme={item.id} variant={variant} name={label} />
      </div>
      <div className="relative w-full max-w-[390px] overflow-hidden rounded-xl border border-line bg-subtle">
        {photos?.length && !html ? <div className="flex h-[59dvh] flex-col items-center justify-center gap-3 p-4 text-center">
          <p role="status">{error || "Đang thử ảnh của bạn…"}</p>
          {error && <button type="button" className="min-h-11 cursor-pointer rounded-full bg-accent px-5 text-accent-ink" onClick={retry}>Thử lại</button>}
        </div> : <iframe ref={ref} title={label} srcDoc={html || undefined} src={html ? undefined : url} allow="autoplay 'none'"
          className="block h-[min(59dvh,740px)] w-full border-0 md:h-[min(62dvh,740px)]"
          onLoad={e => {
            const doc = e.currentTarget.contentDocument;
            if (html && guest) {
              doc?.querySelectorAll("[data-guest]").forEach(node => { node.textContent = guest; });
              doc?.querySelectorAll<HTMLInputElement>("[data-guest-value]").forEach(input => { input.value = guest; });
            }
            doc?.querySelectorAll("audio,video").forEach(media => { (media as HTMLMediaElement).muted = true; });
            doc?.querySelector("[data-sh=music]")?.remove();
            setLoaded(n => n + 1);
          }} />}
        {missing && part !== "cover" && <p role="status" className="absolute inset-0 grid place-items-center bg-subtle p-6 text-center text-base">
          Mẫu này không có phần {parts.find(p => p[0] === part)?.[1]} riêng.
        </p>}
      </div>
      <div className="mt-2 flex w-full flex-wrap items-center justify-center gap-2">
        <a href={createHref}
          onPointerDown={event => updateDestination(event.currentTarget)}
          onClick={event => {
            updateDestination(event.currentTarget);
            saveHandoff(item.id, names, variant, guest);
          }}
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-[14px] font-semibold text-accent-ink">Dùng mẫu này</a>
        <a href={url} className="inline-flex min-h-11 items-center text-[14px] underline underline-offset-4">{html ? "Xem mẫu gốc" : "Xem đầy đủ"}</a>
        <span className="md:hidden"><FavoriteHeart theme={item.id} variant={variant} name={label} /></span>
      </div>
    </section>
  );
}

export function CompareDialog({ photos, pair, announce, names, activeGuest, onClose, initial, onView }: {
  initial?: ComparisonView;
  onView?: (view: ComparisonView) => void;
  photos: PhotoTrial | null; pair: [Comparison] | [Comparison, Comparison]; announce: boolean; names: TryNamesState; activeGuest: string; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [part, setPart] = useState<Part>(initial?.part ?? "cover");
  const mobile = useSyncExternalStore(listenWidth, () => window.matchMedia(mobileQuery).matches, () => false);
  const [side, setSide] = useState(initial?.side ?? 0);
  useEffect(() => { onView?.({ part, side }); }, [onView, part, side]);
  const tabs = useRef<HTMLDivElement>(null);
  const swipe = mobile && pair.length === 2 ? setSide : undefined;
  useEffect(() => {
    if (tabs.current && swipe) return listenSwipe(tabs.current, swipe);
  }, [swipe]);
  const [jump, setJump] = useState(0);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[aria-label="Phần thiệp"] [aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-so-sanh"
      className="m-auto max-h-[96dvh] w-[min(98vw,864px)] overflow-y-auto rounded-2xl border border-line bg-elevated p-2 text-ink shadow-2xl backdrop:bg-black/70 md:p-5">
      <div className="flex items-center justify-between px-2">
        <h2 id="h-so-sanh" className="text-lg font-semibold">{pair.length === 1 ? comparisonName(pair[0]) : "So sánh trực tiếp"}</h2>
        <button type="button" onClick={() => ref.current?.close()} className={pill}>Đóng</button>
      </div>
      <div role="group" aria-label="Phần thiệp" className="flex gap-1 overflow-x-auto pb-1">
        {parts.map(([key, label]) => <button key={key} type="button" className={pill} aria-pressed={part === key}
          onClick={() => {
            if (key === "cover") setReplay(n => n + 1);
            setJump(n => n + 1);
            setPart(key);
          }}>{label}</button>)}
      </div>
      {pair.length > 1 && <div ref={tabs} role="group" aria-label="Vuốt hoặc chọn mẫu A, B" className="mb-2 grid grid-cols-2 gap-1 md:hidden">
        {pair.map((design, i) => <button key={design.key} type="button" aria-pressed={side === i}
          className={pill + " rounded-lg px-1 text-[13px]"} onClick={() => setSide(i)}>
          {i ? "B" : "A"} · {comparisonName(design)}
        </button>)}
      </div>}
      <div className={pair.length > 1 ? "grid grid-cols-1 md:grid-cols-2 md:gap-5" : "mx-auto max-w-[390px]"}>
        {pair.map((design, i) => (
          <ComparisonPanel switchSide={swipe} photos={photos} announce={announce && design.item.hasAnnounce} key={design.key + replay} design={design} active={!mobile || side === i} part={part} jump={jump}
            names={names} guest={activeGuest}
            url={previewUrl(design.item.id, names, announce && design.item.hasAnnounce, design.variant, activeGuest)} />
        ))}
      </div>
    </dialog>
  );
}

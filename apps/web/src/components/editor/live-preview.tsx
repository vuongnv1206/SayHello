"use client";

// Khung điện thoại xem trước tức thì cho trình tạo/sửa thiệp (/tao-thiep/).
// Preview Bridge: giữ mở bìa, giữ vị trí cuộn, đổi bảng màu 0ms và chạm sửa trực tiếp (Tap-to-Edit).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { card, ghost } from "@/components/ui/couple-styles";
import type { QuickEditTarget } from "./quick-edit-sheet";

const SCREEN_W = 400;
const SCREEN_H = 822;

export type LivePreviewPayload = {
  guestbook?: boolean;
  wishMotion?: string;
  accepting?: boolean;
  vows?: import("./sections/vows-fields").VowsCopy;
  photoSlug?: string;
  photoRevision?: number;
  guest?: string;
  theme: string;
  palette: string;
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  groomInitial?: string;
  brideInitial?: string;
  order: string;
  city: string;
  wording?: import("./types").Wording;
  voice: string;
  music: string;
  defaultMusic?: string;
  video?: string;
  videoPoster?: string;
  musicStart?: number;
  musicOptions?: import("./types").MusicOptions;
  effects: boolean;
  fxPreset?: string;
  sectionLayout?: string[];
  revealStyle?: string;
  letter?: string;
  chapters?: Record<string, string>;
  rsvpLead: string;
  thanks: string;
  main: number;
  events: { milestones?: import("./types").Milestone[]; mapLink?: string; countdown?: boolean; title: string; date: string; venue: string; address: string; lunar: string }[];
  families: (import("./types").Family & { side: string })[];
  accounts: { who: string; bankCode: string; number: string; name: string }[];
};

type BridgeState = {
  opened: boolean;
  scrollY: number;
  guest: string;
  tapEdit: boolean;
  hints: { groom: string; bride: string; venues: string[]; titles: string[] };
};

type PreviewWindow = Window & {
  __sayhello?: {
    opened?: boolean;
    open?: () => void;
    setTopic?: (id: string) => boolean;
    on?: (ev: string, fn: () => void) => void;
  };
};

function injectPreviewBridge(rawHtml: string, state: BridgeState): string {
  const safeState = JSON.stringify(state).replace(/</g, "\\u003c");
  const instantOpenStyle = state.opened
    ? `<style id="sh-preview-instant-open">.sh-gate,[data-scene="gate"],#gate{display:none!important}html.sh-locked{overflow:auto!important}</style>`
    : "";
  const tapEditStyle = `<style id="sh-preview-tap-style">html.sh-tap-edit [data-sh-tap-hover]{outline:2px dashed rgba(196,154,92,.88)!important;outline-offset:2px!important;cursor:pointer!important;border-radius:3px!important;}</style>`;
  const bridgeScript = `<script data-sh-preview-bridge>(function(){
  var init = ${safeState};
  var tapEdit = Boolean(init.tapEdit);
  var hints = init.hints || { groom: "", bride: "", venues: [], titles: [] };
  var initialTopic = document.documentElement.dataset.topic || "";
  var hoverEl = null;

  function syncTapClass(){
    document.documentElement.classList.toggle("sh-tap-edit", tapEdit);
    if(!tapEdit && hoverEl){ hoverEl.removeAttribute("data-sh-tap-hover"); hoverEl = null; }
  }
  function applyGuest(g){
    if(!g) return;
    document.querySelectorAll("[data-guest]").forEach(function(el){ el.textContent = g; });
  }
  function notifyOpen(){
    try { window.parent.postMessage({ type: "sh-preview:opened" }, "*"); } catch(_){}
  }
  function removeInstantStyle(){
    var s = document.getElementById("sh-preview-instant-open");
    if(s) s.remove();
  }
  function classify(el){
    if(!el || !el.closest) return null;
    if(el.closest(".sh-gate,[data-scene=gate],#gate") && !document.documentElement.classList.contains("sh-open")) return null;
    var tag = (el.tagName || "").toLowerCase();
    var text = (el.textContent || "").replace(/\\s+/g, " ").trim();
    var lower = text.toLowerCase();
    if(tag === "img" || el.closest(".sh-photo,.sh-gallery,[data-photo]")){
      return { target: "photos", snippet: el.getAttribute("alt") || "Ảnh cưới" };
    }
    var scene = el.closest("[data-scene],section[id]");
    var sceneKey = scene ? ((scene.getAttribute("data-scene") || "") + " " + (scene.id || "")).toLowerCase() : "";
    if(hints.groom && lower.indexOf(hints.groom.toLowerCase()) >= 0 && text.length < 80){
      return { target: "couple", snippet: text.slice(0, 48) };
    }
    if(hints.bride && lower.indexOf(hints.bride.toLowerCase()) >= 0 && text.length < 80){
      return { target: "couple", snippet: text.slice(0, 48) };
    }
    if(hints.venues.some(function(v){ return v && lower.indexOf(v.toLowerCase()) >= 0; }) || hints.titles.some(function(v){ return v && lower.indexOf(v.toLowerCase()) >= 0; })){
      return { target: "events", snippet: text.slice(0, 48) };
    }
    if(/rsvp/.test(sceneKey)) return { target: "rsvpLead", snippet: text.slice(0, 48) };
    if(/gift|bank|mung|qr/.test(sceneKey)) return { target: "bank", snippet: text.slice(0, 48) };
    if(/event|time|venue|cal|sched|map|detail/.test(sceneKey)) return { target: "events", snippet: text.slice(0, 48) };
    if(/letter|thanks|closing|note/.test(sceneKey)) return { target: "texts", snippet: text.slice(0, 48) };
    if(/story|vow|dress|editorial/.test(sceneKey)) return { target: "editorial", snippet: text.slice(0, 48) };
    if(/hero|cover|couple/.test(sceneKey)) return { target: "couple", snippet: text.slice(0, 48) };
    if(text && text.length <= 160) return { target: "texts", snippet: text.slice(0, 48) };
    return null;
  }
  function editableNode(raw){
    if(!raw || !raw.closest) return null;
    if(raw.tagName === "IMG") return raw;
    var candidate = raw.closest("h1,h2,h3,h4,p,figcaption,blockquote,img,.sh-photo");
    return candidate || raw;
  }
  document.addEventListener("pointermove", function(ev){
    if(!tapEdit || !document.documentElement.classList.contains("sh-open")) return;
    var next = editableNode(ev.target);
    if(next === hoverEl) return;
    if(hoverEl) hoverEl.removeAttribute("data-sh-tap-hover");
    hoverEl = next;
    if(hoverEl && classify(hoverEl)) hoverEl.setAttribute("data-sh-tap-hover", "1");
  }, true);
  document.addEventListener("click", function(ev){
    if(!tapEdit || !document.documentElement.classList.contains("sh-open")) return;
    var node = editableNode(ev.target);
    var res = classify(node);
    if(!res) return;
    // Bỏ qua nút bật/tắt nhạc hoặc nút điều khiển của engine
    if(ev.target && ev.target.closest && ev.target.closest("[data-sh=fx],[data-sh=music],[data-skip]")) return;
    ev.preventDefault();
    ev.stopPropagation();
    try { window.parent.postMessage({ type: "sh-preview:edit-target", target: res.target, snippet: res.snippet }, "*"); } catch(_){}
  }, true);

  function openAndRestore(ctx){
    if(init.opened){
      if(!ctx.opened && typeof ctx.open === "function") ctx.open();
      document.documentElement.classList.remove("sh-locked");
      document.documentElement.classList.add("sh-open");
      var g = document.querySelector(".sh-gate,[data-scene=gate],#gate");
      if(g){ g.classList.add("is-open"); g.setAttribute("aria-hidden","true"); g.hidden = true; }
      if(init.scrollY > 0){
        requestAnimationFrame(function(){
          requestAnimationFrame(function(){
            window.scrollTo({ top: init.scrollY, behavior: "instant" });
          });
        });
      }
      notifyOpen();
    }
    if(typeof ctx.on === "function"){
      ctx.on("open", function(){ notifyOpen(); });
    }
  }
  function whenReady(tries){
    var ctx = window.__sayhello;
    if(ctx){
      syncTapClass();
      applyGuest(init.guest);
      openAndRestore(ctx);
      return;
    }
    if(tries > 0) requestAnimationFrame(function(){ whenReady(tries - 1); });
  }
  window.addEventListener("message", function(ev){
    var msg = ev.data;
    if(!msg || typeof msg !== "object") return;
    var ctx = window.__sayhello;
    if(msg.type === "sh-preview:topic" && ctx && typeof ctx.setTopic === "function"){
      var ok = ctx.setTopic(msg.topic || initialTopic);
      try { window.parent.postMessage({ type: "sh-preview:topic-result", ok: Boolean(ok), topic: msg.topic || "" }, "*"); } catch(_){}
    } else if(msg.type === "sh-preview:open" && ctx && typeof ctx.open === "function"){
      removeInstantStyle();
      ctx.open();
      notifyOpen();
    } else if(msg.type === "sh-preview:guest"){
      applyGuest(msg.guest || "");
    } else if(msg.type === "sh-preview:tap-mode"){
      tapEdit = Boolean(msg.enabled);
      syncTapClass();
    }
  });
  whenReady(120);
})();</script>`;

  let patched = rawHtml;
  const headInsert = `${instantOpenStyle}${tapEditStyle}`;
  if (/<\/head>/i.test(patched)) {
    patched = patched.replace(/<\/head>/i, `${headInsert}</head>`);
  }
  if (/<\/body>/i.test(patched)) {
    patched = patched.replace(/<\/body>/i, `${bridgeScript}</body>`);
  } else {
    patched += `${headInsert}${bridgeScript}`;
  }
  return patched;
}

const DOCK_ITEMS: { target: QuickEditTarget; label: string }[] = [
  { target: "couple", label: "Hai bạn" },
  { target: "events", label: "Lịch lễ" },
  { target: "photos", label: "Ảnh" },
  { target: "texts", label: "Lời" },
  { target: "bank", label: "Mừng" },
  { target: "palette", label: "Màu" },
];

export function LivePreview({
  payload,
  themeName,
  poster,
  hasAnnounce,
  autoStart = true,
  onQuickEdit,
}: {
  payload: LivePreviewPayload;
  themeName: string;
  poster: string;
  hasAnnounce: boolean;
  autoStart?: boolean;
  onQuickEdit?: (target: QuickEditTarget, snippet?: string) => void;
}) {
  const [kind, setKind] = useState<"thiep" | "bao-hy">("thiep");
  const [active, setActive] = useState(autoStart);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scale, setScale] = useState(0.75);
  const [isOpened, setIsOpened] = useState(false);
  const [tapEdit, setTapEdit] = useState(Boolean(onQuickEdit));
  const screenRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastThemeRef = useRef(payload.theme);
  const lastKindRef = useRef(kind);
  const lastFetchedPaletteRef = useRef(payload.palette);
  const initialFetchedPaletteRef = useRef(payload.palette);
  const paletteRef = useRef(payload.palette);
  const guestRef = useRef(payload.guest || "");
  const tapEditRef = useRef(tapEdit);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    paletteRef.current = payload.palette;
    guestRef.current = payload.guest || "";
    tapEditRef.current = tapEdit;
  }, [payload.palette, payload.guest, tapEdit]);

  const corePayloadKey = useMemo(() => {
    const rest = { ...payload };
    delete (rest as { palette?: string }).palette;
    delete (rest as { guest?: string }).guest;
    return JSON.stringify(rest);
  }, [payload]);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth > 0) setScale(el.clientWidth / SCREEN_W);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const readCurrentBridgeState = useCallback((): { opened: boolean; scrollY: number } => {
    const iframe = iframeRef.current;
    const win = iframe?.contentWindow as PreviewWindow | null;
    if (!win) return { opened: false, scrollY: 0 };
    try {
      const doc = win.document;
      const opened = Boolean(win.__sayhello?.opened || doc?.documentElement.classList.contains("sh-open"));
      const scrollY = opened ? Number(win.scrollY || doc?.documentElement.scrollTop || 0) : 0;
      return { opened, scrollY };
    } catch {
      return { opened: false, scrollY: 0 };
    }
  }, []);

  const refresh = useCallback(
    async (signal?: AbortSignal, options?: { forceResetCover?: boolean }) => {
      setLoading(true);
      setError("");
      try {
        const parsed = JSON.parse(corePayloadKey) as LivePreviewPayload;
        const themeChanged = lastThemeRef.current !== parsed.theme;
        const kindChanged = lastKindRef.current !== kind;
        const prev = options?.forceResetCover || themeChanged || kindChanged
          ? { opened: false, scrollY: 0 }
          : readCurrentBridgeState();

        const currentPalette = paletteRef.current;
        const res = await fetch("/api/xem-thu/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...parsed, palette: currentPalette, kind }),
          signal,
        });
        if (!res.ok) throw new Error("Chưa dựng được bản xem trước");
        const rawHtml = await res.text();
        lastThemeRef.current = parsed.theme;
        lastKindRef.current = kind;
        lastFetchedPaletteRef.current = currentPalette;
        initialFetchedPaletteRef.current = currentPalette;
        hasLoadedRef.current = true;
        setIsOpened(prev.opened);
        setHtml(
          injectPreviewBridge(rawHtml, {
            opened: prev.opened,
            scrollY: prev.scrollY,
            guest: guestRef.current,
            tapEdit: tapEditRef.current,
            hints: {
              groom: parsed.groom || "",
              bride: parsed.bride || "",
              venues: (parsed.events || []).map((e) => e.venue).filter(Boolean),
              titles: (parsed.events || []).map((e) => e.title).filter(Boolean),
            },
          })
        );
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        setError("Chưa tải được bản xem trước");
      } finally {
        setLoading(false);
      }
    },
    [corePayloadKey, kind, readCurrentBridgeState]
  );

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void refresh(controller.signal);
    }, hasLoadedRef.current ? 500 : 80);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [active, refresh]);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (!ev.data || typeof ev.data !== "object") return;
      if (ev.source !== iframeRef.current?.contentWindow) return;
      if (ev.data.type === "sh-preview:opened") {
        setIsOpened(true);
      } else if (ev.data.type === "sh-preview:topic-result" && !ev.data.ok) {
        void refresh();
      } else if (ev.data.type === "sh-preview:edit-target" && onQuickEdit) {
        onQuickEdit(ev.data.target as QuickEditTarget, typeof ev.data.snippet === "string" ? ev.data.snippet : undefined);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [refresh, onQuickEdit]);

  useEffect(() => {
    if (!active || !hasLoadedRef.current || !iframeRef.current?.contentWindow) return;
    if (lastFetchedPaletteRef.current === payload.palette) return;
    if (!payload.palette && initialFetchedPaletteRef.current) {
      lastFetchedPaletteRef.current = "";
      void refresh();
      return;
    }
    lastFetchedPaletteRef.current = payload.palette;
    iframeRef.current.contentWindow.postMessage({ type: "sh-preview:topic", topic: payload.palette }, "*");
  }, [active, payload.palette, refresh]);

  useEffect(() => {
    if (!active || !hasLoadedRef.current || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage({ type: "sh-preview:guest", guest: payload.guest || "" }, "*");
  }, [active, payload.guest]);

  useEffect(() => {
    if (!active || !hasLoadedRef.current || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage({ type: "sh-preview:tap-mode", enabled: tapEdit }, "*");
  }, [active, tapEdit]);

  function toggleCover() {
    if (isOpened) {
      void refresh(undefined, { forceResetCover: true });
      return;
    }
    iframeRef.current?.contentWindow?.postMessage({ type: "sh-preview:open" }, "*");
    setIsOpened(true);
  }

  return (
    <div className={`${card} flex flex-col items-center !p-4 sm:!p-5`}>
      <div className="mb-3 flex w-full items-center justify-between gap-2">
        <div>
          <p className="text-[13px] font-medium text-accent">
            {onQuickEdit && tapEdit && isOpened ? "Chạm trực tiếp vào thiệp để sửa" : "Xem trước trực tiếp"}
          </p>
          <p className="text-[15px] font-semibold text-ink">{themeName}</p>
        </div>
        {hasAnnounce && (
          <div className="inline-flex rounded-[6px] border border-line bg-subtle p-0.5 text-[13px]" role="group" aria-label="Chế độ xem trước">
            <button
              type="button"
              aria-pressed={kind === "thiep"}
              onClick={() => { setKind("thiep"); setActive(true); }}
              className={`min-h-[34px] cursor-pointer rounded-[6px] px-2.5 font-medium transition-colors ${
                kind === "thiep" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Thiệp mời
            </button>
            <button
              type="button"
              aria-pressed={kind === "bao-hy"}
              onClick={() => { setKind("bao-hy"); setActive(true); }}
              className={`min-h-[34px] cursor-pointer rounded-[6px] px-2.5 font-medium transition-colors ${
                kind === "bao-hy" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Báo hỷ
            </button>
          </div>
        )}
      </div>

      <div className="relative w-full max-w-[300px]">
        <div
          className="relative aspect-[400/822] w-full rounded-[36px] bg-[#161311] p-[8px]"
          style={{ boxShadow: "var(--shadow-phone)" }}
        >
          <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#221c18]">
            {active && html ? (
              <iframe
                ref={iframeRef}
                srcDoc={html}
                title={`Xem trước ${themeName}`}
                className="absolute left-0 top-0 origin-top-left border-0"
                style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setActive(true)}
                className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center focus:outline-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={poster} alt="" className="h-full w-full object-cover object-top opacity-80 transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-black/35" aria-hidden="true" />
                <span className="relative z-10 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink shadow-lg">
                  {loading ? "Đang dựng..." : "Bật xem trước"}
                </span>
              </button>
            )}
            {active && loading && (
              <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                <span className="rounded-[6px] bg-elevated/95 px-3 py-1 text-[13px] font-medium text-accent shadow">
                  Đang cập nhật...
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-[13px] text-danger">{error}</p>}

      {active && (
        <div className="mt-3.5 flex w-full flex-col items-center gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={toggleCover} disabled={loading || !html} className={`${ghost} !min-h-[36px] !px-3 text-[13px]`}>
              {isOpened ? "Xem bìa" : "Mở nội dung"}
            </button>
            {onQuickEdit && (
              <button
                type="button"
                aria-pressed={tapEdit}
                onClick={() => setTapEdit((v) => !v)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${tapEdit ? "border-accent bg-accent-soft text-accent" : "border-line-strong bg-elevated text-ink-muted hover:text-ink"}`}
              >
                {tapEdit ? "Chạm sửa: Bật" : "Chạm sửa: Tắt"}
              </button>
            )}
            <button type="button" onClick={() => void refresh()} disabled={loading} className={`${ghost} !min-h-[36px] !px-3 text-[13px]`}>
              Tải lại
            </button>
          </div>

          {onQuickEdit && (
            <div className="flex w-full flex-wrap justify-center gap-1.5 border-t border-line pt-2.5" role="group" aria-label="Sửa nhanh từng mục">
              {DOCK_ITEMS.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => onQuickEdit(item.target)}
                  className="inline-flex min-h-[30px] cursor-pointer items-center rounded-[6px] border border-line bg-subtle/60 px-2.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:border-accent/60 hover:text-ink"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

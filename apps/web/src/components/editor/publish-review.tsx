import { mapUrl } from "@sayhello/engine/maps";
import { useEffect, useState } from "react";
import type { LivePreviewPayload } from "./live-preview";
import { arrangeDraftPhotos, type PhotoPlacement } from "./draft-history";
import { listDraftPhotos } from "./photos/draft-photos";
import { coverCheck, lowContrast } from "./photos/review-cover";
import { framedBlob } from "./photos/frame-blob";

export type ReviewTarget = "groom" | "bride" | "groomFull" | "brideFull" | "thanks" | "rsvpLead" | "bank" | "photos" | number | { index: number; key: "title" | "venue" | "address" };
type ReviewNote = { text: string; target?: ReviewTarget };
type Report = (text: string, target?: ReviewTarget) => void;

type ReviewField = { value: string; label: string; target?: ReviewTarget };

const widths = [320, 390, 1440];
const unavailable = "Chưa kiểm tra được bố cục. Hãy xem thử trước khi gửi.";

// Match the whole message once, then check each rendered line, including text after <br>.
function reviewFields(doc: Document, p: LivePreviewPayload) {
  const normalize = (value = "") => value.normalize("NFC").replace(/\s+/g, " ").trim();
  const messages: (ReviewField & { scene: RegExp })[] = [
    { value: normalize(p.thanks), label: "Lời cảm ơn", target: "thanks" as const, scene: /cam-on|thanks|closing/ },
    { value: normalize(p.rsvpLead), label: "Lời mời xác nhận", target: "rsvpLead" as const, scene: /rsvp|xac-nhan/ },
    { value: normalize(p.letter), label: "Lời nhắn", scene: /letter|thu-ngo/ },
  ].filter(item => item.value);
  const labels = new WeakMap<Node, ReviewField>();
  const names = (["groomFull", "brideFull", "groom", "bride"] as const).map(target => {
    const value = normalize(p[target]);
    return { value, label: value, target };
  }).filter(item => item.value);
  const ceremonies = p.events.map((event, index) =>
    (["venue", "address", "title"] as const).map(key => {
      const value = normalize(event[key]);
      return { value, label: value, target: { index, key } };
    }).filter(item => item.value));
  const places = ceremonies.flat().filter(item => item.target.key !== "title");
  const shared = new Map<string, ReviewField>();
  for (const place of places) {
    if (places.some(other => other !== place && other.value === place.value)) shared.set(place.value, { value: place.value, label: place.label });
  }
  const fallback = [...names, ...places].sort((a, b) => b.value.length - a.value.length);
  function identify(el: Element, text: string, exact: boolean): ReviewField | undefined {
    const matches = (item: ReviewField) => item.value === text ||
      (!exact && item.value.length >= 2 && text.includes(item.value));
    const marker = el.closest("[data-ev]")?.getAttribute("data-ev");
    if (marker && /^\d+$/.test(marker)) {
      const local = ceremonies[Number(marker)] || [];
      const match = local.find(item => item.value === text) || local.find(matches);
      if (match) return match;
    }
    const field = fallback.find(matches);
    // Without a ceremony marker, warn about a shared address without guessing the event.
    return field && typeof field.target === "object" ? shared.get(field.value) ?? field : field;
  }
  // Only reassemble inline typography. Never join unrelated paragraphs or form controls.
  function collect(el: Element, nodes: Node[], split = false): string | null {
    if (el.hasAttribute("hidden")) return "";
    if (!split && el.getAttribute("aria-hidden") === "true") return "";
    const splitLabel = el.matches(".split[aria-label]") && el.getAttribute("aria-label");
    let text = "";
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        nodes.push(child);
        text += child.textContent;
      } else if (child.nodeName === "BR") text += " ";
      else if (child.nodeType === Node.ELEMENT_NODE) {
        const part = child as Element;
        if (!part.matches("span,b,strong,em,i,small,mark,u,sup,sub,wbr")) return null;
        const nested = collect(part, nodes, split || !!splitLabel);
        if (nested === null) return null;
        text += nested;
      }
    }
    return splitLabel && normalize(splitLabel) !== normalize(text) ? null : text;
  }
  for (const el of doc.querySelectorAll("p,blockquote,h1,h2,h3,h4,div,span,figcaption")) {
    if (el.closest("[hidden],[aria-hidden=true]")) continue;
    const nodes: Node[] = [];
    const text = normalize(collect(el, nodes) ?? "");
    if (!text) continue;
    const matches = messages.filter(item => item.value === text);
    const scene = el.closest("[data-scene]")?.getAttribute("data-scene") || "";
    const field = matches.find(item => item.scene.test(scene)) || matches[0] || identify(el, text, true);
    if (field) for (const node of nodes) if (!labels.has(node)) labels.set(node, field);
  }
  return { labels, identify, normalize };
}

function inspect(doc: Document, fields: ReturnType<typeof reviewFields>, issues: Set<string>, width: number, cuts: Map<ReviewField, Set<string>>) {
  const win = doc.defaultView!;
  const lines: DOMRect[] = [];
  const seen = new Set<ReviewField>();
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.textContent?.trim();
    const el = node.parentElement;
    if (!value || !el || el.closest("script,style,svg,template,noscript,[hidden]")) continue;
    if (!fields.labels.has(node) && el.closest("[aria-hidden=true]")) continue;
    const field = fields.labels.get(node) || fields.identify(el, fields.normalize(value), false);
    if (!field || seen.has(field)) continue;
    range.selectNodeContents(node);
    const bounds = range.getBoundingClientRect();
    if (!bounds.width || !bounds.height || win.getComputedStyle(el).visibility === "hidden") continue;
    lines.push(...range.getClientRects());
    if (lowContrast(el, bounds)) {
      issues.add("Chữ trên nền màu có thể khó đọc. Hãy kiểm tra bảng màu trong mục Thiết kế.");
    }
    // Only flag definite clipping, not intentional carousels, scroll areas or entrance transforms.
    let clipped = bounds.width > width + 2;
    for (let parent: HTMLElement | null = el; parent && parent !== doc.body; parent = parent.parentElement) {
      const css = win.getComputedStyle(parent);
      if (css.transform !== "none" || (/auto|scroll/.test(css.overflowX) && parent.scrollWidth > parent.clientWidth + 2)) {
        clipped = false;
        break;
      }
      const horizontal = /hidden|clip/.test(css.overflowX) && parent.clientWidth > 0;
      const vertical = /hidden|clip/.test(css.overflowY) && parent.clientHeight > 0 &&
        parent.scrollHeight > parent.clientHeight+2;
      if (!horizontal && !vertical) continue;
      const box = parent.getBoundingClientRect();
      if (horizontal && (bounds.left < box.left - 2 || bounds.right > box.right + 2)) clipped = true;
      if (vertical && (bounds.top < box.top - 2 || bounds.bottom > box.bottom + 2)) clipped = true;
    }
    if (clipped) {
      seen.add(field);
      const devices = cuts.get(field) ?? new Set<string>();
      devices.add(width < 500 ? "điện thoại" : "máy tính");
      cuts.set(field, devices);
    }
  }
  return lines;
}

type GuestDetails = {
  date?: string;
  accounts?: LivePreviewPayload["accounts"];
};

function inspectDetails(root: Document, data: GuestDetails, p: LivePreviewPayload, report: Report) {
  const news = p.theme === "tin-hy";
  if (!news) {
    const main = p.events[p.main];
    if (!main || data.date?.slice(0, 16) !== main.date) {
      report("Ngày giờ trên thiệp chưa khớp với buổi lễ chính. Hãy kiểm tra mục Nội dung.", p.main);
    }
    // Inspect the same per-event links guests use, even if two events share an address.
    const links = [...root.querySelectorAll<HTMLAnchorElement>("a[data-evs][href]")];
    p.events.forEach((event, index) => {
      const address = (event.address.trim() || event.venue.trim()).normalize("NFC").replace(/\s+/g, " ");
      const arrival = p.theme === "bien-som" && "arrival" in event && String(event.arrival || "").trim() && event.address.trim();
      const expected = mapUrl({ mapLink: event.mapLink,
        address: arrival ? event.venue.trim().normalize("NFC").replace(/\s+/g, " ") + ", " + address : address });
      const found = links.some(link => link.dataset.evs?.split(" ").includes(String(index)) &&
        link.getAttribute("href") === expected);
      if (!found) report("Kiểm tra chỉ đường của buổi " + (index + 1) + " trong mục Nội dung.", index);
    });
  }

  // Compare locally. Never request a QR image or put bank details in a warning.
  const expected = news ? [] : p.accounts.filter(a => a.number.trim() || a.name.trim());
  const actual = data.accounts || [];
  const codes = [...root.querySelectorAll<HTMLImageElement>('img[src*="vietqr.io"],img[data-sh="qr"]')];
  const valid = expected.length === actual.length && expected.every((account, i) => {
    const a = actual[i];
    return a?.who === account.who && a.bankCode === account.bankCode && a.number === account.number.trim();
  });
  const matches = (img: HTMLImageElement, a: LivePreviewPayload["accounts"][number]) => {
    const src = img.getAttribute("src");
    if (!src) return false;
    let url: URL;
    try { url = new URL(src); } catch { return false; }
    return url.origin === "https://img.vietqr.io" && !url.username && !url.password &&
      url.pathname === "/image/" + a.bankCode + "-" + a.number + "-qr_only.png" &&
      url.searchParams.get("accountName") === a.name;
  };
  if (!valid || actual.some(a => !codes.some(img => matches(img, a))) ||
      codes.some(img => !actual.some(a => matches(img, a)))) {
    report("Mã QR chưa khớp với tài khoản. Hãy kiểm tra mục Mừng cưới trước khi gửi.", "bank");
  }
}

async function review(p: LivePreviewPayload, placements: PhotoPlacement[] | undefined, signal: AbortSignal) {
  const photos = p.photoSlug ? [] : arrangeDraftPhotos(await listDraftPhotos(true), placements).filter(photo => !photo.hidden);
  signal.throwIfAborted();
  const response = await fetch("/api/xem-thu/", {
    method: "POST", signal, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...p, guestPreview: true, draftRoles: photos.map(photo => photo.role?.[0] || "a").join(""),
      draftNotes: photos.map(photo => photo.note || ""),
      draftFocus: photos.map(photo => photo.focus === 20 ? "t" : photo.focus === 80 ? "b" : "c").join("") }),
  });
  if (!response.ok) return [{ text: (await response.json()).error || unavailable }];
  const source = await response.text();
  signal.throwIfAborted();
  // Parse inertly so neither a second soundtrack nor external embeds can start.
  const root = document.implementation.createHTMLDocument("");
  root.documentElement.innerHTML = source;
  root.documentElement.classList.add("sh-open");
  const data = JSON.parse(root.querySelector("#sh-data")?.textContent || "{}");
  const issues = new Set<string>();
  const targets = new Map<string, ReviewTarget>();
  const report: Report = (text, target) => {
    issues.add(text);
    if (target !== undefined) targets.set(text, target);
  };
  inspectDetails(root, data, p, report);
  if (data.slug?.startsWith("demo-") || !data.simulate) issues.add("Hãy kiểm tra lại dữ liệu mẫu trước khi gửi.");
  if (data.accepting) {
    if (p.theme === "tin-hy") {
      if (!root.querySelector('form[data-sh="wish"]')) issues.add("Đang nhận lời chúc nhưng chưa thấy biểu mẫu trên thiệp.");
    } else if (!root.querySelector('form[data-sh="rsvp"]')) {
      issues.add("Đang nhận xác nhận tham dự nhưng chưa thấy biểu mẫu trên thiệp.");
    }
  }
  root.querySelectorAll("script,iframe,video,audio,source,object,embed,link:not([rel=stylesheet])").forEach(el => el.remove());
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:fixed;top:0;left:-5000px;height:844px;border:0;visibility:hidden;pointer-events:none";
  const urls = new Map<number, string>();
  try {
    for (const img of root.querySelectorAll("img")) {
      const path = img.getAttribute("src") || "";
      const match = /^\/api\/thiep\/xem-thu\/anh\/draft-(\d+)\/$/.exec(path);
      img.removeAttribute("srcset");
      if (match) {
        const i = Number(match[1]);
        if (!urls.has(i)) {
          const blob = await framedBlob(photos[i]);
          signal.throwIfAborted();
          urls.set(i, URL.createObjectURL(blob));
        }
        img.src = urls.get(i)!;
      } else if (!path.startsWith("/api/thiep/")) {
        img.removeAttribute("src");
        continue;
      }
      img.loading = "eager";
    }
    const loaded = new Promise<void>(resolve => { frame.onload = () => resolve(); });
    frame.width = String(widths[0]);
    frame.srcdoc = "<!doctype html>" + root.documentElement.outerHTML;
    document.body.append(frame);
    await Promise.race([loaded, new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), {once:true}))]);
    signal.throwIfAborted();
    const doc = frame.contentDocument!;
    if (!doc.body || !doc.body.children.length) return [{ text: unavailable }];
    if ([...doc.images].some(img => img.hasAttribute("src") && img.complete && !img.naturalWidth)) {
      report("Có ảnh chưa tải được. Hãy kiểm tra lại trong mục Ảnh.", "photos");
    }
    const check = await coverCheck(doc, urls.get(Math.max(0, photos.findIndex(photo => photo.role === "hero"))));
    signal.throwIfAborted();
    const fields = reviewFields(doc, p);
    const cuts = new Map<ReviewField, Set<string>>();
    for (const width of widths) {
      frame.width = String(width);
      void frame.offsetWidth;
      await doc.fonts.ready;
      signal.throwIfAborted();
      const lines = inspect(doc, fields, issues, width, cuts);
      if (check) {
        const photoIssues = new Set<string>();
        check(photoIssues, lines);
        photoIssues.forEach(text => report(text, "photos"));
      }
    }
    for (const [field, devices] of cuts) {
      const label = field.label.length > 28 ? field.label.slice(0, 28) + "…" : field.label;
      const context = typeof field.target === "object" ? " ở buổi " + (field.target.index + 1) : "";
      report("Kiểm tra dòng “" + label + "”" + context + " có thể bị cắt trên " + [...devices].join(" và ") + ".", field.target);
    }
    return [...issues].map(text => ({ text, target: targets.get(text) }));
  } finally {
    frame.remove();
    urls.forEach(url => URL.revokeObjectURL(url));
  }
}

export function PublishReview({ payload, placements, onEdit }: { onEdit: (target: ReviewTarget) => void; payload: LivePreviewPayload; placements?: PhotoPlacement[] }) {
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const deadline = setTimeout(() => {
        controller.abort();
        setNotes([{ text: unavailable }]);
      }, 12000);
      review(payload, placements, controller.signal)
        .then(result => { if (!controller.signal.aborted) setNotes(result); })
        .catch(() => { if (!controller.signal.aborted) setNotes([{ text: unavailable }]); })
        .finally(() => clearTimeout(deadline));
      controller.signal.addEventListener("abort", () => clearTimeout(deadline), {once:true});
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [payload, placements]);
  return notes.length ? <ul role="status" className="space-y-1 text-sm text-[var(--studio-ink)]">
    {notes.map(({ text, target }) => <li key={text}>
      {target === undefined ? text : <button type="button" onClick={() => onEdit(target)}
        className="flex min-h-11 w-full items-center justify-between gap-2 text-left underline decoration-current/30 underline-offset-4">
        {text}<span aria-hidden="true">›</span>
      </button>}
    </li>)}
  </ul> : null;
}

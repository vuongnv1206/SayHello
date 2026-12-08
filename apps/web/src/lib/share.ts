// Link thiệp riêng cho từng khách. Tên nằm trong ?k= (và nhóm trong ?n=) do trình duyệt của khách điền vào thiệp, máy chủ không lưu danh sách này.

export const MAX_SHARE_NAMES = 300;

export type ShareEntry = { name: string; group: string };

/**
 * Mỗi dòng một khách: hỗ trợ "Tên" hoặc dán từ Excel/Sheets dạng "Tên, Nhà trai" / "Tên\tNhà gái".
 * Bỏ dòng trống, gộp khoảng trắng, bỏ tên trùng, cắt tên ở 60 ký tự và nhóm ở 40 ký tự.
 */
export function parseEntries(text: string): ShareEntry[] {
  const seen = new Set<string>();
  const out: ShareEntry[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const parts = line.includes("\t") ? line.split("\t") : line.split(",");
    const name = (parts[0] || "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!name || seen.has(name)) continue;
    const group = (parts[1] || "").replace(/\s+/g, " ").trim().slice(0, 40);
    seen.add(name);
    out.push({ name, group });
    if (out.length >= MAX_SHARE_NAMES) break;
  }
  return out;
}

/** Mỗi dòng một khách: bỏ dòng trống, gộp khoảng trắng, bỏ tên trùng, cắt ở 60 ký tự như thiệp hiển thị. */
export function parseNames(text: string): string[] {
  return parseEntries(text).map((e) => e.name);
}

export const guestLink = (origin: string, slug: string, name: string, group = "") => {
  const parts: string[] = [];
  if (name) parts.push(`k=${encodeURIComponent(name)}`);
  if (group) parts.push(`n=${encodeURIComponent(group)}`);
  return `${origin}/t/${slug}/${parts.length ? `?${parts.join("&")}` : ""}`;
};

export const inviteMessage = (name: string, link: string) => `Trân trọng kính mời ${name} tới dự lễ cưới của chúng tôi. Thiệp mời: ${link}`;

export const announceLink = (origin: string, slug: string, name: string) =>
  `${origin}/t/${slug}/bao-hy/${name ? `?k=${encodeURIComponent(name)}` : ""}`;

export const announceMessage = (name: string, link: string) => `Trân trọng báo tin vui tới ${name}: chúng tôi tổ chức lễ cưới. Thiệp báo hỷ: ${link}`;

export const remindMessage = (name: string, link: string) => `Chúng tôi chưa nhận được hồi âm của ${name}. Mong ${name} xác nhận giúp tại thiệp mời: ${link}`;

// So tên không phân biệt hoa thường và khoảng trắng thừa; dấu tiếng Việt giữ nguyên
const key = (name: string) => name.normalize("NFC").replace(/\s+/g, " ").trim().toLocaleLowerCase("vi");

/** Khách trong danh sách đã gửi hồi âm đúng tên (tên trong phiếu được điền sẵn từ link riêng). */
export function repliedNames(names: string[], replied: string[]): Set<string> {
  const done = new Set(replied.map(key));
  return new Set(names.filter((n) => done.has(key(n))));
}

import { KEEPSAKE_STAMPS, sanitizeKeepsake } from "@sayhello/engine";

const esc = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const STAMP_LABELS = Object.fromEntries(KEEPSAKE_STAMPS.filter(([id]) => id !== "none"));

function renderKeepsakeHtml(raw: unknown): string {
  const k = sanitizeKeepsake(raw);
  if (!k) return "";
  const stampHtml = k.stamp ? `<span class="ks-stamp">${esc(STAMP_LABELS[k.stamp] || k.stamp)}</span>` : "";
  const pathsHtml = k.paths?.length
    ? `<svg class="ks-sig" viewBox="0 0 300 110" aria-label="Chữ ký lưu niệm">${k.paths.map((d: string) => `<path d="${esc(d)}"/>`).join("")}</svg>`
    : "";
  return `<div class="ks-wrap">${stampHtml}${pathsHtml}</div>`;
}

/** Trang in mã QR: mỗi khách một ô, cắt rời để kẹp vào thiệp giấy. */
export function qrSheet(cards: { name: string; image: string }[]): string {
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Tờ mã QR thiệp mời</title>
<style>@page{margin:10mm}body{margin:0;font:14px/1.4 system-ui,sans-serif;color:#000;background:#fff}main{display:grid;grid-template-columns:repeat(3,1fr)}figure{margin:0;padding:5mm 3mm;border:1px dashed #999;text-align:center;break-inside:avoid}img{width:100%;max-width:45mm}figcaption{overflow-wrap:anywhere}b{display:block;font-size:15px}</style>
<main>${cards.map((c) => `<figure><img src="${esc(c.image)}" alt=""><figcaption><b>${esc(c.name)}</b>Quét mã để xem thiệp mời</figcaption></figure>`).join("")}</main></html>`;
}

/** Trang in Sổ Lưu Bút Kỷ Niệm (lưu PDF đẹp từ trình duyệt). */
export function guestbookSheet(slug: string, wishes: { name: string; message: string; time: string; keepsake?: unknown }[]): string {
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Sổ lưu bút kỷ niệm · ${esc(slug)}</title>
<style>
@page{margin:16mm 14mm}
body{margin:0;font:15px/1.6 Georgia,"Times New Roman",serif;color:#1c1917;background:#fff}
header{text-align:center;padding-bottom:10mm;margin-bottom:8mm;border-bottom:1px solid #d6c8b4}
header p{margin:0 0 2mm;font:12px/1.4 system-ui,sans-serif;letter-spacing:.25em;text-transform:uppercase;color:#8c6a3b}
header h1{margin:0;font-size:28px;font-weight:500}
header small{display:block;margin-top:2mm;font:13px/1.4 system-ui,sans-serif;color:#6b6258}
article{padding:5mm 0 5mm 5mm;border-left:2px solid #d9a86c;margin-bottom:5mm;break-inside:avoid}
.meta{display:flex;justify-content:space-between;gap:8px;font:13px/1.4 system-ui,sans-serif;color:#6b6258;margin-bottom:2mm}
.meta b{font-size:15px;color:#1c1917}
.msg{margin:0;white-space:pre-line;overflow-wrap:anywhere}
.ks-wrap{margin-top:3mm;display:flex;flex-direction:column;align-items:flex-start;gap:2mm}
.ks-stamp{display:inline-block;padding:1px 8px;border:1px solid #8c6a3b;border-radius:999px;font:11px/1.4 system-ui,sans-serif;color:#8c6a3b}
.ks-sig{width:52mm;height:auto;max-height:20mm;fill:none;stroke:#2c2520;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
</style>
<header><p>SayHello · Kỷ niệm ngày vui</p><h1>Sổ Lưu Bút Lời Chúc</h1><small>/t/${esc(slug)}/ · ${wishes.length} lời chúc</small></header>
<main>${wishes.map((w) => `<article><div class="meta"><b>${esc(w.name)}</b><span>${esc(w.time)}</span></div><p class="msg">${esc(w.message)}</p>${renderKeepsakeHtml(w.keepsake)}</article>`).join("")}</main></html>`;
}

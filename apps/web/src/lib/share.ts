// Link thiệp riêng cho từng khách. Tên nằm trong ?k= và do trình duyệt của khách điền vào thiệp, máy chủ không lưu danh sách này.

export const MAX_SHARE_NAMES = 300;

/** Mỗi dòng một khách: bỏ dòng trống, gộp khoảng trắng, bỏ tên trùng, cắt ở 60 ký tự như thiệp hiển thị. */
export function parseNames(text: string): string[] {
  const names = text.split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim().slice(0, 60)).filter(Boolean);
  return [...new Set(names)].slice(0, MAX_SHARE_NAMES);
}

export const guestLink = (origin: string, slug: string, name: string) =>
  `${origin}/t/${slug}/${name ? `?k=${encodeURIComponent(name)}` : ""}`;

export const inviteMessage = (name: string, link: string) => `Trân trọng kính mời ${name} tới dự lễ cưới của chúng tôi. Thiệp mời: ${link}`;

export const announceLink = (origin: string, slug: string, name: string) =>
  `${origin}/t/${slug}/bao-hy/${name ? `?k=${encodeURIComponent(name)}` : ""}`;

export const announceMessage = (name: string, link: string) => `Trân trọng báo tin vui tới ${name}: chúng tôi tổ chức lễ thành hôn. Thiệp báo hỷ: ${link}`;

export const remindMessage = (name: string, link: string) => `Chúng tôi chưa nhận được hồi âm của ${name}. Mong ${name} xác nhận giúp tại thiệp mời: ${link}`;

// So tên không phân biệt hoa thường và khoảng trắng thừa; dấu tiếng Việt giữ nguyên
const key = (name: string) => name.normalize("NFC").replace(/\s+/g, " ").trim().toLocaleLowerCase("vi");

/** Khách trong danh sách đã gửi hồi âm đúng tên (tên trong phiếu được điền sẵn từ link riêng). */
export function repliedNames(names: string[], replied: string[]): Set<string> {
  const done = new Set(replied.map(key));
  return new Set(names.filter((n) => done.has(key(n))));
}

const esc = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Trang in mã QR: mỗi khách một ô, cắt rời để kẹp vào thiệp giấy. */
export function qrSheet(cards: { name: string; image: string }[]): string {
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Tờ mã QR thiệp mời</title>
<style>@page{margin:10mm}body{margin:0;font:14px/1.4 system-ui,sans-serif;color:#000;background:#fff}main{display:grid;grid-template-columns:repeat(3,1fr)}figure{margin:0;padding:5mm 3mm;border:1px dashed #999;text-align:center;break-inside:avoid}img{width:100%;max-width:45mm}figcaption{overflow-wrap:anywhere}b{display:block;font-size:15px}</style>
<main>${cards.map((c) => `<figure><img src="${esc(c.image)}" alt=""><figcaption><b>${esc(c.name)}</b>Quét mã để xem thiệp mời</figcaption></figure>`).join("")}</main></html>`;
}

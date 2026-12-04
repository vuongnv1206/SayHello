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

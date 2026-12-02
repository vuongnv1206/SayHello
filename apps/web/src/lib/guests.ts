// Danh sách khách của một thiệp: kiểu dữ liệu, thống kê và xuất CSV (dùng chung máy chủ và trình duyệt).
export type Rsvp = {
  id: number; name: string; attending: boolean; guests: number;
  side: string; events: string; note: string; created_at: string; updated_at: string;
};
export type Wish = { id: number; name: string; message: string; hidden: boolean; created_at: string };
export type GuestData = { rsvps: Rsvp[]; wishes: Wish[] };

export function summarize(data: GuestData) {
  const coming = data.rsvps.filter((r) => r.attending);
  return {
    coming: coming.length,
    declined: data.rsvps.length - coming.length,
    people: coming.reduce((sum, r) => sum + r.guests, 0),
    wishes: data.wishes.length,
  };
}

export const formatTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

/** Ô bắt đầu bằng = + - @ (hoặc tab, xuống dòng) bị Excel hiểu là công thức: thêm dấu nháy đầu để thành chữ thường. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV UTF-8 có BOM (Excel đọc đúng tiếng Việt), xuống dòng CRLF. */
export function rsvpCsv(rsvps: Rsvp[]): string {
  const header = ["Tên", "Tham dự", "Số người", "Buổi dự", "Nhóm khách", "Ghi chú", "Thời gian gửi"];
  const lines = [header, ...rsvps.map((r) => [r.name, r.attending ? "Đến" : "Không đến", r.guests, r.events, r.side, r.note, formatTime(r.created_at)])];
  return `﻿${lines.map((line) => line.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

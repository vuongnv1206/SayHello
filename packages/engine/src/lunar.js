// Đổi ngày dương sang âm lịch Việt Nam (múi giờ UTC+7), theo thuật toán thiên văn của Hồ Ngọc Đức.
// Tính thuần bằng số học, không dùng Date theo múi giờ máy nên máy chủ và trình duyệt ra cùng kết quả.
const TZ = 7;
const RAD = Math.PI / 180;
const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
// Khớp giới hạn events[].lunar trong invite-input.js
const MAX_LENGTH = 40;
const SYNODIC = 29.530588853;
const EPOCH_NEW_MOON = 2415021.076998695; // điểm sóc đầu năm 1900

// Số ngày Julius của một ngày dương (lịch Gregory)
function julianDay(day, month, year) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

// Ngày (giờ Việt Nam) chứa điểm sóc thứ k tính từ 01/1900
function newMoonDay(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
    + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
  const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * RAD; // dị thường Mặt Trời
  const Mp = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * RAD; // dị thường Mặt Trăng
  const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * RAD; // vĩ độ Mặt Trăng
  const correction = (0.1734 - 0.000393 * T) * Math.sin(M) + 0.0021 * Math.sin(2 * M)
    - 0.4068 * Math.sin(Mp) + 0.0161 * Math.sin(2 * Mp) - 0.0004 * Math.sin(3 * Mp)
    + 0.0104 * Math.sin(2 * F) - 0.0051 * Math.sin(M + Mp) - 0.0074 * Math.sin(M - Mp)
    + 0.0004 * Math.sin(2 * F + M) - 0.0004 * Math.sin(2 * F - M) - 0.0006 * Math.sin(2 * F + Mp)
    + 0.0010 * Math.sin(2 * F - Mp) + 0.0005 * Math.sin(2 * Mp + M);
  const deltaT = T < -11
    ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
    : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(mean + correction - deltaT + 0.5 + TZ / 24);
}

// Cung hoàng kinh Mặt Trời (0..11, mỗi cung 30 độ) lúc 0 giờ Việt Nam của ngày jd
function sunSector(jd) {
  const T = (jd - 0.5 - TZ / 24 - 2451545) / 36525;
  const T2 = T * T;
  const M = (357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2) * RAD;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(M)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000290 * Math.sin(3 * M);
  const deg = (L0 + DL) % 360;
  return Math.floor((deg < 0 ? deg + 360 : deg) / 30);
}

// Ngày đầu tháng 11 âm (tháng chứa đông chí) của năm dương year
function month11(year) {
  const k = Math.floor((julianDay(31, 12, year) - 2415021) / SYNODIC);
  const start = newMoonDay(k);
  return sunSector(start) >= 9 ? newMoonDay(k - 1) : start;
}

// Vị trí tháng nhuận sau tháng 11 âm bắt đầu ngày a11: tháng đầu tiên không có trung khí
function leapOffset(a11) {
  const k = Math.floor((a11 - EPOCH_NEW_MOON) / SYNODIC + 0.5);
  let i = 1;
  let sector = sunSector(newMoonDay(k + i));
  let last;
  do {
    last = sector;
    i++;
    sector = sunSector(newMoonDay(k + i));
  } while (sector !== last && i < 14);
  return i - 1;
}

// Ngày dương có thật trong khoảng 1900-2100
function isSolarDate(day, month, year) {
  if (![day, month, year].every(Number.isInteger) || year < 1900 || year > 2100) return false;
  const t = new Date(Date.UTC(year, month - 1, day));
  return t.getUTCFullYear() === year && t.getUTCMonth() === month - 1 && t.getUTCDate() === day;
}

/**
 * Ngày dương -> ngày âm lịch Việt Nam; ngày không hợp lệ hoặc ngoài 1900-2100 trả null.
 * @param {number} day @param {number} month @param {number} year
 * @returns {{ day: number, month: number, year: number, leap: boolean } | null}
 */
export function solarToLunar(day, month, year) {
  if (!isSolarDate(day, month, year)) return null;
  const jd = julianDay(day, month, year);
  // k ước theo sóc trung bình nên lùi đến khi gặp ngày sóc không sau jd (bản gốc chỉ lùi một bước, 07/05/2054 ra ngày 0)
  let k = Math.floor((jd - EPOCH_NEW_MOON) / SYNODIC) + 1;
  let start = newMoonDay(k);
  while (start > jd) start = newMoonDay(--k);

  let a11 = month11(year);
  let b11 = a11;
  let lunarYear;
  if (a11 >= start) {
    lunarYear = year;
    a11 = month11(year - 1);
  } else {
    lunarYear = year + 1;
    b11 = month11(year + 1);
  }

  const diff = Math.floor((start - a11) / 29);
  let lunarMonth = diff + 11;
  let leap = false;
  // Hai tháng 11 cách nhau hơn 365 ngày: năm âm có 13 tháng
  if (b11 - a11 > 365) {
    const offset = leapOffset(a11);
    if (diff >= offset) {
      lunarMonth = diff + 10;
      leap = diff === offset;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: jd - start + 1, month: lunarMonth, year: lunarYear, leap };
}

/**
 * Dòng âm lịch in trên thiệp, lấy phần ngày đúng như ghi trong chuỗi ISO; không hợp lệ trả ''.
 * @param {string} iso  "2027-10-24T09:00" hoặc kèm "+07:00"
 */
export function lunarText(iso) {
  const m = typeof iso === 'string' && /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(iso);
  if (!m) return '';
  const lunar = solarToLunar(+m[3], +m[2], +m[1]);
  if (!lunar) return '';
  const { day, month, year, leap } = lunar;
  const text = `ngày ${day} tháng ${month}${leap ? ' nhuận' : ''} năm ${CAN[(year + 6) % 10]} ${CHI[(year + 8) % 12]}`;
  const full = `Nhằm ${text}`;
  // Chỉ khi quá giới hạn ô nhập (tháng nhuận, số và tên năm đều dài) mới bỏ chữ "Nhằm"
  return full.length <= MAX_LENGTH ? full : `N${text.slice(1)}`;
}

/** Keep a couple's handwritten note when the ceremony moves. */
export function eventLunarText(event, iso) {
  return event?.lunar && event.lunar !== lunarText(event.date) ? event.lunar : lunarText(iso);
}

// Bộ dao kéo cắt giấy bằng SVG: mỗi mảnh giấy có mép cắt (độ dày), mặt giấy chuyển sắc nhẹ,
// bóng đổ mềm xuống mảnh bên dưới và thớ giấy phủ toàn tờ. Dùng cho tools/ve-anh.mjs.

export const f = n => Math.round(n * 10) / 10;
export const RAD = Math.PI / 180;

export function ngauNhien(hat) {
  let s = hat >>> 0 || 1;
  const n = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  n.khoang = (a, b) => a + n() * (b - a);
  n.chon = ds => ds[Math.floor(n() * ds.length)];
  return n;
}

const hex = c => { const m = /^#(..)(..)(..)$/.exec(c); return m ? m.slice(1).map(x => parseInt(x, 16)) : [128, 128, 128]; };
export function tron(a, b, k) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
export const sang = (c, k) => tron(c, '#ffffff', k);
export const toi = (c, k) => tron(c, '#3a2214', k);

// Mỗi lần dựng một tờ thì gom các dải chuyển sắc đã dùng
let grads = new Map();
export const matGiay = c => {
  if (!grads.has(c)) grads.set(c, `g${grads.size}`);
  return `url(#${grads.get(c)})`;
};

// Một mảnh giấy cắt. cao: 0 dán sát (không bóng), 1 thấp, 2 vừa, 3 nổi cao. day: độ dày mép cắt.
export function manh(d, mau, { cao = 1, day = 2.4, mep, phang = false, them = '' } = {}) {
  const canh = mep || toi(mau, .22);
  const face = phang ? mau : matGiay(mau);
  return `<g${cao ? ` filter="url(#b${cao})"` : ''} ${them}>`
    + (day ? `<path d="${d}" fill="${canh}" transform="translate(${f(day * .35)} ${day})"/>` : '')
    + `<path d="${d}" fill="${face}"/>`
    + (day ? `<path d="${d}" fill="none" stroke="${sang(mau, .45)}" stroke-width="1" opacity=".55"/>` : '')
    + `</g>`;
}

export const g = (noi, them = '') => `<g ${them}>${noi}</g>`;
export const dat = (noi, x, y, goc = 0, s = 1, sy = s) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(goc)}) scale(${s} ${sy})">${noi}</g>`;

/* ---------- Hình cơ bản ---------- */
export const tronD = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
export const elipD = (x, y, rx, ry) => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
export const hopD = (x, y, w, h, r = 0) => `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
export const vomD = (x, y, w, h) => `M${f(x)} ${f(y + h)}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}V${f(y + h)}Z`;
// Mảng mép lượn tròn (tán cây, mây): các cung nối quanh một elip
export function luonD(x, y, rx, ry, so, phong = 1.18, n) {
  const diem = Array.from({ length: so }, (_, i) => { const a = i / so * Math.PI * 2; const k = n ? n.khoang(.9, 1.08) : 1; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  let d = `M${f(diem[0][0])} ${f(diem[0][1])}`;
  for (let i = 1; i <= so; i++) {
    const [px, py] = diem[i - 1], [qx, qy] = diem[i % so];
    const r = Math.hypot(qx - px, qy - py) / 2 * phong;
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(qx)} ${f(qy)}`;
  }
  return d + 'Z';
}

// Chiếc lá dài, gốc tại (0,0), hướng theo trục x
export const laD = (dai, rong) => `M0 0C${f(dai * .22)} ${f(-rong)} ${f(dai * .68)} ${f(-rong * .92)} ${f(dai)} 0C${f(dai * .68)} ${f(rong * .92)} ${f(dai * .22)} ${f(rong)} 0 0Z`;
export function la(x, y, goc, dai, mau, { rong = dai * .34, cao = 1, gan = true } = {}) {
  return dat(manh(laD(dai, rong), mau, { cao, day: 1.8 }) + (gan ? `<path d="M${f(dai * .08)} 0Q${f(dai * .5)} ${f(-rong * .1)} ${f(dai * .86)} 0" fill="none" stroke="${sang(mau, .34)}" stroke-width="${f(Math.max(1, dai * .022))}" stroke-linecap="round"/>` : ''), x, y, goc);
}

/* ---------- Hoa giấy (bông giấy): ba lá bắc mỏng, ba nhụy kem ---------- */
export function hoaGiay(x, y, r, mau, goc = 0, cao = 1) {
  const bac = `M0 0C${f(-r * .78)} ${f(-r * .16)} ${f(-r * .86)} ${f(-r * .9)} 0 ${f(-r * 1.18)}C${f(r * .86)} ${f(-r * .9)} ${f(r * .78)} ${f(-r * .16)} 0 0Z`;
  let o = '';
  for (let i = 0; i < 3; i++) {
    const c = i === 1 ? sang(mau, .12) : i === 2 ? toi(mau, .07) : mau;
    o += dat(manh(bac, c, { cao, day: 1.4 })
      + `<path d="M0 ${f(-r * .08)}V${f(-r * .96)}M0 ${f(-r * .34)}L${f(-r * .3)} ${f(-r * .62)}M0 ${f(-r * .5)}L${f(r * .3)} ${f(-r * .76)}" fill="none" stroke="${sang(c, .38)}" stroke-width="${f(Math.max(.8, r * .045))}" stroke-linecap="round"/>`, 0, 0, i * 120);
  }
  for (let i = 0; i < 3; i++) { const a = (i * 120 + 60) * RAD; o += `<path d="${tronD(Math.cos(a) * r * .17, Math.sin(a) * r * .17, r * .11)}" fill="#fff3cf" stroke="#b98a3a" stroke-width=".8"/>`; }
  return dat(o, x, y, goc);
}

// Khóm hoa giấy: lá làm nền, hoa chồng lên
export function khomGiay(x, y, rx, ry, P, n, { hoa = 14, la: soLa = 12, r = 22 } = {}) {
  let o = '';
  for (let i = 0; i < soLa; i++) {
    const a = n.khoang(0, 360), px = x + Math.cos(a * RAD) * rx * n.khoang(.5, 1), py = y + Math.sin(a * RAD) * ry * n.khoang(.5, 1);
    o += la(px, py, a + n.khoang(-40, 40), r * n.khoang(1.5, 2.2), n.chon(P.la));
  }
  const ds = Array.from({ length: hoa }, (_, i) => {
    const a = i * 2.39996, k = Math.sqrt((i + .5) / hoa);
    return [x + Math.cos(a) * rx * k * .92 + n.khoang(-8, 8), y + Math.sin(a) * ry * k * .92 + n.khoang(-8, 8)];
  }).sort((p, q) => p[1] - q[1]);
  for (const [px, py] of ds) o += hoaGiay(px, py, r * n.khoang(.78, 1.16), n.chon(P.bac), n.khoang(0, 120), n() > .72 ? 2 : 1);
  return o;
}

/* ---------- Hoa sứ năm cánh ---------- */
export function hoaSu(x, y, r, goc = 0) {
  const canh = `M0 0C${f(-r * .5)} ${f(-r * .3)} ${f(-r * .62)} ${f(-r * 1.02)} ${f(r * .02)} ${f(-r)}C${f(r * .66)} ${f(-r * .96)} ${f(r * .5)} ${f(-r * .26)} 0 0Z`;
  let o = '';
  for (let i = 0; i < 5; i++) o += dat(manh(canh, '#fdf8ea', { cao: 1, day: 1.2, mep: '#dccba2' }) + `<path d="M0 0Q${f(-r * .26)} ${f(-r * .26)} 0 ${f(-r * .56)}Q${f(r * .26)} ${f(-r * .26)} 0 0Z" fill="#f2bd45" opacity=".85"/>`, 0, 0, i * 72);
  return dat(o, x, y, goc);
}

/* ---------- Tờ SVG hoàn chỉnh ---------- */
export function to(w, h, ve, { hat = true } = {}) {
  grads = new Map();
  const noi = ve();
  const gr = [...grads].map(([c, id]) => `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${sang(c, .13)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${toi(c, .07)}"/></linearGradient>`).join('');
  const bong = (id, dx, dy, mo, a) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="190%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${mo}" flood-color="#4b2c16" flood-opacity="${a}"/></filter>`;
  // thớ giấy: hạt mịn nhân màu, thêm vân loang rất nhẹ
  const tho = `<filter id="tho" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values=".3 0 0 0 .845  .3 0 0 0 .845  .3 0 0 0 .84  0 0 0 0 1" result="hat"/>
    <feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="3" result="m"/>
    <feColorMatrix in="m" type="matrix" values=".07 0 0 0 .965  .07 0 0 0 .965  .07 0 0 0 .96  0 0 0 0 1" result="van"/>
    <feBlend in="hat" in2="van" mode="multiply" result="t"/>
    <feComposite in="t" in2="SourceAlpha" operator="in" result="tc"/>
    <feBlend in="tc" in2="SourceGraphic" mode="multiply"/>
  </filter>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${gr}${bong('b1', 1.5, 3, 2.4, .26)}${bong('b2', 3, 7, 6, .28)}${bong('b3', 5, 13, 12, .3)}${tho}</defs>${hat ? `<g filter="url(#tho)">${noi}</g>` : noi}</svg>`;
}

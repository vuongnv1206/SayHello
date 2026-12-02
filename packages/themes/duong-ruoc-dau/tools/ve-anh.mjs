// Chụp bản đồ, công trình, xe hoa, đèn lồng, chữ hỷ, hoa (art/*.webp) và sáu ảnh minh hoạ mẫu (images/anh1..6.jpg).
// Chạy từ gốc dự án: node packages/themes/duong-ruoc-dau/tools/ve-anh.mjs [tên ...]
// Chữ hỷ vẽ bằng phông chữ Hán có sẵn trên máy (KaiTi, SimSun) rồi chụp thành ảnh, nên thiệp không cần phông đó.
// images/xem-truoc.jpg là ảnh chụp bìa đóng ở khung 450 x 600, tỷ lệ điểm ảnh 2.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import * as H from './hoa-ve.mjs';
import { CHANG, TRAM } from '../duong.js';

const GOC = fileURLToPath(new URL('..', import.meta.url));
const f = n => Math.round(n * 10) / 10;
const RAD = Math.PI / 180;
const chuyen = (id, ds, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const toa = (id, ds, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const mo = (id, r) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r}"/></filter>`;
const bong = (id, dx, dy, r, a = .35, c = '#2a0805') => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${r}" flood-color="${c}" flood-opacity="${a}"/></filter>`;

const CHUNG = chuyen('vang', [[0, '#fff1bd'], [.28, '#e0b455'], [.5, '#a8751f'], [.74, '#f6da8c'], [1, '#b4842c']], 1, 1)
  + chuyen('vangN', [[0, '#f9e4a6'], [.5, '#cf9f42'], [1, '#8f661f']])
  + chuyen('son', [[0, '#c2362a'], [.55, '#971a17'], [1, '#620c10']])
  + toa('den', [[0, '#ff9a62'], [.35, '#e03a24'], [.75, '#a5120f'], [1, '#5c070a']], .42, .4, .66)
  + bong('s1', 0, 4, 4, .3) + bong('s2', 3, 10, 10, .42) + mo('m3', 3) + mo('m8', 8) + mo('m16', 16) + mo('m34', 34);

const svg = (w, h, noi, def = '') => [w, h, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${H.defs()}<defs>${CHUNG}${def}</defs>${noi}</svg>`];

const hy = (x, y, co, mau = 'url(#vang)', them = '') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="KaiTi, STKaiti, SimSun, serif" font-weight="700" font-size="${co}" fill="${mau}" ${them}>囍</text>`;

// Mây lành: ba cuộn nối nhau
const may = (x, y, s, mau = 'url(#vang)', day = 3, mo0 = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${mau}" stroke-width="${day / s}" stroke-linecap="round" opacity="${mo0}">`
  + `<path d="M-70 18C-92 18-90-10-68-8C-70-30-38-38-28-18C-24-48 26-48 28-16C42-34 72-24 66-2C90-4 92 20 68 20L-96 20M-58 6C-64-4-52-12-46-4C-42 2-50 8-54 3M-14-8C-22-24 8-34 14-18C18-8 4-2 0-10M44 0C42-10 56-14 58-4C59 2 52 4 50 0M-40 32L84 32"/></g>`;

/* ================= Hoa đỏ vàng ================= */
function hoa() {
  const n = H.ngauNhien(211);
  let ra = '';
  for (const [a, b, c, d, t] of [[[160, 170], [420, 40], [680, 100], 110, 'tham'], [[150, 180], [40, 420], [90, 680], 110, 'tham'], [[200, 200], [420, 190], [560, 360], 96, 'reu'], [[180, 220], [200, 420], [370, 560], 96, 'reu']]) ra += H.canhLa(a, b, c, 8, d, t, n, .34);
  ra += H.canhLa([200, 160], [330, 30], [500, 34], 7, 74, 'vang', n, .28) + H.canhLa([150, 210], [20, 300], [30, 500], 7, 74, 'vang', n, .28);
  for (const [x, y, a, d, t] of [[240, 220, 18, 220, 'tham'], [220, 250, 70, 210, 'reu'], [250, 180, -20, 190, 'reu'], [190, 260, 112, 180, 'tham'], [170, 150, 205, 130, 'reu']]) ra += H.la(x, y, a, d, t, n, .38);
  ra += H.veHoa([['mauDon', 194, 194, 156, 'do'], ['hong', 372, 126, 92, 'son'], ['mauDon', 122, 376, 96, 'ngoc'], ['hong', 320, 302, 72, 'do'], ['hoaNho', 478, 196, 42, 'ngoc'], ['hoaNho', 232, 458, 38, 'son'], ['hong', 80, 86, 62, 'ngoc']], n);
  ra += H.nu(506, 84, 62, 48, 'do', n) + H.nu(76, 508, 205, 44, 'son', n) + H.nu(432, 270, 118, 34, 'do', n) + H.veHoa([['hoaNho', 566, 70, 28, 'son'], ['hoaNho', 66, 590, 24, 'ngoc']], n);
  return svg(720, 720, ra);
}
function cum() {
  const n = H.ngauNhien(233);
  let ra = '';
  for (const s of [-1, 1]) {
    const X = x => 560 + s * x;
    ra += H.canhLa([X(80), 230], [X(300), 130], [X(520), 190], 8, 86, 'tham', n, .33);
    ra += H.canhLa([X(90), 250], [X(280), 340], [X(440), 340], 6, 80, 'reu', n, .33);
    ra += H.canhLa([X(70), 200], [X(220), 80], [X(380), 70], 7, 64, 'vang', n, .26);
    for (const [dx, y, a, d, t] of [[120, 220, -14, 160, 'tham'], [130, 270, 16, 170, 'reu'], [100, 190, -44, 120, 'reu'], [90, 300, 44, 120, 'tham']]) ra += H.la(X(dx), y, s > 0 ? a : 180 - a, d, t, n, .36);
    ra += H.nu(X(400), 230, s * 80, 36, 'do', n);
  }
  ra += H.veHoa([['mauDon', 560, 232, 128, 'do'], ['hong', 404, 262, 84, 'ngoc'], ['hong', 722, 224, 88, 'son'], ['mauDon', 668, 316, 54, 'ngoc'], ['hoaNho', 462, 148, 40, 'son'], ['hoaNho', 838, 266, 34, 'ngoc'], ['hong', 292, 226, 46, 'do'], ['hoaNho', 650, 128, 28, 'ngoc']], n);
  return svg(1120, 440, ra);
}

/* ================= Đồ trang trí ================= */
const thanDen = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g filter="url(#s2)">`
  + `<ellipse rx="104" ry="96" fill="url(#den)"/></g>`
  + [26, 54, 80].map(r => `<ellipse rx="${r}" ry="95" fill="none" stroke="#ffcf7a" stroke-width="2.4" opacity=".62"/>`).join('') + `<path d="M0-95V95" stroke="#ffcf7a" stroke-width="2.4" opacity=".62"/>`
  + `<ellipse cx="-38" cy="-34" rx="22" ry="34" transform="rotate(32 -38 -34)" fill="#fff0cf" opacity=".34" filter="url(#m8)"/>`
  + [-1, 1].map(s => `<g transform="translate(0 ${s * 97})"><rect x="-52" y="-13" width="104" height="26" rx="8" fill="url(#vang)" filter="url(#s1)"/><path d="M-44-4H44M-44 5H44" stroke="#8a5f18" stroke-width="2"/></g>`).join('')
  + `<circle r="32" fill="#8f0f10" opacity=".55"/><circle r="32" fill="none" stroke="url(#vang)" stroke-width="3.5"/>${hy(0, 2, 40)}`
  + `<path d="M0 110V132" stroke="url(#vangN)" stroke-width="6"/><circle cy="138" r="12" fill="url(#vang)"/>`
  + Array.from({ length: 17 }, (_, i) => `<path d="M${(i - 8) * 1.6} 146Q${(i - 8) * 4} 190 ${(i - 8) * 4.6} ${228 + (i % 3) * 8}" stroke="${i % 3 ? '#d9362a' : '#f0b454'}" stroke-width="2.6" fill="none"/>`).join('')
  + `<rect x="-17" y="146" width="34" height="14" rx="5" fill="url(#vang)"/></g>`;
const den = () => svg(260, 520, `<path d="M130 0V80" stroke="url(#vangN)" stroke-width="5"/><circle cx="130" cy="58" r="9" fill="url(#vang)"/>${thanDen(130, 190, 1.1)}`);

const chuHy = () => {
  let ra = `<g filter="url(#s2)"><circle cx="250" cy="250" r="228" fill="url(#vang)"/></g><circle cx="250" cy="250" r="214" fill="none" stroke="#8a5d14" stroke-width="2.5"/>`;
  for (let i = 0; i < 48; i++) ra += `<circle cx="${f(250 + 201 * Math.cos(i * 7.5 * RAD))}" cy="${f(250 + 201 * Math.sin(i * 7.5 * RAD))}" r="6" fill="#fff0b8" filter="url(#s1)"/>`;
  ra += `<circle cx="250" cy="250" r="183" fill="url(#son)"/><circle cx="250" cy="250" r="183" fill="none" stroke="#6b3f0c" stroke-width="5"/><circle cx="250" cy="250" r="166" fill="none" stroke="url(#vang)" stroke-width="4"/>`;
  ra += hy(252, 266, 262, '#3d0508', 'opacity=".55"') + hy(250, 261, 262);
  ra += `<ellipse cx="180" cy="140" rx="110" ry="60" transform="rotate(-32 180 140)" fill="#fff" opacity=".16" filter="url(#m16)"/>`;
  return svg(500, 500, ra);
};

const nenMay = () => {
  const W = 480, o = [[70, 80, .9], [320, 150, .62], [140, 300, .66], [390, 390, .86], [30, 440, .5], [250, 20, .46]];
  let ra = '';
  for (const [x, y, s] of o) for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) ra += may(x + dx, y + dy, s, '#e9c36c', 2.2);
  return svg(W, W, ra);
};

// Góc hồi văn ép vàng
const gocVang = () => svg(320, 320, `<g fill="none" stroke="url(#vang)" stroke-linecap="square">`
  + `<path stroke-width="9" d="M14 306V14H306"/><path stroke-width="3.5" d="M34 250V34H250"/>`
  + `<path stroke-width="6" d="M52 52H150V106H100V80H124M52 52V150H106V100H80V124"/>`
  + `<path stroke-width="3.5" d="M52 176C52 196 76 196 76 180C76 168 62 168 62 178M176 52C196 52 196 76 180 76C168 76 168 62 178 62"/></g>`
  + `<circle cx="52" cy="52" r="10" fill="url(#vang)"/>` + may(168, 160, .62, 'url(#vang)', 4));

/* ================= Công trình nét mực ================= */
const MUC = '#4d1a12';
const net = (d, fill = 'none', w = 3) => `<path d="${d}" fill="${fill}" stroke="${MUC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const DEF_NHA = chuyen('ngoi', [[0, '#b53a29'], [1, '#7d1c16']]) + chuyen('tuong', [[0, '#fff6e0'], [1, '#e9cf9f']]) + chuyen('go', [[0, '#a52a1e'], [1, '#6c130f']]) + chuyen('co', [[0, '#8a9a66', .9], [1, '#8a9a66', 0]]);
const nen = (cx = 200) => `<ellipse cx="${cx}" cy="306" rx="188" ry="26" fill="#7f9061" opacity=".38" filter="url(#m8)"/>`
  + Array.from({ length: 46 }, (_, i) => { const x = 18 + i * 8.1, y = 304 + (i * 7) % 15; return `<path d="M${f(x)} ${y}q-3-9-7-12M${f(x)} ${y}q1-10 5-14" stroke="#52663c" stroke-width="1.6" fill="none"/>`; }).join('');
const cauCay = (x, y, k, n) => {
  let ra = `<path d="M${x} ${y}C${x + 5 * k} ${y - 60 * k} ${x - 6 * k} ${y - 120 * k} ${x + 2 * k} ${y - 178 * k}" stroke="#6a4a2c" stroke-width="${7 * k}" fill="none" stroke-linecap="round"/>`;
  for (let i = 1; i < 11; i++) ra += `<path d="M${f(x - 4 * k)} ${f(y - i * 15 * k)}h${f(9 * k)}" stroke="#3f2a18" stroke-width="${f(1.4 * k)}"/>`;
  const X = x + 2 * k, Y = y - 178 * k;
  for (const [a, d] of [[-168, 74], [-132, 66], [-96, 52], [-58, 66], [-16, 76], [24, 52], [154, 54]]) {
    const ex = X + Math.cos(a * RAD) * d * k, ey = Y + Math.sin(a * RAD) * d * k + 26 * k, mx = X + Math.cos(a * RAD) * d * .6 * k, my = Y + Math.sin(a * RAD) * d * .7 * k - 14 * k;
    ra += `<path d="M${f(X)} ${f(Y)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}" stroke="#41592f" stroke-width="${f(2.4 * k)}" fill="none"/>`;
    for (let i = 2; i <= 9; i++) {
      const t = i / 10, px = (1 - t) ** 2 * X + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) ** 2 * Y + 2 * (1 - t) * t * my + t * t * ey;
      ra += H.la(px, py, a + 52 + t * 30, 22 * k * (1.1 - t * .5), 'reu', n, .16) + H.la(px, py, a - 52 - t * 6, 20 * k * (1.1 - t * .5), 'tham', n, .16);
    }
  }
  for (let i = 0; i < 9; i++) ra += `<ellipse cx="${f(X + (i % 3 - 1) * 8 * k)}" cy="${f(Y + (9 + Math.floor(i / 3) * 8) * k)}" rx="${f(4.6 * k)}" ry="${f(6 * k)}" fill="url(#vang)" stroke="#6b4a12" stroke-width="1"/>`;
  return ra;
};
const maiNgoi = (x0, x1, yTren, yDuoi, thut) => {
  const w = x1 - x0, g = (x0 + x1) / 2;
  let ra = net(`M${x0 - 20} ${yDuoi - 12}Q${x0 + 12} ${yDuoi - 2} ${x0 + thut} ${yTren + 8}Q${g} ${yTren - 4} ${x1 - thut} ${yTren + 8}Q${x1 - 12} ${yDuoi - 2} ${x1 + 20} ${yDuoi - 12}Q${x1 + 4} ${yDuoi + 12} ${x1 - 28} ${yDuoi + 8}Q${g} ${yDuoi + 2} ${x0 + 28} ${yDuoi + 8}Q${x0 - 4} ${yDuoi + 12} ${x0 - 20} ${yDuoi - 12}Z`, 'url(#ngoi)', 3.2);
  for (let i = 1; i < 18; i++) {
    const t = i / 18, a = x0 + thut + (w - thut * 2) * t, b = x0 + 6 + (w - 12) * t;
    ra += `<path d="M${f(a)} ${yTren + 6}Q${f((a + b) / 2 + (t - .5) * 8)} ${f((yTren + yDuoi) / 2)} ${f(b)} ${yDuoi + 3}" stroke="#f3b27a" stroke-width="2" opacity=".55" fill="none"/>`;
  }
  for (let i = 0; i <= 22; i++) { const b = x0 + 12 + (w - 24) * i / 22; ra += `<circle cx="${f(b)}" cy="${f(yDuoi + 7 - Math.sin(i / 22 * Math.PI) * 3)}" r="3.4" fill="url(#vang)" stroke="${MUC}" stroke-width="1"/>`; }
  ra += `<path d="M${x0 + thut} ${yTren + 8}C${x0 + thut - 8} ${yTren - 10} ${x0 + thut - 28} ${yTren - 6} ${x0 + thut - 30} ${yTren - 22}C${x0 + thut - 12} ${yTren - 14} ${x0 + thut + 4} ${yTren - 14} ${x0 + thut + 14} ${yTren - 1}Q${g} ${yTren - 13} ${x1 - thut - 14} ${yTren - 1}C${x1 - thut - 4} ${yTren - 14} ${x1 - thut + 12} ${yTren - 14} ${x1 - thut + 30} ${yTren - 22}C${x1 - thut + 28} ${yTren - 6} ${x1 - thut + 8} ${yTren - 10} ${x1 - thut} ${yTren + 8}Q${g} ${yTren - 2} ${x0 + thut} ${yTren + 8}Z" fill="url(#vang)" stroke="${MUC}" stroke-width="2.4"/>`;
  ra += `<circle cx="${g}" cy="${yTren - 16}" r="9" fill="url(#vang)" stroke="${MUC}" stroke-width="2"/>`;
  return ra;
};
const cuaGo = (x, y, w, h) => net(`M${x} ${y}h${w}v${h}h-${w}z`, 'url(#go)', 2.6) + `<path d="M${x + w / 2} ${y}v${h}M${x + 5} ${y + 8}h${w / 2 - 10}v${h * .4}h-${w / 2 - 10}zM${x + w / 2 + 5} ${y + 8}h${w / 2 - 10}v${h * .4}h-${w / 2 - 10}z" stroke="#f2c36e" stroke-width="1.8" fill="none"/><circle cx="${x + w / 2 - 5}" cy="${y + h * .64}" r="2.8" fill="url(#vang)"/><circle cx="${x + w / 2 + 5}" cy="${y + h * .64}" r="2.8" fill="url(#vang)"/>`;
const bac = (x, w, y) => net(`M${x} ${y}h${w}v10h-${w}zM${x - 10} ${y + 10}h${w + 20}v10h-${w + 20}z`, '#e6cda0', 2.4);
const bui = (x, y, r, n) => Array.from({ length: 26 }, () => H.la(x + n.khoang(-r, r), y + n.khoang(-r * .5, r * .3), n.khoang(180, 360), n.khoang(r * .5, r * .9), n.chon(['reu', 'tham']), n, .4)).join('') + Array.from({ length: 6 }, () => H.hoaNho(x + n.khoang(-r, r) * .8, y + n.khoang(-r * .5, r * .2), n.khoang(5, 9), n.chon(['do', 'son', 'ngoc']), n)).join('');

function nha() {
  const n = H.ngauNhien(251);
  let ra = nen() + cauCay(48, 300, 1.08, n) + cauCay(366, 300, .8, n);
  ra += net('M92 170H308V280H92Z', 'url(#tuong)');
  ra += `<path d="M95 173H305V196H95Z" fill="#7a3b1c" opacity=".28"/>`;
  for (const x of [92, 152, 242, 296]) ra += net(`M${x} 172h12v108h-12z`, 'url(#go)', 2.4);
  ra += cuaGo(174, 200, 56, 80) + cuaGo(112, 212, 34, 48) + cuaGo(260, 212, 30, 48);
  ra += net('M168 180h68v15h-68z', 'url(#go)', 2) + hy(202, 188, 17);
  ra += maiNgoi(80, 320, 112, 168, 46) + bac(84, 232, 280);
  for (const x of [134, 270]) ra += `<path d="M${x} 176v14" stroke="${MUC}" stroke-width="2"/>${thanDen(x, 204, .13)}`;
  ra += bui(88, 296, 30, n) + bui(318, 296, 32, n);
  return svg(400, 340, ra, DEF_NHA);
}
function sanh() {
  const n = H.ngauNhien(263);
  let ra = nen() + cauCay(36, 302, .72, n) + cauCay(372, 302, .94, n);
  ra += net('M112 96H288V150H112Z', 'url(#tuong)') + [130, 172, 214, 256].map(x => net(`M${x} 142V120a10 11 0 0 1 20 0v22z`, '#e9ad4e', 2)).join('');
  ra += maiNgoi(112, 288, 56, 96, 38);
  ra += net('M70 188H330V280H70Z', 'url(#tuong)') + `<path d="M73 191H327V214H73Z" fill="#7a3b1c" opacity=".28"/>`;
  for (const x of [86, 134, 236, 284]) ra += net(`M${x} 280V232a15 18 0 0 1 30 0v48z`, '#e9ad4e', 2.4) + `<path d="M${x + 15} 216v64M${x} 248h30" stroke="${MUC}" stroke-width="1.6"/>`;
  for (const x of [72, 120, 172, 218, 270, 318]) ra += net(`M${x} 190h10v90h-10z`, 'url(#go)', 2);
  ra += cuaGo(182, 220, 36, 60) + maiNgoi(66, 334, 148, 188, 40) + bac(62, 276, 280);
  for (const x of [112, 164, 236, 288]) ra += `<path d="M${x} 196v10" stroke="${MUC}" stroke-width="2"/>${thanDen(x, 218, .115)}`;
  ra += bui(66, 298, 30, n) + bui(336, 298, 30, n);
  return svg(400, 340, ra, DEF_NHA);
}
function tho() {
  const n = H.ngauNhien(277);
  let ra = nen() + cauCay(44, 302, .9, n) + cauCay(362, 302, .74, n);
  for (const [x, w] of [[84, 70], [246, 70]]) ra += net(`M${x} 180H${x + w}V280H${x}Z`, 'url(#tuong)') + net(`M${x - 8} 184L${x + w / 2} 146 ${x + w + 8} 184Z`, 'url(#ngoi)') + net(`M${x + 20} 262V222q15-26 30 0v40z`, '#e9ad4e', 2.4);
  ra += net('M150 118H250V280H150Z', 'url(#tuong)') + net('M138 124L200 54 262 124Z', 'url(#ngoi)') + net('M182 74V50l18-22 18 22v24z', 'url(#tuong)');
  ra += `<path d="M196 4h8v9h10v7h-10v18h-8V20h-10v-7h10z" fill="url(#vang)" stroke="${MUC}" stroke-width="1.6"/>`;
  ra += `<circle cx="200" cy="148" r="22" fill="#e9ad4e" stroke="${MUC}" stroke-width="2.6"/>` + [0, 45, 90, 135].map(a => `<path d="M${f(200 - 22 * Math.cos(a * RAD))} ${f(148 - 22 * Math.sin(a * RAD))}L${f(200 + 22 * Math.cos(a * RAD))} ${f(148 + 22 * Math.sin(a * RAD))}" stroke="${MUC}" stroke-width="1.6"/>`).join('') + `<circle cx="200" cy="148" r="7" fill="url(#go)"/>`;
  ra += net('M174 280V220q26-44 52 0v60z', 'url(#go)') + `<path d="M200 190V280" stroke="#f2c36e" stroke-width="2"/>` + bac(80, 240, 280) + bui(94, 298, 30, n) + bui(308, 298, 30, n);
  return svg(400, 340, ra, DEF_NHA);
}
function congHoa() {
  const n = H.ngauNhien(293);
  let ra = nen();
  ra += `<path d="M104 290V168a96 96 0 0 1 192 0V290Z" fill="url(#tuong)" opacity=".92"/>`;
  ra += `<path d="M110 290V170a90 90 0 0 1 90-90c-40 32-50 76-52 118s-16 74-38 92ZM290 290V170a90 90 0 0 0-90-90c40 32 50 76 52 118s16 74 38 92Z" fill="url(#go)" stroke="${MUC}" stroke-width="2.4"/>`;
  ra += `<circle cx="200" cy="176" r="38" fill="url(#go)" stroke="url(#vang)" stroke-width="6"/>${hy(200, 180, 50)}`;
  ra += `<path d="M168 262h64l30 40h-124z" fill="url(#go)" stroke="url(#vang)" stroke-width="3"/>`;
  const P = (a, r = 100) => [200 + r * Math.cos(a * RAD), 170 + r * Math.sin(a * RAD)];
  for (let y = 290; y > 175; y -= 11) for (const x of [100, 300]) ra += H.la(x, y, (x < 200 ? 200 : -20) + n.khoang(-40, 40), n.khoang(20, 34), 'tham', n) + H.la(x, y, (x < 200 ? -40 : 220) + n.khoang(-30, 30), n.khoang(18, 28), 'reu', n);
  for (let a = 180; a <= 360; a += 6) { const [x, y] = P(a); ra += H.la(x, y, a + 90 + n.khoang(-50, 50) + (n() > .5 ? 180 : 0), n.khoang(22, 36), n.chon(['reu', 'tham', 'vang']), n); }
  const ds = [[186, 22, 'do'], [204, 28, 'son'], [222, 19, 'ngoc'], [240, 25, 'do'], [262, 17, 'ngoc'], [284, 22, 'son'], [304, 29, 'do'], [322, 20, 'ngoc'], [340, 26, 'do'], [356, 19, 'son']].map(([a, r, m], i) => { const [x, y] = P(a, 100 + (i % 2 ? 6 : -4)); return ['mauDon', x, y, r, m]; });
  ds.push(['mauDon', 100, 214, 20, 'son'], ['mauDon', 300, 232, 22, 'do'], ['hong', 104, 262, 16, 'ngoc'], ['hong', 298, 276, 15, 'son']);
  ra += H.veHoa(ds, n);
  for (const x of [60, 340]) ra += `<path d="M${x < 200 ? 100 : 300} 190L${x} 200V214" stroke="${MUC}" stroke-width="2.4" fill="none"/>${thanDen(x, 232, .19)}`;
  ra += bui(96, 298, 30, n) + bui(306, 298, 30, n);
  return svg(400, 340, ra, DEF_NHA);
}

// Xe hoa nhìn từ trên, đầu xe hướng lên
function xe() {
  const n = H.ngauNhien(307);
  const def = chuyen('son-xe', [[0, '#5b0c10'], [.2, '#a81d1b'], [.5, '#d0402f'], [.8, '#a81d1b'], [1, '#52090d']], 1, 0) + chuyen('kinh', [[0, '#d7ece8'], [.5, '#6f9693'], [1, '#2f4a4b']]) + chuyen('noc', [[0, '#e6d5ae'], [.45, '#fffaea'], [1, '#d9c394']], 1, 0);
  let ra = `<ellipse cx="118" cy="214" rx="96" ry="184" fill="#2a0a06" opacity=".34" filter="url(#m8)"/>`;
  for (const [x, y] of [[26, 98], [164, 98], [26, 292], [164, 292]]) ra += `<rect x="${x}" y="${y}" width="30" height="58" rx="13" fill="#1d1210"/>`;
  ra += `<path d="M110 14C156 14 176 38 178 86L182 150C186 190 184 250 178 292L176 344C170 378 150 390 110 390S50 378 44 344L42 292C36 250 34 190 38 150L42 86C44 38 64 14 110 14Z" fill="url(#son-xe)" stroke="url(#vang)" stroke-width="4"/>`;
  ra += `<path d="M62 150Q110 128 158 150L148 190Q110 178 72 190Z" fill="url(#kinh)" stroke="#fff3cf" stroke-width="2.5"/><path d="M70 290Q110 280 150 290L158 322Q110 338 62 322Z" fill="url(#kinh)" stroke="#fff3cf" stroke-width="2.5"/>`;
  ra += `<rect x="66" y="186" width="88" height="112" rx="26" fill="url(#noc)" stroke="url(#vang)" stroke-width="3" filter="url(#s1)"/>`;
  ra += `<path d="M50 190l16 4v94l-16 6ZM170 190l-16 4v94l16 6Z" fill="url(#kinh)"/>`;
  for (const s of [-1, 1]) ra += `<ellipse cx="${110 + s * 76}" cy="160" rx="15" ry="9" fill="#7a1214" stroke="url(#vang)" stroke-width="2.5"/><ellipse cx="${110 + s * 40}" cy="30" rx="15" ry="8" fill="#fff3c4" stroke="#a8791f" stroke-width="2"/>`;
  ra += `<path d="M110 118C84 96 68 66 62 34M110 118c26-22 42-52 48-84" stroke="#fff4de" stroke-width="9" fill="none" opacity=".95"/><path d="M110 118C84 96 68 66 62 34M110 118c26-22 42-52 48-84" stroke="url(#vang)" stroke-width="2.4" fill="none"/>`;
  for (let a = 0; a < 360; a += 40) ra += H.la(110, 100, a, n.khoang(38, 52), n.chon(['reu', 'tham']), n, .38);
  ra += H.veHoa([['mauDon', 110, 98, 30, 'ngoc'], ['hong', 82, 112, 19, 'do'], ['hong', 138, 82, 19, 'son'], ['hoaNho', 132, 124, 14, 'ngoc'], ['hoaNho', 86, 76, 13, 'ngoc']], n);
  ra += H.veHoa([['hong', 110, 356, 17, 'ngoc'], ['hoaNho', 86, 350, 11, 'do'], ['hoaNho', 134, 350, 11, 'son']], n) + hy(110, 244, 54, '#a81d1b');
  return svg(220, 404, ra, def);
}

/* ================= Bản đồ 900 x 1560 ================= */
function banDo() {
  const n = H.ngauNhien(331), W = 900, Hh = 1560;
  const def = toa('giayD', [[0, '#fbf1da'], [.62, '#f3e1bc'], [1, '#d6b478']], .5, .46, .72) + chuyen('nuoc', [[0, '#b9ccb9'], [1, '#93b0a3']]) + chuyen('nui', [[0, '#6f8469', .72], [1, '#6f8469', 0]]) + chuyen('nuiX', [[0, '#a7b49a', .6], [1, '#a7b49a', 0]]) + DEF_NHA
    + `<filter id="soi" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62 .74" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 .42  0 0 0 0 .27  0 0 0 0 .12  0 0 0 .42 -.17"/></filter>`
    + `<filter id="o" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="4" seed="21"/><feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .34  0 0 0 0 .1  0 0 0 .62 -.26"/></filter>`;
  let ra = `<rect width="${W}" height="${Hh}" fill="url(#giayD)"/><rect width="${W}" height="${Hh}" filter="url(#o)"/><rect width="${W}" height="${Hh}" filter="url(#soi)"/>`;
  // núi thuỷ mặc
  const nui = (d, fill, vien = true) => `<path d="${d}" fill="url(#${fill})"/>${vien ? `<path d="${d.replace(/L[^L]*Z$/, '')}" fill="none" stroke="#51664f" stroke-width="1.6" opacity=".6"/>` : ''}`;
  ra += `<g>${nui('M40 330C90 300 120 230 170 236C205 240 215 280 250 268C290 254 305 196 350 204C400 214 410 290 460 296C500 300 520 262 560 276L600 330L600 400L40 400Z', 'nuiX')}${nui('M40 370C80 360 110 300 150 304C190 308 195 340 240 336C285 332 300 284 340 292C380 300 400 350 470 362L470 420L40 420Z', 'nui')}`
    + `${nui('M520 400C570 390 600 340 640 344C672 348 680 370 710 362C750 352 770 318 805 328C830 336 840 360 862 356L862 450L520 450Z', 'nuiX')}</g>`;
  // ruộng
  const ruong = (x, y, cot, hang) => { let o = ''; for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) { const X = x + i * 24 + (j % 2) * 10, Y = y + j * 17; o += `<path d="M${X} ${Y}q-3-7-6-9M${X} ${Y}v-11M${X} ${Y}q3-7 6-9"/>`; } return `<g stroke="#7c8b52" stroke-width="1.7" fill="none" opacity=".72">${o}</g>`; };
  ra += ruong(76, 520, 6, 7) + ruong(690, 940, 6, 8) + ruong(90, 1120, 3, 3) + ruong(380, 1400, 9, 4) + ruong(366, 540, 5, 3);
  // sông
  const song = 'M-30 668C150 662 250 716 380 748C480 774 520 796 590 816C690 846 780 900 930 872';
  ra += `<g fill="none" stroke-linecap="round"><path d="${song}" stroke="#7d6a42" stroke-width="86" opacity=".28"/><path d="${song}" stroke="url(#nuoc)" stroke-width="76"/>`
    + [-27, -12, 5, 21].map((d, i) => `<path d="${song}" transform="translate(0 ${d})" stroke="${i % 2 ? '#f6efd8' : '#5f8076'}" stroke-width="1.7" stroke-dasharray="${40 + i * 17} ${14 + i * 9}" opacity=".78"/>`).join('') + '</g>';
  const thuyen = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${net('M-52 0Q0 14 52 0Q36 26 0 26T-52 0Z', '#8a4a24', 2.6)}${net('M-22 3Q-18-22 4-22T28 4Z', '#e9cf9f', 2.4)}<path d="M-22 3Q-6-8 4-22M4-22Q12-6 28 4" stroke="${MUC}" stroke-width="1.4" fill="none"/><path d="M-70 30q18 6 36 0t36 0 36 0 36 0" stroke="#4f7268" stroke-width="2" fill="none"/></g>`;
  ra += thuyen(180, 686, .8) + thuyen(790, 872, .7);
  // đường
  const duong = `M${CHANG[0][0].join(' ')}` + CHANG.map(c => `C${c.slice(1).map(p => p.join(' ')).join(' ')}`).join('');
  ra += `<g fill="none" stroke-linecap="round"><path d="${duong}" stroke="#4a2a12" stroke-width="50" opacity=".16" filter="url(#m8)"/><path d="${duong}" stroke="#8a5a2c" stroke-width="44"/><path d="${duong}" stroke="#fff3d6" stroke-width="37"/><path d="${duong}" stroke="#d9b878" stroke-width="25" opacity=".55"/><path d="${duong}" stroke="#96622f" stroke-width="3" stroke-dasharray="4 16"/></g>`;
  // cầu qua sông, theo hướng đường
  const bz = (c, t) => [0, 1].map(k => (1 - t) ** 3 * c[0][k] + 3 * (1 - t) ** 2 * t * c[1][k] + 3 * (1 - t) * t * t * c[2][k] + t ** 3 * c[3][k]);
  const A = bz(CHANG[2], .38), B = bz(CHANG[2], .66), g = Math.atan2(B[1] - A[1], B[0] - A[0]) / RAD, L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  ra += `<g transform="translate(${f(A[0])} ${f(A[1])}) rotate(${f(g)})">` + [-1, 1].map(s => net(`M-8 ${s * 24}Q${f(L / 2)} ${s * 38} ${f(L + 8)} ${s * 24}L${f(L + 8)} ${s * 33}Q${f(L / 2)} ${s * 48} -8 ${s * 33}Z`, '#a52a1e', 2.4) + Array.from({ length: 7 }, (_, i) => { const t = i / 6, x = -8 + (L + 16) * t, y = s * (28.5 + Math.sin(t * Math.PI) * 7); return `<circle cx="${f(x)}" cy="${f(y)}" r="6.5" fill="url(#vang)" stroke="${MUC}" stroke-width="1.6"/>`; }).join('')).join('') + '</g>';
  // đầm sen
  ra += `<ellipse cx="228" cy="1296" rx="150" ry="72" fill="url(#nuoc)" opacity=".85"/><ellipse cx="228" cy="1296" rx="150" ry="72" fill="none" stroke="#5f8076" stroke-width="2"/><ellipse cx="228" cy="1296" rx="126" ry="56" fill="none" stroke="#f6efd8" stroke-width="1.6" stroke-dasharray="46 22"/>`;
  for (const [x, y, r] of [[150, 1284, 30], [196, 1332, 24], [296, 1322, 34], [326, 1274, 20], [246, 1256, 18]]) ra += `<path d="M${x} ${y}L${x + r} ${y - r * .1}A${r} ${r * .5} 0 1 1 ${x + r * .86} ${y - r * .28}Z" fill="#6f8c52" stroke="#3d5730" stroke-width="1.8"/>`;
  for (const [x, y, r] of [[222, 1286, 24], [112, 1316, 15], [272, 1346, 13]]) ra += [-56, -28, 56, 28, 0].map(a => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 4C${-r * .6} ${-r * .4} ${-r * .24} ${-r * 1.2} 0 ${-r * 1.5}C${r * .24} ${-r * 1.2} ${r * .6} ${-r * .4} 0 4Z" fill="url(#g-phan-0)" stroke="#a8454a" stroke-width="1.4"/>`).join('');
  // cây
  const thong = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-26" stroke="#5a3a20" stroke-width="6"/>${[[-20, 34], [-42, 28], [-62, 21], [-80, 13]].map(([dy, r]) => net(`M${-r} ${dy}Q0 ${dy - 6} ${r} ${dy}L0 ${dy - 36}Z`, '#5b7348', 1.8)).join('')}</g>`;
  for (const [x, y, k] of [[470, 470, .9], [504, 486, .7], [440, 494, .62], [800, 560, .72], [830, 580, .9], [72, 990, .8], [100, 1014, .62], [826, 1250, .76], [440, 900, .66], [470, 916, .86], [410, 1150, .7], [720, 1400, .82], [750, 1424, .6], [100, 1420, .7]]) ra += thong(x, y, k);
  for (const [x, y, k] of [[430, 660, .66], [800, 760, .74], [70, 880, .6], [820, 1130, .8], [392, 1290, .7], [92, 1490, .62], [800, 1490, .56], [520, 1100, .52]]) ra += cauCay(x, y, k, n);
  for (const [x, y, r] of [[480, 560, 24], [130, 480, 20], [770, 710, 22], [360, 880, 24], [420, 1040, 20], [800, 1050, 26], [490, 1360, 28], [650, 1480, 22], [160, 1450, 30], [320, 1470, 18], [560, 940, 22], [110, 860, 16]]) ra += bui(x, y, r, n);
  for (const [x, y, s] of [[150, 255, .66], [610, 480, .5], [770, 1000, .56], [120, 1190, .42], [560, 1440, .55], [380, 330, .44]]) ra += may(x, y, s, '#a97726', 2.6, .8);
  ra += `<path d="M560 300q14-16 24 0q10-16 24 0M626 332q9-10 16 0q7-10 16 0M520 336q7-8 12 0q5-8 12 0" stroke="${MUC}" stroke-width="2.2" fill="none"/>`;
  // la bàn
  ra += `<g transform="translate(768 244)"><circle r="60" fill="#f9edd0" stroke="#8a231b" stroke-width="3"/><circle r="50" fill="none" stroke="url(#vang)" stroke-width="3"/>` + Array.from({ length: 24 }, (_, i) => `<path d="M0-50V-44" transform="rotate(${i * 15})" stroke="${MUC}" stroke-width="1.6"/>`).join('')
    + [45, 135, 225, 315].map(a => `<path transform="rotate(${a})" d="M0-40L7-7 0 0-7-7Z" fill="url(#vang)" stroke="${MUC}" stroke-width="1"/>`).join('') + [0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M0-70L11-11 0 0Z" fill="#a5241c"/><path transform="rotate(${a})" d="M0-70L-11-11 0 0Z" fill="#fff3d6" stroke="#a5241c" stroke-width="1.4"/>`).join('') + `<circle r="8" fill="url(#vang)" stroke="${MUC}" stroke-width="1.6"/></g>`;
  // khung và góc
  ra += `<rect x="22" y="22" width="${W - 44}" height="${Hh - 44}" fill="none" stroke="#8f1f19" stroke-width="9"/><rect x="38" y="38" width="${W - 76}" height="${Hh - 76}" fill="none" stroke="url(#vang)" stroke-width="3.5"/><rect x="45" y="45" width="${W - 90}" height="${Hh - 90}" fill="none" stroke="#8f1f19" stroke-width="1.4"/>`;
  for (const [x, y, a, b] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, Hh - 22, 1, -1], [W - 22, Hh - 22, -1, -1]]) ra += `<g transform="translate(${x} ${y}) scale(${a} ${b})"><path d="M-5-5H78V30H30V78H-5Z" fill="#8f1f19"/><path d="M8 8H66V18H18V66H8ZM28 28H52V52H28ZM36 36H44V44H36Z" fill="none" stroke="url(#vang)" stroke-width="3.4"/></g>`;
  // dải đề tên (chữ do thiệp đặt lên)
  ra += `<g filter="url(#s1)"><path d="M214 66H686L716 112 686 158H214L184 112Z" fill="#8f1f19"/></g><path d="M224 76H676L700 112 676 148H224L200 112Z" fill="none" stroke="url(#vang)" stroke-width="3"/>` + may(150, 112, .46, '#8f1f19', 3) + `<g transform="scale(-1 1) translate(-900 0)">${may(150, 112, .46, '#8f1f19', 3)}</g>`;
  // ấn đỏ
  ra += `<g transform="translate(786 1352) rotate(-6)" opacity=".92"><rect x="-38" y="-38" width="76" height="76" rx="9" fill="#a5241c"/><rect x="-31" y="-31" width="62" height="62" rx="5" fill="none" stroke="#f6dfb0" stroke-width="2"/>${hy(0, 3, 52, '#f9e8c0')}</g>`;
  ra += `<rect width="${W}" height="${Hh}" fill="url(#vienToi)"/>`;
  return svg(W, Hh, ra, def + toa('vienToi', [[.62, '#6b3f12', 0], [1, '#6b3f12', .3]], .5, .5, .72));
}

/* ================= Ảnh minh hoạ mẫu 900 x 1200 ================= */
const AW = 900, AH = 1200;
const hat = `<filter id="hat" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="6"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .4  0 0 0 0 .3  0 0 0 .34 -.15"/></filter>`;
const khung = (def, noi) => svg(AW, AH, `${noi}<rect width="${AW}" height="${AH}" fill="url(#vien)"/><rect width="${AW}" height="${AH}" filter="url(#hat)"/>`, hat + toa('vien', [[.58, '#1c0503', 0], [1, '#1c0503', .46]], .5, .45, .76) + toa('sang', [[0, '#ffd9a0', .9], [1, '#ffd9a0', 0]]) + def);
const dom = (n, so, vung, mau, rMin, rMax, a = .6) => Array.from({ length: so }, () => `<circle cx="${f(n.khoang(vung[0], vung[2]))}" cy="${f(n.khoang(vung[1], vung[3]))}" r="${f(n.khoang(rMin, rMax))}" fill="${n.chon(mau)}" opacity="${n.khoang(a * .3, a).toFixed(2)}"/>`).join('');
const laMo = (n, so, vung, dai, tone) => Array.from({ length: so }, () => H.la(n.khoang(vung[0], vung[2]), n.khoang(vung[1], vung[3]), n.khoang(0, 360), n.khoang(dai * .6, dai * 1.4), n.chon(tone), n, .45)).join('');
const nhan = (x, y, rx, ry, goc, day) => `<g transform="translate(${x} ${y}) rotate(${goc})"><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#6d480e" stroke-width="${day}"/><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="url(#vang)" stroke-width="${day * .82}"/><ellipse cy="${-day * .12}" rx="${rx - day * .12}" ry="${ry - day * .12}" fill="none" stroke="#fff6cf" stroke-width="${day * .2}" stroke-linecap="round" stroke-dasharray="${rx * 1.3} ${rx * .5} ${rx * .35} ${rx * 4}"/></g>`;
const lua = (ds) => `<g filter="url(#m34)">${ds.map(([a, b, c, d, e, g2, m, w, o = .85]) => `<path d="M${a} ${b}Q${c} ${d} ${e} ${g2}" stroke="${m}" stroke-width="${w}" fill="none" opacity="${o}"/>`).join('')}</g>`;

function anh1() {
  const n = H.ngauNhien(401);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#son)"/>`;
  for (let x = 0; x < AW; x += 300) for (let y = 40; y < AH; y += 250) ra += may(x + 90 + (y % 500 ? 150 : 0), y, 1, '#e8bd62', 2.4, .2);
  ra += `<ellipse cx="450" cy="470" rx="470" ry="500" fill="url(#sang)" opacity=".62"/>`;
  ra += `<circle cx="450" cy="470" r="292" fill="none" stroke="url(#vang)" stroke-width="16" filter="url(#s2)"/><circle cx="450" cy="470" r="266" fill="none" stroke="url(#vang)" stroke-width="4"/>`;
  for (let i = 0; i < 60; i++) ra += `<circle cx="${f(450 + 279 * Math.cos(i * 6 * RAD))}" cy="${f(470 + 279 * Math.sin(i * 6 * RAD))}" r="3.4" fill="#ffeab0"/>`;
  ra += hy(456, 502, 330, '#2a0305', 'opacity=".45" filter="url(#m8)"') + hy(450, 492, 330);
  ra += `<g filter="url(#m8)" opacity=".8">${thanDen(90, 150, .44)}${thanDen(836, 232, .36)}</g><path d="M180 0V70M716 0V30" stroke="url(#vangN)" stroke-width="4"/>${thanDen(180, 160, .7)}${thanDen(716, 112, .62)}`;
  ra += `<g filter="url(#m3)">${dom(n, 90, [40, 40, 860, 900], ['#ffe9a8', '#ffd27a', '#fff6d6'], 2, 9, .85)}</g>`;
  for (let a = -180; a <= 0; a += 20) ra += H.canhLa([450 + Math.cos(a * RAD) * 90, 1050], [450 + Math.cos(a * RAD) * 330, 960 + Math.sin(a * RAD) * 90], [450 + Math.cos(a * RAD) * 470, 940 + Math.sin(a * RAD) * 170], 7, 112, n.chon(['tham', 'reu', 'tham']), n);
  ra += H.canhLa([450, 960], [240, 800], [90, 800], 8, 80, 'vang', n, .26) + H.canhLa([450, 960], [660, 800], [820, 790], 8, 80, 'vang', n, .26);
  ra += H.veHoa([['mauDon', 450, 1010, 190, 'do'], ['mauDon', 214, 1060, 150, 'ngoc'], ['hong', 690, 1046, 156, 'son'], ['hong', 310, 912, 94, 'son'], ['mauDon', 614, 892, 100, 'ngoc'], ['mauDon', 840, 1130, 130, 'do'], ['hong', 60, 1150, 130, 'do'], ['mauDon', 560, 1170, 140, 'son'], ['hong', 330, 1180, 120, 'do'], ['hoaNho', 166, 906, 50, 'son'], ['hoaNho', 758, 910, 46, 'ngoc']], n);
  return khung('', ra);
}

// Mâm quả: ba tầng quả sơn son thếp vàng
function qua(x, y, rx, h) {
  let ra = `<ellipse cx="${x + 16}" cy="${y + h + 12}" rx="${rx * 1.04}" ry="${rx * .26}" fill="#1c0302" opacity=".42" filter="url(#m16)"/>`;
  ra += `<path d="M${x - rx} ${y}V${y + h - rx * .1}A${rx} ${rx * .26} 0 0 0 ${x + rx} ${y + h - rx * .1}V${y}Z" fill="url(#quaThan)"/>`;
  for (const [d, w] of [[16, 9], [34, 3], [h - rx * .1 - 16, 9], [h - rx * .1 - 34, 3]]) ra += `<path d="M${x - rx} ${y + d}A${rx} ${rx * .26} 0 0 0 ${x + rx} ${y + d}" fill="none" stroke="url(#vang)" stroke-width="${w}"/>`;
  ra += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .26}" fill="url(#quaNap)" stroke="url(#vang)" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="${rx * .8}" ry="${rx * .2}" fill="none" stroke="url(#vang)" stroke-width="2.6"/>`;
  ra += `<circle cx="${x}" cy="${y + rx * .26 + (h - rx * .36) * .46}" r="${h * .24}" fill="#7a0b0d" stroke="url(#vang)" stroke-width="4"/>${hy(x, y + rx * .26 + (h - rx * .36) * .46 + 4, h * .34)}`;
  return ra;
}
function anh2() {
  const n = H.ngauNhien(419);
  const def = chuyen('quaThan', [[0, '#4d0609'], [.22, '#b72a20'], [.34, '#e2604a'], [.5, '#a81c18'], [1, '#3a0406']], 1, 0) + toa('quaNap', [[0, '#d8503c'], [.6, '#a31a16'], [1, '#6c0a0c']], .38, .3, .7) + chuyen('phong2', [[0, '#e9d5ab'], [.6, '#d7b47e'], [1, '#a97c4a']]) + chuyen('ban', [[0, '#7c1215'], [1, '#3d0608']]) + toa('trau', [[0, '#8fb45a'], [.6, '#51772f'], [1, '#2c4a1c']], .4, .3, .75);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#phong2)"/><ellipse cx="300" cy="260" rx="460" ry="420" fill="url(#sang)"/>`;
  ra += `<g filter="url(#m16)" opacity=".8">${laMo(n, 30, [-80, -60, 240, 340], 150, ['reu', 'tham'])}${H.veHoa([['mauDon', 820, 170, 150, 'do'], ['hong', 700, 40, 100, 'son']], n)}</g>`;
  ra += `<g filter="url(#m3)">${dom(n, 50, [40, 40, 860, 500], ['#fff4d0', '#ffe2a0'], 3, 14, .75)}</g>`;
  ra += `<path d="M-30 850Q450 780 930 850V1200H-30Z" fill="url(#ban)"/>` + lua([[-60, 900, 220, 1000, 400, 1210, '#c53a30', 56, .6], [260, 860, 520, 960, 960, 920, '#d9564a', 44, .5], [420, 1220, 640, 1000, 960, 1100, '#26030a', 70, .7]]);
  ra += `<g filter="url(#s2)">${qua(450, 780, 270, 150)}</g>` + `<g filter="url(#s2)">${qua(450, 610, 220, 140)}</g>` + `<g filter="url(#s2)">${qua(450, 462, 172, 126)}</g>`;
  ra += `<ellipse cx="450" cy="448" rx="66" ry="20" fill="url(#vang)"/><circle cx="450" cy="420" r="30" fill="url(#vang)" filter="url(#s1)"/><circle cx="440" cy="410" r="9" fill="#fff7d6"/>`;
  // trầu và cau
  for (const [x, y, a, d] of [[190, 1010, 190, 200], [250, 1080, 128, 190], [300, 1020, 150, 150], [190, 960, 232, 160]]) ra += `<g transform="translate(${x} ${y}) rotate(${a}) scale(${d / 100})" filter="url(#sd2)"><path d="M0 0C6-34 46-52 62-30C76-12 92-4 108 0C92 6 76 14 62 32C46 54 6 34 0 0Z" fill="url(#trau)" stroke="#2b461a" stroke-width="1.2"/><path d="M0 0H96M14 0Q30-20 52-30M30 0Q48-14 70-16M14 0Q30 20 52 30M30 0Q48 14 70 17" stroke="#cfe09a" stroke-width="1" fill="none" opacity=".75"/></g>`;
  ra += `<path d="M690 930Q720 1000 700 1040" stroke="#6d8a34" stroke-width="12" fill="none"/>`;
  for (const [x, y] of [[664, 1014], [720, 996], [764, 1044], [640, 1068], [702, 1062], [740, 1104], [668, 1120]]) ra += `<g filter="url(#sd2)"><ellipse cx="${x}" cy="${y}" rx="34" ry="44" fill="url(#trau)" stroke="#33521f" stroke-width="2"/><path d="M${x - 24} ${y - 28}Q${x} ${y - 52} ${x + 24} ${y - 28}Q${x} ${y - 36} ${x - 24} ${y - 28}Z" fill="#c9a44c"/><ellipse cx="${x - 10}" cy="${y - 10}" rx="7" ry="14" fill="#e8f3b8" opacity=".55"/></g>`;
  ra += H.canhLa([140, 860], [60, 760], [30, 660], 5, 90, 'tham', n) + H.veHoa([['mauDon', 130, 880, 100, 'ngoc'], ['hong', 800, 880, 92, 'son'], ['hoaNho', 228, 842, 40, 'do'], ['hoaNho', 740, 806, 34, 'ngoc']], n);
  return khung(def, ra);
}
function anh3() {
  const n = H.ngauNhien(433);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#son)"/>` + lua([[-100, 200, 420, 520, 1000, 260, '#d8483a', 110, .8], [-100, 420, 300, 760, 1000, 620, '#4a0508', 90, .75], [-100, 580, 420, 900, 1000, 780, '#e0604c', 110, .75], [-100, 880, 460, 1080, 1000, 1000, '#4a0508', 90, .7], [-100, 60, 420, 260, 1000, 40, '#6a080c', 90, .8], [-100, 1060, 380, 1240, 1000, 1180, '#cf3f33', 80, .7]]);
  ra += `<ellipse cx="400" cy="520" rx="420" ry="420" fill="url(#sang)" opacity=".55"/>`;
  ra += H.canhLa([250, 330], [90, 270], [10, 90], 7, 130, 'tham', n) + H.canhLa([280, 300], [420, 120], [640, 110], 8, 96, 'vang', n, .26) + H.canhLa([700, 930], [780, 760], [940, 700], 6, 130, 'tham', n);
  ra += H.veHoa([['mauDon', 190, 300, 200, 'ngoc'], ['hong', 420, 190, 110, 'son'], ['hong', 74, 520, 96, 'do'], ['mauDon', 780, 960, 220, 'do'], ['hong', 560, 1100, 120, 'ngoc'], ['hoaNho', 384, 372, 48, 'do'], ['hoaNho', 690, 760, 52, 'ngoc']], n);
  ra += `<ellipse cx="505" cy="700" rx="210" ry="64" fill="#1c0203" opacity=".55" filter="url(#m16)"/>` + nhan(412, 630, 118, 96, -14, 32) + nhan(558, 668, 104, 84, 20, 28);
  ra += `<path d="M356 546L378 520 402 546 380 574Z" fill="#fff" filter="url(#s1)"/><path d="M356 546H402M378 520L372 546 380 574 390 546Z" stroke="#cfe6f2" stroke-width="1.6" fill="none"/>`;
  ra += `<g filter="url(#m3)">${dom(n, 46, [120, 380, 840, 900], ['#ffeab0', '#ffffff'], 1.5, 6, .85)}</g>`;
  return khung('', ra);
}
// Áo dài gấm: thân, cổ đứng, nẹp và khuy vàng
function aoDai(mau, dam, sang, hoaTiet, them) {
  const than = 'M326 262C250 320 120 330 56 436C10 510-6 760-40 1200H940C906 760 890 510 844 436C780 330 650 320 574 262C540 300 360 300 326 262Z';
  let ra = `<path d="${than}" fill="url(#ao)" filter="url(#s2)"/><clipPath id="vungAo"><path d="${than}"/></clipPath><g clip-path="url(#vungAo)">${hoaTiet}</g>`;
  ra += `<g filter="url(#m16)" opacity=".62"><path d="M210 470Q150 800 150 1200M690 470Q760 800 748 1200" stroke="${dam}" stroke-width="42" fill="none"/><path d="M300 430Q262 760 280 1200M600 430Q650 760 622 1200" stroke="${sang}" stroke-width="26" fill="none" opacity=".6"/></g>`;
  // cổ đứng
  ra += `<path d="M330 268C336 190 370 168 450 168S564 190 570 268C540 306 360 306 330 268Z" fill="${dam}"/><path d="M344 250C350 196 384 184 450 184S550 196 556 250C524 278 376 278 344 250Z" fill="#f6e3c2"/><path d="M330 268C360 306 440 300 450 296C460 300 540 306 570 268L566 214C548 258 484 272 450 272S352 258 334 214Z" fill="${mau}" stroke="url(#vang)" stroke-width="6"/>`;
  ra += `<path d="M450 276C470 330 540 360 640 372C700 384 742 420 770 470" stroke="url(#vang)" stroke-width="6" fill="none"/>`;
  for (const [x, y] of [[452, 292], [520, 342], [612, 368], [704, 394]]) ra += `<g filter="url(#s1)"><path d="M${x - 24} ${y}h48" stroke="url(#vang)" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="12" fill="url(#vang)"/><circle cx="${x - 3}" cy="${y - 4}" r="3.4" fill="#fff7d4"/></g>`;
  return ra + them;
}
function anh4() {
  const n = H.ngauNhien(449);
  const def = chuyen('phong4', [[0, '#e8d3a8'], [1, '#a6804c']]) + chuyen('ao', [[0, '#52684a'], [.45, '#31472f'], [1, '#162516']], 1, 1);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#phong4)"/><ellipse cx="260" cy="180" rx="440" ry="400" fill="url(#sang)"/>`;
  ra += `<g filter="url(#m34)" opacity=".75">${H.veHoa([['mauDon', 60, 200, 150, 'do'], ['mauDon', 850, 130, 130, 'son']], n)}${laMo(n, 20, [640, -40, 960, 360], 140, ['reu', 'tham'])}</g><g filter="url(#m3)">${dom(n, 40, [30, 30, 870, 380], ['#fff2c8', '#ffdf98'], 3, 14, .7)}</g>`;
  let ht = '';
  for (let y = 360, h = 0; y < 1230; y += 118, h++) for (let x = (h % 2) * 70 - 20; x < 960; x += 140) {
    ht += `<g transform="translate(${x} ${y})" fill="none" stroke="#d9b765" opacity=".5"><circle r="40" stroke-width="3"/><circle r="31" stroke-width="1.4" stroke-dasharray="4 5"/><path stroke-width="3" d="M-18-20H18M-22-8H22M-14 4H14M-20 16H20M0-27V24M-14 24H14M-10-14V-2M10-14V-2"/></g>`;
    ht += may(x + 70, y + 58, .4, '#c9a553', 2, .36);
  }
  let them = H.canhLa([664, 640], [740, 520], [724, 440], 5, 70, 'reu', n) + H.canhLa([660, 646], [570, 580], [560, 500], 4, 66, 'vang', n, .28) + H.canhLa([670, 646], [770, 640], [816, 560], 3, 64, 'tham', n);
  them += `<path d="M664 630L636 760" stroke="#41592f" stroke-width="11" stroke-linecap="round"/><path d="M634 668l44 18-8 30-42-18Z" fill="url(#vang)"/>` + H.veHoa([['mauDon', 662, 576, 84, 'do'], ['hoaNho', 724, 512, 32, 'ngoc'], ['hoaNho', 590, 624, 28, 'ngoc']], n) + H.nu(626, 508, -26, 40, 'son', n);
  ra += aoDai('#33492f', '#122013', '#8fa878', ht, them);
  return khung(def, ra);
}
function anh5() {
  const n = H.ngauNhien(461);
  const def = chuyen('phong5', [[0, '#f4e3c0'], [1, '#c99d68']]) + chuyen('ao', [[0, '#d8432f'], [.45, '#a81a18'], [1, '#620a0e']], 1, 1);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#phong5)"/><ellipse cx="640" cy="180" rx="440" ry="400" fill="url(#sang)"/>`;
  ra += `<g filter="url(#m34)" opacity=".75">${H.veHoa([['mauDon', 860, 210, 150, 'do'], ['mauDon', 40, 110, 130, 'ngoc']], n)}${laMo(n, 20, [-60, -40, 240, 360], 140, ['reu', 'tham'])}</g><g filter="url(#m3)">${dom(n, 40, [30, 30, 870, 380], ['#fff8dc', '#ffe6a6'], 3, 14, .7)}</g>`;
  let ht = '';
  for (let i = 0; i < 46; i++) {
    const x = n.khoang(40, 860), y = n.khoang(400, 1180), r = n.khoang(16, 34);
    ht += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(n.khoang(0, 360))})" opacity=".58">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C${-r * .7} ${-r * .5} ${-r * .5} ${-r * 1.2} 0 ${-r}C${r * .5} ${-r * 1.2} ${r * .7} ${-r * .5} 0 0Z" fill="none" stroke="#f4cd74" stroke-width="2"/>`).join('')}<circle r="${r * .2}" fill="#f4cd74"/></g>`;
  }
  for (let i = 0; i < 9; i++) ht += may(n.khoang(80, 820), n.khoang(440, 1160), n.khoang(.4, .75), '#f0c76a', 2, .42);
  // kiềng vàng
  let them = [[196, 11], [252, 9], [306, 8]].map(([r, w], i) => `<path d="M${450 - r * .62} ${270 + i * 8}C${450 - r * .8} ${330 + r * .62} ${450 + r * .8} ${330 + r * .62} ${450 + r * .62} ${270 + i * 8}" fill="none" stroke="#6d4409" stroke-width="${w + 2}"/><path d="M${450 - r * .62} ${270 + i * 8}C${450 - r * .8} ${330 + r * .62} ${450 + r * .8} ${330 + r * .62} ${450 + r * .62} ${270 + i * 8}" fill="none" stroke="url(#vang)" stroke-width="${w}"/>`).join('');
  for (let a = 0; a < 360; a += 30) them += (a % 60 ? H.canhLa([450, 900], [450 + Math.cos(a * RAD) * 190, 900 + Math.sin(a * RAD) * 160], [450 + Math.cos(a * RAD) * 300, 900 + Math.sin(a * RAD) * 250], 5, 96, 'tham', n) : H.canhLa([450, 900], [450 + Math.cos(a * RAD) * 180, 900 + Math.sin(a * RAD) * 170], [450 + Math.cos(a * RAD) * 290, 900 + Math.sin(a * RAD) * 240], 5, 80, 'vang', n, .28));
  them += H.veHoa([['mauDon', 450, 884, 150, 'ngoc'], ['hong', 300, 848, 100, 'do'], ['hong', 604, 840, 104, 'son'], ['hong', 372, 1006, 92, 'son'], ['mauDon', 558, 1000, 98, 'do'], ['hoaNho', 452, 722, 48, 'son'], ['hoaNho', 236, 982, 42, 'ngoc'], ['hoaNho', 704, 962, 40, 'ngoc']], n);
  ra += aoDai('#a81a18', '#5a080c', '#f08868', ht, them);
  return khung(def, ra);
}
function anh6() {
  const n = H.ngauNhien(479);
  const def = chuyen('troi6', [[0, '#14241c'], [.55, '#2c3b28'], [.8, '#7a4a26'], [1, '#3a160c']]);
  let ra = `<rect width="${AW}" height="${AH}" fill="url(#troi6)"/>`;
  ra += `<g filter="url(#m16)" opacity=".75">${laMo(n, 110, [-80, -80, 980, 220], 120, ['tham'])}${laMo(n, 40, [-80, 220, 130, 900], 120, ['tham', 'reu'])}${laMo(n, 40, [780, 220, 980, 900], 120, ['tham', 'reu'])}</g>`;
  ra += `<g filter="url(#m8)">${dom(n, 90, [20, 200, 880, 1000], ['#ffd98a', '#ffb35c', '#ffefc4'], 4, 22, .75)}</g>`;
  for (const [x, y, k, sau] of [[130, 270, .34, 1], [330, 190, .28, 1], [760, 330, .32, 1], [610, 230, .24, 1], [250, 660, .3, 1], [690, 720, .36, 1]]) ra += `<g filter="url(#m3)" opacity=".86"><circle cx="${x}" cy="${y}" r="${260 * k}" fill="url(#sang)"/><path d="M${x} -10V${y - 100 * k}" stroke="#caa04e" stroke-width="2"/>${thanDen(x, y, k)}</g>`;
  for (const [x, y, k] of [[450, 480, .92], [160, 470, .6], [752, 540, .66], [330, 860, .5], [610, 910, .46]]) ra += `<circle cx="${x}" cy="${y}" r="${230 * k}" fill="url(#sang)" opacity=".8"/><path d="M${x} -10V${y - 100 * k}" stroke="url(#vangN)" stroke-width="${4 * k + 1}"/>${thanDen(x, y, k)}`;
  ra += `<g filter="url(#m3)">${dom(n, 60, [40, 100, 860, 1150], ['#fff1bf', '#ffd27a'], 1.5, 5, .9)}</g>`;
  for (let i = 0; i < 7; i++) ra += H.canhLa([i * 150, 1230], [i * 150 + 60, 1060], [i * 150 + n.khoang(-80, 160), 1010], 6, 110, 'tham', n);
  ra += H.veHoa([['mauDon', 110, 1150, 130, 'do'], ['hong', 330, 1190, 108, 'ngoc'], ['mauDon', 600, 1170, 128, 'son'], ['hong', 830, 1130, 112, 'do']], n);
  return khung(def, ra);
}

/* ================= Chụp ================= */
const ART = {
  'ban-do': [banDo, .8], nha: [nha, .86], sanh: [sanh, .86], tho: [tho, .86], cong: [congHoa, .86], xe: [xe, .9],
  hoa: [hoa, .84], cum: [cum, .84], den: [den, .86], hy: [chuHy, .86], may: [nenMay, .7], goc: [gocVang, .86],
};
const ANH = { anh1, anh2, anh3, anh4, anh5, anh6 };

const chi = process.argv.slice(2);
mkdirSync(`${GOC}art`, { recursive: true });
mkdirSync(`${GOC}images`, { recursive: true });
const trinhDuyet = await chromium.launch();
const trang = await trinhDuyet.newPage();
async function chup(ra, [w, h, ma], loai, q) {
  const url = await trang.evaluate(async ({ ma, w, h, loai, q }) => {
    const u = URL.createObjectURL(new Blob([ma], { type: 'image/svg+xml' }));
    const img = new Image();
    img.src = u;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(u);
    return c.toDataURL(loai, q);
  }, { ma, w, h, loai, q });
  const dl = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(ra, dl);
  console.log(ra.replace(GOC, ''), Math.round(dl.length / 1024), 'KB');
}
for (const [ten, [ve, q]] of Object.entries(ART)) if (!chi.length || chi.includes(ten)) await chup(`${GOC}art/${ten}.webp`, ve(), 'image/webp', q);
for (const [ten, ve] of Object.entries(ANH)) if (!chi.length || chi.includes(ten)) await chup(`${GOC}images/${ten}.jpg`, ve(), 'image/jpeg', .84);
await trinhDuyet.close();

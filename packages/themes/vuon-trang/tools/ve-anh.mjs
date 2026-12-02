// Chụp hoa trang trí (art/*.webp) và bảy ảnh minh hoạ mẫu (images/anh1..6.jpg) của Vườn Trắng từ SVG.
// Chạy từ gốc dự án: node packages/themes/vuon-trang/tools/ve-anh.mjs [tên ...]
// Ảnh bìa images/xem-truoc.jpg là ảnh chụp bìa đóng ở khung 450 x 600, tỷ lệ điểm ảnh 2.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import * as H from './hoa-ve.mjs';

const GOC = fileURLToPath(new URL('..', import.meta.url));
const f = n => Math.round(n * 10) / 10;
const RAD = Math.PI / 180;
const svg = (w, h, noi, them = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${H.defs()}${them}${noi}</svg>`;

/* ================= Hoa trang trí ================= */
function goc() {
  const n = H.ngauNhien(11);
  let ra = '';
  ra += H.bachDan([150, 190], [430, 20], [700, 110], 9, 34, n);
  ra += H.bachDan([190, 150], [30, 440], [100, 700], 9, 32, n);
  ra += H.duongXi([180, 200], [420, 170], [600, 330], 11, 74, 'xanh', n);
  ra += H.duongXi([200, 180], [200, 420], [330, 590], 10, 70, 'reu', n);
  ra += H.canhLa([170, 160], [360, 90], [560, 40], 7, 120, 'reu', n);
  ra += H.canhLa([160, 170], [80, 330], [40, 540], 7, 118, 'xanh', n);
  ra += H.canhLa([120, 110], [40, 60], [10, 10], 4, 130, 'tham', n);
  for (const [x, y, a, d, t] of [[230, 220, 18, 230, 'tham'], [220, 240, 62, 220, 'reu'], [240, 180, -22, 210, 'xanh'], [180, 250, 104, 190, 'non'], [200, 160, 200, 150, 'reu'], [160, 200, 250, 150, 'xanh']]) ra += H.la(x, y, a, d, t, n, .36);
  ra += H.baby(300, 180, -5, 260, n, 10) + H.baby(180, 330, 92, 250, n, 9);
  ra += H.veHoa([['mauDon', 192, 190, 158, 'trang'], ['hong', 372, 118, 98, 'phan'], ['haiQuy', 112, 368, 98, 'trang'], ['hong', 322, 300, 76, 'kem'], ['hoaNho', 484, 196, 44, 'trang'], ['hoaNho', 230, 458, 40, 'phan'], ['hong', 76, 92, 66, 'kem']], n);
  ra += H.nu(502, 80, 62, 46, 'phan', n) + H.nu(80, 500, 205, 42, 'trang', n) + H.nu(432, 262, 118, 34, 'trang', n);
  ra += H.veHoa([['hoaNho', 560, 72, 30, 'phan'], ['hoaNho', 66, 590, 27, 'trang'], ['hoaNho', 410, 380, 24, 'trang']], n);
  return [760, 760, svg(760, 760, ra)];
}

// Vòng hoa trên cổng: tâm cung (600, 600), bán kính 480, trùng mép vòm cổng
function vom() {
  const n = H.ngauNhien(29), R = 460, cx = 600, cy = 600;
  const P = (a, r = R) => [cx + r * Math.cos(a * RAD), cy + r * Math.sin(a * RAD)];
  let nen = '', giua = '';
  // lớp nền: bạch đàn và cành lá uốn theo cung
  for (let a = 158; a < 384; a += 11) {
    const doi = a % 22 < 11;
    const xa = P(a, R + n.khoang(-8, 18)), mid = P(a + 9, R + (doi ? 74 : -40)), toi = P(a + 20, R + (doi ? 98 : -62) + n.khoang(-16, 16));
    if (a % 33 < 11) nen += H.bachDan(xa, mid, toi, 6, 21, n);
    else nen += H.canhLa(xa, mid, toi, 5, 66 + n.khoang(-8, 18), n.chon(['reu', 'xanh', 'tham', 'reu']), n);
  }
  for (let a = 162; a <= 378; a += 4.6) {
    const [x, y] = P(a, R + n.khoang(-30, 34));
    const tiep = a + 90 + (n() > .5 ? 0 : 180) + n.khoang(-55, 55);
    giua += H.la(x, y, tiep, n.khoang(56, 98), n.chon(['reu', 'xanh', 'tham', 'non', 'reu']), n, .36);
  }
  for (const a of [188, 232, 262, 300, 348]) { const [x, y] = P(a); giua += H.baby(x, y, a + n.khoang(-50, 50), 130, n, 7); }
  // hai khóm lớn lệch nhau (vai trái, vai phải), đỉnh vòm thưa hơn
  const hoa = [
    [214, 12, 'mauDon', 98, 'trang'], [200, -22, 'hong', 66, 'phan'], [231, 16, 'hong', 58, 'kem'], [188, 16, 'haiQuy', 62, 'trang'], [224, -48, 'hoaNho', 32, 'phan'],
    [245, -6, 'hoaNho', 36, 'trang'], [176, -18, 'hong', 46, 'kem'], [258, 24, 'hong', 38, 'phan'],
    [322, -4, 'hong', 84, 'phan'], [338, 22, 'mauDon', 70, 'trang'], [306, 20, 'haiQuy', 54, 'trang'], [353, -18, 'hong', 48, 'kem'], [294, -26, 'hoaNho', 30, 'trang'], [367, 16, 'hoaNho', 34, 'phan'],
    [278, 8, 'hoaNho', 24, 'phan'], [166, 14, 'hoaNho', 30, 'trang'],
  ];
  const ds = hoa.map(([a, lech, loai, r, mau]) => { const [x, y] = P(a, R + lech); return [loai, x, y, r, mau]; });
  let nuN = '';
  for (const a of [170, 205, 252, 286, 330, 372]) { const [x, y] = P(a, R + n.khoang(40, 62)); nuN += H.nu(x, y, a + 90 + n.khoang(-30, 30), n.khoang(26, 38), n.chon(['phan', 'trang']), n); }
  return [1200, 900, svg(1200, 900, nen + giua + nuN + H.veHoa(ds, n))];
}

// Bó ngang để chuyển phần và cài đầu thẻ
function cum() {
  const n = H.ngauNhien(47);
  let ra = '';
  for (const s of [-1, 1]) {
    const X = x => 600 + s * x;
    ra += H.bachDan([X(60), 260], [X(290), 120], [X(560), 220], 9, 28, n);
    ra += H.duongXi([X(80), 300], [X(300), 360], [X(500), 300], 10, 56, 'xanh', n);
    ra += H.canhLa([X(80), 270], [X(270), 190], [X(420), 120], 6, 96, 'reu', n);
    ra += H.canhLa([X(90), 290], [X(260), 380], [X(400), 420], 5, 90, 'tham', n);
    for (const [dx, y, a, d, t] of [[130, 250, -14, 170, 'tham'], [140, 300, 14, 180, 'reu'], [110, 230, -48, 140, 'non'], [100, 330, 46, 130, 'xanh']]) ra += H.la(X(dx), y, s > 0 ? a : 180 - a, d, t, n, .35);
    ra += H.baby(X(190), 250, s > 0 ? -20 : 200, 200, n, 8);
    ra += H.nu(X(430), 250, s * 82, 36, 'phan', n);
  }
  ra += H.veHoa([['mauDon', 600, 270, 138, 'trang'], ['hong', 438, 300, 90, 'phan'], ['hong', 768, 262, 94, 'kem'], ['haiQuy', 716, 360, 62, 'trang'], ['hoaNho', 500, 180, 42, 'trang'], ['hoaNho', 888, 306, 38, 'phan'], ['hong', 318, 262, 52, 'kem'], ['hoaNho', 700, 160, 30, 'phan'], ['hoaNho', 380, 380, 30, 'trang']], n);
  return [1200, 520, svg(1200, 520, ra)];
}

function vong() {
  const n = H.ngauNhien(61), R = 290;
  const P = (a, r = R) => [400 + r * Math.cos(a * RAD), 400 + r * Math.sin(a * RAD)];
  let ra = '';
  for (let a = 0; a < 360; a += 24) ra += (a % 48 ? H.bachDan(P(a), P(a + 18, R + 52), P(a + 40, R + 40), 5, 18, n) : H.canhLa(P(a), P(a + 18, R - 46), P(a + 40, R - 34), 5, 64, 'reu', n));
  for (let a = 0; a < 360; a += 7) { const [x, y] = P(a, R + n.khoang(-24, 24)); ra += H.la(x, y, a + 90 + n.khoang(-40, 40), n.khoang(46, 76), n.chon(['reu', 'xanh', 'tham', 'non']), n); }
  const ds = [[118, 'mauDon', 80, 'trang'], [146, 'hong', 56, 'phan'], [92, 'hong', 46, 'kem'], [166, 'hoaNho', 30, 'trang'], [70, 'hoaNho', 24, 'phan'], [304, 'hong', 60, 'phan'], [328, 'haiQuy', 42, 'trang'], [282, 'hoaNho', 28, 'trang'], [210, 'hoaNho', 24, 'phan'], [24, 'hoaNho', 22, 'trang']]
    .map(([a, loai, r, mau]) => { const [x, y] = P(a); return [loai, x, y, r, mau]; });
  for (const a of [40, 190, 250, 350]) { const [x, y] = P(a); ra += H.baby(x, y, a + 90, 110, n, 6); }
  return [800, 800, svg(800, 800, ra + H.veHoa(ds, n))];
}

// Dây hoa leo đứng
function day() {
  const n = H.ngauNhien(83);
  const x = y => 178 + Math.sin(y / 150) * 58;
  let ra = '';
  ra += `<path d="M${Array.from({ length: 40 }, (_, i) => `${f(x(1400 - i * 35))} ${1400 - i * 35}`).join('L')}" fill="none" stroke="#5c6b45" stroke-width="9"/>`;
  for (let y = 1390; y > 40; y -= 20) {
    const s = (y / 20) % 2 ? 1 : -1, k = .45 + (y / 1400) * .65;
    ra += H.la(x(y), y, s > 0 ? n.khoang(-58, 4) : n.khoang(176, 238), n.khoang(70, 118) * k, n.chon(['reu', 'xanh', 'tham', 'reu', 'non']), n);
  }
  for (const [y, s] of [[1240, 1], [1010, -1], [760, 1], [520, -1], [300, 1]]) ra += H.bachDan([x(y), y], [x(y) + s * 150, y - 40], [x(y) + s * 150, y - 190], 5, 21, n) + H.baby(x(y - 100), y - 100, s > 0 ? -30 : 210, 105, n, 6);
  const ds = [[1290, 72, 'mauDon', 'trang', -26], [1160, 44, 'hong', 'phan', 42], [940, 54, 'hong', 'kem', -30], [830, 28, 'hoaNho', 'trang', 52], [640, 50, 'haiQuy', 'trang', 10], [560, 30, 'hong', 'phan', -56], [380, 40, 'hong', 'phan', 18], [250, 22, 'hoaNho', 'trang', -34], [130, 28, 'hong', 'kem', 6]]
    .map(([y, r, loai, mau, dx]) => [loai, x(y) + dx, y, r, mau]);
  ra += H.nu(x(60), 62, 8, 34, 'phan', n);
  return [380, 1400, svg(380, 1400, ra + H.veHoa(ds, n))];
}

function bong(mau, hat, loai) {
  const n = H.ngauNhien(hat);
  let ra = '';
  for (const [a, d, t] of [[-28, 190, 'reu'], [28, 150, 'xanh'], [152, 186, 'tham'], [212, 140, 'reu'], [98, 150, 'non']]) ra += H.la(200 + Math.cos(a * RAD) * 40, 200 + Math.sin(a * RAD) * 40, a, d * .85, t, n, .38);
  ra += H.veHoa([[loai, 200, 200, 128, mau]], n);
  return [400, 400, svg(400, 400, ra)];
}

// Nền bờ cây liền mép (lặp được theo cả hai chiều)
function rao() {
  const n = H.ngauNhien(97), W = 640;
  const lap = (x, y, ve) => { let ra = ''; for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) if (x + dx > -150 && x + dx < W + 150 && y + dy > -150 && y + dy < W + 150) ra += `<g transform="translate(${dx} ${dy})">${ve}</g>`; return ra; };
  let ra = `<rect width="${W}" height="${W}" fill="#27351f"/>`;
  const lop = (soLa, tone, dai, mo) => {
    let o = '';
    for (let i = 0; i < soLa; i++) {
      const x = n.khoang(0, W), y = n.khoang(0, W);
      o += lap(x, y, H.la(x, y, n.khoang(20, 160) + (n() > .8 ? 180 : 0), n.khoang(dai * .7, dai * 1.2), tone, n, .42));
    }
    ra += `<g opacity="${mo}">${o}</g>`;
  };
  lop(230, 'tham', 66, .62);
  ra += `<rect width="${W}" height="${W}" fill="#1c2a18" opacity=".42"/>`;
  lop(170, 'tham', 62, .95);
  lop(85, 'reu', 52, .82);
  lop(24, 'xanh', 40, .6);
  return [W, W, svg(W, W, ra)];
}

/* ================= Ảnh minh hoạ mẫu 900 x 1200 ================= */
const AW = 900, AH = 1200;
const hat = (o = .09) => `<filter id="hat" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 ${o * 4} -${o * 1.8}"/></filter>`;
const mo = (id, r) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r}"/></filter>`;
const chuyen = (id, ds, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${ds.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const toa = (id, c, a = 1, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const phu = (id, w = AW, h = AH) => `<rect width="${w}" height="${h}" fill="url(#${id})"/>`;
const toiVien = `<radialGradient id="vien" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#1d1a10" stop-opacity="0"/><stop offset="1" stop-color="#1d1a10" stop-opacity=".34"/></radialGradient>`;
const khung = (def, noi) => [AW, AH, svg(AW, AH, `${noi}${phu('vien')}<rect width="${AW}" height="${AH}" filter="url(#hat)"/>`, `<defs>${hat()}${toiVien}${def}</defs>`)];

const bokeh = (n, so, vung, mau, rMin, rMax, a = .5) => Array.from({ length: so }, () => {
  const [x0, y0, x1, y1] = vung, r = n.khoang(rMin, rMax);
  return `<circle cx="${f(n.khoang(x0, x1))}" cy="${f(n.khoang(y0, y1))}" r="${f(r)}" fill="${n.chon(mau)}" opacity="${f(n.khoang(a * .35, a) * 10) / 10}"/>`;
}).join('');

// Nhẫn vàng vẽ nổi khối
const nhan = (x, y, rx, ry, goc, day) => `<g transform="translate(${x} ${y}) rotate(${goc})">`
  + `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#7a5518" stroke-width="${day}"/>`
  + `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="url(#vangNhan)" stroke-width="${day * .82}"/>`
  + `<ellipse cy="${-day * .12}" rx="${rx - day * .12}" ry="${ry - day * .12}" fill="none" stroke="#fff3c6" stroke-width="${day * .2}" stroke-linecap="round" stroke-dasharray="${rx * 1.3} ${rx * .5} ${rx * .35} ${rx * 4}" opacity=".95"/></g>`;
const vangNhan = chuyen('vangNhan', [[0, '#fff0bb'], [.28, '#d9ac4e'], [.5, '#8f6420'], [.72, '#f1d083'], [1, '#a87b2c']], false).replace('x2="1" y2="0"', 'x2="1" y2="1"');
const ngoc = (x, y, r) => `<circle cx="${f(x + r * .25)}" cy="${f(y + r * .45)}" r="${r}" fill="#6d5a44" opacity=".22" filter="url(#m6)"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#ngocG)"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .38)}" r="${f(r * .22)}" fill="#fff"/>`;
const ngocG = `<radialGradient id="ngocG" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f2ece2"/><stop offset="1" stop-color="#b7a894"/></radialGradient>`;

function laMo(n, so, vung, dai, tone) {
  return Array.from({ length: so }, () => H.la(n.khoang(vung[0], vung[2]), n.khoang(vung[1], vung[3]), n.khoang(0, 360), n.khoang(dai * .6, dai * 1.4), n.chon(tone), n, .45)).join('');
}
const nhung = ([w, h, s], x, y, rong) => s.replace('<svg ', `<svg x="${x}" y="${y}" `).replace(`width="${w}" height="${h}"`, `width="${rong}" height="${f(rong * h / w)}"`).replace(/<defs>[\s\S]*?<\/defs>/, '');

// 1. Cổng hoa trong vườn sớm
function anh1() {
  const n = H.ngauNhien(101);
  const def = chuyen('troi', [[0, '#e9ece0'], [.34, '#f7efdc'], [.55, '#cfd6b6'], [.78, '#93a173'], [1, '#5c6c45']])
    + toa('nang', '#fff8e2', 1) + chuyen('duong', [[0, '#efe3cb'], [1, '#bfae8c']]) + mo('m22', 22) + mo('m9', 9) + mo('m40', 40) + vangNhan;
  let ra = phu('troi');
  ra += `<g filter="url(#m22)">${laMo(n, 170, [-80, 380, 260, 900], 110, ['reu', 'xanh', 'non'])}${laMo(n, 170, [640, 380, 980, 900], 110, ['reu', 'xanh', 'tham'])}${laMo(n, 60, [180, 560, 720, 720], 74, ['non', 'xanh'])}</g>`;
  ra += `<ellipse cx="450" cy="520" rx="420" ry="470" fill="url(#nang)"/>`;
  ra += `<g filter="url(#m9)">${bokeh(n, 60, [40, 60, 860, 660], ['#fffdf2', '#fdeac2', '#ffffff'], 6, 34, .75)}</g>`;
  ra += `<path d="M390 790L510 790L760 1200L140 1200Z" fill="url(#duong)" filter="url(#m9)"/>`;
  ra += `<g filter="url(#m9)">${Array.from({ length: 90 }, () => { const y = n.khoang(800, 1190), k = (y - 780) / 420; const x = n.chon([-1, 1]) * (60 + k * 280 + n.khoang(-30, 90)) + 450; return H.hoaNho(x, y, 8 + k * 22, n.chon(['trang', 'phan', 'trang']), n); }).join('')}</g>`;
  // hai trụ dây leo và vòm hoa
  const d = day(), v = vom();
  ra += nhung(d, -5, 455, 220) + `<g transform="translate(900 0) scale(-1 1)">${nhung(d, -5, 455, 220)}</g>`;
  ra += nhung(v, 0, 70, 900);
  // đôi nhẫn treo giữa vòm
  ra += `<path d="M450 160L426 452M450 160L488 470" stroke="#fffaf0" stroke-width="3" opacity=".9"/>` + nhan(420, 500, 52, 56, -18, 15) + nhan(486, 520, 52, 56, 16, 15);
  ra += `<g filter="url(#m22)">${laMo(n, 36, [-120, 1080, 260, 1260], 150, ['tham', 'reu'])}${laMo(n, 36, [650, 1080, 1020, 1260], 150, ['tham', 'reu'])}</g>`;
  return khung(def, ra);
}

// 2. Nhẫn cưới trên cánh hoa
function anh2() {
  const n = H.ngauNhien(113);
  const def = chuyen('lanh', [[0, '#e9dfcf'], [1, '#cdbfa6']]) + toa('sang', '#fff9ea', .95, .35, .3, .6) + mo('m6', 6) + mo('m16', 16) + vangNhan + ngocG;
  let ra = phu('lanh') + phu('sang');
  ra += `<g filter="url(#m16)">${H.veHoa([['mauDon', 90, 110, 210, 'trang'], ['hong', 860, 1080, 240, 'phan']], n)}${H.canhLa([200, 60], [520, 40], [760, 190], 7, 150, 'xanh', n)}</g>`;
  ra += H.canhLa([160, 880], [90, 1070], [220, 1220], 6, 170, 'tham', n) + H.bachDan([640, 330], [860, 200], [960, 20], 8, 46, n) + H.baby(180, 840, 130, 280, n, 9);
  ra += H.veHoa([['hong', 470, 590, 330, 'kem'], ['hong', 760, 280, 170, 'phan'], ['haiQuy', 130, 870, 170, 'trang']], n);
  ra += `<ellipse cx="505" cy="680" rx="200" ry="70" fill="#5a3b25" opacity=".35" filter="url(#m16)"/>`;
  ra += nhan(412, 610, 108, 94, -14, 30) + nhan(548, 656, 98, 82, 20, 27);
  ra += `<circle cx="378" cy="522" r="17" fill="url(#ngocG)"/><path d="M360 522L378 500 396 522 378 540Z" fill="#fff" opacity=".9"/>`;
  for (let i = 0; i < 9; i++) ra += `<g transform="translate(${f(n.khoang(380, 860))} ${f(n.khoang(900, 1150))}) rotate(${f(n.khoang(0, 360))})" filter="url(#sd2)"><path d="M0 0C-34-12-44-62-8-76 8-66 14-70 22-74 50-52 30-10 0 0Z" fill="url(#g-${n.chon(['phan', 'kem', 'trang'])}-0)"/></g>`;
  return khung(def, ra);
}

// 3. Bó hoa cưới thắt lụa
function anh3() {
  const n = H.ngauNhien(131);
  const def = chuyen('tuong', [[0, '#b6bfa2'], [.7, '#8c9a79'], [1, '#6f7d5f']]) + toa('cua', '#f8f2de', .9, .16, .2, .7) + chuyen('lua', [[0, '#fffaf0'], [.45, '#e8dcc5'], [.7, '#fdf6e8'], [1, '#d5c4a8']], false) + mo('m16', 16) + mo('m30', 30);
  let ra = phu('tuong') + phu('cua');
  ra += `<g filter="url(#m30)" opacity=".7">${laMo(n, 26, [560, -60, 960, 300], 190, ['reu', 'xanh'])}</g>`;
  ra += `<ellipse cx="500" cy="620" rx="330" ry="360" fill="#2c3520" opacity=".3" filter="url(#m30)"/>`;
  // cuống hoa
  for (let i = -6; i <= 6; i++) ra += `<path d="M${450 + i * 22} 640Q${450 + i * 7} 820 ${450 + i * 12} ${n.khoang(1020, 1070)}" stroke="${i % 2 ? '#5f7447' : '#7c9060'}" stroke-width="15" fill="none" stroke-linecap="round"/>`;
  ra += `<path d="M372 770Q450 800 528 770L522 912Q450 938 378 912Z" fill="url(#lua)" filter="url(#sd2)"/><path d="M374 798Q450 826 526 798M376 834Q450 862 524 834M377 872Q450 900 523 872" stroke="#c9b794" stroke-width="3" fill="none"/>`;
  ra += `<path d="M450 850C380 930 300 960 316 1200L384 1200C372 1030 420 940 468 866Z" fill="url(#lua)" filter="url(#sd2)"/><path d="M452 850C530 950 600 970 566 1190L618 1160C668 960 560 900 478 840Z" fill="url(#lua)" filter="url(#sd2)"/><path d="M452 848C380 790 330 820 350 868 372 904 420 884 452 856ZM452 848C520 788 574 814 556 864 536 902 486 884 452 856Z" fill="url(#lua)" filter="url(#sd2)"/><ellipse cx="452" cy="852" rx="24" ry="20" fill="#efe3cc"/>`;
  for (let a = 0; a < 360; a += 20) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); ra += (a % 40 ? H.bachDan([450 + c * 150, 490 + s * 150], [450 + c * 270 - s * 50, 490 + s * 250 + c * 50], [450 + c * 360, 490 + s * 340], 5, 31, n) : H.canhLa([450 + c * 140, 490 + s * 140], [450 + c * 270, 490 + s * 250], [450 + c * 350 + s * 40, 490 + s * 330 - c * 40], 4, 128, n.chon(['reu', 'tham']), n)); }
  ra += H.baby(450, 350, -90, 320, n, 11) + H.baby(300, 540, 175, 260, n, 8) + H.baby(610, 540, 8, 260, n, 8);
  ra += H.veHoa([['hong', 292, 392, 128, 'phan'], ['mauDon', 594, 374, 150, 'trang'], ['haiQuy', 262, 600, 118, 'trang'], ['hong', 636, 590, 126, 'kem'], ['hong', 446, 292, 96, 'kem'], ['mauDon', 446, 500, 178, 'trang'], ['hong', 372, 660, 108, 'phan'], ['hong', 546, 674, 92, 'hong'], ['hoaNho', 702, 462, 54, 'phan'], ['hoaNho', 192, 480, 48, 'trang'], ['hoaNho', 520, 244, 40, 'trang']], n);
  return khung(def, ra);
}

// 4. Chú rể: ve áo xanh rêu và hoa cài
function anh4() {
  const n = H.ngauNhien(149);
  const def = chuyen('phong', [[0, '#ded8c6'], [1, '#a9ab92']]) + toa('sang', '#fff8e6', .85, .2, .12, .65) + chuyen('vai', [[0, '#51604a'], [.5, '#34422f'], [1, '#1f2a1d']], false) + chuyen('ve', [[0, '#697a60'], [.55, '#405039'], [1, '#2a3626']], false) + chuyen('soMi', [[0, '#ffffff'], [1, '#ddd6c8']]) + chuyen('no', [[0, '#8d5a55'], [.5, '#b98079'], [1, '#6e403d']], false)
    + `<pattern id="det" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H6" stroke="#fff" stroke-opacity=".07" stroke-width="2"/><path d="M0 3H6" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/></pattern>` + mo('m16', 16) + mo('m30', 30);
  let ra = phu('phong') + phu('sang');
  ra += `<g filter="url(#m30)" opacity=".75">${laMo(n, 30, [-80, -60, 220, 360], 150, ['xanh', 'reu'])}${laMo(n, 30, [690, -60, 980, 380], 150, ['xanh', 'non'])}</g>`;
  ra += `<path d="M300 300C190 350 40 380 -40 480L-40 1200H940V480C860 380 710 350 600 300Z" fill="url(#vai)" filter="url(#sd2)"/>`;
  ra += `<path d="M316 292L450 760 584 292C540 250 360 250 316 292Z" fill="url(#soMi)"/>`;
  ra += `<path d="M450 450V760" stroke="#cfc6b4" stroke-width="4"/>${[520, 600, 680].map(y => `<circle cx="450" cy="${y}" r="9" fill="#f6f0e2" stroke="#bfb49d" stroke-width="2"/>`).join('')}`;
  ra += `<path d="M330 246L450 392 392 456 300 310ZM570 246L450 392 508 456 600 310Z" fill="#fffdf8" filter="url(#sd2)"/>`;
  ra += `<path d="M450 416C396 372 330 352 326 392 322 452 330 482 356 478 394 466 430 450 450 438ZM450 416C504 372 570 352 574 392 578 452 570 482 544 478 506 466 470 450 450 438Z" fill="url(#no)" filter="url(#sd2)"/><rect x="424" y="396" width="52" height="58" rx="16" fill="url(#no)"/><path d="M356 402q40 14 66 24M544 402q-40 14-66 24" stroke="#5b302e" stroke-width="3" fill="none" opacity=".6"/>`;
  ra += `<path d="M308 296C250 330 180 354 150 380L206 520 150 560 438 1010C440 880 420 700 392 560Z" fill="url(#ve)" filter="url(#sd2)"/><path d="M592 296C650 330 720 354 750 380L694 520 750 560 462 1010C460 880 480 700 508 560Z" fill="url(#ve)" filter="url(#sd2)"/>`;
  ra += `<path d="M300 300C190 350 40 380 -40 480L-40 1200H940V480C860 380 710 350 600 300L450 900Z" fill="url(#det)"/>`;
  ra += `<path d="M438 1010V1200" stroke="#17200f" stroke-width="6"/><circle cx="462" cy="1046" r="22" fill="#222c1d" stroke="#6d7c62" stroke-width="4"/><path d="M80 800q120-24 190 6" stroke="#6d7c62" stroke-width="5" fill="none"/>`;
  // hoa cài ve áo bên phải khung
  ra += H.bachDan([650, 700], [720, 570], [700, 440], 6, 28, n) + H.canhLa([650, 690], [560, 620], [550, 500], 4, 80, 'reu', n) + H.canhLa([660, 690], [760, 660], [800, 590], 3, 74, 'tham', n) + H.baby(660, 620, -60, 170, n, 7);
  ra += `<path d="M650 676L618 800" stroke="#5f7447" stroke-width="11" stroke-linecap="round"/><path d="M628 708l42 22-8 28-42-22Z" fill="#efe3cc"/>`;
  ra += H.veHoa([['hong', 648, 628, 92, 'kem'], ['hoaNho', 712, 560, 38, 'trang'], ['hoaNho', 566, 674, 32, 'phan']], n) + H.nu(612, 556, -28, 44, 'phan', n);
  return khung(def, ra);
}

// 5. Cô dâu: lụa, chuỗi ngọc, bó hoa và voan ren
function anh5() {
  const n = H.ngauNhien(167);
  const def = chuyen('lua5', [[0, '#f6e4dc'], [.5, '#e8c8c0'], [1, '#c99f98']], false) + toa('sang', '#fffaf2', .95, .3, .22, .6) + mo('m30', 30) + mo('m16', 16) + mo('m6', 6) + ngocG
    + `<pattern id="ren" width="46" height="46" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-width="1.4" opacity=".75"><circle cx="23" cy="23" r="7"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="23" cy="9" rx="4.4" ry="7" transform="rotate(${a} 23 23)"/>`).join('')}<path d="M0 0L9 9M46 0L37 9M0 46L9 37M46 46L37 37"/></g></pattern>`;
  let ra = phu('lua5');
  // nếp lụa
  ra += `<g filter="url(#m30)">${[[-100, 200, 500, 520, 1000, 300, '#fff4ee', 90], [-100, 420, 300, 780, 1000, 620, '#b98780', 70], [-100, 560, 420, 900, 1000, 800, '#fbe9e3', 100], [-100, 860, 460, 1080, 1000, 1020, '#ac7a74', 80], [-100, 60, 420, 240, 1000, 80, '#d2a79f', 60], [-100, 1040, 380, 1240, 1000, 1180, '#f6ded7', 80]].map(([a, b, c, d, e, g2, m, w]) => `<path d="M${a} ${b}Q${c} ${d} ${e} ${g2}" stroke="${m}" stroke-width="${w}" fill="none" opacity=".85"/>`).join('')}</g>`;
  ra += phu('sang');
  // voan ren phủ góc phải
  ra += `<path d="M900 -20V860C790 780 700 640 700 520 560 500 450 400 440 260 330 240 280 130 300 -20Z" fill="#fffdf9" opacity=".36"/><path d="M900 -20V860C790 780 700 640 700 520 560 500 450 400 440 260 330 240 280 130 300 -20Z" fill="url(#ren)"/>`;
  ra += `<path d="M900 860C790 780 700 640 700 520 560 500 450 400 440 260 330 240 280 130 300 -20" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="2 20" stroke-linecap="round"/>`;
  // chuỗi ngọc uốn
  const bz = (t, p) => [0, 1].map(k => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
  for (const p of [[[-20, 560], [120, 940], [520, 1010], [700, 800]], [[700, 800], [790, 690], [880, 720], [930, 800]]]) for (let i = 0; i <= 34; i++) { const [x, y] = bz(i / 34, p); ra += ngoc(x, y, 15); }
  ra += H.bachDan([220, 300], [80, 150], [-10, 130], 6, 40, n) + H.bachDan([290, 300], [420, 160], [600, 140], 6, 36, n) + H.canhLa([200, 380], [60, 470], [-10, 640], 5, 130, 'reu', n) + H.canhLa([320, 380], [440, 520], [600, 560], 5, 120, 'xanh', n) + H.baby(290, 250, -60, 260, n, 9);
  ra += H.veHoa([['mauDon', 240, 350, 215, 'trang'], ['hong', 480, 440, 126, 'phan'], ['hong', 100, 560, 100, 'kem'], ['haiQuy', 430, 220, 92, 'trang'], ['hoaNho', 610, 320, 46, 'trang'], ['hoaNho', 330, 590, 42, 'phan']], n);
  ra += `<ellipse cx="600" cy="940" rx="120" ry="34" fill="#6d3f35" opacity=".3" filter="url(#m16)"/>` + `<defs>${vangNhan}</defs>` + nhan(568, 912, 58, 36, -8, 17) + nhan(650, 930, 52, 32, 14, 15);
  return khung(def, ra);
}

// 6. Bàn tiệc vườn lúc lên đèn
function anh6() {
  const n = H.ngauNhien(181);
  const def = chuyen('toi', [[0, '#2f3d36'], [.45, '#5d6550'], [.62, '#a5906a'], [1, '#4d3f2c']]) + chuyen('khan', [[0, '#f3e9d6'], [1, '#bba98a']]) + chuyen('nen', [[0, '#fff6df'], [.5, '#f0dfbb'], [1, '#c7ac80']], false) + toa('lua6', '#ffd27a', .85) + toa('am', '#ffdf9e', .55) + mo('m6', 6) + mo('m16', 16) + mo('m3', 3);
  let ra = phu('toi');
  ra += `<g filter="url(#m16)" opacity=".85">${laMo(n, 120, [-80, -80, 980, 300], 120, ['tham', 'reu'])}${laMo(n, 50, [-80, 300, 200, 760], 120, ['tham'])}${laMo(n, 50, [700, 300, 980, 760], 120, ['tham'])}</g>`;
  for (const [y, sau] of [[130, 120], [260, 90]]) {
    ra += `<path d="M-20 ${y}Q450 ${y + sau * 2} 920 ${y - 20}" stroke="#1d241b" stroke-width="3" fill="none"/>`;
    for (let i = 0; i <= 11; i++) { const t = i / 11, x = -20 + 940 * t, yy = (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + sau * 2) + t * t * (y - 20) + 22; ra += `<circle cx="${f(x)}" cy="${f(yy)}" r="52" fill="url(#lua6)" opacity=".75"/><circle cx="${f(x)}" cy="${f(yy)}" r="11" fill="#fff1c4" filter="url(#m3)"/>`; }
  }
  ra += `<g filter="url(#m6)">${bokeh(n, 70, [20, 200, 880, 720], ['#ffe3a1', '#ffd07a', '#fff4d2'], 4, 24, .8)}</g>`;
  ra += `<path d="M-30 860Q450 800 930 860V1200H-30Z" fill="url(#khan)"/><g filter="url(#m16)" opacity=".5">${[60, 250, 470, 690, 850].map(x => `<path d="M${x} 880Q${x + 30} 1050 ${x - 10} 1200" stroke="#8d7a5c" stroke-width="34" fill="none"/>`).join('')}</g>`;
  ra += `<ellipse cx="450" cy="760" rx="420" ry="270" fill="url(#am)"/>`;
  for (let i = 0; i < 6; i++) ra += i % 2 ? H.bachDan([450, 800], [450 + (i - 2.5) * 110, 680], [450 + (i - 2.5) * 170, 760 + n.khoang(-80, 90)], 6, 30, n) : H.canhLa([450, 800], [450 + (i - 2.5) * 100, 600], [450 + (i - 2.5) * 150, 640 + n.khoang(-40, 90)], 5, 110, 'reu', n);
  ra += H.baby(450, 700, -90, 270, n, 10) + H.veHoa([['mauDon', 450, 770, 150, 'trang'], ['hong', 292, 836, 104, 'phan'], ['hong', 612, 826, 110, 'kem'], ['haiQuy', 552, 660, 84, 'trang'], ['hong', 342, 680, 78, 'kem'], ['hoaNho', 690, 920, 44, 'phan'], ['hoaNho', 210, 930, 40, 'trang']], n);
  for (const [x, y, h, r] of [[120, 760, 250, 34], [205, 850, 170, 30], [760, 730, 290, 36], [838, 860, 160, 30], [400, 1010, 100, 40]]) {
    ra += `<circle cx="${x}" cy="${y - 40}" r="130" fill="url(#lua6)"/><rect x="${x - r}" y="${y}" width="${r * 2}" height="${h}" rx="9" fill="url(#nen)" filter="url(#sd2)"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .28}" fill="#fff4d8"/><path d="M${x} ${y - 4}C${x - 20} ${y - 26} ${x - 6} ${y - 50} ${x} ${y - 72}C${x + 8} ${y - 48} ${x + 20} ${y - 26} ${x} ${y - 4}Z" fill="#ffe9a8"/><path d="M${x} ${y - 6}C${x - 8} ${y - 18} ${x - 3} ${y - 28} ${x} ${y - 38}C${x + 4} ${y - 28} ${x + 8} ${y - 18} ${x} ${y - 6}Z" fill="#fff"/>`;
  }
  return khung(def, ra);
}

/* ================= Chụp ================= */
const ART = {
  goc: [goc, .86], vom: [vom, .86], cum: [cum, .86], vong: [vong, .86], day: [day, .86],
  'bong-trang': [() => bong('trang', 7, 'mauDon'), .86], 'bong-phan': [() => bong('phan', 19, 'hong'), .86], rao: [rao, .74],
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

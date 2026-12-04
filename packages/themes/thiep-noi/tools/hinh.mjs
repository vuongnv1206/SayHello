// Mọi hình cắt giấy của Thiệp Nổi: nhà phố cổ, hoa giấy, cô dâu chú rể áo dài, cau, sứ, đèn lồng, cổng hoa,
// phong bì, bình hoa, bìa sách, trời sau, nền gạch và bộ ảnh minh hoạ.
import { f, RAD, ngauNhien, tron, sang, toi, matGiay, manh, dat, tronD, elipD, hopD, vomD, luonD, laD, la, hoaGiay, khomGiay, hoaSu, to } from './giay.mjs';

export const BANG = {
  'nang-mai': {
    giay: '#fbf4e4', troi: '#cfe2cf', troi2: '#f7eed6', nang: '#f2b183', doi: '#a9c188', doi2: '#86a869', xa: '#dcb095',
    tuong: '#eec172', vien: '#fbeecb', ngoi: '#bd5b3c', cua: '#55805a', go: '#8a5536',
    la: ['#6f9450', '#527a43', '#8cab62', '#3f6540'], bac: ['#d9607a', '#e8828a', '#c9495f', '#f09c97'],
    aoNu: '#cb4a3c', aoNam: '#3f6b4c', khan: '#b93a32', den: ['#d4563c', '#e8a13a', '#e4827f'], bia: '#f7ecd4', gay: '#5d8250',
  },
  'hong-gach': {
    giay: '#fcefe8', troi: '#f4d3c8', troi2: '#fcefe4', nang: '#f6a98e', doi: '#b9c29c', doi2: '#97a97f', xa: '#d99a8c',
    tuong: '#f3c3ac', vien: '#fdf0e2', ngoi: '#a24f46', cua: '#6f917a', go: '#7e4a3c',
    la: ['#7d9863', '#5f7d52', '#9bb079', '#4b6a4a'], bac: ['#d94f6c', '#ee8294', '#bd3f55', '#f7ada6'],
    aoNu: '#fbf0e4', aoNam: '#8d4a45', khan: '#f2e2d0', den: ['#d9606a', '#ef9f6a', '#f3c1b4'], bia: '#f8dfd5', gay: '#a95a50',
  },
  'troi-trong': {
    giay: '#f6f6ec', troi: '#b7dade', troi2: '#eef3e4', nang: '#ffd48a', doi: '#9fc7a2', doi2: '#73a98d', xa: '#c9a894',
    tuong: '#f8e6bf', vien: '#fffaea', ngoi: '#c66a46', cua: '#3b7b82', go: '#80553d',
    la: ['#5d9468', '#41795a', '#83ae72', '#2f6250'], bac: ['#e96f52', '#f59a7c', '#d45540', '#fbbfa0'],
    aoNu: '#e2644e', aoNam: '#2c5a70', khan: '#c94a39', den: ['#e4694a', '#eeb047', '#5a9d97'], bia: '#e7efe2', gay: '#3b7b82',
  },
};

const NUOC_DA = '#f4cfae';
const TOC = '#34241d';
const VANG = '#d8a548';

/* =============================== Đèn lồng =============================== */
function denLong(x, y, r, mau, kieu = 0) {
  // y là đỉnh đèn
  let o = '';
  const cao = kieu === 1 ? r * 2.5 : kieu === 2 ? r * 1.7 : r * 2;
  const rx = kieu === 1 ? r * .78 : r * 1.06;
  const cy = y + cao / 2;
  const than = kieu === 2
    ? `M${f(x - rx * .42)} ${f(y)}C${f(x - rx * 1.5)} ${f(y + cao * .1)} ${f(x - rx * 1.05)} ${f(y + cao * .86)} ${f(x - rx * .34)} ${f(y + cao)}H${f(x + rx * .34)}C${f(x + rx * 1.05)} ${f(y + cao * .86)} ${f(x + rx * 1.5)} ${f(y + cao * .1)} ${f(x + rx * .42)} ${f(y)}Z`
    : elipD(x, cy, rx, cao / 2);
  o += manh(than, mau, { cao: 2 });
  for (const k of [.72, .38]) o += `<path d="M${f(x)} ${f(y + 3)}C${f(x - rx * k * 1.34)} ${f(y + cao * .22)} ${f(x - rx * k * 1.34)} ${f(y + cao * .78)} ${f(x)} ${f(y + cao - 3)}M${f(x)} ${f(y + 3)}C${f(x + rx * k * 1.34)} ${f(y + cao * .22)} ${f(x + rx * k * 1.34)} ${f(y + cao * .78)} ${f(x)} ${f(y + cao - 3)}" fill="none" stroke="${sang(mau, .42)}" stroke-width="${f(r * .055)}" opacity=".8"/>`;
  o += `<path d="M${f(x)} ${f(y + 2)}V${f(y + cao - 2)}" stroke="${sang(mau, .42)}" stroke-width="${f(r * .055)}" opacity=".8"/>`;
  o += `<ellipse cx="${f(x - rx * .38)}" cy="${f(y + cao * .34)}" rx="${f(rx * .18)}" ry="${f(cao * .2)}" fill="#fff6d8" opacity=".35"/>`;
  o += manh(hopD(x - r * .46, y - r * .2, r * .92, r * .3, 3), VANG, { cao: 1, day: 1.6 });
  o += manh(hopD(x - r * .4, y + cao - r * .08, r * .8, r * .26, 3), VANG, { cao: 1, day: 1.6 });
  // tua
  const dy = y + cao + r * .18;
  let tua = '';
  for (let i = -3; i <= 3; i++) tua += `M${f(x + i * r * .045)} ${f(dy + r * .22)}Q${f(x + i * r * .1)} ${f(dy + r * .6)} ${f(x + i * r * .13)} ${f(dy + r * (.98 + Math.abs(i % 2) * .1))}`;
  o += `<path d="${tua}" stroke="${toi(mau, .08)}" stroke-width="${f(r * .045)}" fill="none" stroke-linecap="round"/>`;
  o += manh(tronD(x, dy + r * .14, r * .13), VANG, { cao: 1, day: 1.2 });
  return o;
}

/* =============================== Mái ngói =============================== */
let soMai = 0;
function mai(duong, y0, y1, x0, x1, P) {
  const id = `mai${++soMai}`;
  let o = manh(duong, toi(P.ngoi, .16), { cao: 3, day: 4 });
  let hang = '';
  const buoc = 21;
  let i = 0;
  for (let y = y0; y < y1; y += buoc, i++) {
    let d = `M${f(x0)} ${f(y - 10)}H${f(x1)}V${f(y + 10)}`;
    for (let x = x1 + (i % 2 ? 13 : 0); x > x0 - 26; x -= 26) d += `C${f(x - 2)} ${f(y + 28)} ${f(x - 24)} ${f(y + 28)} ${f(x - 26)} ${f(y + 10)}`;
    hang += manh(d + 'Z', i % 2 ? P.ngoi : sang(P.ngoi, .09), { cao: 1, day: 3.6, mep: toi(P.ngoi, .45) });
    for (let x = x1 + (i % 2 ? 0 : 13); x > x0; x -= 26) hang += `<path d="M${f(x - 13)} ${f(y + 6)}V${f(y + 18)}" stroke="${sang(P.ngoi, .26)}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  }
  o += `<clipPath id="${id}"><path d="${duong}"/></clipPath><g clip-path="url(#${id})">${hang}</g>`;
  return o;
}

/* =============================== Nhà phố cổ 640 x 720 =============================== */
function nha(P) {
  const n = ngauNhien(5);
  let o = '';
  // đầu hồi hai bên
  o += manh(hopD(66, 214, 508, 506, 4), P.tuong, { cao: 3, day: 4 });
  // vệt vữa cũ
  for (let i = 0; i < 26; i++) o += `<path d="${luonD(n.khoang(90, 550), n.khoang(250, 690), n.khoang(10, 34), n.khoang(5, 13), 7, 1.2, n)}" fill="${n() > .5 ? sang(P.tuong, .2) : toi(P.tuong, .08)}" opacity=".38"/>`;
  // ---- tầng trên: hai cửa sổ vòm, cửa chớp mở ----
  for (const x of [128, 412]) {
    o += manh(vomD(x - 10, 254, 120, 138), P.vien, { cao: 1 });
    o += manh(vomD(x + 4, 268, 92, 122), '#6d4530', { cao: 0 });
    o += `<path d="${vomD(x + 12, 278, 76, 108)}" fill="#f7d58c"/>`;
    o += `<path d="M${x + 50} 278V386M${x + 12} 332H${x + 88}M${x + 12} 360H${x + 88}" stroke="#8a5a38" stroke-width="5"/>`;
    for (const [bx, s] of [[x - 34, 1], [x + 96, -1]]) {
      o += manh(hopD(bx, 296, 38, 96, 5), P.cua, { cao: 2 });
      for (let y = 308; y < 384; y += 12) o += `<path d="M${bx + 6} ${y}h26" stroke="${toi(P.cua, .24)}" stroke-width="4" stroke-linecap="round"/><path d="M${bx + 6} ${y - 3}h26" stroke="${sang(P.cua, .28)}" stroke-width="2" stroke-linecap="round"/>`;
    }
  }
  // cửa sổ tròn giữa
  o += manh(tronD(320, 308, 52), P.vien, { cao: 2 }) + manh(tronD(320, 308, 40), P.ngoi, { cao: 0 });
  o += `<text x="320" y="333" font-family="'SimSun','Microsoft YaHei',serif" font-size="68" font-weight="700" text-anchor="middle" fill="#ffe9b4">囍</text>`;
  // ban công
  o += manh(hopD(96, 372, 448, 14, 5), P.go, { cao: 2 });
  for (let x = 108; x <= 524; x += 26) o += manh(`M${x + 3} 386h8q7 14 0 24q-5 8 0 16h-8q5-8 0-16q-7-10 0-24Z`, P.vien, { cao: 1, day: 1.4 });
  o += manh(hopD(88, 424, 464, 15, 4), P.go, { cao: 2 });
  // ---- mái chính ----
  const tren = 'M18 236C60 232 88 210 104 160L132 120C250 104 390 104 508 120L536 160C552 210 580 232 622 236C610 256 580 262 556 252C420 234 220 234 84 252C60 262 30 256 18 236Z';
  o += mai(tren, 118, 262, 10, 630, P);
  // bờ nóc uốn, đầu đao cong
  o += manh('M104 128C96 104 100 86 118 72C116 92 126 104 148 105C260 91 380 91 492 105C514 104 524 92 522 72C540 86 544 104 536 128C510 130 500 120 488 121C372 108 268 108 152 121C140 120 130 130 104 128Z', P.vien, { cao: 2, day: 3 });
  o += manh(tronD(320, 94, 20), VANG, { cao: 2 }) + manh(tronD(320, 94, 9), P.ngoi, { cao: 1 });
  for (const s of [-1, 1]) o += manh(`M${320 + s * 24} 108q${s * 14} -30 ${s * 44} -22q${s * -18} 4 ${s * -16} 22Z`, VANG, { cao: 1 });
  o += manh('M14 232C40 236 62 230 76 214C74 236 62 252 38 256C24 254 14 244 14 232Z', P.vien, { cao: 1 });
  o += manh('M626 232C600 236 578 230 564 214C566 236 578 252 602 256C616 254 626 244 626 232Z', P.vien, { cao: 1 });
  // ---- mái hiên giữa ----
  const hien = 'M34 506C66 496 84 470 94 440H546C556 470 574 496 606 506C598 524 574 528 554 520C420 508 220 508 86 520C66 528 42 524 34 506Z';
  // ---- tầng trệt ----
  o += manh(hopD(66, 500, 508, 220, 2), sang(P.tuong, .1), { cao: 0 });
  // cửa chính vòm, mở vào trong ấm đèn
  o += manh(vomD(226, 512, 188, 196), P.vien, { cao: 2 });
  o += manh(vomD(242, 528, 156, 180), '#5a3522', { cao: 0 });
  o += `<radialGradient id="trong" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#fff0bd"/><stop offset=".6" stop-color="#f4b860"/><stop offset="1" stop-color="#a55f33"/></radialGradient><path d="${vomD(254, 540, 132, 168)}" fill="url(#trong)"/>`;
  // rèm hoa trong cửa
  o += `<path d="M254 606Q290 590 320 600Q350 590 386 606V590Q380 546 320 540Q260 546 254 590Z" fill="${P.ngoi}" opacity=".92"/>`;
  for (let x = 262; x <= 380; x += 17) o += `<path d="${tronD(x, 604 - Math.sin((x - 254) / 132 * Math.PI) * 6, 7)}" fill="${VANG}"/>`;
  for (const [x, s] of [[200, 1], [396, -1]]) {
    o += manh(`M${x} ${s > 0 ? 552 : 540}L${x + 44} ${s > 0 ? 540 : 552}V706L${x} ${s > 0 ? 716 : 706}${s > 0 ? '' : ''}Z`, P.cua, { cao: 2 });
    o += `<path d="${hopD(x + 8, 566, 28, 52, 4)}${hopD(x + 8, 632, 28, 56, 4)}" fill="none" stroke="${sang(P.cua, .3)}" stroke-width="3"/>`;
    o += manh(tronD(s > 0 ? x + 36 : x + 8, 626, 5), VANG, { cao: 1, day: 1 });
  }
  // câu đối giấy đỏ
  for (const x of [168, 446]) {
    o += manh(hopD(x, 538, 26, 150, 3), '#c4493a', { cao: 1 });
    for (let y = 556; y < 676; y += 24) o += `<path d="M${x + 7} ${y}h12M${x + 13} ${y - 7}v16M${x + 8} ${y + 8}q5-4 10 0" stroke="#ffe4a8" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  }
  // cửa sổ song gỗ hai bên
  for (const x of [84, 490]) {
    o += manh(hopD(x, 552, 70, 112, 5), P.vien, { cao: 2 }) + manh(hopD(x + 9, 561, 52, 94, 3), '#7b4c31', { cao: 0 });
    for (let k = 0; k < 4; k++) o += `<path d="M${x + 17 + k * 12} 563v90" stroke="${P.cua}" stroke-width="6"/>`;
    o += `<path d="M${x + 11} 596h48M${x + 11} 624h48" stroke="${P.cua}" stroke-width="5"/>`;
    o += manh(hopD(x - 6, 662, 82, 12, 3), P.go, { cao: 1 });
  }
  o += mai(hien, 442, 530, 26, 614, P);
  o += manh(hopD(88, 436, 464, 12, 5), P.vien, { cao: 2 });
  // đèn dưới hiên
  for (const [x, m] of [[126, P.den[0]], [514, P.den[0]]]) o += `<path d="M${x} 514v16" stroke="${P.go}" stroke-width="3"/>` + denLong(x, 534, 21, m, 0);
  // chân tường và bậc thềm
  o += manh(hopD(60, 690, 170, 24, 3), toi(P.ngoi, .02), { cao: 1 }) + manh(hopD(412, 690, 170, 24, 3), toi(P.ngoi, .02), { cao: 1 });
  o += manh(hopD(198, 700, 244, 12, 4), '#ddc9a6', { cao: 2 }) + manh(hopD(180, 710, 280, 12, 4), '#cdb591', { cao: 2 });
  return o;
}

/* =============================== Giàn hoa giấy phủ nhà 720 x 720 (khớp nhà lệch 40px) =============================== */
function giayNha(P) {
  const n = ngauNhien(17);
  let o = '';
  const canh = d => `<path d="${d}" fill="none" stroke="#6b4a30" stroke-width="6" stroke-linecap="round"/>`;
  o += canh('M96 716C70 600 128 540 92 440C60 350 110 280 112 220C130 150 200 140 262 112') + canh('M92 440C60 430 44 470 40 500') + canh('M112 220C80 220 60 250 52 280') + canh('M262 112C310 96 340 110 372 128');
  for (const [x, y, rx, ry, h, l] of [
    [268, 112, 66, 32, 11, 9], [180, 140, 66, 44, 15, 11], [102, 214, 56, 56, 16, 11], [70, 296, 42, 50, 10, 8], [108, 346, 30, 28, 5, 5],
    [86, 420, 46, 52, 11, 9], [48, 490, 34, 40, 7, 7], [108, 520, 34, 32, 6, 6], [86, 612, 28, 40, 4, 6], [352, 122, 44, 24, 6, 6], [176, 224, 36, 28, 6, 5],
    [596, 478, 46, 34, 8, 8], [632, 530, 30, 36, 6, 6], [548, 452, 34, 20, 4, 4],
  ]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: l, r: 19 });
  // chùm rủ
  for (const [x, y, dai] of [[214, 176, 80], [140, 372, 66], [58, 330, 74], [640, 556, 70]]) {
    o += `<path d="M${x} ${y}q${f(n.khoang(-14, 14))} ${dai * .5} ${f(n.khoang(-8, 8))} ${dai}" fill="none" stroke="#6b4a30" stroke-width="3" stroke-linecap="round"/>`;
    for (let k = 0; k < 4; k++) o += la(x + n.khoang(-8, 8), y + k * dai / 4, n.chon([30, 150, 70, 110]), 26, n.chon(P.la)) + hoaGiay(x + n.khoang(-14, 14), y + k * dai / 4 + 8, 15 - k * 1.4, n.chon(P.bac), n.khoang(0, 120));
  }
  // hoa rụng rải rác
  for (const [x, y] of [[190, 292], [40, 560], [132, 668], [664, 604], [420, 140]]) o += hoaGiay(x, y, 10, n.chon(P.bac), n.khoang(0, 120));
  return o;
}

/* =============================== Cau 300 x 820 =============================== */
function tauCau(x, y, goc, dai, rup, mau, n) {
  // sống lá cong, lá chét hai bên
  const cs = [x, y], a = goc * RAD;
  const dich = [x + Math.cos(a) * dai, y + Math.sin(a) * dai + rup];
  const giua = [x + Math.cos(a) * dai * .56, y + Math.sin(a) * dai * .56 - rup * .35];
  const diem = t => [(1 - t) ** 2 * cs[0] + 2 * (1 - t) * t * giua[0] + t * t * dich[0], (1 - t) ** 2 * cs[1] + 2 * (1 - t) * t * giua[1] + t * t * dich[1]];
  let o = '';
  for (let i = 1; i <= 15; i++) {
    const t = i / 16, p = diem(t), q = diem(t + .02);
    const h = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
    const l = dai * .34 * (1 - Math.abs(t - .45) * .9);
    for (const s of [-1, 1]) o += la(p[0], p[1], h + s * n.khoang(38, 56) + (s * Math.cos(a) > 0 ? 14 : -6), l, s > 0 ? mau : sang(mau, .1), { rong: l * .13, gan: false });
  }
  o += `<path d="M${f(x)} ${f(y)}Q${f(giua[0])} ${f(giua[1])} ${f(dich[0])} ${f(dich[1])}" fill="none" stroke="${sang(mau, .3)}" stroke-width="5" stroke-linecap="round"/>`;
  return o;
}
function cau() {
  const n = ngauNhien(23);
  let o = '';
  o += manh('M146 818C150 640 136 440 148 230L170 230C166 440 184 640 180 818Z', '#a98d6a', { cao: 2 });
  for (let y = 270; y < 810; y += 27) o += `<path d="M${f(147 - Math.sin(y / 190) * 5)} ${y}q16 7 ${f(21 + (y - 270) * .015)} 1" fill="none" stroke="#7e6347" stroke-width="3"/>`;
  o += manh('M143 252C138 214 146 176 158 150C172 176 180 214 174 252Z', '#86a755', { cao: 2 });
  for (const [g, d, r, m] of [[-158, 150, 70, '#4d7440'], [-24, 146, 76, '#4d7440'], [-125, 160, 40, '#668d49'], [-55, 158, 46, '#668d49'], [182, 128, 120, '#5b8244'], [2, 126, 124, '#5b8244'], [-96, 138, 4, '#7ea256']]) o += tauCau(158, 166, g, d, r, m, n);
  // buồng cau
  for (let i = 0; i < 30; i++) {
    const x = n.chon([124, 196]) + n.khoang(-17, 17), y = 262 + n.khoang(-2, 56);
    o += `<path d="M160 240Q${f((160 + x) / 2)} 236 ${f(x)} ${f(y - 8)}" fill="none" stroke="#9b8a45" stroke-width="2"/>` + manh(elipD(x, y, 8, 11), n.chon(['#e59b35', '#d9832f', '#9db04c', '#edb54a']), { cao: 1, day: 1.4 });
  }
  return o;
}

/* =============================== Cây sứ 360 x 560 =============================== */
function su() {
  const n = ngauNhien(31);
  let o = '';
  o += manh('M178 558C172 480 190 430 168 380C150 340 120 330 104 286L118 278C140 312 168 316 182 350C186 300 170 270 178 218L194 218C192 262 206 292 200 346C222 312 250 304 262 258L278 264C266 322 222 340 208 392C196 440 216 490 208 558Z', '#a98f74', { cao: 2 });
  for (const [x, y, r] of [[96, 268, 74], [186, 196, 84], [274, 248, 72], [140, 140, 56], [244, 140, 54], [60, 340, 46], [300, 330, 44]]) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * 360 + n.khoang(-12, 12); o += la(x, y, a, r * n.khoang(.75, 1.08), n.chon(['#628a4a', '#4f7740', '#7a9d55', '#557f48']), { rong: r * .22 }); }
  }
  for (const [x, y, r] of [[100, 246, 25], [122, 276, 19], [72, 280, 17], [190, 172, 27], [214, 202, 20], [164, 208, 18], [276, 228, 24], [252, 258, 18], [304, 262, 15], [140, 126, 20], [246, 122, 19], [62, 330, 16], [296, 326, 17], [186, 120, 14]]) o += hoaSu(x, y, r, n.khoang(0, 72));
  return o;
}

/* =============================== Cô dâu và chú rể áo dài 460 x 580 =============================== */
function mat(x, y, nu) {
  let o = '';
  // mắt cười, má hồng, miệng
  for (const s of [-1, 1]) {
    o += `<path d="M${x + s * 16 - 7} ${y}q7 -7 14 0" fill="none" stroke="#4a2c22" stroke-width="3" stroke-linecap="round"/>`;
    if (nu) o += `<path d="M${x + s * 23} ${y - 2}l${s * 5} -3" stroke="#4a2c22" stroke-width="2" stroke-linecap="round"/>`;
    o += `<path d="M${x + s * 16 - 8} ${y - 12}q8 -4 16 0" fill="none" stroke="${TOC}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`;
    o += `<ellipse cx="${x + s * 22}" cy="${y + 13}" rx="9" ry="6" fill="#ec8d7e" opacity=".5"/>`;
  }
  o += `<path d="M${x - 9} ${y + 19}q9 10 18 0q-9 3 -18 0Z" fill="${nu ? '#c2453f' : '#a85548'}" stroke="${nu ? '#c2453f' : '#a85548'}" stroke-width="2" stroke-linejoin="round"/>`;
  return o;
}
const hoaTheu = (x, y, r, mau = VANG) => { let o = ''; for (let i = 0; i < 5; i++) o += `<ellipse cx="${x}" cy="${f(y - r * .62)}" rx="${f(r * .3)}" ry="${f(r * .52)}" fill="${mau}" transform="rotate(${i * 72} ${x} ${y})"/>`; return o + `<circle cx="${x}" cy="${y}" r="${f(r * .24)}" fill="#fff1c4"/>`; };
const thoTron = (x, y, r, mau) => `<g fill="none" stroke="${mau}" stroke-width="1.8" opacity=".75"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${f(r * .58)}"/><path d="M${x - r * .58} ${y}h${r * 1.16}M${x} ${y - r * .58}v${r * 1.16}"/></g>`;

function chuRe(P) {
  const ao = P.aoNam;
  let o = '';
  // quần trắng, giày
  o += manh('M112 440H214L210 556H174L164 470L154 556H118Z', '#f8f1e2', { cao: 2 });
  o += manh('M114 553H156Q162 566 150 570H108Q102 558 114 553Z', '#2f211c', { cao: 1 }) + manh('M172 553H214Q228 558 220 570H178Q166 566 172 553Z', '#2f211c', { cao: 1 });
  // tay sau
  o += manh('M106 204C78 240 70 300 72 352L98 356C104 310 112 272 128 244Z', toi(ao, .12), { cao: 2 });
  o += manh(elipD(85, 368, 13, 16), NUOC_DA, { cao: 1 });
  // thân áo dài nam
  o += manh('M140 168C108 176 92 188 90 214L104 320L96 498Q164 516 232 498L222 320L236 214C234 188 218 176 186 168Q163 186 140 168Z', ao, { cao: 3, day: 3 });
  o += `<path d="M163 178V190M163 190Q188 200 208 232L216 300" fill="none" stroke="${sang(ao, .32)}" stroke-width="3" stroke-linecap="round"/>`;
  for (const [x, y] of [[176, 193], [194, 206], [207, 229], [211, 258]]) o += manh(tronD(x, y, 4.6), VANG, { cao: 1, day: 1 });
  for (const [x, y, r] of [[130, 262, 17], [168, 350, 17], [124, 420, 17], [206, 426, 15], [200, 292, 11], [122, 340, 11], [168, 468, 13]]) o += thoTron(x, y, r, sang(ao, .38));
  o += `<path d="M100 486Q164 504 228 486" fill="none" stroke="${VANG}" stroke-width="4"/>`;
  // tay trước, đưa sang cô dâu
  o += manh('M216 200C240 226 246 262 252 292C264 304 276 306 292 300L294 326C270 340 244 336 228 318C214 290 208 262 196 236Z', ao, { cao: 3 });
  o += `<path d="M284 302l3 25" stroke="${VANG}" stroke-width="5"/>`;
  // cổ, đầu
  o += manh('M150 142H178V176Q164 186 150 176Z', toi(NUOC_DA, .05), { cao: 0, day: 0 });
  o += manh('M146 160Q164 172 182 160L184 177Q164 190 144 177Z', ao, { cao: 1 });
  for (const s of [-1, 1]) o += manh(elipD(164 + s * 45, 112, 8, 11), NUOC_DA, { cao: 1, day: 1 });
  o += manh('M119 98C119 66 138 56 164 56C190 56 209 66 209 98C209 132 192 158 164 158C136 158 119 132 119 98Z', NUOC_DA, { cao: 2, day: 1.6 });
  o += mat(164, 109, false);
  // tóc mai và khăn xếp
  o += manh('M118 104C114 72 128 58 140 56H188C204 60 214 78 210 104C204 96 206 84 196 80C176 74 150 74 134 80C124 84 124 96 118 104Z', TOC, { cao: 1 });
  o += manh('M114 78C112 40 136 24 164 24C192 24 216 40 214 78C200 66 184 62 164 62C144 62 128 66 114 78Z', toi(ao, .18), { cao: 2 });
  for (const [dy, k] of [[0, .22], [10, .1], [20, 0]]) o += `<path d="M${119 + dy * .5} ${68 - dy}Q164 ${42 - dy * .8} ${209 - dy * .5} ${68 - dy}" fill="none" stroke="${sang(ao, k + .08)}" stroke-width="3.4" stroke-linecap="round"/>`;
  o += `<path d="M164 28L148 62M164 28L180 62" stroke="${sang(ao, .3)}" stroke-width="2.4"/>`;
  // hoa cài ngực
  o += hoaGiay(131, 228, 15, P.bac[0], 20) + la(133, 236, 70, 24, P.la[2]);
  return o;
}

function coDau(P) {
  const ao = P.aoNu, trang = tron(ao, '#ffffff', .5), sangAo = ao.startsWith('#f') && parseInt(ao.slice(3, 5), 16) > 200;
  const theu = sangAo ? P.bac[0] : '#f1c469';
  let o = '';
  // quần lụa
  o += manh('M262 330H338L372 556H318L300 420L282 556H232Z', sangAo ? P.bac[3] : '#f9f0e0', { cao: 2 });
  o += manh('M246 553H282Q286 567 272 569H242Q234 558 246 553Z', '#b8464a', { cao: 1 }) + manh('M320 553H356Q368 558 358 569H328Q316 567 320 553Z', '#b8464a', { cao: 1 });
  // tóc sau và búi
  o += manh('M254 132C250 84 272 72 300 72C330 72 352 86 346 134C344 164 352 176 340 186C330 192 322 180 320 170H278C274 184 258 190 250 176C244 164 256 156 254 132Z', TOC, { cao: 2 });
  // thân áo và hai vạt dài
  o += manh('M280 186C262 190 252 200 250 218C250 246 266 266 270 290C268 308 258 320 258 340C254 410 242 470 224 528Q296 552 376 528C356 470 346 410 342 340C342 320 332 308 330 290C334 266 350 246 350 218C348 200 338 190 320 186Q300 202 280 186Z', ao, { cao: 3, day: 3 });
  o += `<path d="M262 332C262 410 250 470 234 522M338 332C338 410 350 470 366 522" fill="none" stroke="${theu}" stroke-width="2.6" opacity=".9"/>`;
  o += `<path d="M232 517Q298 538 368 517" fill="none" stroke="${theu}" stroke-width="4"/>`;
  // thêu cành hoa ở vạt áo
  o += `<path d="M262 514C300 490 270 462 306 436C330 420 314 396 330 378" fill="none" stroke="${theu}" stroke-width="2.4"/>`;
  for (const [x, y, r] of [[274, 500, 14], [296, 466, 10], [288, 442, 7], [310, 428, 12], [322, 394, 8], [332, 374, 6], [336, 504, 11], [352, 484, 6], [250, 488, 6]]) o += hoaTheu(x, y, r, theu);
  for (const [x, y, a] of [[282, 484, -30], [300, 452, 200], [318, 410, -20], [288, 506, 10], [324, 508, 200]]) o += `<path d="${laD(18, 5)}" fill="${theu}" transform="translate(${x} ${y}) rotate(${a})"/>`;
  o += `<path d="M300 196V204Q282 212 266 232" fill="none" stroke="${theu}" stroke-width="2.4"/>`;
  // cổ, đầu
  o += manh('M288 160H312V192Q300 202 288 192Z', toi(NUOC_DA, .05), { cao: 0, day: 0 });
  o += manh('M284 177Q300 188 316 177L318 193Q300 205 282 193Z', ao, { cao: 1 }) + `<path d="M283 192Q300 204 317 192" fill="none" stroke="${theu}" stroke-width="2.4"/>`;
  o += `<path d="M287 195Q300 222 313 195" fill="none" stroke="${VANG}" stroke-width="2.4"/>` + manh(tronD(300, 214, 5.5), VANG, { cao: 1, day: 1 });
  for (const s of [-1, 1]) o += manh(elipD(300 + s * 40, 134, 6.5, 9), NUOC_DA, { cao: 1, day: 1 }) + manh(tronD(300 + s * 42, 147, 4.4), VANG, { cao: 1, day: 1 }) + manh(tronD(300 + s * 42, 157, 5.4), '#fdf6ea', { cao: 1, day: 1 });
  o += manh('M260 122C260 94 276 84 300 84C324 84 340 94 340 122C340 154 322 178 300 178C278 178 260 154 260 122Z', NUOC_DA, { cao: 2, day: 1.6 });
  o += mat(300, 133, true);
  o += manh('M258 126C254 94 272 78 300 78C328 78 346 94 342 126C332 110 322 98 304 94C296 108 276 112 266 112C262 116 260 120 258 126Z', TOC, { cao: 1 });
  // khăn vành (mấn)
  o += manh('M240 108C236 54 264 32 300 32C336 32 364 54 360 108C350 112 344 106 342 100C340 78 324 66 300 66C276 66 260 78 258 100C256 106 250 112 240 108Z', P.khan, { cao: 3, day: 3 });
  for (const [r, k] of [[53, .2], [44, .34]]) o += `<path d="M${300 - r} ${103 - (53 - r) * .3}C${300 - r} ${48 + (53 - r)} ${300 - r * .5} ${38 + (53 - r) * 1.2} 300 ${38 + (53 - r) * 1.2}C${300 + r * .5} ${38 + (53 - r) * 1.2} ${300 + r} ${48 + (53 - r)} ${300 + r} ${103 - (53 - r) * .3}" fill="none" stroke="${sang(P.khan, k)}" stroke-width="2.6"/>`;
  for (let a = 196; a <= 344; a += 18.5) o += manh(tronD(300 + Math.cos(a * RAD) * 49, 92 + Math.sin(a * RAD) * 50, 3.8), VANG, { cao: 1, day: 1 });
  o += hoaSu(348, 94, 15, 20);
  // hai tay áo ôm hoa
  o += manh('M256 206C238 232 232 266 240 292C248 312 270 314 292 304L288 282C276 286 266 286 262 278C260 260 266 244 276 228Z', ao, { cao: 3 });
  o += manh('M344 206C362 232 368 266 360 292C352 312 330 314 308 304L312 282C324 286 334 286 338 278C340 260 334 244 324 228Z', ao, { cao: 3 });
  // bó hoa
  const n = ngauNhien(41);
  for (const [a, d] of [[200, 50], [-20, 50], [160, 44], [20, 44], [-90, 42], [100, 38], [-140, 40], [-45, 40]]) o += la(300, 288, a, d, n.chon(P.la));
  for (const [x, y, r] of [[282, 276, 15], [318, 276, 15], [300, 262, 15], [284, 300, 13], [316, 300, 13]]) o += hoaGiay(x, y, r, n.chon(sangAo ? P.bac : ['#f7b6a6', '#fdf0dc', '#f09c97']), n.khoang(0, 120));
  o += hoaSu(300, 287, 20, 10);
  for (const [x, y] of [[268, 262], [334, 262], [300, 240], [270, 312], [330, 312]]) o += manh(tronD(x, y, 4), '#fffaf0', { cao: 1, day: 1 });
  o += manh(elipD(290, 313, 11, 9), NUOC_DA, { cao: 1, day: 1 }) + manh(elipD(310, 313, 11, 9), NUOC_DA, { cao: 1, day: 1 });
  o += `<path d="M296 320q-8 24 -16 36M304 320q6 22 18 32" fill="none" stroke="${sang(trang, .2)}" stroke-width="4" stroke-linecap="round"/>`;
  return o;
}
const doi = P => chuRe(P) + coDau(P);

/* =============================== Bụi cây, chậu gốm =============================== */
function chauGom(x, y, w, h, mau) {
  return manh(`M${x - w * .42} ${y - h}H${x + w * .42}C${x + w * .56} ${y - h * .6} ${x + w * .4} ${y - h * .12} ${x + w * .26} ${y}H${x - w * .26}C${x - w * .4} ${y - h * .12} ${x - w * .56} ${y - h * .6} ${x - w * .42} ${y - h}Z`, mau, { cao: 3, day: 3 })
    + manh(hopD(x - w * .52, y - h - 12, w * 1.04, 17, 7), sang(mau, .08), { cao: 2 })
    + `<path d="M${x - w * .45} ${y - h * .52}Q${x} ${y - h * .34} ${x + w * .45} ${y - h * .52}" fill="none" stroke="#fbe8c6" stroke-width="4"/>`
    + Array.from({ length: 5 }, (_, i) => `<path d="${tronD(x - w * .28 + i * w * .14, y - h * .66 + Math.sin(i / 4 * Math.PI) * h * .08, 3.6)}" fill="#fbe8c6"/>`).join('');
}
function bui(P, trai) {
  const n = ngauNhien(trai ? 53 : 59);
  let o = '';
  const tan = (x, y, rx, ry, m) => manh(luonD(x, y, rx, ry, 15, 1.3, n), m, { cao: 2 }) + Array.from({ length: 22 }, () => la(x + n.khoang(-rx, rx) * .8, y + n.khoang(-ry, ry) * .8, n.khoang(180, 360), n.khoang(24, 42), n.chon(P.la))).join('');
  if (trai) {
    o += tan(112, 190, 96, 70, P.la[3]) + tan(246, 224, 78, 48, P.la[0]);
    o += khomGiay(132, 124, 74, 52, P, n, { hoa: 17, la: 10, r: 18 });
    o += chauGom(132, 276, 104, 82, '#c4704a');
    o += tan(300, 258, 54, 28, P.la[2]) + tan(36, 258, 48, 30, P.la[2]);
    for (const [x, y, r] of [[262, 214, 17], [304, 244, 13], [230, 244, 12], [42, 244, 12], [350, 266, 10]]) o += hoaSu(x, y, r, n.khoang(0, 72));
  } else {
    o += tan(290, 196, 96, 66, P.la[1]) + tan(150, 234, 74, 44, P.la[0]);
    // đôi chum cúc vạn thọ
    for (let i = 0; i < 20; i++) { const x = 276 + n.khoang(-70, 70), y = 150 + n.khoang(-46, 46); o += la(x, y + 14, n.khoang(180, 360), 30, n.chon(P.la)); }
    for (const [x, y, r] of [[240, 150, 24], [290, 122, 28], [336, 160, 23], [282, 178, 21], [218, 190, 17], [352, 122, 17], [320, 196, 16]]) o += cuc(x, y, r, n);
    o += chauGom(286, 276, 112, 76, '#e7d6b5');
    o += tan(110, 258, 58, 28, P.la[2]) + tan(386, 258, 44, 32, P.la[3]);
    for (const [x, y, r] of [[122, 224, 17], [160, 250, 13], [78, 248, 12], [384, 238, 15]]) o += hoaGiay(x, y, r, n.chon(P.bac), n.khoang(0, 120), 2);
  }
  return o;
}
function cuc(x, y, r, n) {
  let o = '';
  for (const [k, so, m] of [[1, 16, '#e8942f'], [.74, 13, '#f2ab35'], [.48, 9, '#f8c447']]) {
    let d = '';
    for (let i = 0; i < so; i++) { const a = i / so * 360 + n.khoang(-5, 5); d += manh(tronD(0, -r * k * .74, r * k * .27), m, { cao: 0, day: 1 }).replace('<g ', `<g transform="rotate(${f(a)})" `); }
    o += `<g filter="url(#b1)">${d}<path d="${tronD(0, 0, r * k * .72)}" fill="${m}"/></g>`;
  }
  return dat(o + `<path d="${tronD(0, 0, r * .16)}" fill="#c9701f"/>`, x, y);
}

/* =============================== Mây, mặt trời, chim =============================== */
function may() {
  return manh('M30 118C6 116 6 84 32 80C30 52 64 40 84 56C94 22 150 18 166 52C190 34 228 48 224 78C256 80 258 116 230 118Z', '#fffaf0', { cao: 2 })
    + manh('M62 120C48 116 52 96 70 98C74 80 102 78 112 92C128 76 160 82 160 102C180 100 188 118 172 120Z', '#fdf0da', { cao: 1 });
}
function chim() {
  const c = '#34414a';
  return manh('M20 52C44 48 56 40 66 44C70 26 92 8 128 4C112 18 104 32 100 46C114 46 124 52 132 60L168 66L134 70L150 90L112 70C96 78 70 78 54 68C46 62 34 58 20 52Z', c, { cao: 2 })
    + manh('M56 62C72 72 96 72 108 64C98 78 70 80 56 62Z', '#fbf1de', { cao: 1, day: 1 })
    + manh('M70 52C62 36 40 26 14 24C32 34 42 46 52 58Z', sang(c, .1), { cao: 1 })
    + `<circle cx="38" cy="50" r="2.6" fill="#fff"/><path d="M20 52L10 51L22 57Z" fill="#d6703f"/>`;
}

/* =============================== Dây đèn treo 1000 x 230 =============================== */
function day(P) {
  const n = ngauNhien(67);
  let o = `<path d="M-10 18Q250 112 500 58Q750 112 1010 18" fill="none" stroke="#7a5638" stroke-width="3.4"/>`;
  const yAt = x => { const [a, b, c] = x < 500 ? [18, 112, 58] : [58, 112, 18]; const t = (x < 500 ? x + 10 : x - 500) / 510; return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c; };
  for (const [x, r, m, k] of [[84, 27, 0, 0], [196, 22, 1, 1], [318, 25, 2, 2], [682, 25, 1, 2], [804, 22, 2, 1], [916, 27, 0, 0]]) {
    const y = yAt(x);
    o += `<path d="M${x} ${f(y)}v14" stroke="#7a5638" stroke-width="2.4"/>` + denLong(x, y + 18, r, P.den[m], k);
  }
  for (let x = 24; x < 990; x += 38) { if ([84, 196, 318, 682, 804, 916].some(d => Math.abs(d - x) < 30)) continue; o += la(x, yAt(x), n.khoang(60, 120), 24, n.chon(P.la), { cao: 1 }); if (n() > .55) o += hoaGiay(x + 10, yAt(x + 10) + 6, 11, n.chon(P.bac), n.khoang(0, 120)); }
  return o;
}

/* =============================== Trời sau (trang đứng) 1000 x 800 =============================== */
function nhaXa(x, y, w, h, P, n) {
  const m = tron(P.xa, P.troi2, n.khoang(.05, .35));
  let o = manh(hopD(x, y, w, h, 2), tron(n.chon([P.tuong, P.vien, P.xa]), P.troi2, .34), { cao: 1 });
  o += manh(`M${x - 12} ${y + 4}Q${x + 6} ${y - 2} ${x + 12} ${y - 24}H${x + w - 12}Q${x + w - 6} ${y - 2} ${x + w + 12} ${y + 4}Z`, m, { cao: 1 });
  for (let i = 0; i < Math.floor(w / 34); i++) o += `<path d="${vomD(x + 10 + i * 34, y + 18, 16, 28)}" fill="${m}" opacity=".8"/>`;
  return o;
}
function troi(P) {
  const n = ngauNhien(71);
  const khung = 'M12 800V300C12 266 34 258 40 232C52 190 92 186 110 160C140 112 196 118 230 98C282 52 352 56 398 40C430 14 470 12 500 12C530 12 570 14 602 40C648 56 718 52 770 98C804 118 860 112 890 160C908 186 948 190 960 232C966 258 988 266 988 300V800Z';
  let o = manh(khung, P.vien, { cao: 0, day: 0 });
  o += `<linearGradient id="nentroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.troi}"/><stop offset=".72" stop-color="${P.troi2}"/></linearGradient>`;
  o += `<g transform="translate(500 800) scale(.955 .962) translate(-500 -800)"><clipPath id="khungtroi"><path d="${khung}"/></clipPath><g clip-path="url(#khungtroi)"><rect width="1000" height="800" fill="url(#nentroi)"/>`;
  // quầng nắng xếp lớp
  for (const [r, k] of [[330, .76], [262, .58], [196, .36]]) o += manh(tronD(500, 330, r), tron(P.nang, P.troi2, k), { cao: 1, day: 1.4, mep: sang(P.troi2, .6) });
  o += manh(tronD(500, 330, 134), sang(P.nang, .2), { cao: 2 });
  for (const [x, y, s] of [[96, 232, .8], [746, 170, .95], [330, 96, .55], [824, 330, .6]]) o += dat(may(), x, y, 0, s);
  // núi giấy
  o += manh('M0 560C90 470 150 452 220 490C280 420 360 400 430 470C500 520 560 440 650 430C740 424 790 500 840 488C900 470 950 490 1000 520V800H0Z', sang(P.doi, .24), { cao: 2 });
  for (const [x, y, w, h] of [[26, 520, 96, 150], [128, 548, 74, 130], [202, 530, 84, 150], [740, 532, 82, 150], [826, 506, 76, 170], [904, 542, 92, 140]]) o += nhaXa(x, y, w, h, P, n);
  o += manh('M0 640C80 590 150 612 210 636C290 582 380 612 450 650C560 590 660 600 730 646C810 598 900 600 1000 636V800H0Z', P.doi, { cao: 2 });
  for (const x of [24, 78, 270, 330, 690, 742, 940, 986]) o += manh(luonD(x, 646 + n.khoang(-14, 22), n.khoang(26, 40), n.khoang(34, 52), 11, 1.3, n), n.chon([P.doi2, sang(P.doi2, .12)]), { cao: 2 });
  o += manh('M0 700C120 668 230 690 330 704C470 668 600 686 720 704C840 674 940 682 1000 694V800H0Z', P.doi2, { cao: 3 });
  o += `</g></g>`;
  return o;
}

/* =============================== Nền gạch sân 1000 x 460 =============================== */
function san() {
  const n = ngauNhien(73);
  let o = `<rect width="1000" height="460" fill="#ecd7b4"/>`;
  const c = 78;
  for (let r = 0; r < 6; r++) for (let k = -1; k < 14; k++) o += manh(hopD(k * c + (r % 2) * c / 2 + 3, r * c + 3, c - 6, c - 6, 6), n.chon(['#e6c9a0', '#eed5ad', '#e3bf96', '#f0dab6']), { cao: 0, day: 2 });
  // lối vào nhà
  o += manh('M422 0H578L668 460H332Z', '#d99777', { cao: 1 });
  for (let y = 24; y < 460; y += 56) { const w = 78 + y * .19; o += manh(`M${500 - w + 12} ${y}H${500 + w - 12}L${500 + w - 4} ${y + 40}H${500 - w + 4}Z`, n.chon(['#e8b08e', '#e1a382']), { cao: 0, day: 2 }); }
  for (let i = 0; i < 54; i++) o += hoaGiay(n.khoang(30, 970), n.khoang(20, 440), n.khoang(7, 13), n.chon(['#d9607a', '#e8828a', '#f09c97']), n.khoang(0, 120));
  return o;
}

/* =============================== Cổng hoa cưới 760 x 720 =============================== */
function cong(P) {
  const n = ngauNhien(79);
  let o = '';
  const vong = (r, mau, cao) => manh(`M${380 - r} 718V380A${r} ${r} 0 0 1 ${380 + r} 380V718H${380 + r - 46}V380A${r - 46} ${r - 46} 0 0 0 ${380 - r + 46} 380V718Z`, mau, { cao, day: 3.4 });
  o += vong(318, P.vien, 3) + vong(280, P.tuong, 2) + vong(240, P.ngoi, 2);
  for (let a = 182; a <= 358; a += 11) o += manh(tronD(380 + Math.cos(a * RAD) * 295, 380 + Math.sin(a * RAD) * 295, 5), VANG, { cao: 1, day: 1 });
  // biển hỷ trên đỉnh
  for (const [x, y, rx, ry, h, l] of [[150, 214, 78, 66, 22, 16], [236, 124, 76, 50, 18, 13], [104, 316, 50, 62, 13, 11], [330, 80, 50, 30, 8, 8], [96, 420, 30, 44, 6, 7], [598, 196, 74, 64, 20, 15], [660, 288, 48, 56, 12, 10], [668, 592, 54, 56, 12, 10], [98, 640, 62, 56, 14, 11], [520, 104, 48, 30, 7, 7]]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: l, r: 20 });
  for (const [x, y, r] of [[198, 188, 30], [128, 268, 22], [276, 104, 20], [612, 232, 28], [558, 152, 18], [126, 616, 24], [650, 566, 22]]) o += hoaSu(x, y, r, n.khoang(0, 72));
  for (const [x, y, m] of [[258, 232, 0], [502, 232, 1]]) o += `<path d="M${x} ${y - 66}v66" stroke="#7a5638" stroke-width="3"/>` + denLong(x, y, 25, P.den[m], m);
  o += manh(tronD(380, 96, 60), VANG, { cao: 3 }) + manh(tronD(380, 96, 50), '#c3463a', { cao: 1 });
  o += `<text x="380" y="126" font-family="'SimSun','Microsoft YaHei',serif" font-size="82" font-weight="700" text-anchor="middle" fill="#ffe6ae">囍</text>`;
  return o;
}

/* =============================== Huy hiệu hỷ và đôi chim 640 x 520 =============================== */
function hy(P) {
  const n = ngauNhien(89);
  let o = '';
  // quạt giấy xếp
  for (const [r, m, so] of [[268, P.vien, 22], [214, P.nang, 18], [160, P.tuong, 14]]) {
    let d = '';
    for (let i = 0; i < so; i++) { const a = i / so * 360; const b = (i + 1) / so * 360; const p = g => `${f(320 + Math.cos(g * RAD) * r * .9)} ${f(262 + Math.sin(g * RAD) * r * .9)}`; d += (i ? '' : `M${p(a)}`) + `A${f(r * .15)} ${f(r * .15)} 0 0 1 ${p(b)}`; }
    o += manh(d + 'Z', m, { cao: 2 });
    for (let i = 0; i < so; i++) { const a = (i + .5) / so * 360 * RAD; o += `<path d="M320 262L${f(320 + Math.cos(a) * r * .88)} ${f(262 + Math.sin(a) * r * .88)}" stroke="${toi(m, .14)}" stroke-width="1.6" opacity=".6"/>`; }
  }
  o += manh(tronD(320, 262, 116), '#c3463a', { cao: 3 }) + `<circle cx="320" cy="262" r="101" fill="none" stroke="#ffe2a2" stroke-width="3.4" stroke-dasharray="2 8" stroke-linecap="round"/>`;
  o += `<g filter="url(#b1)"><text x="320" y="316" font-family="'SimSun','Microsoft YaHei',serif" font-size="152" font-weight="700" text-anchor="middle" fill="#ffe6ae">囍</text></g>`;
  for (const s of [-1, 1]) {
    for (const [dx, y, rx, ry, h] of [[196, 392, 60, 44, 12], [120, 438, 56, 32, 9], [244, 330, 36, 32, 6]]) o += khomGiay(320 + s * dx, y, rx, ry, P, n, { hoa: h, la: 9, r: 19 });
    o += hoaSu(320 + s * 176, 380, 26, n.khoang(0, 72));
  }
  o += khomGiay(320, 456, 66, 28, P, n, { hoa: 9, la: 9, r: 18 }) + hoaSu(320, 448, 28, 8);
  o += dat(chim(), 40, 66, 12, .95) + dat(chim(), 600, 66, -12, -.95, .95);
  return o;
}

/* =============================== Góc hoa (đặt ở khung ảnh, góc trang) 460 x 460 =============================== */
function goc(P) {
  const n = ngauNhien(97);
  let o = '';
  for (const [x, y, a, d] of [[130, 330, -80, 210], [130, 330, 6, 220], [130, 330, -42, 190], [130, 330, 48, 130], [130, 330, -130, 110], [130, 330, 130, 100]]) o += la(x, y, a, d, n.chon(P.la), { rong: d * .2, cao: 2 });
  for (const [x, y, a, d] of [[150, 310, -62, 190], [160, 330, -18, 200]]) {
    o += `<path d="M${x} ${y}q${f(Math.cos(a * RAD) * d * .5 - 12)} ${f(Math.sin(a * RAD) * d * .5 - 12)} ${f(Math.cos(a * RAD) * d)} ${f(Math.sin(a * RAD) * d)}" fill="none" stroke="#5f7a44" stroke-width="4"/>`;
    for (let k = .3; k < 1; k += .14) for (const s of [-1, 1]) o += la(x + Math.cos(a * RAD) * d * k, y + Math.sin(a * RAD) * d * k - 6, a + s * 55, 38 * (1.2 - k * .6), n.chon(P.la));
  }
  o += khomGiay(132, 322, 106, 90, P, n, { hoa: 22, la: 14, r: 26 });
  o += khomGiay(262, 372, 58, 44, P, n, { hoa: 8, la: 7, r: 21 }) + khomGiay(96, 212, 46, 48, P, n, { hoa: 7, la: 6, r: 19 });
  o += hoaSu(146, 316, 54, 14) + hoaSu(232, 358, 34, 40) + hoaSu(86, 246, 27, 0);
  for (const [x, y, r] of [[348, 330, 12], [380, 360, 9], [150, 124, 12], [122, 96, 8]]) o += hoaGiay(x, y, r, n.chon(P.bac), n.khoang(0, 120));
  return o;
}

/* =============================== Phong bì 640 x 420 =============================== */
function phongBiSau(P) {
  return manh(hopD(30, 90, 580, 310, 12), toi(P.ngoi, .1), { cao: 2 })
    + manh('M36 96L320 4L604 96Z', P.ngoi, { cao: 2 }) + manh('M70 92L320 14L570 92Z', sang(P.tuong, .36), { cao: 1 });
}
function phongBiTruoc(P) {
  const n = ngauNhien(103);
  let o = manh('M30 96L320 262L610 96V390Q610 400 598 400H42Q30 400 30 390Z', sang(P.ngoi, .06), { cao: 3, day: 3 });
  o += manh('M32 398L268 226Q320 192 372 226L608 398Z', sang(P.ngoi, .15), { cao: 2 });
  o += `<path d="M44 114L320 274L596 114" fill="none" stroke="#f6d591" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`;
  o += khomGiay(104, 366, 74, 36, P, n, { hoa: 9, la: 9, r: 19 }) + khomGiay(552, 372, 60, 30, P, n, { hoa: 6, la: 8, r: 18 }) + hoaSu(106, 360, 30, 12);
  o += manh(tronD(320, 254, 44), VANG, { cao: 3 }) + manh(tronD(320, 254, 35), '#c3463a', { cao: 1 });
  o += `<text x="320" y="275" font-family="'SimSun','Microsoft YaHei',serif" font-size="58" font-weight="700" text-anchor="middle" fill="#ffe6ae">囍</text>`;
  return o;
}

/* =============================== Bình hoa 460 x 520 =============================== */
function binh(P) {
  const n = ngauNhien(107);
  let o = '';
  const canh = (d) => `<path d="${d}" fill="none" stroke="#5f7a44" stroke-width="5" stroke-linecap="round"/>`;
  o += canh('M230 340C220 240 170 190 106 160') + canh('M232 340C240 220 226 130 238 70') + canh('M236 340C256 250 300 190 366 150') + canh('M230 340C200 280 130 280 84 290') + canh('M238 340C280 280 340 280 386 292');
  for (const [x, y, a] of [[176, 214, 160], [134, 176, 250], [232, 200, -150], [234, 130, -30], [288, 208, 20], [334, 170, -110], [150, 290, 110], [320, 288, 60], [200, 270, 200], [270, 270, -20]]) o += la(x, y, a, n.khoang(56, 78), n.chon(P.la), { cao: 2 }) + la(x, y, a + 70, n.khoang(40, 60), n.chon(P.la));
  for (const [x, y, rx, ry, h] of [[106, 158, 56, 44, 11], [366, 150, 54, 44, 10], [84, 292, 38, 30, 6], [386, 294, 36, 30, 6]]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: 7, r: 21 });
  o += hoaSu(238, 76, 36, 10) + hoaSu(204, 110, 24, 40) + hoaSu(272, 112, 22, 0);
  o += cuc(176, 246, 36, n) + cuc(300, 240, 38, n) + cuc(236, 200, 30, n);
  o += khomGiay(236, 300, 90, 34, P, n, { hoa: 10, la: 10, r: 20 });
  o += manh('M190 316H282L276 346C330 366 352 400 340 446C330 486 300 500 294 514H178C172 500 142 486 132 446C120 400 142 366 196 346Z', '#f4ead4', { cao: 3, day: 3.4 });
  o += manh('M138 410Q236 440 334 410L336 446Q236 480 136 446Z', P.cua, { cao: 1 });
  for (let x = 160; x <= 312; x += 30) o += hoaTheu(x, 440 + Math.sin((x - 136) / 200 * Math.PI) * 15, 10, '#fbeecb');
  o += manh(hopD(182, 306, 108, 18, 9), '#f4ead4', { cao: 2 });
  return o;
}

/* =============================== Bìa sách 720 x 1000 =============================== */
function bia(P) {
  const n = ngauNhien(109);
  let o = `<rect width="720" height="1000" fill="${P.bia}"/>`;
  // viền ép nổi hai lớp và vòm cửa sổ giữa bìa
  o += manh(`M26 26H694V974H26Z M44 44V956H676V44Z`, P.vien, { cao: 2 });
  o += `<path d="${hopD(60, 60, 600, 880, 4)}" fill="none" stroke="${VANG}" stroke-width="3"/><path d="${hopD(70, 70, 580, 860, 3)}" fill="none" stroke="${VANG}" stroke-width="1.4"/>`;
  o += manh('M104 842V330C104 188 218 100 360 100C502 100 616 188 616 330V842Z', P.vien, { cao: 2 });
  o += manh('M122 826V332C122 200 228 118 360 118C492 118 598 200 598 332V826Z', sang(P.giay, .45), { cao: 1 });
  // chân trang: phố nhỏ cắt giấy
  for (const [x, y, w, h] of [[84, 852, 70, 70], [164, 838, 92, 84], [272, 860, 66, 62], [386, 856, 72, 66], [468, 840, 90, 82], [570, 854, 66, 68]]) o += nhaXa(x, y, w, h, { ...P, troi2: P.vien }, n);
  for (let x = 66; x <= 660; x += 44) o += manh(luonD(x, 932 + n.khoang(-6, 8), n.khoang(28, 38), n.khoang(18, 28), 10, 1.3, n), n.chon([P.doi, P.doi2, P.la[0]]), { cao: 2 });
  // hoa giấy đổ góc trên trái
  const canh = d => `<path d="${d}" fill="none" stroke="#6b4a30" stroke-width="6" stroke-linecap="round"/>`;
  o += canh('M-10 150C80 110 130 60 270 52') + canh('M60 100C40 200 80 250 62 350');
  for (const [x, y, rx, ry, h] of [[74, 74, 100, 74, 26], [212, 62, 72, 38, 14], [50, 200, 52, 66, 14], [80, 308, 36, 46, 8], [310, 50, 40, 22, 5], [160, 132, 38, 30, 7]]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: Math.round(h * .75), r: 23 });
  o += hoaSu(130, 112, 38, 10) + hoaSu(60, 160, 24, 40);
  // góc dưới phải
  o += canh('M730 640C640 700 660 800 560 880');
  for (const [x, y, rx, ry, h] of [[652, 850, 76, 80, 21], [560, 912, 66, 40, 12], [672, 722, 40, 52, 9], [464, 942, 40, 24, 5]]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: Math.round(h * .75), r: 23 });
  o += hoaSu(622, 842, 36, 0) + hoaSu(676, 770, 22, 30) + hoaSu(540, 902, 24, 50);
  o += dat(chim(), 560, 120, -14, -.62, .62) + dat(chim(), 636, 190, -8, -.44, .44);
  return o;
}

/* =============================== Thớ nền =============================== */
const nenGiay = () => `<rect width="360" height="360" fill="#ffffff"/><filter id="soi" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  .5 0 0 0 -.19"/></filter><rect width="360" height="360" filter="url(#soi)"/><filter id="van" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".025 .09" numOctaves="3" seed="9" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .38  0 0 0 0 .22  .34 0 0 0 -.14"/></filter><rect width="360" height="360" filter="url(#van)"/>`;

/* =============================== Ảnh minh hoạ 900 x 1200 =============================== */
function anh(i) {
  const P = BANG[i === 3 || i === 6 ? 'troi-trong' : i === 5 ? 'hong-gach' : 'nang-mai'];
  const n = ngauNhien(200 + i);
  const nen = (c1, c2) => `<linearGradient id="anen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="900" height="1200" fill="url(#anen)"/>`;
  const dayDen = (y, s = 1) => dat(day(P), -60, y, 0, 1.02 * s);
  const buiHai = (y, s) => dat(bui(P, true), -60, y, 0, s) + dat(bui(P, false), 960 - 430 * s, y, 0, s);
  const tanHoa = () => { let o = ''; for (const [x, y, rx, ry, h] of [[40, 60, 150, 110, 30], [250, 20, 110, 60, 14], [870, 90, 130, 130, 30], [660, 10, 110, 56, 12], [10, 240, 60, 90, 10], [900, 300, 60, 90, 10]]) o += khomGiay(x, y, rx, ry, P, n, { hoa: h, la: Math.round(h * .7), r: 30 }); return o; };
  if (i === 1) return nen(P.troi, P.troi2) + dat(troi(P), -50, 220, 0, 1) + `<rect y="1015" width="900" height="185" fill="#ecd7b4"/>` + dat(san(), -50, 1015) + dat(cong(P), 70, 300, 0, 1.09) + dat(doi(P), 175, 410, 0, 1.2) + buiHai(900, 1.06) + dayDen(10);
  if (i === 2) {
    const nhan = (x, y, r, goc) => `<g transform="translate(${x} ${y}) rotate(${goc})" filter="url(#b3)"><ellipse rx="${r}" ry="${r * .82}" fill="none" stroke="#a9772c" stroke-width="40"/><ellipse rx="${r}" ry="${r * .82}" fill="none" stroke="#e6bb5c" stroke-width="30" transform="translate(-2 -4)"/><ellipse rx="${r - 4}" ry="${r * .82 - 4}" fill="none" stroke="#fff0be" stroke-width="7" stroke-linecap="round" stroke-dasharray="${r * 1.5} ${r * .8} ${r * .5} ${r * 4}" transform="translate(-3 -9)"/></g>`;
    return nen(sang(P.giay, .2), '#efd9bd') + dat(hy(P), -70, 150, 0, 1.62) + manh(elipD(450, 850, 330, 120), P.vien, { cao: 3 }) + manh(elipD(450, 836, 290, 96), '#c3463a', { cao: 1 }) + nhan(372, 790, 128, -14) + nhan(540, 826, 116, 18) + manh('M318 662l26 -26h56l26 26l-54 56Z', '#fbf6ea', { cao: 2 }) + dat(goc(P), -90, 760, 0, 1.15) + dat(goc(P), 990, 760, 0, -1.15, 1.15) + tanHoa();
  }
  if (i === 3) {
    let o = nen(P.troi, P.troi2) + dat(troi(P), -50, 140, 0, 1);
    o += manh('M0 890Q230 862 450 890T900 884V1200H0Z', '#7fb3b3', { cao: 3 });
    for (let y = 940; y < 1180; y += 44) for (let x = 20; x < 880; x += 150) o += `<path d="M${f(x + n.khoang(-30, 60))} ${y}q34 -12 68 0" fill="none" stroke="#e4f2ea" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
    // thuyền hoa
    o += dat(doi(P), 190, 400, 0, 1.12);
    o += manh('M90 930C200 962 700 962 810 930C772 1052 660 1086 450 1086C240 1086 128 1052 90 930Z', P.go, { cao: 3, day: 5 });
    o += manh('M90 930C200 962 700 962 810 930L798 964C660 1000 240 1000 102 964Z', P.vien, { cao: 2 });
    for (const x of [150, 250, 650, 750]) o += hoaGiay(x, 968, 22, n.chon(P.bac), n.khoang(0, 120), 2) + la(x, 972, 20, 40, P.la[0]) + la(x, 972, 160, 40, P.la[2]);
    for (const [x, y, k] of [[180, 1130, 0], [450, 1154, 1], [730, 1120, 2]]) o += manh(`M${x - 40} ${y}q40 22 80 0l-12 26h-56Z`, P.den[k], { cao: 2 }) + `<circle cx="${x}" cy="${y - 6}" r="22" fill="#ffe9a6" opacity=".6"/>`;
    return o + dayDen(20) + dat(cau(), -80, 330, 0, .92) + dat(su(), 650, 470, 0, .95);
  }
  if (i === 4 || i === 5) {
    const nam = i === 4;
    let o = nen(sang(P.giay, .3), P.giay);
    for (const [r, m] of [[420, P.vien], [372, nam ? P.doi : P.nang], [318, sang(nam ? P.troi : P.troi, .15)]]) o += manh(`M${450 - r} 1200V540A${r} ${r} 0 0 1 ${450 + r} 540V1200Z`, m, { cao: 3, day: 4 });
    for (let k = 0; k < 30; k++) o += hoaGiay(n.khoang(190, 710), n.khoang(300, 980), n.khoang(9, 15), n.chon(P.bac), n.khoang(0, 120));
    // chân dung nửa người phóng lớn
    o += nam ? dat(chuRe(P), 450 - 164 * 2.5, 250, 0, 2.5) : dat(coDau(P), 450 - 300 * 2.5, 240, 0, 2.5);
    o += dat(goc(P), -110, 770, 0, 1.2) + dat(goc(P), 1010, 770, 0, -1.2, 1.2);
    return o + tanHoa();
  }
  // lời cảm ơn: đôi uyên ương dưới giàn đèn buổi chiều
  return nen(P.nang, P.troi2) + dat(troi({ ...P, troi: tron(P.nang, '#ffffff', .25) }), -50, 220) + `<rect y="1015" width="900" height="185" fill="#ecd7b4"/>` + dat(san(), -50, 1015) + dat(nha(P), 130, 330, 0, 1) + dat(giayNha(P), 90, 330) + dat(doi(P), 190, 480, 0, 1.12) + buiHai(910, 1.02) + dayDen(40) + dayDen(150, .98);
}

/* =============================== Danh sách tờ =============================== */
export function danhSach() {
  const ds = [];
  const them = (ten, w, h, ve, k) => ds.push({ ten, co: k, ve: () => ({ w, h, svg: to(w, h, ve) }) });
  for (const [ma, P] of Object.entries(BANG)) {
    them(`troi-${ma}`, 1000, 800, () => troi(P));
    them(`nha-${ma}`, 640, 724, () => nha(P));
    them(`giay-${ma}`, 720, 724, () => giayNha(P));
    them(`doi-${ma}`, 460, 580, () => doi(P));
    them(`den-${ma}`, 1000, 230, () => day(P));
    them(`bia-${ma}`, 720, 1000, () => bia(P));
    them(`goc-${ma}`, 460, 460, () => goc(P));
    them(`cong-${ma}`, 760, 724, () => cong(P));
    them(`hy-${ma}`, 640, 520, () => hy(P));
    them(`pbs-${ma}`, 640, 410, () => phongBiSau(P), .8);
    them(`pbt-${ma}`, 640, 410, () => phongBiTruoc(P), .8);
    them(`bui-t-${ma}`, 420, 290, () => bui(P, true), .85);
    them(`bui-p-${ma}`, 430, 290, () => bui(P, false), .85);
    them(`binh-${ma}`, 460, 524, () => binh(P), .85);
  }
  them('cau', 320, 820, cau, .85);
  them('su', 360, 560, su, .85);
  them('may', 264, 136, may);
  them('chim', 180, 100, chim);
  them('san', 1000, 460, san, .8);
  them('nen', 360, 360, nenGiay);
  for (let i = 1; i <= 6; i++) them(`anh${i}`, 900, 1200, () => anh(i));
  return ds;
}

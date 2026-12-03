// Tranh trầu cau, lá, hoa: dùng lại bút vẽ hoa lá của Vườn Trắng, thêm lá trầu, quả cau, buồng cau, hoa cúc.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import * as H from '../../../packages/themes/vuon-trang/tools/hoa-ve.mjs';
import { songHy } from './trap.mjs';

const f = n => Math.round(n * 10) / 10, RAD = Math.PI / 180;

Object.assign(H.SAC, {
  son: { ngoai: ['#8e0a16', '#e63a3c'], trong: ['#700512', '#d0242f'], tim: ['#4d020b', '#a80f1f'], vien: '#ff9a8a', gan: '#5c0310' },
  dao: { ngoai: ['#e8847a', '#ffd6c8'], trong: ['#d9655f', '#ffbcab'], tim: ['#b8403f', '#f28f80'], vien: '#fff0e8', gan: '#b4524a' },
  nga: { ngoai: ['#f1d8a8', '#fffaec'], trong: ['#e6c083', '#fff0cf'], tim: ['#c99a4e', '#f6dca6'], vien: '#fffdf4', gan: '#b8955a' },
});

const lg = (id, ds, v = false) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${ds.map((c, i) => `<stop offset="${i / (ds.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, ds, cx = .38, cy = .32, r = .75) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const TRAU = { tuoi: ['#c4e169', '#7fb336', '#3f7a22', '#2b5c1a'], dam: ['#86b348', '#4c8329', '#265619', '#173b11'], non: ['#e6f08e', '#b0d24c', '#6fa02e', '#4a7d22'] };
const defs = () => '<defs>'
  + Object.entries(TRAU).map(([k, [a, b, c, d]]) => lg(`tr-${k}-a`, [c, b, a]) + lg(`tr-${k}-b`, [d, c, b])).join('')
  + rg('cau-x', [[0, '#f4f7b4'], [.34, '#a9c542'], [.78, '#5c7d1c'], [1, '#33490e']])
  + rg('cau-v', [[0, '#fff0b0'], [.34, '#ffb43a'], [.76, '#d4621a'], [1, '#8a3208']])
  + rg('cuc', [[0, '#fff6c2'], [.5, '#ffd24a'], [1, '#d8860e']], .5, .5, .55)
  + rg('bong', [[0, '#ffffff', .75], [1, '#ffffff', 0]], .5, .5, .5)
  + rg('dia', [[0, '#e02a2c'], [.7, '#a30b17'], [1, '#64040c']], .42, .34, .8)
  + lg('kim', ['#fff4c2', '#e0ad48', '#8d5c14', '#f4d379', '#a8741f'], true)
  + '</defs>';
const svg = (w, h, noi) => ({ w, h, ma: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${H.defs()}${defs()}${noi}</svg>` });
const g = (x, y, goc, noi, them = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(goc)})"${them}>${noi}</g>`;
const cuc_ = (a, b, c, t) => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);

// lá trầu hình tim, gân cong, mặt bóng; cuống ở gốc toạ độ, mũi lá theo trục x
function laTrau(x, y, goc, d, tone, n) {
  const P = (...s) => s.map(v => f(v * d)).join(' '), lech = n.khoang(-.07, .07);
  const tren = `M${P(.1, 0)}C${P(-.04, -.16)} ${P(0, -.45)} ${P(.29, -.45)}C${P(.6, -.45)} ${P(.8, -.24 + lech)} ${P(.88, -.09 + lech)}Q${P(.94, -.01 + lech)} ${P(1.07, lech)}C${P(.72, lech * .4)} ${P(.42, 0)} ${P(.1, 0)}Z`;
  const duoi = `M${P(.1, 0)}C${P(-.04, .16)} ${P(0, .46)} ${P(.3, .46)}C${P(.61, .45)} ${P(.81, .25 + lech)} ${P(.89, .1 + lech)}Q${P(.95, .02 + lech)} ${P(1.07, lech)}C${P(.72, lech * .4)} ${P(.42, 0)} ${P(.1, 0)}Z`;
  let ra = `<path d="M${P(-.17, .05)}Q${P(-.04, -.04)} ${P(.11, 0)}" stroke="#6d9a2c" stroke-width="${f(d * .028)}" fill="none" stroke-linecap="round"/>`
    + `<path d="${tren}" fill="url(#tr-${tone}-a)"/><path d="${duoi}" fill="url(#tr-${tone}-b)"/>`
    + `<ellipse cx="${f(d * .36)}" cy="${f(-d * .2)}" rx="${f(d * .27)}" ry="${f(d * .1)}" transform="rotate(8 ${f(d * .36)} ${f(-d * .2)})" fill="url(#bong)" opacity=".5"/>`;
  const gan = (p, w, o) => `<path d="${p}" fill="none" stroke="#eaf7b8" stroke-width="${f(d * w)}" stroke-opacity="${o}" stroke-linecap="round"/>`;
  ra += gan(`M${P(.1, 0)}C${P(.42, 0)} ${P(.72, lech * .4)} ${P(.97, lech * .93)}`, .014, .8);
  for (const s of [-1, 1]) {
    ra += gan(`M${P(.11, 0)}C${P(.14, s * .2)} ${P(.4, s * .36)} ${P(.72, s * .17 + lech * .7)}`, .008, .62)
      + gan(`M${P(.11, 0)}C${P(.04, s * .2)} ${P(.12, s * .34)} ${P(.32, s * .39)}`, .006, .45)
      + gan(`M${P(.34, lech * .1)}Q${P(.5, s * .13)} ${P(.8, s * .09 + lech * .7)}`, .006, .45);
    for (const t of [.22, .34, .48]) ra += gan(`M${P(t, s * (.17 + t * .24))}q${P(.05, s * .07)} ${P(.1, s * .09)}`, .0035, .32);
  }
  ra += `<path d="${tren}" fill="none" stroke="#d6ee8c" stroke-width="${f(d * .006)}" stroke-opacity=".75"/>`;
  return g(x, y, goc, ra, ' filter="url(#sd2)"');
}
// quả cau có đài
function quaCau(x, y, r, goc, chin = false) {
  let ra = `<ellipse rx="${f(r * .74)}" ry="${f(r)}" fill="url(#cau-${chin ? 'v' : 'x'})"/>`
    + `<ellipse cx="${f(-r * .26)}" cy="${f(-r * .28)}" rx="${f(r * .13)}" ry="${f(r * .28)}" transform="rotate(18 ${f(-r * .26)} ${f(-r * .28)})" fill="#fff" opacity=".6"/>`;
  for (const [dx, a] of [[-.46, -26], [-.2, -8], [.12, 6], [.42, 24]]) ra += g(dx * r, -r * .72, a, `<path d="M0 ${f(-r * .32)}C${f(r * .3)} ${f(-r * .18)} ${f(r * .27)} ${f(r * .24)} 0 ${f(r * .42)}C${f(-r * .27)} ${f(r * .24)} ${f(-r * .3)} ${f(-r * .18)} 0 ${f(-r * .32)}Z" fill="#8c8a36" stroke="#e2dc8c" stroke-width="${f(r * .04)}" stroke-opacity=".6"/>`);
  return g(x, y, goc, ra, ' filter="url(#sd)"');
}
// buồng cau: cuống chính rủ xuống, nhánh mang quả
function buongCau(a, b, c, so, r, n, chin = .18) {
  let cuong = `<path d="M${a}Q${b} ${c}" fill="none" stroke="#8d9c3e" stroke-width="${f(r * .62)}" stroke-linecap="round"/>`, qua = [];
  for (let i = 0; i < so; i++) {
    const t = .16 + .84 * i / so, [x, y] = cuc_(a, b, c, t), s = i % 2 ? 1 : -1;
    const ex = x + s * n.khoang(r * .4, r * 2.5) * (1.15 - t * .55), ey = y + n.khoang(r * .3, r * 1.9);
    cuong += `<path d="M${f(x)} ${f(y)}Q${f((x + ex) / 2)} ${f(y - r * .2)} ${f(ex)} ${f(ey - r * .7)}" fill="none" stroke="#a3b04a" stroke-width="${f(r * .17)}"/>`;
    qua.push([ex, ey, r * n.khoang(.86, 1.08), -s * n.khoang(2, 24), n() < chin]);
  }
  qua.push([c[0], c[1] + r, r, 0, false]);
  return cuong + qua.sort((p, q) => p[1] - q[1]).map(q => quaCau(...q)).join('');
}
function hoaCuc(x, y, R, n) {
  let ra = '';
  [[22, 1, 0], [19, .8, 8], [15, .6, 3], [11, .42, 14]].forEach(([so, k, l]) => {
    let o = '';
    for (let i = 0; i < so; i++) {
      const h = R * k * n.khoang(.88, 1.06), w = h * .19;
      o += `<path transform="rotate(${f(i * 360 / so + l + n.khoang(-4, 4))})" d="M0 0C${f(-w)} ${f(-h * .3)} ${f(-w * .95)} ${f(-h * .92)} ${f(w * .1)} ${f(-h)}C${f(w * 1.1)} ${f(-h * .9)} ${f(w)} ${f(-h * .3)} 0 0Z" fill="url(#cuc)" stroke="#a85c06" stroke-width="${f(R * .008)}"/>`;
    }
    ra += `<g filter="url(#sd)">${o}</g>`;
  });
  ra += `<circle r="${f(R * .16)}" fill="url(#cau-v)"/>`;
  return g(x, y, n.khoang(0, 40), ra, ' filter="url(#sd2)"');
}
function hat(x, y, goc, dai, n, so = 6) { // chùm quả vàng li ti
  let ra = '';
  for (let i = 0; i < so; i++) {
    const a = (goc + n.khoang(-34, 34)) * RAD, d = dai * n.khoang(.5, 1), ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d;
    ra += `<path d="M${f(x)} ${f(y)}Q${f((x + ex) / 2 + n.khoang(-16, 16))} ${f((y + ey) / 2 + n.khoang(-16, 16))} ${f(ex)} ${f(ey)}" fill="none" stroke="#d9ac4c" stroke-width="3"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${f(n.khoang(6, 10))}" fill="url(#vang)" filter="url(#sd)"/>`;
  }
  return ra;
}
const hoa = (ds, n) => ds.map(([loai, x, y, r, mau]) => loai === 'cuc' ? hoaCuc(x, y, r, n) : H.veHoa([[loai, x, y, r, mau]], n)).join('');
const quat = (n, cx, cy, so, tu, den, goc, dai, tones) => Array.from({ length: so }, (_, i) => {
  const a = tu + (den - tu) * i / (so - 1) + n.khoang(-3, 3);
  return laTrau(cx + Math.cos(a * RAD) * goc, cy + Math.sin(a * RAD) * goc, a, dai * n.khoang(.93, 1.06), tones[i % tones.length], n);
}).join('');
const xenKe = ds => ds.sort((a, b) => Math.abs(b[0] + 90) - Math.abs(a[0] + 90));

// đĩa vàng viền cánh, giữa là chữ song hỷ
function diaHy() {
  let dia = `<circle r="158" fill="url(#kim)"/>`;
  for (let i = 0; i < 24; i++) dia += g(Math.cos(i * 15 * RAD) * 154, Math.sin(i * 15 * RAD) * 154, 0, `<circle r="20" fill="url(#kim)"/>`);
  dia += `<circle r="140" fill="url(#kim)" transform="rotate(180)"/><circle r="127" fill="url(#dia)"/><circle r="114" fill="none" stroke="url(#kim)" stroke-width="4"/>`;
  for (let i = 0; i < 48; i++) dia += `<circle cx="${f(Math.cos(i * 7.5 * RAD) * 102)}" cy="${f(Math.sin(i * 7.5 * RAD) * 102)}" r="3.4" fill="#f4d67e"/>`;
  dia += songHy(2, 5, 138, '#4f0208', 8.4) + songHy(0, 0, 138, 'url(#kimU)', 8);
  dia = `<defs><linearGradient id="kimU" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="100"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#eec25c"/><stop offset=".7" stop-color="#b98428"/><stop offset="1" stop-color="#ffe9a4"/></linearGradient></defs>` + dia;
  return dia;
}

// mâm trầu cau xoè quạt, mọc lên từ lòng tráp
function trauCau() {
  const n = H.ngauNhien(211), cx = 600, cy = 800;
  let ra = '';
  for (const [a, b, c] of [[[560, 700], [250, 330], [40, 360]], [[640, 700], [950, 330], [1160, 360]], [[570, 640], [380, 150], [210, 90]], [[630, 640], [820, 150], [990, 90]]]) ra += H.duongXi(a, b, c, 13, 128, 'tham', n);
  ra += quat(n, cx, cy, 13, -188, 8, 190, 330, ['dam', 'tuoi', 'dam']);
  ra += quat(n, cx, cy, 11, -178, -2, 110, 285, ['tuoi', 'non', 'tuoi']);
  ra += hat(380, 460, -125, 190, n, 8) + hat(820, 460, -55, 190, n, 8) + H.baby(600, 380, -90, 240, n, 9);
  ra += quat(n, cx, cy + 20, 8, -196, 16, 50, 230, ['non', 'tuoi']);
  ra += buongCau([440, 520], [270, 520], [265, 700], 15, 37, n) + buongCau([760, 520], [930, 520], [935, 700], 15, 37, n);
  ra += g(600, 505, 0, diaHy(), ' filter="url(#sd2)"');
  ra += H.canhLa([520, 780], [350, 760], [230, 860], 6, 120, 'tham', n) + H.canhLa([680, 780], [850, 760], [970, 860], 6, 120, 'tham', n);
  ra += hoa([['mauDon', 600, 758, 122, 'son'], ['hong', 428, 772, 90, 'dao'], ['hong', 772, 772, 94, 'nga'], ['cuc', 300, 826, 78], ['cuc', 906, 818, 74], ['hoaNho', 520, 668, 38, 'nga'], ['hoaNho', 694, 666, 42, 'nga'], ['mauDon', 512, 862, 66, 'dao'], ['hong', 690, 864, 70, 'son'], ['hoaNho', 196, 806, 34, 'dao'], ['hoaNho', 1010, 808, 32, 'nga']], n);
  return svg(1200, 960, ra);
}

// vòng lá cau, lá trầu, hoa phía sau tráp
function vong() {
  const n = H.ngauNhien(307), cx = 800, cy = 700;
  const P = (a, r) => [cx + Math.cos(a * RAD) * r, cy + Math.sin(a * RAD) * r * .86];
  let ra = '';
  for (const [a, xa, cong] of [[-158, 790, 26], [-128, 740, 22], [-52, 740, -22], [-22, 790, -26], [168, 760, -18], [12, 760, 18], [-96, 640, 20], [-80, 600, -24], [140, 640, -20], [40, 640, 20]]) ra += H.duongXi(P(a, 250), P(a + cong, xa * .72), P(a, xa), 14, 150, n.chon(['tham', 'xanh', 'reu']), n);
  for (let a = 0; a < 360; a += 13) ra += laTrau(...P(a, n.khoang(360, 440)), a + n.khoang(-30, 30), n.khoang(190, 280), n.chon(['dam', 'dam', 'tuoi']), n);
  for (const a of [-150, -112, -66, -30, 158, 22]) ra += hat(...P(a, 470), a, 190, n, 7) + H.baby(...P(a + 14, 470), a + 14, 170, n, 7);
  ra += buongCau(P(-166, 400), P(-178, 640), P(168, 600), 13, 30, n) + buongCau(P(-14, 400), P(-2, 640), P(12, 600), 13, 30, n);
  ra += hoa([['mauDon', ...P(-138, 500), 120, 'son'], ['hong', ...P(-156, 560), 74, 'dao'], ['cuc', ...P(-118, 540), 66], ['hoaNho', ...P(-100, 500), 40, 'nga'],
    ['hong', ...P(-44, 510), 98, 'nga'], ['cuc', ...P(-24, 556), 64], ['mauDon', ...P(-62, 540), 66, 'dao'], ['hoaNho', ...P(-80, 506), 36, 'dao'],
    ['mauDon', ...P(146, 540), 110, 'dao'], ['hong', ...P(172, 520), 70, 'son'], ['mauDon', ...P(36, 540), 116, 'son'], ['hong', ...P(10, 530), 66, 'nga'], ['cuc', ...P(122, 520), 62], ['cuc', ...P(58, 520), 58]], n);
  return svg(1600, 1400, ra);
}

// cụm hoa trước chân tráp; hạt giống và bố cục khác nhau cho hai bên
function cum(hg, ds, buong) {
  return () => {
    const n = H.ngauNhien(hg);
    let ra = H.duongXi([260, 420], [90, 300], [20, 150], 11, 90, 'tham', n) + H.duongXi([300, 430], [540, 380], [740, 470], 10, 80, 'xanh', n);
    for (const [x, y, a, d, t] of [[270, 400, -158, 250, 'dam'], [290, 380, -112, 240, 'tuoi'], [320, 400, -38, 250, 'dam'], [330, 440, 6, 270, 'tuoi'], [260, 440, 168, 220, 'tuoi'], [300, 440, 62, 200, 'dam'], [250, 430, 120, 200, 'non']]) ra += laTrau(x, y, a + n.khoang(-9, 9), d, t, n);
    ra += hat(300, 350, -70, 240, n, 8) + H.baby(260, 390, -140, 220, n, 8);
    if (buong) ra += buongCau([430, 420], [540, 430], [570, 520], 9, 28, n, .4);
    return svg(760, 640, ra + hoa(ds, n));
  };
}
const cumTrai = cum(401, [['mauDon', 270, 400, 150, 'son'], ['hong', 440, 480, 96, 'dao'], ['cuc', 150, 500, 82], ['hong', 150, 300, 66, 'nga'], ['hoaNho', 420, 340, 44, 'nga'], ['cuc', 330, 540, 58], ['hoaNho', 560, 510, 34, 'dao'], ['hoaNho', 66, 420, 30, 'nga']], true);
const cumPhai = cum(523, [['hong', 280, 420, 132, 'nga'], ['mauDon', 140, 500, 108, 'dao'], ['mauDon', 440, 470, 104, 'son'], ['cuc', 380, 308, 70], ['hoaNho', 130, 340, 42, 'nga'], ['cuc', 560, 520, 52], ['hoaNho', 300, 566, 36, 'dao'], ['hong', 200, 270, 48, 'son']], false);

// cành cau rủ ở góc trên
function canh() {
  const n = H.ngauNhien(601);
  let ra = H.duongXi([0, 40], [380, -10], [790, 280], 17, 160, 'tham', n) + H.duongXi([20, 0], [60, 400], [300, 780], 16, 150, 'tham', n) + H.duongXi([0, 0], [380, 190], [520, 560], 15, 140, 'xanh', n);
  for (const [x, y, a, d, t] of [[60, 80, 12, 260, 'dam'], [80, 90, 78, 260, 'tuoi'], [70, 70, 44, 230, 'non'], [30, 160, 108, 200, 'dam'], [170, 40, -14, 200, 'tuoi']]) ra += laTrau(x, y, a, d, t, n);
  ra += hat(180, 190, 55, 300, n, 9) + buongCau([120, 110], [330, 180], [330, 340], 14, 29, n, .45);
  ra += hoa([['mauDon', 92, 96, 118, 'son'], ['hong', 232, 62, 72, 'nga'], ['cuc', 56, 250, 66], ['hoaNho', 210, 190, 40, 'dao'], ['hong', 52, 358, 44, 'dao']], n);
  return svg(820, 820, ra);
}

const don = (hg, ve) => () => { const n = H.ngauNhien(hg); return svg(300, 300, ve(n)); };
const LE = {
  hy: () => svg(360, 360, g(180, 180, 0, diaHy(), ' filter="url(#sd2)"')),
  'bong-do': don(3, n => hoa([['mauDon', 150, 150, 132, 'son']], n)),
  'bong-dao': don(9, n => hoa([['hong', 150, 150, 130, 'dao']], n)),
  'bong-cuc': don(17, n => hoa([['cuc', 150, 150, 136]], n)),
  'la-trau': don(23, n => laTrau(52, 150, 0, 230, 'tuoi', n)),
  'qua-cau': don(31, n => buongCau([150, 20], [190, 70], [150, 170], 7, 40, n, .25)),
};

// nền gấm: đồng tiền lồng nhau và hoa bốn cánh, trong suốt để nền theo biến màu
function gam() {
  const W = 240;
  let ra = '';
  for (const [x, y] of [[0, 0], [W, 0], [0, W], [W, W], [120, 120]]) {
    ra += `<circle cx="${x}" cy="${y}" r="118" fill="none" stroke="#e8c476" stroke-width="2"/><circle cx="${x}" cy="${y}" r="108" fill="none" stroke="#e8c476" stroke-width=".8"/>`;
    for (let i = 0; i < 8; i++) ra += `<path transform="translate(${x} ${y}) rotate(${i * 45})" d="M0 0C-13-12-12-34 0-44C12-34 13-12 0 0Z" fill="${i % 2 ? 'none' : '#e8c476'}" fill-opacity=".5" stroke="#e8c476" stroke-width="1.2"/>`;
  }
  for (const [x, y] of [[120, 0], [0, 120], [240, 120], [120, 240]]) ra += `<path transform="translate(${x} ${y})" d="M0-16Q3-3 16 0Q3 3 0 16Q-3 3-16 0Q-3-3 0-16Z" fill="#e8c476"/>`;
  return svg(W, W, ra);
}

const TRANH = { 'trau-cau': [trauCau, .88], vong: [vong, .82], 'cum-trai': [cumTrai, .86], 'cum-phai': [cumPhai, .86], canh: [canh, .84], gam: [gam, .9], ...Object.fromEntries(Object.entries(LE).map(([k, v]) => [k, [v, .88]])) };
export const TEN_LA = Object.keys(TRANH);

export async function veLaCau(ra, chi) {
  const b = await chromium.launch(), trang = await b.newPage();
  for (const [ten, [ve, q]] of Object.entries(TRANH)) {
    if (chi && !chi.includes(ten)) continue;
    const url = await trang.evaluate(async ({ ma, w, h, q }) => {
      const u = URL.createObjectURL(new Blob([ma], { type: 'image/svg+xml' })), img = new Image();
      img.src = u; await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
      c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(u);
      return c.toDataURL('image/webp', q);
    }, { ...ve(), q });
    const dl = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(`${ra}/${ten}.webp`, dl);
    console.log(`art/${ten}.webp`, Math.round(dl.length / 1024), 'KB');
  }
  await b.close();
}

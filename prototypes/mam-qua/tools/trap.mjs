// Vẽ tráp sính lễ: thân (tách lớp trước, sau để trầu cau mọc từ trong lòng), nắp, khăn nhung thêu có tua rua.
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { Khung, matNa, vang, sonMai, nhung, docVang, moiTruong, duong, xoay, pha, hex, kep, tron, nhieu, cham, chuan, DEN } from './r3d.mjs';

const PI = Math.PI, f = n => Math.round(n * 100) / 100;
const svg = (w, h, noi) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#000"/>${noi}</svg>`), { limitInputPixels: false }).png().toBuffer();
const net = (d, w, them = '') => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${them}/>`;
const dac = (d, them = '') => `<path d="${d}" fill="#fff" ${them}/>`;
const tronSvg = (x, y, r, to = true, w = 3) => to ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#fff" stroke-width="${w}"/>`;
const nhom = (x, y, goc, s, noi) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(goc)}) scale(${f(s)})">${noi}</g>`;

/* ---------- Chữ song hỷ vẽ bằng nét, khung 100 x 100 quanh gốc ---------- */
export function songHy(x, y, cao, mau = '#fff', day = 6.4) {
  const nua = x0 => `M${x0 + 3} 12H${x0 + 41}M${x0 + 22} 2V23M${x0 + 9} 23H${x0 + 35}`
    + `M${x0 + 9} 33H${x0 + 35}V46H${x0 + 9}Z`
    + `M${x0 + 13} 53L${x0 + 17} 60M${x0 + 31} 53L${x0 + 27} 60`
    + `M${x0 + 7} 74H${x0 + 37}V95H${x0 + 7}Z`;
  const s = cao / 100;
  return `<g transform="translate(${f(x - 50 * s)} ${f(y - 50 * s)}) scale(${f(s)})"><path d="${nua(2)}${nua(54)}M2 65H98" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="square" stroke-linejoin="miter"/></g>`;
}

/* ---------- Hoa văn ---------- */
const CANH = 'M0 0C-16-10-26-34-14-52C-8-60 0-56 0-70C0-56 8-60 14-52C26-34 16-10 0 0Z';
const LA = 'M0 0C10-16 30-20 52 0C30 20 10 16 0 0Z';
function bongHoa(x, y, r, so = 10) {
  let ra = '';
  for (let i = 0; i < so; i++) ra += nhom(x, y, i * 360 / so, r / 70, dac(CANH) + `<path d="M0-12V-50" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>`);
  for (let i = 0; i < so; i++) ra += nhom(x, y, i * 360 / so + 180 / so, r / 118, `<path d="${CANH}" fill="#fff" stroke="#000" stroke-width="6"/>`);
  ra += `<circle cx="${x}" cy="${y}" r="${f(r * .27)}" fill="#fff" stroke="#000" stroke-width="${f(r * .07)}"/>`;
  for (let i = 0; i < 8; i++) ra += `<circle cx="${f(x + Math.cos(i * PI / 4) * r * .12)}" cy="${f(y + Math.sin(i * PI / 4) * r * .12)}" r="${f(r * .035)}" fill="#000"/>`;
  return ra;
}
const laNho = (x, y, goc, s) => nhom(x, y, goc, s, dac(LA) + `<path d="M4 0Q28-2 46 0M16 0L26-8M28 0L38-7M16 0L26 8M28 0L38 7" stroke="#000" stroke-width="2" fill="none"/>`);
const xoan = (x, y, r, chieu = 1, w = 4) => {
  let d = '';
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = chieu * t * PI * 2.9, rr = r * (1 - t * .86); d += `${i ? 'L' : 'M'}${f(x + Math.cos(a + PI / 2) * rr)} ${f(y + Math.sin(a + PI / 2) * rr)}`; }
  return net(d, w);
};
// cụm hoa dây: hoa lớn, lá, tay cuốn; dùng cho góc khăn và thân tráp
function cumHoa(x, y, goc, s) {
  let ra = '';
  ra += net('M0 0C60-10 100-70 170-62C215-56 220-8 190 4', 6) + net('M0 0C-60 10-100 70-170 62C-215 56-220 8-190-4', 6);
  ra += xoan(190, -18, 22, -1) + xoan(-190, 18, 22, -1) + xoan(100, 18, 26, 1) + xoan(-100, -18, 26, 1);
  for (const [lx, ly, a, k] of [[62, -26, -78, .95], [70, -22, 22, .9], [128, -66, -52, .8], [152, -62, 48, .72], [-62, 26, 102, .95], [-70, 22, 202, .9], [-128, 66, 128, .8], [-152, 62, 228, .72], [30, 38, 62, 1.1], [-30, -38, 242, 1.1]]) ra += laNho(lx, ly, a, k);
  ra += bongHoa(0, 0, 66, 11) + bongHoa(178, -36, 30, 8) + bongHoa(-178, 36, 30, 8);
  for (const [px, py] of [[120, -18], [136, -4], [-120, 18], [-136, 4], [60, 60], [-60, -60]]) ra += tronSvg(px, py, 6);
  return nhom(x, y, goc, s, ra);
}
const hoiVan = (y, cao, w) => {
  const b = cao, n = Math.round(w / (b * 1.5)), p = w / n;
  let d = '';
  for (let i = 0; i < n; i++) { const x = i * p; d += `M${f(x)} ${y + b}V${y}H${f(x + p * .82)}V${y + b * .72}H${f(x + p * .3)}V${y + b * .34}H${f(x + p * .56)}M${f(x)} ${y + b}H${f(x + p)}`; }
  return net(d, Math.max(2.4, cao * .13));
};

async function vanThan() {
  const W = 3340, H = 312;
  let ra = net(`M0 7H${W}`, 7) + net(`M0 19H${W}`, 2.5) + hoiVan(28, 20, W) + net(`M0 58H${W}`, 2.5)
    + net(`M0 ${H - 7}H${W}`, 7) + net(`M0 ${H - 19}H${W}`, 2.5) + hoiVan(H - 48, 20, W) + net(`M0 ${H - 58}H${W}`, 2.5);
  const c = H / 2;
  for (const u of [.5, 0, 1, .25, .75]) {
    const x = u * W, chinh = u === .5, dau = ra.length;
    ra += `<circle cx="${x}" cy="${c}" r="82" fill="#000"/>` + tronSvg(x, c, 76, false, 7) + tronSvg(x, c, 66, false, 2.5);
    for (let i = 0; i < 28; i++) ra += tronSvg(x + Math.cos(i / 28 * 2 * PI) * 86, c + Math.sin(i / 28 * 2 * PI) * 86, 4.6);
    ra += chinh ? songHy(x, c, 92, '#fff', 8) : bongHoa(x, c, 60, 12);
    ra = ra.slice(0, dau) + nhom(x, c, 0, 1.22, `<g transform="translate(${-x} ${-c})">${ra.slice(dau)}</g>`);
  }
  for (const u of [.125, .375, .625, .875]) ra += cumHoa(u * W, c, 0, 1.08) + nhom(u * W, c, 0, 1.08, laNho(212, 8, -8, .9) + laNho(-212, -8, 172, .9));
  return svg(W, H, ra);
}
async function vanVanh() {
  const W = 3440, H = 80;
  let ra = net(`M0 6H${W}`, 7) + net(`M0 ${H - 6}H${W}`, 7);
  const n = 40, p = W / n;
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * p;
    ra += bongHoa(x, 40, 25, 8) + net(`M${x + 27} 40C${x + 34} 18 ${x + p - 34} 18 ${x + p - 27} 40C${x + p - 34} 62 ${x + 34} 62 ${x + 27} 40`, 3.4) + tronSvg(x + p / 2, 40, 5.5);
  }
  return svg(W, H, ra);
}
async function vanNap() {
  const W = 1600, c = 800, R = 800;
  let ra = tronSvg(c, c, R * .975, false, 22) + tronSvg(c, c, R * .93, false, 6) + tronSvg(c, c, R * .665, false, 14) + tronSvg(c, c, R * .625, false, 5) + tronSvg(c, c, R * .31, false, 12);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 360; ra += nhom(c, c, a, 1, cumHoa(0, -R * .795, 0, .66)); }
  for (let i = 0; i < 18; i++) ra += nhom(c, c, i * 20, 1, `<g transform="translate(0 ${-R * .325})"><path d="M0 0C-60-30-74-130-34-190C-18-210 0-214 0-236C0-214 18-210 34-190C74-130 60-30 0 0Z" fill="#000" stroke="#fff" stroke-width="9"/><path d="M0-14C-38-40-46-112-18-160C-8-172 0-176 0-192C0-176 8-172 18-160C46-112 38-40 0-14Z" fill="#fff"/><path d="M0-30V-170M0-60L-22-96M0-60L22-96M0-100L-16-130M0-100L16-130" stroke="#000" stroke-width="5" fill="none"/></g>`);
  ra += bongHoa(c, c, R * .28, 14);
  for (let i = 0; i < 72; i++) ra += tronSvg(c + Math.cos(i / 72 * 2 * PI) * R * .95, c + Math.sin(i / 72 * 2 * PI) * R * .95, 8);
  return svg(W, W, ra);
}

/* ---------- Thêu trên khăn: tấm vuông phẳng, mép trước ở cạnh dưới ---------- */
const NUA = 1.4, TW = 1800, DV = TW / (2 * NUA);
async function vanKhan() {
  const c = TW / 2;
  let ra = '';
  const vien = (k, w, them = '') => `<rect x="${k}" y="${k}" width="${TW - 2 * k}" height="${TW - 2 * k}" fill="none" stroke="#fff" stroke-width="${w}" ${them}/>`;
  ra += vien(56, 15) + vien(84, 4) + vien(160, 4) + vien(186, 9);
  // dải hoa dây giữa hai đường viền
  for (let canh = 0; canh < 4; canh++) {
    let d = '', o = '';
    for (let x = 130; x <= TW - 130; x += 8) d += `${x === 130 ? 'M' : 'L'}${x} ${f(122 + Math.sin((x - 130) / (TW - 260) * PI * 18) * 17)}`;
    for (let i = 0; i < 18; i++) { const x = 130 + (i + .5) * (TW - 260) / 18, s = i % 2 ? 1 : -1; o += bongHoa(x, 122 + s * 15, 19, 7) + laNho(x + 30, 122 - s * 8, -s * 30, .52); }
    ra += `<g transform="rotate(${canh * 90} ${c} ${c})">${net(d, 4)}${o}</g>`;
  }
  // bốn góc: cành hoa hướng vào giữa
  for (const [gx, gy, a] of [[1, 1, 45], [-1, 1, 135], [-1, -1, 225], [1, -1, 315]]) {
    const px = c + gx * 560, py = c + gy * 560;
    ra += cumHoa(px, py, a + 90, 1.02) + nhom(px, py, a, 1, bongHoa(150, 0, 44, 9) + laNho(70, -46, -40, 1.1) + laNho(70, 46, 40, 1.1) + xoan(205, -30, 24, -1) + xoan(205, 30, 24, 1) + tronSvg(218, 0, 11) + tronSvg(246, 0, 7)
      + laNho(-92, -40, 218, 1.05) + laNho(-92, 40, 142, 1.05) + bongHoa(-150, 0, 34, 8) + xoan(-205, -24, 22, 1) + xoan(-205, 24, 22, -1));
  }
  // huy hiệu song hỷ trên mặt trước của nắp, và đỉnh khăn
  const hy = c + .74 * DV;
  ra += `<circle cx="${c}" cy="${hy}" r="238" fill="#000"/>` + tronSvg(c, hy, 202, false, 17) + tronSvg(c, hy, 178, false, 5);
  for (let i = 0; i < 36; i++) ra += tronSvg(c + Math.cos(i / 36 * 2 * PI) * 224, hy + Math.sin(i / 36 * 2 * PI) * 224, 10);
  ra += songHy(c, hy, 252, '#fff', 8.6);
  ra += tronSvg(c, c, 150, false, 10) + bongHoa(c, c, 138, 14);
  // hai cánh hoa dây ôm huy hiệu
  for (const s of [-1, 1]) {
    ra += cumHoa(c + s * 390, hy - 70, s * 62, .86) + cumHoa(c + s * 455, c - 160, s * 98, .7) + cumHoa(c + s * 215, c - 420, s * 28, .68);
  }
  ra += cumHoa(c, c - 520, 0, .74);
  // hoa nhí rải
  let s = 7; const r = () => (s = s * 48271 % 2147483647) / 2147483647;
  for (let i = 0; i < 340; i++) { const x = 220 + r() * (TW - 440), y = 220 + r() * (TW - 440); if (Math.hypot(x - c, y - hy) < 262) continue; ra += r() > .7 ? bongHoa(x, y, 11, 6) : tronSvg(x, y, 3 + r() * 3); }
  return svg(TW, TW, ra);
}

/* ---------- Chất liệu ---------- */
const DO = hex('#96070f'), DO_TOI = hex('#4c0308');
// sơn mài có vàng thếp: mặt nạ sắc nét quyết định chất liệu, mặt nạ mờ làm gờ nổi
const sonVan = (na, mo, { nen = DO, uv = i => [i.u, 1 - i.v], noi = 1.6, ao = () => 1 } = {}) => i => {
  const [u, v] = uv(i), m = na(u, v), e = .0016;
  let N = i.N;
  if (i.tu) { const hu = mo(u + e / 4, v) - mo(u - e / 4, v), hv = mo(u, v + e * 2) - mo(u, v - e * 2); N = chuan([0, 1, 2].map(k => N[k] - noi * (hu * i.tu[k] - hv * i.tv[k]))); }
  const hat = nhieu(u * 2600, v * 300);
  const son = sonMai(i.N, nen.map(c => c * (.94 + .12 * hat)));
  const k = ao(i);
  if (m < .02) return son.map(c => c * k);
  return pha(son, vang(N, (hat - .5) * .1 - .02), m).map(c => c * (.35 + .65 * k));
};
const vangTron = (them = 0, ao = () => 1) => i => { const k = ao(i); return vang(i.N, them + (nhieu(i.u * 900, i.v * 40) - .5) * .07).map(c => c * k); };

/* ---------- Hình khối ---------- */
const CAO = .125; // phần thân nới cao: mọi thứ từ gờ trên trở lên cộng thêm
const len = ds => ds.map(([r, y]) => [r, y + CAO]);
const DE = duong([[.84, 0], [.955, .018], [.97, .065], [.885, .11], [.862, .14], [.9, .185]]);
const GO1 = duong([[.9, .185], [1.045, .197], [1.068, .222], [1.045, .248], [1.0, .258]]);
const THAN = duong([[1.0, .258], [1.036, .385], [1.054, .56], [1.036, .74], [1.0, .87]]);
const GO2 = duong(len([[1.0, .745], [1.05, .757], [1.072, .785], [1.052, .815], [1.01, .824]]));
const quay = (prof, thuy = 0, so = 0) => (u, v) => { const [r, y] = prof(v); return xoay(r * (1 + thuy * Math.abs(Math.cos((u - .5) * PI * so))), y, u); };

const KICH = { w: 1300, h: 1200, s: 462, cx: 650, cy: 835 };

function veThanNgoai(k, na) {
  const truocThoi = p => p[2] > -.06; // chỉ nửa trước, để gờ phía sau không đè lên lòng tráp
  // chân đế cánh sen
  const sen = (u, v) => { const p = (u * 28) % 1, x = Math.abs(p - .5) * 2, mep = .92 - .72 * x * x; return v < mep ? (v > mep - .13 ? 1 : (x < .09 && v > .1 ? 1 : (v > .16 && v < mep - .3 ? .55 : 0))) : 0; };
  k.mat(quay(DE, .045, 14), i => { const m = sen(i.u, 1 - i.v * .0 - .0) ; const mm = sen(i.u, 1 - i.v); return pha(sonMai(i.N, DO_TOI), vang(i.N, -.04), mm).map(c => c * (.6 + .4 * tron(0, .5, i.v))); }, { nu: 560, nv: 40, loc: truocThoi });
  k.mat(quay(GO1), vangTron(0), { nu: 420, nv: 20, loc: truocThoi });
  for (let i = 0; i < 84; i++) { const u = i / 84 + .5 / 84; if (Math.abs(u - .5) > .33) continue; k.cau(xoay(1.062, .222, u), .027, vangTron(.1)); }
  k.mat(quay(THAN), sonVan(na.than, na.thanMo, { ao: i => .72 + .28 * tron(1, .72, i.v) * tron(0, .1, i.v) }), { nu: 480, nv: 70, bump: true, loc: truocThoi });
  k.mat(quay(GO2), vangTron(-.02), { nu: 420, nv: 20, loc: truocThoi });
}

async function than(ra, na) {
  const truoc = new Khung(KICH.w, KICH.h, KICH);
  veThanNgoai(truoc, na);
  const moi = (u, v) => xoay(1.01 - .085 * v, .824 + CAO + .016 * Math.sin(v * PI), u);
  truoc.mat(moi, vangTron(.04), { nu: 480, nv: 16, lat: false, haiMat: true, loc: p => p[2] >= 0 });
  await truoc.xuat(`${ra}/trap-truoc.webp`, 90);

  const sau = new Khung(KICH.w, KICH.h, KICH);
  sau.mat(moi, vangTron(-.06), { nu: 480, nv: 16, haiMat: true, loc: p => p[2] < .02 });
  // thành trong lót lụa đỏ xếp nếp
  const thanh = (u, v) => xoay(.925 - .02 * Math.abs(Math.sin(u * PI * 46)) * (1 - v * .6), .34 + (.484 + CAO) * v, u);
  sau.mat(thanh, i => {
    const nep = Math.abs(Math.sin(i.u * PI * 46));
    const s = .32 + .55 * tron(0, .95, i.v);
    return [.62, .045, .07].map((c, j) => c * s * (.55 + .6 * nep) + (1 - i.v) * [.55, .3, .08][j] * .75 + (i.v > .95 ? [.34, .24, .06][j] : 0));
  }, { nu: 920, nv: 30, lat: true, haiMat: true, loc: p => p[2] < .1 });
  sau.mat((u, v) => xoay(.93 * v, .36, u), i => {
    const g = 1 - i.v;
    return pha([.34, .015, .035], [1, .86, .5], g ** 1.8).map(c => c * (.9 + .2 * nhieu(i.u * 120, i.v * 14)));
  }, { nu: 240, nv: 40, haiMat: true });
  await sau.xuat(`${ra}/trap-sau.webp`, 88);
}

const MAI = r => .952 + CAO + .335 * Math.pow(Math.max(0, 1 - (r / 1.075) ** 2.3), .72);
async function nap(ra, na) {
  const k = new Khung(KICH.w, KICH.h, KICH);
  const vong = (y, r, to = .028) => k.mat(quay(duong([[r - .02, y - to], [r + to * .7, y - to * .6], [r + to, y], [r + to * .7, y + to * .6], [r - .02, y + to]])), vangTron(0), { nu: 420, nv: 16 });
  k.mat((u, v) => xoay(1.082 + .01 * Math.sin(v * PI), .822 + CAO + .13 * v, u), sonVan(na.vanh, na.vanhMo, { noi: 1.2 }), { nu: 480, nv: 24, bump: true });
  vong(.822 + CAO, 1.086, .022); vong(.953 + CAO, 1.08, .024);
  k.mat((u, v) => { const r = 1.075 * (1 - v) + .001 * v; return xoay(r, MAI(r), u); }, i => {
    const r = 1 - i.v, g = (i.u - .5) * PI * 2;
    return sonVan(na.nap, na.napMo, { uv: () => [.5 + r * Math.sin(g) / 2, .5 + r * Math.cos(g) / 2], noi: .5 })({ ...i, tu: null });
  }, { nu: 560, nv: 150, haiMat: true });
  // núm hoa sen
  vong(1.292 + CAO, .2, .022);
  const num = duong([[.19, 1.29], [.13, 1.318], [.075, 1.34], [.14, 1.385], [.155, 1.44], [.115, 1.5], [.05, 1.545], [.004, 1.59]]);
  k.mat((u, v) => { const [r, y] = num(v); return xoay(r * (v > .3 ? 1 + .16 * (Math.abs(Math.cos((u - .5) * PI * 8)) - .6) * Math.sin((v - .3) * PI / .7) : 1), y + CAO, u); }, vangTron(.03), { nu: 240, nv: 70 });
  await k.xuat(`${ra}/trap-nap.webp`, 90);
}

/* ---------- Khăn nhung phủ ---------- */
const CUNG = (() => { // chiều dài cung từ đỉnh khăn ra mép nắp
  const ds = [];
  let s = 0, truoc = null;
  for (let i = 0; i <= 200; i++) {
    const r = 1.125 * i / 200;
    const y = MAI(Math.min(r * .955, 1.064)) + .035 + .27 * Math.exp(-((r / .23) ** 2)) + .05 * tron(1.0, 1.125, r) * 0;
    const yy = r > 1.04 ? y - .1 * tron(1.04, 1.125, r) * .4 : y;
    if (truoc) s += Math.hypot(r - truoc[0], yy - truoc[1]);
    ds.push([s, r, yy]); truoc = [r, yy];
  }
  return ds;
})();
const S_MEP = CUNG.at(-1)[0];
const doGoc = g => Math.abs(Math.sin(2 * g)); // 0 giữa cạnh, 1 ở góc khăn
const dayKhan = g => NUA / Math.max(Math.abs(Math.sin(g)), Math.abs(Math.cos(g))) + .022 * Math.abs(Math.sin(g * 17)) - .01;
const nep = (g, d) => {
  const k = .35 + .65 * doGoc(g) ** 2;
  return tron(0, .42, d) * k * (.62 * Math.sin(g * 21 + 1.6 * Math.sin(g * 4)) + .38 * Math.sin(g * 11 + .7));
};
function diemKhan(g, s) {
  let r, y;
  if (s <= S_MEP) {
    let k = 1; while (CUNG[k][0] < s) k++;
    const a = CUNG[k - 1], b = CUNG[k], t = (s - a[0]) / (b[0] - a[0] || 1);
    r = a[1] + (b[1] - a[1]) * t; y = a[2] + (b[2] - a[2]) * t;
    y += .004 * Math.sin(g * 13) * tron(.5, 1.2, s);
  } else {
    const d = s - S_MEP, [, re, ye] = CUNG.at(-1);
    const cong = 1 - Math.exp(-d * 13);
    r = re + .045 * cong + .075 * d + .088 * nep(g, d) + .075 * tron(0, .6, d);
    y = ye - d * .96 + .03 * cong;
  }
  return [r * Math.sin(g), y, r * Math.cos(g)];
}

async function khan(ra, na) {
  const k = new Khung(KICH.w, KICH.h, KICH);
  const NEN = hex('#82041f'), SANG = hex('#ee3f5c');
  k.mat((u, v) => { const g = (u - .5) * 2 * PI; return diemKhan(g, Math.max(.0004, v * dayKhan(g))); }, i => {
    const g = (i.u - .5) * 2 * PI, het = dayKhan(g), s = i.v * het, d = Math.max(0, s - S_MEP);
    const a = s * Math.sin(g), b = s * Math.cos(g);
    const tu = a / (2 * NUA) + .5, tv = b / (2 * NUA) + .5;
    const m = na.khan(tu, tv);
    const hat = nhieu(a * 330, b * 330), vet = nhieu(a * 7, b * 7);
    const sau = d > 0 ? .78 + .3 * tron(-1, .9, nep(g, d) / Math.max(.2, tron(0, .42, d))) : 1;
    const bongMep = 1 - .22 * Math.exp(-(((s - S_MEP - .02) / .05) ** 2)) * 0;
    const vai = nhung(i.N, NEN.map(c => c * (.86 + .24 * hat + .1 * vet)), SANG).map(c => c * sau * bongMep);
    // viền kim tuyến sát gấu
    if (het - s < .042) {
      const soc = Math.sin((g * 190) + (het - s) * 260);
      return vang(i.N, soc * .17 + (het - s < .008 || het - s > .034 ? -.22 : .04)).map(c => c * sau);
    }
    if (m < .03) {
      // bóng đổ của chỉ thêu
      const bong = na.khanMo(tu - .0022, tv - .0034);
      return vai.map(c => c * (1 - .42 * bong));
    }
    const e = .0021;
    const hx = na.khanMo(tu + e, tv) - na.khanMo(tu - e, tv), hy = na.khanMo(tu, tv + e) - na.khanMo(tu, tv - e);
    const soi = Math.sin((a * .83 + b * .56) * 620 + hat * 3);
    const N = chuan([i.N[0] - hx * 1.15, i.N[1] + (soi * .05), i.N[2] - hy * 1.15]);
    return pha(vai, vang(N, soi * .1 + (hat - .5) * .22 + .02).map(c => c * (.5 + .5 * sau)), m);
  }, { nu: 900, nv: 260, haiMat: true });

  // tua rua dọc gấu
  let hat = 5; const r = () => (hat = hat * 48271 % 2147483647) / 2147483647;
  const chiVang = them => i => docVang(.5 + them + .42 * Math.max(0, cham(i.N, DEN)) + .18 * Math.max(0, i.N[2]));
  const SO = 330;
  for (let i = 0; i < SO; i++) {
    const g = -2.25 + 4.5 * i / SO, p = diemKhan(g, dayKhan(g) - .006);
    const ra0 = [Math.sin(g), 0, Math.cos(g)], dai = .105 + .02 * r(), lac = (r() - .5) * .03;
    const q = (t, ngang) => [p[0] + ra0[0] * .022 * Math.sin(t * 2.2) + Math.cos(g) * ngang, p[1] - dai * t, p[2] + ra0[2] * .022 * Math.sin(t * 2.2) - Math.sin(g) * ngang];
    k.ong([q(0, 0), q(.5, lac * .4), q(1, lac)], .0052, chiVang((r() - .5) * .3 - .02), 5);
  }
  for (let i = 0; i <= 190; i++) { const g = -2.25 + 4.5 * i / 190; const p = diemKhan(g, dayKhan(g) - .012); k.cau([p[0] * 1.012, p[1], p[2] * 1.012], .0135, vangTron(.08)); }

  // quả tua ở hai góc trước
  for (const g of [-PI / 4, PI / 4]) tuaQua(k, diemKhan(g, dayKhan(g)), [Math.sin(g), 0, Math.cos(g)], chiVang, r);
  await k.xuat(`${ra}/trap-khan.webp`, 91);
}
function tuaQua(k, p, n, chiVang, r) {
  const c = (y, ngoai) => [p[0] + n[0] * ngoai, p[1] + y, p[2] + n[2] * ngoai];
  k.ong([c(.02, .02), c(-.05, .07), c(-.1, .085)], .014, chiVang(0));
  const t = c(-.14, .09);
  k.cau(t, .062, i => { const luoi = Math.abs(Math.sin(i.u * 44 + i.v * 22)) * Math.abs(Math.sin(i.u * 44 - i.v * 22)); return pha(nhung(i.N, [.6, .03, .09], [.9, .3, .3]), vang(i.N, .05), tron(.42, .12, luoi)); });
  k.cau([t[0], t[1] + .062, t[2]], .026, vangTron(.1));
  const mu = duong([[.026, -.052], [.05, -.075], [.044, -.098], [.062, -.12]]);
  k.mat((u, v) => { const [rr, y] = mu(v); const q = xoay(rr, y, u); return [t[0] + q[0], t[1] + q[1], t[2] + q[2]]; }, vangTron(.02), { nu: 60, nv: 18, haiMat: true });
  for (let i = 0; i < 90; i++) {
    const a = r() * 2 * PI, vt = Math.sqrt(r()), dx = Math.sin(a) * vt, dz = Math.cos(a) * vt, dai = .27 + .05 * r();
    const q = s => [t[0] + dx * (.045 + .06 * s * s + .012 * s), t[1] - .115 - dai * s, t[2] + dz * (.045 + .06 * s * s)];
    const do_ = i % 5 === 0;
    k.ong([q(0), q(.35), q(.7), q(1)], .0058, do_ ? (j => nhung(j.N, [.72, .04, .1], [.9, .35, .35])) : chiVang((r() - .5) * .34 + dz * .07), 5);
  }
}

// một quả tua rời, dùng treo trang trí trong trang
async function tua(ra) {
  const k = new Khung(240, 620, { s: 900, cx: 120, cy: 110 });
  let hat = 11; const r = () => (hat = hat * 48271 % 2147483647) / 2147483647;
  const chiVang = them => i => docVang(.5 + them + .42 * Math.max(0, cham(i.N, DEN)) + .18 * Math.max(0, i.N[2]));
  tuaQua(k, [0, .04, -.09], [0, 0, 1], chiVang, r);
  await k.xuat(`${ra}/tua.webp`, 90);
}

export async function veTrap(ra, chi) {
  const [t, v, n, kh] = await Promise.all([vanThan(), vanVanh(), vanNap(), vanKhan()]);
  const na = {
    than: await matNa(t), thanMo: await matNa(t, 2.2), vanh: await matNa(v), vanhMo: await matNa(v, 1.8),
    nap: await matNa(n), napMo: await matNa(n, 2.4), khan: await matNa(kh, .6), khanMo: await matNa(kh, 4.2),
  };
  if (!chi || chi.includes('than')) await than(ra, na);
  if (!chi || chi.includes('nap')) await nap(ra, na);
  if (!chi || chi.includes('khan')) await khan(ra, na);
  if (!chi || chi.includes('tua')) await tua(ra);
}

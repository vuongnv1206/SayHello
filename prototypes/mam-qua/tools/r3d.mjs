// Bộ dựng 3D phần mềm nhỏ để vẽ tráp, nắp, khăn nhung và tua rua: lưới tham số, z-buffer,
// khử răng cưa bằng lấy mẫu dư, chất liệu sơn mài, vàng thếp (phản chiếu môi trường) và nhung.
import sharp from 'sharp';

export const kep = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const tron = (a, b, x) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const pha = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const chuan = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// nhiễu giả ngẫu nhiên mượt, cố định
const bam = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const nhieu = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (bam(xi, yi) * (1 - u) + bam(xi + 1, yi) * u) * (1 - v) + (bam(xi, yi + 1) * (1 - u) + bam(xi + 1, yi + 1) * u) * v;
};

/* ---------- Hoa văn dạng mặt nạ (kênh đỏ) lấy mẫu song tuyến ---------- */
export async function matNa(png, mo = 0) {
  let s = sharp(png).removeAlpha();
  if (mo) s = s.blur(mo);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  return (u, v) => {
    let x = u * w - .5, y = v * h - .5;
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const at = (i, j) => data[(kep(j, 0, h - 1) * w + (((i % w) + w) % w)) * c] / 255;
    return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy;
  };
}

/* ---------- Ánh sáng ---------- */
export const DEN = chuan([-.55, .72, .55]);
const DEN2 = chuan([.8, .25, .35]);
export const PHI = 29 * Math.PI / 180;
export const NHIN = [0, Math.sin(PHI), Math.cos(PHI)];

// Độ sáng môi trường theo hướng phản chiếu: hai dải đèn mềm, trần sáng, sàn hắt ấm
export function moiTruong(r) {
  const az = Math.atan2(r[0], r[2]), y = r[1];
  const dai = (tam, rong) => Math.exp(-(((az - tam) / rong) ** 2));
  let i = .2 + .32 * tron(-.15, .9, y) + .16 * tron(.1, -.7, y);
  i += .62 * dai(-.95, .34) * tron(-.55, .1, y);
  i += .34 * dai(1.25, .22) * tron(-.5, .2, y);
  i += .22 * dai(.05, .5) * tron(0, .7, y);
  i += .75 * Math.max(0, cham(r, DEN)) ** 14;
  i -= .13 * dai(.62, .2) + .1 * dai(-1.75, .3);
  return i;
}
const phan = N => { const d = 2 * cham(N, NHIN); return [d * N[0] - NHIN[0], d * N[1] - NHIN[1], d * N[2] - NHIN[2]]; };

const DOC_VANG = [[0, '#2c1703'], [.2, '#70430a'], [.42, '#b37a1d'], [.62, '#e3b247'], [.8, '#fbdc85'], [.95, '#fff4c4'], [1.15, '#fffdf2']].map(([t, c]) => [t, hex(c)]);
export function docVang(i) {
  for (let k = 1; k < DOC_VANG.length; k++) if (i <= DOC_VANG[k][0]) return pha(DOC_VANG[k - 1][1], DOC_VANG[k][1], kep((i - DOC_VANG[k - 1][0]) / (DOC_VANG[k][0] - DOC_VANG[k - 1][0])));
  return DOC_VANG.at(-1)[1];
}
export function vang(N, them = 0) {
  return docVang(moiTruong(phan(N)) * .9 + .2 * Math.max(0, cham(N, DEN)) + them);
}
export function sonMai(N, nen) {
  const k = Math.max(0, cham(N, DEN)), k2 = Math.max(0, cham(N, DEN2)), r = phan(N), m = moiTruong(r);
  const bong = tron(.72, 1.25, m) * .5 + Math.max(0, cham(r, DEN)) ** 60 * .7;
  const ria = (1 - Math.max(0, cham(N, NHIN))) ** 3;
  return [0, 1, 2].map(i => nen[i] * (.3 + .82 * k + .2 * k2) + bong * [1, .86, .74][i] + ria * [.42, .13, .06][i]);
}
export function nhung(N, nen, sang) {
  const k = kep(cham(N, DEN) * .62 + .38), k2 = Math.max(0, cham(N, DEN2));
  const g = (1 - Math.abs(cham(N, NHIN))) ** 1.6;
  return [0, 1, 2].map(i => nen[i] * (.22 + 1.05 * k * k + .22 * k2) + sang[i] * g * (.28 + .5 * k));
}

/* ---------- Khung vẽ ---------- */
export class Khung {
  constructor(w, h, { s, cx, cy, du = 2 }) {
    this.w = w; this.h = h; this.du = du; this.W = w * du; this.H = h * du;
    this.s = s * du; this.cx = cx * du; this.cy = cy * du;
    this.mau = new Float32Array(this.W * this.H * 3);
    this.a = new Uint8Array(this.W * this.H);
    this.z = new Float32Array(this.W * this.H).fill(-1e9);
  }
  chieu(p) {
    const c = Math.cos(PHI), s = Math.sin(PHI);
    const y = p[1] * c - p[2] * s, d = p[1] * s + p[2] * c;
    return [this.cx + p[0] * this.s, this.cy - y * this.s, d];
  }
  // điểm ảnh ở khung ra (không lấy mẫu dư), dùng để đặt vị trí trong CSS
  diem(p) { const q = this.chieu(p); return [q[0] / this.du, q[1] / this.du]; }
  tamGiac(A, B, C, to, o) {
    const [x0, y0] = A.q, [x1, y1] = B.q, [x2, y2] = C.q;
    const dt = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(dt) < 1e-9) return;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(this.W - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(this.H - 1, Math.ceil(Math.max(y0, y1, y2)));
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + .5, py = y + .5;
      const l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / dt;
      const l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / dt;
      const l2 = 1 - l0 - l1;
      if (l0 < -1e-4 || l1 < -1e-4 || l2 < -1e-4) continue;
      const i = y * this.W + x, z = l0 * A.q[2] + l1 * B.q[2] + l2 * C.q[2];
      if (z <= this.z[i]) continue;
      const tr = k => [0, 1, 2].map(j => l0 * A[k][j] + l1 * B[k][j] + l2 * C[k][j]);
      let N = chuan(tr('n'));
      if (o.haiMat && cham(N, NHIN) < 0) N = [-N[0], -N[1], -N[2]];
      const u = l0 * A.u + l1 * B.u + l2 * C.u, v = l0 * A.v + l1 * B.v + l2 * C.v;
      const col = to({ N, u, v, p: tr('p'), tu: o.bump ? chuan(tr('tu')) : null, tv: o.bump ? chuan(tr('tv')) : null });
      if (!col) continue;
      this.z[i] = z; this.a[i] = 1;
      this.mau[i * 3] = col[0]; this.mau[i * 3 + 1] = col[1]; this.mau[i * 3 + 2] = col[2];
    }
  }
  // mặt tham số P(u, v), u và v chạy 0..1. o: nu, nv, lat (đảo pháp tuyến), haiMat, loc (giữ ô), bump
  mat(P, to, o = {}) {
    const nu = o.nu || 200, nv = o.nv || 60, e = 1e-4, dinh = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = P(u, v);
      const v2 = kep(v, e * 3, 1 - e * 3);
      const a = P(u + e, v2), b = P(u - e, v2), c = P(u, v2 + e), d = P(u, v2 - e);
      const tu = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], tv = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      let n = chuan(cheo(tu, tv));
      if (o.lat) n = [-n[0], -n[1], -n[2]];
      dinh.push({ p, q: this.chieu(p), n, tu: chuan(tu), tv: chuan(tv), u, v });
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i, A = dinh[k], B = dinh[k + 1], C = dinh[k + nu + 2], D = dinh[k + nu + 1];
      if (o.loc && !o.loc([(A.p[0] + C.p[0]) / 2, (A.p[1] + C.p[1]) / 2, (A.p[2] + C.p[2]) / 2])) continue;
      if (!o.haiMat && cham(A.n, NHIN) < -.06 && cham(C.n, NHIN) < -.06) continue;
      this.tamGiac(A, B, C, to, o); this.tamGiac(A, C, D, to, o);
    }
  }
  // ống mảnh theo đường gấp khúc (sợi tua, dây)
  ong(ds, rb, to, canh = 7) {
    const n = ds.length - 1;
    const P = (u, v) => {
      const t = kep(v) * n, k = Math.min(n - 1, Math.floor(t)), f = t - k;
      const c = pha(ds[k], ds[k + 1], f), d = chuan([ds[k + 1][0] - ds[k][0], ds[k + 1][1] - ds[k][1], ds[k + 1][2] - ds[k][2]]);
      const a = chuan(cheo(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), b = cheo(d, a);
      const g = u * Math.PI * 2, r = typeof rb === 'function' ? rb(v) : rb;
      return [0, 1, 2].map(i => c[i] + r * (a[i] * Math.cos(g) + b[i] * Math.sin(g)));
    };
    this.mat(P, to, { nu: canh, nv: n * 2, lat: true, haiMat: true });
  }
  cau(tam, r, to, bet = 1) {
    this.mat((u, v) => { const a = u * 2 * Math.PI, b = (v - .5) * Math.PI; return [tam[0] + r * Math.cos(b) * Math.sin(a), tam[1] + r * bet * Math.sin(b), tam[2] + r * Math.cos(b) * Math.cos(a)]; }, to, { nu: 36, nv: 20 });
  }
  async xuat(ra, q = 90) {
    const { w, h, du } = this, out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let j = 0; j < du; j++) for (let i = 0; i < du; i++) {
        const k = (y * du + j) * this.W + x * du + i;
        if (!this.a[k]) continue;
        n++; r += kep(this.mau[k * 3]); g += kep(this.mau[k * 3 + 1]); b += kep(this.mau[k * 3 + 2]);
      }
      const o = (y * w + x) * 4;
      if (n) { out[o] = r / n * 255; out[o + 1] = g / n * 255; out[o + 2] = b / n * 255; out[o + 3] = n / (du * du) * 255; }
    }
    const info = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 92, effort: 5 }).toFile(ra);
    console.log(ra.split(/[\\/]/).slice(-2).join('/'), Math.round(info.size / 1024), 'KB');
  }
}

// đường cong tròn xoay từ danh sách [r, y]; nội suy Catmull-Rom
export function duong(ds) {
  return t => {
    const n = ds.length - 1, x = kep(t) * n, k = Math.min(n - 1, Math.floor(x)), f = x - k;
    const p = i => ds[kep(i, 0, n)];
    return [0, 1].map(j => {
      const a = p(k - 1)[j], b = p(k)[j], c = p(k + 1)[j], d = p(k + 2)[j];
      return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
    });
  };
}
export const xoay = (r, y, u) => { const g = (u - .5) * Math.PI * 2; return [r * Math.sin(g), y, r * Math.cos(g)]; };
export { cham, chuan };

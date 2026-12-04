// Chạy trong Chromium (tools/ve.mjs nạp): vẽ chất liệu sơn mài, vàng thếp, vỏ trứng và các vật trong tranh.
// Mọi số ngẫu nhiên đều có hạt giống nên vẽ lại ra đúng ảnh cũ.
'use strict';
const TAU = Math.PI * 2;
const kep = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pha = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const bam = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// nhiễu mượt lặp theo chu kỳ (px, py ô) để ảnh nền ghép liền mép
function nhieu(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const g = (i, j) => bam(mod(i, px), mod(j, py), s);
  return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v);
}
// x, y tính theo phần của ảnh (0..1); f là số ô cơ sở
function fbm(x, y, f, s, tang = 4) {
  let t = 0, a = .5, tong = 0;
  for (let i = 0; i < tang; i++) { const k = f << i; t += a * nhieu(x * k, y * k, k, k, s + i * 17); tong += a; a *= .5; }
  return t / tong;
}
function tam(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function diem(w, h, f) {
  const c = tam(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, p = f(x, y); d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = p[3] ?? 255; }
  g.putImageData(im, 0, 0);
  return c;
}
const dai = (stops, t) => { t = kep(t); for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return pha(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; };

/* ---------- Vàng thếp: từng lá vàng vuông chồng mép, nhăn, rạn, mòn lộ sơn đỏ ---------- */
const DAI_VANG = [[0, hex('#3d2508')], [.28, hex('#80561a')], [.5, hex('#b9852f')], [.68, hex('#dcae52')], [.84, hex('#f4d686')], [1, hex('#fff6cf')]];
function vangThep(w, h, { la = 100, seed = 3, mon = .76, sang = 0 } = {}) {
  const nx = Math.max(1, Math.round(w / la)), ny = Math.max(1, Math.round(h / la));
  const cao = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cao[y * w + x] = fbm(x / w, y / h, 22, seed + 40, 3) * .75 + fbm(x / w, y / h, 90, seed + 50, 2) * .25;
  return diem(w, h, (x, y) => {
    const wx = x / w * nx + (fbm(x / w, y / h, 12, seed + 1, 3) - .5) * .22, wy = y / h * ny + (fbm(x / w, y / h, 12, seed + 2, 3) - .5) * .22;
    const cx = mod(Math.floor(wx), nx), cy = mod(Math.floor(wy), ny), fx = wx - Math.floor(wx), fy = wy - Math.floor(wy);
    const t = bam(cx, cy, seed), goc = bam(cx, cy, seed + 7) * Math.PI;
    const xuoc = Math.sin((fx * Math.cos(goc) + fy * Math.sin(goc)) * 5.5 + t * 9);
    const gx = cao[y * w + mod(x + 1, w)] - cao[y * w + mod(x - 1, w)], gy = cao[mod(y + 1, h) * w + x] - cao[mod(y - 1, h) * w + x];
    let v = .6 + sang + (t - .5) * .2 + xuoc * .055 - (gx + gy) * 2.4 + (fbm(x / w, y / h, 4, seed + 3, 3) - .5) * .42;
    const mep = Math.min(fx, fy) * la;
    if (mep < 1.4) v += .17; else if (mep < 3.2) v -= .09;
    v += (bam(x, y, seed + 9) - .5) * .07;
    let c = dai(DAI_VANG, v);
    const m = fbm(x / w, y / h, 7, seed + 11, 5);
    if (m > mon) c = pha(c, hex('#6d2410'), kep((m - mon) * 11) * .85);
    const ran = Math.abs(fbm(x / w, y / h, 14, seed + 13, 4) - .5);
    if (ran < .006 && fbm(x / w, y / h, 5, seed + 14, 2) > .52) c = pha(c, hex('#4a1d0b'), .75);
    return c;
  });
}

/* ---------- Vỏ trứng đập dập: mảnh Voronoi, kẽ lộ sơn, mỗi mảnh nghiêng một chút ---------- */
function voTrung(w, h, { manh = 17, seed = 21, nen = '#ece2cc', ke = '#4a2a18' } = {}) {
  const nx = Math.round(w / manh), ny = Math.round(h / manh), sx = w / nx, sy = h / ny;
  const N = hex(nen), K = hex(ke);
  return diem(w, h, (x, y) => {
    const qx = x + (fbm(x / w, y / h, 40, seed + 1, 2) - .5) * manh * .7, qy = y + (fbm(x / w, y / h, 40, seed + 2, 2) - .5) * manh * .7;
    const ix = Math.floor(qx / sx), iy = Math.floor(qy / sy);
    let d1 = 1e9, d2 = 1e9, a = 0, b = 0, px = 0, py = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const cx = ix + i, cy = iy + j, mx = mod(cx, nx), my = mod(cy, ny);
      const ox = (cx + bam(mx, my, seed + 3)) * sx, oy = (cy + bam(mx, my, seed + 4)) * sy;
      const d = Math.hypot(qx - ox, qy - oy);
      if (d < d1) { d2 = d1; d1 = d; a = mx; b = my; px = (qx - ox) / sx; py = (qy - oy) / sy; } else if (d < d2) d2 = d;
    }
    const t = bam(a, b, seed + 5), am = bam(a, b, seed + 6);
    let c = pha(N, hex(am > .5 ? '#fffaf0' : '#d8c39c'), Math.abs(am - .5) * 1.1);
    const nghieng = (px * (t - .5) + py * (bam(a, b, seed + 8) - .5)) * 44;
    const hat = (bam(x, y, seed + 9) - .5) * 14 + (fbm(x / w, y / h, 6, seed + 10, 3) - .5) * 26;
    c = c.map(v => v + nghieng + hat);
    if (bam(x >> 1, y >> 1, seed + 12) > .985) c = pha(c, K, .45);
    const kh = (d2 - d1);
    const rong = .9 + fbm(x / w, y / h, 11, seed + 13, 2) * 1.5;
    if (kh < rong) c = pha(c, K, kep(1.15 - kh / rong * .75));
    else if (kh < rong + 1.4) c = pha(c, [255, 252, 240], .45 * (px + py < 0 ? 1 : .2));
    return c;
  });
}

/* ---------- Sơn mài: nền sâu nhiều lớp, vết mài lộ màu dưới, bụi vàng, vân quét ---------- */
const SON = {
  then: { nen: '#140b07', sau: '#060302', duoi: '#3c160c', am: '#2a150c' },
  son: { nen: '#64100c', sau: '#350605', duoi: '#a8301a', am: '#7e1a10' },
  gian: { nen: '#3a1c0a', sau: '#1c0c04', duoi: '#7a3c12', am: '#512a0e' },
};
function sonMai(w, h, mau, { seed = 5, bui = 1 } = {}) {
  const M = SON[mau], nen = hex(M.nen), sau = hex(M.sau), duoi = hex(M.duoi), am = hex(M.am);
  const c = diem(w, h, (x, y) => {
    const u = x / w, v = y / h;
    const wx = (fbm(u, v, 3, seed + 1, 3) - .5) * .25;
    let col = pha(sau, nen, kep((fbm(u + wx, v - wx, 3, seed + 2, 5) - .28) * 2.4));
    col = pha(col, am, kep((fbm(u - wx, v + wx, 5, seed + 3, 5) - .52) * 3.2));
    const m = fbm(u + wx * .5, v, 4, seed + 4, 6);
    if (m > .6) col = pha(col, duoi, kep((m - .6) * 4.5) * (.35 + .65 * fbm(u, v, 40, seed + 5, 2)));
    const quet = nhieu(u * 6, v * 160, 6, 160, seed + 6) - .5;
    const hat = (bam(x, y, seed + 7) - .5) * 5;
    return col.map(k => k + quet * 5 + hat);
  });
  const g = c.getContext('2d'), R = rng(seed + 99);
  const n = Math.round(w * h / 700 * bui);
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h;
    const dam = fbm(x / w, y / h, 4, seed + 20, 3);
    if (R() > kep((dam - .42) * 4)) continue;
    const s = R() < .96 ? .5 + R() * .9 : 1.6 + R() * 1.8;
    g.fillStyle = rgba(R() < .7 ? '#d8a94e' : '#f7e3a6', .18 + R() * .55);
    g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y + R() * s - s / 2); g.lineTo(x - R() * s, y + s); g.fill();
  }
  return c;
}
function chatMau(w, h, sam, vua, nhat, { seed = 61, bui = .5 } = {}) {
  const S = hex(sam), V = hex(vua), N = hex(nhat);
  const c = diem(w, h, (x, y) => {
    const u = x / w, v = y / h;
    let col = pha(S, V, kep((fbm(u, v, 5, seed, 5) - .3) * 2.3));
    col = pha(col, N, kep((fbm(u, v, 9, seed + 3, 5) - .56) * 3.6));
    const hat = (bam(x, y, seed + 7) - .5) * 9;
    return col.map(k => k + hat);
  });
  const g = c.getContext('2d'), R = rng(seed + 5);
  for (let i = 0; i < w * h / 380 * bui; i++) {
    g.fillStyle = rgba('#efcb74', .15 + R() * .5);
    const x = R() * w, y = R() * h, s = .5 + R() * (R() < .97 ? 1 : 2.6);
    g.fillRect(x, y, s, s * (.5 + R()));
  }
  return c;
}

/* ---------- Dụng cụ vẽ một mảnh có khối ---------- */
let VL = null;
function chatLieu() {
  if (VL) return VL;
  VL = {
    vang: vangThep(512, 512, { la: 74, seed: 3 }),
    vangNhat: vangThep(512, 512, { la: 90, seed: 8, mon: .82, sang: .1 }),
    vangTram: vangThep(512, 512, { la: 68, seed: 12, mon: .66, sang: -.14 }),
    trung: voTrung(512, 512, { manh: 15 }),
    trungTo: voTrung(512, 512, { manh: 24, seed: 33 }),
    trungHong: voTrung(512, 512, { manh: 14, seed: 44, nen: '#e9c9b6', ke: '#6a1f16' }),
    son: chatMau(512, 512, '#6d0f0b', '#a82418', '#d2542a'),
    sonDam: chatMau(512, 512, '#2d0605', '#5c0e0a', '#8e2414', { seed: 71 }),
    then: chatMau(512, 512, '#050302', '#150c08', '#33170c', { seed: 81, bui: .3 }),
    la: chatMau(512, 512, '#08140d', '#173020', '#38543a', { seed: 91, bui: .8 }),
    laNon: chatMau(512, 512, '#152418', '#33492a', '#7a7336', { seed: 93, bui: 1.1 }),
  };
  return VL;
}
function khuon(g, ten, dx = 0, dy = 0, ti = 1) {
  const p = g.createPattern(chatLieu()[ten], 'repeat');
  p.setTransform(new DOMMatrix([ti, 0, 0, ti, dx, dy]));
  return p;
}
// path: Path2D. to: tên chất liệu. dan: hàm phủ thêm sau khi cắt theo hình
function manhVe(g, path, to, { dx = 0, dy = 0, ti = 1, bong = 14, khoi = 3.5, vien = 0, vienTo = 'vang', dan } = {}) {
  g.save();
  if (bong) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = bong; g.shadowOffsetY = bong * .35; }
  g.fillStyle = khuon(g, to, dx, dy, ti);
  g.fill(path);
  g.restore();
  g.save();
  g.clip(path);
  if (dan) dan(g);
  if (khoi) {
    g.lineWidth = khoi * 2;
    g.filter = `blur(${khoi * .55}px)`;
    g.translate(khoi * .75, khoi * .9); g.strokeStyle = 'rgba(255,246,214,.55)'; g.stroke(path);
    g.translate(-khoi * 1.5, -khoi * 1.8); g.strokeStyle = 'rgba(20,6,2,.6)'; g.stroke(path);
  }
  g.restore();
  if (vien) { g.save(); g.lineWidth = vien; g.lineJoin = 'round'; g.strokeStyle = khuon(g, vienTo, dx, dy); g.stroke(path); g.restore(); }
}
function phuDoc(x0, y0, x1, y1, stops) {
  return g => { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, c]) => l.addColorStop(t, c)); g.fillStyle = l; g.fillRect(-3000, -3000, 6000, 6000); };
}
function phuTron(x, y, r, stops) {
  return g => { const l = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([t, c]) => l.addColorStop(t, c)); g.fillStyle = l; g.fillRect(-3000, -3000, 6000, 6000); };
}
function net(g, d, rong, to = 'vang', a = 1) {
  g.save(); g.globalAlpha = a; g.lineWidth = rong; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = chatLieu()[to] ? khuon(g, to) : to;
  g.stroke(typeof d === 'string' ? new Path2D(d) : d); g.restore();
}

/* ---------- Lông vũ và đôi hạc ---------- */
// lông: gốc (x,y), góc a (rad), dài L, rộng W, cong k
function long(x, y, a, L, W, k = .08) {
  const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
  const p = new Path2D(), m = (...q) => q.flat();
  p.moveTo(...P(0, -W * .3));
  p.bezierCurveTo(...m(P(L * .3, -W * .62 - L * k), P(L * .78, -W * .55 - L * k), P(L, -L * k * .4)));
  p.bezierCurveTo(...m(P(L * .96, W * .42 - L * k * .6), P(L * .6, W * .52 - L * k), P(0, W * .34)));
  p.closePath();
  const gan = new Path2D(); gan.moveTo(...P(L * .06, 0)); gan.quadraticCurveTo(...m(P(L * .5, -L * k * 1.05), P(L * .93, -L * k * .5)));
  return { p, gan, P };
}
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
// cánh xoè: xương cánh là đường bezier, lông xếp từ đầu cánh vào trong, rồi hai lớp lông phủ
function canh(g, xuong, { goc, dai: D, xa = false, seed = 1 }) {
  const R = rng(seed);
  const lop = [
    { n: 17, he: 1, w: 40, to: 'trung' },
    { n: 15, he: .6, w: 38, to: 'trungTo' },
    { n: 13, he: .34, w: 34, to: 'trung' },
  ];
  lop.forEach((l, li) => {
    for (let i = l.n - 1; i >= 0; i--) {
      const t = i / (l.n - 1);
      const [x, y] = bez(xuong, t * (li ? .94 : 1));
      const a = goc(t) + (R() - .5) * .05;
      const L = D(t) * l.he;
      const f = long(x, y, a, L, l.w * (1 - .15 * li) * (.8 + .3 * Math.sin(t * 3)), .07);
      const dauDen = li === 0 && t > .56;
      manhVe(g, f.p, dauDen ? 'then' : l.to, {
        dx: i * 47 + li * 131, dy: i * 29, bong: 7, khoi: 2.6, vien: dauDen ? 2.6 : 1.5, vienTo: dauDen ? 'vangNhat' : 'vangTram',
        dan: phuDoc(x, y, ...f.P(L, 0), dauDen ? [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(190,130,40,.22)']] : [[0, 'rgba(122,82,40,.5)'], [.45, 'rgba(150,100,50,.08)'], [1, 'rgba(255,252,235,.12)']]),
      });
      net(g, f.gan, li === 0 ? 1.5 : 1, dauDen ? 'vang' : 'rgba(150,104,40,.75)');
      if (xa) { g.save(); g.clip(f.p); g.fillStyle = 'rgba(46,18,6,.34)'; g.fillRect(-3000, -3000, 6000, 6000); g.restore(); }
    }
  });
  // sống cánh thếp vàng, thuôn dần về đầu cánh
  const diemSong = Array.from({ length: 41 }, (_, i) => bez(xuong, i / 40 * .74));
  for (let i = 0; i < 40; i++) net(g, `M${diemSong[i].join(' ')} L${diemSong[i + 1].join(' ')}`, 8.5 * (1 - i / 44), 'vang', xa ? .7 : 1);
}
// Hạc quay mặt sang phải, gốc ở giữa thân
function hac(g, { x, y, s = 1, lat = false, xoay = 0, nang = 0, seed = 4 }) {
  g.save(); g.translate(x, y); g.rotate(xoay); g.scale(lat ? -s : s, s);
  // chân duỗi ra sau
  [[0, 0], [14, 16]].forEach(([a, b], i) => {
    net(g, `M${-70 + a} ${34} C${-140 + a} ${62 + b} ${-230} ${96 + b} ${-330 + a} ${118 + b * 1.6}`, 7 - i, i ? 'vangTram' : 'vang');
    [[-34, -2], [-38, 12], [-26, 22]].forEach(([u, v]) => net(g, `M${-330 + a} ${118 + b * 1.6} q${u * .6} ${v * .3} ${u} ${v}`, 3.4, 'vang'));
  });
  // cánh phía xa
  canh(g, [[18, -22], [60 + nang, -110], [104 + nang, -176], [96 + nang, -276]], {
    goc: t => lerp(3.5, 4.72, Math.pow(t, 1.25)), dai: t => 110 + 150 * Math.sin(t * 2.2), xa: true, seed: seed + 2,
  });
  // đuôi
  for (let i = 0; i < 9; i++) {
    const a = 2.5 + i * .095, f = long(-72, 8 + i * 1.5, a, 118 + Math.sin(i / 8 * Math.PI) * 70, 24, -.12);
    manhVe(g, f.p, 'then', { dx: i * 61, bong: 8, khoi: 2.4, vien: 2, vienTo: i % 2 ? 'vang' : 'vangTram' });
    net(g, f.gan, 1.2, 'vangTram');
  }
  const than = new Path2D('M-122 24 C-96 -22 -42 -52 22 -48 C62 -46 92 -30 112 -8 C124 10 104 36 66 50 C14 68 -56 62 -122 24Z');
  manhVe(g, than, 'trung', { bong: 18, khoi: 9, vien: 2.4, dan: phuDoc(0, -52, 0, 62, [[0, 'rgba(255,250,235,.15)'], [.55, 'rgba(160,110,60,.08)'], [1, 'rgba(78,40,18,.7)']]) });
  // cổ chữ S
  const co = new Path2D('M62 -40 C128 -50 142 -86 140 -122 C136 -176 176 -220 232 -214 C246 -212 252 -196 238 -190 C196 -192 180 -170 186 -128 C192 -66 166 -4 96 18 C78 6 66 -16 62 -40Z');
  manhVe(g, co, 'trung', { dx: 133, bong: 12, khoi: 7, vien: 2.2, dan: phuDoc(60, -200, 200, -20, [[0, 'rgba(255,250,235,0)'], [1, 'rgba(110,66,30,.34)']]) });
  const yem = new Path2D('M236 -191 C198 -194 180 -172 186 -128 C192 -72 170 -14 108 14 C150 -22 168 -66 166 -126 C160 -176 190 -206 236 -204Z');
  manhVe(g, yem, 'then', { bong: 0, khoi: 2, vien: 1.2, vienTo: 'vangTram' });
  const dau = new Path2D('M218 -212 C228 -230 258 -232 272 -214 C276 -204 268 -192 250 -189 C236 -188 222 -196 218 -212Z');
  manhVe(g, dau, 'trung', { dx: 71, bong: 8, khoi: 4, vien: 1.8 });
  manhVe(g, new Path2D('M226 -219 C236 -234 258 -232 266 -220 C252 -222 238 -220 226 -214Z'), 'son', { bong: 0, khoi: 2.5, vien: 1.4, vienTo: 'vangNhat' });
  const mo = new Path2D('M268 -217 C296 -214 326 -204 358 -190 C324 -192 292 -196 264 -200Z');
  manhVe(g, mo, 'vangNhat', { bong: 7, khoi: 2.4 });
  net(g, 'M268 -207 C294 -204 320 -198 350 -191', 1, '#5a2c0c');
  g.fillStyle = '#120703'; g.beginPath(); g.arc(254, -209, 4.6, 0, TAU); g.fill();
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(255.6, -210.6, 1.5, 0, TAU); g.fill();
  // cánh gần
  canh(g, [[28, -18], [-4, -104], [-4 - nang, -170], [-64 - nang, -250]], {
    goc: t => lerp(2.92, 4.12, Math.pow(t, 1.35)), dai: t => 112 + 168 * Math.sin(t * 2.15), seed,
  });
  // lông vai phủ gốc cánh
  for (let i = 0; i < 6; i++) {
    const f = long(44 - i * 9, -26 + i * 8, 2.9 + i * .07, 86 - i * 4, 30, .05);
    manhVe(g, f.p, i % 2 ? 'trung' : 'trungTo', { dx: i * 83, bong: 6, khoi: 2.4, vien: 1.4, dan: phuDoc(44, -26, ...f.P(86, 0), [[0, 'rgba(255,250,235,0)'], [1, 'rgba(140,96,52,.22)']]) });
    net(g, f.gan, 1, 'rgba(150,104,40,.7)');
  }
  g.restore();
}

/* ---------- Sen ---------- */
function laSen(g, { x, y, r, det = .42, xoay = 0, non = false, seed = 1 }) {
  const R = rng(seed);
  g.save(); g.translate(x, y); g.rotate(xoay);
  const n = 64, p = new Path2D(), mep = [];
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU - Math.PI / 2;
    const khuyet = Math.abs(((i / n + .5) % 1) - .5) < .028 ? .55 : 1;
    const rr = r * (1 + Math.sin(a * 9 + seed) * .028 + Math.sin(a * 17) * .014 + (R() - .5) * .016) * khuyet;
    const pt = [Math.cos(a) * rr, Math.sin(a) * rr * det];
    mep.push(pt); i ? p.lineTo(...pt) : p.moveTo(...pt);
  }
  p.closePath();
  const tx = r * .02, ty = -r * det * .12;
  manhVe(g, p, non ? 'laNon' : 'la', { dx: seed * 97, bong: 26, khoi: 5, vien: 3.4, dan: g2 => {
    phuTron(tx, ty, r * 1.05, [[0, 'rgba(214,170,76,.5)'], [.2, 'rgba(70,90,50,.1)'], [.72, 'rgba(0,0,0,.28)'], [.9, 'rgba(176,138,54,.3)'], [1, 'rgba(240,206,120,.4)']])(g2);
  } });
  for (let i = 0; i < 19; i++) {
    const m = mep[Math.round(i / 19 * n + 2) % n];
    const gx = (m[0] - tx) * .94 + tx, gy = (m[1] - ty) * .94 + ty;
    const q = new Path2D(); q.moveTo(tx, ty); q.quadraticCurveTo(lerp(tx, gx, .5) + (R() - .5) * r * .12, lerp(ty, gy, .5) - r * .035, gx, gy);
    net(g, q, 2.4, 'vang', .85);
    for (const t of [.55, .76]) {
      const bx = lerp(tx, gx, t), by = lerp(ty, gy, t) - r * .016;
      for (const dau of [-1, 1]) net(g, `M${bx} ${by} q${(gx - tx) * .1 + dau * r * .05} ${(gy - ty) * .1} ${(gx - tx) * .2 + dau * r * .09} ${(gy - ty) * .2 + dau * r * .012}`, 1, 'vangTram', .75);
    }
  }
  manhVe(g, new Path2D(`M${tx - r * .045} ${ty} a${r * .045} ${r * .022} 0 1 0 ${r * .09} 0 a${r * .045} ${r * .022} 0 1 0 ${-r * .09} 0`), 'vang', { bong: 0, khoi: 2 });
  g.restore();
}
function canhSen(a, L, W) {
  const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [c * u - s * v, s * u + c * v];
  const p = new Path2D();
  p.moveTo(...P(0, -W * .16));
  p.bezierCurveTo(...[P(L * .2, -W * .66), P(L * .66, -W * .56), P(L, 0)].flat());
  p.bezierCurveTo(...[P(L * .66, W * .56), P(L * .2, W * .66), P(0, W * .16)].flat());
  p.closePath();
  return { p, P };
}
function hoaSen(g, { x, y, s = 1, to = 'son', nghieng = 0, seed = 2 }) {
  g.save(); g.translate(x, y); g.rotate(nghieng); g.scale(s, s);
  const trang = to !== 'son';
  const ve = (a, L, W, k) => {
    const f = canhSen(a, L, W);
    manhVe(g, f.p, to, { dx: k * 59 + seed * 31, dy: k * 23, bong: 12, khoi: 4, vien: 2.8, vienTo: trang ? 'vang' : 'vangNhat', dan: phuDoc(0, 0, ...f.P(L, 0), trang
      ? [[0, 'rgba(120,70,20,.5)'], [.45, 'rgba(190,120,80,.08)'], [.8, 'rgba(200,90,70,.1)'], [1, 'rgba(168,40,30,.62)']]
      : [[0, 'rgba(240,190,80,.7)'], [.42, 'rgba(120,20,10,.05)'], [.78, 'rgba(30,0,0,.3)'], [1, 'rgba(255,150,90,.35)']]) });
    for (const v of [-.22, 0, .22]) {
      const q = new Path2D(); q.moveTo(...f.P(L * .1, v * W * .3)); q.quadraticCurveTo(...f.P(L * .55, v * W * 1.05), ...f.P(L * (.9 - Math.abs(v) * .5), v * W * .3));
      net(g, q, 1.1, trang ? 'rgba(150,80,40,.6)' : 'vang', trang ? .8 : .75);
    }
  };
  const U = -Math.PI / 2;
  [[-1.46, 128], [1.46, 128], [-1.02, 150], [1.02, 150]].forEach(([d, L], i) => ve(U + d, L, 74, i));
  [[-.58, 166], [.58, 166], [0, 180]].forEach(([d, L], i) => ve(U + d, L, 82, i + 4));
  // đài sen vàng
  manhVe(g, new Path2D('M-44 -58 C-40 -84 40 -84 44 -58 C30 -30 -30 -30 -44 -58Z'), 'vang', { bong: 8, khoi: 4 });
  for (let i = 0; i < 17; i++) { const a = -2.9 + i * .165; net(g, `M${Math.cos(a) * 30} ${-62 + Math.sin(a) * 18} L${Math.cos(a) * 60} ${-66 + Math.sin(a) * 54}`, 1.8, 'vang'); g.fillStyle = '#ffe6a0'; g.beginPath(); g.arc(Math.cos(a) * 60, -66 + Math.sin(a) * 54, 3.2, 0, TAU); g.fill(); }
  [[-1.16, 112], [1.16, 112]].forEach(([d, L], i) => ve(U + d, L, 78, i + 8));
  [[-.52, 108], [.52, 108], [0, 96]].forEach(([d, L], i) => ve(U + d, L, 88, i + 11));
  [[-1.72, 100], [1.72, 100]].forEach(([d, L], i) => ve(U + d, L, 54, i + 15));
  g.restore();
}
function bupSen(g, { x, y, s = 1, nghieng = 0, to = 'son' }) {
  g.save(); g.translate(x, y); g.rotate(nghieng); g.scale(s, s);
  const U = -Math.PI / 2;
  [[-.34, 108, 56], [.34, 108, 56], [-.12, 128, 58], [.12, 122, 54], [0, 112, 44]].forEach(([d, L, W], i) => {
    const f = canhSen(U + d, L, W);
    manhVe(g, f.p, to, { dx: i * 77, bong: 9, khoi: 4, vien: 2.4, dan: phuDoc(0, 0, 0, -L, [[0, 'rgba(250,200,90,.65)'], [.5, 'rgba(80,0,0,.05)'], [1, to === 'son' ? 'rgba(40,0,0,.4)' : 'rgba(170,40,30,.6)']]) });
  });
  g.restore();
}
function cuong(g, d, rong = 11) { net(g, d, rong + 3, 'rgba(0,0,0,.45)'); net(g, d, rong, 'laNon'); net(g, d, rong * .22, 'vang', .8); }

/* ---------- Trăng vàng, mây, núi, nước ---------- */
const tronP = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
function trang(g, x, y, r) {
  g.save();
  const q = g.createRadialGradient(x, y, r * .9, x, y, r * 1.55);
  q.addColorStop(0, 'rgba(226,170,70,.34)'); q.addColorStop(1, 'rgba(226,170,70,0)');
  g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.55, 0, TAU); g.fill();
  g.restore();
  manhVe(g, tronP(x, y, r), 'vang', { dx: 40, dy: 90, ti: 1.15, bong: 30, khoi: 6, dan: phuTron(x - r * .34, y - r * .38, r * 1.75, [[0, 'rgba(255,247,214,.5)'], [.35, 'rgba(255,230,160,.06)'], [.7, 'rgba(110,50,8,.3)'], [1, 'rgba(60,14,0,.62)']]) });
  net(g, tronP(x, y, r + 11), 2.2, 'vang', .9);
  net(g, tronP(x, y, r + 19), 1, 'vangTram', .7);
}
function buiVang(g, x, y, rx, ry, n, seed, a = .8) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const t = Math.pow(R(), .7), q = R() * TAU, px = x + Math.cos(q) * rx * t, py = y + Math.sin(q) * ry * t;
    const s = R() < .97 ? .7 + R() * 1.8 : 3 + R() * 5;
    g.fillStyle = rgba(R() < .6 ? '#e0b055' : '#fbe7a8', (1 - t * .75) * a * (.3 + R() * .7));
    g.beginPath(); g.moveTo(px, py - s); g.lineTo(px + s * (.4 + R()), py + R() * s); g.lineTo(px - s * (.3 + R()), py + s * .6); g.fill();
  }
}
// dải mây kiểu cổ: thân dài, hai đầu cuộn
function may(g, x, y, w, h, to = 'sonDam') {
  const p = new Path2D();
  p.moveTo(x - w / 2, y);
  p.bezierCurveTo(x - w * .34, y - h * .2, x - w * .3, y - h * 1.15, x - w * .13, y - h * .8);
  p.bezierCurveTo(x - w * .04, y - h * 1.5, x + w * .17, y - h * 1.2, x + w * .17, y - h * .55);
  p.bezierCurveTo(x + w * .27, y - h * .85, x + w * .37, y - h * .45, x + w / 2, y);
  p.bezierCurveTo(x + w * .26, y + h * .28, x + w * .1, y + h * .1, x - w * .05, y + h * .24);
  p.bezierCurveTo(x - w * .22, y + h * .38, x - w * .35, y + h * .16, x - w / 2, y);
  manhVe(g, p, to, { dx: x, dy: y, bong: 14, khoi: 4, vien: 2.6 });
  for (const [cx, cy, r] of [[x - w * .12, y - h * .5, h * .34], [x + w * .1, y - h * .46, h * .28]]) {
    const q = new Path2D();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * 3.6 * Math.PI, rr = r * (1 - i / 48); const px = cx + Math.cos(a + 2) * rr, py = cy + Math.sin(a + 2) * rr * .8; i ? q.lineTo(px, py) : q.moveTo(px, py); }
    net(g, q, 2, 'vang', .9);
  }
}
function nui(g, W, day, dinh, to, seed, mo = 1) {
  const R = rng(seed), p = new Path2D(), song = new Path2D();
  p.moveTo(0, day);
  const pts = [[0, day - 10]];
  dinh.forEach(([x, y]) => pts.push([x, y]));
  pts.push([W, day - 14]);
  const day2 = [];
  for (let i = 1; i < pts.length; i++) for (let k = 0; k < 14; k++) { const t = k / 14, a = pts[i - 1], b = pts[i], e = t * t * (3 - 2 * t); day2.push([lerp(a[0], b[0], t), lerp(a[1], b[1], e) + (R() - .5) * 5]); }
  day2.push(pts[pts.length - 1]);
  day2.forEach((q, i) => { p.lineTo(...q); i ? song.lineTo(...q) : song.moveTo(...q); });
  p.lineTo(W, day); p.closePath();
  g.save(); g.globalAlpha = mo;
  const top = Math.min(...dinh.map(d => d[1]));
  manhVe(g, p, to, { dx: seed * 31, bong: 10, khoi: 0, dan: phuDoc(0, top, 0, day, [[0, 'rgba(232,180,80,.36)'], [.4, 'rgba(0,0,0,0)'], [1, 'rgba(6,2,0,.55)']]) });
  g.restore();
  net(g, song, 2.6, 'vang', .95);
}
function nuoc(g, W, y0, y1, seed) {
  const R = rng(seed);
  for (let i = 0; i < 230; i++) {
    const t = Math.pow(R(), .85), y = lerp(y0, y1, t), giua = R() < .45;
    const x = giua ? W / 2 + (R() - .5) * W * (.2 + t * .4) : R() * W;
    const L = (14 + R() * 90) * (.35 + t);
    const bien = kep(Math.min(x, W - x) / 150) * kep((y1 - y) / 90);
    net(g, `M${x - L / 2} ${y} q${L / 2} ${(R() - .5) * 5} ${L} 0`, .8 + t * (giua ? 3.4 : 1.8), 'vang', bien * (giua ? .95 : .45));
  }
}
function coLau(g, x, y, n, seed, huong = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const h = 130 + R() * 230, l = (R() - .25) * 130 * huong, bx = x + (R() - .5) * 70;
    const p = new Path2D(); p.moveTo(bx - 4, y); p.quadraticCurveTo(bx + l * .15, y - h * .7, bx + l, y - h); p.quadraticCurveTo(bx + l * .3, y - h * .62, bx + 5, y);
    manhVe(g, p, i % 3 ? 'vangTram' : 'vang', { dx: i * 40, bong: 5, khoi: 1.4 });
  }
}

/* ---------- Tranh bìa: đôi hạc trước vầng trăng vàng trên đầm sen ---------- */
function veTranh() {
  // chừa lề quanh khung 1200 x 1240 để cánh và lá không bị cắt phẳng ở mép
  const lop = () => { const k = tam(1320, 1350); k.getContext('2d').translate(60, 100); return k; };
  const c = lop();
  let g = c.getContext('2d');
  buiVang(g, 610, 520, 590, 520, 2600, 7);
  trang(g, 612, 470, 322);
  may(g, 340, 718, 520, 74);
  may(g, 962, 372, 340, 52);
  nui(g, 1200, 902, [[110, 790], [235, 852], [380, 735], [520, 862], [700, 842], [850, 745], [960, 815], [1080, 764]], 'sonDam', 5, .96);
  nui(g, 1200, 930, [[170, 868], [330, 910], [620, 884], [790, 915], [1000, 852]], 'then', 9);
  // đưa mép núi tan vào nền
  g.save(); g.globalCompositeOperation = 'destination-out';
  for (const [a, b] of [[0, 190], [1200, 1010]]) { const l = g.createLinearGradient(a, 0, b, 0); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(Math.min(a, b), 720, 190, 260); }
  g.restore();
  nuoc(g, 1200, 925, 1200, 17);
  // quầng trăng và bụi vàng tan hết trước khi tới mép ảnh, không lộ cạnh vuông
  g.save(); g.globalCompositeOperation = 'destination-out';
  for (const [x0, y0, x1, y1] of [[0, -100, 0, 90], [-60, 0, 80, 0], [1260, 0, 1120, 0]]) { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(-60, -100, 1320, 1350); }
  g.restore();
  const lopHac = [lop(), lop()];
  g = lopHac[0].getContext('2d');
  hac(g, { x: 412, y: 458, s: .96, xoay: -.12, nang: 6, seed: 4 });
  g = lopHac[1].getContext('2d');
  hac(g, { x: 838, y: 668, s: .82, lat: true, xoay: .2, nang: -10, seed: 14 });
  const lopSen = lop();
  g = lopSen.getContext('2d');
  coLau(g, 96, 1150, 17, 31, 1);
  coLau(g, 1108, 1140, 16, 37, -1);
  cuong(g, 'M232 1190 C214 1100 250 1020 232 940', 12);
  cuong(g, 'M968 1200 C990 1120 940 1050 958 975', 11);
  cuong(g, 'M118 1180 C100 1090 130 990 108 872', 9);
  cuong(g, 'M1092 1190 C1110 1100 1075 1000 1100 905', 8);
  laSen(g, { x: 392, y: 1072, r: 196, det: .4, xoay: .12, seed: 3 });
  laSen(g, { x: 872, y: 1128, r: 214, det: .32, xoay: -.07, non: true, seed: 8 });
  laSen(g, { x: 124, y: 1110, r: 168, det: .44, xoay: -.24, non: true, seed: 11 });
  laSen(g, { x: 1112, y: 1050, r: 128, det: .55, xoay: .36, seed: 13 });
  hoaSen(g, { x: 232, y: 958, s: 1.08, to: 'son', nghieng: -.1, seed: 2 });
  hoaSen(g, { x: 962, y: 992, s: .9, to: 'trungHong', nghieng: .13, seed: 6 });
  bupSen(g, { x: 108, y: 884, s: .9, nghieng: -.16, to: 'trungHong' });
  bupSen(g, { x: 1100, y: 915, s: .82, nghieng: .12 });
  laSen(g, { x: 566, y: 1182, r: 138, det: .26, xoay: -.05, seed: 21 });
  laSen(g, { x: 664, y: 1048, r: 62, det: .3, xoay: .04, non: true, seed: 25 });
  buiVang(g, 600, 1090, 520, 90, 260, 19, .7);
  // mép dưới tan vào nền
  g.save(); g.globalCompositeOperation = 'destination-out';
  const l = g.createLinearGradient(0, 1180, 0, 1240); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = l; g.fillRect(0, 1180, 1200, 60);
  g.restore();
  return { nen: c, hac1: lopHac[0], hac2: lopHac[1], sen: lopSen };
}

/* ---------- Cụm sen góc, cành trúc, hạc rời, huy hiệu song hỷ ---------- */
function veSen() {
  const c = tam(760, 560), g = c.getContext('2d');
  buiVang(g, 370, 360, 360, 190, 600, 71);
  nuoc(g, 760, 440, 550, 73);
  coLau(g, 150, 500, 11, 41, 1); coLau(g, 650, 500, 9, 47, -1);
  cuong(g, 'M300 520 C286 430 322 330 300 238', 12);
  cuong(g, 'M520 520 C540 450 500 380 534 322', 9);
  cuong(g, 'M118 520 C100 430 140 370 130 300', 8);
  laSen(g, { x: 214, y: 456, r: 168, det: .38, xoay: .1, seed: 5 });
  laSen(g, { x: 560, y: 462, r: 160, det: .36, xoay: -.12, non: true, seed: 9 });
  hoaSen(g, { x: 300, y: 262, s: 1.14, seed: 9 });
  bupSen(g, { x: 535, y: 330, s: 1, nghieng: .18, to: 'trungHong' });
  bupSen(g, { x: 130, y: 308, s: .78, nghieng: -.14 });
  laSen(g, { x: 390, y: 506, r: 140, det: .28, seed: 15 });
  return c;
}
function veTruc() {
  const c = tam(560, 900), g = c.getContext('2d');
  const R = rng(5);
  const than = (x0, x1, y0, y1, w, n) => {
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n - .006;
      const X = t => lerp(x0, x1, t) + Math.sin(t * 2.4) * 18, Y = t => lerp(y0, y1, t), ww = t => w * (1 - t * .45);
      const p = new Path2D();
      p.moveTo(X(a) - ww(a) / 2, Y(a)); p.quadraticCurveTo((X(a) + X(b)) / 2 - ww(a) * .36, (Y(a) + Y(b)) / 2, X(b) - ww(b) / 2, Y(b));
      p.lineTo(X(b) + ww(b) / 2, Y(b)); p.quadraticCurveTo((X(a) + X(b)) / 2 + ww(a) * .36, (Y(a) + Y(b)) / 2, X(a) + ww(a) / 2, Y(a)); p.closePath();
      manhVe(g, p, 'vang', { dx: i * 90, bong: 9, khoi: 3, dan: phuDoc(X(a) - ww(a) / 2, 0, X(a) + ww(a) / 2, 0, [[0, 'rgba(60,20,0,.55)'], [.35, 'rgba(255,240,190,.4)'], [1, 'rgba(50,14,0,.7)']]) });
      net(g, `M${X(b) - ww(b) * .72} ${Y(b)} q${ww(b) * .72} 7 ${ww(b) * 1.44} 0`, 5, 'vangNhat');
    }
  };
  than(120, 210, 900, 30, 38, 7);
  than(40, 76, 900, 330, 22, 5);
  const la = (x, y, a, L, to) => {
    const f = canhSen(a, L, L * .17);
    g.save(); g.translate(x, y);
    manhVe(g, f.p, to, { dx: x, dy: y, bong: 10, khoi: 2.4, vien: to === 'then' ? 2 : .8, dan: phuDoc(0, 0, ...f.P(L, 0), [[0, 'rgba(60,24,0,.35)'], [.6, 'rgba(255,235,170,.15)'], [1, 'rgba(60,20,0,.3)']]) });
    net(g, `M0 0 L${f.P(L * .86, 0).join(' ')}`, 1.2, 'rgba(70,35,5,.8)');
    g.restore();
  };
  const chum = (x, y, huong, n, L) => {
    net(g, `M${x - huong * 70} ${y + 20} Q${x - huong * 30} ${y - 4} ${x} ${y}`, 5, 'vang');
    for (let i = 0; i < n; i++) la(x - huong * R() * 30, y + R() * 14, (huong > 0 ? .15 : 2.99) + (i - n / 2) * .36 * huong + .34 * huong, L * (.65 + R() * .45), ['vang', 'vangNhat', 'trung', 'vangTram', 'vang'][i % 5]);
  };
  chum(280, 130, 1, 6, 220); chum(250, 372, 1, 5, 200); chum(120, 270, -1, 4, 130);
  chum(300, 590, 1, 5, 190); chum(120, 480, 1, 4, 160); chum(236, 52, 1, 4, 160);
  return c;
}
function veHac() {
  const c = tam(760, 720), g = c.getContext('2d');
  hac(g, { x: 352, y: 478, s: 1, xoay: -.1, nang: 14, seed: 24 });
  return c;
}
function veHy() {
  const c = tam(420, 420), g = c.getContext('2d');
  const rang = new Path2D();
  for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = 196 + (i % 4 === 0 ? 10 : i % 2 === 0 ? -1 : 3); const q = [210 + Math.cos(a) * r, 210 + Math.sin(a) * r]; i ? rang.lineTo(...q) : rang.moveTo(...q); }
  manhVe(g, rang, 'vang', { bong: 18, khoi: 5, dan: phuTron(140, 130, 330, [[0, 'rgba(255,245,200,.4)'], [.6, 'rgba(100,40,0,.15)'], [1, 'rgba(60,10,0,.5)']]) });
  manhVe(g, tronP(210, 210, 168), 'son', { bong: 10, khoi: 6, vien: 4, dan: phuTron(160, 150, 260, [[0, 'rgba(255,150,90,.28)'], [1, 'rgba(30,0,0,.55)']]) });
  net(g, tronP(210, 210, 150), 2, 'vang');
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; manhVe(g, tronP(210 + Math.cos(a) * 159, 210 + Math.sin(a) * 159, 3.6), 'trung', { bong: 0, khoi: 1 }); }
  // chữ song hỷ dựng bằng nét vuông
  const p = new Path2D(), r = (x, y, w, h) => p.rect(x, y, w, h);
  for (const o of [0, 118]) {
    const x = 100 + o;
    r(x + 45, 104, 12, 30); r(x + 8, 111, 86, 10);
    r(x + 18, 130, 66, 9);
    r(x + 20, 148, 62, 9); r(x + 20, 148, 10, 36); r(x + 72, 148, 10, 36); r(x + 20, 175, 62, 9);
    r(x + 24, 190, 11, 17); r(x + 67, 190, 11, 17);
    r(x + 4, 208, 94, 10);
    r(x + 18, 231, 66, 9);
    r(x + 18, 251, 66, 9); r(x + 18, 251, 10, 52); r(x + 74, 251, 10, 52); r(x + 18, 294, 66, 9);
    r(x + 18, 272, 66, 8);
  }
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.fillStyle = khuon(g, 'vangNhat'); g.fill(p, 'nonzero'); g.restore();
  return c;
}

/* ---------- Dải vỏ trứng ngăn phần ---------- */
function veVien() {
  const W = 1200, H = 120, c = tam(W, H), g = c.getContext('2d'), R = rng(77);
  const duong = (lech, bien, pha0) => x => H / 2 + lech + Math.sin(x / W * TAU * 3 + pha0) * bien;
  const dai2 = (tren, duoi, to) => {
    const p = new Path2D();
    for (let x = 0; x <= W; x += 10) p.lineTo(x, tren(x));
    for (let x = W; x >= 0; x -= 10) p.lineTo(x, duoi(x));
    p.closePath();
    manhVe(g, p, to, { bong: 7, khoi: 3, vien: 2.4 });
  };
  dai2(duong(-17, 14, 0), duong(17, 18, .5), 'trung');
  for (let x = 0; x <= W; x += 200) {
    for (const [dx, y, r] of [[50, 24, 15], [150, 96, 15]]) {
      const p = new Path2D(`M${x + dx} ${y - r} L${x + dx + r * 1.3} ${y} L${x + dx} ${y + r} L${x + dx - r * 1.3} ${y}Z`);
      manhVe(g, p, dx === 50 ? 'vang' : 'son', { bong: 5, khoi: 3, vien: 2 });
    }
  }
  net(g, (() => { const p = new Path2D(), f = duong(-31, 14, 0); for (let x = 0; x <= W; x += 10) p.lineTo(x, f(x)); return p; })(), 3.4, 'vang');
  net(g, (() => { const p = new Path2D(), f = duong(33, 18, .5); for (let x = 0; x <= W; x += 10) p.lineTo(x, f(x)); return p; })(), 3.4, 'vang');
  buiVang(g, 600, 60, 600, 58, 500, 79);
  return c;
}
// Góc khảm vỏ trứng và chỉ vàng cho khung tấm sơn
function veGoc() {
  const c = tam(260, 260), g = c.getContext('2d');
  const quat = (r0, r1, to) => { const p = new Path2D(); p.arc(10, 10, r1, 0, Math.PI / 2); p.arc(10, 10, r0, Math.PI / 2, 0, true); p.closePath(); manhVe(g, p, to, { bong: 7, khoi: 3, vien: 2.2 }); };
  quat(0, 52, 'vang');
  for (let i = 0; i < 5; i++) {
    const a = .06 + i * .292, f = canhSen(a + .14, 142 - (i % 2) * 22, 52);
    g.save(); g.translate(10, 10); manhVe(g, f.p, 'trung', { dx: i * 70, bong: 8, khoi: 3, vien: 2.4 }); net(g, `M52 ${0} L52 0`, 1); g.restore();
  }
  quat(0, 50, 'vang'); quat(54, 66, 'son');
  net(g, 'M10 248 L10 150', 5); net(g, 'M248 10 L150 10', 5); net(g, 'M26 220 L26 168', 2); net(g, 'M220 26 L168 26', 2);
  for (const [x, y] of [[10, 258], [258, 10]]) manhVe(g, tronP(x - (x > 100 ? 8 : -1), y - (y > 100 ? 8 : -1), 7), 'trung', { bong: 4, khoi: 2, vien: 1.6 });
  return c;
}

/* ---------- Hộp sơn mài tròn, nắp thếp vàng khảm trứng ---------- */
function veHop() {
  const W = 760, H = 600, c = tam(W, H), g = c.getContext('2d');
  const cx = 380, rx = 300, ry = 104;
  const bongDat = g.createRadialGradient(cx, 492, 30, cx, 492, 370);
  bongDat.addColorStop(0, 'rgba(0,0,0,.65)'); bongDat.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.translate(cx, 492); g.scale(1, .26); g.translate(-cx, -492); g.fillStyle = bongDat; g.beginPath(); g.arc(cx, 492, 370, 0, TAU); g.fill(); g.restore();
  const thanTru = (y0, y1, r, ry0, to, vienTo) => {
    const p = new Path2D();
    p.moveTo(cx - r, y0); p.lineTo(cx - r, y1); p.ellipse(cx, y1, r, ry0, 0, Math.PI, 0, true); p.lineTo(cx + r, y0); p.ellipse(cx, y0, r, ry0, 0, 0, Math.PI, false); p.closePath();
    manhVe(g, p, to, { bong: 12, khoi: 3, vien: 3, vienTo, dan: phuDoc(cx - r, 0, cx + r, 0, [[0, 'rgba(0,0,0,.75)'], [.14, 'rgba(0,0,0,.2)'], [.27, 'rgba(255,215,170,.5)'], [.34, 'rgba(255,200,150,.08)'], [.7, 'rgba(0,0,0,.22)'], [.9, 'rgba(0,0,0,.6)'], [.96, 'rgba(255,160,90,.25)'], [1, 'rgba(0,0,0,.7)']]) });
  };
  thanTru(330, 410, 286, 98, 'son', 'vang');
  thanTru(412, 432, 296, 102, 'vang', 'vang');
  // nắp
  thanTru(236, 322, rx + 6, ry, 'son', 'vang');
  for (const y of [252, 306]) { const q = new Path2D(); q.ellipse(cx, y, rx + 6, ry, 0, .02, Math.PI - .02); net(g, q, 4, 'vang'); }
  for (let i = 1; i < 18; i++) { const a = i / 18 * Math.PI, x = cx + Math.cos(a) * (rx + 6), y = 279 + Math.sin(a) * ry, k = Math.max(.2, Math.sin(a)); const p = new Path2D(`M${x} ${y - 14} L${x + 15 * k} ${y} L${x} ${y + 14} L${x - 15 * k} ${y}Z`); manhVe(g, p, i % 2 ? 'trung' : 'vangNhat', { bong: 3, khoi: 2, vien: 1.4 }); }
  const mat = new Path2D(); mat.ellipse(cx, 236, rx + 6, ry, 0, 0, TAU);
  manhVe(g, mat, 'then', { bong: 6, khoi: 5, vien: 6 });
  g.save(); g.clip(mat);
  g.translate(cx, 236); g.scale(1, ry / (rx + 6));
  net(g, tronP(0, 0, 270), 8, 'vang'); net(g, tronP(0, 0, 252), 3, 'vang');
  manhVe(g, tronP(0, 0, 214), 'vangTram', { bong: 0, khoi: 4, vien: 3, dan: phuTron(-70, -70, 330, [[0, 'rgba(255,235,170,.35)'], [1, 'rgba(40,8,0,.6)']]) });
  for (let i = 0; i < 12; i++) { const f = canhSen(i / 12 * TAU, 196, 96); manhVe(g, f.p, i % 2 ? 'trung' : 'trungTo', { dx: i * 66, bong: 8, khoi: 3.5, vien: 4, dan: phuDoc(0, 0, ...f.P(196, 0), [[0, 'rgba(150,70,20,.5)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(170,40,25,.55)']]) }); }
  for (let i = 0; i < 8; i++) { const f = canhSen(i / 8 * TAU + .2, 112, 76); manhVe(g, f.p, 'son', { dx: i * 90, bong: 8, khoi: 4, vien: 4 }); }
  manhVe(g, tronP(0, 0, 48), 'vangNhat', { bong: 10, khoi: 7, vien: 3 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; manhVe(g, tronP(Math.cos(a) * 27, Math.sin(a) * 27, 7), 'then', { bong: 0, khoi: 2 }); }
  g.restore();
  g.save(); g.clip(mat); const lo = g.createLinearGradient(150, 120, 560, 340); lo.addColorStop(.18, 'rgba(255,240,220,0)'); lo.addColorStop(.31, 'rgba(255,240,220,.3)'); lo.addColorStop(.4, 'rgba(255,240,220,.03)'); lo.addColorStop(.52, 'rgba(255,240,220,.12)'); lo.addColorStop(.56, 'rgba(255,240,220,0)'); g.fillStyle = lo; g.fillRect(0, 100, W, 280); g.restore();
  buiVang(g, cx, 470, 340, 60, 160, 83, .6);
  return c;
}
// Ba mảnh vàng lá rơi
function veVay() {
  return [101, 202, 303].map(seed => {
    const c = tam(64, 64), g = c.getContext('2d'), R = rng(seed), p = new Path2D();
    const n = 7 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 12 + R() * 18; const q = [32 + Math.cos(a) * r, 32 + Math.sin(a) * r * (.55 + R() * .3)]; i ? p.lineTo(...q) : p.moveTo(...q); }
    p.closePath();
    manhVe(g, p, 'vangNhat', { dx: seed, dy: seed * 3, bong: 3, khoi: 2.2 });
    return c;
  });
}

// Mặt nạ vệt mài: trên đã sạch, dưới còn phủ, giữa là các đường giấy nhám đi chéo
function veVet() {
  const W = 360, H = 1080, c = tam(W, H), g = c.getContext('2d'), R = rng(404);
  g.fillStyle = '#000'; g.fillRect(0, H * .64, W, H * .36);
  for (let i = 0; i < 2300; i++) {
    const t = R(), x = R() * W;
    const y = H * (.34 + t * .34) + Math.sin(x / W * 11) * 46 + (x / W - .5) * 120;
    g.strokeStyle = `rgba(0,0,0,${kep(t * t * 1.25) * (.35 + R() * .65)})`;
    g.lineWidth = 2 + R() * 14 * (.4 + t); g.lineCap = 'round';
    const L = 14 + R() * 66;
    g.beginPath(); g.moveTo(x - L / 2, y + L * .18); g.quadraticCurveTo(x, y - R() * 14, x + L / 2, y - L * .18); g.stroke();
  }
  g.clearRect(0, 0, W, H / 3);
  g.fillStyle = '#000'; g.fillRect(0, H * 2 / 3, W, H / 3);
  return c;
}

window.ve = ten => {
  const xuat = (c, w, q = .86) => {
    if (w && w !== c.width) { const d = tam(w, Math.round(c.height * w / c.width)); const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); c = d; }
    return c.toDataURL('image/webp', q);
  };
  switch (ten) {
    case 'tranh': { const t = veTranh(); return { 'tranh-nen': xuat(t.nen, 1000, .82), 'tranh-hac-1': xuat(t.hac1, 1000, .84), 'tranh-hac-2': xuat(t.hac2, 1000, .84), 'tranh-sen': xuat(t.sen, 1000, .84) }; }
    case 'nen': return Object.fromEntries(Object.keys(SON).map((k, i) => [`nen-${k}`, xuat(sonMai(640, 640, k, { seed: 5 + i * 40 }), 640, .8)]));
    case 'vang': return { vang: xuat(vangThep(480, 480, { la: 96, seed: 53, mon: .8, sang: .1 }), 480, .84) };
    case 'trung': return { trung: xuat(voTrung(480, 480, { manh: 22, seed: 90, nen: '#efe7d5', ke: '#9a7a55' }), 480, .8), 'trung-sang': xuat((() => { const c = voTrung(480, 480, { manh: 26, seed: 95, nen: '#f3ecdc', ke: '#b39a76' }); const g = c.getContext('2d'); g.fillStyle = 'rgba(246,240,226,.68)'; g.fillRect(0, 0, 480, 480); return c; })(), 480, .8) };
    case 'son': return { son: xuat(chatMau(480, 480, '#6a0f0b', '#8f1b12', '#ae341d', { seed: 121, bui: .22 }), 480, .8) };
    case 'sen': return { sen: xuat(veSen(), 760) };
    case 'truc': return { truc: xuat(veTruc(), 440) };
    case 'hac': return { hac: xuat(veHac(), 640) };
    case 'hy': return { hy: xuat(veHy(), 300) };
    case 'vet': return { vet: xuat(veVet(), 360, .7) };
    case 'vien': return { vien: xuat(veVien(), 960) };
    case 'goc': return { goc: xuat(veGoc(), 220) };
    case 'hop': return { hop: xuat(veHop(), 620) };
    case 'vay': return Object.fromEntries(veVay().map((c, i) => [`vay-${i + 1}`, xuat(c, 48, .9)]));
    default: throw new Error(ten);
  }
};

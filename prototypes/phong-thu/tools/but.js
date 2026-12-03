// Bộ bút vẽ của mẫu "Phong Thư Dấu Sáp". Chạy trong trình duyệt (canvas 2D), do tools/ve.mjs nạp vào.
// Số giả ngẫu nhiên có hạt giống nên vẽ lại lần nào cũng ra đúng một hình.
(() => {
const TAU = Math.PI * 2, RAD = Math.PI / 180;
let rs = 1;
const gieo = s => { rs = s % 2147483646 || 1; };
const r = () => (rs = (rs * 48271) % 2147483647) / 2147483647;
const R = (a, b) => a + r() * (b - a);
const chon = ds => ds[Math.floor(r() * ds.length)];
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const taoCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const lg = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach((c, i) => m.addColorStop(...(Array.isArray(c) ? c : [i / (ds.length - 1), c]))); return m; };
const rg = (g, x, y, r0, r1, ds, x1 = x, y1 = y) => { const m = g.createRadialGradient(x, y, r0, x1, y1, r1); ds.forEach((c, i) => m.addColorStop(...(Array.isArray(c) ? c : [i / (ds.length - 1), c]))); return m; };
const bong = (g, mau = 'rgba(12,28,40,.34)', mo = 8, dx = 2, dy = 4) => { g.shadowColor = mau; g.shadowBlur = mo; g.shadowOffsetX = dx; g.shadowOffsetY = dy; };
const tatBong = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; };
const o = (g, x, y, quay, ve) => { g.save(); g.translate(x, y); g.rotate(quay); ve(); g.restore(); };

/* ---------- Nhiễu giá trị (lặp được theo chu kỳ) ---------- */
function nhieu(seed) {
  const bam = (x, y) => { let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  return (x, y, chuKy = 1e6) => {
    const xi = Math.floor(x), yi = Math.floor(y), tx = x - xi, ty = y - yi;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), m = v => ((v % chuKy) + chuKy) % chuKy;
    const a = bam(m(xi), m(yi)), b = bam(m(xi + 1), m(yi)), c = bam(m(xi), m(yi + 1)), d = bam(m(xi + 1), m(yi + 1));
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

/* ---------- Bảng sắc ---------- */
const HOA = {
  nga:  { goc: '#d9c39a', giua: '#f4e9d2', mep: '#fffdf6', gan: '#b59a6c' },
  kem:  { goc: '#cfa67f', giua: '#f1d9be', mep: '#fff4e6', gan: '#b58560' },
  suong:{ goc: '#7f9db4', giua: '#bfd3df', mep: '#f1f7f9', gan: '#6d8ca5' },
  lam:  { goc: '#35546f', giua: '#6b8dab', mep: '#b3cada', gan: '#2d4a66' },
  ngoc: { goc: '#3f7773', giua: '#78aaa3', mep: '#c4dfd7', gan: '#36655f' },
};
const LA = {
  tham: ['#13322f', '#2a554a', '#547d68'],
  ngoc: ['#26514c', '#4a7f72', '#8bb3a0'],
  reu:  ['#33483a', '#5f7a5e', '#98ad88'],
  bac:  ['#52727a', '#86a6a8', '#c4d8d3'],
  vang: ['#7a561f', '#c39a4b', '#f8e5a8'],
};

/* ---------- Cánh hoa ---------- */
function duongCanh(g, w, h, rang = .07) {
  const j = () => 1 + R(-rang, rang);
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-w * .22, -h * .08, -w * .6 * j(), -h * .42, -w * .52, -h * .74 * j());
  g.bezierCurveTo(-w * .46, -h * .99 * j(), -w * .2, -h * 1.06 * j(), -w * .05, -h * .96 * j());
  g.bezierCurveTo(w * .06, -h * 1.05 * j(), w * .32, -h * 1.07, w * .46, -h * .88 * j());
  g.bezierCurveTo(w * .6 * j(), -h * .66, w * .46, -h * .3 * j(), 0, 0);
  g.closePath();
}
function canh(g, w, h, s, { gan = 7, bongMo = h * .09, dam = 0, rang } = {}) {
  g.save();
  duongCanh(g, w, h, rang);
  bong(g, 'rgba(16,30,44,.30)', bongMo, 0, bongMo * .35);
  g.fillStyle = lg(g, 0, 0, w * R(-.15, .15), -h, [[0, s.goc], [.42 + dam, s.giua], [1, s.mep]]);
  g.fill(); tatBong(g); g.clip();
  // gân mảnh toả từ gốc
  g.strokeStyle = s.gan; g.lineCap = 'round';
  for (let i = 0; i < gan; i++) {
    const k = (i + .5) / gan - .5 + R(-.04, .04);
    g.globalAlpha = R(.1, .3); g.lineWidth = Math.max(.5, h * R(.004, .011));
    g.beginPath(); g.moveTo(0, -h * .06); g.quadraticCurveTo(w * k * .5, -h * .45, w * k * 1.25, -h * R(.6, .95)); g.stroke();
  }
  // vệt sáng một bên, bóng bên kia để cánh khum
  g.globalAlpha = 1;
  g.fillStyle = lg(g, -w * .6, 0, w * .6, 0, ['rgba(20,38,60,.20)', 'rgba(20,38,60,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.30)']);
  g.fillRect(-w, -h * 1.2, w * 2, h * 1.3);
  duongCanh(g, w * 1.0, h * 1.0, 0);
  g.restore();
  g.save(); duongCanh(g, w, h, 0); g.globalAlpha = .55; g.strokeStyle = s.mep; g.lineWidth = Math.max(.6, h * .012);
  g.setLineDash([h * .9, h * .5]); g.lineDashOffset = -h * .7; g.stroke(); g.restore();
}

/* ---------- Hồng vườn: vòng ngoài xoè, lòng là những cánh khum ôm nhau ---------- */
function cupCanh(g, rad, a0, quet, sau, s, k) {
  const a1 = a0 + quet, P = (a, q) => [Math.cos(a) * q, Math.sin(a) * q];
  g.beginPath(); g.moveTo(...P(a0, rad * .78));
  g.bezierCurveTo(...P(a0 + quet * .12, rad * 1.22), ...P(a0 + quet * .42, rad * 1.2), ...P(a0 + quet * .52, rad * 1.07));
  g.bezierCurveTo(...P(a0 + quet * .66, rad * 1.22), ...P(a0 + quet * .93, rad * 1.16), ...P(a1, rad * .72));
  g.quadraticCurveTo(...P(a0 + quet * .5, rad * sau), ...P(a0, rad * .78));
  g.closePath();
  g.save(); bong(g, 'rgba(70,44,20,.34)', rad * .2, 0, rad * .06);
  g.fillStyle = rg(g, 0, 0, rad * sau * .8, rad * 1.18, [s.goc, s.giua, s.mep]); g.fill(); tatBong(g);
  g.clip(); g.strokeStyle = s.gan; g.globalAlpha = .2; g.lineWidth = Math.max(.5, rad * .012);
  for (let i = 1; i < 6; i++) { const a = a0 + quet * i / 6; g.beginPath(); g.moveTo(...P(a, rad * .6)); g.lineTo(...P(a + R(-.08, .08), rad * 1.15)); g.stroke(); }
  g.restore();
  g.beginPath(); g.moveTo(...P(a0, rad * .78));
  g.bezierCurveTo(...P(a0 + quet * .12, rad * 1.22), ...P(a0 + quet * .42, rad * 1.2), ...P(a0 + quet * .52, rad * 1.07));
  g.bezierCurveTo(...P(a0 + quet * .66, rad * 1.22), ...P(a0 + quet * .93, rad * 1.16), ...P(a1, rad * .72));
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(.7, rad * .022); g.stroke();
}
function hong(g, x, y, S, mau = 'nga') {
  const s = HOA[mau];
  o(g, x, y, R(0, TAU), () => {
    g.save(); bong(g, 'rgba(6,18,30,.42)', S * .22, S * .03, S * .1); g.beginPath(); g.arc(0, 0, S * .62, 0, TAU); g.fillStyle = s.giua; g.fill(); g.restore();
    [[6, 1.04, 1.18], [6, .9, 1.16]].forEach(([so, k, rong], i) => {
      const lech = i * .52 + R(0, .3);
      for (let c = 0; c < so; c++) o(g, 0, 0, lech + c * TAU / so + R(-.12, .12), () => { const h = S * k * R(.92, 1.05); canh(g, h * rong, h, s, { dam: i * .08 }); });
    });
    let a = R(0, TAU);
    const vong = [.74, .7, .66, .58, .55, .52, .45, .42, .38, .33, .29, .25, .21, .17, .13];
    vong.forEach((k, i) => {
      const sac = i > 9 ? { goc: s.gan, giua: s.goc, mep: s.giua } : i > 4 ? { goc: s.goc, giua: s.giua, mep: s.mep } : { goc: s.goc, giua: s.giua, mep: s.mep };
      cupCanh(g, S * k, a, R(2.1, 2.9), R(.38, .6), sac, i);
      a += R(1.9, 2.5);
    });
    g.fillStyle = rg(g, 0, 0, 0, S * .09, [s.gan, 'rgba(255,255,255,0)']); g.beginPath(); g.arc(0, 0, S * .09, 0, TAU); g.fill();
  });
}

/* ---------- Hải quỳ: cánh rộng, nhuỵ xanh mực viền phấn vàng ---------- */
function haiQuy(g, x, y, S, mau = 'nga') {
  const s = HOA[mau];
  o(g, x, y, R(0, TAU), () => {
    for (let i = 0; i < 5; i++) o(g, 0, 0, i * TAU / 5 + R(-.15, .15), () => canh(g, S * 1.2, S * R(.96, 1.06), s, { gan: 11, bongMo: S * .14 }));
    for (let i = 0; i < 5; i++) o(g, 0, 0, i * TAU / 5 + .63 + R(-.15, .15), () => canh(g, S * 1.05, S * R(.78, .88), s, { gan: 10 }));
    g.fillStyle = rg(g, 0, 0, S * .1, S * .5, ['rgba(34,58,88,.55)', 'rgba(60,90,120,0)']); g.beginPath(); g.arc(0, 0, S * .5, 0, TAU); g.fill();
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * TAU + R(-.06, .06), d = S * R(.24, .43);
      g.strokeStyle = '#1d2f48'; g.lineWidth = S * .009; g.beginPath(); g.moveTo(Math.cos(a) * S * .15, Math.sin(a) * S * .15); g.quadraticCurveTo(Math.cos(a + .15) * d * .7, Math.sin(a + .15) * d * .7, Math.cos(a) * d, Math.sin(a) * d); g.stroke();
      g.fillStyle = i % 4 ? '#16233a' : '#d3ac5c'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, S * R(.018, .03), 0, TAU); g.fill();
    }
    g.save(); bong(g, 'rgba(0,0,0,.4)', S * .08, 0, S * .03); g.fillStyle = rg(g, -S * .06, -S * .07, 0, S * .22, ['#56749a', '#223653', '#101b2e'], 0, 0); g.beginPath(); g.arc(0, 0, S * .19, 0, TAU); g.fill(); g.restore();
    for (let i = 0; i < 40; i++) { const a = R(0, TAU), d = Math.sqrt(r()) * S * .16; g.fillStyle = chon(['#7f9bbd', '#0e1626', '#c6a562', '#44618a']); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, S * .014, 0, TAU); g.fill(); }
  });
}

/* ---------- Cẩm tú cầu: hàng trăm bông bốn cánh dồn thành khối cầu, sáng từ trên trái ---------- */
function bongNho(g, S, s) {
  for (let i = 0; i < 4; i++) o(g, 0, 0, i * TAU / 4 + R(-.14, .14), () => {
    const h = S * R(.88, 1.08), w = S * R(.9, 1.1);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * .55, -h * .2, -w * .62, -h * .86, -w * .1, -h * .94); g.quadraticCurveTo(0, -h * 1.12, w * .1, -h * .94); g.bezierCurveTo(w * .62, -h * .86, w * .55, -h * .2, 0, 0);
    g.save(); bong(g, 'rgba(10,28,48,.42)', S * .22, 0, S * .1); g.fillStyle = lg(g, 0, 0, 0, -h, [[0, s.goc], [.45, s.giua], [1, s.mep]]); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = Math.max(.5, S * .035); g.stroke();
    g.strokeStyle = s.gan; g.globalAlpha = .35; g.lineWidth = Math.max(.4, S * .028);
    for (const k of [-.18, 0, .18]) { g.beginPath(); g.moveTo(0, -h * .1); g.lineTo(w * k, -h * .74); g.stroke(); }
    g.globalAlpha = 1;
  });
  g.fillStyle = '#eef5ea'; g.beginPath(); g.arc(0, 0, S * .13, 0, TAU); g.fill();
  g.fillStyle = '#6f8f86'; g.beginPath(); g.arc(S * .02, S * .02, S * .065, 0, TAU); g.fill();
}
function camTuCau(g, x, y, S, tong = ['lam', 'lam', 'suong', 'suong', 'ngoc']) {
  g.save(); g.translate(x, y);
  g.save(); bong(g, 'rgba(4,16,28,.45)', S * .22, S * .03, S * .1); g.fillStyle = '#3f6178'; g.beginPath(); g.arc(0, 0, S * .72, 0, TAU); g.fill(); g.restore();
  const ds = [];
  const n = 92;
  for (let i = 0; i < n; i++) { const d = Math.sqrt((i + .5) / n) * S * .9, a = i * 2.39996; ds.push([Math.cos(a) * d + R(-.05, .05) * S, Math.sin(a) * d * .9 + R(-.05, .05) * S, d / S]); }
  ds.sort((a, b) => b[2] - a[2]);
  ds.forEach(([px, py, d]) => {
    const sang = kep((-px * .6 - py * .8) / S + R(-.35, .35) + .25 - d * .2, -1, 1);
    const mau = sang > .42 ? 'suong' : sang < -.25 ? 'lam' : chon(tong);
    o(g, px, py, R(0, TAU), () => bongNho(g, S * R(.14, .2) * (1.08 - d * .2), HOA[mau]));
  });
  g.fillStyle = rg(g, -S * .35, -S * .4, 0, S * 1.1, ['rgba(255,255,255,.17)', 'rgba(255,255,255,0)', 'rgba(8,24,44,.0)']); g.globalCompositeOperation = 'source-atop';
  g.restore();
}

/* ---------- Hoa năm cánh nhỏ ---------- */
function hoaNho(g, x, y, S, mau = 'nga') {
  o(g, x, y, R(0, TAU), () => {
    for (let i = 0; i < 5; i++) o(g, 0, 0, i * TAU / 5 + R(-.1, .1), () => canh(g, S * 1.02, S * R(.9, 1.05), HOA[mau], { gan: 4, bongMo: S * .22 }));
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + R(-.2, .2), d = S * R(.2, .38); g.strokeStyle = '#b48a3c'; g.lineWidth = S * .025; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); g.stroke(); vien(g, Math.cos(a) * d, Math.sin(a) * d, S * .062); }
    g.fillStyle = '#8aa38a'; g.beginPath(); g.arc(0, 0, S * .13, 0, TAU); g.fill();
  });
}
// viên vàng óng
function vien(g, x, y, S) { g.fillStyle = rg(g, x - S * .35, y - S * .4, 0, S * 1.5, ['#fff7d2', '#d9ac52', '#6f4d17'], x, y); g.beginPath(); g.arc(x, y, S, 0, TAU); g.fill(); }

/* ---------- Đường cong bậc hai và cành lá ---------- */
const bz = (a, b, c, t) => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
const huong = (a, b, c, t) => { const p = bz(a, b, c, t), q = bz(a, b, c, t + .02); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
function cuong(g, a, b, c, day, mau) { g.save(); bong(g, 'rgba(6,18,30,.3)', day * 2, 0, day); g.strokeStyle = mau; g.lineWidth = day; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.stroke(); g.restore(); }

function la(g, x, y, goc, dai, tone = 'ngoc', rong = .32) {
  const s = LA[tone], w = dai * rong * R(.88, 1.12), c = R(-.14, .14) * dai;
  o(g, x, y, goc, () => {
    for (const k of [-1, 1]) {
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dai * .18, k * w * 1.06, dai * .66, k * w * .98 + c, dai, c); g.bezierCurveTo(dai * .66, c * .4, dai * .3, c * .15, 0, 0);
      g.save(); bong(g, 'rgba(4,16,26,.34)', dai * .08, 0, dai * .035);
      g.fillStyle = k < 0 ? lg(g, 0, 0, dai, -w, [s[1], s[2]]) : lg(g, 0, 0, dai, w, [s[0], s[1]]); g.fill(); g.restore();
    }
    g.strokeStyle = tone === 'vang' ? '#fff3c4' : 'rgba(226,242,228,.55)'; g.lineWidth = Math.max(.6, dai * .011); g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dai * .3, c * .15, dai * .66, c * .4, dai * .94, c * .9); g.stroke();
    g.globalAlpha = .55; g.lineWidth = Math.max(.4, dai * .0055);
    for (let i = 1; i <= 5; i++) { const t = i / 6.4, px = dai * t, py = c * t * t; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + dai * .1, py + k * w * .28, px + dai * .2, py + k * w * (.62 - t * .34)); g.stroke(); } }
  });
}
function canhLa(g, a, b, c, so, dai, tone, rong) {
  cuong(g, a, b, c, dai * .045, LA[tone][1]);
  for (let i = 1; i <= so; i++) { const t = i / (so + .6), [x, y] = bz(a, b, c, t); la(g, x, y, huong(a, b, c, t) + (i % 2 ? 1 : -1) * R(.6, 1.05), dai * (1.08 - t * .42) * R(.84, 1.12), tone, rong); }
  la(g, ...c, huong(a, b, c, .98), dai * .6, tone, rong);
}
function bachDan(g, a, b, c, soDoi, S) {
  cuong(g, a, b, c, S * .13, '#6f8e8c');
  for (let i = 1; i <= soDoi; i++) {
    const t = i / (soDoi + .25), [x, y] = bz(a, b, c, t), h = huong(a, b, c, t), q = S * (1.12 - t * .55) * R(.86, 1.12);
    for (const k of [-1, 1]) o(g, x, y, h + k * R(1.05, 1.55), () => {
      g.save(); bong(g, 'rgba(4,16,26,.36)', q * .3, 0, q * .14);
      g.beginPath(); g.ellipse(q, 0, q, q * R(.76, .94), 0, 0, TAU);
      g.fillStyle = rg(g, q * .7, -q * .4, 0, q * 1.7, ['#cfe0da', '#88a9a8', '#4e7077']); g.fill(); g.restore();
      g.strokeStyle = 'rgba(232,244,238,.6)'; g.lineWidth = q * .045; g.stroke();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(q * 1.75, 0); g.moveTo(q * .6, 0); g.lineTo(q * 1.15, -q * .5); g.moveTo(q * .8, 0); g.lineTo(q * 1.3, q * .48); g.lineWidth = q * .035; g.stroke();
    });
  }
}
// Cành dương xỉ thếp vàng: nan mảnh, lá kim
function duongXi(g, a, b, c, so, dai, tone = 'vang') {
  cuong(g, a, b, c, dai * .06, LA[tone][1]);
  for (let i = 1; i <= so; i++) { const t = i / (so + .4), [x, y] = bz(a, b, c, t), h = huong(a, b, c, t), d = dai * (1.06 - t * .72); for (const k of [-1, 1]) la(g, x, y, h + k * R(.85, 1.1), d * R(.9, 1.08), tone, .15); }
}
// Chùm quả vàng trên cuống mảnh
function quaVang(g, x, y, goc, dai, so = 9, S = dai * .045) {
  for (let i = 0; i < so; i++) {
    const a = goc + R(-.7, .7), d = dai * R(.4, 1), ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d;
    g.strokeStyle = '#b48d43'; g.lineWidth = dai * .009; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + R(-.1, .1) * d, (y + ey) / 2 + R(-.1, .1) * d, ex, ey); g.stroke();
    g.save(); bong(g, 'rgba(0,10,20,.4)', S, 0, S * .5); vien(g, ex, ey, S * R(.7, 1.15)); g.restore();
  }
}
// Hoa baby
function baby(g, x, y, goc, dai, so = 9) {
  for (let i = 0; i < so; i++) {
    const a = goc + R(-.75, .75), d = dai * R(.45, 1), ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d;
    g.strokeStyle = '#8fae9f'; g.lineWidth = dai * .007; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + R(-.12, .12) * d, (y + ey) / 2 + R(-.12, .12) * d, ex, ey); g.stroke();
    for (let k = 0; k < 5; k++) {
      const bx = ex + R(-.13, .13) * dai, by = ey + R(-.13, .13) * dai, q = dai * R(.017, .032);
      g.lineWidth = dai * .004; g.beginPath(); g.moveTo(ex, ey); g.lineTo(bx, by); g.stroke();
      g.save(); bong(g, 'rgba(6,20,34,.4)', q, 0, q * .5); g.fillStyle = rg(g, bx - q * .3, by - q * .3, 0, q * 1.2, ['#ffffff', '#f6efdc', '#c9c1a6']); g.beginPath(); g.arc(bx, by, q, 0, TAU); g.fill(); g.restore();
    }
  }
}
// Cành phi yến: chùm bông nhỏ xanh nhạt dần về ngọn
function phiYen(g, a, b, c, so, S) {
  cuong(g, a, b, c, S * .16, '#55786b');
  for (let i = 0; i < so; i++) {
    const t = .18 + .82 * i / so, [x, y] = bz(a, b, c, t), h = huong(a, b, c, t) + Math.PI / 2, k = (i % 2 ? 1 : -1) * R(.35, 1.15), q = S * (1.15 - t * .72);
    const px = x + Math.cos(h) * k * q, py = y + Math.sin(h) * k * q;
    if (t > .84) { o(g, px, py, R(0, TAU), () => { g.fillStyle = rg(g, -q * .2, -q * .2, 0, q * .7, ['#b9d0de', '#5d7f9f']); g.beginPath(); g.ellipse(0, 0, q * .42, q * .56, 0, 0, TAU); g.fill(); }); continue; }
    o(g, px, py, R(0, TAU), () => { for (let m = 0; m < 5; m++) o(g, 0, 0, m * TAU / 5, () => canh(g, q * .86, q * .82, HOA[t > .6 ? 'suong' : i % 3 ? 'lam' : 'suong'], { gan: 3, bongMo: q * .2 })); vien(g, 0, 0, q * .13); });
  }
}

/* ===================== Ghép bó hoa ===================== */
// Bó góc: tâm khối hoa gần (330,330) trong khung 800x800, cành vươn sang phải và xuống dưới
function boGoc() {
  gieo(2027);
  const [c, g] = taoCanvas(800, 800); g.translate(44, 44); g.scale(.915, .915);
  bachDan(g, [300, 300], [520, 120], [760, 150], 8, 34);
  bachDan(g, [260, 340], [130, 520], [180, 760], 8, 33);
  duongXi(g, [300, 300], [520, 230], [700, 330], 13, 70);
  duongXi(g, [290, 320], [280, 540], [420, 690], 12, 68);
  canhLa(g, [280, 280], [420, 80], [620, 50], 7, 112, 'ngoc');
  canhLa(g, [260, 300], [100, 400], [40, 600], 7, 112, 'tham');
  canhLa(g, [250, 250], [160, 90], [30, 40], 5, 112, 'ngoc');
  phiYen(g, [330, 300], [560, 380], [690, 540], 26, 36);
  phiYen(g, [270, 330], [330, 520], [250, 690], 22, 32);
  for (const [x, y, a, d, t] of [[330, 330, .2, 250, 'tham'], [330, 320, 1.15, 240, 'ngoc'], [320, 300, -.55, 230, 'reu'], [260, 330, 2.15, 220, 'ngoc'], [270, 260, 3.35, 200, 'tham'], [290, 250, 4.35, 190, 'reu']]) la(g, x, y, a, d, t, .36);
  baby(g, 340, 280, -.35, 330, 10); baby(g, 300, 360, 1.55, 320, 9);
  quaVang(g, 320, 300, .75, 380, 10, 11); quaVang(g, 380, 340, -.15, 350, 6, 9);
  camTuCau(g, 430, 230, 128);
  camTuCau(g, 185, 420, 118, ['suong', 'suong', 'lam', 'ngoc']);
  hong(g, 262, 238, 150, 'nga');
  haiQuy(g, 432, 408, 112, 'nga');
  hong(g, 262, 548, 76, 'suong');
  hong(g, 590, 232, 66, 'kem');
  hoaNho(g, 118, 214, 52, 'nga'); hoaNho(g, 566, 396, 40, 'suong'); hoaNho(g, 392, 566, 46, 'nga'); hoaNho(g, 636, 150, 28, 'nga'); hoaNho(g, 142, 612, 26, 'suong'); hoaNho(g, 470, 118, 30, 'nga');
  return c;
}
// Bó đối: hoa trắng ngà chủ đạo, dùng cho góc dưới phải
function boDoi() {
  gieo(913);
  const [c, g] = taoCanvas(800, 800); g.translate(36, 36); g.scale(.925, .925);
  bachDan(g, [300, 310], [540, 140], [770, 210], 8, 32);
  canhLa(g, [270, 300], [120, 480], [110, 740], 8, 112, 'ngoc');
  duongXi(g, [300, 290], [440, 90], [660, 60], 13, 66);
  duongXi(g, [290, 330], [440, 520], [640, 560], 12, 62);
  canhLa(g, [260, 260], [120, 130], [40, 150], 5, 100, 'tham');
  phiYen(g, [320, 280], [480, 220], [700, 340], 24, 33);
  for (const [x, y, a, d, t] of [[330, 330, .35, 240, 'ngoc'], [320, 310, 1.35, 230, 'tham'], [310, 280, -.45, 210, 'tham'], [260, 330, 2.4, 200, 'reu'], [270, 260, 3.9, 190, 'ngoc'], [280, 270, -1.35, 190, 'reu']]) la(g, x, y, a, d, t, .36);
  baby(g, 330, 300, .45, 340, 11); baby(g, 280, 300, 3.6, 230, 7);
  quaVang(g, 320, 320, 1.7, 360, 9, 11);
  camTuCau(g, 205, 235, 122);
  hong(g, 340, 345, 158, 'nga');
  hong(g, 500, 460, 96, 'kem');
  haiQuy(g, 210, 495, 96, 'suong');
  camTuCau(g, 504, 256, 84, ['suong', 'ngoc', 'suong']);
  hoaNho(g, 132, 364, 50, 'nga'); hoaNho(g, 612, 396, 36, 'nga'); hoaNho(g, 362, 142, 38, 'suong'); hoaNho(g, 330, 590, 38, 'nga'); hoaNho(g, 610, 586, 25, 'suong');
  return c;
}
// Dải hoa ngang để ngăn phần
function daiHoa() {
  gieo(481);
  const [c, g] = taoCanvas(1200, 440);
  for (const s of [-1, 1]) {
    const X = x => 600 + s * x, A = a => (s > 0 ? a : Math.PI - a);
    bachDan(g, [X(80), 220], [X(300), 90], [X(560), 190], 9, 27);
    duongXi(g, [X(90), 240], [X(320), 300], [X(540), 250], 13, 52);
    canhLa(g, [X(70), 210], [X(240), 130], [X(400), 80], 6, 88, 'ngoc');
    canhLa(g, [X(80), 250], [X(240), 340], [X(380), 370], 5, 84, 'tham');
    for (const [dx, y, a, d, t] of [[110, 200, -.3, 170, 'tham'], [120, 250, .28, 180, 'ngoc'], [90, 190, -.85, 120, 'reu'], [90, 260, .85, 120, 'reu']]) la(g, X(dx), y, A(a), d, t, .35);
    baby(g, X(170), 220, A(-.2), 220, 8);
    quaVang(g, X(180), 230, A(.2), 270, 7, 8);
    phiYen(g, [X(130), 220], [X(290), 190], [X(470), 300], 16, 24);
  }
  camTuCau(g, 442, 232, 90); camTuCau(g, 768, 206, 84, ['suong', 'ngoc', 'suong']);
  hong(g, 600, 224, 124, 'nga'); haiQuy(g, 746, 292, 62, 'nga'); hong(g, 478, 308, 54, 'kem'); hong(g, 320, 224, 46, 'suong'); hong(g, 892, 232, 52, 'nga');
  hoaNho(g, 490, 140, 36, 'nga'); hoaNho(g, 716, 126, 28, 'suong'); hoaNho(g, 980, 200, 24, 'nga'); hoaNho(g, 226, 276, 26, 'nga'); hoaNho(g, 616, 352, 28, 'suong');
  return c;
}
// Nhánh đơn
function nhanh() {
  gieo(77);
  const [c, g] = taoCanvas(500, 500);
  duongXi(g, [250, 270], [140, 160], [60, 60], 11, 56);
  bachDan(g, [260, 250], [360, 150], [470, 130], 6, 28);
  canhLa(g, [240, 260], [200, 380], [90, 450], 6, 80, 'ngoc');
  la(g, 250, 250, .5, 160, 'tham', .36); la(g, 250, 250, 2.3, 140, 'ngoc'); la(g, 250, 240, -1.5, 140, 'reu');
  baby(g, 260, 260, .9, 190, 8); quaVang(g, 250, 250, -.3, 200, 7, 7);
  hong(g, 238, 248, 92, 'nga'); camTuCau(g, 338, 308, 60); hoaNho(g, 150, 312, 34, 'suong'); hoaNho(g, 316, 172, 28, 'nga');
  return c;
}
function bongDon(loai) {
  const [c, g] = taoCanvas(360, 360);
  if (loai === 'hong') { gieo(5); for (const [a, t] of [[-.5, 'ngoc'], [2.6, 'tham'], [1.4, 'reu']]) la(g, 180, 180, a, 165, t, .4); hong(g, 180, 180, 112, 'nga'); }
  if (loai === 'cau') { gieo(9); for (const [a, t] of [[.4, 'ngoc'], [3.5, 'tham'], [-1.9, 'reu']]) la(g, 180, 180, a, 170, t, .4); camTuCau(g, 180, 180, 120); }
  return c;
}

/* ===================== Giấy, nền, lớp lót ===================== */
// Giấy cotton: hạt mịn, vân loang, sợi giấy. Lặp liền mép.
function giayO(S = 480, nen = [247, 241, 227], seed = 3) {
  gieo(seed * 131 + 7);
  const [c, g] = taoCanvas(S, S), im = g.createImageData(S, S), d = im.data;
  const n1 = nhieu(seed), n2 = nhieu(seed + 1), n3 = nhieu(seed + 2);
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = n1(x / 2, y / 2, S / 2) * .5 + n2(x / 5, y / 5, S / 5) * .7 + n3(x / 24, y / 24, S / 24) * .5;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const noi = (H[y * S + x] - H[((y + S - 1) % S) * S + (x + S - 1) % S]) * 17;
    const loang = (n3(x / 80, y / 80, S / 80) - .5) * 9;
    const v = noi + loang + (r() - .5) * 5;
    d[i] = nen[0] + v; d[i + 1] = nen[1] + v; d[i + 2] = nen[2] + v * .9; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < S * .9; i++) {
    const x = R(0, S), y = R(0, S), a = R(0, TAU), l = R(4, 16);
    g.strokeStyle = r() > .55 ? 'rgba(255,255,255,.55)' : 'rgba(140,112,70,.16)'; g.lineWidth = R(.4, 1);
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a + .6) * l * .6, y + dy + Math.sin(a + .6) * l * .6, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
  }
  return c;
}
const vangLG = (g, x0, y0, x1, y1) => lg(g, x0, y0, x1, y1, ['#8d6726', '#e9cc82', '#fff1c2', '#b98e41', '#f3dc9c', '#9a742f', '#e7c778', '#8a6527']);

// Hoa văn lớp lót: lam ngọc thẫm, hoa lá vẽ nét vàng, lặp liền mép
function motifHoa(g, S, mau) {
  for (let i = 0; i < 8; i++) o(g, 0, 0, i * TAU / 8, () => {
    g.beginPath(); g.moveTo(0, -S * .1); g.bezierCurveTo(-S * .42, -S * .34, -S * .34, -S * .9, 0, -S); g.bezierCurveTo(S * .34, -S * .9, S * .42, -S * .34, 0, -S * .1);
    g.fillStyle = 'rgba(224,190,118,.26)'; g.fill(); g.strokeStyle = mau; g.lineWidth = S * .06; g.stroke();
    g.beginPath(); g.moveTo(0, -S * .24); g.lineTo(0, -S * .74); g.moveTo(0, -S * .42); g.lineTo(-S * .13, -S * .62); g.moveTo(0, -S * .42); g.lineTo(S * .13, -S * .62); g.lineWidth = S * .025; g.stroke();
  });
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; g.fillStyle = mau; g.beginPath(); g.arc(Math.cos(a) * S * .82, Math.sin(a) * S * .82, S * .052, 0, TAU); g.fill(); }
  g.fillStyle = '#1d4950'; g.beginPath(); g.arc(0, 0, S * .25, 0, TAU); g.fill(); g.strokeStyle = mau; g.lineWidth = S * .05; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.fillStyle = mau; g.beginPath(); g.arc(Math.cos(a) * S * .13, Math.sin(a) * S * .13, S * .035, 0, TAU); g.fill(); }
}
function laNet(g, x, y, a, d, mau) {
  o(g, x, y, a, () => {
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * .45, -d * .42, d, 0); g.quadraticCurveTo(d * .45, d * .42, 0, 0);
    g.fillStyle = 'rgba(122,170,160,.32)'; g.fill(); g.strokeStyle = mau; g.lineWidth = Math.max(1, d * .055); g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(d * .85, 0); g.lineWidth = Math.max(.7, d * .03); g.stroke();
  });
}
function lotO(S = 360) {
  gieo(31);
  const [c, g] = taoCanvas(S, S);
  g.fillStyle = '#183f47'; g.fillRect(0, 0, S, S);
  const n = nhieu(8);
  for (let i = 0; i < 2600; i++) { const x = R(0, S), y = R(0, S); g.fillStyle = n(x / 30, y / 30, 12) > .5 ? 'rgba(90,150,150,.10)' : 'rgba(5,20,28,.16)'; g.fillRect(x, y, R(1, 3), R(1, 3)); }
  const mau = lg(g, 0, 0, S, S, ['#c9a052', '#f4dfa4', '#c59c50', '#efd592', '#c9a052']);
  const ve = () => {
    g.lineCap = 'round';
    const H = S / 2;
    // dây leo uốn nối các bông
    g.strokeStyle = mau; g.lineWidth = 2.6;
    for (const [a, b] of [[1, 1], [-1, 1]]) {
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(a * H * .62, b * H * .06, a * H * .38, b * H * .94, a * H, b * H); g.stroke();
      for (const t of [.22, .38, .62, .78]) {
        const q = (p0, p1, p2, p3) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
        const x = q(0, a * H * .62, a * H * .38, a * H), y = q(0, b * H * .06, b * H * .94, b * H), h = Math.atan2(b * H, a * H);
        laNet(g, x, y, h + (t < .5 ? -1.05 : 1.05) * a * b, 34 - Math.abs(t - .5) * 24, mau);
        laNet(g, x, y, h + (t < .5 ? 1.2 : -1.2) * a * b, 20, mau);
      }
    }
    motifHoa(g, 40, mau);
    for (const [x, y] of [[H, 0], [0, H]]) o(g, x, y, TAU / 16, () => { motifHoa(g, 21, mau); });
    for (const [x, y] of [[H * .5, H * .12], [H * .12, H * .5], [-H * .5, -H * .12], [-H * .12, -H * .5]]) for (let i = 0; i < 3; i++) vien(g, x + i * 7, y - i * 4, 2.6 - i * .5);
  };
  for (const dx of [0, S / 2 * 2]) for (const dy of [0, S]) o(g, dx, dy, 0, ve);
  o(g, S / 2, S / 2, TAU / 16, () => motifHoa(g, 40, mau));
  return c;
}

// Nền: lam khói thẫm, hoa lá chìm cùng tông (lặp liền mép)
function nenO(S = 720) {
  gieo(59);
  const [c, g] = taoCanvas(S, S);
  g.fillStyle = '#233f51'; g.fillRect(0, 0, S, S);
  const lap = (x, y, ve) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -200 && x + dx < S + 200 && y + dy > -200 && y + dy < S + 200) { const k = rs; o(g, x + dx, y + dy, 0, ve); if (dx !== 0 || dy !== 0) rs = k; } };
  const lop = (so, dai, mo, bam) => {
    g.globalAlpha = mo; g.filter = bam ? `blur(${bam}px)` : 'none';
    const [tc, tg] = taoCanvas(S, S);
    for (let i = 0; i < so; i++) {
      const x = R(0, S), y = R(0, S), a = R(0, TAU), d = R(dai * .7, dai * 1.2), loai = r(), seed = Math.floor(R(1, 1e8));
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
        if (x + dx < -220 || x + dx > S + 220 || y + dy < -220 || y + dy > S + 220) continue;
        const giu = rs; gieo(seed);
        if (loai < .5) canhLa(tg, [x + dx, y + dy], [x + dx + Math.cos(a + .5) * d, y + dy + Math.sin(a + .5) * d], [x + dx + Math.cos(a) * d * 1.8, y + dy + Math.sin(a) * d * 1.8], 5, d * .62, 'bac');
        else if (loai < .76) bachDan(tg, [x + dx, y + dy], [x + dx + Math.cos(a - .5) * d, y + dy + Math.sin(a - .5) * d], [x + dx + Math.cos(a) * d * 1.8, y + dy + Math.sin(a) * d * 1.8], 5, d * .2);
        else if (loai < .9) hoaNho(tg, x + dx, y + dy, d * .38, 'suong');
        else hong(tg, x + dx, y + dy, d * .5, 'suong');
        rs = giu;
      }
    }
    g.drawImage(tc, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1;
  };
  lop(34, 90, .17, 3);
  g.fillStyle = 'rgba(27,51,68,.5)'; g.fillRect(0, 0, S, S);
  lop(24, 80, .15, 0);
  for (let i = 0; i < 260; i++) { const x = R(0, S), y = R(0, S); g.fillStyle = `rgba(233,205,135,${R(.1, .55)})`; g.beginPath(); g.arc(x, y, R(.4, 1.6), 0, TAU); g.fill(); }
  const im = g.getImageData(0, 0, S, S), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = (r() - .5) * 9; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
  g.putImageData(im, 0, 0);
  return c;
}

/* ===================== Phong bì 1000 x 900 ===================== */
const BW = 1000, BH = 900;
const toGiay = (g, mau, seed, sk = 1) => { const t = giayO(480, mau, seed); const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([sk, 0, 0, sk, 0, 0])); return p; };
function giayDa(g, duong, nen, { bongMo = 26, dy = 6, mauBong = 'rgba(36,40,36,.34)' } = {}) {
  g.save(); bong(g, mauBong, bongMo, 0, dy); duong(); g.fillStyle = nen; g.fill(); g.restore();
}
function phu(g, duong, kieu) { g.save(); duong(); g.clip(); g.fillStyle = kieu; g.fillRect(-100, -100, 1400, 1200); g.restore(); }

// Túi trước: hai nắp bên và nắp dưới, trong suốt ở chỗ miệng chữ V
function biTui() {
  const [c, g] = taoCanvas(BW, BH);
  const giay = toGiay(g, [243, 236, 220], 3, 1.15);
  const trai = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(486, 450); g.quadraticCurveTo(512, 478, 486, 506); g.lineTo(0, 900); g.closePath(); };
  const phai = () => { g.beginPath(); g.moveTo(1000, 0); g.lineTo(514, 450); g.quadraticCurveTo(488, 478, 514, 506); g.lineTo(1000, 900); g.closePath(); };
  const duoi = () => { g.beginPath(); g.moveTo(0, 900); g.lineTo(450, 478); g.quadraticCurveTo(500, 436, 550, 478); g.lineTo(1000, 900); g.closePath(); };
  for (const [d, x0, x1, a, b] of [[trai, 0, 500, 'rgba(120,98,62,.04)', 'rgba(120,98,62,.17)'], [phai, 1000, 500, 'rgba(255,255,255,.14)', 'rgba(120,98,62,.13)']]) {
    giayDa(g, d, giay, { bongMo: 14, dy: 2 }); phu(g, d, lg(g, x0, 0, x1, 480, [a, b]));
  }
  giayDa(g, duoi, giay, { bongMo: 30, dy: -5 });
  phu(g, duoi, lg(g, 0, 440, 0, 900, ['rgba(255,255,255,.34)', 'rgba(255,255,255,0)', 'rgba(130,104,64,.15)']));
  phu(g, duoi, rg(g, 500, 640, 30, 420, ['rgba(255,252,240,.4)', 'rgba(255,252,240,0)']));
  // mép cắt sáng
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; duoi(); g.stroke();
  // đường thếp vàng viền miệng túi và nắp dưới
  g.lineJoin = 'round'; g.strokeStyle = vangLG(g, 0, 0, 1000, 900);
  g.lineWidth = 7; g.beginPath(); g.moveTo(1, 897); g.lineTo(450, 478); g.quadraticCurveTo(500, 436, 550, 478); g.lineTo(999, 897); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(40, 884); g.lineTo(455, 497); g.quadraticCurveTo(500, 462, 545, 497); g.lineTo(960, 884); g.closePath(); g.stroke();
  // khung chỉ quanh phong bì
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineWidth = 9; g.strokeRect(4.5, 4.5, 991, 891); g.restore();
  return c;
}
const duongNap = g => () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(1000, 0); g.lineTo(1000, 22); g.bezierCurveTo(850, 150, 640, 400, 556, 496); g.quadraticCurveTo(500, 556, 444, 496); g.bezierCurveTo(360, 400, 150, 150, 0, 22); g.closePath(); };
const vienNap = (g, v) => { g.beginPath(); g.moveTo(v * 1.3, v * .75 + 18); g.bezierCurveTo(150 + v * .5, 150 + v * .2, 360 + v * .5, 400 - v * .5, 444 + v * .72, 496 - v * .75); g.quadraticCurveTo(500, 556 - v * 1.5, 556 - v * .72, 496 - v * .75); g.bezierCurveTo(640 - v * .5, 400 - v * .5, 850 - v * .5, 150 + v * .2, 1000 - v * 1.3, v * .75 + 18); };
// Mặt ngoài nắp: giấy ngà, viền thếp vàng, hoa văn dập chìm
function napNgoai() {
  const [c, g] = taoCanvas(BW, 580);
  const d = duongNap(g);
  d(); g.fillStyle = toGiay(g, [248, 242, 228], 5, 1.15); g.fill();
  phu(g, d, lg(g, 0, 0, 0, 540, ['rgba(125,100,62,.16)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.34)']));
  phu(g, d, lg(g, 0, 0, 1000, 300, ['rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(125,100,62,.13)']));
  // nếp gấp đỉnh
  g.fillStyle = lg(g, 0, 0, 0, 22, ['rgba(120,96,60,.28)', 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)']); g.fillRect(0, 0, 1000, 22);
  // hoa văn dập nổi: cành lá đối xứng
  g.save(); d(); g.clip();
  const dap = (dx, dy, mau) => {
    g.save(); g.translate(dx, dy); g.strokeStyle = mau; g.fillStyle = mau; g.lineWidth = 2.4; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      g.save(); g.translate(500, 205); g.scale(s, 1);
      g.beginPath(); g.moveTo(26, 4); g.bezierCurveTo(110, 40, 190, -70, 300, -112); g.stroke();
      g.beginPath(); g.moveTo(40, 14); g.bezierCurveTo(70, 90, 110, 100, 128, 160); g.stroke();
      for (const [x, y, a, l] of [[78, 12, -.95, 44], [104, 4, .75, 40], [150, -26, -1.35, 44], [176, -46, .3, 46], [226, -78, -1.45, 38], [252, -92, .05, 38], [300, -112, -.45, 34], [62, 62, 2.4, 32], [86, 86, .1, 32], [128, 160, 1.2, 28]]) {
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -l * .38, l, 0); g.quadraticCurveTo(l * .45, l * .38, 0, 0); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore();
      }
      g.restore();
    }
    g.save(); g.translate(500, 200); for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(-24, -26, -18, -52, 0, -56); g.bezierCurveTo(18, -52, 24, -26, 0, -8); g.stroke(); } g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.stroke(); g.restore();
    g.restore();
  };
  dap(-1.8, -1.8, 'rgba(255,255,255,.95)'); dap(1.8, 2.2, 'rgba(140,112,68,.34)'); dap(0, 0, 'rgba(201,168,102,.5)');
  g.restore();
  g.lineJoin = 'round'; g.strokeStyle = vangLG(g, 0, 0, 1000, 560);
  g.lineWidth = 16; vienNap(g, 8); g.stroke();
  g.lineWidth = 3; vienNap(g, 34); g.stroke();
  for (let i = 1; i < 120; i++) { // hạt vàng dọc mép trong
    const t = i / 120; const path = [[[62, 71], [190, 185], [372, 388], [455, 476]], [[455, 476], [480, 502], [520, 502], [545, 476]], [[545, 476], [628, 388], [810, 185], [938, 71]]];
    const k = t < .45 ? 0 : t > .55 ? 2 : 1, u = k === 0 ? t / .45 : k === 1 ? (t - .45) / .1 : (t - .55) / .45, p = path[k];
    if (k === 1 && i % 3) continue;
    const q = j => (1 - u) ** 3 * p[0][j] + 3 * (1 - u) ** 2 * u * p[1][j] + 3 * (1 - u) * u * u * p[2][j] + u ** 3 * p[3][j];
    vien(g, q(0), q(1) - 9, 3.1);
  }
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.9)'; vienNap(g, 1); g.stroke(); g.restore();
  return c;
}
// Mặt trong nắp (nhìn thấy khi lật): giấy viền ngà, lớp lót hoa văn. Vẽ đã lật dọc sẵn.
function napTrong(lot) {
  const [c, g] = taoCanvas(BW, 580);
  const [t, h] = taoCanvas(BW, 580);
  const d = duongNap(h);
  d(); h.fillStyle = toGiay(h, [244, 237, 222], 7, 1.15); h.fill();
  h.save(); h.beginPath(); h.moveTo(40, 0); h.lineTo(960, 0); h.bezierCurveTo(840, 130, 636, 376, 540, 480); h.quadraticCurveTo(500, 522, 460, 480); h.bezierCurveTo(364, 376, 160, 130, 40, 0); h.closePath();
  const p = h.createPattern(lot, 'repeat'); p.setTransform(new DOMMatrix([.82, 0, 0, .82, 352, 20])); h.fillStyle = p; h.fill();
  h.strokeStyle = vangLG(h, 0, 0, 1000, 500); h.lineWidth = 9; h.stroke(); h.clip();
  h.fillStyle = lg(h, 0, 0, 0, 130, ['rgba(3,14,20,.62)', 'rgba(3,14,20,0)']); h.fillRect(0, 0, 1000, 130);
  h.restore();
  g.translate(0, 580); g.scale(1, -1); g.drawImage(t, 0, 0);
  return c;
}
// Lòng phong bì: lớp lót
function biLong(lot) {
  const [c, g] = taoCanvas(BW, BH);
  const p = g.createPattern(lot, 'repeat'); p.setTransform(new DOMMatrix([.82, 0, 0, .82, 352, 20])); g.fillStyle = p; g.fillRect(0, 0, BW, BH);
  g.fillStyle = lg(g, 0, 0, 0, 520, ['rgba(3,14,20,.08)', 'rgba(3,14,20,.7)']); g.fillRect(0, 0, BW, BH);
  g.strokeStyle = toGiay(g, [238, 230, 213], 7); g.lineWidth = 20; g.strokeRect(10, 10, 980, 880);
  return c;
}

/* ===================== Dấu sáp: trường độ cao rồi chiếu sáng từng điểm ===================== */
function dauSap() {
  gieo(404);
  const S = 560, C = S / 2, RR = 236;
  // lớp nổi trong lòng dấu: vòng nguyệt quế và hạt
  const [mc, m] = taoCanvas(S, S);
  m.fillStyle = '#000'; m.fillRect(0, 0, S, S);
  m.translate(C, C); m.fillStyle = '#fff'; m.strokeStyle = '#fff'; m.lineCap = 'round';
  for (const s of [-1, 1]) {
    m.save(); m.scale(s, 1);
    m.lineWidth = 3.5; m.beginPath(); m.arc(0, 0, 130, 100 * RAD, 252 * RAD); m.stroke();
    for (let a = 108; a <= 250; a += 13) {
      const x = Math.cos(a * RAD) * 130, y = Math.sin(a * RAD) * 130, k = 1 - Math.max(0, a - 200) / 130;
      for (const q of [-1, 1]) { m.save(); m.translate(x, y); m.rotate((a + 90) * RAD + q * .55); m.beginPath(); m.moveTo(0, 0); m.quadraticCurveTo(14 * k, -10 * k, 29 * k, 0); m.quadraticCurveTo(14 * k, 10 * k, 0, 0); m.fill(); m.restore(); }
    }
    m.restore();
  }
  for (const [x, y, q] of [[0, 130, 8], [-13, 132, 5], [13, 132, 5], [0, -128, 6]]) { m.beginPath(); m.arc(x, y, q, 0, TAU); m.fill(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; m.beginPath(); m.arc(Math.cos(a) * 163, Math.sin(a) * 163, 4.6, 0, TAU); m.fill(); }
  const [bc, b] = taoCanvas(S, S); b.filter = 'blur(2.2px)'; b.drawImage(mc, 0, 0);
  const noi = b.getImageData(0, 0, S, S).data;

  const n1 = nhieu(17), n2 = nhieu(23);
  const mep = a => { const x = Math.cos(a), y = Math.sin(a); return RR * (1 + (n1(x * 2.1 + 9, y * 2.1 + 9) - .5) * .13 + (n2(x * 5 + 3, y * 5 + 3) - .5) * .06 + .045 * Math.exp(-((a - 2.2) ** 2) * 14) + .035 * Math.exp(-((a + .7) ** 2) * 22)); };
  const muot = (a, b2, x) => { const t = kep((x - a) / (b2 - a)); return t * t * (3 - 2 * t); };
  const H = new Float32Array(S * S), A = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), e = mep(a), i = y * S + x;
    A[i] = kep((e - d) / 1.5);
    if (d > e) continue;
    const t = kep((e - d) / 34);
    let h = Math.sqrt(1 - (1 - t) ** 2) * 30;
    // gờ sáp trào quanh lòng dấu
    h += 13 * Math.exp(-(((d - 197 - (n2(Math.cos(a) * 3 + 20, Math.sin(a) * 3 + 20) - .5) * 20) / 15) ** 2));
    h -= 17 * muot(184, 175, d);
    h += 5.5 * Math.exp(-(((d - 176) / 3.2) ** 2)) * .3;
    h += 4 * Math.exp(-(((d - 150) / 2.6) ** 2));
    h += noi[i * 4] / 255 * 8.5;
    h += (n1(x / 38, y / 38) - .5) * (d > 180 ? 7 : 2) + (n2(x / 13, y / 13) - .5) * (d > 180 ? .8 : .35);
    H[i] = h;
  }
  const [c, g] = taoCanvas(S, S), im = g.createImageData(S, S), p = im.data;
  const L = [-.52, -.62, .59], dai = Math.hypot(L[0], L[1], L[2] + 1), Hv = [L[0] / dai, L[1] / dai, (L[2] + 1) / dai];
  const ramp = [[0, [62, 38, 10]], [.3, [128, 88, 30]], [.56, [184, 142, 62]], [.78, [219, 184, 102]], [1, [247, 224, 156]]];
  const mau = v => { v = kep(v); let k = 1; while (k < ramp.length - 1 && ramp[k][0] < v) k++; const [a0, c0] = ramp[k - 1], [a1, c1] = ramp[k], t = (v - a0) / (a1 - a0); return c0.map((q, j) => q + (c1[j] - q) * t); };
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x; if (!A[i]) continue;
    let nx = -(H[i + 1] - H[i - 1]) * .62, ny = -(H[i + S] - H[i - S]) * .62, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const kh = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
    const sp = Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]);
    // phản chiếu môi trường giả cho cảm giác ánh kim
    const rx = 2 * nz * nx, ry = 2 * nz * ny;
    const mt = Math.sin(ry * 5.2 - rx * 2.4 + 1.1) * .09 - ry * .12;
    const che = kep((H[i] - (H[i - 7 - 8 * S] ?? H[i])) / 40 + 1, .72, 1.05);
    const toanCuc = ((C - x) * .5 + (C - y) * .62) / S * .22;
    const v = (.08 + kh * .74 + mt + toanCuc + (n2(x / 55, y / 55) - .5) * .14) * che;
    const col = mau(v);
    const bl = sp ** 36 * 170 + sp ** 8 * 22;
    const xanh = Math.max(0, nx * .8 + ny * .5) * 18;
    p[i * 4] = col[0] + bl - xanh * .3; p[i * 4 + 1] = col[1] + bl * .95 + xanh * .35; p[i * 4 + 2] = col[2] + bl * .66 + xanh; p[i * 4 + 3] = A[i] * 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}

/* ===================== Dây lụa: dải xoắn, mỗi lát đổ sáng theo góc xoắn ===================== */
const LUA = [[14, 46, 54], [38, 92, 96], [74, 133, 132], [128, 179, 172], [208, 232, 222]];
function mauLua(v) { v = kep(v) * (LUA.length - 1); const k = Math.min(LUA.length - 2, Math.floor(v)), t = v - k; return `rgb(${LUA[k].map((q, j) => Math.round(q + (LUA[k + 1][j] - q) * t)).join(',')})`; }
function dai(g, pts, rong, xoan, { duoi = true, sang = 0 } = {}) {
  const N = 240, P = t => [0, 1].map(k => (1 - t) ** 3 * pts[0][k] + 3 * (1 - t) ** 2 * t * pts[1][k] + 3 * (1 - t) * t * t * pts[2][k] + t ** 3 * pts[3][k]);
  const hang = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = P(t), q = P(Math.min(1, t + .004)), p0 = P(Math.max(0, t - .004));
    const a = Math.atan2(q[1] - p0[1], q[0] - p0[0]) + Math.PI / 2;
    const x = xoan(t), w = rong(t) * (.28 + .72 * Math.abs(Math.cos(x))) / 2;
    hang.push({ p, nx: Math.cos(a), ny: Math.sin(a), w, x, t });
  }
  const diem = (h, k, i) => { let [x, y] = h.p; x += h.nx * h.w * k; y += h.ny * h.w * k; if (duoi && i === N && k === 0) { const t = hang[N - 22]; x = t.p[0]; y = t.p[1]; } return [x, y]; };
  const vien2 = () => { g.beginPath(); for (let i = 0; i <= N; i++) g[i ? 'lineTo' : 'moveTo'](...diem(hang[i], -1, i)); if (duoi) g.lineTo(...diem(hang[N], 0, N)); for (let i = N; i >= 0; i--) g.lineTo(...diem(hang[i], 1, i)); g.closePath(); };
  g.save(); bong(g, 'rgba(8,24,30,.42)', 18, 4, 11); vien2(); g.fillStyle = mauLua(.45); g.fill(); g.restore();
  g.save(); vien2(); g.clip();
  for (let i = 0; i < N; i++) {
    const a = hang[i], b = hang[i + 1];
    const v = .46 + Math.sin(a.x * 2 + .5) * .24 + Math.sin(a.t * 13 + a.x) * .1 + sang;
    const x0 = a.p[0] - a.nx * a.w, y0 = a.p[1] - a.ny * a.w, x1 = a.p[0] + a.nx * a.w, y1 = a.p[1] + a.ny * a.w;
    const m = lg(g, x0, y0, x1, y1, [[0, mauLua(v - .24)], [.08, mauLua(v + .22)], [.2, mauLua(v - .06)], [.46, mauLua(v + .3)], [.6, mauLua(v + .06)], [.82, mauLua(v - .2)], [.93, mauLua(v + .2)], [1, mauLua(v - .26)]]);
    g.fillStyle = m; g.strokeStyle = m; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(b.p[0] + b.nx * b.w, b.p[1] + b.ny * b.w); g.lineTo(b.p[0] - b.nx * b.w, b.p[1] - b.ny * b.w); g.closePath(); g.fill(); g.stroke();
  }
  g.restore();
  for (const k of [-.84, .84]) { g.beginPath(); for (let i = 0; i <= N - (duoi ? 10 : 0); i++) g[i ? 'lineTo' : 'moveTo'](...diem(hang[i], k, i)); g.strokeStyle = 'rgba(240,214,150,.72)'; g.lineWidth = 2; g.stroke(); }
}
// Khung 1200 x 560: băng ngang ôm phong bì (phong bì chiếm x 100..1100), hai đuôi rủ từ giữa (600,150)
function dayLua() {
  const [c, g] = taoCanvas(1200, 560);
  // đuôi rủ
  dai(g, [[578, 160], [470, 250], [300, 250], [150, 480]], t => 50 + t * 36, t => t * 2.5 - .2);
  dai(g, [[622, 160], [740, 270], [920, 230], [1056, 500]], t => 50 + t * 36, t => -t * 2.6 + .35);
  // hai vòng nơ dẹt ló khỏi dấu sáp
  dai(g, [[600, 144], [440, 40], [300, 70], [340, 150]], t => 40 + Math.sin(t * Math.PI) * 34, t => t * 1.5, { duoi: false });
  dai(g, [[340, 150], [370, 214], [480, 200], [600, 160]], t => 44 + Math.sin(t * Math.PI) * 20, t => 1.5 + t * 1.3, { duoi: false, sang: -.08 });
  dai(g, [[600, 144], [760, 40], [900, 70], [860, 150]], t => 40 + Math.sin(t * Math.PI) * 34, t => -t * 1.5 + .2, { duoi: false });
  dai(g, [[860, 150], [830, 214], [720, 200], [600, 160]], t => 44 + Math.sin(t * Math.PI) * 20, t => -1.3 - t * 1.3, { duoi: false, sang: -.08 });
  return c;
}
function bangLua() {
  const [c, g] = taoCanvas(1040, 130);
  dai(g, [[-40, 62], [300, 54], [700, 74], [1080, 62]], () => 76, t => Math.sin(t * 9) * .34, { duoi: false, sang: .02 });
  g.save(); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lg(g, 0, 0, 1040, 0, [[0, 'rgba(4,20,26,.55)'], [.035, 'rgba(255,255,255,.18)'], [.09, 'rgba(0,0,0,0)'], [.38, 'rgba(0,0,0,0)'], [.5, 'rgba(4,20,26,.42)'], [.62, 'rgba(0,0,0,0)'], [.91, 'rgba(0,0,0,0)'], [.965, 'rgba(255,255,255,.18)'], [1, 'rgba(4,20,26,.55)']]); g.fillRect(0, 0, 1040, 130); g.restore();
  return c;
}

window.VE = {
  'hoa-goc': () => [boGoc(), 'image/webp', .88],
  'hoa-doi': () => [boDoi(), 'image/webp', .88],
  'hoa-ngang': () => [daiHoa(), 'image/webp', .88],
  nhanh: () => [nhanh(), 'image/webp', .88],
  'bong-hong': () => [bongDon('hong'), 'image/webp', .88],
  'bong-cau': () => [bongDon('cau'), 'image/webp', .88],
  nen: () => [nenO(), 'image/webp', .8],
  giay: () => [giayO(480, [249, 244, 232], 11), 'image/webp', .86],
  lot: () => [lotO(), 'image/webp', .86],
  'bi-tui': () => [biTui(), 'image/webp', .9],
  'bi-nap': () => [napNgoai(), 'image/webp', .9],
  'bi-nap-trong': () => [napTrong(lotO()), 'image/webp', .88],
  'bi-long': () => [biLong(lotO()), 'image/webp', .84],
  sap: () => [dauSap(), 'image/webp', .92],
  'day-lua': () => [dayLua(), 'image/webp', .9],
  'bang-lua': () => [bangLua(), 'image/webp', .9],
};
})();

// Ảnh minh hoạ cô dâu (images/anh5.jpg): váy cưới treo móc vàng, cùng phông và cành bạch đàn với ảnh áo vest chú rể.
//   node packages/themes/bien-som/tools/ve-vay.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

function ve() {
  const W = 900, H = 1200, TAU = Math.PI * 2;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let seed = 23;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const tron = (x, y, r, m) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = m; g.fill(); };
  const bong = (blur, y, m = 'rgba(70,75,95,.28)', x = 8) => { g.shadowColor = m; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = () => { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; };
  const doc = (x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, k]) => m.addColorStop(p, k)); return m; };

  // phông vải xanh xám nhạt, nếp dọc mềm
  g.fillStyle = doc(0, 0, 0, H, [[0, '#dfe6ee'], [.55, '#cdd6e1'], [1, '#b4bfcd']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = i * 110 - 40 + rnd(-20, 20); g.fillStyle = doc(x, 0, x + 110, 0, [[0, 'rgba(255,255,255,0)'], [.45, 'rgba(255,255,255,.34)'], [.75, 'rgba(120,135,160,.1)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(x, 0, 110, H); }

  function canh(x, y, goc, dai, mau) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(10, 8);
    g.strokeStyle = '#6f8a7e'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .5, -24, dai, -8); g.stroke();
    for (let i = 1; i <= 6; i++) for (const s of [-1, 1]) {
      const t = i / 6.4, px = dai * t, py = -24 * Math.sin(t * Math.PI) * .9 - 8 * t * t;
      g.save(); g.translate(px, py); g.rotate(s * rnd(.65, 1));
      g.beginPath(); g.ellipse(21, 0, 21, 11.5, 0, 0, TAU); g.fillStyle = doc(0, -12, 40, 12, [[0, mau[0]], [1, mau[1]]]); g.fill(); tat();
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(3, 0); g.lineTo(38, 0); g.stroke(); bong(10, 8); g.restore();
    }
    g.restore();
  }
  const XANH = ['#b9d0c6', '#7f9f93'], VANG = ['#e9cf8f', '#bd9848'];
  canh(70, 520, -1.12, 320, XANH); canh(130, 470, -.62, 150, XANH);
  canh(850, 530, -2.05, 350, XANH); canh(862, 500, -1.75, 270, VANG);

  function hoa(x, y, r, loi = '#d9a74a') {
    g.save(); g.translate(x, y); bong(r * .5, r * .28, 'rgba(60,70,95,.34)', r * .14); tron(0, 0, r * .8, '#fbfaf6'); tat();
    let a = rnd(TAU);
    for (let v = 0; v < 4; v++) { const R = r * (1 - v * .2), so = 7 - v; for (let k = 0; k < so; k++) { a += TAU / so + rnd(-.18, .18); g.save(); g.rotate(a); bong(r * .18, r * .07, 'rgba(90,100,130,.3)', 0); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .2, -R * .72, R * .95, -R * .6, R, 0); g.bezierCurveTo(R * .95, R * .6, R * .2, R * .72, 0, 0); g.fillStyle = doc(0, 0, R, 0, [[0, '#dde2ea'], [.6, '#f8f8f6'], [1, '#ffffff']]); g.fill(); tat(); g.restore(); } }
    tron(0, 0, r * .13, loi); g.restore();
  }
  const li = (x, y, r) => { for (let k = 0; k < 5; k++) tron(x + Math.cos(k * TAU / 5) * r, y + Math.sin(k * TAU / 5) * r, r * .75, '#fdfdfb'); tron(x, y, r * .55, '#d2a24a'); };

  // móc vàng và thanh gỗ
  g.save(); bong(14, 12);
  g.lineCap = 'round'; g.strokeStyle = doc(400, 150, 500, 330, [[0, '#f3d98e'], [.5, '#b48a34'], [1, '#e8c86e']]); g.lineWidth = 15;
  g.beginPath(); g.moveTo(416, 176); g.bezierCurveTo(414, 130, 486, 130, 482, 182); g.bezierCurveTo(480, 214, 452, 222, 450, 258); g.lineTo(450, 300); g.stroke();
  tron(416, 178, 11, '#c9a048');
  g.strokeStyle = doc(0, 300, 0, 350, [[0, '#e3b37d'], [1, '#a9743f']]); g.lineWidth = 20; g.beginPath(); g.moveTo(262, 366); g.quadraticCurveTo(450, 262, 638, 366); g.stroke();
  g.restore();
  // dây treo mảnh
  g.save(); bong(8, 6); g.strokeStyle = '#f6f5f2'; g.lineWidth = 7;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 152, 342); g.quadraticCurveTo(450 + s * 128, 400, 450 + s * 112, 462); g.stroke(); }
  g.restore();

  // chân váy xoè
  const vay = () => { g.beginPath(); g.moveTo(366, 700); g.bezierCurveTo(330, 830, 190, 960, 84, 1230); g.lineTo(816, 1230); g.bezierCurveTo(710, 960, 570, 830, 534, 700); g.closePath(); };
  g.save(); bong(40, 22, 'rgba(55,70,100,.36)', 14); vay(); g.fillStyle = doc(80, 0, 820, 0, [[0, '#e9ecf1'], [.3, '#ffffff'], [.62, '#f4f5f6'], [1, '#d9dee7']]); g.fill(); g.restore();
  g.save(); vay(); g.clip();
  for (let i = 0; i <= 15; i++) {
    const t = i / 15, x0 = 372 + t * 156, x1 = 60 + t * 780 + rnd(-24, 24), w = rnd(26, 52);
    g.beginPath(); g.moveTo(x0, 706); g.bezierCurveTo(x0 + (x1 - x0) * .15, 860, x1 - w, 1000, x1 - w, 1230); g.lineTo(x1 + w * .4, 1230); g.bezierCurveTo(x1, 1000, x0 + (x1 - x0) * .2, 860, x0 + 4, 706);
    g.fillStyle = doc(x1 - w, 0, x1 + w * .4, 0, [[0, 'rgba(255,255,255,.95)'], [.55, 'rgba(206,214,227,.5)'], [1, 'rgba(160,172,194,.62)']]); g.fill();
  }
  for (let i = 0; i < 520; i++) { const y = 720 + rnd() ** .6 * 500; tron(rnd(90, 810), y, rnd(.8, 2.4), `rgba(214,184,120,${rnd(.18, .62)})`); }
  // viền ren chân váy
  for (const [y, a] of [[1112, .9], [1150, .7]]) { g.strokeStyle = `rgba(176,188,210,${a})`; g.lineWidth = 2; g.beginPath(); for (let x = 60; x <= 840; x += 5) g.lineTo(x, y + Math.abs(Math.sin(x / 22)) * 17); g.stroke(); for (let x = 82; x < 840; x += 69) li(x, y + 28, 5); }
  g.restore();

  // thân áo cổ tim
  const ao = () => { g.beginPath(); g.moveTo(326, 462); g.bezierCurveTo(352, 424, 420, 428, 450, 486); g.bezierCurveTo(480, 428, 548, 424, 574, 462); g.bezierCurveTo(560, 560, 528, 630, 536, 706); g.quadraticCurveTo(450, 728, 364, 706); g.bezierCurveTo(372, 630, 340, 560, 326, 462); g.closePath(); };
  g.save(); bong(24, 12, 'rgba(55,70,100,.34)'); ao(); g.fillStyle = doc(326, 0, 574, 0, [[0, '#d7dde7'], [.28, '#ffffff'], [.68, '#fbfbfa'], [1, '#cfd6e2']]); g.fill(); g.restore();
  g.save(); ao(); g.clip();
  // ren hoa nhỏ trên thân áo
  for (let y = 436; y < 700; y += 21) for (let x = 330 + (y / 21 % 2) * 12; x < 575; x += 25) { const x2 = x + rnd(-4, 4), y2 = y + rnd(-4, 4), a = y < 560 ? .9 : Math.max(0, .9 - (y - 560) / 110); g.strokeStyle = `rgba(158,172,198,${a * .75})`; g.lineWidth = 1.2; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x2 + Math.cos(k * TAU / 5) * 5, y2 + Math.sin(k * TAU / 5) * 5, 3.6, 0, TAU); g.stroke(); } tron(x2, y2, 1.8, `rgba(212,178,110,${a})`); }
  g.strokeStyle = 'rgba(150,164,190,.5)'; g.lineWidth = 2;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 72, 448); g.quadraticCurveTo(450 + s * 36, 560, 450 + s * 42, 704); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(326, 462); g.bezierCurveTo(352, 424, 420, 428, 450, 486); g.bezierCurveTo(480, 428, 548, 424, 574, 462); g.stroke();
  for (let t = 0; t <= 1; t += .045) for (const s of [-1, 1]) { const u = 1 - t, x = u * u * u * 124 + 3 * u * u * t * 98 + 3 * u * t * t * 30, y = u * u * u * 462 + 3 * u * u * t * 424 + 3 * u * t * t * 428 + t * t * t * 486; tron(450 + s * x, y + 7, 3, '#ffffff'); }

  // thắt lưng lụa xanh và nơ
  g.save(); bong(12, 8);
  g.beginPath(); g.moveTo(364, 690); g.quadraticCurveTo(450, 712, 536, 690); g.lineTo(538, 722); g.quadraticCurveTo(450, 746, 362, 722); g.closePath(); g.fillStyle = doc(0, 690, 0, 742, [[0, '#8fb0d8'], [1, '#4d6f9f']]); g.fill();
  for (const [dx, y1, w] of [[-62, 990, 30], [-18, 1050, 24]]) { g.beginPath(); g.moveTo(392, 722); g.bezierCurveTo(380 + dx * .3, 820, 392 + dx, 900, 372 + dx, y1); g.lineTo(372 + dx + w, y1 - 18); g.bezierCurveTo(400 + dx + w, 900, 400 + dx * .3 + w, 820, 412, 722); g.fillStyle = doc(300, 0, 440, 0, [[0, '#9dbbe0'], [1, '#5c7fb0']]); g.fill(); }
  g.restore();

  // cụm hoa cài eo, cùng kiểu hoa cài áo chú rể
  canh(392, 704, -2.4, 118, XANH); canh(400, 718, 2.55, 96, XANH); canh(410, 700, -.75, 90, XANH);
  hoa(396, 712, 52); hoa(344, 738, 29); hoa(446, 738, 25);
  for (const [x, y] of [[354, 664], [376, 652], [446, 686], [462, 702], [330, 696], [418, 762], [436, 654], [318, 774]]) li(x, y, 6.5);

  // hạt nhiễu giấy cho cùng chất với ảnh chú rể
  for (let i = 0; i < 14000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.13)' : 'rgba(80,90,115,.07)'; g.fillRect(rnd(W), rnd(H), 1.6, 1.6); }
  return c.toDataURL('image/jpeg', .9);
}

const b = await chromium.launch();
const p = await b.newPage();
await p.setContent('<body>');
const url = await p.evaluate(ve);
writeFileSync(fileURLToPath(new URL('../images/anh5.jpg', import.meta.url)), Buffer.from(url.split(',')[1], 'base64'));
await b.close();
console.log('images/anh5.jpg');

// Vẽ toàn bộ hình của mẫu Ấm Trà (Claude vẽ lại): sứ men có bóng và hoa sen vẽ tay, khay gỗ chạm,
// cửa nguyệt nhìn ra đầm sen, và bốn tĩnh vật cho album. Chạy: node tools/hinh.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(GOC, 'art'), { recursive: true });

const BANG = {
  'tra-sen': {
    lua: ['#fbf6ea', '#f1e6cc'], men: ['#7fc0a8', '#3f8a72', '#17493a', '#d8f2e6'], go: ['#8a5230', '#59301a', '#2e180c'],
    do: ['#cf4236', '#8f1f18'], sen: ['#fff3f5', '#f6a9ba', '#d65f7c'], la: ['#a9c79c', '#5f8f66', '#2f5c41'],
    troi: ['#eef7f1', '#cfe6da', '#9fc9bd'], ve: '#e98aa0',
  },
  'bach-tra': {
    lua: ['#f8fafd', '#e6edf7'], men: ['#ffffff', '#e3ebf6', '#93abcc', '#ffffff'], go: ['#75584a', '#4c352a', '#281a13'],
    do: ['#33608f', '#19375a'], sen: ['#ffffff', '#f6ecc9', '#d8b866'], la: ['#b2cbc2', '#6a948a', '#365b55'],
    troi: ['#f2f6fc', '#d6e4f4', '#a9c3e2'], ve: '#3f6a9d',
  },
  'hong-tra': {
    lua: ['#fcf4ea', '#f2e0c8'], men: ['#e89a76', '#bd5a38', '#732512', '#ffdcc8'], go: ['#7a4526', '#4d2713', '#2a1308'],
    do: ['#bb3826', '#7a1c12'], sen: ['#fff6ec', '#f8bd92', '#d97248'], la: ['#bdc392', '#7d8d50', '#475530'],
    troi: ['#fdf1e2', '#f7d8b8', '#e6ac84'], ve: '#fff0d8',
  },
};

// chạy trong trình duyệt
function VE(p) {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const VANG = ['#fff4c8', '#e8c26a', '#a8792a'];
  const doc = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach((c, i) => m.addColorStop(i / (ds.length - 1), c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach((c, i) => m.addColorStop(i / (ds.length - 1), c)); return m; };
  const vang = (g, x0, y0, x1, y1) => doc(g, x0, y0, x1, y1, [VANG[0], VANG[1], VANG[2], VANG[0], VANG[2]]);
  const bong = (g, b, y, a = .32) => { g.shadowColor = `rgba(50,28,12,${a})`; g.shadowBlur = b; g.shadowOffsetY = y; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
  const bau = (g, x, y, rx, ry, mau, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fillStyle = mau; g.fill(); };

  function canhSen(g, dai, rong) {
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-rong, -dai * .25, -rong * .75, -dai * .8, 0, -dai);
    g.bezierCurveTo(rong * .75, -dai * .8, rong, -dai * .25, 0, 0);
    g.fillStyle = doc(g, 0, 0, 0, -dai, [p.sen[0], p.sen[0], p.sen[1], p.sen[2]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(.6, rong * .05); g.stroke();
    g.strokeStyle = 'rgba(160,70,80,.2)'; g.lineWidth = .8;
    for (const k of [-.4, 0, .4]) { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(k * rong, -dai * .5, k * rong * .25, -dai * .92); g.stroke(); }
  }
  function sen(g, x, y, r, nghieng = 0) {
    g.save(); g.translate(x, y); g.rotate(nghieng);
    const lop = [[7, 1.35, 1, .4], [6, 1.02, 1.05, .36], [5, .66, .96, .34]];
    lop.forEach(([n, xoe, dai, rong], k) => {
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate((i / (n - 1) - .5) * 2 * xoe); bong(g, r * .14, r * .04, .22); canhSen(g, r * dai * (1 - k * .06), r * rong); g.restore();
      }
    });
    for (let i = -4; i <= 4; i++) { g.strokeStyle = '#e9b84a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -r * .12); g.lineTo(i * r * .07, -r * .42 + Math.abs(i) * r * .02); g.stroke(); bau(g, i * r * .07, -r * .43 + Math.abs(i) * r * .02, r * .028, r * .028, '#ffd35e'); }
    g.restore();
  }
  function laSen(g, x, y, rx, ry, r = 0) {
    g.save(); g.translate(x, y); g.rotate(r); bong(g, rx * .12, ry * .12, .22);
    g.beginPath();
    for (let i = 0; i <= 60; i++) { const a = .16 + i / 60 * (TAU - .32), k = 1 + Math.sin(a * 11) * .025; const px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.lineTo(0, 0); g.closePath(); g.fillStyle = toa(g, 0, 0, 2, rx, [p.la[0], p.la[1], p.la[2]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(240,255,225,.35)'; g.lineWidth = Math.max(.7, rx * .012);
    for (let i = 0; i < 13; i++) { const a = .35 + i / 13 * (TAU - .6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .12) * rx * .5, Math.sin(a + .12) * ry * .5, Math.cos(a) * rx * .92, Math.sin(a) * ry * .92); g.stroke(); }
    g.restore();
  }
  function laTra(g, x, y, dai, r) {
    g.save(); g.translate(x, y); g.rotate(r); bong(g, 5, 3, .2);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(dai * .25, -dai * .34, dai * .72, -dai * .28, dai, 0);
    g.bezierCurveTo(dai * .72, dai * .28, dai * .25, dai * .34, 0, 0);
    g.fillStyle = doc(g, 0, -dai * .25, 0, dai * .25, [p.la[0], p.la[1], p.la[2]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(240,255,225,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * .9, 0); g.stroke();
    g.lineWidth = .6; for (let t = .2; t < .8; t += .15) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(dai * t, 0); g.lineTo(dai * (t + .14), s * dai * .15); g.stroke(); }
    g.restore();
  }
  function hoaTra(g, x, y, r) {
    g.save(); g.translate(x, y); bong(g, 5, 3, .2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; bau(g, Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .58, r * .5, toa(g, 0, 0, 1, r * 1.2, [p.sen[1], p.sen[0], p.sen[0]]), a); }
    tat(g);
    for (let i = 0; i < 16; i++) { const a = rnd(TAU), d = rnd(r * .45); bau(g, Math.cos(a) * d, Math.sin(a) * d, r * .09, r * .09, i % 3 ? '#f6c340' : '#fff0a8'); }
    g.restore();
  }
  function chuHy(g, x, y, r) {
    g.save(); bong(g, r * .2, r * .08); bau(g, x, y, r, r, vang(g, x - r, y - r, x + r, y + r)); tat(g);
    bau(g, x, y, r * .86, r * .86, toa(g, x - r * .3, y - r * .3, 1, r * 1.3, [p.do[0], p.do[1]]));
    g.strokeStyle = vang(g, x - r, y, x + r, y); g.lineWidth = r * .035; g.beginPath(); g.arc(x, y, r * .72, 0, TAU); g.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; bau(g, x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93, r * .035, r * .035, '#fff6d0'); }
    g.fillStyle = vang(g, x, y - r * .5, x, y + r * .5); g.font = `700 ${r * 1.02}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('囍', x, y + r * .04);
    g.restore();
  }

  // ấm sứ: miệng vòi ở khoảng (318, 80) trên khung 360×260
  function am(g) {
    const than = () => { g.beginPath(); g.moveTo(112, 98); g.bezierCurveTo(52, 118, 50, 208, 112, 226); g.bezierCurveTo(140, 236, 214, 236, 242, 226); g.bezierCurveTo(304, 208, 302, 118, 242, 98); g.bezierCurveTo(208, 86, 146, 86, 112, 98); g.closePath(); };
    bau(g, 178, 236, 108, 12, 'rgba(60,30,10,.18)');
    // quai
    g.save(); bong(g, 8, 5); g.lineCap = 'round';
    for (const [w, m] of [[24, p.men[2]], [16, p.men[1]], [5, p.men[3]]]) { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.moveTo(92, 120); g.bezierCurveTo(18, 92, 14, 206, 92, 200); g.stroke(); }
    g.restore();
    // vòi
    g.save(); bong(g, 8, 5);
    g.beginPath(); g.moveTo(262, 150); g.bezierCurveTo(300, 140, 292, 96, 312, 76); g.lineTo(334, 78); g.bezierCurveTo(316, 108, 326, 176, 258, 196); g.closePath();
    g.fillStyle = doc(g, 262, 80, 330, 190, [p.men[0], p.men[1], p.men[2]]); g.fill(); g.restore();
    g.strokeStyle = vang(g, 305, 70, 340, 84); g.lineWidth = 5; g.beginPath(); g.moveTo(311, 77); g.lineTo(335, 79); g.stroke();
    g.save(); bong(g, 14, 9); than(); g.fillStyle = toa(g, 132, 124, 6, 170, [p.men[3], p.men[0], p.men[1], p.men[2]]); g.fill(); g.restore();
    g.save(); than(); g.clip();
    // đầm sen vẽ trên thân
    laSen(g, 128, 206, 36, 15, -.15); laSen(g, 226, 210, 32, 13, .2);
    sen(g, 176, 204, 52); sen(g, 232, 196, 24, .35); sen(g, 120, 190, 20, -.45);
    // dải vàng và hồi văn
    for (const [y, w] of [[112, 5], [219, 5]]) { g.strokeStyle = vang(g, 60, y, 300, y); g.lineWidth = w; g.beginPath(); g.moveTo(50, y - 3); g.quadraticCurveTo(177, y + 13, 304, y - 3); g.stroke(); }
    g.fillStyle = '#fff3c4'; for (let x = 78; x < 286; x += 13) bau(g, x, 121 + Math.sin((x - 60) / 250 * Math.PI) * 6, 2.4, 2.4, '#fff3c4');
    // ánh men
    bau(g, 106, 140, 13, 36, 'rgba(255,255,255,.5)', .45); bau(g, 128, 112, 24, 6, 'rgba(255,255,255,.45)', -.2); bau(g, 272, 170, 5, 30, 'rgba(255,255,255,.28)', -.25);
    g.restore();
    // vai, nắp, núm
    bau(g, 177, 98, 67, 14, vang(g, 110, 90, 244, 106)); bau(g, 177, 96, 60, 11, p.men[2]);
    g.save(); bong(g, 6, 3); g.beginPath(); g.moveTo(124, 94); g.bezierCurveTo(132, 56, 222, 56, 230, 94); g.quadraticCurveTo(177, 106, 124, 94); g.fillStyle = toa(g, 152, 68, 3, 90, [p.men[3], p.men[0], p.men[1]]); g.fill(); g.restore();
    g.strokeStyle = vang(g, 124, 80, 230, 90); g.lineWidth = 3; g.beginPath(); g.moveTo(133, 78); g.quadraticCurveTo(177, 92, 221, 78); g.stroke();
    bau(g, 177, 63, 13, 6, vang(g, 164, 57, 190, 69)); g.save(); bong(g, 5, 3); bau(g, 177, 50, 13, 14, toa(g, 172, 44, 1, 18, ['#fffbe6', VANG[1], VANG[2]])); g.restore();
  }

  // chén sứ: miệng ở (80, 38) trên khung 160×130, lòng chén để CSS rót trà
  function chen(g) {
    bau(g, 80, 119, 56, 8, 'rgba(60,30,10,.18)');
    bau(g, 80, 112, 30, 9, vang(g, 50, 104, 110, 120));
    const than = () => { g.beginPath(); g.moveTo(16, 38); g.bezierCurveTo(20, 92, 46, 112, 80, 113); g.bezierCurveTo(114, 112, 140, 92, 144, 38); g.closePath(); };
    g.save(); bong(g, 9, 6); than(); g.fillStyle = doc(g, 16, 40, 144, 110, ['#fffefa', '#fbf5e8', '#d9c9ac']); g.fill(); g.restore();
    g.save(); than(); g.clip();
    laSen(g, 52, 98, 22, 9, -.2); laSen(g, 112, 99, 20, 8, .25); sen(g, 80, 100, 36); sen(g, 119, 88, 13, .4);
    g.strokeStyle = p.do[0]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(16, 49); g.quadraticCurveTo(80, 68, 144, 49); g.stroke();
    bau(g, 36, 66, 6, 22, 'rgba(255,255,255,.8)', -.3);
    g.restore();
    bau(g, 80, 38, 65, 18, vang(g, 15, 24, 145, 52)); bau(g, 80, 38, 60, 14.5, doc(g, 80, 22, 80, 52, ['#cbb893', '#f3e9d4', '#fffdf5']));
  }

  function khay(g, W = 460, H = 150) {
    const hop = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    for (const x of [48, W - 96]) { g.fillStyle = p.go[2]; g.beginPath(); g.roundRect(x, H - 36, 48, 24, [2, 2, 14, 14]); g.fill(); }
    g.save(); bong(g, 14, 9, .4); hop(10, 22, W - 20, H - 46, 20); g.fillStyle = doc(g, 0, 22, 0, H - 24, [p.go[0], p.go[1], p.go[2]]); g.fill(); g.restore();
    hop(26, 33, W - 52, H - 74, 12); g.fillStyle = doc(g, 0, 33, 0, H - 41, [p.go[2], p.go[1], p.go[0]]); g.fill();
    g.save(); hop(10, 22, W - 20, H - 46, 20); g.clip();
    for (let i = 0; i < 90; i++) { const y = rnd(22, H - 24); g.strokeStyle = rnd() < .5 ? `rgba(255,214,160,${rnd(.05, .16)})` : `rgba(20,8,2,${rnd(.08, .22)})`; g.lineWidth = rnd(.5, 1.8); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * .3, y + rnd(-7, 7), W * .65, y + rnd(-7, 7), W, y + rnd(-5, 5)); g.stroke(); }
    g.restore();
    g.strokeStyle = vang(g, 0, 0, W, H); g.lineWidth = 2.6; hop(14, 26, W - 28, H - 54, 17); g.stroke(); g.lineWidth = 1.4; hop(27, 34, W - 54, H - 76, 11); g.stroke();
    // diềm chạm: chuỗi cánh sen khảm
    for (let x = 52; x < W - 40; x += 22) { g.save(); g.translate(x, H - 29); g.fillStyle = vang(g, -8, -8, 8, 8); for (const a of [-.8, 0, .8]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -5, 2.6, 6, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); }
    for (const [x, y, sx, sy] of [[14, 26, 1, 1], [W - 14, 26, -1, 1], [14, H - 28, 1, -1], [W - 14, H - 28, -1, -1]]) { g.save(); g.translate(x, y); g.scale(sx, sy); g.beginPath(); g.moveTo(0, 0); g.lineTo(30, 0); g.quadraticCurveTo(12, 6, 11, 11); g.quadraticCurveTo(6, 12, 0, 28); g.closePath(); g.fillStyle = vang(g, 0, 0, 30, 28); g.fill(); bau(g, 7, 7, 2.4, 2.4, p.go[2]); g.restore(); }
  }

  function chumSen(g, W, H, n) {
    const buoc = W / (n + 1);
    for (let i = 0; i <= n; i++) laSen(g, buoc * (i + .5), H * .74, buoc * .5, H * .17, rnd(-.25, .25));
    for (let i = 1; i <= n; i++) { const giua = i === Math.ceil(n / 2); sen(g, buoc * i, H * .76, H * (giua ? .62 : .46), (i - (n + 1) / 2) * .22); }
  }

  function canhGoc(g) {
    g.lineCap = 'round';
    const cung = (ds, w) => { g.save(); bong(g, 4, 3, .22); g.strokeStyle = p.go[1]; g.lineWidth = w; g.beginPath(); g.moveTo(ds[0], ds[1]); g.bezierCurveTo(...ds.slice(2)); g.stroke(); g.restore(); };
    cung([-6, 12, 60, 18, 130, 24, 226, 76], 6); cung([42, 18, 50, 54, 34, 96, 18, 138], 4); cung([112, 29, 130, 60, 150, 68, 168, 104], 2.6);
    for (const [x, y, r] of [[26, 18, 1.9], [66, 20, -.5], [96, 28, 1.5], [140, 40, -.6], [172, 52, 1.2], [214, 70, .2], [42, 62, .2], [34, 94, 2.7], [20, 132, 1.2], [148, 74, 1.9], [166, 102, .6]]) laTra(g, x, y, rnd(30, 44), r);
    hoaTra(g, 54, 30, 19); hoaTra(g, 126, 34, 14); hoaTra(g, 30, 84, 14); hoaTra(g, 192, 62, 11); hoaTra(g, 160, 94, 9);
  }

  // cành trà mọc dọc trang, lặp liền theo chiều đứng
  function canhDoc(g, W, H) {
    const vx = y => W * .66 + Math.sin(y / H * TAU * 2) * 13;
    for (const [lw, m] of [[7, p.go[2]], [3, p.go[0]]]) { g.strokeStyle = m; g.lineWidth = lw; g.beginPath(); for (let y = -8; y <= H + 8; y += 8) { if (y < 0) g.moveTo(vx(y), y); else g.lineTo(vx(y), y); } g.stroke(); }
    for (let i = 0; i < 18; i++) { const y = 20 + i * 39, s = i % 2 ? 1 : -1; laTra(g, vx(y), y, rnd(30, 42), s > 0 ? rnd(.1, .7) : Math.PI - rnd(.1, .7)); if (i % 3 === 0) laTra(g, vx(y), y + 6, rnd(22, 30), s > 0 ? Math.PI + .4 : -.4); }
    for (let y = 62; y < H - 40; y += 118) { const s = (y / 118) % 2 < 1 ? -1 : 1; hoaTra(g, vx(y) + s * 20, y, rnd(11, 15)); bau(g, vx(y + 40) - s * 14, y + 40, 5, 6, p.sen[1]); bau(g, vx(y + 40) - s * 14, y + 45, 5, 3, p.la[1]); }
  }

  function chieu(g, W, H) {
    g.fillStyle = p.lua[1]; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? -16 : 0; x < W; x += 32) { g.fillStyle = doc(g, 0, y, 0, y + 8, ['rgba(255,255,255,.55)', 'rgba(255,255,255,.1)', 'rgba(150,110,60,.13)']); g.beginPath(); g.roundRect(x + 1, y + .5, 30, 7, 3); g.fill(); }
  }
  function lua(g, W, H) {
    g.fillStyle = p.lua[0]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(160,125,80,.08)' : 'rgba(255,255,255,.7)'; g.fillRect(rnd(W), rnd(H), rnd(2, 12), 1); }
    g.globalAlpha = .075;
    for (const [x, y, r] of [[95, 105, 54], [285, 295, 54]]) { sen(g, x, y + 20, r); laSen(g, x - 44, y + 28, 30, 11, -.2); laSen(g, x + 46, y + 30, 28, 10, .2); }
    g.globalAlpha = 1;
  }

  // cửa nguyệt: khung gỗ tròn chạm vàng, nhìn ra đầm sen buổi sớm
  function nguyet(g) {
    const C = 400;
    g.save(); bong(g, 28, 16, .35); bau(g, C, C, 384, 384, doc(g, 60, 40, 740, 760, [p.go[0], p.go[1], p.go[2]])); g.restore();
    g.save(); g.beginPath(); g.arc(C, C, 338, 0, TAU); g.clip();
    g.fillStyle = doc(g, 0, 60, 0, 740, [p.troi[0], p.troi[0], p.troi[1], p.troi[2]]); g.fillRect(0, 0, 800, 800);
    bau(g, 520, 235, 74, 74, 'rgba(255,248,214,.95)'); bau(g, 520, 235, 150, 150, toa(g, 520, 235, 60, 150, ['rgba(255,246,206,.6)', 'rgba(255,246,206,0)']));
    for (const [y, a, mau] of [[470, 62, p.troi[2]], [505, 40, p.la[0]]]) { g.globalAlpha = .55; g.beginPath(); g.moveTo(40, 800); for (let x = 40; x <= 760; x += 12) g.lineTo(x, y - Math.abs(Math.sin(x / 117 + y)) * a); g.lineTo(760, 800); g.fillStyle = mau; g.fill(); g.globalAlpha = 1; }
    g.fillStyle = doc(g, 0, 500, 0, 740, [p.troi[1], p.troi[2], p.la[1]]); g.fillRect(0, 500, 800, 300);
    g.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 90; i++) { const y = rnd(510, 720), x = rnd(60, 740); g.lineWidth = rnd(.7, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(14, 70), y); g.stroke(); }
    // liễu rủ
    for (let i = 0; i < 17; i++) { const x = 90 + i * 17 + rnd(-8, 8), d = rnd(170, 330) - i * 6; g.strokeStyle = p.la[1]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 20, 50); g.quadraticCurveTo(x + 10, 120, x, 80 + d); g.stroke(); for (let y = 95; y < 80 + d; y += 13) laTra(g, x - 3 + Math.sin(y / 40) * 6, y, rnd(11, 19), Math.PI / 2 + rnd(-.8, .8)); }
    for (let i = 0; i < 26; i++) { const y = rnd(525, 720); laSen(g, rnd(70, 730), y, 24 + (y - 500) * .2, 9 + (y - 500) * .07, rnd(-.2, .2)); }
    for (const [x, y, r, n] of [[140, 560, 58, -.1], [655, 548, 66, .12], [585, 655, 42, -.2], [225, 668, 46, .18], [708, 470, 38, .05], [95, 470, 32, -.1]]) { g.strokeStyle = p.la[2]; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 8, y + 40, x + 6, y + 90); g.stroke(); sen(g, x, y, r, n); }
    g.restore();
    for (const [r, w] of [[372, 6], [341, 10], [355, 2]]) { g.strokeStyle = vang(g, C - r, C - r, C + r, C + r); g.lineWidth = w; g.beginPath(); g.arc(C, C, r, 0, TAU); g.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; bau(g, C + Math.cos(a) * 363, C + Math.sin(a) * 363, 4.6, 4.6, toa(g, C + Math.cos(a) * 363 - 1, C + Math.sin(a) * 363 - 1, .5, 5, ['#fffbe8', VANG[1], VANG[2]])); }
    for (let i = 0; i < 7; i++) laTra(g, 108 + i * 13, 214 - i * 22, 54, -2.4 + i * .42);
    hoaTra(g, 130, 160, 30); hoaTra(g, 186, 108, 22); hoaTra(g, 102, 222, 19);
    for (let i = 0; i < 7; i++) laTra(g, 650 + i * 11, 668 - i * 22, 52, -.7 + i * .34);
    hoaTra(g, 668, 650, 28); hoaTra(g, 712, 590, 19);
  }

  function nhan(g, x, y, r) {
    g.save(); bong(g, 10, 6);
    for (const [w, m] of [[r * .27, vang(g, x - r, y - r, x + r, y + r)], [r * .07, '#fffbe4']]) { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); if (w > r * .1) g.arc(x, y, r, 0, TAU); else g.arc(x, y, r * 1.04, 3.5, 5.1); g.stroke(); }
    g.restore();
  }

  // bốn tĩnh vật 800×600: vật chính chiếm phần lớn khung
  function tinhVat(g, kieu) {
    g.fillStyle = doc(g, 0, 0, 0, 600, [p.lua[0], p.lua[1]]); g.fillRect(0, 0, 800, 600);
    const ve = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
    ve(400, 270, .78, () => { g.translate(-400, -400); nguyet(g); });
    g.fillStyle = doc(g, 0, 400, 0, 600, [p.go[0], p.go[1], p.go[2]]); g.fillRect(0, 440, 800, 160);
    for (let i = 0; i < 80; i++) { const y = rnd(444, 600); g.strokeStyle = `rgba(255,218,166,${rnd(.05, .2)})`; g.lineWidth = rnd(.5, 2); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(260, y + rnd(-8, 8), 540, y + rnd(-8, 8), 800, y); g.stroke(); }
    g.fillStyle = vang(g, 0, 436, 800, 446); g.fillRect(0, 438, 800, 5);
    const coc = (x, y, s, tra = true) => ve(x - 80 * s, y - 118 * s, s, () => { chen(g); if (tra) bau(g, 80, 40, 52, 10, toa(g, 70, 36, 2, 56, ['#ffeb9c', '#d8941e'])); });
    if (kieu === 0) {
      ve(50, 332, 1.52, () => khay(g));
      ve(62, 82, 1.42, () => am(g));
      coc(560, 440, 1.12); coc(690, 466, .9);
    } else if (kieu === 1) {
      ve(40, 352, 1.56, () => khay(g));
      ve(196, 270, 1.85, () => { g.translate(-110, -45); chumSen(g, 440, 180, 3); });
      nhan(g, 345, 300, 78); nhan(g, 455, 300, 78); bau(g, 455, 222, 15, 12, toa(g, 450, 216, 1, 18, ['#ffffff', '#cfe6ff', '#8fb2dc']));
      coc(115, 452, 1.0); coc(690, 452, 1.0);
    } else if (kieu === 2) {
      const hopQua = (x, y, w, h) => { g.save(); bong(g, 16, 10, .4); g.fillStyle = doc(g, x, y, x + w, y + h, [p.do[0], p.do[1]]); g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.restore(); g.strokeStyle = vang(g, x, y, x + w, y + h); g.lineWidth = 4; g.beginPath(); g.roundRect(x + 9, y + 9, w - 18, h - 18, 6); g.stroke(); g.fillStyle = vang(g, x, y, x + w, y); g.fillRect(x + w * .46, y, w * .08, h); g.fillRect(x, y + h * .3, w, h * .07); };
      hopQua(90, 250, 270, 250); hopQua(130, 150, 190, 108);
      chuHy(g, 225, 385, 62);
      ve(330, 188, 1.34, () => am(g)); coc(405, 552, .98); coc(665, 552, .98);
      ve(60, 480, 1.1, () => chumSen(g, 180, 90, 2));
    } else {
      chuHy(g, 400, 220, 150);
      ve(55, 345, 1.5, () => khay(g));
      coc(285, 466, 1.6); coc(515, 466, 1.6);
      ve(0, 430, 1.15, () => chumSen(g, 220, 150, 3)); ve(548, 430, 1.15, () => chumSen(g, 220, 150, 3));
    }
    ve(0, 0, 1.35, () => canhGoc(g));
    ve(800, 0, 1.15, () => { g.scale(-1, 1); canhGoc(g); });
  }

  const HINH = {
    am: [360, 260, am], chen: [160, 130, chen], khay: [460, 150, g => khay(g)],
    sen: [220, 90, g => chumSen(g, 220, 90, 3)], bong: [180, 90, g => chumSen(g, 180, 90, 2)],
    nhanh: [240, 150, canhGoc], hy: [180, 180, g => chuHy(g, 90, 90, 78)], 'canh-tra': [110, 702, g => canhDoc(g, 110, 702)],
    chieu: [320, 320, g => chieu(g, 320, 320)], lang: [380, 380, g => lua(g, 380, 380)], nguyet: [800, 800, nguyet],
  };
  window.HINH = Object.keys(HINH);
  window.ve = (ten, kieu) => {
    const [W, H, f] = ten === 'anh' ? [1200, 900, g => { g.scale(1.5, 1.5); tinhVat(g, kieu); }] : HINH[ten];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    seed = 31 + ten.length * 97 + (kieu || 0) * 13;
    f(c.getContext('2d'));
    return c.toDataURL(ten === 'anh' ? 'image/jpeg' : 'image/webp', .86);
  };
}

const br = await chromium.launch();
const page = await br.newPage();
const luu = (f, url) => { const b = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(join(GOC, f), b); return b.length; };
let tong = 0;
for (const [chuDe, mau] of Object.entries(BANG)) {
  await page.setContent('<meta charset="utf-8">');
  await page.evaluate(`(${VE})(${JSON.stringify(mau)})`);
  for (const ten of await page.evaluate(() => window.HINH)) tong += luu(`art/${ten}-${chuDe}.webp`, await page.evaluate(t => window.ve(t), ten));
  if (chuDe === 'tra-sen') for (let k = 0; k < 4; k++) tong += luu(`images/anh${k + 3}.jpg`, await page.evaluate(i => window.ve('anh', i), k));
}
await br.close();
console.log(`xong, ${Math.round(tong / 1024)}KB`);

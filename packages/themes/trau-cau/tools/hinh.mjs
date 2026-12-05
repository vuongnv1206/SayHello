// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): cơi trầu sơn mài nẹp đồng,
// trầu têm cánh phượng, buồng cau, bình vôi, hoa cau, tàu cau và các khung đồng chạm.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = mau; g.fill(); };
  const bauDuc = (g, x, y, rx, ry, mau, goc = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, goc, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(30,40,15,.38)', x = 0) => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; };
  const thang = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };

  // Ba bảng màu, trùng tên ba chủ đề trong theme.js
  const MAU = {
    'ngoc-non': {
      la: [['#a9d65a', '#5da52f', '#2f7420'], ['#b9de6a', '#6cb038', '#3a8026'], ['#93c94e', '#4c9429', '#24621b']], gan: 'rgba(236,250,180,',
      son: ['#8fd0a8', '#37946b', '#175c42', '#0a3324'], dong: ['#fff6cf', '#ecca72', '#b98a2e', '#6e4a12'],
      hoaVan: ['#fff3c4', '#e9c466', '#c49535'], cau: [['#d6ec8a', '#79ad35', '#3a6c17'], ['#e8ee93', '#9dbc3a', '#587a18'], ['#bfe07e', '#5f9a31', '#27561a']],
      voi: ['#ffffff', '#f2efe2', '#bfbea6'], veVoi: '#2e7d5b', than: ['#e4ead0', '#adbd8c', '#718255', '#48582f'], hoa: ['#fffdf0', '#f4efc6', '#d9dc9a'], cuong: '#b9cc6c', vet: 'rgba(235,225,160,',
    },
    'mam-dong': {
      la: [['#c9d35a', '#82992a', '#4c641a'], ['#dbd968', '#98a832', '#5c701e'], ['#b4bf4a', '#6e8824', '#3d5416']], gan: 'rgba(252,244,170,',
      son: ['#fff0b8', '#dfae4a', '#a87820', '#593a0b'], dong: ['#fffbe6', '#f6d98a', '#c8943a', '#704a10'],
      hoaVan: ['#5d7020', '#3c4c10', '#243006'], cau: [['#f1e58a', '#b6ac30', '#6d6014'], ['#d9e27c', '#8aa42e', '#4a6014'], ['#f8da80', '#cb962c', '#7e5410']],
      voi: ['#fffaea', '#f0e2b8', '#bda466'], veVoi: '#8a661a', than: ['#f2e6bc', '#c6ae70', '#88733c', '#56451d'], hoa: ['#fffaea', '#f9e9b0', '#e0c46e'], cuong: '#d6c264', vet: 'rgba(110,75,15,',
    },
    'luc-kham': {
      la: [['#6fc072', '#278642', '#0f5128'], ['#82cc7c', '#33954c', '#175f30'], ['#5aae62', '#1d7238', '#0a431f']], gan: 'rgba(200,246,196,',
      son: ['#3f806b', '#134436', '#082a21', '#02130f'], dong: ['#fdf3c9', '#ddb85e', '#a47b28', '#59390a'],
      hoaVan: ['#ffffff', '#c4f0e0', '#86cfc6'], cau: [['#b4e27c', '#4f9636', '#1f5418'], ['#d3e682', '#7ea532', '#3f5e12'], ['#9cd878', '#39843a', '#12461c']],
      voi: ['#f6fcf8', '#d4e9df', '#86ac9f'], veVoi: '#12493a', than: ['#bcd8c2', '#6c987e', '#355a47', '#17342a'], hoa: ['#fffef4', '#eef3cf', '#c4d59a'], cuong: '#9dbf68', vet: 'rgba(160,235,215,',
    },
  };

  /* ---------- Lá trầu: hình tim, gốc ở (0,0), ngọn chỉ lên ---------- */
  function duongLa(g, dai, rong, lech = 0) {
    g.beginPath(); g.moveTo(0, -dai * .05);
    g.bezierCurveTo(rong * .12, dai * .1, rong * .54, dai * .05, rong * .52, -dai * .26);
    g.bezierCurveTo(rong * .52, -dai * .56, rong * .14, -dai * .72, lech, -dai);
    g.bezierCurveTo(-rong * .14, -dai * .72, -rong * .52, -dai * .56, -rong * .52, -dai * .26);
    g.bezierCurveTo(-rong * .54, dai * .05, -rong * .12, dai * .1, 0, -dai * .05);
    g.closePath();
  }
  function la(g, p, x, y, goc, dai, rong = dai * .78, { cuong = true, bo = true, lech } = {}) {
    const [sang, vua, toi] = chon(p.la);
    const l = lech ?? rnd(-.08, .08) * dai;
    g.save(); g.translate(x, y); g.rotate(goc);
    if (cuong) { g.strokeStyle = thang(g, 0, 0, 0, dai * .24, [[0, vua], [1, toi]]); g.lineWidth = Math.max(2, dai * .03); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -dai * .05); g.quadraticCurveTo(dai * .02, dai * .1, dai * .1, dai * .2); g.stroke(); }
    if (bo) bong(g, dai * .07, dai * .035, 'rgba(15,40,10,.36)');
    duongLa(g, dai, rong, l); g.fillStyle = thang(g, -rong * .5, -dai * .2, rong * .5, -dai * .55, [[0, toi], [.46, vua], [.56, sang], [1, vua]]); g.fill(); tat(g);
    g.save(); duongLa(g, dai, rong, l); g.clip();
    // nửa lá bên trái khuất sáng
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * -.2 - rong * .02, -dai * .55, l, -dai); g.lineTo(-rong, -dai); g.lineTo(-rong, dai * .2); g.closePath(); g.fillStyle = thang(g, -rong * .55, 0, 0, 0, [[0, 'rgba(10,45,8,.05)'], [1, 'rgba(10,45,8,.3)']]); g.fill();
    for (let i = 0; i < dai * 1.5; i++) tron(g, rnd(-.5, .5) * rong, rnd(-1, .06) * dai, rnd(.4, 1.4), rnd() < .5 ? `rgba(245,255,200,${rnd(.08, .3)})` : `rgba(15,55,10,${rnd(.08, .24)})`);
    const gan = (d, w, a) => { g.lineCap = 'round'; g.strokeStyle = `rgba(12,48,8,${a * .55})`; g.lineWidth = w; g.save(); g.translate(1.2, 1.4); d(); g.stroke(); g.restore(); g.strokeStyle = p.gan + a + ')'; g.lineWidth = w; d(); g.stroke(); };
    gan(() => { g.beginPath(); g.moveTo(0, -dai * .03); g.quadraticCurveTo(-rong * .025, -dai * .55, l, -dai * .97); }, Math.max(1.4, dai * .014), .85);
    for (const s of [-1, 1]) {
      for (const [k, cao] of [[.46, .62], [.36, .8], [.2, .9]]) gan(() => { g.beginPath(); g.moveTo(0, -dai * .07); g.bezierCurveTo(s * rong * k * .9, -dai * .12, s * rong * k, -dai * cao * .66, l * .8 + s * rong * (k * .12), -dai * cao); }, Math.max(.9, dai * .007), .62);
      for (let i = 0; i < 9; i++) { const t = .12 + i * .09; gan(() => { g.beginPath(); g.moveTo(s * 1.5, -dai * t); g.quadraticCurveTo(s * rong * .2, -dai * (t + .02), s * rong * rnd(.34, .5), -dai * (t + rnd(.08, .14))); }, Math.max(.6, dai * .0032), .3); }
    }
    g.save(); g.translate(rong * .18, -dai * .46); g.rotate(.35); g.scale(.42, 1); tron(g, 0, 0, dai * .3, toa(g, 0, 0, 0, dai * .3, [[0, 'rgba(255,255,235,.34)'], [1, 'rgba(255,255,235,0)']])); g.restore();
    g.restore();
    duongLa(g, dai, rong, l); g.strokeStyle = p.gan + '.6)'; g.lineWidth = Math.max(.8, dai * .005); g.stroke();
    g.restore();
  }

  /* ---------- Lông cánh phượng: dải lá cắt nhọn, mép cắt sáng ---------- */
  function long(g, p, x, y, goc, dai, rong, cong = .2) {
    const [sang, vua, toi] = chon(p.la);
    g.save(); g.translate(x, y); g.rotate(goc);
    const ve = () => { g.beginPath(); g.moveTo(0, rong * .2); g.bezierCurveTo(rong * .72, -dai * .18, rong * .62 + cong * dai * .2, -dai * .7, cong * dai, -dai); g.bezierCurveTo(-rong * .3 + cong * dai * .34, -dai * .68, -rong * .66, -dai * .3, 0, rong * .2); g.closePath(); };
    bong(g, 9, 5, 'rgba(15,40,10,.34)'); ve(); g.fillStyle = thang(g, 0, 0, cong * dai, -dai, [[0, toi], [.42, vua], [1, sang]]); g.fill(); tat(g);
    g.strokeStyle = p.gan + '.8)'; g.lineWidth = 1.2; ve(); g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(rong * .1, -dai * .55, cong * dai * .93, -dai * .94); g.lineWidth = 1.8; g.strokeStyle = p.gan + '.85)'; g.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 10, cx = cong * dai * t * t, cy = -dai * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + rong * .1 * t * (1 - t) * 3, cy); g.lineTo(cx + s * rong * .34 * (1 - t * .5), cy - dai * .07); g.strokeStyle = p.gan + '.34)'; g.lineWidth = .8; g.stroke(); } }
    g.restore();
  }
  // Cánh phượng bên trái: gốc ở (0,0), toả lên và sang trái
  function canhPhuong(g, p, x, y, co) {
    g.save(); g.translate(x, y); g.scale(co, co);
    const n = 11;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); long(g, p, -40 * t, -18 * t, -1.55 + t * 1.36, 420 - Math.abs(t - .55) * 190 + rnd(-14, 14), 62, -.2 + t * .1); }
    for (let i = 0; i < 9; i++) { const t = i / 8; long(g, p, -18 - 24 * t, -14 - 10 * t, -1.62 + t * 1.5, 250 - Math.abs(t - .5) * 90, 56, -.24); }
    for (let i = 0; i < 7; i++) { const t = i / 6; long(g, p, -10, -8, -1.7 + t * 1.65, 130 + rnd(-10, 16), 44, -.3); }
    g.restore();
  }

  /* ---------- Quả cau ---------- */
  function qua(g, p, x, y, r, goc = 0) {
    const [sang, vua, toi] = chon(p.cau);
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .55, r * .3, 'rgba(25,40,8,.45)');
    g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .86, -r * .94, r * .92, r * .46, r * .12, r * 1.08); g.quadraticCurveTo(0, r * 1.16, -r * .12, r * 1.08); g.bezierCurveTo(-r * .92, r * .46, -r * .86, -r * .94, 0, -r); g.closePath();
    g.fillStyle = toa(g, -r * .26, -r * .2, r * .08, r * 1.45, [[0, sang], [.48, vua], [1, toi]]); g.fill(); tat(g);
    g.save(); g.clip();
    for (let i = 0; i < r * 1.4; i++) tron(g, rnd(-r, r), rnd(-r, r * 1.1), rnd(.35, 1.1), rnd() < .5 ? 'rgba(255,255,210,.35)' : 'rgba(40,60,5,.28)');
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * .16, -r); g.quadraticCurveTo(i * r * .62, 0, i * r * .06, r * 1.1); g.strokeStyle = 'rgba(245,255,190,.17)'; g.lineWidth = .9; g.stroke(); }
    bauDuc(g, -r * .34, -r * .22, r * .12, r * .34, 'rgba(255,255,238,.62)', .34);
    bauDuc(g, r * .46, r * .34, r * .07, r * .3, 'rgba(235,255,170,.34)', -.5);
    g.restore();
    // đài cau ôm cuống
    for (let i = -2; i <= 2; i++) { g.save(); g.translate(i * r * .2, -r * .8); g.rotate(i * .34); g.beginPath(); g.moveTo(-r * .2, -r * .16); g.quadraticCurveTo(-r * .2, r * .24, 0, r * (.42 - Math.abs(i) * .05)); g.quadraticCurveTo(r * .2, r * .24, r * .2, -r * .16); g.closePath(); g.fillStyle = thang(g, 0, -r * .2, 0, r * .42, [[0, '#8d8a3c'], [.5, '#c9c878'], [1, vua]]); g.fill(); g.strokeStyle = 'rgba(70,60,15,.5)'; g.lineWidth = .7; g.stroke(); g.restore(); }
    tron(g, 0, r * 1.1, r * .07, '#5a4212');
    g.restore();
  }
  function nhanh(g, p, diem, w) {
    const [a, b, c] = diem;
    g.lineCap = 'round';
    for (const [lw, mau, dx] of [[w + 2, 'rgba(60,70,15,.6)', 0], [w, p.cuong, 0], [w * .34, 'rgba(255,255,215,.6)', -w * .2]]) { g.beginPath(); g.moveTo(a[0] + dx, a[1]); g.quadraticCurveTo(b[0] + dx, b[1], c[0] + dx, c[1]); g.strokeStyle = mau; g.lineWidth = lw; g.stroke(); }
  }
  // Chữ song hỷ trên giấy đỏ viền nhũ (điểm đỏ nhỏ duy nhất)
  function hy(g, p, x, y, r) {
    g.save(); g.translate(x, y); bong(g, r * .3, r * .16);
    g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, d = r * (1 + .075 * Math.abs(Math.sin(a * 8))); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fillStyle = thang(g, -r, -r, r, r, [[0, p.dong[0]], [.45, p.dong[1]], [1, p.dong[2]]]); g.fill(); tat(g);
    tron(g, 0, 0, r * .9, toa(g, -r * .3, -r * .3, 0, r * 1.2, [[0, '#d9442f'], [.6, '#b3261b'], [1, '#7c130d']]));
    g.strokeStyle = p.dong[1]; g.lineWidth = r * .035; g.beginPath(); g.arc(0, 0, r * .78, 0, TAU); g.stroke();
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; tron(g, Math.cos(a) * r * .84, Math.sin(a) * r * .84, r * .022, p.dong[0]); }
    g.fillStyle = thang(g, 0, -r * .6, 0, r * .6, [[0, '#fff3c6'], [.5, '#f2cd70'], [1, '#d6a647']]); g.font = `bold ${r * 1.12}px "Microsoft YaHei", SimSun, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; bong(g, 3, 2, 'rgba(60,0,0,.55)'); g.fillText('囍', 0, r * .05); tat(g);
    g.restore();
  }

  /* ---------- Hoa cau: chùm nhánh ngà li ti ---------- */
  function nu(g, p, x, y, r, goc) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .7, r * .35, 'rgba(60,60,10,.34)');
    for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * TAU / 3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .95, -r * .62, r * 1.25, 0); g.quadraticCurveTo(r * .95, r * .62, 0, 0); g.fillStyle = thang(g, 0, 0, r * 1.25, 0, [[0, p.hoa[2]], [.45, p.hoa[1]], [1, p.hoa[0]]]); g.fill(); g.restore(); }
    tat(g); tron(g, 0, 0, r * .32, '#e6c24e'); tron(g, -r * .08, -r * .08, r * .12, '#fff3b4'); g.restore();
  }
  function hoaCau(g, p, x, y, goc, dai, so = 13) {
    g.save(); g.translate(x, y); g.rotate(goc);
    for (let i = 0; i < so; i++) {
      const a = (i / (so - 1) - .5) * 1.9 + rnd(-.1, .1), d = dai * rnd(.62, 1);
      const m = [Math.sin(a * .45) * d * .55, -d * .62], e = [Math.sin(a) * d, -Math.cos(a * .8) * d];
      nhanh(g, p, [[0, 0], m, e], dai * .011);
      for (let k = 3; k <= 17; k++) { const t = k / 17, u = 1 - t; const px = 2 * u * t * m[0] + t * t * e[0] + rnd(-5, 5), py = 2 * u * t * m[1] + t * t * e[1] + rnd(-5, 5); nu(g, p, px + (k % 2 ? 1 : -1) * dai * .017, py, dai * rnd(.012, .022), rnd(TAU)); }
    }
    g.restore();
  }

  /* ---------- Tàu lá cau ---------- */
  function tauCau(g, p, x, y, goc, dai) {
    g.save(); g.translate(x, y); g.rotate(goc);
    const song = t => [dai * t, Math.sin(t * 2) * dai * .13];
    for (let t = .1; t < .98; t += .052) for (const s of [-1, 1]) {
      const [px, py] = song(t), l = dai * .34 * Math.sin(t * 2.5 + .35) * rnd(.86, 1.12) + 14, w = dai * .024;
      const [sang, vua, toi] = chon(p.la);
      g.save(); g.translate(px, py); g.rotate(s * (1.02 - t * .44) + t * .3 + rnd(-.05, .05)); bong(g, 7, 6, 'rgba(15,40,10,.22)');
      g.beginPath(); g.moveTo(0, -w * .3); g.quadraticCurveTo(l * .45, -w * 1.5, l, s * w * .5); g.quadraticCurveTo(l * .5, w * 1.1, 0, w * .3); g.closePath(); g.fillStyle = thang(g, 0, -w, 0, w, [[0, sang], [.48, vua], [.52, toi], [1, vua]]); g.fill(); tat(g);
      for (const k of [-.55, 0, .55]) { g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(l * .5, k * w * 1.4, l * .94, s * w * .45); g.strokeStyle = p.gan + (k ? '.24)' : '.62)'); g.lineWidth = k ? .8 : 1.4; g.stroke(); }
      g.restore();
    }
    g.lineCap = 'round'; for (const [w, m] of [[9, p.cuong], [3, 'rgba(255,255,215,.55)']]) { g.beginPath(); for (let t = 0; t <= .96; t += .03) g.lineTo(...song(t)); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    g.restore();
  }

  /* ---------- Buồng cau thắt giấy hỷ ---------- */
  function veBuong(g, p) {
    const goc = [372, 92];
    hoaCau(g, p, 356, 150, -.95, 270, 9); hoaCau(g, p, 392, 140, .98, 250, 8);
    la(g, p, 300, 250, -1.25, 220); la(g, p, 450, 270, 1.3, 210);
    const day = [];
    for (let i = 0; i < 15; i++) { const t = i / 14, x = 105 + t * 495 + rnd(-18, 18), y = 460 + Math.sin(t * Math.PI) * 140 + rnd(-40, 30); day.push([[goc[0] + rnd(-8, 8), goc[1] + 80 + rnd(-20, 30)], [(goc[0] + x) / 2 + (x - goc[0]) * .38, (goc[1] + y) / 2 - 50], [x, y]]); }
    day.forEach(d => nhanh(g, p, d, 7));
    const hat = [];
    for (const [a, b, c] of day) for (let k = 0; k < 6; k++) { const t = .48 + k * .104, u = 1 - t; hat.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0] + rnd(-23, 23), u * u * a[1] + 2 * u * t * b[1] + t * t * c[1] + rnd(-12, 30), rnd(27, 35)]); }
    hat.sort((a, b) => a[1] - b[1]);
    hat.forEach(([x, y, r]) => qua(g, p, x, y, r, (x - goc[0]) / -900 + rnd(-.2, .2)));
    // cuống chính
    nhanh(g, p, [[goc[0] + 40, 14], [goc[0] - 6, 70], [goc[0], 196]], 30);
    for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(90,100,25,.55)'; g.lineWidth = 1.6; g.beginPath(); g.arc(goc[0] + 12 - i * 1.4, 36 + i * 11, 15, .35, 2.75); g.stroke(); }
    // đai giấy đỏ nhỏ và chữ hỷ
    g.save(); g.translate(goc[0] - 2, 150); g.rotate(.12); bong(g, 8, 5); g.fillStyle = thang(g, -40, 0, 40, 0, [[0, '#8e1a12'], [.4, '#cf3a28'], [1, '#7c130d']]); g.fillRect(-32, -27, 64, 54); tat(g); g.fillStyle = p.dong[1]; g.fillRect(-32, -27, 64, 5); g.fillRect(-32, 22, 64, 5); g.restore();
    hy(g, p, goc[0] - 2, 150, 40);
  }

  /* ---------- Một miếng trầu têm cánh phượng ---------- */
  function tem(g, p, x, y, co, goc = 0) {
    g.save(); g.translate(x, y); g.rotate(goc); g.scale(co, co);
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (let i = 0; i < 6; i++) long(g, p, -8, 6, -1.5 + i * .25, 112 - Math.abs(i - 3) * 9, 24, -.22); g.restore(); }
    // miếng cau bổ tỉa hình đuôi phượng
    for (let i = 0; i < 7; i++) {
      g.save(); g.translate(0, -62); g.rotate((i - 3) * .27); bong(g, 5, 3, 'rgba(60,40,5,.35)');
      g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(-13, -30, 0, -60 + Math.abs(i - 3) * 6); g.quadraticCurveTo(13, -30, 0, 12); g.fillStyle = thang(g, 0, 12, 0, -60, [[0, '#d98a3c'], [.4, '#f7d79a'], [.78, '#fff6da'], [1, '#8cb53c']]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(70,110,20,.85)'; g.lineWidth = 2.2; g.stroke(); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -34); g.strokeStyle = 'rgba(180,105,40,.6)'; g.lineWidth = 1.3; g.stroke(); g.restore();
    }
    // lá cuộn thân tổ sâu
    bong(g, 10, 6); g.beginPath(); g.moveTo(-19, 46); g.quadraticCurveTo(-25, -12, -15, -68); g.quadraticCurveTo(0, -77, 15, -68); g.quadraticCurveTo(25, -12, 19, 46); g.quadraticCurveTo(0, 56, -19, 46); g.closePath();
    g.fillStyle = thang(g, -22, 0, 22, 0, [[0, p.la[0][2]], [.4, p.la[1][0]], [.62, p.la[0][1]], [1, p.la[0][2]]]); g.fill(); tat(g);
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-18, -46 + i * 15); g.quadraticCurveTo(0, -32 + i * 15, 18, -56 + i * 15); g.strokeStyle = p.gan + '.5)'; g.lineWidth = 1.2; g.stroke(); }
    bauDuc(g, 0, -69, 14, 5.5, '#2f5a14'); bauDuc(g, 0, -70, 9, 3.4, '#f4e8c4');
    // cánh hồng đỏ gài làm mỏ
    g.save(); g.translate(0, 12); for (let i = -1; i <= 1; i++) { g.save(); g.rotate(i * .8); bong(g, 4, 2); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-17, -2, -12, -22, 0, -18); g.bezierCurveTo(12, -22, 17, -2, 0, 8); g.fillStyle = thang(g, 0, 8, 0, -22, [[0, '#8f1410'], [1, '#e4553a']]); g.fill(); tat(g); g.restore(); } tron(g, 0, 3, 3.4, '#f7d27a'); g.restore();
    g.restore();
  }

  /* ---------- Đồng chạm ---------- */
  const kimNgang = (g, p, x0, x1) => thang(g, x0, 0, x1, 0, [[0, p.dong[3]], [.1, p.dong[2]], [.27, p.dong[0]], [.4, p.dong[1]], [.66, p.dong[2]], [.8, p.dong[1]], [1, p.dong[3]]]);
  const sonNgang = (g, p, x0, x1) => thang(g, x0, 0, x1, 0, [[0, p.son[3]], [.14, p.son[2]], [.3, p.son[0]], [.44, p.son[1]], [.72, p.son[2]], [1, p.son[3]]]);
  function hatDong(g, p, x, y, r) { tron(g, x, y + r * .35, r, 'rgba(50,30,0,.45)'); tron(g, x, y, r, toa(g, x - r * .35, y - r * .4, 0, r * 1.3, [[0, p.dong[0]], [.5, p.dong[1]], [1, p.dong[3]]])); }
  // lá nhỏ khảm/vẽ nhũ trên thân sơn
  function laNhu(g, p, x, y, goc, dai, ep = 1) {
    g.save(); g.translate(x, y); g.scale(ep, 1); g.rotate(goc);
    duongLa(g, dai, dai * .8, 0); g.fillStyle = thang(g, -dai * .4, -dai, dai * .4, 0, [[0, p.hoaVan[0]], [.5, p.hoaVan[1]], [1, p.hoaVan[2]]]); bong(g, 2, 1.4, 'rgba(0,0,0,.45)'); g.fill(); tat(g);
    g.strokeStyle = p.son[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -dai * .06); g.lineTo(0, -dai * .92); for (const s of [-1, 1]) { g.moveTo(0, -dai * .1); g.quadraticCurveTo(s * dai * .36, -dai * .24, s * dai * .08, -dai * .76); for (let i = 1; i < 5; i++) { g.moveTo(0, -dai * i * .16); g.lineTo(s * dai * .22, -dai * (i * .16 + .1)); } } g.stroke();
    g.restore();
  }
  // vòng quanh thân trụ: góc a (0 = chính diện), độ cao y tại mép giữa
  const vongX = (a, rx) => 450 + Math.sin(a) * rx;
  const vongY = (a, y, ry) => y + Math.cos(a) * ry;
  function daiDong(g, p, y, h, rx, ry) {
    g.beginPath(); g.ellipse(450, y, rx, ry, 0, 0, Math.PI); g.ellipse(450, y + h, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = kimNgang(g, p, 450 - rx, 450 + rx); bong(g, 6, 3, 'rgba(0,0,0,.35)'); g.fill(); tat(g);
    for (const [d, m, w] of [[1.5, p.dong[0], 1.6], [h - 1.5, p.dong[3], 2], [h * .22, p.dong[3], 1], [h * .78, p.dong[0], 1]]) { g.beginPath(); g.ellipse(450, y + d, rx, ry, 0, 0, Math.PI); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    for (let a = -1.5; a <= 1.5; a += .075) { const x = vongX(a, rx), yy = vongY(a, y + h / 2, ry), e = Math.cos(a); g.save(); g.translate(x, yy); g.scale(Math.max(.2, e), 1); g.strokeStyle = p.dong[3]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-3, -h * .34, 0, 0); g.quadraticCurveTo(3, h * .34, 9, 0); g.stroke(); tron(g, 0, -h * .02, 2.3, p.dong[0]); tron(g, 11, 1, 1.4, p.dong[3]); g.restore(); }
  }

  /* ---------- Cơi trầu: mâm đồng chân quỳ, thân sơn, lòng đầy trầu cau ---------- */
  function veThan(g, p) {
    g.save(); g.translate(450, 708); g.scale(1, .16); tron(g, 0, 0, 380, toa(g, 0, 0, 60, 380, [[0, 'rgba(20,30,5,.5)'], [.6, 'rgba(20,30,5,.24)'], [1, 'rgba(20,30,5,0)']])); g.restore();
    // chân mâm
    const chan = () => { g.beginPath(); g.moveTo(262, 612); g.bezierCurveTo(310, 640, 300, 660, 226, 686); g.ellipse(450, 686, 224, 42, 0, Math.PI, 0, true); g.bezierCurveTo(600, 660, 590, 640, 638, 612); g.closePath(); };
    chan(); g.fillStyle = kimNgang(g, p, 226, 674); g.fill();
    g.save(); chan(); g.clip(); for (let a = -1.45; a < 1.5; a += .2) { const x = vongX(a, 196); g.beginPath(); g.ellipse(x, vongY(a, 656, 34), 15 * Math.cos(a) + 3, 22, 0, 0, TAU); g.fillStyle = 'rgba(60,35,0,.62)'; g.fill(); g.strokeStyle = p.dong[0]; g.lineWidth = 1.6; g.stroke(); tron(g, x, vongY(a, 656, 34), 3.4, p.dong[1]); } g.restore();
    g.beginPath(); g.ellipse(450, 686, 224, 42, 0, 0, Math.PI); g.strokeStyle = p.dong[0]; g.lineWidth = 3; g.stroke();
    // đĩa mâm
    bong(g, 18, 12, 'rgba(20,25,0,.45)'); bauDuc(g, 450, 602, 418, 94, kimNgang(g, p, 32, 868)); tat(g);
    bauDuc(g, 450, 590, 418, 94, thang(g, 120, 500, 760, 690, [[0, p.dong[2]], [.35, p.dong[0]], [.6, p.dong[1]], [1, p.dong[2]]]));
    for (const [rx, ry, m, w] of [[406, 90, p.dong[3], 2], [402, 89, p.dong[0], 1.5], [372, 80, p.dong[3], 3], [368, 79, p.dong[0], 1.4], [326, 66, p.dong[3], 1.2]]) { g.beginPath(); g.ellipse(450, 590, rx, ry, 0, 0, TAU); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    for (let i = 0; i < 110; i++) { const a = i / 110 * TAU; hatDong(g, p, 450 + Math.cos(a) * 389, 590 + Math.sin(a) * 85, 4.2); }
    for (let i = 0; i < 700; i++) { const a = rnd(TAU), d = rnd(.72, .93); tron(g, 450 + Math.cos(a) * 372 * d, 590 + Math.sin(a) * 80 * d, rnd(.5, 1.5), rnd() < .5 ? 'rgba(255,248,205,.7)' : 'rgba(90,55,5,.45)'); }
    g.save(); g.translate(450, 596); g.scale(1, .24); tron(g, 0, 0, 360, toa(g, 0, 0, 240, 360, [[0, 'rgba(45,28,0,.55)'], [1, 'rgba(45,28,0,0)']])); g.restore();
    // thân cơi
    const than = () => { g.beginPath(); g.moveTo(120, 362); g.bezierCurveTo(100, 440, 118, 505, 160, 538); g.ellipse(450, 538, 290, 76, 0, Math.PI, 0, true); g.bezierCurveTo(782, 505, 800, 440, 780, 362); g.closePath(); };
    bong(g, 22, 12, 'rgba(20,20,0,.5)'); than(); g.fillStyle = sonNgang(g, p, 106, 794); g.fill(); tat(g);
    g.save(); than(); g.clip();
    g.fillStyle = thang(g, 0, 360, 0, 615, [[0, 'rgba(255,255,255,.12)'], [.55, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.42)']]); g.fillRect(0, 300, 900, 340);
    // dây trầu vẽ nhũ uốn quanh thân
    g.beginPath(); for (let a = -1.55; a <= 1.55; a += .03) g.lineTo(vongX(a, 322), vongY(a, 438 + Math.sin(a * 6.2) * 17, 80)); g.strokeStyle = p.hoaVan[1]; g.lineWidth = 3; g.stroke();
    for (let i = -6; i <= 6; i++) { const a = i * .235 + .03, s = i % 2 ? 1 : -1, e = Math.max(.24, Math.cos(a)), x = vongX(a, 322), y = vongY(a, 438 + Math.sin(a * 6.2) * 17, 80); laNhu(g, p, x, y, s > 0 ? rnd(.2, .8) + 2.4 : rnd(-.7, .5), rnd(36, 46), e); g.strokeStyle = p.hoaVan[1]; g.lineWidth = 1.3; g.beginPath(); for (let t = 0; t < 8; t += .25) g.lineTo(x + (t * 3 + Math.cos(t) * (9 - t)) * e * -s, y - s * 6 + Math.sin(t) * (9 - t)); g.stroke(); for (let k = 0; k < 3; k++) tron(g, x + rnd(-34, 34) * e, y + rnd(-30, 30), rnd(2, 3.6), p.hoaVan[0]); }
    for (let i = 0; i < 900; i++) { const a = rnd(-1.55, 1.55); tron(g, vongX(a, 330), vongY(a, rnd(380, 530), 80), rnd(.4, 1.2), p.vet + rnd(.12, .5) + ')'); }
    for (const [x, w, al] of [[226, 22, .3], [262, 7, .4], [668, 10, .16]]) { g.fillStyle = thang(g, x - w, 0, x + w, 0, [[0, 'rgba(255,255,255,0)'], [.5, `rgba(255,255,255,${al})`], [1, 'rgba(255,255,255,0)']]); g.fillRect(x - w, 340, w * 2, 290); }
    g.restore();
    daiDong(g, p, 366, 26, 331, 85);
    daiDong(g, p, 508, 32, 298, 77);
    // lòng cơi
    bauDuc(g, 450, 360, 334, 87, kimNgang(g, p, 116, 784));
    bauDuc(g, 450, 358, 316, 78, thang(g, 0, 280, 0, 440, [[0, p.son[3]], [.5, p.son[2]], [1, p.son[1]]]));
    g.save(); g.beginPath(); g.ellipse(450, 358, 316, 78, 0, 0, TAU); g.clip(); for (let i = 0; i < 26; i++) la(g, p, rnd(160, 740), rnd(320, 450), rnd(-1.6, 1.6), rnd(70, 112), undefined, { cuong: false }); g.restore();
    // trầu têm xếp thành vòm
    for (const [x, y, co, a] of [[300, 330, .6, -.42], [600, 330, .6, .42], [372, 318, .72, -.2], [528, 318, .72, .2], [450, 312, .8, 0]]) tem(g, p, x, y, co, a);
    for (let i = 0; i < 12; i++) { const t = i / 11; qua(g, p, 205 + t * 490 + rnd(-8, 8), 368 + Math.sin(t * Math.PI) * 24 + rnd(-6, 6), rnd(24, 29), rnd(-.9, .9)); }
    for (const [x, y, co, a] of [[250, 372, .42, -.8], [650, 372, .42, .8]]) tem(g, p, x, y, co, a);
    // mép trước phủ lên đồ trong lòng
    g.beginPath(); g.ellipse(450, 360, 334, 87, 0, 0, Math.PI); g.ellipse(450, 358, 316, 74, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = kimNgang(g, p, 116, 784); bong(g, 8, -3, 'rgba(0,0,0,.45)'); g.fill(); tat(g);
    g.beginPath(); g.ellipse(450, 359, 332, 85, 0, 0, Math.PI); g.strokeStyle = p.dong[0]; g.lineWidth = 2; g.stroke();
    for (let a = -1.52; a <= 1.52; a += .062) hatDong(g, p, vongX(a, 325), vongY(a, 359, 80), 2.8 + Math.cos(a));
  }

  /* ---------- Nắp cơi: vòm sơn, đai đồng, núm hoa, chữ hỷ ---------- */
  function veNap(g, p) {
    const vom = () => { g.beginPath(); g.moveTo(108, 356); g.bezierCurveTo(108, 212, 258, 118, 450, 116); g.bezierCurveTo(642, 118, 792, 212, 792, 356); g.ellipse(450, 356, 342, 90, 0, 0, Math.PI); g.closePath(); };
    bong(g, 24, 14, 'rgba(15,20,0,.45)'); vom(); g.fillStyle = sonNgang(g, p, 108, 792); g.fill(); tat(g);
    g.save(); vom(); g.clip();
    g.fillStyle = toa(g, 305, 210, 5, 290, [[0, 'rgba(255,255,255,.4)'], [.35, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 900, 460);
    g.fillStyle = thang(g, 0, 280, 0, 450, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]); g.fillRect(0, 280, 900, 180);
    // nan đồng chia múi
    for (const a of [-1.28, -.66, .66, 1.28]) { g.beginPath(); g.moveTo(450 + Math.sin(a) * 26, 122); g.bezierCurveTo(450 + Math.sin(a) * 210, 132, vongX(a, 350), 235, vongX(a, 342), vongY(a, 356, 90)); g.strokeStyle = p.dong[3]; g.lineWidth = 8; g.stroke(); g.strokeStyle = p.dong[1]; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = p.dong[0]; g.lineWidth = 1.2; g.stroke(); }
    // lá trầu nhũ trong từng múi
    for (const s of [-1, 1]) { for (const [dx, y, a, d, e] of [[170, 300, .9, 76, 1], [145, 235, .35, 52, 1], [222, 356, 1.5, 54, .85], [272, 290, .5, 52, .62], [105, 368, 1.25, 44, 1], [318, 352, .2, 40, .38], [96, 188, .8, 34, .9]]) laNhu(g, p, 450 + s * dx, y, s * a, d, e); g.strokeStyle = p.hoaVan[1]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(450 + s * 80, 392); g.bezierCurveTo(450 + s * 180, 330, 450 + s * 150, 230, 450 + s * 84, 168); g.stroke(); g.beginPath(); g.moveTo(450 + s * 170, 300); g.quadraticCurveTo(450 + s * 250, 300, 450 + s * 300, 372); g.stroke(); }
    for (let i = 0; i < 1100; i++) tron(g, rnd(110, 790), rnd(120, 440), rnd(.4, 1.3), p.vet + rnd(.1, .5) + ')');
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1; tron(g, 450 + s * rnd(80, 320), rnd(190, 400), rnd(1.6, 3.2), p.hoaVan[i % 3]); }
    g.restore();
    // đai miệng nắp
    daiDong(g, p, 356, 46, 345, 90);
    for (let a = -1.5; a <= 1.5; a += .058) { hatDong(g, p, vongX(a, 347), vongY(a, 357, 91), 2 + Math.cos(a) * 2.2); hatDong(g, p, vongX(a, 347), vongY(a, 402, 91), 1.6 + Math.cos(a) * 1.8); }
    g.beginPath(); g.ellipse(450, 148, 108, 21, 0, 0, TAU); g.strokeStyle = p.dong[1]; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; hatDong(g, p, 450 + Math.cos(a) * 124, 150 + Math.sin(a) * 25, 2.6); }
    // núm: đế hoa cánh đồng, hạt tròn
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(450, 128); g.scale(1, .36); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(46, -30, 82, 0); g.quadraticCurveTo(46, 30, 0, 0); g.fillStyle = thang(g, 0, 0, 82, 0, [[0, p.dong[3]], [.6, p.dong[1]], [1, p.dong[0]]]); bong(g, 5, 3); g.fill(); tat(g); g.restore(); }
    bauDuc(g, 450, 112, 30, 12, kimNgang(g, p, 420, 480)); g.fillStyle = kimNgang(g, p, 436, 464); g.fillRect(438, 90, 24, 22);
    bong(g, 8, 5); tron(g, 450, 70, 34, toa(g, 438, 56, 2, 44, [[0, '#fffdf0'], [.3, p.dong[0]], [.65, p.dong[2]], [1, p.dong[3]]])); tat(g);
    for (const r of [-14, 0, 14]) { g.beginPath(); g.ellipse(450, 70 + r, Math.sqrt(34 * 34 - r * r), 7, 0, 0, Math.PI); g.strokeStyle = 'rgba(100,65,5,.55)'; g.lineWidth = 1.2; g.stroke(); } tron(g, 450, 33, 7, p.dong[1]);
    // chữ hỷ trên giấy dán mặt trước
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.save(); g.translate(450, 304); g.rotate(a); g.beginPath(); g.moveTo(56, -9); g.lineTo(i % 2 ? 80 : 94, 0); g.lineTo(56, 9); g.fillStyle = p.dong[i % 2 ? 2 : 1]; g.fill(); g.restore(); }
    hy(g, p, 450, 304, 62);
  }

  /* ---------- Bình vôi: bụng tròn men, quai cong, dây trầu vẽ ---------- */
  function veVoi(g, p) {
    g.save(); g.translate(210, 468); g.scale(1, .2); tron(g, 0, 0, 180, toa(g, 0, 0, 30, 180, [[0, 'rgba(20,30,5,.5)'], [1, 'rgba(20,30,5,0)']])); g.restore();
    // quai
    for (const [w, m] of [[30, p.dong[3]], [23, p.dong[2]], [12, p.dong[1]], [3, p.dong[0]]]) { g.beginPath(); g.moveTo(96, 220); g.bezierCurveTo(70, 20, 350, 20, 324, 220); g.strokeStyle = m; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
    for (let i = 1; i < 12; i++) { const t = i / 12, u = 1 - t; const x = u * u * u * 96 + 3 * u * u * t * 70 + 3 * u * t * t * 350 + t * t * t * 324, y = u * u * u * 220 + (3 * u * u * t + 3 * u * t * t) * 20 + t * t * t * 220; g.save(); g.translate(x, y); g.rotate((t - .5) * 2.7); g.fillStyle = p.dong[3]; g.fillRect(-3, -13, 3, 26); g.fillStyle = p.dong[0]; g.fillRect(0, -13, 2, 26); g.restore(); }
    const than = () => { g.beginPath(); g.moveTo(150, 168); g.bezierCurveTo(20, 215, 20, 440, 150, 458); g.quadraticCurveTo(210, 470, 270, 458); g.bezierCurveTo(400, 440, 400, 215, 270, 168); g.closePath(); };
    bong(g, 18, 10); than(); g.fillStyle = toa(g, 140, 245, 8, 260, [[0, p.voi[0]], [.5, p.voi[1]], [1, p.voi[2]]]); g.fill(); tat(g);
    g.save(); than(); g.clip();
    for (let i = 0; i < 700; i++) tron(g, rnd(40, 380), rnd(170, 465), rnd(.4, 1.1), `rgba(110,100,60,${rnd(.08, .28)})`);
    g.strokeStyle = p.veVoi; g.lineWidth = 3.4; g.beginPath(); for (let x = 30; x <= 390; x += 6) g.lineTo(x, 318 + Math.sin(x / 34) * 21 + (x - 210) ** 2 / -1500); g.stroke();
    for (let i = 0; i < 9; i++) { const x = 58 + i * 38, y = 318 + Math.sin(x / 34) * 21 + (x - 210) ** 2 / -1500, s = i % 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(s > 0 ? 2.7 : .35); duongLa(g, 44, 34, 0); g.fillStyle = p.veVoi; g.fill(); g.strokeStyle = p.voi[0]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -40); g.moveTo(0, -6); g.quadraticCurveTo(13, -14, 3, -32); g.moveTo(0, -6); g.quadraticCurveTo(-13, -14, -3, -32); g.stroke(); g.restore(); }
    for (const y of [222, 408]) for (const [d, w] of [[0, 4], [9, 1.5]]) { g.beginPath(); g.ellipse(210, y - 22 + d, 175, 30, 0, .05, Math.PI - .05); g.strokeStyle = p.veVoi; g.lineWidth = w; g.stroke(); }
    for (let x = 62; x < 360; x += 17) { tron(g, x, 424 + Math.sin((x - 35) / 350 * Math.PI) * 18, 3, p.veVoi); }
    g.save(); g.translate(128, 262); g.rotate(.5); g.scale(.34, 1); tron(g, 0, 0, 80, toa(g, 0, 0, 0, 80, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']])); g.restore();
    g.restore();
    // cổ đồng và miệng vôi
    bauDuc(g, 210, 172, 66, 18, kimNgang(g, p, 144, 276)); g.fillStyle = kimNgang(g, p, 158, 262); g.fillRect(158, 146, 104, 28); bauDuc(g, 210, 146, 58, 16, kimNgang(g, p, 152, 268)); bauDuc(g, 210, 145, 40, 10, '#6b5a2a');
    for (let i = 0; i < 70; i++) tron(g, 210 + rnd(-34, 34), 142 + rnd(-9, 6) - rnd(8), rnd(4, 9), toa(g, 205, 132, 0, 60, [[0, '#ffffff'], [1, '#dcd8c8']]));
    for (let i = 0; i < 13; i++) hatDong(g, p, 150 + i * 10, 178 + Math.sin(i / 12 * Math.PI) * 12, 4);
    // chìa vôi
    g.lineCap = 'round'; g.strokeStyle = p.dong[3]; g.lineWidth = 8; g.beginPath(); g.moveTo(216, 138); g.lineTo(296, 64); g.stroke(); g.strokeStyle = p.dong[1]; g.lineWidth = 4; g.stroke(); tron(g, 301, 59, 10, p.dong[1]); tron(g, 298, 56, 4, p.dong[0]);
    la(g, p, 96, 460, -1.25, 100); la(g, p, 300, 456, 1.62, 92); nu(g, p, 318, 440, 8, 1); nu(g, p, 130, 466, 7, 2);
  }

  /* ---------- Hoạ tiết ghép ---------- */
  function veGoc(g, p) {
    g.scale(.8, .8);
    tauCau(g, p, -20, 20, .44, 540); tauCau(g, p, -10, 40, 1.14, 480); tauCau(g, p, 0, -10, .06, 430);
    hoaCau(g, p, 40, 62, 2.2, 300, 11);
    for (const [x, y, a, d] of [[96, 92, 2.0, 190], [110, 80, 1.35, 160], [92, 108, 2.9, 150], [150, 96, 2.35, 130]]) la(g, p, x, y, a, d);
    for (const [x, y, r] of [[96, 86, 30], [138, 76, 27], [90, 132, 26], [136, 124, 31], [176, 112, 24], [122, 166, 23]]) qua(g, p, x, y, r, -.65 + rnd(-.3, .3));
    for (let i = 0; i < 16; i++) nu(g, p, rnd(40, 280), rnd(40, 240), rnd(5, 9), rnd(TAU));
  }
  function veDay(g, p) {
    const y = t => 168 - Math.sin(t * Math.PI) * 58;
    for (let i = 0; i <= 18; i++) { const t = i / 18, x = 60 + t * 780, s = t < .5 ? -1 : 1; la(g, p, x, y(t) + 12, s * (1.25 + rnd(-.45, .45)), rnd(66, 96)); if (i % 2) la(g, p, x, y(t) - 6, s * rnd(.2, .9), rnd(52, 76)); }
    hoaCau(g, p, 450, 128, -1.15, 190, 7); hoaCau(g, p, 450, 128, 1.15, 190, 7);
    for (let i = 1; i < 12; i++) { const t = i / 12, x = 60 + t * 780; if (Math.abs(t - .5) < .14) continue; qua(g, p, x, y(t) + 8, 15 + Math.sin(t * Math.PI) * 7, rnd(-.7, .7)); nu(g, p, x + 30, y(t) - 10, 8, rnd(TAU)); }
    tem(g, p, 450, 128, .92);
  }
  function veTem(g, p) { la(g, p, 200, 280, -1.05, 150); la(g, p, 200, 280, 1.05, 150); hoaCau(g, p, 200, 260, 0, 200, 7); tem(g, p, 200, 215, 1.3); }

  /* ---------- Vòng đồng chạm quanh ảnh (lòng trong suốt, bán kính 300/700) ---------- */
  function veVong(g, p) {
    const vanh = (R, r, mau) => { g.beginPath(); g.arc(350, 350, R, 0, TAU); g.arc(350, 350, r, 0, TAU, true); g.fillStyle = mau; g.fill(); };
    const kim = thang(g, 90, 60, 610, 650, [[0, p.dong[0]], [.22, p.dong[1]], [.42, p.dong[2]], [.55, p.dong[0]], [.72, p.dong[1]], [1, p.dong[3]]]);
    bong(g, 14, 7, 'rgba(15,25,0,.45)');
    g.beginPath(); for (let i = 0; i <= 480; i++) { const a = i / 480 * TAU, d = 334 + Math.abs(Math.sin(a * 20)) * 13; g.lineTo(350 + Math.cos(a) * d, 350 + Math.sin(a) * d); } g.moveTo(650, 350); g.arc(350, 350, 300, 0, TAU, true); g.fillStyle = kim; g.fill('evenodd'); tat(g);
    vanh(330, 324, p.dong[3]); vanh(323, 321, p.dong[0]); vanh(310, 300, thang(g, 600, 650, 100, 50, [[0, p.dong[0]], [.5, p.dong[2]], [1, p.dong[3]]]));
    for (let i = 0; i < 118; i++) { const a = i / 118 * TAU; hatDong(g, p, 350 + Math.cos(a) * 316.5, 350 + Math.sin(a) * 316.5, 4.4); }
    for (let i = 0; i < 40; i++) { const a = (i + .5) / 40 * TAU, x = 350 + Math.cos(a) * 335, y = 350 + Math.sin(a) * 335; hatDong(g, p, x, y, 3.4); }
    for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; g.save(); g.translate(350, 350); g.rotate(a); g.strokeStyle = p.dong[3]; g.lineWidth = 1.1; g.beginPath(); g.arc(327, 0, 5, -1.4, 1.4); g.stroke(); g.restore(); }
  }

  /* ---------- Khung chân dung búp lá: viền đồng chạm, lòng trong suốt ---------- */
  // Khung 800×1000; lòng khung trùng clip-path .tc-long trong theme.css
  const bup = (g, no) => { g.moveTo(70 - no, 940 + no); g.lineTo(70 - no, 440); g.bezierCurveTo(70 - no, 235 - no, 300 - no * .5, 215 - no, 400, 62 - no * 1.5); g.bezierCurveTo(500 + no * .5, 215 - no, 730 + no, 235 - no, 730 + no, 440); g.lineTo(730 + no, 940 + no); g.closePath(); };
  function veKhung(g, p) {
    const kim = thang(g, 40, 40, 760, 980, [[0, p.dong[0]], [.2, p.dong[1]], [.4, p.dong[2]], [.55, p.dong[0]], [.74, p.dong[1]], [1, p.dong[3]]]);
    bong(g, 24, 14, 'rgba(10,20,0,.45)'); g.beginPath(); bup(g, 34); bup(g, 0); g.fillStyle = kim; g.fill('evenodd'); tat(g);
    for (const [no, m, w] of [[32, p.dong[3], 2.5], [29, p.dong[0], 2], [8, p.dong[3], 3], [4, p.dong[0], 2], [0, p.dong[3], 2.5]]) { g.beginPath(); bup(g, no); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    g.beginPath(); bup(g, 19); g.setLineDash([.1, 17]); g.lineCap = 'round'; g.strokeStyle = p.dong[3]; g.lineWidth = 11; g.stroke(); g.save(); g.translate(0, -1.6); g.beginPath(); bup(g, 19); g.strokeStyle = p.dong[0]; g.lineWidth = 7; g.stroke(); g.restore(); g.setLineDash([]);
    g.beginPath(); bup(g, 50); g.strokeStyle = p.dong[2]; g.lineWidth = 3; g.stroke();
    // búp đỉnh khung
    for (const s of [-1, 1]) la(g, p, 400, 56, s * 1.25, 82); hoaCau(g, p, 400, 50, 0, 46, 7); qua(g, p, 378, 54, 17, -.5); qua(g, p, 422, 54, 17, .5); qua(g, p, 400, 64, 19, 0);
    // chùm trầu cau hai góc dưới
    for (const s of [-1, 1]) {
      g.save(); g.translate(400 + s * 318, 915); g.scale(-s, 1);
      hoaCau(g, p, 10, 10, -.35, 210, 8); hoaCau(g, p, 20, 20, 1.45, 180, 6);
      for (const [x, y, a, d] of [[10, 0, -.7, 144], [18, 10, .45, 122], [20, 20, 1.55, 146], [0, 6, -1.7, 90], [24, 24, 2.3, 70]]) la(g, p, x, y, a, d);
      if (s < 0) { for (const [x, y, r] of [[14, -2, 25], [52, 12, 27], [26, 36, 24], [76, 38, 21], [-14, 24, 22]]) qua(g, p, x, y, r, rnd(-.8, .8)); } else tem(g, p, 36, 0, .68, .35);
      for (let i = 0; i < 7; i++) nu(g, p, rnd(-10, 140), rnd(-30, 55), rnd(6, 10), rnd(TAU));
      g.restore();
    }
  }

  /* ---------- Hoạ tiết nền: lá trầu nét đồng xếp ô, và vân giấy dó ---------- */
  function veNen(g) {
    g.strokeStyle = '#d9b464'; g.lineWidth = 1.3;
    for (let hx = -1; hx <= 4; hx++) for (let hy2 = -1; hy2 <= 4; hy2++) {
      const x = hx * 160 + (Math.abs(hy2) % 2 ? 80 : 0), y = hy2 * 120 + 100;
      g.save(); g.translate(x, y); duongLa(g, 76, 62, 0); g.stroke(); g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -72); for (const s of [-1, 1]) { g.moveTo(0, -6); g.bezierCurveTo(s * 24, -10, s * 24, -42, s * 3, -62); g.moveTo(0, -6); g.bezierCurveTo(s * 12, -14, s * 12, -30, s * 2, -46); } g.moveTo(0, -4); g.quadraticCurveTo(2, 10, 9, 17); g.stroke();
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(80, -38, 4 + i * 6, 0, TAU); if (i % 2) g.stroke(); } tron(g, 80, -38, 2.4, '#d9b464'); tron(g, 80, -92, 2, '#d9b464'); tron(g, 40, -76, 1.5, '#d9b464'); tron(g, 120, -2, 1.5, '#d9b464'); g.restore();
    }
  }
  function veGiay(g) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 300);
    for (let i = 0; i < 2200; i++) { g.fillStyle = chon(['rgba(150,135,70,.16)', 'rgba(180,165,100,.18)', 'rgba(100,110,60,.1)']); g.fillRect(rnd(300), rnd(300), rnd(.5, 1.8), rnd(.5, 1.5)); }
    for (let i = 0; i < 170; i++) { const x = rnd(300), y = rnd(300); g.strokeStyle = `rgba(150,145,80,${rnd(.08, .24)})`; g.lineWidth = rnd(.4, 1.1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-14, 14), y + rnd(-14, 14), x + rnd(-22, 22), y + rnd(-22, 22)); g.stroke(); }
  }

  /* ---------- Cây cau trong truyện: thân, ngọn, dây trầu quấn, gốc cau tựa đá vôi ---------- */
  // Vẽ thân thẳng đứng tâm x, bề ngang w, từ y0 tới y1; sẹo lá theo danh sách y
  function thanCau(g, p, x, y0, y1, w, seo, w1 = w) {
    const than = () => { g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.lineTo(x + w1 / 2, y1); g.lineTo(x - w1 / 2, y1); g.closePath(); };
    than(); g.fillStyle = thang(g, x - w / 2, 0, x + w / 2, 0, [[0, p.than[3]], [.12, p.than[2]], [.36, p.than[0]], [.55, p.than[1]], [.84, p.than[2]], [1, p.than[3]]]); g.fill();
    g.save(); than(); g.clip();
    for (let i = 0; i < (y1 - y0) * .5; i++) { const px = x + rnd(-.5, .5) * w1, py = rnd(y0, y1); g.strokeStyle = rnd() < .5 ? `rgba(250,255,225,${rnd(.12, .34)})` : `rgba(30,40,12,${rnd(.1, .28)})`; g.lineWidth = rnd(.5, 1.3); g.beginPath(); g.moveTo(px, py); g.lineTo(px + rnd(-1.5, 1.5), py + rnd(5, 24)); g.stroke(); }
    for (let i = 0; i < (y1 - y0) * .09; i++) { const px = x + rnd(-.5, .5) * w1, py = rnd(y0 + 8, y1 - 8); bauDuc(g, px, py, rnd(2, 9), rnd(1.5, 5), `rgba(${rnd() < .5 ? '238,244,215' : '90,105,50'},${rnd(.14, .34)})`); }
    for (const y of seo) {
      const v = w * .13;
      for (const [d, m, lw] of [[0, 'rgba(35,40,10,.58)', 4.2], [3.6, 'rgba(255,252,220,.66)', 2.2], [-3.4, 'rgba(40,48,14,.28)', 1.6], [9, 'rgba(40,48,14,.18)', 1]]) { g.beginPath(); g.moveTo(x - w1 * .6, y + d - v); g.quadraticCurveTo(x, y + d + v * 1.5, x + w1 * .6, y + d - v); g.strokeStyle = m; g.lineWidth = lw; g.stroke(); }
    }
    g.restore();
  }
  // Lặp liền mạch theo chiều dọc: vẽ ba lần cùng một dãy số ngẫu nhiên
  const lapDoc = (g, H, f) => { const s = seed; for (const d of [-H, 0, H]) { seed = s; g.save(); g.translate(0, d); f(); g.restore(); } };
  function veTru(g, p) { lapDoc(g, 600, () => thanCau(g, p, 60, -1, 601, 100, [34, 106, 190, 262, 340, 428, 500, 566])); }

  // Dây trầu quấn thân: tâm thân x = 160, nửa bề ngang 50; đoạn vòng ra sau thân thì khuất
  function veLeo(g, p) {
    const H = 720;
    lapDoc(g, H, () => {
      const day = (pha, bien, w) => {
        const pt = y => [160 + Math.sin(y / 360 * TAU + pha) * bien + Math.sin(y / 90 * TAU) * 3, y];
        const sau = y => Math.cos(y / 360 * TAU + pha) < 0 && Math.abs(pt(y)[0] - 160) < 50;
        for (const [lw, m, dx] of [[w + 3, 'rgba(20,38,6,.5)', 1.5], [w, p.la[2][1], 0], [w * .34, p.gan + '.8)', -w * .18]]) { g.strokeStyle = m; g.lineWidth = lw; g.lineCap = 'round'; for (let y = -6; y < H + 4; y += 6) { if (sau(y + 3)) continue; g.beginPath(); g.moveTo(pt(y)[0] + dx, y); g.lineTo(pt(y + 6.6)[0] + dx, y + 6.6); g.stroke(); } }
        return { pt, sau };
      };
      const phu = day(2.5, 56, 4);
      const chinh = day(0, 64, 8);
      for (const [d, buoc, co] of [[chinh, 62, 1], [phu, 118, .74]]) for (let y = 20; y < H; y += buoc) {
        const yy = y + rnd(-10, 10); if (d.sau(yy)) continue;
        const [x] = d.pt(yy); const s = Math.abs(x - 160) < 24 ? (rnd() < .5 ? -1 : 1) : Math.sign(x - 160);
        const dai = rnd(58, 82) * co;
        g.strokeStyle = p.la[2][1]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + s * 18, yy - 6, x + s * 25, yy + 9); g.stroke();
        la(g, p, x + s * 26, yy + 11, s * rnd(1.9, 2.7), dai, dai * .8, { cuong: false });
        if (rnd() < .5) { g.strokeStyle = p.la[0][1]; g.lineWidth = 1.6; g.beginPath(); for (let t = 0; t < 10; t += .3) g.lineTo(x - s * (t * 4 + Math.cos(t) * (10 - t) * .8), yy + 18 + Math.sin(t) * (10 - t) * .8); g.stroke(); }
      }
    });
  }
  // Ngọn dây non đang mọc xuống
  function veMam(g, p) {
    g.strokeStyle = p.la[0][1]; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 0); g.bezierCurveTo(104, 40, 84, 60, 96, 96); g.stroke();
    la(g, p, 92, 40, -2.2, 62, 52); la(g, p, 100, 58, 2.15, 74, 60); la(g, p, 94, 92, -2.75, 46, 36); la(g, p, 97, 96, 3.0, 56, 42);
    g.strokeStyle = p.la[0][0]; g.lineWidth = 2.4; g.beginPath(); for (let t = 0; t < 12; t += .25) g.lineTo(96 + Math.sin(t) * (14 - t), 98 + t * 6 + Math.cos(t) * (10 - t * .8)); g.stroke();
    nu(g, p, 118, 44, 8, 1);
  }
  // Ngọn cau: tán lá xoè, bẹ xanh, buồng quả và mo hoa
  function veTan(g, p) {
    const x = 450;
    const tau = (s, goc, dai, y = 300) => { g.save(); g.translate(x, y); g.scale(s, 1); tauCau(g, p, 0, 0, goc, dai); g.restore(); };
    tau(1, -1.38, 255, 285); tau(-1, -1.2, 250, 285);
    tau(1, -.84, 345); tau(-1, -.78, 355);
    tau(1, -.3, 385, 316); tau(-1, -.24, 395, 322);
    hoaCau(g, p, x - 22, 392, -2.15, 190, 10); hoaCau(g, p, x + 22, 392, 2.2, 180, 10);
    tau(1, .16, 300, 344); tau(-1, .2, 290, 348);
    // bẹ xanh ôm thân
    const be = () => { g.beginPath(); g.moveTo(x - 38, 640); g.lineTo(x - 38, 470); g.bezierCurveTo(x - 56, 400, x - 28, 330, x - 6, 262); g.quadraticCurveTo(x, 246, x + 6, 262); g.bezierCurveTo(x + 28, 330, x + 56, 400, x + 38, 470); g.lineTo(x + 38, 640); g.closePath(); };
    bong(g, 16, 6); be(); g.fillStyle = thang(g, x - 48, 0, x + 48, 0, [[0, p.la[2][2]], [.3, p.la[0][0]], [.58, p.la[0][1]], [1, p.la[2][2]]]); g.fill(); tat(g);
    g.save(); be(); g.clip(); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * 3, 260); g.quadraticCurveTo(x + i * 15, 420, x + i * 8.5, 640); g.strokeStyle = p.gan + '.34)'; g.lineWidth = 1.3; g.stroke(); } g.restore();
    g.save(); g.beginPath(); g.rect(x - 60, 486, 120, 160); g.clip(); thanCau(g, p, x, 486, 641, 76, [504, 548, 596, 634]); g.restore();
    // hai buồng cau trĩu hai bên
    for (const s of [-1, 1]) {
      const goc = [x + s * 30, 478];
      const ds = []; for (let i = 0; i < 7; i++) ds.push([[goc[0], goc[1]], [goc[0] + s * (40 + i * 9), 452 + i * 8], [goc[0] + s * (22 + i * 15) + rnd(-8, 8), 540 + Math.sin(i / 6 * Math.PI) * 44 + rnd(-12, 12)]]);
      ds.forEach(d => nhanh(g, p, d, 4.5));
      const h = []; for (const [a, b, c] of ds) for (let k = 0; k < 4; k++) { const t = .55 + k * .15, u = 1 - t; h.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0] + rnd(-9, 9), u * u * a[1] + 2 * u * t * b[1] + t * t * c[1] + rnd(-5, 12), rnd(13, 18)]); }
      h.sort((a, b) => a[1] - b[1]).forEach(([a, b, r]) => qua(g, p, a, b, r, -s * .25 + rnd(-.2, .2)));
    }
  }
  // Gốc cau tựa tảng đá vôi, dây trầu ôm đá: hình ảnh ba người trong tích trầu cau
  function veGocDa(g, p) {
    const x = 110;
    g.save(); g.translate(340, 462); g.scale(1, .13); tron(g, 0, 0, 430, toa(g, 0, 0, 80, 430, [[0, 'rgba(30,40,10,.45)'], [1, 'rgba(30,40,10,0)']])); g.restore();
    thanCau(g, p, x, 0, 400, 67, [30, 92, 148, 214, 270, 330, 372], 80);
    // chân rễ loe
    g.beginPath(); g.moveTo(x - 40, 390); g.bezierCurveTo(x - 46, 430, x - 80, 448, x - 100, 470); g.quadraticCurveTo(x, 486, x + 100, 470); g.bezierCurveTo(x + 76, 448, x + 46, 430, x + 40, 390); g.closePath(); g.fillStyle = thang(g, x - 100, 0, x + 100, 0, [[0, p.than[3]], [.35, p.than[1]], [.6, p.than[2]], [1, p.than[3]]]); g.fill();
    for (let i = 0; i < 46; i++) { const a = rnd(-1, 1); g.beginPath(); g.moveTo(x + a * 34, rnd(394, 430)); g.quadraticCurveTo(x + a * 60, 448, x + a * rnd(70, 110), rnd(462, 478)); g.strokeStyle = i % 2 ? p.than[3] : p.than[0]; g.lineWidth = rnd(.8, 2.6); g.stroke(); }
    // tảng đá vôi nhiều mặt
    const dinh = [[150, 470], [166, 372], [214, 322], [244, 252], [318, 222], [372, 262], [436, 250], [486, 320], [556, 356], [586, 420], [612, 470]];
    const khoi = () => { g.beginPath(); dinh.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.quadraticCurveTo(380, 494, 150, 470); g.closePath(); };
    bong(g, 20, 8); khoi(); g.fillStyle = thang(g, 180, 220, 560, 480, [[0, '#fbfaf2'], [.4, '#d8d8c8'], [1, '#8d9182']]); g.fill(); tat(g);
    g.save(); khoi(); g.clip();
    const tam = [352, 352];
    for (let i = 0; i < dinh.length - 1; i++) { g.beginPath(); g.moveTo(...dinh[i]); g.lineTo(...dinh[i + 1]); g.lineTo(tam[0] + rnd(-40, 40), tam[1] + rnd(-26, 40)); g.closePath(); g.fillStyle = i % 2 ? `rgba(255,255,248,${rnd(.18, .55)})` : `rgba(96,102,84,${rnd(.1, .34)})`; g.fill(); }
    for (let i = 0; i < 2600; i++) tron(g, rnd(150, 612), rnd(222, 490), rnd(.4, 1.6), rnd() < .5 ? 'rgba(255,255,250,.55)' : 'rgba(80,84,66,.3)');
    for (let i = 0; i < 22; i++) { let a = rnd(180, 570), b = rnd(260, 440); g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 6; k++) { a += rnd(-12, 16); b += rnd(4, 20); g.lineTo(a, b); } g.strokeStyle = 'rgba(78,80,60,.42)'; g.lineWidth = rnd(.7, 1.8); g.stroke(); }
    for (let i = 0; i < 520; i++) tron(g, rnd(150, 612), 480 - rnd() ** 2 * 90, rnd(1, 4), `rgba(${rnd() < .5 ? '96,140,44' : '134,170,62'},${rnd(.3, .8)})`);
    g.restore();
    // dây trầu từ thân cau vắt qua đá
    const d = (a, b, c, e, n, co) => { for (const [lw, m] of [[8, 'rgba(20,38,6,.45)'], [5.5, p.la[2][1]], [1.6, p.gan + '.8)']]) { g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...e); g.strokeStyle = m; g.lineWidth = lw; g.stroke(); } for (let i = 1; i <= n; i++) { const t = i / (n + .4), u = 1 - t; const px = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0], py = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1]; const dai = rnd(46, 66) * co; la(g, p, px, py + 6, (i % 2 ? 1 : -1) * rnd(1.7, 2.9), dai, dai * .8); } };
    d([72, 30], [200, 90], [40, 190], [136, 280], 5, .95);
    d([136, 280], [220, 360], [240, 190], [330, 232], 5, 1);
    d([330, 232], [440, 250], [420, 360], [548, 372], 5, .92);
    d([120, 330], [170, 450], [300, 380], [420, 446], 5, .86);
    // cỏ và quả cau rụng
    for (let i = 0; i < 520; i++) { const a = rnd(20, 700), b = rnd(458, 490); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + rnd(-6, 6), b - rnd(8, 20), a + rnd(-14, 14), b - rnd(12, 34)); g.strokeStyle = chon(p.la[chon([0, 1, 2])]); g.lineWidth = rnd(1, 2.6); g.stroke(); }
    for (const [a, b] of [[640, 466], [668, 474], [622, 482], [226, 478]]) qua(g, p, a, b, 15, rnd(1.2, 1.9));
    for (let i = 0; i < 20; i++) nu(g, p, rnd(180, 700), rnd(454, 492), rnd(4, 7), rnd(TAU));
  }
  // Mo cau: nửa bẹ ôm nụ, tách ra khi hoa nở
  function veMo(g, p) {
    g.beginPath(); g.moveTo(60, 232); g.bezierCurveTo(6, 190, 4, 74, 58, 6); g.bezierCurveTo(52, 70, 70, 160, 60, 232); g.closePath();
    bong(g, 8, 4); g.fillStyle = thang(g, 10, 0, 66, 0, [[0, p.than[2]], [.35, p.cuong], [.7, p.than[0]], [1, p.than[1]]]); g.fill(); tat(g);
    for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(58, 228); g.quadraticCurveTo(14 + i * 6, 120, 57, 12); g.strokeStyle = i % 2 ? 'rgba(255,252,215,.5)' : 'rgba(80,90,30,.35)'; g.lineWidth = 1; g.stroke(); }
  }
  // Miếng trầu đang têm: lá trải, quết vôi, đặt cau
  function veTrai(g, p, buoc) {
    la(g, p, 180, 430, 0, 400, 316, { lech: 8 });
    if (buoc > 0) for (let i = 0; i < 150; i++) { const t = i / 150; bauDuc(g, 150 + t * 62 + rnd(-13, 13), 328 - t * 140 + Math.sin(t * 9) * 13 + rnd(-12, 12), rnd(7, 17), rnd(4, 9), `rgba(255,${chon([253, 248, 240])},${chon([246, 234, 224])},${rnd(.35, .75)})`, -.9); }
    if (buoc > 1) {
      for (const [x, y, a] of [[142, 256, -.5], [212, 292, .55]]) { g.save(); g.translate(x, y); g.rotate(a); bong(g, 10, 6); g.beginPath(); g.moveTo(-50, 0); g.quadraticCurveTo(0, -58, 50, 0); g.quadraticCurveTo(0, 18, -50, 0); g.fillStyle = '#6f9a2c'; g.fill(); tat(g); g.beginPath(); g.moveTo(-42, -2); g.quadraticCurveTo(0, -46, 42, -2); g.quadraticCurveTo(0, 9, -42, -2); g.fillStyle = toa(g, 0, -12, 3, 46, [[0, '#fff0cc'], [.6, '#f0c079'], [1, '#d98f48']]); g.fill(); for (let i = 0; i < 60; i++) tron(g, rnd(-30, 30), rnd(-24, 0), rnd(.8, 2.4), 'rgba(150,80,35,.45)'); g.restore(); }
      for (let i = 0; i < 26; i++) bauDuc(g, rnd(150, 230), rnd(180, 220), rnd(6, 16), 3, chon(['#a2602c', '#c07c3e', '#8a4a20']), rnd(-1.2, 1.2));
    }
  }

  const VIEC = { nen: [480, 480, veNen], giay: [300, 300, veGiay] };
  for (const [ten, p] of Object.entries(MAU)) Object.assign(VIEC, {
    [`than-${ten}`]: [900, 760, g => veThan(g, p)],
    [`nap-${ten}`]: [900, 760, g => veNap(g, p)],
    [`la-${ten}`]: [360, 520, g => { g.translate(180, 430); la(g, p, 0, 0, 0, 408, 318); }],
    [`canh-${ten}`]: [520, 520, g => canhPhuong(g, p, 478, 462, 1.04)],
    [`buong-${ten}`]: [700, 720, g => veBuong(g, p)],
    [`voi-${ten}`]: [420, 500, g => veVoi(g, p)],
    [`hoa-${ten}`]: [700, 520, g => { hoaCau(g, p, 350, 500, -.5, 400, 11); hoaCau(g, p, 350, 505, .55, 390, 11); hoaCau(g, p, 350, 510, .02, 460, 13); }],
    [`goc-${ten}`]: [600, 600, g => veGoc(g, p)],
    [`day-${ten}`]: [900, 260, g => veDay(g, p)],
    [`tem-${ten}`]: [400, 360, g => veTem(g, p)],
    [`vong-${ten}`]: [700, 700, g => veVong(g, p)],
    [`khung-${ten}`]: [800, 1000, g => veKhung(g, p)],
    [`tru-${ten}`]: [120, 600, g => veTru(g, p)],
    [`leo-${ten}`]: [320, 720, g => veLeo(g, p)],
    [`mam-${ten}`]: [200, 200, g => veMam(g, p)],
    [`tan-${ten}`]: [900, 640, g => veTan(g, p)],
    [`da-${ten}`]: [800, 520, g => veGocDa(g, p)],
    [`mo-${ten}`]: [70, 240, g => veMo(g, p)],
    [`quet0-${ten}`]: [360, 520, g => veTrai(g, p, 0)],
    [`quet1-${ten}`]: [360, 520, g => veTrai(g, p, 1)],
    [`quet2-${ten}`]: [360, 520, g => veTrai(g, p, 2)],
  });

  window.danhSach = Object.keys(VIEC);
  window.ve = ten => {
    const [W, H, f] = VIEC[ten];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    seed = 7 + [...ten.split('-')[0]].reduce((a, k) => a * 31 + k.charCodeAt(0), 7) % 100000;
    f(c.getContext('2d'));
    return c.toDataURL('image/webp', .86);
  };
}

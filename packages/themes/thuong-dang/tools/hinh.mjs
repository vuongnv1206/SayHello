// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): bàn thờ gia tiên ngày cưới miền Nam.
// Lụa tường, gỗ chạm, bao lam, đôi đèn cầy long phụng trên chân đồng, mâm ngũ quả, bình hoa, lư hương, khung ảnh, song hỷ.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 11;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bau = (g, x, y, rx, ry, mau, goc = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, goc, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(60,35,15,.4)', x = 0) => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; };
  const grad = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const net = (g, mau, w) => { g.strokeStyle = mau; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };

  // Ba bộ chất liệu, trùng tên ba chủ đề trong theme.js
  const BO = {
    'lua-nga': {
      lua: ['#fbf3e2', '#f1e2c4', '#dfc79c'], hoaVan: '150,110,55',
      go: ['#2c150c', '#512a17', '#7e4526', '#b5723f'], vang: ['#fff1c2', '#e6bd68', '#b4862f', '#73511b'],
      dong: ['#fff0bd', '#dcae55', '#9c6e26', '#4d330f'],
      sap: ['#5e070c', '#9d1017', '#cf2a24', '#f77a5c'], noi: ['#fff0b8', '#efc45c', '#a97220'],
      vai: ['#fff8e8', '#f1dfb8', '#d4b57c'], su: ['#ffffff', '#e8eef2', '#b9c9d8'], men: '#2c4f86',
      hoa: [['#fffaf0', '#f3e4c4', '#d9bd8a'], ['#ffd45a', '#f2a91f', '#c97a0c'], ['#ffb3a0', '#ee7160', '#bd3e36']],
      la: ['#1f4a2c', '#33693d', '#5d8f56', '#9dbd84'],
      dam: 'go',
    },
    'lua-ngoc': {
      lua: ['#f1f8f1', '#d9ebdf', '#b2d0bf'], hoaVan: '46,105,84',
      go: ['#150f0b', '#2e2017', '#4d3624', '#80603f'], vang: ['#fff3cb', '#e8c778', '#ad8a3e', '#6b531f'],
      dong: ['#fdf1c8', '#d3b262', '#8f732f', '#433413'],
      sap: ['#52060f', '#8c0d1b', '#bb2129', '#ee6a5f'], noi: ['#fff4c4', '#eccb6c', '#9f7a2a'],
      vai: ['#f6fbf4', '#d5e8da', '#a4c6b2'], su: ['#ffffff', '#e2f1e8', '#a9d0bd'], men: '#1d6a54',
      hoa: [['#ffffff', '#eef6ea', '#c6dbc6'], ['#fff2a8', '#ecd24e', '#b99a1c'], ['#ffd8d2', '#f2a3a0', '#cb6a6c']],
      la: ['#0f3d30', '#1e5c46', '#47866a', '#8cba9d'],
      dam: 'ngoc',
    },
    'mo-ga': {
      lua: ['#fff6d6', '#fbe5a6', '#eac871'], hoaVan: '160,104,20',
      go: ['#4a2509', '#7a4314', '#ac6b26', '#e0a355'], vang: ['#fff5c8', '#f0c562', '#bd8a26', '#7d5712'],
      dong: ['#fff3c0', '#e7b94e', '#a9761f', '#59390b'],
      sap: ['#9a5a08', '#cd8a10', '#f2b72c', '#ffe58c'], noi: ['#ff9a72', '#cc3320', '#7c150c'],
      vai: ['#fffaee', '#fbe9c2', '#e4c382'], su: ['#fffdf6', '#fbeed4', '#e0c28c'], men: '#b4541c',
      hoa: [['#fffdf6', '#fbedd0', '#e2c692'], ['#ffb25c', '#f0801e', '#bf540a'], ['#ff9c84', '#e65440', '#a92a1f']],
      la: ['#2c4a1c', '#4a6e28', '#79983f', '#b4c670'],
      dam: 'ho',
    },
  };

  /* ================= Lụa ================= */
  function dongTien(g, x, y, r, mau, a) {
    g.save(); g.translate(x, y);
    const c = `rgba(${mau},${a})`;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); net(g, c, 1.6);
    g.beginPath(); g.arc(0, 0, r * .86, 0, TAU); net(g, c, .8);
    for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * TAU / 8); g.beginPath(); g.moveTo(r * .2, 0); g.bezierCurveTo(r * .38, -r * .24, r * .72, -r * .18, r * .76, 0); g.bezierCurveTo(r * .72, r * .18, r * .38, r * .24, r * .2, 0); net(g, c, 1.1); tron(g, r * .55, r * .3, r * .035, c); g.restore(); }
    g.beginPath(); g.rect(-r * .13, -r * .13, r * .26, r * .26); net(g, c, 1.3);
    g.restore();
  }
  // Mây lành cuộn
  function may(g, x, y, s, c, w = 1.2) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const [cx, cy, r, d] of [[0, 0, 14, 1], [24, 4, 10, -1], [-22, 6, 9, 1]]) { g.beginPath(); for (let t = 0; t <= 1; t += .03) { const a = t * TAU * 1.6 * d, q = r * (1 - t * .8); g.lineTo(cx + Math.cos(a + 1.57) * q, cy + Math.sin(a + 1.57) * q); } net(g, c, w / s); }
    g.beginPath(); g.moveTo(-42, 18); g.bezierCurveTo(-14, 10, 16, 28, 44, 14); net(g, c, w / s);
    g.restore();
  }
  function veLua(g, p, W, H) {
    g.fillStyle = grad(g, 0, 0, 0, H, [[0, p.lua[1]], [.34, p.lua[0]], [.72, p.lua[1]], [1, p.lua[2]]]); g.fillRect(0, 0, W, H);
    g.fillStyle = toa(g, W * .5, H * .44, 20, W * .7, [[0, 'rgba(255,253,240,.9)'], [.55, 'rgba(255,248,225,.35)'], [1, 'rgba(255,248,225,0)']]); g.fillRect(0, 0, W, H);
    // nếp lụa rủ dọc
    for (let i = 0; i < 26; i++) {
      const x = rnd(-60, W + 60), w = rnd(24, 110), sang = rnd() < .55;
      const m = g.createLinearGradient(x, 0, x + w, 0), c = sang ? '255,255,248' : p.hoaVan;
      m.addColorStop(0, `rgba(${c},0)`); m.addColorStop(.5, `rgba(${c},${sang ? rnd(.18, .42) : rnd(.04, .11)})`); m.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = m; g.save(); g.translate(x, 0); g.rotate(rnd(-.035, .035)); g.translate(-x, 0); g.fillRect(x, -40, w, H + 80); g.restore();
    }
    // hoa văn gấm chìm
    for (let r = 0, y = 40; y < H + 80; r++, y += 108) for (let x = r % 2 ? 62 : -4; x < W + 80; x += 132) {
      dongTien(g, x, y, 31, p.hoaVan, .12); dongTien(g, x + 1, y + 1.5, 31, '255,255,250', .35);
      may(g, x + 66, y + 54, .7, `rgba(${p.hoaVan},.13)`);
    }
    for (let i = 0; i < 7000; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,250,${rnd(.12, .45)})` : `rgba(${p.hoaVan},${rnd(.04, .12)})`; g.fillRect(rnd(W), rnd(H), rnd(2, 11), .8); }
    for (let i = 0; i < 260; i++) tron(g, rnd(W), rnd(H), rnd(.5, 1.7), `rgba(201,155,64,${rnd(.2, .65)})`);
    g.fillStyle = toa(g, W / 2, H / 2, H * .35, H * .75, [[0, 'rgba(0,0,0,0)'], [1, `rgba(${p.hoaVan},.2)`]]); g.fillRect(0, 0, W, H);
  }

  /* ================= Gỗ ================= */
  function vanGo(g, p, x, y, w, h, doc = false, n = 1) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const dai = doc ? h : w, ngang = doc ? w : h;
    for (let i = 0; i < dai * ngang / 520 * n; i++) {
      const u = rnd(-60, dai), v = rnd(ngang), l = rnd(30, 200), a = rnd(.05, .3);
      g.beginPath();
      for (let t = 0; t <= l; t += 9) { const q = u + t, r = v + Math.sin(q / 53 + v / 17) * 2.6 + Math.sin(q / 19 + v) * .8; doc ? g.lineTo(x + r, y + q) : g.lineTo(x + q, y + r); }
      net(g, rnd() < .62 ? `rgba(20,8,0,${a})` : `rgba(255,205,140,${a * .6})`, rnd(.6, 2.2));
    }
    for (let i = 0; i < dai * ngang / 90; i++) { g.fillStyle = `rgba(15,5,0,${rnd(.08, .25)})`; g.fillRect(x + rnd(w), y + rnd(h), doc ? .9 : rnd(1, 4), doc ? rnd(1, 4) : .9); }
    g.restore();
  }
  const goGrad = (g, p, x0, y0, x1, y1) => grad(g, x0, y0, x1, y1, [[0, p.go[2]], [.35, p.go[1]], [.7, p.go[2]], [1, p.go[0]]]);
  const vangGrad = (g, p, x0, y0, x1, y1) => grad(g, x0, y0, x1, y1, [[0, p.vang[2]], [.22, p.vang[0]], [.46, p.vang[1]], [.66, p.vang[3]], [.84, p.vang[1]], [1, p.vang[2]]]);
  const dongGrad = (g, p, x0, y0, x1, y1) => grad(g, x0, y0, x1, y1, [[0, p.dong[3]], [.18, p.dong[2]], [.34, p.dong[0]], [.5, p.dong[1]], [.72, p.dong[2]], [.86, p.dong[1]], [1, p.dong[3]]]);

  // Dải chạm cuộn: nét gỗ nổi viền vàng
  function cuon(g, p, x, y, r, tu, vong, w, vang = false) {
    const pts = [];
    for (let t = 0; t <= 1.001; t += .025) { const a = tu + t * vong, q = r * (1 - t * .78); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q, 1 - t * .7]); }
    const ve = (mau, he, lx = 0, ly = 0) => { for (let i = 1; i < pts.length; i++) { g.beginPath(); g.moveTo(pts[i - 1][0] + lx, pts[i - 1][1] + ly); g.lineTo(pts[i][0] + lx, pts[i][1] + ly); net(g, mau, Math.max(.8, w * pts[i][2] * he)); } };
    ve('rgba(15,5,0,.35)', 1.25, 2, 4);
    ve(vang ? p.vang[3] : p.go[0], 1.12); ve(vang ? p.vang[1] : p.go[2], .74, -.6, -1); ve(vang ? p.vang[0] : p.vang[1], .18, -1.4, -2.2);
    tron(g, pts.at(-1)[0], pts.at(-1)[1], w * .28, p.vang[1]);
  }
  // Lá chạm
  function laCham(g, p, x, y, goc, dai, vang = true) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 5, 3, 'rgba(15,5,0,.45)');
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dai * .2, -dai * .4, dai * .66, -dai * .3, dai, dai * .04); g.bezierCurveTo(dai * .62, dai * .26, dai * .22, dai * .26, 0, 0);
    g.fillStyle = vang ? grad(g, 0, -dai * .3, 0, dai * .25, [[0, p.vang[0]], [.5, p.vang[1]], [1, p.vang[3]]]) : grad(g, 0, -dai * .3, 0, dai * .25, [[0, p.go[3]], [1, p.go[1]]]); g.fill(); tat(g);
    g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(dai * .5, -dai * .06, dai * .9, dai * .03); net(g, 'rgba(60,35,5,.6)', 1);
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(dai * i / 6, -1); g.lineTo(dai * (i / 6 + .14), -dai * .15); g.moveTo(dai * i / 6, 1); g.lineTo(dai * (i / 6 + .14), dai * .12); net(g, 'rgba(60,35,5,.38)', .8); }
    g.restore();
  }
  // Hoa chạm (mẫu đơn bằng gỗ thếp vàng)
  function hoaCham(g, p, x, y, r) {
    g.save(); g.translate(x, y); bong(g, 8, 5, 'rgba(15,5,0,.5)'); tron(g, 0, 0, r * .8, p.vang[2]); tat(g);
    for (let v = 0; v < 3; v++) { const R = r * (1 - v * .27), so = 8 - v; for (let k = 0; k < so; k++) { g.save(); g.rotate(k / so * TAU + v * .4); bong(g, 3, 1.5, 'rgba(60,30,0,.45)'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .3, -R * .62, R * 1.02, -R * .44, R * .98, 0); g.bezierCurveTo(R * 1.02, R * .44, R * .3, R * .62, 0, 0); g.fillStyle = toa(g, 0, 0, 0, R, [[0, p.vang[3]], [.55, p.vang[1]], [1, p.vang[0]]]); g.fill(); tat(g); net(g, 'rgba(90,55,10,.55)', .8); g.restore(); } }
    for (let i = 0; i < 18; i++) tron(g, rnd(-r, r) * .2, rnd(-r, r) * .2, r * .06, i % 2 ? p.vang[0] : p.vang[3]);
    g.restore();
  }
  const hatVang = (g, p, x, y, r) => { bong(g, 3, 2, 'rgba(15,5,0,.5)'); tron(g, x, y, r, toa(g, x - r * .35, y - r * .4, 0, r * 1.3, [[0, p.vang[0]], [.5, p.vang[1]], [1, p.vang[3]]])); tat(g); };

  // Diềm gỗ lặp ngang (chu kỳ 200)
  function veDiem(g, p, W, H) {
    g.fillStyle = grad(g, 0, 0, 0, H, [[0, p.go[0]], [.16, p.go[2]], [.5, p.go[1]], [.86, p.go[2]], [1, p.go[0]]]); g.fillRect(0, 0, W, H);
    const s = seed; vanGo(g, p, 0, 0, W, H);
    seed = s;
    for (const y of [8, H - 8]) { g.fillStyle = vangGrad(g, p, 0, y - 4, 0, y + 4); g.fillRect(0, y - 3, W, 6); }
    for (let x = 10; x < W; x += 20) { hatVang(g, p, x, 20, 4.4); hatVang(g, p, x, H - 20, 4.4); }
    for (let x = 0; x <= W; x += 200) {
      const m = H / 2;
      hoaCham(g, p, x, m, 22);
      for (const d of [-1, 1]) { cuon(g, p, x + d * 52, m + 3, 21, d < 0 ? 0 : Math.PI, d * 5, 8, true); cuon(g, p, x + d * 82, m - 5, 15, d < 0 ? Math.PI : 0, -d * 4.6, 6, true); laCham(g, p, x + d * 24, m - 8, d < 0 ? Math.PI + .35 : -.35, 30); laCham(g, p, x + d * 24, m + 8, d < 0 ? Math.PI - .35 : .35, 26); }
      hatVang(g, p, x + 100, m, 7);
    }
  }

  // Góc bao lam: chạm lộng cuộn dây, hoa thếp vàng, hai cạnh là xà gỗ
  function veGoc(g, p) {
    const S = 600;
    const xa = (doc) => {
      g.save(); if (doc) { g.transform(0, 1, 1, 0, 0, 0); }
      bong(g, 14, 8, 'rgba(15,5,0,.45)');
      g.beginPath(); g.moveTo(0, 0); g.lineTo(S - 6, 0); g.quadraticCurveTo(S - 40, 14, S - 120, 30); g.quadraticCurveTo(S * .4, 52, 0, 58); g.closePath();
      g.fillStyle = grad(g, 0, 0, 0, 58, [[0, p.go[0]], [.35, p.go[2]], [.75, p.go[1]], [1, p.go[0]]]); g.fill(); tat(g);
      g.save(); g.clip(); vanGo(g, p, 0, 0, S, 60); g.restore();
      for (const [dy, w] of [[8, 4], [44, 2.4]]) { g.beginPath(); g.moveTo(0, dy); g.bezierCurveTo(S * .3, dy - 2, S * .6, dy - 8, S - 80 - dy, 6 + dy * .2); net(g, p.vang[1], w); }
      for (let x = 70; x < S - 190; x += 26) hatVang(g, p, x, 28 - x * .018, 4.2);
      g.restore();
    };
    xa(false); xa(true);
    // dây cuộn
    const day = (x1, y1, x2, y2, x3, y3, w) => { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(x2, y2, x3, y3); bong(g, 8, 6, 'rgba(15,5,0,.4)'); net(g, p.go[0], w + 4); tat(g); net(g, p.go[2], w); g.beginPath(); g.moveTo(x1 - 1, y1 - 2); g.quadraticCurveTo(x2 - 1, y2 - 2, x3 - 1, y3 - 2); net(g, p.vang[1], w * .18); };
    day(40, 250, 200, 220, 250, 40, 15); day(40, 400, 110, 250, 220, 190, 12); day(400, 40, 250, 110, 190, 220, 12);
    day(46, 140, 120, 130, 140, 46, 9); day(250, 44, 300, 140, 420, 106, 9); day(44, 250, 140, 300, 106, 420, 9);
    for (const [x, y, r, a, v, w, vg] of [[250, 108, 56, -1.6, 5.4, 15], [108, 250, 56, 3.1, -5.4, 15], [214, 214, 48, .8, 5.2, 14, 1], [396, 92, 42, 2.4, -5, 12], [92, 396, 42, -.8, 5, 12], [474, 70, 30, -2, 5, 9, 1], [70, 474, 30, 3.5, -5, 9, 1], [316, 70, 24, 1, -4.6, 8], [70, 316, 24, .5, 4.6, 8]]) cuon(g, p, x, y, r, a, v, w, !!vg);
    for (const [x, y, a, d] of [[150, 168, 2.5, 60], [168, 150, -.9, 60], [290, 150, .7, 62], [150, 290, .9, 62], [300, 62, .25, 56], [62, 300, 1.3, 56], [455, 108, .5, 52], [108, 455, 1.05, 52], [520, 52, .12, 50], [52, 520, 1.45, 50], [250, 250, .78, 76], [330, 120, 1.9, 40], [120, 330, -.35, 40], [196, 76, 2.9, 42], [76, 196, -1.35, 42]]) laCham(g, p, x, y, a, d);
    hoaCham(g, p, 110, 110, 62);
    for (const [x, y, r] of [[232, 62, 22], [62, 232, 22], [366, 128, 17], [128, 366, 17], [286, 286, 13], [540, 36, 13], [36, 540, 13]]) hoaCham(g, p, x, y, r);
    for (let i = 0; i < 46; i++) { const t = rnd(), x = 70 + t * 380 + rnd(-20, 20), y = 70 + (1 - t) * 170 + rnd(-40, 40); if (x + y < 520) hatVang(g, p, x, y, rnd(2, 4)); }
  }

  // Khung viền thẻ (cắt 9 mảnh): nẹp vàng đôi, góc chạm
  function veVien(g, p) {
    const S = 300;
    const khung = (i, w, mau) => { g.beginPath(); g.rect(i, i, S - 2 * i, S - 2 * i); g.strokeStyle = mau; g.lineWidth = w; g.stroke(); };
    khung(10, 8, vangGrad(g, p, 0, 0, S, S)); khung(15, 1.4, p.vang[3]); khung(5, 1.2, p.vang[3]); khung(25, 2.4, vangGrad(g, p, S, 0, 0, S));
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(S / 2, S / 2); g.rotate(i * Math.PI / 2); g.translate(-S / 2, -S / 2);
      cuon(g, p, 52, 22, 17, Math.PI, -4.7, 6, true); cuon(g, p, 22, 52, 17, -1.57, 4.7, 6, true);
      laCham(g, p, 28, 28, .78, 44); laCham(g, p, 62, 14, .12, 22); laCham(g, p, 14, 62, 1.45, 22);
      hoaCham(g, p, 22, 22, 18);
      for (let x = 104; x <= 196; x += 23) hatVang(g, p, x, 10, 3.2);
      g.restore();
    }
  }

  /* ================= Song hỷ ================= */
  function chuHy(g, x, y, cao, fill, vien) {
    g.save(); g.font = `bold ${cao}px "SimSun","NSimSun","MS Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vien) { g.lineJoin = 'round'; g.lineWidth = cao * .06; g.strokeStyle = vien; bong(g, cao * .06, cao * .03, 'rgba(50,20,0,.5)'); g.strokeText('囍', x, y); tat(g); }
    g.lineWidth = cao * .022; g.strokeStyle = fill; g.strokeText('囍', x, y); g.fillStyle = fill; g.fillText('囍', x, y); g.restore();
  }
  function veHy(g, p) {
    const c = 300;
    g.save(); bong(g, 26, 14, 'rgba(60,30,5,.45)');
    g.beginPath(); for (let a = 0; a <= TAU + .01; a += TAU / 240) { const r = 262 + Math.abs(Math.sin(a * 12)) * 20; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.fillStyle = vangGrad(g, p, 40, 40, 560, 560); g.fill(); tat(g); g.restore();
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; tron(g, c + Math.cos(a) * 254, c + Math.sin(a) * 254, 9, toa(g, c + Math.cos(a) * 254 - 3, c + Math.sin(a) * 254 - 3, 0, 12, [[0, p.vang[0]], [1, p.vang[3]]])); }
    tron(g, c, c, 238, p.vang[3]); tron(g, c, c, 231, vangGrad(g, p, 560, 40, 40, 560)); tron(g, c, c, 214, toa(g, c - 60, c - 80, 10, 300, [[0, '#e2463a'], [.45, '#b4161c'], [1, '#6e060d']]));
    for (let i = 0; i < 900; i++) { const a = rnd(TAU), d = Math.sqrt(rnd()) * 210; tron(g, c + Math.cos(a) * d, c + Math.sin(a) * d, rnd(.5, 1.5), `rgba(255,225,150,${rnd(.1, .5)})`); }
    g.beginPath(); g.arc(c, c, 196, 0, TAU); net(g, p.vang[1], 3);
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; tron(g, c + Math.cos(a) * 205, c + Math.sin(a) * 205, 3.4, p.vang[1]); }
    chuHy(g, c, c + 10, 268, grad(g, 0, 170, 0, 440, [[0, p.vang[0]], [.45, p.vang[1]], [.7, p.vang[0]], [1, p.vang[2]]]), p.vang[3]);
  }

  /* ================= Ngọn lửa ================= */
  function veNgon(g) {
    const W = 160, H = 320;
    const giot = (cx, day, cao, rong) => { g.beginPath(); g.moveTo(cx + 2, day - cao); g.bezierCurveTo(cx + rong * .25, day - cao * .68, cx + rong, day - cao * .42, cx + rong * .82, day - cao * .17); g.bezierCurveTo(cx + rong * .66, day + cao * .045, cx - rong * .66, day + cao * .045, cx - rong * .82, day - cao * .17); g.bezierCurveTo(cx - rong, day - cao * .4, cx - rong * .16, day - cao * .6, cx + 2, day - cao); };
    bong(g, 34, 0, 'rgba(255,150,30,.95)'); giot(80, 286, 262, 52); g.fillStyle = grad(g, 0, 20, 0, 290, [[0, 'rgba(255,120,20,.25)'], [.22, '#ff9a1f'], [.55, '#ffc43a'], [.82, '#ffd966'], [1, '#e8791c']]); g.fill(); tat(g);
    bong(g, 16, 0, 'rgba(255,225,120,.9)'); giot(80, 274, 180, 31); g.fillStyle = grad(g, 0, 90, 0, 280, [[0, '#ffe27a'], [.45, '#fff6cc'], [.85, '#ffffff'], [1, '#ffd37a']]); g.fill(); tat(g);
    giot(80, 282, 78, 17); g.fillStyle = grad(g, 0, 200, 0, 284, [[0, 'rgba(255,180,60,.15)'], [.6, 'rgba(220,120,40,.55)'], [1, 'rgba(80,120,255,.65)']]); g.fill();
    g.beginPath(); g.moveTo(80, 296); g.quadraticCurveTo(76, 266, 84, 240); net(g, '#3a1d0a', 5);
    tron(g, 84, 240, 4.5, '#ff7a1c');
  }

  /* ================= Đèn cầy long phụng trên chân đồng ================= */
  // Khung 300×1040: bấc ở (150, 96), thân sáp x 80..220, y 108..690; chân đồng y 672..1030
  function tien(g, p, y0, y1, rong, rong1 = rong) { // khối tiện tròn bằng đồng
    g.beginPath(); g.moveTo(150 - rong, y0); g.lineTo(150 + rong, y0); g.lineTo(150 + rong1, y1); g.lineTo(150 - rong1, y1); g.closePath();
    const r = Math.max(rong, rong1); g.fillStyle = dongGrad(g, p, 150 - r, 0, 150 + r, 0); g.fill();
  }
  function dia(g, p, y, rx, day) { // đĩa đồng
    bong(g, 12, 8, 'rgba(40,20,0,.45)'); bau(g, 150, y + day, rx, rx * .17, p.dong[2]); tat(g);
    g.fillStyle = dongGrad(g, p, 150 - rx, 0, 150 + rx, 0); g.fillRect(150 - rx, y, rx * 2, day); bau(g, 150, y + day, rx, rx * .17, dongGrad(g, p, 150 - rx, 0, 150 + rx, 0));
    g.fillRect(150 - rx, y, rx * 2, day);
    bau(g, 150, y, rx, rx * .17, grad(g, 150 - rx, y - 20, 150 + rx, y + 20, [[0, p.dong[2]], [.4, p.dong[0]], [1, p.dong[2]]]));
    g.beginPath(); g.ellipse(150, y, rx * .8, rx * .12, 0, 0, TAU); net(g, p.dong[3], 1.4);
    for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; tron(g, 150 + Math.cos(a) * rx * .94, y + day / 2 + Math.sin(a) * rx * .17, 2.4, p.dong[0]); }
  }
  function chanDong(g, p) {
    bau(g, 150, 1024, 128, 14, toa(g, 150, 1024, 10, 130, [[0, 'rgba(30,12,0,.5)'], [1, 'rgba(30,12,0,0)']]));
    // đế loe
    bong(g, 14, 8);
    g.beginPath(); g.moveTo(40, 1012); g.bezierCurveTo(44, 962, 112, 984, 124, 922); g.lineTo(176, 922); g.bezierCurveTo(188, 984, 256, 962, 260, 1012); g.quadraticCurveTo(150, 1040, 40, 1012); g.fillStyle = dongGrad(g, p, 40, 0, 260, 0); g.fill(); tat(g);
    for (const [y, rx] of [[1012, 108], [986, 72], [940, 31]]) { g.beginPath(); g.ellipse(150, y, rx, rx * .14, 0, .05, Math.PI - .05); net(g, p.dong[3], 3); g.beginPath(); g.ellipse(150, y - 3, rx, rx * .14, 0, .1, Math.PI - .1); net(g, p.dong[0], 1.5); }
    for (let i = -5; i <= 5; i++) { const x = 150 + i * 17; g.beginPath(); g.moveTo(x, 1002 + (5 - Math.abs(i)) * 1.8); g.quadraticCurveTo(x - 8, 986, x, 972 - (5 - Math.abs(i)) * 3.4); g.quadraticCurveTo(x + 8, 986, x, 1002 + (5 - Math.abs(i)) * 1.8); net(g, p.dong[3], 1.6); }
    tien(g, p, 896, 924, 30); dia(g, p, 892, 44, 8);
    // bầu tiện
    bong(g, 10, 5); bau(g, 150, 850, 56, 46, toa(g, 130, 832, 4, 72, [[0, p.dong[0]], [.35, p.dong[1]], [.75, p.dong[2]], [1, p.dong[3]]])); tat(g);
    chuHy(g, 150, 853, 46, p.dong[3]); chuHy(g, 149, 851, 46, p.dong[0]);
    g.beginPath(); g.ellipse(150, 850, 55, 13, 0, .15, Math.PI - .15); net(g, 'rgba(70,45,10,.35)', 1.2);
    dia(g, p, 802, 40, 7); tien(g, p, 740, 804, 14, 24); bau(g, 150, 762, 27, 13, dongGrad(g, p, 123, 0, 177, 0)); tien(g, p, 712, 740, 36, 16);
    dia(g, p, 690, 108, 16);
    // đài sen xoè đỡ đĩa
    for (let i = -4; i <= 4; i++) { const x = 150 + i * 20; g.beginPath(); g.moveTo(150 + i * 7, 738); g.quadraticCurveTo(x - 9, 726, x + i * 3, 708); g.quadraticCurveTo(x + 10, 724, 150 + i * 7, 738); g.fillStyle = dongGrad(g, p, x - 12, 0, x + 14, 0); g.fill(); net(g, p.dong[3], 1); }
  }
  function thanSap(g, p) {
    const x0 = 84, x1 = 216, tren = 112, duoi = 692;
    const than = () => { g.beginPath(); g.moveTo(x0 + 4, tren); g.quadraticCurveTo(x0 - 2, 400, x0, duoi); g.quadraticCurveTo(150, duoi + 20, x1, duoi); g.quadraticCurveTo(x1 + 2, 400, x1 - 4, tren); g.closePath(); };
    bong(g, 18, 6, 'rgba(60,20,0,.35)'); than(); g.fillStyle = grad(g, x0, 0, x1, 0, [[0, p.sap[0]], [.14, p.sap[1]], [.34, p.sap[3]], [.48, p.sap[2]], [.8, p.sap[1]], [.94, p.sap[0]], [1, p.sap[1]]]); g.fill(); tat(g);
    g.save(); than(); g.clip();
    g.fillStyle = grad(g, 0, tren, 0, tren + 150, [[0, 'rgba(255,200,120,.65)'], [1, 'rgba(255,200,120,0)']]); g.fillRect(x0, tren, x1 - x0, 150);
    for (let i = 0; i < 520; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,235,200,${rnd(.05, .22)})` : `rgba(60,0,0,${rnd(.05, .18)})`; g.fillRect(rnd(x0, x1), rnd(tren, duoi), rnd(.7, 1.8), rnd(2, 14)); }
    g.fillStyle = grad(g, x0 + 22, 0, x0 + 40, 0, [[0, 'rgba(255,255,240,0)'], [.5, 'rgba(255,255,240,.42)'], [1, 'rgba(255,255,240,0)']]); g.fillRect(x0 + 22, tren, 18, duoi - tren);
    g.restore();
    // đai vàng trên và dưới
    for (const [y, h] of [[158, 22], [628, 42]]) {
      g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(150, y + 17, x1, y); g.lineTo(x1, y + h); g.quadraticCurveTo(150, y + h + 17, x0, y + h); g.closePath(); g.fillStyle = grad(g, x0, 0, x1, 0, [[0, p.noi[2]], [.32, p.noi[0]], [.55, p.noi[1]], [1, p.noi[2]]]); g.fill();
      for (const d of [3, h - 3]) { g.beginPath(); g.moveTo(x0, y + d); g.quadraticCurveTo(150, y + d + 17, x1, y + d); net(g, p.sap[0], 1.6); }
      if (h > 30) for (let i = 0; i < 6; i++) { const x = x0 + 12 + i * 22, q = y + h / 2 + 8.5 * (1 - ((x - 150) / 66) ** 2); may(g, x, q - 2, .24, p.sap[0], 1.2); }
      else for (let x = x0 + 8; x < x1; x += 13) tron(g, x, y + h / 2 + 8.5 * (1 - ((x - 150) / 66) ** 2), 2.6, p.sap[1]);
    }
    // vành sáp chảy trên đỉnh
    bau(g, 150, tren, 62, 13, p.sap[2]); bau(g, 150, tren + 1, 50, 9, toa(g, 150, tren, 2, 52, [[0, '#ffe2a0'], [.4, p.sap[3]], [1, p.sap[2]]]));
    g.beginPath(); g.ellipse(150, tren, 61, 12.5, 0, 0, TAU); net(g, p.sap[3], 2.4);
    for (const [x, l, w] of [[98, 46, 10], [121, 22, 8], [188, 64, 11], [205, 30, 8]]) { g.beginPath(); g.moveTo(x - w, tren + 8); g.quadraticCurveTo(x - w * .45, tren + l * .5, x - w * .6, tren + l); g.arc(x, tren + l, w * .62, Math.PI, 0, true); g.quadraticCurveTo(x + w * .45, tren + l * .5, x + w, tren + 8); g.fillStyle = grad(g, x - w, 0, x + w, 0, [[0, p.sap[1]], [.4, p.sap[3]], [1, p.sap[1]]]); bong(g, 5, 3, 'rgba(50,0,0,.4)'); g.fill(); tat(g); }
    g.beginPath(); g.moveTo(150, 112); g.quadraticCurveTo(146, 102, 152, 92); net(g, '#2b1408', 5);
  }
  // Thân rồng/phượng: đường uốn quanh cây đèn
  function duongCong(pts) {
    const ra = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let t = 0; t < 1; t += .045) { const t2 = t * t, t3 = t2 * t; ra.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
    }
    ra.push(pts.at(-1)); return ra;
  }
  const noiGrad = (g, p, x, y, r) => toa(g, x - r * .4, y - r * .5, 0, r * 1.5, [[0, p.noi[0]], [.55, p.noi[1]], [1, p.noi[2]]]);
  // Đầu rồng nhìn sang phải, gốc toạ độ ở gáy
  function dauRong(g, p) {
    for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(-8 + k, 6); g.bezierCurveTo(-30 - k, 14 + k * 3, -34 + k, 26 + k * 4, -46 + k * 3, 24 + k * 5); net(g, k % 2 ? p.noi[0] : p.noi[1], 2.6); }
    bong(g, 7, 4, 'rgba(40,5,0,.55)');
    g.beginPath(); g.moveTo(-18, 6); g.bezierCurveTo(-24, -20, 2, -30, 16, -24); g.bezierCurveTo(28, -34, 52, -30, 56, -18); g.bezierCurveTo(52, -8, 36, -12, 28, -7); g.lineTo(50, 5); g.bezierCurveTo(40, 16, 14, 16, 4, 12); g.bezierCurveTo(-6, 22, -20, 18, -18, 6); g.fillStyle = noiGrad(g, p, 10, -10, 40); g.fill(); tat(g); net(g, p.noi[2], 1.8);
    g.beginPath(); g.moveTo(28, -7); g.lineTo(48, 3); g.lineTo(18, 3); g.fillStyle = p.sap[0]; g.fill();
    for (const [x, y] of [[33, -5], [39, -2], [44, 1], [34, 3]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.5, y + (y > 2 ? -5 : 5)); g.lineTo(x + 5, y + 1); g.fillStyle = '#fffbe8'; g.fill(); }
    tron(g, 12, -16, 7, '#fff8dc'); tron(g, 14, -16, 3.6, '#2a0d02'); tron(g, 15, -17.5, 1.2, '#fff'); g.beginPath(); g.moveTo(2, -22); g.quadraticCurveTo(13, -31, 25, -21); net(g, p.noi[0], 3.4);
    for (const [x, y, q] of [[-8, -20, 1], [6, -26, .7]]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 12 * q, y - 24 * q, x - 30 * q, y - 24 * q, x - 40 * q, y - 40 * q); g.moveTo(x - 20 * q, y - 24 * q); g.quadraticCurveTo(x - 18 * q, y - 36 * q, x - 24 * q, y - 46 * q); net(g, p.noi[0], 4.2 * q); }
    g.beginPath(); g.moveTo(52, -22); g.bezierCurveTo(72, -38, 66, -60, 48, -58); net(g, p.noi[0], 1.8); g.beginPath(); g.moveTo(50, -14); g.bezierCurveTo(76, -8, 78, 20, 62, 26); net(g, p.noi[0], 1.8);
      }
  function veRong(g, p) {
    const d = duongCong([[168, 626], [112, 606], [92, 560], [140, 535], [198, 512], [204, 466], [150, 446], [98, 424], [96, 378], [142, 358], [196, 338], [198, 296], [162, 276], [130, 264], [130, 248]]);
    const n = d.length, ban = t => 3 + Math.min(1, t * 3.2) * 14;
    // mây quanh thân
    for (const [x, y, s] of [[192, 592, .5], [108, 500, .48], [188, 404, .46], [104, 316, .42], [180, 226, .4], [112, 220, .34]]) may(g, x, y, s, p.noi[1], 2);
    // vây lưng
    for (let i = 4; i < n - 3; i += 4) { const t = i / n, [x, y] = d[i], [ax, ay] = d[i + 2]; const goc = Math.atan2(ay - y, ax - x) - Math.PI / 2; const r = ban(t); g.beginPath(); g.moveTo(x + Math.cos(goc - .7) * r * .8, y + Math.sin(goc - .7) * r * .8); g.lineTo(x + Math.cos(goc) * r * 1.95, y + Math.sin(goc) * r * 1.95); g.lineTo(x + Math.cos(goc + .55) * r * .8, y + Math.sin(goc + .55) * r * .8); g.fillStyle = p.noi[0]; g.fill(); }
    bong(g, 7, 5, 'rgba(40,5,0,.55)');
    for (let i = 0; i < n; i++) tron(g, d[i][0], d[i][1], ban(i / n), p.noi[2]);
    tat(g);
    for (let i = 0; i < n; i++) tron(g, d[i][0] - 1, d[i][1] - 1.5, ban(i / n) * .82, p.noi[1]);
    for (let i = 3; i < n; i += 2) { const [x, y] = d[i], [ax, ay] = d[i - 1], r = ban(i / n), goc = Math.atan2(y - ay, x - ax); for (const l of [-.45, .15, .7]) { const px = x + Math.cos(goc + 1.57) * r * l * .9, py = y + Math.sin(goc + 1.57) * r * l * .9; g.beginPath(); g.arc(px, py, r * .34, goc + 1.8, goc + 4.5); net(g, l < 0 ? p.noi[0] : p.noi[2], 1.3); } }
    // đuôi xoè
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(168, 626); g.quadraticCurveTo(188 + k * 3, 622 + k * 6, 206 - Math.abs(k) * 3, 612 + k * 11); net(g, p.noi[k % 2 ? 0 : 1], 3); }
    // chân và móng
    for (const [x, y, dx, dy] of [[112, 576, -20, 24], [188, 484, 22, 22], [110, 396, -22, -16], [180, 320, 24, 14]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * .9, y + dy * .1, x + dx, y + dy); net(g, p.noi[1], 6.5); for (const a of [-.75, -.2, .35, .9]) { const goc = Math.atan2(dy, dx) + a; g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(goc) * 11, y + dy + Math.sin(goc) * 11, x + dx + Math.cos(goc + .5) * 15, y + dy + Math.sin(goc + .5) * 15); net(g, p.noi[0], 2.2); } }
    g.save(); g.translate(134, 244); dauRong(g, p); g.restore();
    // ngọc
    bong(g, 14, 0, 'rgba(255,230,150,.9)'); tron(g, 186, 222, 10, noiGrad(g, p, 186, 222, 12)); tat(g); for (let k = 0; k < 5; k++) { const a = -1.9 + k * .45; g.beginPath(); g.moveTo(186 + Math.cos(a) * 12, 222 + Math.sin(a) * 12); g.lineTo(186 + Math.cos(a) * 21, 222 + Math.sin(a) * 21); net(g, p.noi[0], 2); }
  }
  function long_(g, p, x, y, goc, dai, rong) { // một chiếc lông phượng
    g.save(); g.translate(x, y); g.rotate(goc); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .55, -rong, dai, 0); g.quadraticCurveTo(dai * .5, rong * .8, 0, 0); g.fillStyle = grad(g, 0, 0, dai, 0, [[0, p.noi[2]], [.45, p.noi[1]], [1, p.noi[0]]]); bong(g, 3, 2, 'rgba(40,5,0,.45)'); g.fill(); tat(g); g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(dai * .5, -rong * .12, dai * .92, 0); net(g, p.noi[0], .9); g.restore();
  }
  function vePhung(g, p) {
    for (const [x, y, s] of [[106, 604, .46], [190, 506, .42], [110, 238, .42], [186, 222, .34]]) may(g, x, y, s, p.noi[1], 2);
    // đuôi: năm dải dài uốn xuống, đầu có mắt lông
    const duoi = [[[150, 396], [196, 440], [168, 500], [104, 534], [112, 590], [152, 600]], [[146, 400], [150, 458], [104, 480], [96, 446]], [[154, 396], [204, 462], [208, 540], [170, 590], [196, 620]], [[142, 402], [122, 470], [158, 536], [140, 590], [104, 622]], [[158, 392], [208, 414], [206, 470], [178, 470]]];
    duoi.forEach((ds, j) => {
      const d = duongCong(ds), n = d.length;
      for (let i = 2; i < n - 1; i += 2) { const [x, y] = d[i], [ax, ay] = d[i - 1], goc = Math.atan2(y - ay, x - ax); for (const s of [-1, 1]) long_(g, p, x, y, goc + s * .85, 15 * (1 - i / n * .45), 3); }
      for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(...d[i - 1]); g.lineTo(...d[i]); net(g, p.noi[j % 2 ? 1 : 0], 5.4 * (1 - i / n * .7)); }
      const [x, y] = d.at(-1); bong(g, 4, 3, 'rgba(40,5,0,.45)'); bau(g, x, y, 12, 15, p.noi[0], .4); tat(g); bau(g, x, y, 8, 10.5, p.noi[2], .4); bau(g, x, y + 1, 5, 6.5, p.sap[2], .4); tron(g, x, y + 1, 2.4, p.noi[0]);
    });
    // hai cánh giương
    for (const s of [-1, 1]) for (let i = 8; i >= 0; i--) { const goc = (s < 0 ? Math.PI + .95 - i * .17 : -.95 + i * .17) - (s < 0 ? i * -.0 : 0); long_(g, p, 150 + s * 10, 346 + i * 3, goc, 84 - i * 5.4, 10); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) long_(g, p, 150 + s * 8, 354 + i * 2, s < 0 ? Math.PI + .72 - i * .2 : -.72 + i * .2, 44 - i * 3, 8);
    // mình
    bong(g, 8, 5, 'rgba(40,5,0,.55)'); bau(g, 150, 372, 25, 42, noiGrad(g, p, 150, 366, 40), .12); tat(g);
    for (let r = 0; r < 6; r++) for (let c = -2; c <= 2; c++) { const x = 150 + c * 9 + (r % 2) * 4.5 - r * .8, y = 350 + r * 9; if (Math.abs(x - 150) < 22 - r * 1.2) { g.beginPath(); g.arc(x, y, 5.4, .2, 2.94); net(g, p.noi[2], 1.3); } }
    // cổ cong và đầu
    const co = duongCong([[150, 348], [168, 320], [158, 292], [134, 276], [134, 254]]);
    co.forEach(([x, y], i) => tron(g, x, y, 13 - i / co.length * 6, p.noi[1]));
    co.forEach(([x, y], i) => { if (i % 4 === 2) { g.beginPath(); g.arc(x, y, 10 - i / co.length * 5, .3, 2.7); net(g, p.noi[2], 1.4); } });
    bong(g, 6, 3, 'rgba(40,5,0,.5)'); bau(g, 134, 250, 14, 11, noiGrad(g, p, 132, 246, 16), -.4); tat(g);
    g.beginPath(); g.moveTo(122, 249); g.quadraticCurveTo(104, 250, 100, 264); g.quadraticCurveTo(114, 258, 125, 258); g.fillStyle = p.noi[0]; g.fill(); net(g, p.noi[2], 1);
    tron(g, 131, 248, 3.6, '#fff8dc'); tron(g, 130.4, 248, 2, '#2a0d02');
    for (const [dx, dy, r] of [[30, -26, 4.6], [42, -6, 4], [14, -34, 4]]) { g.beginPath(); g.moveTo(140, 242); g.quadraticCurveTo(144 + dx * .35, 238 + dy * 1.2, 138 + dx, 244 + dy); net(g, p.noi[0], 2.2); tron(g, 138 + dx, 244 + dy, r, p.noi[0]); tron(g, 138 + dx, 244 + dy, r * .45, p.sap[2]); }
    for (let k = 0; k < 4; k++) long_(g, p, 138, 262, 1.9 + k * .22, 24 + k * 3, 4);
  }
  function veDen(g, p, phung) {
    chanDong(g, p); thanSap(g, p);
    phung ? vePhung(g, p) : veRong(g, p);
    // lớp bóng bầu của thân sáp phủ lại lên phù điêu cho ôm tròn
    g.save(); g.globalCompositeOperation = 'source-atop'; g.beginPath(); g.rect(70, 184, 160, 440); g.clip(); g.fillStyle = grad(g, 84, 0, 216, 0, [[0, 'rgba(40,0,0,.5)'], [.2, 'rgba(40,0,0,0)'], [.74, 'rgba(40,0,0,0)'], [1, 'rgba(40,0,0,.55)']]); g.fillRect(70, 184, 160, 440); g.restore();
    // song hỷ vàng trên đế sáp
    tron(g, 150, 662, 4, p.noi[0]);
    // hoa dây quanh đĩa
    for (const [x, y, r] of [[58, 690, 15], [244, 692, 13]]) { for (let i = 0; i < 4; i++) laTuoi(g, p, x, y, rnd(TAU), rnd(24, 38)); cucNho(g, x, y, r, p.hoa[0]); }
  }

  /* ================= Hoa lá tươi ================= */
  function laTuoi(g, p, x, y, goc, dai) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 6, 4, 'rgba(30,35,15,.3)');
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dai * .2, -dai * .36, dai * .7, -dai * .28, dai, 0); g.bezierCurveTo(dai * .7, dai * .28, dai * .2, dai * .36, 0, 0);
    const c = chon([p.la[1], p.la[2], p.la[1]]); g.fillStyle = grad(g, 0, -dai * .3, 0, dai * .3, [[0, p.la[3]], [.45, c], [.55, p.la[0]], [1, c]]); g.fill(); tat(g);
    g.beginPath(); g.moveTo(1, 0); g.lineTo(dai * .92, 0); net(g, 'rgba(245,255,225,.4)', 1);
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(dai * i / 6, 0); g.lineTo(dai * (i / 6 + .13), -dai * .13); g.moveTo(dai * i / 6, 0); g.lineTo(dai * (i / 6 + .13), dai * .13); net(g, 'rgba(245,255,225,.2)', .7); }
    g.restore();
  }
  function hong(g, x, y, r, [sang, m, toi]) { // mẫu đơn / hồng nhiều lớp
    g.save(); g.translate(x, y); bong(g, r * .35, r * .18, 'rgba(70,35,15,.35)'); tron(g, 0, 0, r * .8, m); tat(g);
    let a = rnd(TAU);
    for (let v = 0; v < 5; v++) { const R = r * (1 - v * .17), so = 7 - v; for (let k = 0; k < so; k++) { a += TAU / so + rnd(-.15, .15); g.save(); g.rotate(a); bong(g, r * .12, r * .04, 'rgba(100,45,20,.3)'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .25, -R * .72, R * .9, -R * .62, R, -R * .12); g.quadraticCurveTo(R * .9, 0, R * 1.01, R * .14); g.bezierCurveTo(R * .92, R * .62, R * .28, R * .68, 0, 0); g.fillStyle = toa(g, 0, 0, 0, R, [[0, toi], [.55, m], [1, sang]]); g.fill(); tat(g); g.beginPath(); g.moveTo(R * .7, -R * .44); g.quadraticCurveTo(R * 1.02, -R * .1, R * .9, R * .38); net(g, 'rgba(255,255,255,.4)', .9); g.restore(); } }
    for (let i = 0; i < 12; i++) tron(g, rnd(-r, r) * .13, rnd(-r, r) * .13, r * .035, '#ffd562');
    g.restore();
  }
  function cucNho(g, x, y, r, [sang, m, toi]) { // cúc đại đoá
    g.save(); g.translate(x, y); bong(g, r * .35, r * .18, 'rgba(70,35,15,.35)'); tron(g, 0, 0, r * .6, m); tat(g);
    for (let v = 0; v < 4; v++) { const R = r * (1 - v * .22), so = 24 - v * 4; for (let k = 0; k < so; k++) { const a = k / so * TAU + v * .13 + rnd(-.08, .08); g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(R * .6, -R * .17, R * rnd(.9, 1.05), rnd(-R * .08, R * .08)); g.quadraticCurveTo(R * .6, R * .17, 0, 0); g.fillStyle = toa(g, 0, 0, 0, R, [[0, toi], [.6, m], [1, sang]]); g.fill(); net(g, 'rgba(120,70,10,.2)', .6); g.restore(); } }
    tron(g, 0, 0, r * .13, toi); g.restore();
  }
  function ly(g, x, y, r, goc, p) { // hoa ly trắng sáu cánh
    const [sang, m, toi] = p.hoa[0];
    g.save(); g.translate(x, y); g.rotate(goc);
    for (const v of [0, 1]) for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * TAU / 3 + v * TAU / 6); bong(g, r * .2, r * .1, 'rgba(70,45,20,.34)'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .42, r * .72, -r * .34, r * 1.06, 0); g.bezierCurveTo(r * .72, r * .34, r * .2, r * .42, 0, 0); g.fillStyle = toa(g, 0, 0, 0, r, [[0, '#c9d27c'], [.28, m], [.62, sang], [1, '#ffffff']]); g.fill(); tat(g); net(g, toi, .7); g.beginPath(); g.moveTo(r * .1, 0); g.quadraticCurveTo(r * .55, -r * .04, r * .94, 0); net(g, 'rgba(170,150,80,.5)', 1.2); for (let i = 0; i < 7; i++) tron(g, rnd(r * .2, r * .55), rnd(-r * .12, r * .12), r * .016, 'rgba(180,90,40,.7)'); g.restore(); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3, ex = Math.cos(a) * r * .5, ey = Math.sin(a) * r * .5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .4, ey * .9, ex, ey); net(g, '#cdd58a', 1.4); bau(g, ex, ey, r * .07, r * .032, '#b8681f', a + 1.4); }
    g.restore();
  }
  const baby = (g, x, y, R, n) => { for (let i = 0; i < n; i++) { const px = x + rnd(-R, R), py = y + rnd(-R, R); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + px) / 2 + rnd(-8, 8), (y + py) / 2, px, py); net(g, 'rgba(90,120,70,.5)', .9); for (let k = 0; k < 3; k++) { const qx = px + rnd(-5, 5), qy = py + rnd(-5, 5); tron(g, qx, qy, rnd(2.4, 4), '#fffdf5'); tron(g, qx, qy, 1, '#e7c25a'); } } };
  // Chùm hoa phủ góc các tấm nền sáng
  function veNhanh(g, p) {
    for (const [a, l] of [[.2, 470], [1.38, 470], [.78, 420]]) { const ex = Math.cos(a) * l, ey = Math.sin(a) * l; g.beginPath(); g.moveTo(40, 40); g.quadraticCurveTo(ex * .45 + 40, ey * .65, ex, ey); net(g, p.la[0], 4); for (let t = .18; t <= 1; t += .062) { const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * (ex * .45 + 40) + t * t * ex, y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * ey * .65 + t * t * ey; for (const s of [-1, 1]) laTuoi(g, p, x, y, a + s * rnd(.6, 1.1), rnd(36, 78) * (1.15 - t * .5)); if (t > .6 && rnd() < .6) tron(g, x + rnd(-24, 24), y + rnd(-24, 24), rnd(4, 7), chon([p.vang[0], p.hoa[0][1], p.hoa[1][0]])); } }
    for (let i = 0; i < 26; i++) laTuoi(g, p, rnd(60, 200), rnd(60, 200), rnd(TAU), rnd(50, 100));
    baby(g, 250, 120, 70, 14); baby(g, 120, 260, 70, 14);
    ly(g, 262, 188, 80, -.3, p); ly(g, 84, 290, 58, .9, p);
    hong(g, 138, 132, 92, p.hoa[0]); hong(g, 262, 76, 50, p.hoa[2]); hong(g, 66, 190, 46, p.hoa[2]);
    cucNho(g, 188, 238, 48, p.hoa[1]); cucNho(g, 336, 130, 32, p.hoa[1]); cucNho(g, 52, 62, 42, p.hoa[1]);
    ly(g, 366, 236, 36, .4, p); cucNho(g, 128, 368, 24, p.hoa[0]);
  }

  /* ================= Bình hoa trên bàn thờ ================= */
  function veBinh(g, p) { // 360×520, đáy bình y 505
    bau(g, 180, 506, 100, 12, toa(g, 180, 506, 5, 104, [[0, 'rgba(30,12,0,.55)'], [1, 'rgba(30,12,0,0)']]));
    // cành lay ơn cao
    for (const [x1, y1, c] of [[110, 26, 2], [258, 44, 2], [184, 12, 0]]) { g.beginPath(); g.moveTo(180, 320); g.quadraticCurveTo((180 + x1) / 2 - 10, 170, x1, y1); net(g, p.la[1], 4.5); for (let t = .4; t <= 1; t += .085) { const x = 180 + (x1 - 180) * t + rnd(-6, 6) - Math.sin(t * Math.PI) * 10, y = 320 + (y1 - 320) * t; t > .94 ? bau(g, x, y, 5, 11, p.la[3]) : hong(g, x + (rnd() < .5 ? -9 : 9), y, 21 - t * 9, p.hoa[c]); } }
    for (let i = 0; i < 40; i++) laTuoi(g, p, 180 + rnd(-50, 50), 270 + rnd(-40, 30), rnd(-Math.PI - .5, .5), rnd(54, 108));
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(180, 320); g.quadraticCurveTo(180 + s * (40 + k * 26), 120 + k * 50, 180 + s * (110 + k * 22), 90 + k * 76); net(g, p.la[k % 2 ? 2 : 1], 3.4); }
    baby(g, 80, 200, 52, 11); baby(g, 288, 190, 52, 11);
    ly(g, 116, 178, 52, -.5, p); ly(g, 252, 160, 48, .35, p);
    cucNho(g, 190, 148, 43, p.hoa[1]); cucNho(g, 92, 262, 36, p.hoa[1]); cucNho(g, 276, 256, 38, p.hoa[1]);
    hong(g, 170, 236, 52, p.hoa[0]); hong(g, 238, 296, 34, p.hoa[2]); hong(g, 112, 316, 30, p.hoa[0]);
    // bình sứ vẽ men
    const binh = () => { g.beginPath(); g.moveTo(134, 318); g.lineTo(226, 318); g.bezierCurveTo(214, 336, 208, 346, 214, 362); g.bezierCurveTo(278, 384, 278, 448, 226, 486); g.lineTo(232, 502); g.quadraticCurveTo(180, 514, 128, 502); g.lineTo(134, 486); g.bezierCurveTo(82, 448, 82, 384, 146, 362); g.bezierCurveTo(152, 346, 146, 336, 134, 318); g.closePath(); };
    bong(g, 16, 8); binh(); g.fillStyle = grad(g, 96, 0, 264, 0, [[0, p.su[2]], [.3, p.su[0]], [.62, p.su[1]], [1, p.su[2]]]); g.fill(); tat(g);
    g.save(); binh(); g.clip();
    for (const y of [330, 370, 478]) { g.fillStyle = p.men; g.fillRect(80, y, 200, 3); g.fillRect(80, y + 7, 200, 1.4); }
    for (let x = 98; x < 270; x += 19) { may(g, x, 352, .18, p.men, 1.4); g.beginPath(); g.moveTo(x - 8, 502); g.quadraticCurveTo(x, 476, x + 8, 502); net(g, p.men, 1.6); }
    chuHy(g, 180, 428, 62, p.men);
    for (const s of [-1, 1]) { may(g, 180 + s * 58, 408, .62, p.men, 2); may(g, 180 + s * 52, 456, .45, p.men, 1.6); }
    g.fillStyle = grad(g, 126, 0, 148, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(126, 366, 22, 120);
    g.restore();
    bau(g, 180, 318, 46, 7, p.vang[1]); bau(g, 180, 318, 38, 4.5, p.go[0]);
    g.beginPath(); g.moveTo(130, 503); g.quadraticCurveTo(180, 515, 230, 503); net(g, p.vang[1], 4);
    for (let i = 0; i < 9; i++) laTuoi(g, p, 180 + rnd(-40, 40), 314, rnd(-.2, Math.PI + .2), rnd(24, 44));
    cucNho(g, 146, 318, 24, p.hoa[0]); hong(g, 214, 316, 27, p.hoa[2]);
  }

  /* ================= Mâm ngũ quả ================= */
  function qua(g, x, y, rx, ry, [sang, m, toi], goc = 0, hat = 160, hatMau = '255,250,200') {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 12, 7, 'rgba(60,30,0,.4)'); bau(g, 0, 0, rx, ry, toa(g, -rx * .36, -ry * .42, 0, Math.max(rx, ry) * 1.55, [[0, sang], [.42, m], [1, toi]])); tat(g);
    for (let i = 0; i < hat; i++) { const a = rnd(TAU), d = Math.sqrt(rnd()) * .94; tron(g, Math.cos(a) * rx * d, Math.sin(a) * ry * d, rnd(.6, 1.5), rnd() < .5 ? `rgba(${hatMau},${rnd(.15, .5)})` : `rgba(70,45,0,${rnd(.08, .3)})`); }
    bau(g, -rx * .38, -ry * .46, rx * .2, ry * .11, 'rgba(255,255,255,.5)', -.6); g.restore();
  }
  function veMam(g, p) { // 400×380, đáy y 366
    bau(g, 200, 366, 140, 12, toa(g, 200, 366, 5, 144, [[0, 'rgba(30,12,0,.55)'], [1, 'rgba(30,12,0,0)']]));
    // chân mâm đồng
    bong(g, 10, 6); g.beginPath(); g.moveTo(120, 362); g.bezierCurveTo(126, 336, 176, 338, 172, 292); g.lineTo(228, 292); g.bezierCurveTo(224, 338, 274, 336, 280, 362); g.quadraticCurveTo(200, 378, 120, 362); g.fillStyle = dongGrad(g, p, 120, 0, 280, 0); g.fill(); tat(g);
    for (const y of [322, 348]) { g.beginPath(); g.ellipse(200, y, y > 330 ? 58 : 33, 7, 0, 0, Math.PI); net(g, p.dong[0], 2.4); }
    // nải chuối xoè phía sau
    for (let k = 0; k < 9; k++) { const a = -Math.PI + .3 + k / 8 * (Math.PI - .6); g.save(); g.translate(200 + Math.cos(a) * 62, 258 + Math.sin(a) * 52); g.rotate(a + .12); bong(g, 8, 5, 'rgba(50,35,0,.45)'); g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(46, -22, 88, -16, 108, -34); g.lineTo(114, -28); g.bezierCurveTo(100, 6, 48, 20, 0, 14); g.closePath(); g.fillStyle = grad(g, 0, -22, 0, 18, [[0, '#f6f29a'], [.35, '#d9d24a'], [.7, '#9fae2a'], [1, '#5c7217']]); g.fill(); tat(g); g.beginPath(); g.moveTo(8, -4); g.bezierCurveTo(46, -8, 80, -6, 104, -28); net(g, 'rgba(255,255,210,.65)', 1.6); tron(g, 111, -31, 4, '#4a3410'); g.restore(); }
    // mãng cầu
    const cau = (x, y, r) => { qua(g, x, y, r, r * .96, ['#e8f2b0', '#98b855', '#476123'], 0, 30); for (let ry = -r + 7; ry < r - 3; ry += 10) for (let rx = -r + 6 + (Math.round(ry / 10) % 2 ? 5 : 0); rx < r - 3; rx += 11) if (rx * rx + ry * ry < (r - 4) ** 2) { tron(g, x + rx, y + ry, 5.4, toa(g, x + rx - 2, y + ry - 2.4, 0, 7, [[0, 'rgba(240,250,190,.95)'], [.55, 'rgba(150,180,80,.8)'], [1, 'rgba(60,85,30,.6)']])); } };
    // bưởi giữa
    qua(g, 200, 196, 68, 70, ['#f1f6a8', '#bccf52', '#66801f'], 0, 520); g.beginPath(); g.moveTo(200, 130); g.quadraticCurveTo(202, 116, 212, 110); net(g, '#5c4618', 6); laTuoi(g, p, 208, 116, -.5, 58); laTuoi(g, p, 204, 118, -2.5, 46);
    cau(114, 246, 38); cau(288, 238, 35);
    // đu đủ, xoài
    qua(g, 156, 270, 52, 32, ['#ffe9a0', '#f4a92c', '#a85a08'], .32, 150); qua(g, 250, 276, 48, 31, ['#fff0a8', '#f7bb2e', '#b46c0c'], -.36, 150);
    qua(g, 76, 280, 27, 25, ['#ffd9a0', '#f0852a', '#9c3e06'], 0, 70); qua(g, 328, 278, 26, 24, ['#ffd9a0', '#f0852a', '#9c3e06'], 0, 70);
    qua(g, 204, 296, 28, 25, ['#ffc89a', '#e4602a', '#8f2408'], 0, 70); laTuoi(g, p, 204, 272, -2.2, 30);
    // nho
    for (const [x, y] of [[110, 284], [296, 288]]) for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) qua(g, x + (c - (3 - r) / 2) * 15, y + r * 11, 9, 9.4, ['#e9fbb4', '#8fbb48', '#3f661a'], 0, 5);
    // đĩa mâm
    dia(g, p, 0, 0, 0);
    bong(g, 12, 8, 'rgba(40,20,0,.45)'); g.beginPath(); g.moveTo(48, 304); g.bezierCurveTo(80, 332, 130, 338, 200, 338); g.bezierCurveTo(270, 338, 320, 332, 352, 304); g.quadraticCurveTo(200, 330, 48, 304); g.fillStyle = dongGrad(g, p, 48, 0, 352, 0); g.fill(); tat(g);
    g.beginPath(); g.moveTo(48, 304); g.quadraticCurveTo(200, 330, 352, 304); net(g, p.dong[0], 4);
    for (let i = 1; i < 22; i++) { const t = i / 22; tron(g, 48 + t * 304, 306 + Math.sin(t * Math.PI) * 22, 3, p.dong[3]); tron(g, 47.4 + t * 304, 305.2 + Math.sin(t * Math.PI) * 22, 1.8, p.dong[0]); }
  }

  /* ================= Lư hương ================= */
  function veLu(g, p) { // 300×330, đáy y 318
    bau(g, 150, 318, 108, 11, toa(g, 150, 318, 5, 110, [[0, 'rgba(30,12,0,.55)'], [1, 'rgba(30,12,0,0)']]));
    // ba nén nhang
    for (const [x, x1, y1] of [[132, 112, 20], [150, 150, 6], [168, 190, 24]]) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x1, y1); net(g, '#a9772f', 3.4); g.beginPath(); g.moveTo(x, 176); g.lineTo(x + (x1 - x) * .45, 176 + (y1 - 176) * .45); net(g, '#a3262a', 3.8); bong(g, 10, 0, 'rgba(255,150,50,.95)'); tron(g, x1, y1, 3.6, '#ffb04a'); tat(g); tron(g, x1, y1 - 4, 2.4, '#d8d0c4'); }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(150 + s * 66, 214); g.bezierCurveTo(150 + s * 130, 180, 150 + s * 132, 246, 150 + s * 74, 252); bong(g, 6, 4); net(g, p.dong[3], 14); tat(g); net(g, p.dong[1], 9); g.beginPath(); g.moveTo(150 + s * 70, 210); g.bezierCurveTo(150 + s * 122, 184, 150 + s * 124, 232, 150 + s * 90, 244); net(g, p.dong[0], 2.4); }
    for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(150 + s * 60 - 16, 268); g.quadraticCurveTo(150 + s * 66 - 18, 302, 150 + s * 76 - 15, 318); g.lineTo(150 + s * 76 + 12, 318); g.quadraticCurveTo(150 + s * 62, 298, 150 + s * 60 + 16, 268); g.fillStyle = dongGrad(g, p, 150 + s * 70 - 20, 0, 150 + s * 70 + 20, 0); g.fill(); }
    bong(g, 14, 8); g.beginPath(); g.moveTo(66, 180); g.lineTo(234, 180); g.bezierCurveTo(262, 232, 234, 286, 150, 288); g.bezierCurveTo(66, 286, 38, 232, 66, 180); g.fillStyle = dongGrad(g, p, 50, 0, 250, 0); g.fill(); tat(g);
    for (const y of [198, 262]) { g.beginPath(); g.moveTo(y < 230 ? 60 : 68, y); g.quadraticCurveTo(150, y + 14, y < 230 ? 240 : 232, y); net(g, p.dong[3], 2.6); g.beginPath(); g.moveTo(y < 230 ? 60 : 68, y - 3); g.quadraticCurveTo(150, y + 11, y < 230 ? 240 : 232, y - 3); net(g, p.dong[0], 1.4); }
    chuHy(g, 150, 237, 52, p.dong[3]); chuHy(g, 149, 235, 52, p.dong[0]);
    for (const s of [-1, 1]) { may(g, 150 + s * 56, 230, .6, p.dong[3], 2.4); may(g, 150 + s * 55, 228, .6, p.dong[0], 1.2); }
    bau(g, 150, 180, 90, 15, dongGrad(g, p, 60, 0, 240, 0)); bau(g, 150, 178, 74, 9.6, '#7b6a58');
    for (let i = 0; i < 260; i++) { const a = rnd(TAU), d = Math.sqrt(rnd()); tron(g, 150 + Math.cos(a) * 70 * d, 178 + Math.sin(a) * 8.4 * d, rnd(.6, 1.6), chon(['#b8ab9a', '#8d7c68', '#ded4c6', '#5e4e3d'])); }
    g.beginPath(); g.ellipse(150, 180, 90, 15, 0, 0, TAU); net(g, p.dong[0], 2);
  }

  /* ================= Án thư (bàn thờ) ================= */
  function veBan(g, p) { // 900×330, mặt bàn y 20..70
    // chân quỳ
    for (const s of [-1, 1]) {
      const X = v => 450 + s * v;
      bau(g, X(372), 322, 62, 8, 'rgba(30,12,0,.35)');
      bong(g, 12, 6, 'rgba(25,10,0,.45)');
      g.beginPath(); g.moveTo(X(412), 84); g.bezierCurveTo(X(440), 160, X(388), 214, X(398), 268); g.bezierCurveTo(X(402), 292, X(434), 292, X(420), 318); g.lineTo(X(368), 320); g.bezierCurveTo(X(344), 286, X(372), 272, X(352), 232); g.bezierCurveTo(X(332), 200, X(330), 150, X(340), 84); g.closePath(); g.fillStyle = grad(g, X(330), 0, X(430), 0, [[0, p.go[0]], [.45, p.go[2]], [1, p.go[0]]]); g.fill(); tat(g);
      g.save(); g.clip(); vanGo(g, p, 450 + (s < 0 ? -445 : 325), 80, 120, 245, true); g.restore();
      cuon(g, p, X(378), 130, 24, s < 0 ? 0 : Math.PI, s * 4.6, 8, true); laCham(g, p, X(380), 156, 1.57 - s * .14, 74); laCham(g, p, X(384), 296, s < 0 ? Math.PI - .4 : .4, 34); hoaCham(g, p, X(384), 106, 17);
    }
    // diềm lộng dưới mặt bàn
    const diem = () => { g.beginPath(); g.moveTo(106, 80); g.lineTo(794, 80); g.lineTo(794, 160); g.bezierCurveTo(742, 156, 730, 196, 686, 184); g.bezierCurveTo(646, 170, 620, 206, 582, 198); g.bezierCurveTo(546, 188, 520, 252, 450, 252); g.bezierCurveTo(380, 252, 354, 188, 318, 198); g.bezierCurveTo(280, 206, 254, 170, 214, 184); g.bezierCurveTo(170, 196, 158, 156, 106, 160); g.closePath(); };
    bong(g, 16, 8, 'rgba(25,10,0,.45)'); diem(); g.fillStyle = goGrad(g, p, 0, 80, 0, 252); g.fill(); tat(g);
    g.save(); diem(); g.clip(); vanGo(g, p, 100, 80, 700, 180); g.fillStyle = grad(g, 0, 80, 0, 110, [[0, 'rgba(15,5,0,.6)'], [1, 'rgba(15,5,0,0)']]); g.fillRect(100, 80, 700, 40); g.restore();
    diem(); net(g, p.vang[1], 4);
    g.save(); g.translate(450, 0); g.scale(.965, .93); g.translate(-450, 6); diem(); net(g, p.vang[3], 1.6); g.restore();
    for (const s of [-1, 1]) {
      const X = v => 450 + s * v;
      for (const [x, y, r, a, v] of [[92, 148, 30, 0, 5], [160, 126, 25, 3.1, -5], [226, 148, 22, 0, 5], [290, 122, 20, 3.1, -5]]) cuon(g, p, X(x), y, r, s < 0 ? Math.PI - a : a, -s * v, 8.5, true);
      for (const [x, y, a, l] of [[66, 196, .5, 48], [122, 172, -.2, 52], [192, 156, .45, 40], [258, 128, -.3, 42], [96, 108, -.5, 40], [330, 142, .2, 36]]) laCham(g, p, X(x), y, s < 0 ? Math.PI - a : a, l);
      for (const [x, y, r] of [[124, 120, 14], [196, 118, 10], [312, 160, 10]]) hoaCham(g, p, X(x), y, r);
    }
    // mặt hổ phù / song hỷ giữa diềm
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) laCham(g, p, 450 + s * 34, 162 + k * 4, s < 0 ? Math.PI - .55 + k * .42 : .55 - k * .42, 66 - k * 8);
    bong(g, 10, 6, 'rgba(15,5,0,.5)'); tron(g, 450, 160, 54, vangGrad(g, p, 396, 106, 504, 214)); tat(g); tron(g, 450, 160, 43, toa(g, 436, 144, 3, 60, [[0, p.go[2]], [1, p.go[0]]]));
    for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; tron(g, 450 + Math.cos(a) * 48.5, 160 + Math.sin(a) * 48.5, 2.8, p.vang[3]); }
    chuHy(g, 450, 163, 58, vangGrad(g, p, 420, 134, 480, 192));
    // mặt bàn: mặt gỗ bóng nhìn hơi từ trên, nẹp cạnh
    bong(g, 14, 8, 'rgba(25,10,0,.45)'); g.beginPath(); g.moveTo(40, 20); g.lineTo(860, 20); g.lineTo(894, 58); g.lineTo(6, 58); g.closePath(); g.fillStyle = grad(g, 0, 20, 0, 58, [[0, p.go[1]], [.5, p.go[2]], [1, p.go[3]]]); g.fill(); tat(g);
    g.save(); g.clip(); vanGo(g, p, 0, 20, 900, 40, false, 1.6);
    for (const [x, w] of [[220, 150], [520, 240], [760, 90]]) { g.fillStyle = grad(g, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(255,220,170,0)'], [.5, 'rgba(255,220,170,.28)'], [1, 'rgba(255,220,170,0)']]); g.fillRect(x - w / 2, 20, w, 40); }
    g.restore();
    g.fillStyle = grad(g, 0, 58, 0, 90, [[0, p.go[3]], [.2, p.go[2]], [.7, p.go[1]], [1, p.go[0]]]); g.fillRect(6, 58, 888, 30);
    vanGo(g, p, 6, 58, 888, 30);
    g.fillStyle = vangGrad(g, p, 0, 58, 900, 58); g.fillRect(6, 57, 888, 3); g.fillRect(14, 83, 872, 2.4);
    for (let x = 26; x < 880; x += 17) hatVang(g, p, x, 71.5, 3.6);
    // khăn gấm thêu rủ giữa bàn
    const khan = () => { g.beginPath(); g.moveTo(330, 22); g.lineTo(570, 22); g.lineTo(584, 60); g.lineTo(580, 96); g.quadraticCurveTo(450, 112, 320, 96); g.lineTo(316, 60); g.closePath(); };
    bong(g, 9, 5, 'rgba(25,10,0,.45)'); khan(); g.fillStyle = grad(g, 316, 0, 584, 0, [[0, p.vai[2]], [.28, p.vai[0]], [.55, p.vai[1]], [.75, p.vai[0]], [1, p.vai[2]]]); g.fill(); tat(g);
    g.save(); khan(); g.clip(); for (let x = 326; x < 590; x += 30) { dongTien(g, x, 44, 11, p.hoaVan, .35); dongTien(g, x + 15, 82, 11, p.hoaVan, .35); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .6)})`; g.fillRect(rnd(316, 584), rnd(22, 112), rnd(2, 7), .8); } g.restore();
    g.beginPath(); g.moveTo(322, 90); g.quadraticCurveTo(450, 106, 578, 90); net(g, p.vang[2], 3); g.beginPath(); g.moveTo(318, 62); g.lineTo(582, 62); net(g, p.vang[2], 1.6);
    for (let x = 324; x <= 578; x += 6) { const y = 96 + Math.sin((x - 320) / 260 * Math.PI) * 8; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + rnd(-1.5, 1.5), y + rnd(15, 21)); net(g, x % 12 ? p.vang[1] : p.vang[2], 2); tron(g, x, y, 2.2, p.vang[0]); }
  }

  /* ================= Khung ảnh chạm thếp vàng ================= */
  // 640×860, ô ảnh: x 60..580, y 76..800, đỉnh vòm bán kính 260 tâm (320,336)
  const cua = (g, no) => { g.beginPath(); g.moveTo(60 - no, 800 + no); g.lineTo(60 - no, 336); g.arc(320, 336, 260 + no, Math.PI, TAU); g.lineTo(580 + no, 800 + no); g.closePath(); };
  function veKhung(g, p) {
    const ngoai = new Path2D(); ngoai.moveTo(22, 838); ngoai.lineTo(22, 336); ngoai.arc(320, 336, 298, Math.PI, TAU); ngoai.lineTo(618, 838); ngoai.closePath();
    ngoai.moveTo(60, 800); ngoai.lineTo(580, 800); ngoai.lineTo(580, 336); ngoai.arc(320, 336, 260, 0, Math.PI, true); ngoai.closePath();
    g.save(); bong(g, 20, 12, 'rgba(40,18,0,.45)'); g.fillStyle = goGrad(g, p, 0, 0, 640, 860); g.fill(ngoai, 'evenodd'); tat(g); g.clip(ngoai, 'evenodd'); vanGo(g, p, 0, 0, 640, 860, true); g.restore();
    for (const [no, w] of [[3, 8], [34, 6]]) { cua(g, no); g.lineWidth = w; g.strokeStyle = vangGrad(g, p, 0, 0, 640, 860); g.stroke(); cua(g, no + w * .65); net(g, p.vang[3], 1.4); }
    // hạt chuỗi và lá chạm dọc khung
    const diem = [];
    for (let y = 790; y > 336; y -= 21) diem.push([41, y, -Math.PI / 2]);
    for (let a = Math.PI; a <= TAU + .001; a += 21 / 279) diem.push([320 + Math.cos(a) * 279, 336 + Math.sin(a) * 279, a + Math.PI / 2]);
    for (let y = 357; y < 800; y += 21) diem.push([599, y, Math.PI / 2]);
    diem.forEach(([x, y, a], i) => { if (i % 2) hatVang(g, p, x, y, 5); else for (const s of [-1, 1]) laCham(g, p, x, y, a + s * .55, 19); });
    for (let x = 60; x <= 580; x += 26) hatVang(g, p, x, 819, 5.4);
    // bệ dưới
    for (const s of [-1, 1]) { cuon(g, p, 320 + s * 232, 812, 30, s < 0 ? 0 : Math.PI, s * 5, 11, true); hoaCham(g, p, 320 + s * 286, 822, 28); laCham(g, p, 320 + s * 276, 800, -Math.PI / 2 + s * .3, 56); laCham(g, p, 320 + s * 200, 826, s < 0 ? .0 : Math.PI, 66); }
    hoaCham(g, p, 320, 822, 24); for (const s of [-1, 1]) laCham(g, p, 320 + s * 18, 822, s < 0 ? Math.PI : 0, 54);
    // mũ khung: cuộn mây ôm song hỷ
    for (const s of [-1, 1]) { cuon(g, p, 320 + s * 78, 58, 33, s < 0 ? 0 : Math.PI, -s * 5.2, 12, true); cuon(g, p, 320 + s * 134, 74, 22, s < 0 ? 0 : Math.PI, -s * 4.8, 8, true); laCham(g, p, 320 + s * 44, 38, s < 0 ? Math.PI + .12 : -.12, 66); laCham(g, p, 320 + s * 112, 54, s < 0 ? Math.PI - .28 : .28, 60); }
    bong(g, 10, 6, 'rgba(15,5,0,.5)'); tron(g, 320, 46, 40, vangGrad(g, p, 280, 6, 360, 86)); tat(g); tron(g, 320, 46, 31, toa(g, 308, 34, 2, 42, [[0, '#d83a30'], [1, '#79080f']])); chuHy(g, 320, 48, 42, p.vang[0]);
    for (const s of [-1, 1]) { hoaCham(g, p, 320 + s * 262, 336, 20); for (const a of [-1.2, 1.2]) laCham(g, p, 320 + s * 262, 336, Math.PI / 2 * (a > 0 ? 1 : -1), 48); }
  }

  /* ================= Nền tấm đậm (lặp được) ================= */
  function veDam(g, p, S) {
    const lap = f => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.save(); g.translate(dx, dy); const s = seed; f(); seed = s; g.restore(); } };
    if (p.dam === 'ngoc') {
      g.fillStyle = '#0f4438'; g.fillRect(0, 0, S, S);
      lap(() => { for (let i = 0; i < 14; i++) { const x = rnd(S), y = rnd(S), r = rnd(80, 200); tron(g, x, y, r, toa(g, x, y, 0, r, [[0, rnd() < .5 ? 'rgba(60,140,112,.26)' : 'rgba(2,24,18,.3)'], [1, 'rgba(0,0,0,0)']])); } });
      lap(() => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 150 + (r % 2) * 75, y = r * 150 + 40; dongTien(g, x, y, 34, '190,225,190', .16); may(g, x + 75, y + 76, .7, 'rgba(210,225,170,.13)'); } });
      for (let i = 0; i < 4200; i++) { g.fillStyle = rnd() < .5 ? `rgba(190,240,215,${rnd(.03, .13)})` : `rgba(0,15,10,${rnd(.08, .24)})`; g.fillRect(rnd(S), rnd(S), rnd(2, 12), .9); }
    } else {
      const ho = p.dam === 'ho';
      g.fillStyle = ho ? '#6a3c13' : '#3a1d10'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 4; i++) { const x = i * S / 4; g.fillStyle = grad(g, x, 0, x + S / 4, 0, [[0, 'rgba(10,3,0,.42)'], [.12, 'rgba(255,190,120,.07)'], [.55, 'rgba(255,190,120,.015)'], [1, 'rgba(10,3,0,.28)']]); g.fillRect(x, 0, S / 4, S); }
      lap(() => { for (let i = 0; i < 520; i++) { const x = rnd(S), y = rnd(S), l = rnd(60, 240), a = rnd(.07, .28); g.beginPath(); for (let t = 0; t <= l; t += 10) g.lineTo(x + Math.sin((y + t) / 47 + x / 23) * 4 + Math.sin((y + t) / 17 + x) * 1.2, y + t); net(g, rnd() < .6 ? `rgba(18,6,0,${a})` : `rgba(255,196,125,${a * .5})`, rnd(.7, 2.4)); } });
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(12,4,0,${rnd(.1, .3)})`; g.fillRect(rnd(S), rnd(S), 1, rnd(2, 6)); }
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(10,3,0,.6)'; g.fillRect(i * S / 4, 0, 2.4, S); g.fillStyle = 'rgba(255,200,130,.14)'; g.fillRect(i * S / 4 + 2.4, 0, 1.4, S); }
    }
    for (let i = 0; i < 90; i++) tron(g, rnd(S), rnd(S), rnd(.5, 1.5), `rgba(255,215,130,${rnd(.18, .6)})`);
  }


  /* ================= Rồng phượng bằng khói vàng (đầu bay, mặt quay sang phải) ================= */
  const KHOI = { noi: ['#fff3b8', '#eeb83a', '#9a6412'], sap: ['#6a3206', '#8c4a0a', '#c2380f', '#f77a5c'] };
  function veRongKhoi(g) {
    for (let i = 0; i < 70; i++) { const x = rnd(20, 190), y = 150 + rnd(-46, 56), r = rnd(12, 38); tron(g, x, y, r, toa(g, x, y, 0, r, [[0, `rgba(255,206,92,${.1 + x / 900})`], [1, 'rgba(255,206,92,0)']])); }
    for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(176, 150 + rnd(-30, 36)); g.bezierCurveTo(120, 150 + rnd(-90, 100), 70, 150 + rnd(-80, 90), rnd(4, 40), 150 + rnd(-90, 100)); net(g, `rgba(${k % 2 ? '214,150,30' : '255,226,130'},${rnd(.35, .8)})`, rnd(1.4, 4)); }
    g.save(); g.translate(158, 168); g.scale(2.25, 2.25); bong(g, 10, 0, 'rgba(255,170,40,.9)'); dauRong(g, KHOI); g.restore();
  }
  function vePhungKhoi(g) {
    for (let i = 0; i < 60; i++) { const x = rnd(20, 250), y = 170 + rnd(-60, 70), r = rnd(14, 40); tron(g, x, y, r, toa(g, x, y, 0, r, [[0, `rgba(255,196,86,${.08 + x / 1600})`], [1, 'rgba(255,196,86,0)']])); }
    g.save(); bong(g, 8, 0, 'rgba(255,170,40,.85)');
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(200, 182); g.bezierCurveTo(140, 182 + k * 34, 90, 168 - k * 8, 22 + Math.abs(k) * 7, 178 + k * 40); net(g, k % 2 ? KHOI.noi[0] : KHOI.noi[1], 5 - Math.abs(k) * .5); for (let t = .25; t < .95; t += .08) { const x = 200 - 175 * t, y = 182 + k * 40 * t * t + k * 8 * Math.sin(t * 6); for (const s of [-1, 1]) long_(g, KHOI, x, y, Math.PI + s * .7 + k * .08, 24 - t * 10, 4); } const x = 24 + Math.abs(k) * 7, y = 178 + k * 40; bau(g, x, y, 14, 10, KHOI.noi[0]); bau(g, x, y, 9, 6.4, KHOI.sap[2]); tron(g, x, y, 3, KHOI.noi[0]); }
    for (let i = 10; i >= 0; i--) long_(g, KHOI, 218, 168, -2.55 + i * .13, 148 - i * 8, 15);
    for (let i = 7; i >= 0; i--) long_(g, KHOI, 224, 176, -2.05 + i * .13, 84 - i * 5, 11);
    for (let i = 6; i >= 0; i--) long_(g, KHOI, 210, 190, 2.45 - i * .12, 96 - i * 8, 11);
    bau(g, 222, 182, 40, 24, noiGrad(g, KHOI, 216, 176, 40), -.25);
    const co = duongCong([[248, 176], [286, 166], [286, 130], [304, 112], [326, 112]]);
    co.forEach(([x, y], i) => tron(g, x, y, 15 - i / co.length * 7, KHOI.noi[1]));
    co.forEach(([x, y], i) => { if (i % 4 === 2) { g.beginPath(); g.arc(x, y, 11 - i / co.length * 5, -.3, 2.2); net(g, KHOI.noi[2], 1.6); } });
    bau(g, 330, 112, 17, 13, noiGrad(g, KHOI, 326, 108, 18), .2);
    g.beginPath(); g.moveTo(343, 108); g.quadraticCurveTo(366, 110, 368, 128); g.quadraticCurveTo(354, 118, 340, 120); g.fillStyle = KHOI.noi[0]; g.fill(); net(g, KHOI.noi[2], 1.2);
    tron(g, 334, 109, 4.4, '#fff8dc'); tron(g, 335, 109, 2.3, '#4a1a02');
    for (const [x, y, r] of [[318, 74, 5.5], [292, 84, 5], [340, 66, 4.5]]) { g.beginPath(); g.moveTo(326, 101); g.quadraticCurveTo(x - 4, y + 24, x, y); net(g, KHOI.noi[0], 2.4); tron(g, x, y, r, KHOI.noi[0]); tron(g, x, y, r * .45, KHOI.sap[2]); }
    for (let k = 0; k < 4; k++) long_(g, KHOI, 322, 124, 2.0 + k * .2, 34 + k * 5, 4);
    g.restore();
  }

  /* ================= Đĩa đèn dầu trên sợi tim ================= */
  function veDia(g, p) { // 240×130
    g.save(); g.translate(-30, -652);
    bau(g, 150, 774, 76, 7, 'rgba(30,12,0,.35)');
    bong(g, 8, 5); g.beginPath(); g.moveTo(98, 770); g.bezierCurveTo(108, 748, 138, 756, 136, 730); g.lineTo(164, 730); g.bezierCurveTo(162, 756, 192, 748, 202, 770); g.quadraticCurveTo(150, 780, 98, 770); g.fillStyle = dongGrad(g, p, 98, 0, 202, 0); g.fill(); tat(g);
    dia(g, p, 710, 104, 14);
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(150 + i * 6, 750); g.quadraticCurveTo(150 + i * 22 - 11, 740, 150 + i * 22, 726); g.quadraticCurveTo(150 + i * 22 + 9, 740, 150 + i * 6, 750); g.fillStyle = dongGrad(g, p, 150 + i * 22 - 12, 0, 150 + i * 22 + 14, 0); g.fill(); net(g, p.dong[3], 1); }
    bau(g, 150, 708, 70, 9, toa(g, 150, 708, 2, 70, [[0, '#ffe9a8'], [1, p.dong[2]]]));
    g.beginPath(); g.moveTo(150, 710); g.quadraticCurveTo(146, 696, 152, 684); net(g, '#2b1408', 5);
    g.restore();
  }
  /* ================= Cây đèn nhỏ chúc phúc ================= */
  function veNen(g, p) { // 200×360, bấc ở y 104
    bau(g, 100, 346, 82, 9, 'rgba(30,12,0,.35)');
    bong(g, 8, 5); g.beginPath(); g.moveTo(36, 338); g.bezierCurveTo(52, 308, 90, 322, 84, 292); g.lineTo(116, 292); g.bezierCurveTo(110, 322, 148, 308, 164, 338); g.quadraticCurveTo(100, 354, 36, 338); g.fillStyle = dongGrad(g, p, 36, 0, 164, 0); g.fill(); tat(g);
    g.save(); g.translate(-50, 0); dia(g, p, 282, 84, 12); g.restore();
    const than = () => { g.beginPath(); g.moveTo(66, 118); g.lineTo(64, 282); g.quadraticCurveTo(100, 296, 136, 282); g.lineTo(134, 118); g.closePath(); };
    than(); g.fillStyle = grad(g, 64, 0, 136, 0, [[0, p.sap[0]], [.18, p.sap[1]], [.36, p.sap[3]], [.52, p.sap[2]], [1, p.sap[0]]]); g.fill();
    g.save(); than(); g.clip(); g.fillStyle = grad(g, 0, 118, 0, 190, [[0, 'rgba(255,205,130,.7)'], [1, 'rgba(255,205,130,0)']]); g.fillRect(60, 118, 80, 80);
    for (const [y, h] of [[178, 12], [252, 18]]) { g.fillStyle = grad(g, 64, 0, 136, 0, [[0, p.noi[2]], [.35, p.noi[0]], [1, p.noi[2]]]); g.fillRect(60, y, 80, h); }
    g.restore();
    chuHy(g, 100, 218, 46, grad(g, 0, 195, 0, 240, [[0, p.noi[0]], [1, p.noi[1]]]), p.sap[0]);
    bau(g, 100, 118, 35, 8, p.sap[2]); bau(g, 100, 119, 27, 5.4, '#ffdc9a');
    for (const [x, l] of [[74, 34], [90, 14], [122, 44]]) { g.beginPath(); g.moveTo(x - 6, 121); g.lineTo(x - 4, 121 + l); g.arc(x, 121 + l, 4.4, Math.PI, 0, true); g.lineTo(x + 6, 121); g.fillStyle = grad(g, x - 6, 0, x + 6, 0, [[0, p.sap[1]], [.4, p.sap[3]], [1, p.sap[1]]]); g.fill(); }
    g.beginPath(); g.moveTo(100, 118); g.quadraticCurveTo(96, 108, 102, 98); net(g, '#2b1408', 4);
  }

  /* ================= Hoành phi (bảng tiêu đề, cắt 9 mảnh) ================= */
  function veHoanh(g, p) { // 640×240
    const W = 640, H = 240;
    const nen = () => { g.beginPath(); g.moveTo(30, 10); g.lineTo(W - 30, 10); g.quadraticCurveTo(W - 28, 34, W - 8, 40); g.quadraticCurveTo(W - 22, H / 2, W - 8, H - 40); g.quadraticCurveTo(W - 28, H - 34, W - 30, H - 10); g.lineTo(30, H - 10); g.quadraticCurveTo(28, H - 34, 8, H - 40); g.quadraticCurveTo(22, H / 2, 8, 40); g.quadraticCurveTo(28, 34, 30, 10); g.closePath(); };
    bong(g, 10, 6, 'rgba(25,10,0,.5)'); nen(); g.fillStyle = grad(g, 0, 0, 0, H, [[0, p.go[2]], [.5, p.go[1]], [1, p.go[0]]]); g.fill(); tat(g);
    g.save(); nen(); g.clip(); vanGo(g, p, 0, 0, W, H);
    const l = p.dam === 'ngoc' ? ['#12493c', '#0b3329'] : p.dam === 'ho' ? ['#633410', '#46230a'] : ['#40200f', '#2a1208'];
    g.fillStyle = grad(g, 0, 40, 0, H - 40, [[0, l[0]], [1, l[1]]]); g.fillRect(40, 40, W - 80, H - 80);
    for (let i = 0; i < 520; i++) tron(g, rnd(46, W - 46), rnd(46, H - 46), rnd(.5, 1.4), `rgba(255,212,120,${rnd(.1, .42)})`);
    g.restore();
    nen(); net(g, vangGrad(g, p, 0, 0, W, H), 6);
    for (const [i, w] of [[36, 7], [47, 1.6]]) { g.strokeStyle = w > 3 ? vangGrad(g, p, 0, 0, W, H) : p.vang[1]; g.lineWidth = w; g.strokeRect(i, i, W - 2 * i, H - 2 * i); }
    for (let x = 140; x <= W - 140; x += 24) { hatVang(g, p, x, 23, 4.4); hatVang(g, p, x, H - 23, 4.4); }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      g.save(); g.translate(W / 2 + sx * (W / 2 - 42), H / 2 + sy * (H / 2 - 40)); g.scale(-sx, -sy);
      cuon(g, p, 44, 0, 20, Math.PI, 4.8, 8, true); cuon(g, p, 0, 44, 20, -1.57, -4.8, 8, true); laCham(g, p, 4, 4, .7, 44); laCham(g, p, 52, -12, .05, 40); laCham(g, p, -12, 52, 1.52, 24); hoaCham(g, p, 0, 0, 24); g.restore();
    }
    for (const x of [24, W - 24]) hoaCham(g, p, x, H / 2, 17);
  }
  /* ================= Trục cuốn thư ================= */
  function veTruc(g, p) { // 900×80
    const than = (x, w, y, h, mau) => { g.fillStyle = mau; g.beginPath(); g.roundRect(x, y, w, h, h / 2.4); g.fill(); };
    bong(g, 8, 6, 'rgba(25,10,0,.45)'); than(40, 820, 18, 44, grad(g, 0, 18, 0, 62, [[0, p.go[1]], [.3, p.go[3]], [.6, p.go[2]], [1, p.go[0]]])); tat(g);
    vanGo(g, p, 60, 20, 780, 40);
    for (const x of [62, 112, 772, 822]) { g.fillStyle = vangGrad(g, p, 0, 18, 0, 62); g.fillRect(x, 17, 16, 46); }
    for (let x = 150; x <= 750; x += 40) hatVang(g, p, x, 40, 4);
    for (const s of [-1, 1]) { const cx = 450 + s * 418; bong(g, 6, 4, 'rgba(25,10,0,.45)'); than(cx - 14, 28, 12, 56, vangGrad(g, p, cx - 14, 12, cx + 14, 68)); tat(g); tron(g, cx + s * 22, 40, 16, toa(g, cx + s * 22 - 5, 34, 1, 22, [[0, p.vang[0]], [.5, p.vang[1]], [1, p.vang[3]]])); }
  }

  /* ================= Gấm nền lặp liền mạch ================= */
  function veGam(g, p) { // 528×432
    const W = 528, H = 432;
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      g.save(); g.translate(dx, dy); const s = seed;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 132 + (r % 2) * 66, y = r * 108 + 30; dongTien(g, x, y, 31, p.hoaVan, .13); dongTien(g, x + 1, y + 1.5, 31, '255,255,250', .4); may(g, x + 66, y + 54, .7, `rgba(${p.hoaVan},.14)`); }
      for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,250,${rnd(.14, .5)})` : `rgba(${p.hoaVan},${rnd(.05, .13)})`; g.fillRect(rnd(W), rnd(H), rnd(2, 11), .8); }
      for (let i = 0; i < 60; i++) tron(g, rnd(W), rnd(H), rnd(.5, 1.7), `rgba(201,155,64,${rnd(.2, .65)})`);
      seed = s; g.restore();
    }
  }

  const VIEC = { 'khoi-rong': [400, 300, g => veRongKhoi(g)], 'khoi-phung': [400, 300, g => vePhungKhoi(g)], ngon: [160, 320, g => veNgon(g)] };
  for (const [ten, p] of Object.entries(BO)) Object.assign(VIEC, {
    [`lua-${ten}`]: [900, 1500, g => veLua(g, p, 900, 1500)],
    [`gam-${ten}`]: [528, 432, g => veGam(g, p)],
    [`dia-${ten}`]: [240, 130, g => veDia(g, p)],
    [`nen-${ten}`]: [200, 360, g => veNen(g, p)],
    [`hoanh-${ten}`]: [640, 240, g => veHoanh(g, p)],
    [`truc-${ten}`]: [900, 80, g => veTruc(g, p)],
    [`dam-${ten}`]: [600, 600, g => veDam(g, p, 600)],
    [`diem-${ten}`]: [800, 96, g => veDiem(g, p, 800, 96)],
    [`goc-${ten}`]: [600, 600, g => veGoc(g, p)],
    [`vien-${ten}`]: [300, 300, g => veVien(g, p)],
    [`hy-${ten}`]: [600, 600, g => veHy(g, p)],
    [`long-${ten}`]: [300, 1040, g => veDen(g, p, false)],
    [`phung-${ten}`]: [300, 1040, g => veDen(g, p, true)],
    [`ban-${ten}`]: [900, 330, g => veBan(g, p)],
    [`mam-${ten}`]: [400, 380, g => veMam(g, p)],
    [`binh-${ten}`]: [360, 520, g => veBinh(g, p)],
    [`lu-${ten}`]: [300, 330, g => veLu(g, p)],
    [`khung-${ten}`]: [640, 860, g => veKhung(g, p)],
    [`nhanh-${ten}`]: [500, 500, g => veNhanh(g, p)],
  });

  window.danhSach = Object.keys(VIEC);
  window.ve = ten => {
    const [W, H, f] = VIEC[ten];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    seed = 11 + [...ten.split('-')[0]].reduce((a, k) => (a * 31 + k.charCodeAt(0)) % 100000, 7);
    f(c.getContext('2d'));
    return c.toDataURL('image/webp', .84);
  };
}

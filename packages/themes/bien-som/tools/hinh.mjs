// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): bình minh trên biển và cổng hoa cưới trên cát.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 11;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(70,45,30,.35)', x = 0) => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; };
  const doc = (g, y0, y1, ds) => { const m = g.createLinearGradient(0, y0, 0, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };

  // Ba buổi sớm, trùng tên ba chủ đề trong theme.js
  const BUOI = {
    'binh-minh': {
      troi: [[0, '#3f98df'], [.38, '#77bdef'], [.7, '#b7e0f8'], [.9, '#e6f6fd'], [1, '#fbf6e0']],
      may: ['rgba(255,255,255,', 'rgba(240,249,255,', 'rgba(255,255,255,'],
      bien: [[0, '#0f5cb0'], [.3, '#1880d2'], [.68, '#3fb0e6'], [1, '#a5e3f4']], lap: 'rgba(255,255,255,',
      cat: [[0, '#ece8de'], [.2, '#f9f8f4'], [1, '#ffffff']],
      hoa: [['#f2f4f6', '#ffffff', '#cfd9e4'], ['#82ade8', '#cfe0f9', '#4e7cc0'], ['#fff3dc', '#ffffff', '#e5cfa6'], ['#aecdf3', '#e8f2ff', '#7ea2da']],
      la: ['#1f5c4a', '#377b60', '#68a085', '#9ec4aa'], so: ['#e6c69a', '#cfd9e6', '#f1e2c6'],
    },
    'ngoc-bich': {
      troi: [[0, '#52b3e0'], [.4, '#8dd3ee'], [.7, '#c6ecf6'], [.9, '#eafaf9'], [1, '#fdf7df']],
      may: ['rgba(255,255,255,', 'rgba(236,252,252,', 'rgba(255,255,255,'],
      bien: [[0, '#06759f'], [.32, '#10a0bf'], [.7, '#41cdcf'], [1, '#b5f0e8']], lap: 'rgba(255,255,255,',
      cat: [[0, '#ede9dc'], [.2, '#faf9f2'], [1, '#ffffff']],
      hoa: [['#f4f6f2', '#ffffff', '#d3ded6'], ['#ffd467', '#fff0be', '#dda532'], ['#8fd3dc', '#dcf5f7', '#55a8b6'], ['#ffeecb', '#fffbf0', '#e3c68c']],
      la: ['#12584c', '#22786a', '#4fa28e', '#93c9b4'], so: ['#e8c98f', '#c9e0da', '#f3e2bc'],
    },
    'hoang-hon': {
      troi: [[0, '#4a7fc4'], [.36, '#86ade0'], [.66, '#cfdcf0'], [.86, '#fde5cc'], [1, '#fcd09a']],
      may: ['rgba(255,236,214,', 'rgba(226,236,252,', 'rgba(255,250,240,'],
      bien: [[0, '#1c4688'], [.32, '#2f67ac'], [.68, '#6a9fd0'], [1, '#cbe0ee']], lap: 'rgba(255,222,165,',
      cat: [[0, '#efe6da'], [.2, '#faf6f0'], [1, '#ffffff']],
      hoa: [['#f3a070', '#ffd0b0', '#d0703f'], ['#ffcf72', '#ffe9b4', '#e2a23c'], ['#fff3e4', '#ffffff', '#e4ccae'], ['#93b2e4', '#d8e5fa', '#5f82c0']],
      la: ['#24584e', '#40775f', '#729a74', '#aabf95'], so: ['#e6b48a', '#d7c3a6', '#f1d8bd'],
    },
  };

  /* ---------- Trời, biển, cát ---------- */
  function veTroi(g, p, W, H) {
    g.fillStyle = doc(g, 0, H, p.troi); g.fillRect(0, 0, W, H);
    g.fillStyle = toa(g, W * .5, H, 10, W * .62, [[0, 'rgba(255,250,226,.9)'], [.3, 'rgba(255,232,180,.42)'], [1, 'rgba(255,224,180,0)']]); g.fillRect(0, 0, W, H);
    // tia nắng toả từ chân trời
    g.save(); g.translate(W * .5, H + 30);
    for (let i = 0; i < 22; i++) { const a = Math.PI + (i + .5) / 22 * Math.PI + rnd(-.04, .04), w = rnd(.012, .036); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, H * 1.1, a - w, a + w); g.fillStyle = toa(g, 0, 0, 20, H * 1.05, [[0, 'rgba(255,238,200,.2)'], [1, 'rgba(255,238,200,0)']]); g.fill(); }
    g.restore();
    // mây nhiều lớp, đậm dần về chân trời
    for (let c = 0; c < 34; c++) {
      const cx = rnd(-80, W + 80), cy = H * (.2 + rnd() ** .8 * .72), dai = rnd(60, 240), mau = chon(p.may);
      for (let k = 0; k < 26; k++) { const x = cx + rnd(-dai, dai), y = cy + rnd(-9, 9) - Math.cos((x - cx) / dai * 1.5) * rnd(14); g.save(); g.translate(x, y); g.scale(rnd(2.2, 4.4), 1); tron(g, 0, 0, rnd(7, 19), toa(g, 0, 0, 0, 19, [[0, mau + rnd(.1, .26) + ')'], [1, mau + '0)']])); g.restore(); }
    }
  }
  function veBien(g, p, W, H) {
    const bo = x => H * .36 + Math.sin(x / 150 + 1.2) * 28 + Math.sin(x / 47) * 6 - (x / W) * 46;
    g.fillStyle = doc(g, 0, H * .42, p.bien); g.fillRect(0, 0, W, H);
    // đường chân trời mềm và vệt nắng trên mặt nước
    g.fillStyle = doc(g, 0, 40, [[0, 'rgba(255,246,228,.95)'], [1, 'rgba(255,246,228,0)']]); g.fillRect(0, 0, W, 40);
    for (let i = 0; i < 2600; i++) { const t = rnd() ** 1.5, y = t * H * .37, gan = rnd() < .5, x = gan ? W * .5 + rnd(-1, 1) * (24 + t * 190) * rnd(.3, 1) : rnd(W); g.fillStyle = gan ? p.lap + rnd(.35, .95) + ')' : `rgba(220,255,248,${rnd(.08, .38)})`; g.beginPath(); g.ellipse(x, y, rnd(2, 6 + t * 24), .7 + t * 1.5, 0, 0, TAU); g.fill(); }
    // vài lằn sóng
    for (let s = 0; s < 6; s++) { const y0 = H * (.06 + s * .048); g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x / (70 + s * 14) + s * 2) * (3 + s * 1.6)); g.strokeStyle = `rgba(235,255,250,${.14 + s * .03})`; g.lineWidth = 1 + s * .6; g.stroke(); }
    const duong = lech => { g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, bo(x) + lech + Math.sin(x / 19 + lech) * 3); };
    const kin = lech => { duong(lech); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); };
    kin(0); g.fillStyle = doc(g, H * .3, H, p.cat); g.fill();
    g.save(); kin(0); g.clip();
    for (let i = 0; i < 17000; i++) { g.fillStyle = chon(['rgba(190,160,120,.17)', 'rgba(255,255,255,.8)', 'rgba(222,196,160,.22)', 'rgba(160,135,105,.09)']); g.fillRect(rnd(W), rnd(H * .3, H), rnd(.6, 2), rnd(.6, 1.7)); }
    for (let i = 0; i < 120; i++) { const x = rnd(W), y = rnd(H * .44, H); g.save(); g.translate(x, y); g.scale(rnd(2.4, 4.6), 1); tron(g, 0, 0, rnd(3, 11), 'rgba(214,190,156,.1)'); tron(g, -2, -3, rnd(3, 8), 'rgba(255,255,255,.55)'); g.restore(); }
    for (let i = 0; i < 9; i++) { const x = rnd(40, W - 40), y = rnd(H * .56, H - 30); if (i % 3 === 2) saoBien(g, x, y, rnd(16, 26), rnd(TAU), p.so[0]); else soDiep(g, x, y, rnd(13, 22), rnd(-.8, .8), chon(p.so)); }
    // cát ướt sát mép sóng
    duong(26); g.strokeStyle = 'rgba(190,168,130,.18)'; g.lineWidth = 26; g.stroke();
    g.restore();
    // bọt sóng
    for (const [lech, a, w] of [[-2, .96, 9], [-20, .6, 4], [-44, .34, 2.4], [15, .45, 2.5]]) {
      duong(lech); g.strokeStyle = `rgba(255,253,247,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
      for (let i = 0; i < 420; i++) { const x = rnd(W); tron(g, x, bo(x) + lech + rnd(-8, 8), rnd(.5, 2.4), `rgba(255,255,255,${rnd(.2, a)})`); }
    }
  }

  /* ---------- Hoa, lá, vỏ sò ---------- */
  function la(g, p, x, y, goc, dai) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 6, 4, 'rgba(30,45,30,.28)');
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .45, -dai * .34, dai, 0); g.quadraticCurveTo(dai * .45, dai * .34, 0, 0);
    const c = chon(p.la); g.fillStyle = doc(g, -dai * .3, dai * .3, [[0, c], [.5, c], [1, p.la[0]]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(255,255,235,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * .92, 0); g.stroke(); g.restore();
  }
  function su(g, x, y, r, goc) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .35, r * .18, 'rgba(70,45,35,.38)'); tron(g, 0, 0, r * .45, '#fff8ec'); tat(g);
    for (let k = 0; k < 5; k++) {
      g.save(); g.rotate(k * TAU / 5); bong(g, 5, 2, 'rgba(110,80,55,.3)');
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .52, r * .84, -r * .68, r * 1.04, -r * .15); g.bezierCurveTo(r * 1.1, r * .24, r * .68, r * .38, 0, 0);
      g.fillStyle = toa(g, 0, 0, 0, r * 1.05, [[0, '#ee9418'], [.26, '#ffcf45'], [.55, '#fff3d6'], [1, '#ffffff']]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(205,165,120,.45)'; g.lineWidth = .8; g.stroke(); g.restore();
    }
    g.restore();
  }
  function hong(g, p, x, y, r) {
    const [m, sang, toi] = chon(p.hoa);
    g.save(); g.translate(x, y); bong(g, r * .4, r * .2); tron(g, 0, 0, r * .78, m); tat(g);
    let a = rnd(TAU);
    for (let v = 0; v < 5; v++) {
      const R = r * (1 - v * .17), so = 7 - v;
      for (let k = 0; k < so; k++) {
        a += TAU / so + rnd(-.15, .15);
        g.save(); g.rotate(a); bong(g, r * .14, r * .05, 'rgba(90,40,30,.28)');
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .25, -R * .72, R * .98, -R * .55, R, 0); g.bezierCurveTo(R * .96, R * .55, R * .28, R * .68, 0, 0);
        g.fillStyle = toa(g, 0, 0, 0, R, [[0, toi], [.55, m], [1, sang]]); g.fill(); tat(g);
        g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = .9; g.beginPath(); g.moveTo(R * .72, -R * .38); g.quadraticCurveTo(R * 1.02, 0, R * .72, R * .38); g.stroke(); g.restore();
      }
    }
    tron(g, 0, 0, r * .12, toi); g.restore();
  }
  const chum = (g, x, y, n = 14) => { for (let i = 0; i < n; i++) tron(g, x + rnd(-20, 20), y + rnd(-20, 20), rnd(2, 4.6), chon(['#fffdf6', '#fff3dc', '#f6e9cf'])); };
  function cum(g, p, x, y, co) {
    for (let i = 0; i < 15; i++) la(g, p, x + rnd(-30, 30) * co, y + rnd(-30, 30) * co, rnd(TAU), rnd(52, 104) * co);
    for (let i = 0; i < 4; i++) chum(g, x + rnd(-62, 62) * co, y + rnd(-62, 62) * co, 9);
    hong(g, p, x + rnd(-8, 8), y + rnd(-8, 8), 46 * co);
    for (let i = 0; i < 3; i++) { const a = rnd(TAU); hong(g, p, x + Math.cos(a) * 52 * co, y + Math.sin(a) * 52 * co, rnd(21, 31) * co); }
    for (let i = 0; i < 3; i++) { const a = rnd(TAU); su(g, x + Math.cos(a) * rnd(30, 68) * co, y + Math.sin(a) * rnd(30, 68) * co, rnd(19, 30) * co, rnd(TAU)); }
  }
  function soDiep(g, x, y, r, goc, mau) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 10, 6, 'rgba(110,75,45,.36)');
    const A = Math.PI * 1.08, B = Math.PI * .84;
    g.beginPath(); g.moveTo(0, r * .55); for (let i = 0; i <= 9; i++) { const a = A + i / 9 * B; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + r * .35); if (i < 9) { const b = a + B / 18, c = a + B / 9; g.quadraticCurveTo(Math.cos(b) * r * 1.14, Math.sin(b) * r * 1.14 + r * .35, Math.cos(c) * r, Math.sin(c) * r + r * .35); } } g.closePath();
    g.fillStyle = toa(g, 0, r * .55, 2, r * 1.25, [[0, mau], [.7, '#fbe6d6'], [1, '#fffaf2']]); g.fill(); tat(g);
    for (let i = 0; i <= 9; i++) { const a = A + i / 9 * B; g.strokeStyle = 'rgba(165,100,72,.42)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, r * .55); g.lineTo(Math.cos(a) * r * .97, Math.sin(a) * r * .97 + r * .35); g.stroke(); }
    g.fillStyle = mau; g.fillRect(-r * .24, r * .47, r * .48, r * .14); g.restore();
  }
  function saoBien(g, x, y, r, goc, mau) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 10, 7, 'rgba(110,70,40,.4)');
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? r * .36 : r; const px = Math.cos(a) * d, py = Math.sin(a) * d; if (!i) g.moveTo(px, py); else { const m = a - TAU / 20, dm = i % 2 ? r * .62 : r * .55; g.quadraticCurveTo(Math.cos(m) * dm, Math.sin(m) * dm, px, py); } } g.closePath();
    g.fillStyle = toa(g, 0, 0, 0, r, [[0, '#ffd9b0'], [.6, mau], [1, '#b96a44']]); g.fill(); tat(g);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; for (let k = 1; k < 9; k++) tron(g, Math.cos(a) * r * k / 10, Math.sin(a) * r * k / 10, r * .06 * (1 - k / 14), 'rgba(255,240,215,.85)'); } g.restore();
  }
  function tauDua(g, p, x, y, goc, dai) {
    g.save(); g.translate(x, y); g.rotate(goc);
    const song = t => [dai * t, Math.sin(t * 2.1) * dai * .14];
    for (let t = .05; t < .99; t += .022) for (const s of [-1, 1]) {
      const [px, py] = song(t), l = dai * .36 * Math.sin(t * Math.PI * .88 + .22) * rnd(.85, 1.12);
      g.save(); g.translate(px, py); g.rotate(s * (1.12 - t * .45) + t * .34 + rnd(-.06, .06)); bong(g, 5, 5, 'rgba(20,50,35,.2)');
      g.beginPath(); g.moveTo(0, -3.5); g.quadraticCurveTo(l * .55, -7, l, 0); g.quadraticCurveTo(l * .5, 5, 0, 3.5);
      g.fillStyle = doc(g, -6, 6, [[0, chon(p.la)], [1, p.la[0]]]); g.fill(); tat(g); g.restore();
    }
    g.strokeStyle = p.la[2]; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t <= 1; t += .03) g.lineTo(...song(t)); g.stroke(); g.restore();
  }

  /* ---------- Cổng hoa trên bệ cát: lòng cổng trong suốt để lồng ảnh ---------- */
  // Khung 900×1260; lòng cổng: x 150..750, đỉnh vòm tâm (450,450) bán kính 300, đáy 1180
  const long = (g, no = 0) => { g.beginPath(); g.moveTo(150 - no, 1180 + no); g.lineTo(150 - no, 450); g.arc(450, 450, 300 + no, Math.PI, TAU); g.lineTo(750 + no, 1180 + no); g.closePath(); };
  function go(g, w, mau) { long(g, w); g.lineJoin = 'round'; g.strokeStyle = mau; g.lineWidth = 1; g.stroke(); }
  function veCong(g, p) {
    // thân cổng: gỗ sơn trắng hai nẹp, vân dọc
    g.save(); bong(g, 22, 14, 'rgba(60,40,30,.4)');
    g.beginPath(); long(g, 44); g.moveTo(150, 1180); g.lineTo(750, 1180); g.lineTo(750, 450); g.arc(450, 450, 300, 0, Math.PI, true); g.closePath();
    g.fillStyle = doc(g, 100, 1200, [[0, '#fffdf8'], [.5, '#f6ecdd'], [1, '#e6d4ba']]); g.fill('evenodd'); tat(g); g.restore();
    for (const [w, m] of [[3, 'rgba(190,150,95,.95)'], [8, 'rgba(255,255,255,.9)'], [36, 'rgba(165,130,90,.55)'], [43, 'rgba(255,255,255,.8)']]) { g.lineWidth = 2.4; long(g, w); g.strokeStyle = m; g.stroke(); }
    for (let i = 0; i < 900; i++) { const trai = rnd() < .5, y = rnd(460, 1180), x = (trai ? 108 : 752) + rnd(40); g.strokeStyle = `rgba(160,125,90,${rnd(.05, .2)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-1, 1), y + rnd(10, 48)); g.stroke(); }
    // dây leo chạy quanh vòm và hai trụ
    const diem = [];
    for (let y = 1130; y > 450; y -= 34) diem.push([128, y]);
    for (let a = Math.PI; a <= TAU; a += .105) diem.push([450 + Math.cos(a) * 322, 450 + Math.sin(a) * 322]);
    for (let y = 480; y < 1140; y += 34) diem.push([772, y]);
    for (const [x, y] of diem) { const day = y < 560 || x < 450 && y > 900; if (!day && rnd() < .38) continue; for (let i = 0; i < 3; i++) la(g, p, x + rnd(-16, 16), y + rnd(-16, 16), rnd(TAU), rnd(30, 62)); }
    // cụm hoa lớn lệch hai bên cho cổng sống động
    for (const [x, y, co] of [[196, 262, 1.18], [292, 176, .92], [128, 372, .86], [392, 134, .66], [118, 478, .6], [736, 470, .9], [782, 580, .66], [660, 232, .6], [122, 1036, .98], [176, 1130, 1.12], [770, 1128, .96], [722, 1180, .66], [96, 900, .52]]) cum(g, p, x, y, co);
    for (const [x, y] of diem) if (rnd() < .2) su(g, x + rnd(-18, 18), y + rnd(-18, 18), rnd(14, 23), rnd(TAU));
    for (let i = 0; i < 30; i++) { const [x, y] = chon(diem); chum(g, x + rnd(-30, 30), y + rnd(-30, 30), 5); }
    // vỏ sò, sao biển ở chân cổng
    soDiep(g, 292, 1204, 40, -.3, p.so[0]); saoBien(g, 636, 1206, 42, .5, p.so[0]); soDiep(g, 560, 1226, 24, .4, p.so[1]); su(g, 352, 1216, 24, 1); su(g, 862, 1196, 28, 2); su(g, 52, 1196, 25, .4);
  }

  /* ---------- Một nửa tấm voan: trắng mỏng, nếp dọc, gấu thêu ---------- */
  function veVoan(g) {
    const W = 340, H = 1060;
    g.fillStyle = doc(g, 0, H, [[0, 'rgba(255,251,246,.97)'], [.6, 'rgba(255,247,238,.93)'], [1, 'rgba(252,240,228,.9)']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 11; i++) { const x = i / 11 * W + rnd(-6, 6), w = W / 11; const m = g.createLinearGradient(x, 0, x + w, 0); m.addColorStop(0, 'rgba(190,160,135,.34)'); m.addColorStop(.35, 'rgba(255,255,255,.65)'); m.addColorStop(.7, 'rgba(255,255,255,.05)'); m.addColorStop(1, 'rgba(190,160,135,.3)'); g.fillStyle = m; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd(-18, 18), H * .3, x + rnd(-18, 18), H * .7, x + rnd(-8, 8), H); g.lineTo(x + w, H); g.bezierCurveTo(x + w + rnd(-18, 18), H * .7, x + w + rnd(-18, 18), H * .3, x + w, 0); g.fill(); }
    for (let i = 0; i < 900; i++) tron(g, rnd(W), rnd(H), rnd(.6, 1.5), `rgba(206,170,120,${rnd(.18, .6)})`);
    for (const y of [H - 54, H - 36]) { g.strokeStyle = 'rgba(200,162,98,.8)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, y + Math.sin(x / 11) * 3); g.stroke(); }
    for (let x = 17; x < W; x += 34) { tron(g, x, H - 18, 8, 'rgba(255,253,247,1)'); tron(g, x, H - 18, 3, 'rgba(200,162,98,.85)'); }
  }

  /* ---------- Gợn sáng cho tấm nền biển sâu và vân cát cho nền sáng ---------- */
  function veLang(g) {
    const S = 600;
    for (let i = 0; i < 130; i++) { const x = rnd(S), y = rnd(S), w = rnd(26, 120); for (const dx of [-S, 0, S]) { g.strokeStyle = `rgba(255,255,255,${rnd(.25, .7)})`; g.lineWidth = rnd(.8, 2.6); g.lineCap = 'round'; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + w / 2, y + rnd(-13, 13), x + dx + w, y); g.stroke(); } }
    for (let i = 0; i < 110; i++) tron(g, rnd(S), rnd(S), rnd(.5, 1.7), `rgba(238,190,92,${rnd(.18, .6)})`);
  }
  function veCat(g) { g.fillStyle = '#fff'; g.fillRect(0, 0, 220, 220); for (let i = 0; i < 2600; i++) { g.fillStyle = chon(['rgba(170,130,85,.22)', 'rgba(200,170,130,.2)', 'rgba(120,95,70,.12)']); g.fillRect(rnd(220), rnd(220), rnd(.5, 1.9), rnd(.5, 1.6)); } }

  /* ---------- Ngọn sóng trào: bọt trắng ở mép trên, nước xanh trong dần xuống ---------- */
  function veSong(g) {
    const W = 1200, H = 800, mep = x => 78 + Math.sin(x / 140) * 30 + Math.sin(x / 47 + 2) * 12 + Math.sin(x / 19) * 4;
    const kin = d => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 5) g.lineTo(x, mep(x) + d); g.lineTo(W, H); g.closePath(); };
    kin(0); g.fillStyle = doc(g, 40, H, [[0, 'rgba(214,246,250,.96)'], [.12, 'rgba(108,208,232,.94)'], [.45, 'rgba(36,142,208,.95)'], [.82, 'rgba(24,118,196,.82)'], [1, 'rgba(36,140,210,0)']]); g.fill();
    g.save(); kin(0); g.clip();
    for (let i = 0; i < 520; i++) { const x = rnd(W), y = rnd(120, H * .85); g.strokeStyle = `rgba(235,252,255,${rnd(.06, .34)})`; g.lineWidth = rnd(1, 4); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(20, 60), y + rnd(-16, 16), x + rnd(50, 140), y + rnd(-8, 8)); g.stroke(); }
    for (let i = 0; i < 900; i++) { const x = rnd(W), y = mep(x) + rnd() ** 2.2 * 150; tron(g, x, y, rnd(1.5, 9), `rgba(255,255,255,${rnd(.18, .75)})`); }
    g.restore();
    for (const [d, w, a] of [[0, 18, .98], [26, 7, .7], [58, 4, .45]]) { g.beginPath(); for (let x = 0; x <= W; x += 5) g.lineTo(x, mep(x) + d + Math.sin(x / 23 + d) * 5); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
    for (let i = 0; i < 1300; i++) { const x = rnd(W), y = mep(x) + rnd(-26, 20); tron(g, x, y, rnd(.8, 6.5) * (rnd() < .06 ? 2 : 1), `rgba(255,255,255,${rnd(.45, 1)})`); }
  }

  const VIEC = {
    song: [1200, 800, g => veSong(g)],
    voan: [340, 1060, g => veVoan(g)],
    lang: [600, 600, g => veLang(g)],
    cat: [220, 220, g => veCat(g)],
  };
  for (const [ten, p] of Object.entries(BUOI)) Object.assign(VIEC, {
    [`troi-${ten}`]: [1200, 900, g => veTroi(g, p, 1200, 900)],
    [`bien-${ten}`]: [1200, 1000, g => veBien(g, p, 1200, 1000)],
    [`cong-${ten}`]: [900, 1260, g => veCong(g, p)],
    [`goc-${ten}`]: [600, 600, g => { tauDua(g, p, 6, 36, .56, 420); tauDua(g, p, 0, 56, 1.2, 370); tauDua(g, p, 30, 46, .08, 350); cum(g, p, 128, 142, 1.5); su(g, 300, 190, 46, .6); su(g, 190, 318, 38, 2); chum(g, 270, 270, 22); }],
    [`bong-${ten}`]: [500, 500, g => { cum(g, p, 250, 250, 2); su(g, 386, 346, 54, .3); su(g, 118, 372, 38, 1.4); }],
    [`so-${ten}`]: [640, 300, g => { saoBien(g, 150, 170, 108, -.3, p.so[0]); soDiep(g, 330, 168, 112, -.12, p.so[1]); soDiep(g, 468, 214, 62, .42, p.so[2]); su(g, 538, 132, 58, 1.1); su(g, 252, 242, 36, .2); for (let i = 0; i < 26; i++) tron(g, rnd(60, 600), rnd(220, 282), rnd(3, 8), chon(['#fffdf7', '#f5e3cc'])); }],
    [`day-${ten}`]: [900, 240, g => { for (let i = 0; i <= 40; i++) { const t = i / 40, x = 40 + t * 820, y = 150 - Math.sin(t * Math.PI) * 54; la(g, p, x, y, rnd(TAU), rnd(32, 62)); la(g, p, x, y + rnd(-14, 14), rnd(TAU), rnd(26, 46)); } for (let i = 1; i < 14; i++) { const t = i / 14, x = 40 + t * 820, y = 150 - Math.sin(t * Math.PI) * 54; if (i % 2) hong(g, p, x, y, 20 + Math.sin(t * Math.PI) * 22); else su(g, x, y, 22 + Math.sin(t * Math.PI) * 14, rnd(TAU)); chum(g, x + 26, y - 20, 6); } cum(g, p, 450, 100, .8); }],
  });

  window.danhSach = Object.keys(VIEC);
  window.ve = ten => {
    const [W, H, f] = VIEC[ten];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    seed = 11 + [...ten.split('-')[0]].reduce((a, k) => a * 31 + k.charCodeAt(0), 7) % 100000;
    f(c.getContext('2d'));
    return c.toDataURL('image/webp', .84);
  };
}

// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): bờ sông miền Tây, cổng cưới lá dừa
// và bản đồ kênh rạch nhìn từ trên cao (nền vườn, mặt nước, tán dừa, cầu khỉ, cầu bến, ghe rước dâu).
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = mau; g.fill(); };
  const elip = (g, x, y, rx, ry, mau, goc = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, goc, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(20,50,20,.35)', x = 0) => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; };
  const ngang = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const doc = (g, y0, y1, ds) => ngang(g, 0, y0, 0, y1, ds);
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };

  // Ba buổi trên sông, trùng tên ba chủ đề trong theme.js
  const BUOI = {
    'dua-non': {
      troi: [[0, '#2f93df'], [.4, '#6cbcf0'], [.74, '#b4e2fa'], [1, '#effbff']], nang: '255,252,224',
      nuoc: [[0, '#cdeefa'], [.16, '#86cfe0'], [.5, '#43a7b4'], [1, '#2c8577']], soi: '40,110,60',
      non: ['#dcec57', '#c3df3c', '#a8d030', '#ecf28c', '#b8d838'], sang: '#fbffc4', sau: '#6f9a1c',
      dam: ['#2f7f2e', '#469a35', '#1f6428', '#5cac3b'], gan: '#164a1c',
      co: ['#5fae34', '#82c63f', '#3f8f2c', '#a6d94d'], dat: ['#d9b273', '#b88d52'],
      hoa: [['#ffffff', '#f2f6ee', '#ffcf33'], ['#ffd31f', '#ffe879', '#e59a00'], ['#fffbea', '#ffffff', '#f2b800']],
      xa: ['#8fbfa8', '#4f9a5a', '#2f7d3c'],
    },
    'nuoc-lon': {
      troi: [[0, '#126fc6'], [.42, '#41a4e4'], [.76, '#a2dcf6'], [1, '#e6fafc']], nang: '238,255,250',
      nuoc: [[0, '#bff0f0'], [.16, '#62d2d4'], [.5, '#16a0b2'], [1, '#0a6f7c']], soi: '8,98,86',
      non: ['#c2ee9c', '#a2e07c', '#84d06a', '#dcf8bc', '#96da84'], sang: '#f2ffe4', sau: '#3d9456',
      dam: ['#0f7157', '#1b8b6c', '#0a5845', '#2fa27c'], gan: '#073e33',
      co: ['#2fa56c', '#58c282', '#1c855c', '#86d89a'], dat: ['#e3cc9c', '#bd9f6c'],
      hoa: [['#ffffff', '#eef8ff', '#ffd84a'], ['#7cc0f6', '#c4e5ff', '#2f7fcb'], ['#d6efff', '#ffffff', '#5aa6e6']],
      xa: ['#8cc8c6', '#3d9c82', '#1f7a63'],
    },
    'nang-vang': {
      troi: [[0, '#4f9fd8'], [.38, '#94c9ea'], [.7, '#f4ecd0'], [1, '#ffd585']], nang: '255,232,160',
      nuoc: [[0, '#ffe6ad'], [.18, '#b9d3c2'], [.52, '#5ba0ab'], [1, '#3f7f6c']], soi: '110,120,34',
      non: ['#f9dc4c', '#eec52e', '#dcb326', '#ffee8a', '#e7cf3a'], sang: '#fff8c0', sau: '#a8841a',
      dam: ['#718e24', '#8ea42c', '#56701a', '#a9ba3a'], gan: '#3d5010',
      co: ['#98ac2e', '#bcc63c', '#77902a', '#dcd552'], dat: ['#e6b768', '#c18d44'],
      hoa: [['#ff9c25', '#ffc45e', '#d96a00'], ['#fffdf4', '#ffffff', '#ffb520'], ['#ffa088', '#ffd0bf', '#e66a52']],
      xa: ['#a9bd86', '#7c9a3c', '#5a7c2a'],
    },
  };

  /* ================= Lá dừa ================= */
  // Một lá chét: dài, nhọn, gân giữa, một nửa sáng một nửa tối
  function la(g, x, y, goc, dai, rong, mau, { cong = 0, bd = true, gan = 'rgba(255,255,220,.55)' } = {}) {
    g.save(); g.translate(x, y); g.rotate(goc);
    const cx = dai * .5, cy = cong * dai;
    if (bd) bong(g, 7, 4, 'rgba(10,40,10,.34)');
    g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(cx, cy - rong, dai, cong * dai * .9);
    g.quadraticCurveTo(cx, cy + rong, 0, 0);
    g.fillStyle = mau; g.fill(); tat(g);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx, cy + rong, dai, cong * dai * .9); g.quadraticCurveTo(cx, cy, 0, 0);
    g.fillStyle = 'rgba(15,55,10,.22)'; g.fill();
    g.strokeStyle = gan; g.lineWidth = Math.max(.7, rong * .09); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx, cy - rong * .06, dai * .96, cong * dai * .88); g.stroke();
    if (rong > 7) { g.strokeStyle = 'rgba(255,255,235,.22)'; g.lineWidth = .7; g.beginPath(); g.moveTo(dai * .06, 0); g.quadraticCurveTo(cx, cy - rong * .52, dai * .86, cong * dai * .8); g.stroke(); }
    g.restore();
  }
  // Điểm trên đường cong bậc ba
  const bez = (P, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); };
  const tiep = (P, t) => { const a = bez(P, Math.max(0, t - .004)), b = bez(P, Math.min(1, t + .004)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  // Tàu dừa: cọng cong, lá chét hai bên rủ xuống
  function tau(g, P, dai, mau, { buoc = .022, rong = 8, ru = .18, cong = 5 } = {}) {
    for (let t = .04; t < .99; t += buoc) for (const s of [-1, 1]) {
      const [x, y] = bez(P, t), a = tiep(P, t);
      const l = dai * (.35 + .65 * Math.sin(Math.min(1, t * .9 + .12) * Math.PI)) * rnd(.82, 1.14);
      let goc = a + s * (1.05 - t * .55) + rnd(-.07, .07);
      goc += Math.atan2(Math.sin(Math.PI / 2 - goc), Math.cos(Math.PI / 2 - goc)) * ru;
      la(g, x, y, goc, l, rong * rnd(.8, 1.15), chon(mau), { cong: s * rnd(.02, .1), bd: rnd() < .5 });
    }
    g.lineCap = 'round';
    for (const [w, c] of [[cong, 'rgba(90,110,20,.95)'], [cong * .35, 'rgba(255,250,190,.75)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); }
  }
  // Dải lá tết: các nan chéo gối lên nhau dọc theo đường
  function tet(g, diem, rong, p, { buoc = .5 } = {}) {
    const ds = [];
    for (let i = 0; i < diem.length - 1; i++) {
      const [ax, ay] = diem[i], [bx, by] = diem[i + 1], L = Math.hypot(bx - ax, by - ay);
      ds.push({ ax, ay, bx, by, L });
    }
    const tong = ds.reduce((s, d) => s + d.L, 0);
    const tai = s => { for (const d of ds) { if (s <= d.L) return [d.ax + (d.bx - d.ax) * s / d.L, d.ay + (d.by - d.ay) * s / d.L, Math.atan2(d.by - d.ay, d.bx - d.ax)]; s -= d.L; } const d = ds[ds.length - 1]; return [d.bx, d.by, Math.atan2(d.by - d.ay, d.bx - d.ax)]; };
    // nền tối để nan không hở
    g.save(); bong(g, rong * .35, rong * .14, 'rgba(10,40,10,.45)'); g.strokeStyle = p.sau; g.lineWidth = rong * .86; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); diem.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
    let k = 0;
    for (let s = 0; s < tong; s += rong * buoc * .62, k++) {
      const [x, y, a] = tai(s), ben = k % 2 ? 1 : -1;
      g.save(); g.translate(x, y); g.rotate(a); g.scale(1, ben);
      bong(g, rong * .16, rong * .07, 'rgba(20,50,10,.45)');
      g.beginPath();
      g.moveTo(-rong * .5, rong * .5); g.quadraticCurveTo(-rong * .42, rong * .02, rong * .28, -rong * .2);
      g.quadraticCurveTo(rong * .56, -rong * .22, rong * .52, rong * .02); g.quadraticCurveTo(rong * .06, rong * .12, -rong * .14, rong * .52); g.closePath();
      const c = chon(p.non);
      g.fillStyle = ngang(g, -rong * .4, rong * .5, rong * .4, -rong * .2, [[0, p.sau], [.38, c], [.72, p.sang], [1, c]]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(80,100,10,.45)'; g.lineWidth = 1; g.stroke();
      g.strokeStyle = 'rgba(110,135,15,.4)'; g.beginPath(); g.moveTo(-rong * .32, rong * .46); g.quadraticCurveTo(-rong * .22, rong * .08, rong * .44, -rong * .08); g.stroke();
      g.restore();
    }
  }
  const cungTron = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

  /* ================= Hoa ================= */
  function su(g, x, y, r, goc, [m, sang, nhuy]) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .35, r * .18, 'rgba(25,50,15,.42)'); tron(g, 0, 0, r * .4, m); tat(g);
    for (let k = 0; k < 5; k++) {
      g.save(); g.rotate(k * TAU / 5); bong(g, 5, 2, 'rgba(60,70,30,.32)');
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .18, -r * .52, r * .84, -r * .7, r * 1.05, -r * .14); g.bezierCurveTo(r * 1.1, r * .26, r * .66, r * .4, 0, 0);
      g.fillStyle = toa(g, 0, 0, 0, r * 1.05, [[0, nhuy], [.3, nhuy], [.58, m], [1, sang]]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(150,140,90,.35)'; g.lineWidth = .8; g.stroke(); g.restore();
    }
    g.restore();
  }
  function cuc(g, x, y, r, [m, sang, nhuy]) {
    g.save(); g.translate(x, y); bong(g, r * .45, r * .22, 'rgba(25,50,15,.45)'); tron(g, 0, 0, r * .8, m); tat(g);
    for (let v = 0; v < 4; v++) {
      const R = r * (1 - v * .2), n = 22 - v * 3, a0 = rnd(TAU);
      for (let k = 0; k < n; k++) {
        g.save(); g.rotate(a0 + k / n * TAU + rnd(-.08, .08)); bong(g, 3, 1, 'rgba(120,90,10,.3)');
        elip(g, R * .6, 0, R * .42 * rnd(.88, 1.1), R * .13, ngang(g, 0, 0, R, 0, [[0, nhuy], [.45, m], [1, sang]])); tat(g); g.restore();
      }
    }
    tron(g, 0, 0, r * .2, toa(g, -r * .05, -r * .05, 0, r * .22, [[0, sang], [1, nhuy]]));
    for (let i = 0; i < 18; i++) tron(g, rnd(-.14, .14) * r, rnd(-.14, .14) * r, r * .028, 'rgba(255,250,200,.9)');
    g.restore();
  }
  const li = (g, x, y, n = 14, tan = 22) => { for (let i = 0; i < n; i++) { const px = x + rnd(-tan, tan), py = y + rnd(-tan, tan); for (let k = 0; k < 5; k++) tron(g, px + Math.cos(k * TAU / 5) * 3, py + Math.sin(k * TAU / 5) * 3, 2.5, '#ffffff'); tron(g, px, py, 1.6, '#f3c317'); } };
  function laTron(g, p, x, y, goc, dai) { la(g, x, y, goc, dai, dai * .34, ngang(g, 0, -dai * .3, dai, dai * .2, [[0, p.dam[0]], [.55, chon(p.dam)], [1, p.dam[3]]]), { cong: rnd(-.06, .06) }); }
  function cum(g, p, x, y, co, { kieu = 0 } = {}) {
    for (let i = 0; i < 14; i++) { const a = rnd(TAU); laTron(g, p, x + rnd(-24, 24) * co, y + rnd(-24, 24) * co, a, rnd(48, 96) * co); }
    for (let i = 0; i < 3; i++) li(g, x + rnd(-62, 62) * co, y + rnd(-62, 62) * co, 7, 16 * co);
    cuc(g, x + rnd(-8, 8), y + rnd(-8, 8), 38 * co, p.hoa[kieu % 3 === 0 ? 1 : 0]);
    for (let i = 0; i < 3; i++) { const a = rnd(TAU) ; su(g, x + Math.cos(a) * 50 * co, y + Math.sin(a) * 50 * co, rnd(22, 31) * co, rnd(TAU), p.hoa[(i + kieu) % 3]); }
    for (let i = 0; i < 2; i++) { const a = rnd(TAU); cuc(g, x + Math.cos(a) * rnd(40, 64) * co, y + Math.sin(a) * rnd(40, 64) * co, rnd(16, 23) * co, p.hoa[(i + 1) % 3]); }
  }
  // Trái dừa
  function trai(g, p, x, y, r, goc = 0) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .45, r * .2, 'rgba(15,40,10,.5)');
    g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 1.05, -r * .92, r * 1.02, r * .74, 0, r * 1.18); g.bezierCurveTo(-r * 1.02, r * .74, -r * 1.05, -r * .92, 0, -r);
    g.fillStyle = toa(g, -r * .35, -r * .35, r * .05, r * 1.55, [[0, p.sang], [.25, p.non[1]], [.65, p.dam[1]], [1, p.gan]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(30,60,10,.28)'; g.lineWidth = 1.4; for (const k of [-.45, .1, .6]) { g.beginPath(); g.moveTo(0, -r * .9); g.quadraticCurveTo(r * k * 1.5, 0, r * k * .3, r * 1.1); g.stroke(); }
    elip(g, -r * .38, -r * .34, r * .18, r * .3, 'rgba(255,255,235,.5)', .6);
    for (let k = -2; k <= 2; k++) { elip(g, k * r * .2, -r * .92 + Math.abs(k) * r * .05, r * .19, r * .27, k % 2 ? '#a8862e' : '#c4a24a', k * .35); }
    g.restore();
  }

  /* ================= Trời, nước, bờ ================= */
  function veTroi(g, p, W, H) {
    g.fillStyle = doc(g, 0, H, p.troi); g.fillRect(0, 0, W, H);
    g.fillStyle = toa(g, W * .5, H * .66, 10, W * .5, [[0, `rgba(${p.nang},.92)`], [.35, `rgba(${p.nang},.4)`], [1, `rgba(${p.nang},0)`]]); g.fillRect(0, 0, W, H);
    g.save(); g.translate(W * .5, H * .68);
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + rnd(-.05, .05), w = rnd(.012, .04); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, W * .75, a - w, a + w); g.fillStyle = toa(g, 0, 0, 30, W * .7, [[0, `rgba(${p.nang},.22)`], [1, `rgba(${p.nang},0)`]]); g.fill(); }
    g.restore();
    // mây tích: đáy phẳng, đỉnh bồng
    const may = (cx, cy, co, a) => {
      for (let k = 0; k < 90; k++) { const t = rnd(-1, 1), x = cx + t * 170 * co, cao = (1 - t * t) * 78 * co; const y = cy - rnd() * cao, r = rnd(13, 34) * co * (1 - Math.abs(t) * .5);
        tron(g, x, y + 5 * co, r, toa(g, x, y + 5 * co, 0, r, [[0, `rgba(150,190,225,${.16 * a})`], [1, 'rgba(150,190,225,0)']]));
        tron(g, x, y - 5 * co, r, toa(g, x - r * .2, y - r * .35, 0, r * 1.1, [[0, `rgba(255,255,255,${.8 * a})`], [.6, `rgba(255,255,255,${.34 * a})`], [1, 'rgba(255,255,255,0)']])); }
      for (let k = 0; k < 14; k++) elip(g, cx + rnd(-170, 170) * co, cy + rnd(0, 12), rnd(40, 100) * co, rnd(4, 8) * co, `rgba(255,255,255,${.22 * a})`);
    };
    for (const [x, y, c, a] of [[150, 300, 1.25, 1], [1050, 235, 1.45, 1], [830, 480, .85, .8], [320, 560, .75, .75], [620, 140, .55, .6], [70, 640, .9, .8], [1130, 590, 1, .8], [480, 380, .4, .5]]) may(x, y, c, a);
    for (let i = 0; i < 60; i++) { const x = rnd(W), y = rnd(H * .05, H * .5); elip(g, x, y, rnd(20, 90), rnd(1, 2.6), `rgba(255,255,255,${rnd(.08, .26)})`, rnd(-.08, .08)); }
  }
  // Mặt sông: soi trời ở xa, đậm dần khi lại gần
  function veNuoc(g, p, W, H) {
    g.fillStyle = doc(g, 0, H, p.nuoc); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 300; i++) { const x = rnd(W), h = rnd(20, 150); g.fillStyle = doc(g, 0, h, [[0, `rgba(${p.soi},${rnd(.18, .42)})`], [1, `rgba(${p.soi},0)`]]); g.fillRect(x, 0, rnd(3, 14), h); }
    g.fillStyle = toa(g, W * .5, 0, 5, W * .34, [[0, `rgba(${p.nang},.85)`], [1, `rgba(${p.nang},0)`]]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2300; i++) { const t = rnd() ** 1.35, y = 6 + t * H, giua = rnd() < .4, x = giua ? W * .5 + rnd(-1, 1) * (30 + t * 220) : rnd(W);
      elip(g, x, y, rnd(4, 10 + t * 44), .6 + t * 1.9, giua ? `rgba(${p.nang},${rnd(.35, .85)})` : rnd() < .55 ? `rgba(255,255,255,${rnd(.1, .38)})` : `rgba(6,70,70,${rnd(.08, .24)})`); }
    for (let s = 0; s < 11; s++) { const y0 = 30 + s * s * 5.2; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x / (46 + s * 12) + s * 1.7) * (1.5 + s * .7)); g.strokeStyle = `rgba(235,255,250,${.2 - s * .006})`; g.lineWidth = 1 + s * .35; g.stroke(); }
    // cụm lá lục bình trôi
    for (const [bx, by, n] of [[150, 250, 22], [1010, 390, 30], [890, 180, 12], [330, 520, 26]]) for (let i = 0; i < n; i++) { const x = bx + rnd(-80, 80), y = by + rnd(-14, 14), r = rnd(7, 15) * (.6 + by / 700);
      elip(g, x, y + r * .35, r * 1.1, r * .45, 'rgba(0,50,40,.28)'); elip(g, x, y, r, r * .6, toa(g, x - r * .3, y - r * .3, 0, r * 1.2, [[0, p.co[3]], [1, p.dam[0]]]), rnd(-.5, .5)); }
  }
  // Cây dừa nhỏ ở bờ xa
  function duaXa(g, p, x, y, cao, nghieng, mau) {
    const dinh = [x + nghieng, y - cao];
    const T = [[x, y], [x + nghieng * .1, y - cao * .4], [x + nghieng * .55, y - cao * .8], dinh];
    for (let t = 0; t < 1; t += .025) { const [px, py] = bez(T, t); elip(g, px, py, cao * .028 * (1.25 - t * .5), cao * .02, t * 40 % 2 < 1 ? '#8a7350' : '#a68d64', tiep(T, t) + Math.PI / 2); }
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .55 + rnd(-.15, .15), L = cao * rnd(.36, .52);
      const P = [dinh, [dinh[0] + Math.cos(a) * L * .45, dinh[1] + Math.sin(a) * L * .55], [dinh[0] + Math.cos(a) * L * .85, dinh[1] + Math.sin(a) * L * .55], [dinh[0] + Math.cos(a) * L, dinh[1] + Math.sin(a) * L * .35 + L * .38]];
      tau(g, P, cao * .13, mau, { buoc: .05, rong: cao * .012, ru: .35, cong: cao * .008 }); }
    for (let i = 0; i < 5; i++) tron(g, dinh[0] + rnd(-9, 9) * cao / 200, dinh[1] + rnd(2, 12) * cao / 200, cao * .026, i % 2 ? p.non[1] : p.dam[1]);
  }
  // Dừa nước: bẹ lá mọc xoè từ mép nước
  function duaNuoc(g, p, x, y, cao, mau) {
    for (let i = 0; i < 9; i++) { const lech = (i - 4) / 4, X = x + lech * cao * .55 + rnd(-6, 6);
      tau(g, [[x + lech * 8, y], [x + lech * cao * .12, y - cao * .55], [x + lech * cao * .35, y - cao * .9], [X, y - cao * rnd(.72, 1.05)]], cao * .24, mau, { buoc: .055, rong: cao * .022, ru: -.1, cong: cao * .018 }); }
  }
  function nhaLa(g, p, x, y, co) {
    g.save(); g.translate(x, y); g.scale(co, co);
    for (const px of [-40, -14, 14, 40]) { g.fillStyle = '#6d5334'; g.fillRect(px - 2, -8, 4, 26); }
    g.fillStyle = doc(g, -52, -8, [[0, '#f4e3bd'], [1, '#d4b87f']]); g.fillRect(-46, -50, 92, 44);
    g.fillStyle = '#77562f'; g.fillRect(-10, -36, 20, 30); g.fillStyle = '#4f9bb0'; g.fillRect(-36, -38, 16, 15); g.fillRect(20, -38, 16, 15);
    g.beginPath(); g.moveTo(-64, -42); g.lineTo(-26, -90); g.lineTo(30, -90); g.lineTo(66, -42); g.closePath(); g.fillStyle = doc(g, -90, -42, [[0, '#cfa95f'], [1, '#9b7838']]); g.fill();
    for (let i = 0; i < 150; i++) { const t = rnd(), px = -62 + rnd() * 126, yy = -88 + t * 44; if (Math.abs(px) > 30 + (yy + 90) * .75) continue; g.strokeStyle = rnd() < .5 ? 'rgba(255,226,150,.65)' : 'rgba(110,80,30,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, yy); g.lineTo(px + rnd(-2, 2), yy + rnd(5, 11)); g.stroke(); }
    g.restore();
  }
  // Bờ bên kia sông (ghép lặp ngang được): chân ảnh là mép nước
  function veXa(g, p, W, H) {
    const lap = f => { for (const dx of [-W, 0, W]) { const s = seed; g.save(); g.translate(dx, 0); f(); g.restore(); if (dx !== W) seed = s; } };
    const day = H - 26;
    lap(() => { for (let i = 0; i < 520; i++) { const x = rnd(W), r = rnd(14, 34); tron(g, x, day - rnd(26, 62) + Math.sin(x / 90) * 10, r, p.xa[0]); } g.fillStyle = p.xa[0]; g.fillRect(0, day - 40, W, 40); });
    lap(() => { for (let i = 0; i < 12; i++) duaXa(g, p, i * W / 12 + rnd(-30, 30), day - 20, rnd(120, 185), rnd(-30, 30), [p.xa[0], p.xa[1], p.xa[0]]); });
    lap(() => { for (let i = 0; i < 620; i++) { const x = rnd(W), r = rnd(7, 19); tron(g, x, day - rnd(4, 30) + Math.sin(x / 52) * 7, r, chon([p.xa[1], p.xa[2], p.xa[1]])); } g.fillStyle = p.xa[2]; g.fillRect(0, day - 14, W, 14); });
    lap(() => { nhaLa(g, p, 330, day - 12, .92); nhaLa(g, p, 1190, day - 8, .72); });
    lap(() => { for (const [x, c, n] of [[90, 235, -48], [190, 190, 34], [560, 270, 30], [840, 215, -36], [940, 252, 40], [1370, 262, -26], [1500, 195, 42]]) duaXa(g, p, x, day - 4, c, n, [p.dam[1], p.dam[3], p.non[2], p.dam[0]]); });
    lap(() => { for (let i = 0; i < 26; i++) { const x = i * W / 26 + rnd(-22, 22); if (Math.abs(x - 330) < 62 || Math.abs(x - 1190) < 50) continue; duaNuoc(g, p, x, day + rnd(-2, 6), rnd(34, 78), [p.dam[0], p.dam[1], p.dam[3], p.non[2]]); } });
    lap(() => { g.fillStyle = 'rgba(80,60,30,.55)'; g.fillRect(0, day + 2, W, 4); for (let i = 0; i < 900; i++) elip(g, rnd(W), day + rnd(-4, 6), rnd(3, 10), rnd(1.4, 3), chon([p.dam[0], p.co[0], p.co[2]])); });
    // bóng soi xuống nước
    lap(() => { for (let i = 0; i < 1100; i++) { const y = day + 7 + rnd() ** 1.4 * 19; elip(g, rnd(W), y, rnd(3, 16), rnd(.6, 1.5), `rgba(${p.soi},${.5 * (1 - (y - day) / 30)})`); } });
  }
  // Bờ gần (ghép lặp ngang được): bãi cỏ, hoa dại, mép đất
  function veBo(g, p, W, H) {
    const lap = f => { const s = seed; for (const dx of [-W, 0, W]) { seed = s; g.save(); g.translate(dx, 0); f(); g.restore(); } };
    const mep = x => 84 + Math.sin(x / W * TAU * 3) * 20 + Math.sin(x / W * TAU * 7 + 1) * 8;
    const duong = lech => { g.beginPath(); g.moveTo(0, mep(0) + lech); for (let x = 0; x <= W; x += 8) g.lineTo(x, mep(x) + lech); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); };
    g.save(); bong(g, 18, -4, 'rgba(20,60,50,.45)'); duong(0); g.fillStyle = doc(g, 60, 150, [[0, p.dat[0]], [1, p.dat[1]]]); g.fill(); g.restore();
    duong(26); g.fillStyle = doc(g, 90, H, [[0, p.co[1]], [.35, p.co[0]], [1, p.co[2]]]); g.fill();
    lap(() => { for (let i = 0; i < 260; i++) { const x = rnd(W), y = mep(x) + rnd(3, 26); elip(g, x, y, rnd(2, 8), rnd(1, 3), chon(['rgba(255,232,180,.55)', 'rgba(120,85,45,.4)'])); } });
    lap(() => { for (let i = 0; i < 130; i++) { const x = rnd(W), y = rnd(130, H); g.fillStyle = toa(g, x, y, 0, 70, [[0, chon(['rgba(230,250,120,.4)', 'rgba(20,80,20,.3)'])], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - 70, y - 70, 140, 140); } });
    lap(() => { for (let i = 0; i < 3400; i++) { const x = rnd(W), t = rnd(), y = mep(x) + 22 + t * (H - 100), h = rnd(6, 15) + t * 20; g.strokeStyle = chon([p.co[0], p.co[1], p.co[3], p.co[2]]); g.lineWidth = 1.3 + t * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-5, 5), y - h * .6, x + rnd(-12, 12), y - h); g.stroke(); } });
    lap(() => { for (let i = 0; i < 150; i++) { const x = rnd(W), y = rnd(150, H - 6), r = rnd(4, 8) * (.5 + y / H); const [m, , n] = chon(p.hoa); for (let k = 0; k < 5; k++) elip(g, x + Math.cos(k * TAU / 5) * r * .7, y + Math.sin(k * TAU / 5) * r * .45, r * .55, r * .38, m); tron(g, x, y, r * .32, n); } });
    lap(() => { for (const x of [60, 420, 760, 1080, 1440]) { duaNuoc(g, p, x, mep(x) + rnd(34, 52), rnd(70, 105), [p.dam[0], p.dam[1], p.co[1], p.non[2]]); } });
    lap(() => { for (const [x, y, c] of [[240, 300, .75], [620, 370, .9], [940, 260, .6], [1280, 340, .85], [1580, 250, .6]]) cum(g, p, x, y, c, { kieu: x % 3 }); });
  }

  /* ---------- Cây dừa gần: thân cong, tán lớn, buồng trái ---------- */
  function veDua(g, p, W, H) {
    const T = [[120, H + 40], [130, H * .72], [200, H * .46], [330, 330]];
    for (let t = 0; t <= 1; t += .0085) { const [x, y] = bez(T, t), r = 34 - t * 13, a = tiep(T, t);
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); bong(g, 5, 5, 'rgba(30,25,5,.4)');
      g.fillStyle = ngang(g, -r, 0, r, 0, [[0, '#6f5a38'], [.35, '#cdb07a'], [.62, '#a98d5c'], [1, '#5c4a2c']]);
      g.beginPath(); g.ellipse(0, 0, r, 8.5, 0, 0, TAU); g.fill(); tat(g); g.strokeStyle = 'rgba(70,52,24,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, r * .98, 7, 0, .1, Math.PI - .1); g.stroke(); g.restore();
      for (let i = 0; i < 4; i++) tron(g, x + rnd(-r, r) * .8, y + rnd(-6, 6), rnd(.8, 2), 'rgba(255,236,190,.35)'); }
    const [X, Y] = T[3];
    const ds = [[-300, -40, 1], [-250, -190, 1], [-90, -290, 0], [110, -285, 1], [265, -175, 0], [345, 5, 1], [250, 150, 0], [-270, 120, 0], [30, -200, 1]];
    for (const [dx, dy, non] of ds) {
      const P = [[X, Y], [X + dx * .26, Y + dy * .75 - 70], [X + dx * .74, Y + dy - 55], [X + dx * 1.02, Y + dy + 95]];
      tau(g, P, 132, non ? [p.dam[1], p.dam[3], p.non[2], p.non[1]] : [p.dam[0], p.dam[2], p.dam[1]], { buoc: .021, rong: 9, ru: .3, cong: 7 });
    }
    for (const [dx, dy, r] of [[-44, 30, 33], [10, 52, 37], [52, 26, 32], [-12, 14, 30], [30, 8, 27]]) trai(g, p, X + dx, Y + dy, r, dx / 160);
  }

  /* ---------- Ghe hoa trên sông ---------- */
  function veGhe(g, p, W, H) {
    const day = 330;
    for (let i = 0; i < 260; i++) { const t = rnd(), y = day - 14 + t * 80; elip(g, W / 2 + rnd(-330, 330) * (1 - t * .45), y, rnd(8, 46), rnd(1, 3), rnd() < .6 ? `rgba(60,40,20,${.34 * (1 - t)})` : `rgba(255,255,255,${.6 * (1 - t)})`); }
    // mui lá và giàn hoa
    for (const x of [262, 332, 470, 540]) { g.strokeStyle = '#8b6a38'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 262); g.lineTo(x, 148); g.stroke(); g.strokeStyle = 'rgba(255,225,160,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 2, 260); g.lineTo(x - 2, 150); g.stroke(); }
    const mai = t => [225 + t * 355, 162 - Math.sin(t * Math.PI) * 78];
    for (let i = 0; i <= 60; i++) { const t = i / 60, [x, y] = mai(t); la(g, x, y, Math.PI / 2 + (t - .5) * 1.4 + rnd(-.2, .2), rnd(30, 55), 5.5, chon(p.non), { cong: rnd(-.1, .1) }); }
    tet(g, Array.from({ length: 31 }, (_, i) => mai(i / 30)), 30, p);
    for (let i = 0; i <= 30; i++) { const t = i / 30, [x, y] = mai(t); la(g, x, y - 8, -Math.PI / 2 + (t - .5) * 1.7 + rnd(-.22, .22), rnd(26, 52), 6, chon(p.non), { cong: rnd(-.12, .12) }); }
    for (const t of [.06, .28, .5, .72, .94]) { const [x, y] = mai(t); cum(g, p, x, y - 4, t === .5 ? .55 : .38, { kieu: Math.round(t * 10) }); }
    // thân ghe
    const than = () => { g.beginPath(); g.moveTo(58, 208); g.bezierCurveTo(150, 268, 270, 262, 400, 262); g.bezierCurveTo(540, 262, 650, 258, 748, 196); g.bezierCurveTo(716, 270, 662, 322, 560, 338); g.lineTo(238, 338); g.bezierCurveTo(150, 326, 92, 276, 58, 208); g.closePath(); };
    g.save(); bong(g, 16, 12, 'rgba(20,40,40,.45)'); than(); g.fillStyle = doc(g, 220, 340, [[0, '#c98b4a'], [.45, '#9a5f2c'], [1, '#553016']]); g.fill(); g.restore();
    g.save(); than(); g.clip();
    for (const y of [284, 304, 322]) { g.strokeStyle = 'rgba(55,28,10,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, y - 22); g.quadraticCurveTo(400, y + 20, 770, y - 30); g.stroke(); g.strokeStyle = 'rgba(255,205,140,.35)'; g.beginPath(); g.moveTo(40, y - 19); g.quadraticCurveTo(400, y + 23, 770, y - 27); g.stroke(); }
    for (let i = 0; i < 420; i++) { g.strokeStyle = chon(['rgba(60,30,10,.3)', 'rgba(255,200,130,.24)']); g.lineWidth = 1; const x = rnd(50, 750), y = rnd(230, 340); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(10, 40), y + rnd(-1, 1)); g.stroke(); }
    g.restore();
    g.strokeStyle = doc(g, 190, 270, [[0, '#f9e3a8'], [1, '#d6a355']]); g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 208); g.bezierCurveTo(150, 268, 270, 262, 400, 262); g.bezierCurveTo(540, 262, 650, 258, 748, 196); g.stroke();
    // mắt ghe ở mũi
    for (const [x, y, s] of [[660, 262, 1], [138, 264, -1]]) { g.save(); g.translate(x, y); g.rotate(s * -.28); elip(g, 0, 0, 29, 14, '#fffdf4'); g.strokeStyle = '#1d140c'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 29, 14, 0, 0, TAU); g.stroke(); tron(g, s * 7, 0, 9, '#1d140c'); tron(g, s * 4, -3, 2.6, '#fff'); g.strokeStyle = '#c7532a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -17); g.quadraticCurveTo(0, -28, 32, -14); g.stroke(); g.restore(); }
    // thúng hoa và dừa
    for (const [x, co] of [[300, .5], [404, .66], [506, .5]]) { cum(g, p, x, 232, co, { kieu: x % 3 }); g.save(); bong(g, 6, 4); g.beginPath(); g.moveTo(x - 38, 238); g.lineTo(x + 38, 238); g.quadraticCurveTo(x + 32, 268, x, 268); g.quadraticCurveTo(x - 32, 268, x - 38, 238); g.fillStyle = doc(g, 238, 268, [[0, '#e7c27c'], [1, '#a87a38']]); g.fill(); g.restore(); for (let k = -3; k <= 3; k++) { g.strokeStyle = 'rgba(110,75,25,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + k * 10, 240); g.lineTo(x + k * 8, 265); g.stroke(); } g.fillStyle = '#c89c55'; g.fillRect(x - 40, 235, 80, 5); }
    for (const [x, y] of [[196, 242], [224, 250], [598, 248]]) trai(g, p, x, y, 19);
    for (let i = 0; i < 90; i++) elip(g, rnd(130, 660), day + rnd(6, 22), rnd(8, 30), rnd(1, 2.4), `rgba(255,255,255,${rnd(.35, .85)})`);
  }

  /* ================= Cổng cưới lá dừa ================= */
  // Khung 900×1260. Lòng cổng trong suốt: x 170..730, đỉnh vòm tâm (450,610) bán kính 280, đáy 1196.
  const CX = 450, CY = 610, R = 280;
  function quatNon(g, p, x, y, a0, a1, n, d0, d1, rong, mau) {
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n + rnd(-.025, .025), L = rnd(d0, d1);
      la(g, x, y, a, L, rong, ngang(g, 0, 0, L, 0, [[0, p.sau], [.45, chon(mau)], [1, p.sang]]), { cong: Math.cos(a) * rnd(.02, .09) }); }
  }
  function rongLa(g, p) {
    // thân rồng uốn theo vai cổng
    const doan = [[[62, 742], [10, 660], [150, 610], [112, 520]], [[112, 520], [72, 430], [64, 330], [162, 322]], [[162, 322], [262, 316], [128, 192], [218, 164]]];
    const pts = []; doan.forEach(P => { for (let t = 0; t < 1; t += .045) pts.push([...bez(P, t), tiep(P, t)]); });
    const n = pts.length;
    // vây lưng và đuôi
    pts.forEach(([x, y, a], i) => { const w = 12 + 30 * Math.min(1, i / (n * .55)); for (let k = 0; k < 2; k++) la(g, x - Math.cos(a - Math.PI / 2) * w * .3, y - Math.sin(a - Math.PI / 2) * w * .3, a - Math.PI / 2 - .85 - k * .35, w * rnd(1.25, 1.7), w * .2, chon(['#ffc21d', '#ffa51f', p.non[0]]), { cong: -.12 }); });
    for (let k = -3; k <= 3; k++) la(g, pts[0][0], pts[0][1], pts[0][2] + Math.PI + k * .26, rnd(76, 112), 11, chon(['#ffc21d', p.non[0], p.non[1]]), { cong: k * .07 });
    g.save(); bong(g, 20, 8, 'rgba(8,35,8,.65)'); g.strokeStyle = p.sau; g.lineCap = 'round';
    for (let i = 1; i < n; i++) { g.lineWidth = 12 + 34 * Math.min(1, i / (n * .55)); g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
    g.restore();
    // vảy: những nếp lá gấp gối lên nhau
    pts.forEach(([x, y, a], i) => { const w = 12 + 34 * Math.min(1, i / (n * .55));
      g.save(); g.translate(x, y); g.rotate(a);
      for (const [dy, s] of [[-w * .3, .66], [w * .3, .66], [0, .74]]) { bong(g, 4, 1, 'rgba(60,70,0,.5)'); g.beginPath(); g.moveTo(-w * .2, dy - w * s * .5); g.quadraticCurveTo(w * .72, dy, -w * .2, dy + w * s * .5); g.quadraticCurveTo(w * .04, dy, -w * .2, dy - w * s * .5); g.fillStyle = ngang(g, -w * .2, 0, w * .45, 0, [[0, p.sau], [.4, p.non[1]], [1, p.sang]]); g.fill(); tat(g); }
      g.restore(); });
    // chân rồng
    for (const i of [Math.floor(n * .3), Math.floor(n * .68)]) { const [x, y] = pts[i]; for (let k = -2; k <= 2; k++) la(g, x + 12, y + 10, .75 + k * .38, rnd(34, 50), 7, chon(['#ffc21d', p.non[0]])); }
    // đầu rồng nhìn vào giữa
    const hx = 232, hy = 152;
    for (let k = 0; k < 13; k++) la(g, hx - 8, hy + 4, Math.PI * .6 + k * .115, rnd(62, 104), 9.5, chon(['#ffc21d', '#ffa51f', p.non[0], p.non[3]]), { cong: .09 });
    for (const [a, L] of [[-2.25, 92], [-1.8, 80]]) la(g, hx + 4, hy - 22, a, L, 8, ngang(g, 0, 0, L, 0, [[0, '#a06c0e'], [.5, '#ffd23c'], [1, '#fff1a8']]), { cong: -.2 });
    const dau = (ds, mau) => { g.save(); bong(g, 12, 6, 'rgba(10,35,5,.55)'); g.beginPath(); ds(); g.closePath(); g.fillStyle = mau; g.fill(); tat(g); g.strokeStyle = 'rgba(90,100,0,.65)'; g.lineWidth = 2; g.stroke(); g.restore(); };
    dau(() => { g.moveTo(hx - 30, hy + 12); g.quadraticCurveTo(hx + 20, hy + 50, hx + 82, hy + 40); g.quadraticCurveTo(hx + 40, hy + 22, hx + 10, hy + 6); }, doc(g, hy, hy + 48, [[0, p.non[1]], [1, p.sau]]));
    dau(() => { g.moveTo(hx - 36, hy - 4); g.quadraticCurveTo(hx - 26, hy - 44, hx + 18, hy - 32); g.quadraticCurveTo(hx + 56, hy - 8, hx + 96, hy - 14); g.quadraticCurveTo(hx + 108, hy - 2, hx + 92, hy + 8); g.quadraticCurveTo(hx + 40, hy + 16, hx - 6, hy + 22); g.quadraticCurveTo(hx - 34, hy + 20, hx - 36, hy - 4); }, doc(g, hy - 40, hy + 22, [[0, p.sang], [.45, p.non[0]], [1, p.sau]]));
    for (let k = 0; k < 5; k++) la(g, hx + 78 - k * 14, hy + 11, 2.05, 13, 3.5, '#fffdf0', { bd: false });
    tron(g, hx + 14, hy - 17, 13, '#fffef4'); tron(g, hx + 17, hy - 16, 7, '#26210a'); tron(g, hx + 15, hy - 19, 2.2, '#fff');
    la(g, hx - 8, hy - 30, -.12, 50, 7, '#ffbf1c', { cong: .2 });
    tron(g, hx + 90, hy - 8, 4.5, '#6b7a08');
    g.lineCap = 'round';
    for (const [P, w] of [[[[hx + 90, hy - 6], [hx + 130, hy - 40], [hx + 96, hy - 86], [hx + 62, hy - 74]], 5], [[[hx + 80, hy + 6], [hx + 118, hy + 24], [hx + 138, hy - 2], [hx + 122, hy - 22]], 4.4]]) for (const [lw, c] of [[w + 2, 'rgba(100,70,0,.55)'], [w, '#ffd744']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); }
    for (let k = 0; k < 7; k++) la(g, hx - 6 + k * 6, hy + 30, 1.9 - k * .08, rnd(22, 38), 4, chon(['#ffc21d', p.non[0]]), { cong: .14 });
  }
  function phungLa(g, p) {
    // đuôi phụng: những dải lá dài buông theo vai phải
    const duoi = [[[690, 270], [800, 250], [884, 380], [830, 474]], [[690, 280], [796, 320], [770, 470], [852, 600]], [[684, 292], [760, 380], [880, 560], [796, 706]], [[678, 296], [730, 420], [760, 540], [846, 760]], [[696, 262], [790, 190], [858, 230], [856, 330]]];
    duoi.forEach((P, i) => {
      for (let t = .06; t < .96; t += .034) for (const s of [-1, 1]) { const [x, y] = bez(P, t); la(g, x, y, tiep(P, t) + s * .62, 24 + 18 * Math.sin(t * 3.1) , 5.5, chon(i % 2 ? [p.non[0], p.non[1], p.non[3]] : ['#ffcb28', p.non[0], '#ffb21f']), { cong: s * .08, bd: false }); }
      for (const [lw, c] of [[7, p.sau], [3, p.sang]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); }
      const [x, y] = P[3], a = tiep(P, .98);
      g.save(); g.translate(x, y); g.rotate(a); bong(g, 8, 4); elip(g, 12, 0, 30, 19, toa(g, 16, 0, 2, 30, [[0, '#0f5e6e'], [.28, '#23a4a8'], [.44, '#ffd23a'], [.7, p.non[0]], [1, p.sang]])); tat(g); g.restore();
    });
    // cánh xoè
    for (let tang = 0; tang < 3; tang++) { const n = 11 - tang * 2; for (let k = 0; k < n; k++) { const a = -2.2 + k * (1.75 / n) + tang * .08, L = (150 - tang * 38) * (.72 + .28 * Math.sin((k + 1) / (n + 1) * Math.PI));
      la(g, 668, 262, a, L, 15 - tang * 2.5, ngang(g, 0, 0, L, 0, [[0, p.sau], [.4, tang % 2 ? '#ffc527' : p.non[1]], [1, p.sang]]), { cong: .12 }); } }
    const khoi = (ds, mau) => { g.save(); bong(g, 14, 7, 'rgba(10,35,5,.55)'); g.beginPath(); ds(); g.closePath(); g.fillStyle = mau; g.fill(); tat(g); g.strokeStyle = 'rgba(95,105,0,.6)'; g.lineWidth = 2; g.stroke(); g.restore(); };
    khoi(() => { g.moveTo(712, 254); g.bezierCurveTo(716, 312, 646, 336, 610, 286); g.bezierCurveTo(584, 250, 636, 232, 632, 196); g.bezierCurveTo(630, 176, 616, 168, 622, 152); g.bezierCurveTo(660, 140, 668, 180, 658, 212); g.bezierCurveTo(652, 236, 696, 220, 712, 254); }, doc(g, 150, 320, [[0, p.sang], [.5, p.non[0]], [1, p.sau]]));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5 - r % 2; k++) { const x = 628 + k * 18 + r % 2 * 9, y = 252 + r * 15; g.beginPath(); g.arc(x, y, 9, 0, Math.PI); g.fillStyle = 'rgba(255,255,205,.4)'; g.fill(); g.strokeStyle = 'rgba(100,110,5,.55)'; g.lineWidth = 1.4; g.stroke(); }
    // đầu, mào, mỏ
    for (let k = 0; k < 5; k++) { const a = -1.5 + k * .34; la(g, 628, 146, a, 62 - Math.abs(k - 1) * 8, 5.5, chon(['#ffc21d', p.non[0]]), { cong: .22 }); tron(g, 628 + Math.cos(a + .12) * (62 - Math.abs(k - 1) * 8), 146 + Math.sin(a + .12) * (62 - Math.abs(k - 1) * 8) + 4, 5.5, '#ff9d1f'); }
    g.save(); bong(g, 9, 4); tron(g, 622, 157, 27, toa(g, 614, 148, 3, 30, [[0, p.sang], [.6, p.non[0]], [1, p.sau]])); g.restore();
    khoi(() => { g.moveTo(600, 150); g.quadraticCurveTo(566, 154, 556, 178); g.quadraticCurveTo(578, 166, 602, 170); }, '#ffa51f');
    tron(g, 614, 151, 8.5, '#fffef4'); tron(g, 612, 152, 5, '#26210a'); tron(g, 610, 150, 1.6, '#fff');
    for (let k = 0; k < 6; k++) la(g, 628 + k * 3, 180 + k * 8, 2.1 - k * .1, 28, 4.5, chon(['#ffc21d', p.non[3]]), { cong: .15 });
  }
  function veCong(g, p) {
    const sauLa = [p.dam[0], p.dam[1], p.dam[2], p.dam[3]];
    // quạt lá lớn trên đỉnh
    quatNon(g, p, 450, 268, -Math.PI * 1.04, .04 * Math.PI, 30, 190, 262, 17, sauLa);
    quatNon(g, p, 450, 262, -Math.PI * .96, -.04 * Math.PI, 23, 142, 205, 13, p.non);
    // vòng nan gấp hình giọt nước trên đỉnh
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + .5) / 9 * Math.PI, x = 450 + Math.cos(a) * 118, y = 246 + Math.sin(a) * 118;
      for (const [lw, c] of [[11, p.sau], [7, p.non[i % 5]], [2, p.sang]]) { g.save(); bong(g, 6, 3); g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(450 + Math.cos(a) * 55, 246 + Math.sin(a) * 55); g.bezierCurveTo(x + Math.cos(a - 1.4) * 34, y + Math.sin(a - 1.4) * 34, x + Math.cos(a) * 58, y + Math.sin(a) * 58, x + Math.cos(a) * 26, y + Math.sin(a) * 26); g.bezierCurveTo(x + Math.cos(a + 1.2) * 30, y + Math.sin(a + 1.2) * 30, 450 + Math.cos(a + .09) * 80, 246 + Math.sin(a + .09) * 80, 450 + Math.cos(a) * 55, 246 + Math.sin(a) * 55); g.stroke(); g.restore(); } }
    // lá toả quanh vòm
    for (const [r, d0, d1, w, mau, n] of [[326, 82, 126, 13, sauLa, 62], [320, 54, 86, 10, p.non, 54]]) for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; for (const s of [-1, 1]) { const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r, L = rnd(d0, d1) * (s > 0 ? 1 : .8); la(g, x, y, a + s * rnd(.2, .55), L, w * .8, chon(mau), { cong: s * .08, bd: i % 2 === 0 }); } }
    // lá rủ hai bên trụ
    for (const s of [-1, 1]) for (let y = 600; y < 1150; y += 15) { const x = CX + s * 356; la(g, x, y, Math.PI / 2 - s * rnd(.55, 1.05), rnd(58, 112), rnd(8, 12), chon(sauLa), { cong: -s * rnd(.04, .14) }); if (y % 30 < 15) la(g, x - s * 6, y + 6, Math.PI / 2 - s * rnd(.35, .75), rnd(46, 80), 8, chon(p.non), { cong: -s * .1 }); }
    // trụ tre quấn lá tết
    for (const s of [-1, 1]) {
      const x = CX + s * 318;
      g.save(); bong(g, 18, 10, 'rgba(10,35,5,.5)'); g.fillStyle = ngang(g, x - 36, 0, x + 36, 0, [[0, p.gan], [.35, p.dam[1]], [.55, p.dam[3]], [1, p.gan]]); g.fillRect(x - 36, CY - 20, 72, 1214 - CY + 20); g.restore();
      tet(g, [[x - 17, 1204], [x - 17, CY]], 38, p); tet(g, [[x + 17, 1204], [x + 17, CY + 4]], 38, p);
    }
    // vành vòm tết ba lớp
    tet(g, cungTron(CX, CY, 335, Math.PI, TAU, 90), 40, p);
    tet(g, cungTron(CX, CY, 299, Math.PI, TAU, 90), 34, p);
    // mép trong: dây trắng ngà và hạt vàng
    const vien = () => { g.beginPath(); g.moveTo(CX - R - 1, 1198); g.lineTo(CX - R - 1, CY); g.arc(CX, CY, R + 1, Math.PI, TAU); g.lineTo(CX + R + 1, 1198); };
    g.save(); bong(g, 8, 2, 'rgba(10,30,5,.6)'); vien(); g.strokeStyle = '#fff8dc'; g.lineWidth = 6; g.stroke(); g.restore();
    vien(); g.strokeStyle = '#d3a72e'; g.lineWidth = 2; g.stroke();
    for (let a = Math.PI; a <= TAU + .01; a += .062) tron(g, CX + Math.cos(a) * 285, CY + Math.sin(a) * 285, 3.6, '#fffdf2');
    // đai buộc trên trụ: hình trám gấp bằng lá
    for (const s of [-1, 1]) for (const y of [690, 860, 1030]) {
      const x = CX + s * 318;
      for (let k = 0; k < 10; k++) la(g, x, y, k / 10 * TAU, k % 5 === 0 ? 44 : rnd(48, 64), 9, ngang(g, 0, 0, 60, 0, [[0, p.sau], [.5, chon(p.non)], [1, p.sang]]), { cong: .06 });
      cuc(g, x, y, 27, p.hoa[y === 860 ? 0 : 1]);
    }
    rongLa(g, p); phungLa(g, p);
    // hoa trên đỉnh, hai vai, chân cổng
    cum(g, p, 450, 122, .95, { kieu: 1 });
    for (const [x, y, c, k] of [[152, 466, .82, 0], [752, 468, .82, 1], [214, 392, .6, 2], [688, 394, .6, 0], [296, 345, .45, 1], [606, 345, .45, 2]]) cum(g, p, x, y, c, { kieu: k });
    // bảng cưới
    const X0 = 258, Y0 = 258, W0 = 384, H0 = 100;
    const bang = no => { const x = X0 - no, y = Y0 - no, w = W0 + 2 * no, h = H0 + 2 * no, c = 30; g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.quadraticCurveTo(x + w - c * .1, y + c * .1, x + w, y + c); g.quadraticCurveTo(x + w + c * .55, y + h / 2, x + w, y + h - c); g.quadraticCurveTo(x + w - c * .1, y + h - c * .1, x + w - c, y + h); g.lineTo(x + c, y + h); g.quadraticCurveTo(x + c * .1, y + h - c * .1, x, y + h - c); g.quadraticCurveTo(x - c * .55, y + h / 2, x, y + c); g.quadraticCurveTo(x + c * .1, y + c * .1, x + c, y); g.closePath(); };
    g.save(); bong(g, 20, 11, 'rgba(10,30,5,.55)'); bang(12); g.fillStyle = ngang(g, X0, Y0, X0 + W0, Y0 + H0, [[0, '#ffeaa0'], [.3, '#c8961f'], [.55, '#fff0b4'], [.8, '#b98716'], [1, '#f6d874']]); g.fill(); g.restore();
    bang(2); g.fillStyle = doc(g, Y0, Y0 + H0, [[0, '#ffffff'], [.6, '#fffaea'], [1, '#f8ecc8']]); g.fill();
    bang(-7); g.strokeStyle = '#cfa233'; g.lineWidth = 2.4; g.stroke();
    for (let i = 0; i < 260; i++) tron(g, rnd(X0 + 8, X0 + W0 - 8), rnd(Y0 + 8, Y0 + H0 - 8), rnd(.5, 1.3), 'rgba(210,170,60,.28)');
    for (const x of [X0 - 22, X0 + W0 + 22]) cum(g, p, x, Y0 + H0 / 2 + 6, .4, { kieu: 1 });
    // chân cổng: chậu hoa, trái dừa
    for (const s of [-1, 1]) {
      const x = CX + s * 318;
      cum(g, p, x - s * 6, 1130, 1.04, { kieu: s > 0 ? 2 : 0 });
      cum(g, p, x + s * 56, 1176, .72, { kieu: 1 });
      trai(g, p, x - s * 62, 1204, 34, -s * .35); trai(g, p, x - s * 14, 1216, 38, s * .12); trai(g, p, x + s * 34, 1222, 29, s * .4);
      li(g, x - s * 40, 1166, 14, 30);
    }
  }

  /* ---------- Dây rèm treo trong lòng cổng (64×960, neo đáy) ---------- */
  function veRem(g, p, kieu) {
    const W = 64, H = 960;
    g.strokeStyle = p.sau; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, H - 70); g.stroke();
    if (kieu === 1) { // xương cá: lá chét chĩa xuống
      for (let y = -10; y < H - 110; y += 25) for (const s of [-1, 1]) la(g, 32, y + (s > 0 ? 8 : 0), Math.PI / 2 - s * rnd(.4, .56), rnd(54, 70), 8.5, ngang(g, 0, 0, 66, 0, [[0, p.sau], [.4, chon(p.non)], [1, p.sang]]), { cong: s * .05 });
    } else if (kieu === 2) { // dải tết
      tet(g, [[32, -10], [32, H - 96]], 32, p, { buoc: .6 });
      for (let y = 90; y < H - 160; y += 176) { for (let k = 0; k < 6; k++) la(g, 32, y, Math.PI / 2 + (k - 2.5) * .34, rnd(38, 48), 6, chon(p.non)); su(g, 32, y, 17, rnd(TAU), p.hoa[0]); }
    } else { // trám lá và hoa
      for (let y = 26, i = 0; y < H - 120; y += 62, i++) {
        if (i % 3 === 2) { su(g, 32 + rnd(-3, 3), y, 21, rnd(TAU), p.hoa[(i / 3 | 0) % 2 ? 1 : 0]); li(g, 32, y + 26, 2, 7); continue; }
        for (const s of [-1, 1]) la(g, 32, y + 14, Math.PI / 2 + s * .75, 44, 7.5, chon(p.dam), { cong: -s * .1 });
        g.save(); g.translate(32, y); bong(g, 5, 3);
        for (const [k, c] of [[1, p.sau], [.82, chon(p.non)], [.5, p.sang], [.26, chon(p.non)]]) { g.beginPath(); g.moveTo(0, -34 * k); g.quadraticCurveTo(9 * k, -9 * k, 23 * k, 0); g.quadraticCurveTo(9 * k, 9 * k, 0, 34 * k); g.quadraticCurveTo(-9 * k, 9 * k, -23 * k, 0); g.quadraticCurveTo(-9 * k, -9 * k, 0, -34 * k); g.fillStyle = c; g.fill(); tat(g); }
        g.restore();
      }
    }
    for (let k = -2; k <= 2; k++) la(g, 32, H - 84, Math.PI / 2 + k * .2, rnd(62, 80) - Math.abs(k) * 8, 6.5, ngang(g, 0, 0, 78, 0, [[0, p.sau], [.45, chon(p.non)], [1, p.sang]]), { cong: k * .04 });
    if (kieu === 2) cuc(g, 32, H - 86, 24, p.hoa[1]); else su(g, 32, H - 88, 24, rnd(TAU), p.hoa[kieu === 1 ? 0 : 2]);
  }

  /* ---------- Khung chân dung tết lá (800×1040): ô ảnh x 80..720, đỉnh vòm tâm (400,430) r 320, đáy 950 ---------- */
  function veKhung(g, p) {
    const duong = no => [[80 - no, 950 + no], [80 - no, 430], ...cungTron(400, 430, 320 + no, Math.PI, TAU, 60), [720 + no, 430], [720 + no, 950 + no]];
    for (const [x, y] of duong(34)) if (y < 940) for (let i = 0; i < 1; i++) la(g, x, y, Math.atan2(y - Math.max(430, Math.min(y, 900)), x - 400) + rnd(-.5, .5) + .35, rnd(40, 66), 8, chon(p.dam));
    for (let a = Math.PI * 1.02; a < TAU; a += .05) la(g, 400 + Math.cos(a) * 344, 430 + Math.sin(a) * 344, a + (a < Math.PI * 1.5 ? .62 : -.62), rnd(36, 62), 8, chon(rnd() < .5 ? p.non : p.dam), { cong: .06 });
    tet(g, duong(30), 40, p);
    tet(g, [[36, 984], [764, 984]], 44, p);
    g.beginPath(); duong(6).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokeStyle = '#fffaf0'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#d3a72e'; g.lineWidth = 2.4; g.stroke();
    quatNon(g, p, 400, 68, -Math.PI * .98, -.02 * Math.PI, 17, 44, 66, 8, p.non);
    cum(g, p, 400, 70, .62, { kieu: 1 });
    cum(g, p, 92, 930, .88, { kieu: 0 }); cum(g, p, 150, 990, .56, { kieu: 2 });
    cum(g, p, 724, 968, .6, { kieu: 1 });
    trai(g, p, 224, 998, 28, .3); trai(g, p, 270, 1004, 24, -.2);
  }

  /* ---------- Hoa lá trang trí ---------- */
  function veGoc(g, p) {
    const xanh = [p.dam[1], p.dam[3], p.non[2], p.dam[0]];
    tau(g, [[-20, 20], [150, 10], [330, 90], [430, 330]], 135, [p.dam[0], p.dam[2], p.dam[1]], { buoc: .021, rong: 9, ru: .28, cong: 7 });
    tau(g, [[-20, -10], [210, -40], [420, 10], [580, 150]], 118, xanh, { buoc: .022, rong: 8.5, ru: .32, cong: 6 });
    tau(g, [[10, -20], [20, 160], [60, 320], [170, 470]], 118, xanh, { buoc: .022, rong: 8.5, ru: .22, cong: 6 });
    tau(g, [[-20, 0], [90, 40], [170, 130], [262, 280]], 96, p.non, { buoc: .027, rong: 7, ru: .2, cong: 5 });
    cum(g, p, 66, 58, 1.2, { kieu: 1 });
    trai(g, p, 128, 124, 32, -.4); trai(g, p, 162, 90, 27, -.9);
  }
  function veBong(g, p) {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; la(g, 250, 250, a + rnd(-.2, .2), rnd(160, 235), 17, ngang(g, 0, 0, 230, 0, [[0, p.sau], [.45, chon(i % 2 ? p.non : p.dam)], [1, i % 2 ? p.sang : p.dam[3]]]), { cong: rnd(.05, .16) }); }
    cum(g, p, 250, 250, 1.75, { kieu: 0 });
    su(g, 372, 338, 52, .4, p.hoa[0]); cuc(g, 138, 350, 40, p.hoa[1]); li(g, 340, 150, 16, 30);
  }
  function veBuong(g, p) {
    tau(g, [[330, 250], [230, 120], [110, 120], [6, 230]], 82, [p.dam[0], p.dam[1], p.dam[3]], { buoc: .03, rong: 7, cong: 5 });
    tau(g, [[320, 250], [420, 90], [530, 80], [636, 190]], 82, [p.dam[1], p.non[2], p.dam[3]], { buoc: .03, rong: 7, cong: 5 });
    tau(g, [[320, 240], [300, 120], [350, 60], [440, 16]], 60, p.non, { buoc: .04, rong: 6, cong: 4 });
    for (const [x, y, r, a] of [[258, 232, 58, -.4], [372, 228, 54, .45], [318, 262, 64, .05]]) trai(g, p, x, y, r, a);
    cum(g, p, 190, 316, .85, { kieu: 0 }); cum(g, p, 450, 310, .9, { kieu: 1 }); cum(g, p, 320, 352, .55, { kieu: 2 });
  }
  function veDay(g, p) {
    const T = [[40, 150], [250, 40], [650, 40], [860, 150]];
    for (const s of [0, 1]) tau(g, s ? [[450, 82], [610, 50], [760, 90], [890, 212]] : [[450, 82], [290, 50], [140, 90], [10, 212]], 62, [p.dam[0], p.dam[1], p.non[2], p.dam[3]], { buoc: .026, rong: 6.5, cong: 4 });
    tet(g, Array.from({ length: 31 }, (_, i) => bez(T, i / 30)), 22, p);
    for (const [t, c] of [[.14, .42], [.3, .55], [.7, .55], [.86, .42], [.5, .84]]) { const [x, y] = bez(T, t); cum(g, p, x, y + 4, c, { kieu: Math.round(t * 7) }); }
  }
  function veVong(g, p) {
    for (let a = 0; a < TAU; a += .12) la(g, 200 + Math.cos(a) * 154, 200 + Math.sin(a) * 154, a + 1.05, rnd(40, 58), 8, chon(p.dam), { cong: -.12 });
    tet(g, cungTron(200, 200, 156, 0, TAU, 90), 32, p);
    for (const a of [2.25, .9]) cum(g, p, 200 + Math.cos(a) * 156, 200 + Math.sin(a) * 156, .36, { kieu: a > 1 ? 0 : 1 });
  }
  // Dải lá tết nằm ngang, ghép lặp được
  function veVien(g, p) {
    const w = 38, b = 12;
    g.fillStyle = p.sau; g.fillRect(0, 8, 240, 34);
    for (let i = -4; i < 24; i++) { const x = i * b, s = seed; seed = 100 + ((i % 20 + 20) % 20) * 977; const ben = ((i % 2) + 2) % 2 ? 1 : -1;
      g.save(); g.translate(x, 25); g.scale(1, ben); bong(g, 5, 2, 'rgba(20,50,10,.5)');
      g.beginPath(); g.moveTo(-w * .5, w * .5); g.quadraticCurveTo(-w * .42, 0, w * .3, -w * .24); g.quadraticCurveTo(w * .58, -w * .26, w * .52, 0); g.quadraticCurveTo(w * .06, w * .12, -w * .12, w * .52); g.closePath();
      const c = chon(p.non); g.fillStyle = ngang(g, -w * .4, w * .5, w * .4, -w * .2, [[0, p.sau], [.38, c], [.72, p.sang], [1, c]]); g.fill(); tat(g); g.strokeStyle = 'rgba(80,100,10,.45)'; g.lineWidth = 1; g.stroke(); g.restore(); seed = s; }
    for (const y of [4, 46]) { g.fillStyle = '#e8c65a'; g.fillRect(0, y, 240, 2); }
  }
  // Tua lá ngắn rủ xuống, ghép lặp được (mép giữa hai phần)
  function veMep(g, p) {
    const W = 480;
    const hang = (n, d0, d1, w, mau, y) => { for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + rnd(-4, 4), goc = Math.PI / 2 + rnd(-.3, .3), L = rnd(d0, d1), c = chon(mau), s = seed; for (const dx of [-W, 0, W]) { seed = s; la(g, x + dx, y, goc, L, w, ngang(g, 0, 0, L, 0, [[0, p.sau], [.45, c], [1, c]]), { cong: rnd(-.08, .08) }); } } };
    hang(30, 62, 108, 10, p.dam, -6); hang(36, 38, 80, 8, p.non, -6);
    g.fillStyle = doc(g, 0, 14, [[0, p.sau], [1, p.non[1]]]); g.fillRect(0, 0, W, 12);
    for (let x = 0; x < W; x += 12) { g.strokeStyle = 'rgba(60,80,5,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 12); g.stroke(); }
    for (let x = 40; x < W; x += 80) su(g, x, 11, 11, rnd(TAU), p.hoa[0]);
  }
  /* ================= Bản đồ kênh rạch nhìn từ trên cao ================= */
  const lapKin = (g, S, n, f) => { for (let i = 0; i < n; i++) { const x = rnd(S), y = rnd(S), s = seed; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -90 || x + dx > S + 90 || y + dy < -90 || y + dy > S + 90) continue; seed = s; f(x + dx, y + dy); } if (seed === s) f(-999, -999); } };
  // Nền đất vườn: cỏ, đám lá, hoa dại (ghép lặp được)
  function veCoNen(g, p) {
    const S = 480;
    g.fillStyle = p.co[0]; g.fillRect(0, 0, S, S);
    lapKin(g, S, 60, (x, y) => { const r = rnd(30, 80); g.fillStyle = toa(g, x, y, 0, r, [[0, chon(['rgba(225,245,120,.34)', 'rgba(20,75,20,.3)', 'rgba(255,255,190,.16)'])], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - r, y - r, r * 2, r * 2); });
    lapKin(g, S, 1700, (x, y) => { const h = rnd(5, 13); g.strokeStyle = chon([p.co[1], p.co[2], p.co[3], p.co[1]]); g.lineWidth = rnd(1, 2.2); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-4, 4), y - h * .6, x + rnd(-8, 8), y - h); g.stroke(); });
    lapKin(g, S, 55, (x, y) => { for (let k = 0; k < 3; k++) elip(g, x + rnd(-5, 5), y + rnd(-5, 5), rnd(3, 6), rnd(2, 3.4), chon([p.dam[3], p.co[3]]), rnd(TAU)); });
    lapKin(g, S, 26, (x, y) => { const [m, , n] = chon(p.hoa); const r = rnd(2.6, 4.6); for (let k = 0; k < 5; k++) tron(g, x + Math.cos(k * TAU / 5) * r, y + Math.sin(k * TAU / 5) * r, r * .72, m); tron(g, x, y, r * .55, n); });
  }
  // Mặt nước nhìn từ trên (ghép lặp được)
  function veMat(g, p) {
    const S = 256;
    g.fillStyle = p.nuoc[2][1]; g.fillRect(0, 0, S, S);
    lapKin(g, S, 26, (x, y) => { const r = rnd(24, 60); g.fillStyle = toa(g, x, y, 0, r, [[0, chon([`rgba(${p.soi},.35)`, 'rgba(210,250,255,.34)'])], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - r, y - r, r * 2, r * 2); });
    lapKin(g, S, 150, (x, y) => { const w = rnd(7, 24); g.strokeStyle = rnd() < .6 ? `rgba(235,255,255,${rnd(.2, .6)})` : `rgba(8,75,80,${rnd(.12, .3)})`; g.lineWidth = rnd(.8, 1.8); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + rnd(2, 6), x + w / 2, y); g.stroke(); });
    lapKin(g, S, 40, (x, y) => tron(g, x, y, rnd(.6, 1.5), 'rgba(255,255,240,.85)'));
  }
  // Tán dừa nhìn từ trên, có bóng đổ
  function veTan(g, p) {
    const c = 300;
    const tan = (mau) => { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + rnd(-.18, .18), L = rnd(215, 275), u = rnd(-.45, .45);
      tau(g, [[c, c], [c + Math.cos(a) * L * .35, c + Math.sin(a) * L * .35], [c + Math.cos(a + u * .4) * L * .72, c + Math.sin(a + u * .4) * L * .72], [c + Math.cos(a + u) * L, c + Math.sin(a + u) * L]], 82, mau || (i % 3 === 0 ? p.non : [p.dam[1], p.dam[3], p.non[2], p.dam[0]]), { buoc: .028, rong: 7.5, ru: 0, cong: 5 }); } };
    const t = document.createElement('canvas'); t.width = t.height = 600; const h = t.getContext('2d');
    const s = seed; const goc = g; g = h; tan(['#000']); g = goc;
    g.save(); g.globalAlpha = .3; g.filter = 'blur(6px) brightness(0)'; g.drawImage(t, 26, 38); g.restore();
    seed = s; tan();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; trai(g, p, c + Math.cos(a) * 30, c + Math.sin(a) * 30, 24, a - Math.PI / 2); }
    tron(g, c, c, 15, p.non[3]);
  }
  // Bụi dừa nước nhìn từ trên
  function veBui(g, p) {
    const c = 160;
    g.fillStyle = toa(g, c + 10, c + 16, 10, 130, [[0, 'rgba(8,35,12,.5)'], [1, 'rgba(8,35,12,0)']]); g.fillRect(0, 0, 320, 320);
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + rnd(-.25, .25), L = rnd(82, 142), u = rnd(-.3, .3);
      tau(g, [[c, c], [c + Math.cos(a) * L * .35, c + Math.sin(a) * L * .35], [c + Math.cos(a + u * .4) * L * .7, c + Math.sin(a + u * .4) * L * .7], [c + Math.cos(a + u) * L, c + Math.sin(a + u) * L]], 46, i % 4 === 0 ? [p.non[2], p.non[1]] : [p.dam[0], p.dam[1], p.dam[3]], { buoc: .05, rong: 6.5, ru: 0, cong: 4 }); }
    tron(g, c, c, 12, p.gan);
  }
  // Cụm súng trên mặt nước
  function veSung(g, p) {
    for (const [x, y, r] of [[78, 82, 52], [158, 108, 42], [96, 164, 38], [172, 180, 24], [160, 46, 22]]) {
      const a = rnd(TAU);
      g.save(); g.translate(x, y); g.rotate(a); bong(g, 8, 6, 'rgba(0,50,50,.4)');
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, .22, TAU - .22); g.closePath(); g.fillStyle = toa(g, -r * .3, -r * .3, 2, r * 1.3, [[0, p.co[3]], [.6, p.co[0]], [1, p.dam[0]]]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(235,255,190,.55)'; g.lineWidth = 1.2; for (let k = .6; k < TAU - .4; k += .55) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k) * r * .86, Math.sin(k) * r * .86); g.stroke(); }
      g.restore();
    }
    const bong_ = (x, y, r) => { for (let v = 0; v < 3; v++) { const R = r * (1 - v * .24), n = 11 - v * 2; for (let k = 0; k < n; k++) la(g, x, y, k / n * TAU + v * .3, R, R * .24, ngang(g, 0, 0, R, 0, [[0, p.hoa[1][1]], [.5, p.hoa[0][0]], [1, p.hoa[0][1]]]), { bd: v === 0, gan: 'rgba(200,200,150,.4)' }); } tron(g, x, y, r * .2, '#ffbf14'); for (let i = 0; i < 12; i++) tron(g, x + rnd(-.18, .18) * r, y + rnd(-.18, .18) * r, 1.6, '#fff0a0'); };
    bong_(86, 90, 38); bong_(164, 112, 24);
  }
  // Cầu khỉ nhìn chếch từ trên (nằm ngang)
  function veCau(g, p) {
    const tre = (x0, y0, x1, y1, r, sang = '#f0d38c', toi = '#7a5724') => {
      const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
      g.save(); g.translate(x0, y0); g.rotate(a); bong(g, 5, 4, 'rgba(30,25,5,.4)');
      g.fillStyle = doc(g, -r, r, [[0, sang], [.45, '#cfa354'], [1, toi]]); g.beginPath(); g.roundRect(0, -r, L, r * 2, r); g.fill(); tat(g);
      for (let x = rnd(30, 60); x < L - 8; x += rnd(48, 74)) { g.fillStyle = toi; g.fillRect(x, -r - 1, 3.4, r * 2 + 2); g.fillStyle = sang; g.fillRect(x + 3.4, -r - 1, 2, r * 2 + 2); }
      g.restore();
    };
    // bóng cầu in xuống nước
    g.save(); g.globalAlpha = .28; g.strokeStyle = '#04302e'; g.lineWidth = 20; g.beginPath(); g.moveTo(20, 196); g.quadraticCurveTo(320, 168, 620, 196); g.stroke(); g.restore();
    for (const x of [84, 232, 408, 556]) { tre(x - 38, 206, x + 24, 78, 8); tre(x + 38, 206, x - 24, 78, 8); }
    for (let i = 0; i < 4; i++) { const x0 = i * 160, y = t => 130 - Math.sin(t / 640 * Math.PI) * 30; for (const d of [-9, 9]) tre(x0 - 4, y(x0) + d, x0 + 166, y(x0 + 160) + d, 9.5); for (let k = 0; k < 4; k++) { g.strokeStyle = '#5d4119'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 30 + k * 34, y(x0 + 30 + k * 34) - 19); g.lineTo(x0 + 37 + k * 34, y(x0 + 37 + k * 34) + 19); g.stroke(); } }
    tre(2, 82, 222, 56, 6); tre(214, 57, 428, 52, 6); tre(420, 52, 638, 82, 6);
    for (const x of [60, 262, 378, 580]) { tre(x, 62, x + 6, 128, 4.5); for (let k = 0; k < 5; k++) { g.strokeStyle = '#6d4a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, 58 + k * 2.4); g.lineTo(x + 8, 66 + k * 2.4); g.stroke(); } }
    for (const x of [30, 610]) { cum(g, p, x, 150, .34, { kieu: x % 3 }); }
  }
  // Cầu bến: ván gỗ chìa ra mặt nước
  function veBen(g, p) {
    g.fillStyle = toa(g, 190, 140, 10, 190, [[0, 'rgba(20,35,10,.42)'], [1, 'rgba(20,35,10,0)']]); g.fillRect(0, 0, 360, 240);
    for (let i = 0; i < 9; i++) { const x = 34 + i * 33, y = 50 + rnd(-6, 6), h = 140 + rnd(-8, 10); g.save(); bong(g, 5, 5, 'rgba(30,20,5,.4)'); g.fillStyle = ngang(g, x, 0, x + 30, 0, [[0, '#e3bd7d'], [.5, chon(['#c79355', '#bb874a', '#d2a263'])], [1, '#8a5f30']]); g.beginPath(); g.roundRect(x, y, 30, h, 4); g.fill(); tat(g);
      for (let k = 0; k < 14; k++) { g.strokeStyle = chon(['rgba(90,55,20,.45)', 'rgba(255,225,170,.4)']); g.lineWidth = 1; const px = x + rnd(3, 27), py = y + rnd(4, h - 30); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + rnd(-3, 3), py + 12, px, py + rnd(16, 28)); g.stroke(); }
      for (const yy of [y + 10, y + h - 10]) tron(g, x + 15, yy, 2.4, '#4e3316'); g.restore(); }
    for (const [x, y] of [[30, 46], [334, 46], [30, 198], [334, 198]]) { g.save(); bong(g, 8, 7); tron(g, x, y, 17, toa(g, x - 5, y - 5, 1, 19, [[0, '#f3d59c'], [1, '#7c5528']])); g.restore(); for (const r of [11, 6]) { g.strokeStyle = 'rgba(100,66,28,.6)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } }
    cum(g, p, 86, 82, .46, { kieu: 1 }); trai(g, p, 262, 168, 22, .8); trai(g, p, 292, 150, 19, -.3);
    non(g, 236, 96, 42);
  }
  // Nón lá nhìn từ trên
  function non(g, x, y, r) {
    g.save(); bong(g, r * .35, r * .22, 'rgba(30,25,5,.45)'); tron(g, x, y, r, toa(g, x - r * .3, y - r * .35, r * .05, r * 1.25, [[0, '#fffbe2'], [.5, '#f0dca4'], [1, '#bd9c58']])); tat(g);
    for (let k = 1; k < 9; k++) { g.strokeStyle = 'rgba(150,115,50,.45)'; g.lineWidth = .9; g.beginPath(); g.arc(x, y, r * k / 9, 0, TAU); g.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.strokeStyle = 'rgba(165,130,60,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
    tron(g, x, y, r * .08, '#8d6d34'); g.restore();
  }
  // Người ngồi ghe nhìn từ trên: vai áo dài, khăn đóng
  function nguoiTren(g, x, y, ao, aoSang, aoToi, khan, khanSang, vienKhan) {
    g.save(); bong(g, 10, 8, 'rgba(35,18,5,.5)');
    elip(g, x, y, 39, 30, toa(g, x - 12, y - 10, 2, 46, [[0, aoSang], [.55, ao], [1, aoToi]])); tat(g);
    for (const s of [-1, 1]) { elip(g, x + s * 27, y + 20, 10, 22, ao, -s * .5); tron(g, x + s * 15, y + 37, 6.5, '#f0c29a'); }
    for (let i = 0; i < 26; i++) { const px = x + rnd(-32, 32), py = y + rnd(-20, 20); if (((px - x) / 36) ** 2 + ((py - y) / 27) ** 2 > 1) continue; tron(g, px, py, 1.5, 'rgba(255,236,160,.8)'); }
    bong(g, 7, 4, 'rgba(35,18,5,.5)'); tron(g, x, y - 2, 21, toa(g, x - 7, y - 9, 1, 24, [[0, khanSang], [1, khan]])); tat(g);
    for (const r of [19, 15, 11]) { g.strokeStyle = vienKhan; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y - 2, r, 0, TAU); g.stroke(); }
    tron(g, x, y - 2, 8, '#2b1b12'); tron(g, x - 2.5, y - 4.5, 2.4, 'rgba(255,255,255,.35)');
    g.restore();
  }
  // Ghe rước dâu nhìn từ trên, mũi quay xuống (240×600)
  function veRuoc(g, p) {
    // vệt nước sau lái
    for (let i = 0; i < 90; i++) { const t = rnd(), y = 120 - t * 112; for (const s of [-1, 1]) elip(g, 120 + s * (14 + t * 90) + rnd(-5, 5), y, rnd(6, 15), rnd(1.2, 2.8), `rgba(255,255,255,${.75 * (1 - t)})`, s * -.75); }
    const than = no => { g.beginPath(); g.moveTo(120, 576 + no); g.bezierCurveTo(160 + no, 530, 196 + no, 440, 196 + no, 330); g.bezierCurveTo(196 + no, 230, 168 + no, 150, 120, 92 - no); g.bezierCurveTo(72 - no, 150, 44 - no, 230, 44 - no, 330); g.bezierCurveTo(44 - no, 440, 80 - no, 530, 120, 576 + no); g.closePath(); };
    g.save(); g.globalAlpha = .5; than(14); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.restore();
    g.save(); bong(g, 20, 16, 'rgba(0,35,40,.55)', 8); than(4); g.fillStyle = ngang(g, 40, 0, 200, 0, [[0, '#f6d695'], [.5, '#b77c3e'], [1, '#6d431c']]); g.fill(); g.restore();
    than(-9); g.fillStyle = ngang(g, 44, 0, 196, 0, [[0, '#7c4d22'], [.4, '#b98248'], [1, '#855327']]); g.fill();
    g.save(); than(-9); g.clip();
    for (let x = 52; x < 200; x += 18) { g.strokeStyle = 'rgba(60,32,10,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 80); g.lineTo(x, 590); g.stroke(); g.strokeStyle = 'rgba(255,215,155,.35)'; g.beginPath(); g.moveTo(x + 2, 80); g.lineTo(x + 2, 590); g.stroke(); }
    for (let i = 0; i < 380; i++) { g.strokeStyle = chon(['rgba(60,30,8,.3)', 'rgba(255,210,150,.26)']); g.lineWidth = 1; const x = rnd(46, 194), y = rnd(100, 560); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y + rnd(10, 30)); g.stroke(); }
    g.restore();
    than(-9); g.strokeStyle = '#ffe9ac'; g.lineWidth = 3.4; g.stroke();
    // mắt ghe ở mũi
    for (const s of [-1, 1]) { g.save(); g.translate(120 + s * 26, 522); g.rotate(-s * 1.02); elip(g, 0, 0, 19, 8.5, '#fffdf2'); g.strokeStyle = '#1d140c'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 0, 19, 8.5, 0, 0, TAU); g.stroke(); tron(g, s * 4, 0, 5.4, '#1d140c'); tron(g, s * 2.4, -2, 1.7, '#fff'); g.restore(); }
    // người chèo ở lái, mái chèo
    g.save(); bong(g, 6, 8, 'rgba(0,30,30,.4)'); g.strokeStyle = '#c69558'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(138, 160); g.lineTo(222, 54); g.stroke(); elip(g, 222, 52, 9, 30, '#b47f43', .68); g.restore();
    elip(g, 120, 180, 30, 24, toa(g, 110, 170, 2, 34, [[0, '#d9a877'], [1, '#7c5230']])); non(g, 120, 164, 36);
    // thúng hoa, trái cây
    for (const [x, y, c, k] of [[84, 232, .38, 0], [158, 238, .34, 1]]) { g.save(); bong(g, 8, 6); tron(g, x, y, 25, toa(g, x - 8, y - 8, 2, 28, [[0, '#f0d08c'], [1, '#94682e']])); g.restore(); for (let r = 22; r > 8; r -= 5) { g.strokeStyle = 'rgba(105,70,20,.5)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } cum(g, p, x, y, c, { kieu: k }); }
    for (const [x, y] of [[112, 238], [128, 218], [96, 474]]) trai(g, p, x, y, 14, rnd(-1, 1));
    // chiếu hoa chỗ ngồi
    g.save(); bong(g, 6, 3); g.fillStyle = '#f2e3ad'; g.beginPath(); g.roundRect(66, 266, 108, 178, 10); g.fill(); g.restore();
    for (let y = 270; y < 442; y += 4) { g.fillStyle = y % 8 ? 'rgba(255,252,220,.7)' : 'rgba(175,145,70,.35)'; g.fillRect(68, y, 104, 2); }
    g.strokeStyle = p.dam[1]; g.lineWidth = 5; g.beginPath(); g.roundRect(73, 273, 94, 164, 7); g.stroke();
    nguoiTren(g, 120, 310, '#2a64a8', '#6ea8e4', '#163a68', '#173a66', '#4a7cbc', 'rgba(150,195,245,.6)');
    nguoiTren(g, 120, 394, '#e85c46', '#ff9d84', '#a8311f', '#d99a18', '#ffe07a', 'rgba(255,246,190,.85)');
    cum(g, p, 120, 442, .34, { kieu: 2 });
    // vòng hoa lá kết ngang ghe
    for (const [y, rong] of [[262, 80], [470, 56]]) { const T = [[120 - rong, y], [120 - rong * .5, y - 20], [120 + rong * .5, y - 20], [120 + rong, y]]; for (let t = .06; t < 1; t += .07) { const [x, yy] = bez(T, t); la(g, x, yy, -Math.PI / 2 + rnd(-1, 1), rnd(18, 28), 4.5, chon(p.non)); la(g, x, yy, Math.PI / 2 + rnd(-1, 1), rnd(14, 22), 4, chon(p.dam)); } tet(g, Array.from({ length: 17 }, (_, i) => bez(T, i / 16)), 13, p); for (const t of [0, .5, 1]) { const [x, yy] = bez(T, t); cum(g, p, x, yy, .26, { kieu: Math.round(t * 3) }); } }
    // hoa ở mũi
    cum(g, p, 120, 556, .36, { kieu: 0 });
  }
  // Thuyền lá dừa nhỏ chở hoa (lời chúc thả trôi)
  function veThuyen(g, p) {
    g.save(); g.globalAlpha = .55; g.strokeStyle = '#fff'; g.lineWidth = 2; for (const r of [1, 1.18]) { g.beginPath(); g.ellipse(80, 100, 52 * r, 84 * r, 0, 0, TAU); g.stroke(); } g.restore();
    const hinh = k => { g.beginPath(); g.moveTo(80, 100 + 88 * k); g.bezierCurveTo(80 + 62 * k, 100 + 40 * k, 80 + 62 * k, 100 - 40 * k, 80, 100 - 88 * k); g.bezierCurveTo(80 - 62 * k, 100 - 40 * k, 80 - 62 * k, 100 + 40 * k, 80, 100 + 88 * k); };
    g.save(); bong(g, 10, 9, 'rgba(0,40,40,.5)'); hinh(1); g.fillStyle = ngang(g, 34, 0, 126, 0, [[0, p.sang], [.5, p.non[1]], [1, p.sau]]); g.fill(); g.restore();
    hinh(.74); g.fillStyle = ngang(g, 50, 0, 110, 0, [[0, p.sau], [.6, p.non[2]], [1, p.non[0]]]); g.fill();
    g.strokeStyle = 'rgba(255,255,220,.65)'; g.lineWidth = 1.2; for (const x of [-30, -15, 0, 15, 30]) { g.beginPath(); g.moveTo(80, 26); g.quadraticCurveTo(80 + x * 1.7, 100, 80, 174); g.stroke(); }
    cum(g, p, 80, 108, .36, { kieu: 1 }); su(g, 80, 70, 17, 1, p.hoa[0]); su(g, 82, 142, 14, 2, p.hoa[1]);
  }
  // Lá súng tròn làm nền ô đếm ngược
  function veLaSen(g, p) {
    g.save(); g.translate(150, 150); bong(g, 14, 10, 'rgba(0,45,40,.45)');
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 136, -1.35, TAU - 1.75); g.closePath(); g.fillStyle = toa(g, -40, -40, 6, 190, [[0, p.co[3]], [.55, p.co[0]], [1, p.dam[0]]]); g.fill(); tat(g);
    for (let a = -1.1; a < TAU - 1.9; a += .27) { g.strokeStyle = 'rgba(238,255,190,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .1) * 70, Math.sin(a + .1) * 70, Math.cos(a) * 126, Math.sin(a) * 126); g.stroke(); }
    for (let i = 0; i < 40; i++) { const a = rnd(TAU), r = rnd(100, 128); tron(g, Math.cos(a) * r, Math.sin(a) * r, rnd(1, 3), 'rgba(255,255,255,.6)'); }
    g.restore();
    su(g, 248, 238, 30, .5, p.hoa[0]); li(g, 222, 262, 5, 14);
  }

  const VIEC = {};
  for (const [ten, p] of Object.entries(BUOI)) Object.assign(VIEC, {
    [`troi-${ten}`]: [1200, 900, g => veTroi(g, p, 1200, 900)],
    [`nuoc-${ten}`]: [1200, 700, g => veNuoc(g, p, 1200, 700)],
    [`xa-${ten}`]: [1600, 340, g => veXa(g, p, 1600, 340)],
    [`bo-${ten}`]: [1600, 420, g => veBo(g, p, 1600, 420)],
    [`dua-${ten}`]: [700, 1100, g => veDua(g, p, 700, 1100)],
    [`ghe-${ten}`]: [800, 420, g => veGhe(g, p, 800, 420)],
    [`cong-${ten}`]: [900, 1260, g => veCong(g, p)],
    [`rem1-${ten}`]: [64, 960, g => veRem(g, p, 1)],
    [`rem2-${ten}`]: [64, 960, g => veRem(g, p, 2)],
    [`rem3-${ten}`]: [64, 960, g => veRem(g, p, 3)],
    [`khung-${ten}`]: [800, 1040, g => veKhung(g, p)],
    [`goc-${ten}`]: [600, 520, g => veGoc(g, p)],
    [`bong-${ten}`]: [500, 500, g => veBong(g, p)],
    [`buong-${ten}`]: [640, 420, g => veBuong(g, p)],
    [`day-${ten}`]: [900, 240, g => veDay(g, p)],
    [`vong-${ten}`]: [400, 400, g => veVong(g, p)],
    [`vien-${ten}`]: [240, 50, g => veVien(g, p)],
    [`mep-${ten}`]: [480, 120, g => veMep(g, p)],
    [`co-${ten}`]: [480, 480, g => veCoNen(g, p)],
    [`mat-${ten}`]: [256, 256, g => veMat(g, p)],
    [`tan-${ten}`]: [600, 600, g => veTan(g, p)],
    [`bui-${ten}`]: [320, 320, g => veBui(g, p)],
    [`sung-${ten}`]: [220, 220, g => veSung(g, p)],
    [`cau-${ten}`]: [640, 220, g => veCau(g, p)],
    [`ben-${ten}`]: [360, 240, g => veBen(g, p)],
    [`ruoc-${ten}`]: [240, 600, g => veRuoc(g, p)],
    [`thuyen-${ten}`]: [160, 200, g => veThuyen(g, p)],
    [`sen-${ten}`]: [300, 300, g => veLaSen(g, p)],
  });

  window.danhSach = Object.keys(VIEC);
  window.ve = ten => {
    const [W, H, f] = VIEC[ten];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    seed = 7 + [...ten.split('-')[0]].reduce((a, k) => a * 31 + k.charCodeAt(0), 7) % 100000;
    for (let i = 0; i < 5; i++) rnd();
    f(c.getContext('2d'));
    // vài tấm lớn thu nhỏ khi xuất cho nhẹ máy
    const ti = { xa: .74, bo: .74, dua: .72, goc: .9, khung: .9, tan: .6, bui: .75, sung: .8, cau: .75, ben: .75, sen: .7 }[ten.split('-')[0]] || 1;
    if (ti === 1) return c.toDataURL('image/webp', .82);
    const n = document.createElement('canvas'); n.width = Math.round(W * ti); n.height = Math.round(H * ti);
    const h = n.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, n.width, n.height);
    return n.toDataURL('image/webp', .8);
  };
}

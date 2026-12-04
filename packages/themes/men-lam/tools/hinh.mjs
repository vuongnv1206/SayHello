// Nét cọ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): hoa mẫu đơn, lá, dây leo vẽ men trên sứ.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const tron = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(35,55,70,.32)') => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; };

  // Ba lò men, trùng tên ba chủ đề trong theme.js: đậm, vừa, nhạt, loang, sắc đầu cánh
  const MEN = {
    'lam-co': { m: ['#12336b', '#1f4a8f', '#3f6cae', '#7e9fcd'], loang: 'rgba(196,212,236,.9)', su: ['#fffefa', '#f3f2ec', '#d6dede'] },
    'men-ngoc': { m: ['#0f4a47', '#1d6b63', '#3f8f82', '#85bfae'], loang: 'rgba(202,232,218,.9)', su: ['#fdfffb', '#eef4ec', '#cfdfd5'] },
    'men-nau': { m: ['#4a2c17', '#704626', '#9a6a3d', '#c49c70'], loang: 'rgba(238,220,192,.9)', su: ['#fffdf6', '#f6efe0', '#e0d2b8'] },
  };
  const VANG = '#c39a47';

  function net(g, x, y, goc, dai, rong, mau, a = .9) {
    const ex = x + Math.cos(goc) * dai, ey = y + Math.sin(goc) * dai, nx = -Math.sin(goc) * rong, ny = Math.cos(goc) * rong, mx = (x + ex) / 2, my = (y + ey) / 2;
    g.globalAlpha = a; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx + nx, my + ny, ex, ey); g.quadraticCurveTo(mx - nx * .55, my - ny * .55, x, y); g.fillStyle = mau; g.fill(); g.globalAlpha = 1;
  }
  function mauDon(g, p, x, y, r) {
    const k0 = r / 70;
    for (const [ti, so, mau, a] of [[1, 9, p.m[2], .55], [.74, 8, p.m[1], .66], [.5, 7, p.m[1], .78], [.3, 6, p.m[0], .88]]) {
      const lech = rnd(TAU);
      for (let k = 0; k < so; k++) {
        const goc = lech + k / so * TAU, R = r * ti;
        const d = (e, l) => [x + Math.cos(goc + e) * R * l, y + Math.sin(goc + e) * R * l];
        g.beginPath(); g.moveTo(x, y);
        g.bezierCurveTo(...d(-.62, .8), ...d(-.34, 1.18), ...d(-.08, .96)); g.quadraticCurveTo(...d(0, 1.1), ...d(.1, .95)); g.bezierCurveTo(...d(.36, 1.16), ...d(.6, .76), x, y);
        const gr = g.createRadialGradient(x, y, 0, x, y, R * 1.1); gr.addColorStop(0, p.m[0]); gr.addColorStop(.55, mau); gr.addColorStop(1, p.loang);
        g.globalAlpha = a; g.fillStyle = gr; g.fill(); g.globalAlpha = .9; g.strokeStyle = p.m[0]; g.lineWidth = Math.max(1, 1.7 * k0); g.stroke(); g.globalAlpha = 1;
        for (let s = -2; s <= 2; s++) net(g, ...d(s * .1, .25), goc + s * .13, R * rnd(.32, .56), 1.8 * k0, p.m[0], .6);
      }
    }
    for (let i = 0; i < 24; i++) { const a = rnd(TAU), d = rnd(r * .14); tron(g, x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(1.6, 3.4) * k0, i % 3 ? '#f3f1ea' : '#d2ab55'); }
  }
  function la(g, p, x, y, goc, dai) {
    net(g, x, y, goc, dai, dai * .46, p.m[2], .75); net(g, x, y, goc, dai * .96, dai * .12, p.m[0], .9);
    for (let t = .2; t < .8; t += .15) for (const s of [-1, 1]) net(g, x + Math.cos(goc) * dai * t, y + Math.sin(goc) * dai * t, goc + s * .75, dai * .22, dai * .035, p.m[0], .75);
  }
  // Dây leo theo đường duong(t), mọc lá và tay cuốn
  function day(g, p, duong, so, to = 1) {
    g.strokeStyle = p.m[1]; g.lineWidth = 3.4 * to; g.lineCap = 'round'; g.beginPath();
    for (let t = 0; t <= 1.001; t += .008) g.lineTo(...duong(t)); g.stroke();
    for (let i = 0; i < so; i++) {
      const t = (i + .5) / so, [x, y] = duong(t), [a, b] = duong(Math.min(1, t + .01)), [c, d] = duong(Math.max(0, t - .01));
      const huong = Math.atan2(b - d, a - c), s = i % 2 ? 1 : -1;
      la(g, p, x, y, huong + s * 1.15, rnd(36, 52) * to);
      g.strokeStyle = p.m[2]; g.lineWidth = 2.2 * to; g.beginPath(); let px = x, py = y, h = huong - s * 1.2;
      for (let k = 0; k < 26; k++) { g.lineTo(px, py); h -= s * (.09 + k * .012); px += Math.cos(h) * (5 - k * .13) * to; py += Math.sin(h) * (5 - k * .13) * to; } g.stroke();
    }
  }
  const vongDay = (cx, cy, R, tu, den, lac = 17) => t => { const a = tu + (den - tu) * t, r = R + Math.sin(a * 7) * lac; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const vienTron = (g, cx, cy, r, w, mau) => { g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); };
  function diemSen(g, p, cx, cy, R, so, to) {
    for (let i = 0; i < so; i++) { const a = i / so * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; for (let k = -2; k <= 2; k++) net(g, x - Math.cos(a) * 15 * to, y - Math.sin(a) * 15 * to, a + k * .36, (29 - Math.abs(k) * 6) * to, 9 * to, p.m[1], .82); tron(g, cx + Math.cos(a + TAU / so / 2) * R, cy + Math.sin(a + TAU / so / 2) * R, 3.6 * to, p.m[0]); }
  }
  function su(g, p, cx, cy, R) {
    g.save(); bong(g, 44, 24); tron(g, cx, cy, R, p.su[1]); g.restore();
    const s = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); s.addColorStop(0, p.su[0]); s.addColorStop(.7, p.su[1]); s.addColorStop(1, p.su[2]); tron(g, cx, cy, R, s);
  }
  function anhMen(g, cx, cy, R) {
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.arc(cx, cy, R * .72, 3.5, 4.35); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R * .72, 4.5, 4.68); g.stroke();
  }
  // Đĩa trơn có vành hoa sen (800×800, tâm 400)
  function dia(g, p) {
    su(g, p, 400, 400, 356);
    vienTron(g, 400, 400, 353, 6, VANG); vienTron(g, 400, 400, 340, 5, p.m[0]); vienTron(g, 400, 400, 292, 2, p.m[1]); vienTron(g, 400, 400, 283, 5, p.m[0]);
    diemSen(g, p, 400, 400, 316, 40, 1);
    vienTron(g, 400, 400, 268, 1.6, 'rgba(120,130,135,.28)');
    anhMen(g, 400, 400, 356);
  }
  // Hoa văn giữa đĩa: để riêng cho nét lam loang dần khi mở
  function hoavan(g, p) {
    day(g, p, vongDay(400, 400, 206, 0, TAU), 22, 1);
    mauDon(g, p, 384, 412, 146); mauDon(g, p, 560, 272, 74); mauDon(g, p, 232, 548, 64); mauDon(g, p, 262, 248, 38); mauDon(g, p, 556, 552, 42);
  }
  // Vành đĩa rỗng ruột để lồng ảnh (ruột bán kính 270)
  function vanh(g, p) {
    su(g, p, 400, 400, 356);
    vienTron(g, 400, 400, 353, 6, VANG); vienTron(g, 400, 400, 340, 5, p.m[0]); diemSen(g, p, 400, 400, 311, 36, .98); vienTron(g, 400, 400, 281, 5, p.m[0]); vienTron(g, 400, 400, 272, 4, VANG);
    anhMen(g, 400, 400, 420);
    g.save(); g.globalCompositeOperation = 'destination-out'; tron(g, 400, 400, 269, '#000'); g.restore();
  }
  function tem(g, p) {
    g.save(); bong(g, 14, 8); tron(g, 100, 100, 82, VANG); g.restore(); tron(g, 100, 100, 74, p.su[0]); vienTron(g, 100, 100, 66, 3, p.m[1]);
    g.fillStyle = p.m[0]; g.font = '700 92px "Microsoft YaHei","SimSun",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('囍', 100, 106);
  }
  function bongHoa(g, p) { for (let i = 0; i < 5; i++) la(g, p, 150, 150, i / 5 * TAU + .5, rnd(110, 136)); mauDon(g, p, 150, 150, 92); }
  // Góc dưới trái: bụi hoa vươn lên và sang phải
  function goc(g, p) {
    day(g, p, t => [40 + t * 90 + Math.sin(t * 6) * 22, 400 - t * 360], 9, .9);
    day(g, p, t => [40 + t * 360, 400 - t * 74 + Math.sin(t * 6) * 22], 9, .9);
    mauDon(g, p, 92, 348, 90); mauDon(g, p, 214, 384, 46); mauDon(g, p, 56, 224, 42);
  }
  function nhanh(g, p) {
    day(g, p, t => [450 - t * 400, 110 + Math.sin(t * 6.5) * 34], 10, .8);
    day(g, p, t => [450 + t * 400, 110 + Math.sin(t * 6.5) * 34], 10, .8);
    mauDon(g, p, 450, 110, 78); mauDon(g, p, 296, 128, 34); mauDon(g, p, 604, 128, 34);
  }
  // Diềm cánh sen lặp ngang (120×44)
  function diem(g, p) {
    g.fillStyle = p.su[0]; g.fillRect(0, 0, 120, 44);
    g.fillStyle = p.m[0]; g.fillRect(0, 2, 120, 3); g.fillRect(0, 39, 120, 3); g.fillStyle = VANG; g.fillRect(0, 7, 120, 1.5); g.fillRect(0, 35.5, 120, 1.5);
    for (const x of [30, 90]) for (let k = -2; k <= 2; k++) net(g, x, 33, -Math.PI / 2 + k * .42, 24 - Math.abs(k) * 4, 7, p.m[1], .86);
    for (const x of [0, 60, 120]) { tron(g, x, 22, 4, p.m[0]); tron(g, x, 12, 2, p.m[2]); }
  }
  // Góc gạch men (160×160): một phần tư bông hoa ở góc trên trái
  function gach(g, p) {
    for (let k = 0; k <= 4; k++) net(g, 6, 6, k * Math.PI / 8, 96 - (k % 2) * 30, 17, p.m[k % 2 ? 2 : 1], .85);
    for (const [r, w] of [[34, 4], [112, 2.4]]) { g.strokeStyle = p.m[0]; g.lineWidth = w; g.beginPath(); g.arc(6, 6, r, 0, Math.PI / 2); g.stroke(); }
    for (let k = 0; k < 7; k++) { const a = (k + .5) / 7 * Math.PI / 2; tron(g, 6 + Math.cos(a) * 126, 6 + Math.sin(a) * 126, 4, p.m[1]); }
    tron(g, 14, 14, 13, VANG);
  }
  function nen(g) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400);
    for (let i = 0; i < 3200; i++) { g.fillStyle = rnd() > .93 ? 'rgba(70,95,105,.24)' : rnd() > .5 ? 'rgba(110,135,140,.09)' : 'rgba(150,140,115,.07)'; g.beginPath(); g.arc(rnd(400), rnd(400), rnd(.4, 1.5), 0, TAU); g.fill(); }
  }

  const LOAI = { dia: [800, 800, dia], hoavan: [800, 800, hoavan], vanh: [800, 800, vanh], tem: [200, 200, tem], bong: [300, 300, bongHoa], goc: [440, 440, goc], nhanh: [900, 220, nhanh], diem: [120, 44, diem], gach: [160, 160, gach] };
  window.danhSach = ['nen', ...Object.keys(MEN).flatMap(c => Object.keys(LOAI).map(l => `${l}-${c}`))];
  window.ve = ten => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    if (ten === 'nen') { c.width = c.height = 400; seed = 11; nen(g); return c.toDataURL('image/webp', .82); }
    const loai = ten.split('-')[0], men = ten.slice(loai.length + 1), [w, h, ve] = LOAI[loai];
    c.width = w; c.height = h; seed = 101 + loai.length * 977 + loai.charCodeAt(0); ve(g, MEN[men]);
    return c.toDataURL('image/webp', .84);
  };
}

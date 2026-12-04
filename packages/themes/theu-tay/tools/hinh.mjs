// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): mỗi mũi chỉ là một nét có bóng và ánh.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const tron = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };

  // Ba bảng chỉ, trùng tên ba chủ đề trong theme.js
  const CHI = {
    'lua-nga': { hoa: [['#8f2f35', '#e5968c'], ['#d9a99a', '#fdf3e6'], ['#c8685c', '#f6cdbd']], la: ['#4d6b46', '#6d8a5c', '#aabf8c'], canh: '#6b5a36', nut: ['#c98a2b', '#f2cd6a'], hat: '#d9a441', hy: ['#8f2a2e', '#c4524a'] },
    'lua-dao': { hoa: [['#a2395a', '#ef9fae'], ['#e9b3a6', '#fff7f2'], ['#d9776a', '#fbd7c6']], la: ['#55724f', '#7b9a6a', '#bccfa4'], canh: '#76613f', nut: ['#c5902f', '#f6d87c'], hat: '#e0a94c', hy: ['#a2395a', '#d9708a'] },
    'lua-xanh': { hoa: [['#274a70', '#8fb0cc'], ['#b7cad6', '#fdfcf6'], ['#5f86a8', '#cfe0e8']], la: ['#3f6354', '#648a74', '#a9c6ae'], canh: '#5c5a40', nut: ['#bd8c2e', '#f0d072'], hat: '#cf9f45', hy: ['#274a70', '#5b84ab'] },
  };

  function mui(g, x1, y1, x2, y2, mau, day = 3.4) {
    g.lineCap = 'round'; g.lineWidth = day;
    g.strokeStyle = 'rgba(70,40,20,.22)'; g.beginPath(); g.moveTo(x1 + 1.5, y1 + 2.1); g.lineTo(x2 + 1.5, y2 + 2.1); g.stroke();
    g.strokeStyle = mau; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = day * .3; g.beginPath(); g.moveTo(x1 + (x2 - x1) * .25, y1 + (y2 - y1) * .25 - .6); g.lineTo(x1 + (x2 - x1) * .75, y1 + (y2 - y1) * .75 - .6); g.stroke();
  }
  // Cánh thêu đắp hai tầng: mũi chỉ chạy dọc từ gốc ra mép, gốc đậm
  function canh(g, x, y, goc, dai, rong, trong, ngoai) {
    const dx = Math.cos(goc), dy = Math.sin(goc), n = Math.max(8, Math.round(rong / 1.9));
    for (let tang = 0; tang < 2; tang++) for (let i = 0; i <= n; i++) {
      const u = i / n * 2 - 1, mep = Math.sqrt(Math.max(0, 1 - u * u * .85));
      const t0 = tang ? .05 : .42, t1 = tang ? .62 + rnd(-.08, .08) : mep + rnd(-.03, .03);
      const diem = t => { const w = u * rong / 2 * Math.sin(Math.min(1, t * .85 + .12) * Math.PI * .72) * 1.15; return [x + dx * dai * t - dy * w, y + dy * dai * t + dx * w]; };
      const [a, b] = diem(t0), [c, d] = diem(Math.max(t0 + .05, t1));
      mui(g, a, b, c, d, mix(trong, ngoai, tang ? rnd(0, .35) : rnd(.6, 1)), 3.5);
    }
  }
  function hoa(g, p, x, y, r, loai = 0) {
    const [trong, ngoai] = p.hoa[loai], so = [6, 5, 7][loai], lech = rnd(TAU);
    for (let k = 0; k < so; k++) canh(g, x, y, lech + k / so * TAU, r, r * [.92, 1, .76][loai], trong, ngoai);
    for (let i = 0; i < r * .55; i++) { const a = rnd(TAU), d = Math.sqrt(rnd()) * r * .26, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; tron(g, px + 1, py + 2, 4, 'rgba(70,40,20,.3)'); tron(g, px, py, 4, mix(p.nut[0], p.nut[1], rnd())); tron(g, px - 1.1, py - 1.3, 1.3, '#fff4d0'); }
  }
  function la(g, p, x, y, goc, dai, rong) {
    const dx = Math.cos(goc), dy = Math.sin(goc);
    for (let t = .04; t < .98; t += .05) for (const s of [-1, 1]) {
      const w = Math.sin(t * Math.PI) * rong / 2, ax = x + dx * dai * t, ay = y + dy * dai * t, e = Math.min(1, t + .17);
      mui(g, ax, ay, x + dx * dai * e - dy * w * s, y + dy * dai * e + dx * w * s, mix(s > 0 ? p.la[0] : p.la[1], p.la[2], rnd(0, .6)), 3.3);
    }
  }
  function cang(g, p, diem, day = 4.2) { for (let i = 0; i < diem.length - 1; i++) mui(g, ...diem[i], ...diem[i + 1], mix(p.canh, '#9a8a58', rnd()), day); }
  const nu = (g, p, x, y, r) => { tron(g, x + 1.2, y + 2, r, 'rgba(70,40,20,.25)'); tron(g, x, y, r, rnd() > .5 ? '#fffaf0' : p.hat); tron(g, x - r * .3, y - r * .35, r * .32, 'rgba(255,255,255,.8)'); };
  // Chùm hoa lá dọc một đường: diem(t) với t từ 0 đến 1
  function chum(g, p, diem, { soHoa = 6, soLa = 16, to = 1, giua = true } = {}) {
    const duong = Array.from({ length: 41 }, (_, i) => diem(i / 40));
    cang(g, p, duong);
    for (let i = 0; i < soLa; i++) {
      const t = (i + .5) / soLa, [x, y] = diem(t), [a, b] = diem(Math.min(1, t + .02)), [c, d] = diem(Math.max(0, t - .02));
      la(g, p, x, y, Math.atan2(b - d, a - c) + (i % 2 ? 1 : -1) * rnd(.7, 1.25), rnd(40, 62) * to, 27 * to);
    }
    for (let i = 0; i < soHoa; i++) {
      const t = soHoa === 1 ? .5 : i / (soHoa - 1), [x, y] = diem(t), px = x + rnd(-12, 12), py = y + rnd(-12, 12);
      const phinh = giua ? .62 + .38 * Math.sin(t * Math.PI) : 1;
      const loai = i % 3;
      hoa(g, p, px, py, [54, 37, 43][loai] * to * phinh, loai);
      for (let k = 0; k < 6; k++) nu(g, p, px + rnd(-66, 66) * to, py + rnd(-66, 66) * to, 4.6 * to);
    }
  }

  function bong(g, blur, y, mau = 'rgba(70,45,20,.3)') { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; }
  // Khung thêu: tâm (400, 480), vải bán kính 330, vành gỗ ngoài 364
  function khung(g) {
    const cx = 400, cy = 480, R = 330;
    g.save(); bong(g, 36, 18); tron(g, cx, cy, R + 34, '#b98a55'); g.restore();
    for (let i = 0; i < 800; i++) { const r = R + rnd(2, 32), a = rnd(TAU); g.strokeStyle = rnd() > .5 ? 'rgba(90,55,25,.32)' : 'rgba(255,225,180,.32)'; g.lineWidth = rnd(1, 3); g.beginPath(); g.arc(cx, cy, r, a, a + rnd(.08, .6)); g.stroke(); }
    g.lineWidth = 3; g.strokeStyle = 'rgba(70,40,15,.55)'; for (const r of [R + 34, R + 17, R]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.fillStyle = '#fbf5e9'; g.fillRect(0, 0, 800, 900);
    for (let y = cy - R; y < cy + R; y += 5) { g.fillStyle = `rgba(160,135,100,${rnd(.03, .09)})`; g.fillRect(cx - R, y, R * 2, 2); }
    for (let x = cx - R; x < cx + R; x += 5) { g.fillStyle = `rgba(255,255,255,${rnd(.15, .4)})`; g.fillRect(x, cy - R, 2, R * 2); }
    const v = g.createRadialGradient(cx, cy, R * .72, cx, cy, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(110,75,40,.2)'); g.fillStyle = v; g.fillRect(0, 0, 800, 900); g.restore();
    g.save(); bong(g, 10, 5); const kim = g.createLinearGradient(cx - 40, 0, cx + 40, 0); kim.addColorStop(0, '#8d6a28'); kim.addColorStop(.45, '#f3dc9a'); kim.addColorStop(1, '#9a742e'); g.fillStyle = kim;
    g.beginPath(); g.roundRect(cx - 38, cy - R - 64, 76, 34, 8); g.fill(); g.fillRect(cx - 8, cy - R - 82, 16, 22); g.beginPath(); g.roundRect(cx - 26, cy - R - 94, 52, 16, 6); g.fill(); g.restore();
  }
  const cung = (cx, cy, R, tu, den) => t => { const a = tu + (den - tu) * t, r = R + Math.sin(a * 5) * 7; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  function vong(g, p) {
    chum(g, p, cung(400, 480, 322, .15, 2.75), { soHoa: 8, soLa: 22, to: 1.2 });
    chum(g, p, cung(400, 480, 326, 3.05, 4.15), { soHoa: 4, soLa: 11, to: .88 });
    chum(g, p, cung(400, 480, 328, 5.35, 6.2), { soHoa: 3, soLa: 8, to: .82 });
  }
  // Góc: chùm hoa toả từ góc trên trái
  function goc(g, p) {
    chum(g, p, t => [40 + t * 330 + Math.sin(t * 3) * 20, 70 - t * 22 + Math.sin(t * 5) * 14], { soHoa: 4, soLa: 11, to: .78, giua: false });
    chum(g, p, t => [66 - t * 16 + Math.sin(t * 4) * 12, 60 + t * 320], { soHoa: 4, soLa: 11, to: .72, giua: false });
    hoa(g, p, 82, 82, 66, 0);
  }
  function nhanh(g, p) {
    chum(g, p, t => [450 - t * 380, 110 + Math.sin(t * 3.4) * 30], { soHoa: 4, soLa: 12, to: .66, giua: false });
    chum(g, p, t => [450 + t * 380, 110 + Math.sin(t * 3.4) * 30], { soHoa: 4, soLa: 12, to: .66, giua: false });
    hoa(g, p, 450, 108, 66, 0);
  }
  function bong1(g, p) { for (let i = 0; i < 6; i++) la(g, p, 150, 150, i / 6 * TAU + .3, rnd(100, 128), 56); hoa(g, p, 150, 150, 92, 0); }
  // Chữ song hỷ thêu đắp chéo, viền chỉ vàng
  function hy(g, p) {
    const n = document.createElement('canvas'); n.width = n.height = 600; const q = n.getContext('2d');
    q.font = '700 520px "Microsoft YaHei","SimSun",serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('囍', 300, 322);
    const diem = q.getImageData(0, 0, 600, 600).data, trong = (x, y) => diem[((y | 0) * 600 + (x | 0)) * 4 + 3] > 128;
    for (let s = -600; s < 600; s += 3.6) {
      let bat = null;
      for (let t = 0; t <= 600; t += 1) {
        const x = t, y = t + s, co = y >= 0 && y < 600 && trong(x, y);
        if (co && !bat) bat = [x, y];
        if (bat && (!co || t - bat[0] > rnd(24, 40))) { mui(g, bat[0], bat[1], x, y, mix(p.hy[0], p.hy[1], rnd()), 4); bat = null; }
      }
    }
    for (let y = 2; y < 598; y += 5) for (let x = 2; x < 598; x += 5) if (trong(x, y) && (!trong(x - 4, y) || !trong(x + 4, y) || !trong(x, y - 4) || !trong(x, y + 4))) tron(g, x, y, 2.3, mix(p.nut[0], p.nut[1], rnd()));
  }
  function vai(g) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400);
    for (let y = 0; y < 400; y += 5) { g.fillStyle = `rgba(150,125,90,${rnd(.04, .12)})`; g.fillRect(0, y, 400, 2); }
    for (let x = 0; x < 400; x += 5) { g.fillStyle = `rgba(150,125,90,${rnd(.02, .09)})`; g.fillRect(x, 0, 2, 400); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > .5 ? 'rgba(130,105,70,.14)' : 'rgba(255,255,255,.7)'; g.fillRect(rnd(400), rnd(400), rnd(1, 5), rnd(1, 2)); }
  }
  // Kim và đoạn chỉ treo dưới khung, cầm kim kéo xuống để mở
  function kim(g, p) {
    g.lineCap = 'round';
    const chi = new Path2D('M60 0 C20 90 108 150 74 230 S 38 300 62 352');
    g.strokeStyle = 'rgba(70,40,20,.2)'; g.lineWidth = 6; g.save(); g.translate(3, 4); g.stroke(chi); g.restore(); g.strokeStyle = p.hy[0]; g.lineWidth = 5; g.stroke(chi);
    g.save(); g.translate(62, 352); g.rotate(.06); bong(g, 8, 5);
    const s = g.createLinearGradient(-8, 0, 8, 0); s.addColorStop(0, '#8b8f96'); s.addColorStop(.45, '#f4f6f8'); s.addColorStop(1, '#7c8088'); g.fillStyle = s;
    g.beginPath(); g.moveTo(-7, -14); g.quadraticCurveTo(0, -30, 7, -14); g.lineTo(5, 120); g.lineTo(0, 168); g.lineTo(-5, 120); g.closePath(); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(60,40,25,.65)'; g.beginPath(); g.ellipse(0, 2, 2.6, 13, 0, 0, TAU); g.fill(); g.strokeStyle = p.hy[0]; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, 12); g.stroke(); g.restore();
  }

  const LOAI = { vong: [800, 900, vong], goc: [440, 440, goc], nhanh: [900, 220, nhanh], bong: [300, 300, bong1], hy: [600, 600, hy], kim: [130, 540, kim] };
  window.danhSach = ['vai', 'khung', ...Object.keys(CHI).flatMap(c => Object.keys(LOAI).map(l => `${l}-${c}`))];
  window.ve = ten => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    if (ten === 'vai') { c.width = c.height = 400; seed = 11; vai(g); return c.toDataURL('image/webp', .82); }
    if (ten === 'khung') { c.width = 800; c.height = 900; seed = 23; khung(g); return c.toDataURL('image/webp', .84); }
    const loai = ten.split('-')[0], chu = ten.slice(loai.length + 1), [w, h, ve] = LOAI[loai];
    c.width = w; c.height = h; seed = 101 + loai.length * 977; ve(g, CHI[chu]);
    return c.toDataURL('image/webp', .84);
  };
}

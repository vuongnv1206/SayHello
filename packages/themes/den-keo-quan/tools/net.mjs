// Toàn bộ nét vẽ. Hàm này chạy trong trang trình duyệt nên tự chứa mọi thứ.
export function veTrongTrang() {
  const out = {};
  let hat = 7;
  const rd = (a = 1, b = 0) => { hat = (hat * 16807) % 2147483647; return b + (hat / 2147483647) * (a - b); };
  const tam = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const luu = (ten, c, q = .86) => { out[ten] = c.toDataURL('image/webp', q); };
  const TAU = Math.PI * 2;
  const P = d => new Path2D(d);
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (mau) g.fillStyle = mau; g.fill(); };
  const net = (g, d, w, mau) => { g.lineWidth = w; if (mau) g.strokeStyle = mau; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? P(d) : d); };
  const grad = (g, x0, y0, x1, y1, ds) => { const l = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
  const toa = (g, x, y, r0, r1, ds) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([o, c]) => l.addColorStop(o, c)); return l; };

  /* ================= Đoàn rước dâu (bóng cắt giấy, mặt hướng sang phải) ================= */
  const MUC = '#2b1004';
  const khoet = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = '#000'; fn(); g.restore(); };

  // đầu nghiêng: trán, mũi, môi, cằm
  const dau = (g, x, y) => {
    g.fillStyle = MUC;
    g.fill(P(`M${x - 14} ${y - 4}C${x - 14} ${y - 18} ${x + 9} ${y - 20} ${x + 12} ${y - 7}L${x + 12.5} ${y - 2}L${x + 17} ${y + 4}L${x + 12.5} ${y + 6}C${x + 14} ${y + 9} ${x + 12} ${y + 10} ${x + 11} ${y + 10.5}C${x + 12} ${y + 15} ${x + 8} ${y + 17} ${x + 4} ${y + 15.5}L${x + 4} ${y + 25}L${x - 8} ${y + 25}L${x - 8} ${y + 13}C${x - 13} ${y + 9} ${x - 14} ${y + 3} ${x - 14} ${y - 4}Z`));
  };
  const khanDong = (g, x, y) => {
    g.fillStyle = MUC;
    g.fill(P(`M${x - 17} ${y - 7}C${x - 19} ${y - 24} ${x + 14} ${y - 29} ${x + 17} ${y - 12}C${x + 8} ${y - 16} ${x - 6} ${y - 13} ${x - 17} ${y - 7}Z`));
    khoet(g, () => { net(g, `M${x - 15} ${y - 13}C${x - 5} ${y - 21} ${x + 6} ${y - 22} ${x + 14} ${y - 17}`, 1.6); });
  };
  const man = (g, x, y) => { // mấn cô dâu
    g.save(); g.translate(x - 1, y - 10); g.rotate(-.34);
    g.strokeStyle = MUC; g.lineWidth = 11; g.beginPath(); g.ellipse(0, 0, 21, 16, 0, Math.PI * .86, Math.PI * 2.14); g.stroke();
    khoet(g, () => { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + i * .16); tron(g, Math.cos(a) * 21, Math.sin(a) * 16, 1.9); } });
    g.restore();
    tron(g, x - 14, y + 7, 8.5, MUC); // búi tóc
  };
  const vanToc = (g, x, y) => { // khăn vấn của cô bưng quả
    g.save(); g.translate(x - 1, y - 11); g.rotate(-.25);
    g.strokeStyle = MUC; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 1, 14.5, 7.5, 0, 0, TAU); g.stroke(); g.restore();
    tron(g, x - 14, y + 8, 9, MUC);
  };
  const chan = (g, x, y0, buoc, rong) => { // hai ống quần và giày, gót đặt ở y = 288
    g.fillStyle = MUC;
    for (const [s, k] of [[1, .9], [-1, 1]]) {
      const fx = x + s * buoc, nang = s < 0 ? 3 : 0;
      g.fill(P(`M${x - 11} ${y0}L${x + 11} ${y0}L${fx + rong * k} ${282 - nang}L${fx - rong * k * .8} ${282 - nang}Z`));
      g.fill(P(`M${fx - 6} ${279 - nang}L${fx + 7} ${279 - nang}C${fx + 18} ${280 - nang} ${fx + 21} ${284 - nang} ${fx + 20} ${288 - nang}L${fx - 7} ${288 - nang}Z`));
    }
  };
  const aoDaiNu = (g, x) => {
    g.fillStyle = MUC;
    g.fill(P(`M${x - 8} 106C${x - 19} 110 ${x - 19} 122 ${x - 15} 136C${x - 12} 146 ${x - 9} 152 ${x - 10} 160C${x - 20} 190 ${x - 27} 224 ${x - 54} 252C${x - 38} 258 ${x - 22} 252 ${x - 8} 238L${x - 4} 192L${x + 5} 192C${x + 8} 222 ${x + 14} 248 ${x + 30} 263C${x + 19} 270 ${x + 9} 266 ${x + 5} 262C${x + 16} 232 ${x + 13} 190 ${x + 9} 160C${x + 8} 150 ${x + 18} 141 ${x + 16} 131C${x + 14} 118 ${x + 10} 108 ${x + 5} 106Z`));
    chan(g, x - 1, 178, 17, 11);
    khoet(g, () => {
      net(g, `M${x - 9} 164C${x - 1} 168 ${x + 4} 167 ${x + 9} 163`, 1.7);
      net(g, `M${x - 12} 184C${x - 19} 212 ${x - 28} 232 ${x - 42} 247`, 1.5);
      net(g, `M${x + 6} 180C${x + 8} 214 ${x + 13} 240 ${x + 22} 257`, 1.4);
      net(g, `M${x - 7} 112Q${x} 117 ${x + 7} 111`, 1.4);
    });
  };
  const aoDaiNam = (g, x) => {
    g.fillStyle = MUC;
    g.fill(P(`M${x - 8} 106C${x - 22} 109 ${x - 23} 120 ${x - 20} 140L${x - 17} 166C${x - 23} 190 ${x - 28} 210 ${x - 34} 232C${x - 18} 239 ${x - 4} 238 ${x} 232L${x + 2} 205L${x + 6} 232C${x + 13} 237 ${x + 22} 236 ${x + 28} 231C${x + 21} 208 ${x + 17} 186 ${x + 15} 164C${x + 20} 142 ${x + 22} 116 ${x + 6} 106Z`));
    chan(g, x - 2, 200, 21, 9.5);
    khoet(g, () => {
      net(g, `M${x - 8} 111Q${x} 117 ${x + 7} 111`, 1.5);
      net(g, `M${x + 6} 117L${x + 16} 134L${x + 14} 162`, 1.5);
      for (let i = 0; i < 4; i++) tron(g, x + 10 + i * 2.1, 124 + i * 9, 1.7);
      net(g, `M${x - 18} 190C${x - 21} 206 ${x - 25} 218 ${x - 28} 228`, 1.3);
    });
  };
  const tay = (g, d, w = 11) => { g.strokeStyle = MUC; net(g, d, w); };
  const vienCat = (g, d) => khoet(g, () => net(g, d, 1.6));
  const qua = (g, x, y) => { // mâm quả sơn son, nắp vòm, khăn phủ rủ tua
    g.fillStyle = MUC;
    g.fill(P(`M${x - 25} ${y}C${x - 25} ${y - 22} ${x - 12} ${y - 31} ${x} ${y - 31}C${x + 12} ${y - 31} ${x + 25} ${y - 22} ${x + 25} ${y}Z`));
    g.fill(P(`M${x - 3} ${y - 31}L${x - 5} ${y - 36}C${x - 9} ${y - 44} ${x} ${y - 47} ${x} ${y - 47}C${x} ${y - 47} ${x + 9} ${y - 44} ${x + 5} ${y - 36}L${x + 3} ${y - 31}Z`));
    g.fill(P(`M${x - 27} ${y + 2}L${x + 27} ${y + 2}L${x + 23} ${y + 15}L${x - 23} ${y + 15}Z`));
    g.fill(P(`M${x - 29} ${y + 15}L${x + 29} ${y + 15}L${x + 32} ${y + 29}${Array.from({ length: 8 }, (_, i) => `L${x + 32 - (i + .5) * 8} ${y + 21}L${x + 32 - (i + 1) * 8} ${y + 29}`).join('')}Z`));
    khoet(g, () => {
      net(g, `M${x - 22} ${y - 8}Q${x} ${y - 14} ${x + 22} ${y - 8}`, 1.6);
      for (let i = -2; i <= 2; i++) tron(g, x + i * 8.5, y - 17 + Math.abs(i) * 1.8, 2);
      net(g, `M${x - 22} ${y + 8}L${x + 22} ${y + 8}`, 1.6);
      for (let i = -3; i <= 3; i++) tron(g, x + i * 6.4, y + 17.5, 1.3);
    });
  };
  const coBungQua = x => g => {
    aoDaiNu(g, x); dau(g, x, 84); vanToc(g, x, 84);
    tay(g, `M${x - 6} 118Q${x - 5} 143 ${x + 4} 150L${x + 30} 152`, 10);
    vienCat(g, `M${x - 1} 124Q${x + 1} 140 ${x + 9} 145L${x + 24} 146.5`);
    qua(g, x + 38, 138);
  };
  const chuBungQua = x => g => {
    aoDaiNam(g, x); dau(g, x, 82); khanDong(g, x, 82);
    tay(g, `M${x - 6} 120Q${x - 8} 146 ${x + 4} 152L${x + 32} 153`, 12);
    vienCat(g, `M${x - 1} 126Q${x - 1} 142 ${x + 9} 146L${x + 26} 147`);
    qua(g, x + 40, 139);
  };
  const boHoa = (g, x, y) => {
    g.fillStyle = MUC;
    for (const [dx, dy, r] of [[0, -12, 9], [-10, -5, 8], [10, -6, 8.5], [-4, -22, 7], [9, -19, 7], [0, -2, 8]]) {
      for (let i = 0; i < 6; i++) tron(g, x + dx + Math.cos(i * TAU / 6) * r * .62, y + dy + Math.sin(i * TAU / 6) * r * .62, r * .5);
      khoet(g, () => tron(g, x + dx, y + dy, 1.8));
    }
    g.fillStyle = MUC;
    g.fill(P(`M${x - 6} ${y + 3}L${x + 6} ${y + 3}L${x + 2} ${y + 22}L${x - 2} ${y + 22}Z`));
    g.strokeStyle = MUC; net(g, `M${x} ${y + 7}q-11 9 -8 24M${x + 1} ${y + 7}q9 11 4 27`, 2.4);
    net(g, `M${x - 12} ${y - 14}q-10 -7 -10 -18M${x + 14} ${y - 14}q10 -5 12 -17`, 2);
  };
  const chuRe = x => g => {
    aoDaiNam(g, x); dau(g, x, 82); khanDong(g, x, 82);
    tay(g, `M${x - 4} 120Q${x - 4} 148 ${x + 10} 151L${x + 27} 142`, 12);
    vienCat(g, `M${x + 1} 126Q${x + 3} 142 ${x + 13} 144.5L${x + 24} 138`);
    boHoa(g, x + 31, 132);
  };
  const coDau = x => g => {
    // tà sau dài quét đất của áo cưới
    g.fillStyle = MUC;
    g.fill(P(`M${x - 8} 158C${x - 24} 196 ${x - 34} 240 ${x - 76} 276C${x - 56} 286 ${x - 32} 280 ${x - 14} 266L${x - 2} 190Z`));
    khoet(g, () => { for (let i = 0; i < 9; i++) tron(g, x - 66 + i * 6.4, 274 - Math.sin(i / 8 * 2.4) * 7 - i * 1.1, 1.8); net(g, `M${x - 17} 196C${x - 30} 232 ${x - 44} 252 ${x - 62} 270`, 1.4); });
    aoDaiNu(g, x); dau(g, x, 84); man(g, x, 84);
    tay(g, `M${x - 5} 119Q${x - 4} 144 ${x + 7} 149L${x + 23} 140`, 9.5);
    vienCat(g, `M${x} 124Q${x + 2} 138 ${x + 10} 142L${x + 20} 136`);
    boHoa(g, x + 27, 130);
  };
  const longChe = (g, x, y) => { // lọng có diềm và tua
    g.fillStyle = MUC;
    g.fill(P(`M${x - 58} ${y + 24}C${x - 46} ${y - 2} ${x - 20} ${y - 11} ${x} ${y - 12}C${x + 20} ${y - 11} ${x + 46} ${y - 2} ${x + 58} ${y + 24}Z`));
    g.fill(P(`M${x - 3} ${y - 11}L${x - 6} ${y - 18}L${x} ${y - 30}L${x + 6} ${y - 18}L${x + 3} ${y - 11}Z`));
    g.fill(P(`M${x - 58} ${y + 27}L${x + 58} ${y + 27}L${x + 58} ${y + 37}${Array.from({ length: 9 }, (_, i) => `Q${x + 58 - (i + .5) * 12.9} ${y + 49} ${x + 58 - (i + 1) * 12.9} ${y + 37}`).join('')}Z`));
    g.strokeStyle = MUC;
    for (const s of [-58, 58]) { net(g, `M${x + s} ${y + 27}v26`, 2); g.fill(P(`M${x + s - 3} ${y + 50}h6l3 17h-12Z`)); }
    khoet(g, () => {
      for (const k of [-38, -19, 0, 19, 38]) net(g, `M${x + k * .16} ${y - 8}Q${x + k * .7} ${y + 2} ${x + k * 1.16} ${y + 22}`, 1.5);
      for (let i = 0; i < 9; i++) tron(g, x - 51.5 + i * 12.9, y + 35, 2.5);
    });
  };
  const camLong = x => g => {
    aoDaiNam(g, x); dau(g, x, 82); khanDong(g, x, 82);
    g.strokeStyle = MUC; net(g, `M${x + 22} 208L${x + 40} 40`, 5);
    tay(g, `M${x - 3} 120Q${x - 2} 150 ${x + 30} 140`, 11.5);
    tay(g, `M${x + 2} 118Q${x + 14} 124 ${x + 33} 108`, 10);
    longChe(g, x + 42, 34);
  };
  const HY = 'M2 9H38M20 2V18M8 18H32M10 24H30V32H10ZM12 36l3 5M28 36l-3 5M2 44.5H38M9 50H31V60H9Z';
  const camCo = x => g => {
    aoDaiNam(g, x); dau(g, x, 82); khanDong(g, x, 82);
    g.strokeStyle = MUC; net(g, `M${x + 24} 222L${x + 32} 28`, 4.5);
    tay(g, `M${x - 3} 120Q${x + 2} 148 ${x + 27} 142`, 11);
    tron(g, x + 32.4, 23, 6, MUC);
    g.fill(P(`M${x + 32} 34C${x + 52} 28 ${x + 70} 42 ${x + 92} 34L${x + 88} 96C${x + 68} 104 ${x + 50} 90 ${x + 30} 98Z`));
    g.fill(P(`M${x + 30} 99l8 -2l-3 17l8 -17l9 1l-3 18l9 -16l9 0l-2 17l9 -18l9 -2l-1 17l7 -21Z`));
    khoet(g, () => { g.save(); g.translate(x + 41, 46); g.rotate(.03); g.scale(.46, .72); for (const dx of [0, 44]) { g.save(); g.translate(dx, 0); net(g, HY, 6.4); g.restore(); } g.restore(); });
  };
  const emBe = (x, kieu) => g => { // em nhỏ rước đèn ông sao hoặc đèn cá chép
    g.save(); g.translate(x, 288); g.scale(.7, .7); g.translate(-x, -288);
    aoDaiNam(g, x); dau(g, x, 80);
    g.fillStyle = MUC; tron(g, x - 6, 62, 8); tron(g, x + 8, 67, 4);
    tay(g, `M${x - 3} 120Q${x + 4} 144 ${x + 34} 126`, 12);
    g.restore();
    const tx = x + 23, ty = 175;
    g.strokeStyle = MUC;
    if (kieu === 'sao') {
      net(g, `M${tx - 4} ${ty + 22}L${tx + 22} ${ty - 66}`, 3.2);
      const cx = tx + 25, cy = ty - 92, sao = P(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 12.5 : 31, a = -Math.PI / 2 + i * Math.PI / 5; return `${i ? 'L' : 'M'}${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`; }).join('') + 'Z');
      g.fillStyle = MUC; g.fill(sao);
      khoet(g, () => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.ellipse(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 7.5, 2.6, a, 0, TAU); g.fill(); } tron(g, cx, cy, 4.6); });
      g.strokeStyle = MUC; net(g, `M${cx} ${cy}m-37 0a37 37 0 1 0 74 0a37 37 0 1 0 -74 0`, 2.2);
    } else {
      net(g, `M${tx - 4} ${ty + 22}Q${tx + 14} ${ty - 48} ${tx + 50} ${ty - 56}M${tx + 50} ${ty - 56}v15`, 2.8);
      const cx = tx + 48, cy = ty - 25;
      g.fillStyle = MUC;
      g.fill(P(`M${cx + 30} ${cy}C${cx + 20} ${cy - 20} ${cx - 8} ${cy - 19} ${cx - 22} ${cy - 4}L${cx - 40} ${cy - 19}C${cx - 36} ${cy - 6} ${cx - 36} ${cy + 7} ${cx - 41} ${cy + 20}L${cx - 22} ${cy + 5}C${cx - 8} ${cy + 18} ${cx + 20} ${cy + 18} ${cx + 30} ${cy}Z`));
      g.fill(P(`M${cx - 6} ${cy - 15}Q${cx + 4} ${cy - 30} ${cx + 15} ${cy - 13}ZM${cx - 2} ${cy + 12}Q${cx + 2} ${cy + 27} ${cx + 14} ${cy + 12}Z`));
      khoet(g, () => { tron(g, cx + 19, cy - 3, 3.4); net(g, `M${cx + 9} ${cy - 11}Q${cx + 3} ${cy} ${cx + 9} ${cy + 10}`, 1.8); for (const [a, b] of [[-3, -5], [-3, 6], [-12, 0]]) net(g, `M${cx + a} ${cy + b - 5}q-6 5 0 10`, 1.6); });
    }
  };
  const trong = x => g => { // người đánh trống
    aoDaiNam(g, x); dau(g, x, 82); khanDong(g, x, 82);
    g.save(); g.translate(x + 38, 160); g.rotate(-.12);
    g.fillStyle = MUC; g.beginPath(); g.ellipse(0, 0, 25, 29, 0, 0, TAU); g.fill();
    khoet(g, () => { g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 17, 21, 0, 0, TAU); g.stroke(); for (let i = 0; i < 12; i++) tron(g, Math.cos(i * TAU / 12) * 21.2, Math.sin(i * TAU / 12) * 25.2, 1.5); tron(g, 0, 0, 4); });
    g.restore();
    tay(g, `M${x - 3} 119Q${x - 8} 140 ${x + 16} 140`, 11);
    tay(g, `M${x + 3} 118Q${x + 28} 120 ${x + 40} 100`, 9.5);
    net(g, `M${x + 38} 102L${x + 54} 124`, 4); tron(g, x + 55, 126, 5, MUC);
    net(g, `M${x - 6} 110L${x + 26} 138`, 2.5);
  };

  const doan = [emBe(62, 'ca'), chuBungQua(190), trong(310), coBungQua(440), coBungQua(554), camLong(668), coDau(808), chuRe(928), camCo(1034), coBungQua(1186), coBungQua(1298), chuBungQua(1410), chuBungQua(1524), emBe(1636, 'sao'), emBe(1730, 'ca')];
  const dat = g => {
    g.fillStyle = g.strokeStyle = MUC;
    g.fillRect(0, 289, 1800, 3.4);
    for (let x = 14; x < 1790; x += 31 + rd(18)) { const h = rd(13, 5); net(g, `M${x} 290q-1 ${-h * .6} -6 ${-h}M${x} 290q1 ${-h * .8} 1 ${-h - 3}M${x} 290q2 ${-h * .5} 8 ${-h * .8}`, 1.5); }
    for (let x = 22; x < 1780; x += 12) tron(g, x, 297, 1.5);
  };
  const [dc, dg] = tam(1800, 300);
  // mỗi người vẽ trên tấm riêng để nét khoét của người sau không cắt người trước
  for (const ve of doan) { const [c, g] = tam(1800, 300); ve(g); dg.drawImage(c, 0, 0); }
  dat(dg);
  luu('quan', dc, .9);
  {
    const [c, g] = tam(900, 150);
    g.filter = 'blur(2.4px)'; for (const x of [-900, 0, 900]) g.drawImage(dc, x, 0, 900, 150);
    luu('quan-mo', c, .8);
  }
  { // vệt sáng hắt qua các mặt giấy, bóng đoàn rước cắt vào trong
    const W = 1500, H = 380, [c, g] = tam(W, H);
    for (let i = -1; i < 5; i++) {
      const x = i * 300 + 20;
      g.save(); g.filter = 'blur(18px)';
      g.fillStyle = grad(g, 0, 0, 0, H, [[0, 'rgba(255,190,90,0)'], [.45, 'rgba(255,184,82,.62)'], [.86, 'rgba(255,164,60,.82)'], [1, 'rgba(255,150,50,0)']]);
      g.fill(P(`M${x + 52} 20L${x + 218} 20L${x + 264} 366L${x + 6} 366Z`)); g.restore();
    }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(3.5px)';
    for (const x of [-W, 0, W]) { g.drawImage(dc, x, 92, W, 250); g.drawImage(dc, x + 2, 92, W, 250); }
    g.restore();
    luu('vet', c, .74);
    // bản ban ngà: chỉ còn bóng người màu mực chàm trên nền giấy
    const [n, q] = tam(W, H);
    q.filter = 'blur(3px)';
    for (const x of [-W, 0, W]) q.drawImage(dc, x, 92, W, 250);
    q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#332a5e'; q.fillRect(0, 0, W, H);
    luu('vet-tre', n, .7);
  }

  /* ================= Gỗ, khung mặt đèn, khung 9 mảnh ================= */
  const BO = {
    go: { nen: ['#7a4620', '#4a260f', '#2a1307'], van: '255,196,128', toi: '20,7,0', chi: ['#fff0c0', '#e3ac4e', '#8a5a1c'] },
    son: { nen: ['#a8241c', '#74100f', '#3d0508'], van: '255,150,110', toi: '34,0,0', chi: ['#fff3c6', '#efbd52', '#9a6514'] },
    tre: { nen: ['#e0bd7c', '#b98a49', '#7d5526'], van: '255,240,200', toi: '78,44,10', chi: ['#fff8dc', '#d9a850', '#85591d'] },
  };
  const go = (w, h, b, doc = true) => {
    const [c, g] = tam(w, h);
    g.fillStyle = grad(g, 0, 0, w, h, [[0, b.nen[0]], [.45, b.nen[1]], [.7, b.nen[0]], [1, b.nen[2]]]);
    g.fillRect(0, 0, w, h);
    const n = Math.round((doc ? w : h) / 2.2);
    for (let i = 0; i < n; i++) {
      const p = rd(doc ? w : h), toi = rd() < .62;
      g.strokeStyle = `rgba(${toi ? b.toi : b.van},${rd(.34, .06)})`; g.lineWidth = rd(2.4, .5);
      g.beginPath();
      const dai = doc ? h : w, pha = rd(TAU), bien = rd(5, 1);
      for (let t = -8; t <= dai + 8; t += 8) { const q = p + Math.sin(t / 46 + pha) * bien; if (doc) g.lineTo(q, t); else g.lineTo(t, q); }
      g.stroke();
    }
    return c;
  };
  const chiVang = (g, b, d, w) => {
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5;
    g.strokeStyle = grad(g, 0, 0, 300, 480, [[0, b.chi[0]], [.3, b.chi[1]], [.55, b.chi[2]], [.75, b.chi[0]], [1, b.chi[1]]]);
    net(g, d, w); g.restore();
  };
  const vat = (g, w, h, dk) => { // vát cạnh: sáng trên trái, tối dưới phải
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.lineWidth = dk; g.strokeStyle = 'rgba(255,236,200,.34)'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 0); g.lineTo(w, 0); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.moveTo(w, 0); g.lineTo(w, h); g.lineTo(0, h); g.stroke(); g.restore();
  };
  const dinhDong = (g, x, y, r, b) => { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4; g.shadowOffsetY = 2; tron(g, x, y, r, toa(g, x - r * .35, y - r * .4, r * .1, r * 1.2, [[0, b.chi[0]], [.5, b.chi[1]], [1, b.chi[2]]])); g.restore(); };

  for (const [ten, b] of Object.entries(BO)) {
    // Khung một mặt đèn 320 x 480: ô giấy vòm lá đề, góc chạm mây, thanh đáy chạm hồi văn
    const W = 320, H = 480, [c, g] = tam(W, H);
    g.drawImage(go(W, H, b), 0, 0);
    const O = 'M28 112C28 82 50 78 66 70C74 50 98 52 112 46C128 38 142 36 160 24C178 36 192 38 208 46C222 52 246 50 254 70C270 78 292 82 292 112L292 398Q292 412 278 412L42 412Q28 412 28 398Z';
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(P(O)); g.restore();
    // bóng của gỗ đổ vào mặt giấy
    g.save(); g.globalCompositeOperation = 'destination-over'; g.filter = 'blur(5px)'; g.strokeStyle = 'rgba(40,12,0,.55)'; net(g, O, 9); g.restore();
    chiVang(g, b, O, 4.2);
    g.save(); g.strokeStyle = 'rgba(0,0,0,.35)'; net(g, 'M12 14H308V466H12Z', 2.4); g.restore();
    chiVang(g, b, 'M9 11H311V469H9Z', 1.6);
    // mây chạm ở hai góc trên
    for (const s of [1, -1]) {
      g.save(); g.translate(160, 0); g.scale(s, 1); g.translate(-160, 0);
      chiVang(g, b, 'M22 58C22 34 40 24 60 24C84 24 96 40 84 50C74 57 62 48 68 40C72 36 78 38 77 42', 3);
      chiVang(g, b, 'M22 58C34 50 46 54 44 64C42 71 33 69 35 63M84 30C96 20 114 20 128 24', 2.6);
      g.restore();
    }
    // hồi văn thanh đáy
    let hv = '';
    for (let x = 36; x < 276; x += 31) hv += `M${x} 452V430H${x + 22}V446H${x + 8}V438H${x + 15}`;
    chiVang(g, b, hv, 2.8);
    for (const [x, y] of [[18, 424], [302, 424], [18, 96], [302, 96], [160, 12]]) dinhDong(g, x, y, 5.4, b);
    vat(g, W, H, 8);
    luu(`khung-${ten}`, c, .9);

    // Khung chín mảnh cho các mặt giấy lớn trong thiệp (240 x 240, viền 48)
    const [k, q] = tam(240, 240);
    q.drawImage(go(240, 240, b, true), 0, 0);
    for (const y of [0, 216]) q.drawImage(go(240, 24, b, false), 0, y);
    q.save(); q.globalCompositeOperation = 'destination-out'; q.fillRect(24, 24, 192, 192); q.restore();
    chiVang(q, b, 'M26 26H214V214H26Z', 3);
    chiVang(q, b, 'M5 5H235V235H5Z', 1.4);
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [240, 0, -1, 1], [0, 240, 1, -1], [240, 240, -1, -1]]) {
      q.save(); q.translate(x, y); q.scale(sx, sy);
      q.drawImage(go(48, 48, b), 0, 0, 36, 36, 0, 0, 36, 36);
      chiVang(q, b, 'M4 4H34V34H4Z', 2.2);
      chiVang(q, b, 'M34 14H46V26H40V20M14 34V46H26V40H20', 2.4);
      dinhDong(q, 19, 19, 7.5, b);
      q.restore();
    }
    vat(q, 240, 240, 5);
    luu(`o-${ten}`, k, .92);

    // Mảnh mái: hình thang có ngói gỗ và diềm vàng
    const [m, r] = tam(320, 130);
    r.save(); r.beginPath(); r.moveTo(76, 0); r.lineTo(244, 0); r.quadraticCurveTo(262, 70, 320, 100); r.lineTo(320, 112); r.lineTo(0, 112); r.lineTo(0, 100); r.quadraticCurveTo(58, 70, 76, 0); r.closePath(); r.clip();
    r.drawImage(go(320, 130, b), 0, 0);
    r.fillStyle = grad(r, 0, 0, 0, 112, [[0, 'rgba(0,0,0,.45)'], [.55, 'rgba(255,220,160,.1)'], [1, 'rgba(0,0,0,.15)']]); r.fillRect(0, 0, 320, 130);
    for (const x of [-96, -48, 0, 48, 96]) chiVang(r, b, `M${160 + x * .5} 4Q${160 + x * .75} 60 ${160 + x * 1.35} 96`, 3);
    r.restore();
    chiVang(r, b, 'M2 101Q58 72 77 2H243Q262 72 318 101', 3.4);
    r.drawImage(go(320, 16, b, false), 0, 98);
    chiVang(r, b, 'M2 99H318M2 113H318', 2.4);
    for (let x = 18; x < 320; x += 28) { r.save(); r.fillStyle = grad(r, x - 9, 112, x + 9, 128, [[0, b.chi[0]], [.5, b.chi[1]], [1, b.chi[2]]]); r.beginPath(); r.moveTo(x - 11, 114); r.quadraticCurveTo(x, 134, x + 11, 114); r.fill(); r.restore(); }
    luu(`mai-${ten}`, m, .92);

    // Thanh xà ngang
    const [x1, y1] = tam(480, 40);
    const nua = go(240, 40, b, false); // lật đối xứng để lát ngang không lộ mối nối
    y1.drawImage(nua, 0, 0); y1.save(); y1.translate(480, 0); y1.scale(-1, 1); y1.drawImage(nua, 0, 0); y1.restore();
    chiVang(y1, b, 'M-4 7H484M-4 33H484', 2.4);
    for (let x = 30; x < 480; x += 60) { chiVang(y1, b, `M${x - 14} 20L${x} 12L${x + 14} 20L${x} 28Z`, 1.8); dinhDong(y1, x + 30, 20, 3.2, b); }
    y1.save(); y1.globalCompositeOperation = 'source-atop'; y1.fillStyle = 'rgba(255,236,200,.32)'; y1.fillRect(0, 0, 480, 2.5); y1.fillStyle = 'rgba(0,0,0,.5)'; y1.fillRect(0, 37.5, 480, 2.5); y1.restore();
    luu(`xa-${ten}`, x1, .9);
  }

  /* ================= Giấy dầu ================= */
  const giayVe = (w, h, nen, soi) => {
    const [c, g] = tam(w, h);
    g.fillStyle = nen; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rd(w), y = rd(h), r = rd(70, 16); g.fillStyle = toa(g, x, y, 0, r, [[0, `rgba(${rd() < .5 ? '255,255,240' : '176,104,30'},${rd(.13, .03)})`], [1, 'rgba(255,255,255,0)']]); g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < soi; i++) { const x = rd(w), y = rd(h), a = rd(TAU), l = rd(26, 4); g.strokeStyle = rd() < .55 ? `rgba(120,68,20,${rd(.2, .05)})` : `rgba(255,252,236,${rd(.55, .15)})`; g.lineWidth = rd(1.3, .35); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6 + rd(7, -7), y + Math.sin(a) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < w * h / 90; i++) { g.fillStyle = `rgba(110,60,16,${rd(.14)})`; g.fillRect(rd(w), rd(h), 1.2, 1.2); }
    return c;
  };
  { // mặt đèn: giấy sáng từ ngọn nến ở giữa
    const c = giayVe(320, 480, '#f6d9a0', 520), g = c.getContext('2d');
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = toa(g, 160, 300, 10, 330, [[0, '#ffffff'], [.35, '#ffeabb'], [.7, '#f0b862'], [1, '#b8722c']]); g.fillRect(0, 0, 320, 480);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = toa(g, 160, 318, 0, 150, [[0, 'rgba(255,248,205,.85)'], [1, 'rgba(255,200,100,0)']]); g.fillRect(0, 0, 320, 480);
    luu('giay-den', c, .8);
  }
  { // giấy trắng ngà lát nền cho các mặt chữ (gần như phẳng để chữ rõ)
    const [c, g] = tam(480, 480);
    g.drawImage(giayVe(480, 480, '#fbf3e1', 190), 0, 0); g.globalAlpha = .45; g.fillStyle = '#fbf3e1'; g.fillRect(0, 0, 480, 480);
    luu('giay', c, .74);
  }

  /* ================= Tua rua ================= */
  for (const [ten, [dam, giua, sang]] of Object.entries({ tua: ['#6e0a0c', '#c22a1c', '#ff8a5c'], 'tua-vang': ['#7a4a0c', '#d3962a', '#ffe19a'] })) {
    const [c, g] = tam(90, 250);
    g.strokeStyle = '#d9a44a'; net(g, 'M45 0V40', 3);
    const ngoc = (y, r) => { g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 5; tron(g, 45, y, r, toa(g, 45 - r * .4, y - r * .4, 1, r * 1.3, [[0, '#fff4c8'], [.45, '#e0a63e'], [1, '#6c430f']])); g.restore(); };
    ngoc(18, 7);
    g.save(); g.translate(45, 56); // nút thắt cát tường
    for (const [dx, dy] of [[-15, 0], [15, 0], [0, -15], [0, 15]]) { g.strokeStyle = giua; g.lineWidth = 6; g.beginPath(); g.ellipse(dx * .75, dy * .75, 9, 9, 0, 0, TAU); g.stroke(); g.strokeStyle = sang; g.lineWidth = 1.4; g.beginPath(); g.ellipse(dx * .75, dy * .75, 10, 10, 0, 3.4, 5.2); g.stroke(); }
    g.rotate(Math.PI / 4); g.fillStyle = grad(g, -12, -12, 12, 12, [[0, sang], [.5, giua], [1, dam]]); g.fillRect(-11, -11, 22, 22);
    g.strokeStyle = 'rgba(255,230,170,.8)'; g.lineWidth = 1.4; g.strokeRect(-6, -6, 12, 12); g.restore();
    ngoc(89, 8.5);
    g.fillStyle = grad(g, 28, 0, 62, 0, [[0, dam], [.35, sang], [.7, giua], [1, dam]]);
    g.fill(P('M36 96C28 102 28 112 30 118H60C62 112 62 102 54 96Z'));
    for (let i = 0; i < 150; i++) {
      const t = rd(1, -1), x0 = 45 + t * 14, x1 = 45 + t * rd(31, 22), y1 = rd(246, 206);
      g.strokeStyle = [dam, giua, giua, sang][Math.floor(rd(4))]; g.lineWidth = rd(1.5, .7);
      g.beginPath(); g.moveTo(x0, 116); g.bezierCurveTo(x0 + rd(3, -3), 150, x1 + rd(6, -6), 170, x1, y1); g.stroke();
    }
    g.fillStyle = grad(g, 28, 0, 62, 0, [[0, '#8a5a14'], [.4, '#ffe6a0'], [1, '#8a5a14']]); g.fillRect(29, 117, 32, 7);
    luu(ten, c, .9);
  }

  /* ================= Đèn lồng nhỏ (đếm ngược, trang trí) ================= */
  for (const [ten, [loi, giua, vien]] of Object.entries({ 'den-nho': ['#fff6d2', '#ffc45e', '#c4621a'], 'den-do': ['#ffe2a8', '#ee6a34', '#8e1810'] })) {
    const [c, g] = tam(240, 290);
    const than = 'M80 42C26 58 12 100 12 134C12 172 30 214 80 232L160 232C210 214 228 172 228 134C228 100 214 58 160 42Z';
    g.save(); g.clip(P(than));
    g.fillStyle = toa(g, 120, 150, 6, 132, [[0, loi], [.42, giua], [1, vien]]); g.fillRect(0, 0, 240, 290);
    g.drawImage(giayVe(240, 290, 'rgba(0,0,0,0)', 130), 0, 0);
    for (const k of [-1, -.74, -.42, 0, .42, .74, 1]) { g.strokeStyle = 'rgba(108,40,6,.42)'; net(g, `M${120 + k * 38} 40C${120 + k * 122} 74 ${120 + k * 122} 200 ${120 + k * 38} 234`, 2.2); g.strokeStyle = 'rgba(255,240,200,.3)'; net(g, `M${123 + k * 38} 40C${123 + k * 122} 74 ${123 + k * 122} 200 ${123 + k * 38} 234`, 1.2); }
    g.restore();
    const gk = go(100, 30, BO.go, false);
    for (const [y, h] of [[18, 27], [229, 24]]) { g.save(); g.beginPath(); g.roundRect(72, y, 96, h, 7); g.clip(); g.drawImage(gk, 70, y); g.restore(); chiVang(g, BO.go, `M76 ${y + 5}H164M76 ${y + h - 5}H164`, 2.4); }
    g.strokeStyle = '#d9a44a'; net(g, 'M120 0V18M120 253V268', 3);
    g.fillStyle = '#c22a1c'; g.fill(P('M112 266h16l9 22h-34Z'));
    for (let x = 106; x <= 134; x += 3.4) { g.strokeStyle = x % 2 > 1 ? '#8c1210' : '#ee5a3a'; net(g, `M120 268L${x} 289`, 1.3); }
    luu(ten, c, .9);
  }
  { // đèn trời bay lên
    const [c, g] = tam(70, 90);
    g.fillStyle = toa(g, 35, 66, 3, 62, [[0, '#fff6cc'], [.4, '#ffb347'], [1, '#c2531a']]);
    g.fill(P('M17 8C28 2 42 2 53 8C66 24 64 52 55 78H15C6 52 4 24 17 8Z'));
    g.strokeStyle = 'rgba(120,40,0,.35)'; net(g, 'M27 5C20 28 20 54 25 78M43 5C50 28 50 54 45 78', 1.2);
    g.fillStyle = '#fff8da'; g.beginPath(); g.ellipse(35, 78, 12, 3.4, 0, 0, TAU); g.fill();
    luu('den-troi', c, .85);
  }

  /* ================= Trăng rằm ================= */
  {
    const [c, g] = tam(640, 640), R = 316;
    g.save(); g.beginPath(); g.arc(320, 320, R, 0, TAU); g.clip();
    g.fillStyle = toa(g, 262, 240, 20, 430, [[0, '#fffdf0'], [.55, '#ffeec2'], [.86, '#f8d890'], [1, '#e4b866']]); g.fillRect(0, 0, 640, 640);
    g.filter = 'blur(9px)';
    const bien = [[236, 208, 92, 66], [196, 300, 64, 84], [330, 178, 62, 46], [388, 268, 80, 58], [300, 372, 46, 38], [430, 372, 44, 62], [226, 428, 52, 30], [466, 214, 28, 24]];
    for (const [x, y, rx, ry] of bien) for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(196,146,76,${rd(.1, .045)})`; g.beginPath(); g.ellipse(x + rd(rx * .7, -rx * .7), y + rd(ry * .7, -ry * .7), rd(rx * .62, 9), rd(ry * .55, 8), rd(3), 0, TAU); g.fill(); }
    g.filter = 'blur(.7px)';
    for (let i = 0; i < 130; i++) { const a = rd(TAU), d = Math.sqrt(rd()) * R, r = Math.pow(rd(), 3) * 15 + 1.2, x = 320 + Math.cos(a) * d, y = 320 + Math.sin(a) * d; g.fillStyle = 'rgba(176,122,56,.14)'; tron(g, x, y, r); g.strokeStyle = 'rgba(255,255,245,.4)'; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, r, .2, 2.3); g.stroke(); }
    g.filter = 'none';
    for (let i = 0; i < 5200; i++) { g.fillStyle = rd() < .5 ? 'rgba(170,116,50,.12)' : 'rgba(255,255,248,.2)'; g.fillRect(rd(640), rd(640), 2, 2); }
    g.restore();
    luu('trang', c, .84);
  }
  /* ================= Sao, mây, xóm ================= */
  {
    const [c, g] = tam(720, 720);
    for (let i = 0; i < 230; i++) { const x = rd(720), y = rd(720), r = Math.pow(rd(), 3) * 1.9 + .45; tron(g, x, y, r, `rgba(255,${Math.round(rd(250, 214))},${Math.round(rd(235, 170))},${rd(.95, .3)})`); }
    for (let i = 0; i < 12; i++) { const x = rd(690, 30), y = rd(690, 30), r = rd(11, 5); g.fillStyle = toa(g, x, y, 0, r, [[0, 'rgba(255,240,205,.55)'], [1, 'rgba(255,240,205,0)']]); tron(g, x, y, r); g.strokeStyle = 'rgba(255,246,220,.85)'; net(g, `M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`, .8); }
    luu('troi', c, .8);
  }
  {
    const [c, g] = tam(1200, 260);
    const dam = (cx, cy, rong) => {
      for (const [dy, mau, bl] of [[7, '255,206,138', 7], [0, '112,128,186', 9]]) {
        g.save(); g.filter = `blur(${bl}px)`;
        for (let i = 0; i < 34; i++) { const t = rd(1, -1); g.fillStyle = `rgba(${mau},${rd(.2, .08)})`; const ex = t * rong, ey = cy + dy + rd(11, -11) - (1 - t * t) * rd(20), rx = rd(64, 24) * (1 - Math.abs(t) * .55), ry = rd(19, 7) * (1 - Math.abs(t) * .5); for (const o of [-1200, 0, 1200]) { g.beginPath(); g.ellipse(cx + o + ex, ey, rx, ry, 0, 0, TAU); g.fill(); } }
        g.restore();
      }
    };
    dam(190, 80, 190); dam(640, 176, 240); dam(1010, 66, 160); dam(420, 128, 90);
    luu('may', c, .8);
  }
  // xóm đêm rằm: mái đình cong, cau, tre, cửa sổ sáng. Mỗi chủ đề một màu bóng
  for (const [ten, MAU, XA] of [['chan', '#0b1230', 'rgba(32,48,98,.78)'], ['chan-son', '#1b0307', 'rgba(92,20,28,.75)'], ['chan-tre', '#7c5a3c', 'rgba(188,150,104,.55)']]) {
    hat = 4321;
    const W = 1200, H = 300, [c, g] = tam(W, H);
    const lop = (mau, y0, bien) => { g.fillStyle = mau; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, y0 + Math.sin(x / 1200 * TAU * 2) * bien + Math.sin(x / 1200 * TAU * 5 + 1) * bien * .5); g.lineTo(W, H); g.fill(); };
    lop(XA, 188, 20);
    const tre = (x, y, s) => {
      g.strokeStyle = g.fillStyle = MAU;
      for (let i = 0; i < 7; i++) {
        const dx = (i - 3) * 13 * s + rd(8, -8), h = rd(150, 92) * s, x0 = x + i * 4;
        net(g, `M${x0} ${y}Q${x0 + dx * .2} ${y - h * .75} ${x0 + dx * 1.7} ${y - h}`, 2.4 * s);
        for (let k = 0; k < 24; k++) {
          const t = rd(1, .5), u = 1 - t;
          const px = u * u * x0 + 2 * u * t * (x0 + dx * .2) + t * t * (x0 + dx * 1.7), py = u * u * y + 2 * u * t * (y - h * .75) + t * t * (y - h);
          g.beginPath(); g.ellipse(px + rd(13, -13) * s, py + rd(9, -7) * s, 8.5 * s, 1.9 * s, rd(1.2, .15) * (rd() < .5 ? -1 : 1), 0, TAU); g.fill();
        }
      }
    };
    const cau = (x, y, h) => { g.strokeStyle = g.fillStyle = MAU; net(g, `M${x} ${y}Q${x + 5} ${y - h / 2} ${x + 1} ${y - h}`, 5); for (const [dx, dy] of [[-52, 12], [-40, -16], [-14, -33], [18, -30], [44, -13], [50, 17]]) { const ex = x + 1 + dx, ey = y - h + dy; g.beginPath(); g.moveTo(x + 1, y - h); g.quadraticCurveTo(x + dx * .55, y - h + dy - 20, ex, ey); g.quadraticCurveTo(x + dx * .5, y - h + dy - 2, x + 1, y - h + 7); g.fill(); for (let t = .3; t < .95; t += .13) net(g, `M${x + 1 + dx * t} ${y - h + dy * t - 11 * Math.sin(t * 3.14)}l${dx * .1} 16`, 1.4); } };
    const nha = (x, y, w, h) => {
      const mai = `M${x - w / 2 - 20} ${y - h - 8}Q${x - w / 2 + 12} ${y - h + 2} ${x - w / 2 + 26} ${y - h - 34}Q${x} ${y - h - 46} ${x + w / 2 - 26} ${y - h - 34}Q${x + w / 2 - 12} ${y - h + 2} ${x + w / 2 + 20} ${y - h - 8}`;
      g.fillStyle = MAU; g.fillRect(x - w / 2 + 10, y - h, w - 20, h + 40);
      g.fill(P(`${mai}L${x + w / 2 + 10} ${y - h + 8}L${x - w / 2 - 10} ${y - h + 8}Z`));
      g.strokeStyle = 'rgba(255,196,110,.34)'; net(g, mai, 1.8);
      for (let k = x - w / 2 + 30; k < x + w / 2 - 36; k += 34) { g.save(); g.shadowColor = '#ffb040'; g.shadowBlur = 14; g.fillStyle = grad(g, 0, y - h + 18, 0, y - h + 52, [[0, '#ffdf94'], [1, '#e0851e']]); g.fillRect(k, y - h + 19, 17, 27); g.restore(); g.fillStyle = MAU; g.fillRect(k + 7.5, y - h + 19, 2, 27); g.fillRect(k, y - h + 31, 17, 2); }
      for (let k = 0; k < 3; k++) { const lx = x - w / 2 + 22 + k * (w - 44) / 2; g.save(); g.shadowColor = '#ff7a30'; g.shadowBlur = 12; g.fillStyle = '#ff9a3c'; g.beginPath(); g.ellipse(lx, y - h + 14, 4.6, 6, 0, 0, TAU); g.fill(); g.restore(); }
    };
    tre(70, 262, 1.15); nha(240, 246, 176, 62); cau(364, 262, 168); cau(396, 268, 126); nha(600, 262, 230, 58); tre(782, 268, .94); nha(938, 250, 158, 54); cau(1064, 262, 156); tre(1150, 266, 1.02);
    lop(MAU, 262, 7);
    luu(ten, c, .84);
  }
  return out;
}

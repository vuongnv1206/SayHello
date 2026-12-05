// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): mặt tiền thánh đường đá nhạt,
// cửa gỗ vòm nhọn, kính màu, hoa trắng, chuông, bồ câu, nhẫn, lòng nhà thờ.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 11;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = mau; g.fill(); };
  const bong = (g, blur, y, mau = 'rgba(60,55,50,.35)', x = 0) => { g.shadowColor = mau; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; };
  const doc = (g, y0, y1, ds) => { const m = g.createLinearGradient(0, y0, 0, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const ngang = (g, x0, x1, ds) => { const m = g.createLinearGradient(x0, 0, x1, 0); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const tam = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const VANG = [[0, '#fff3c9'], [.3, '#e7c677'], [.62, '#b48d45'], [.82, '#f1d996'], [1, '#9c7634']];
  const vang = (g, x0, y0, x1, y1) => { const m = g.createLinearGradient(x0, y0, x1, y1); VANG.forEach(([p, c]) => m.addColorStop(p, c)); return m; };

  // Ba bảng màu, trùng tên ba chủ đề trong theme.js
  const MAU = {
    'troi-xanh': {
      troi: [[0, '#79a9d4'], [.34, '#a7c9e6'], [.62, '#d4e7f3'], [.8, '#f1f4f1'], [1, '#fbf1dd']],
      kinh: ['#3f73ad', '#5e97cb', '#92c2e2', '#c6e2ee', '#e6c06a', '#f5e0a0', '#4f968f', '#8fc3b4'], nenKinh: '#2d5a8c',
      go: ['#c29468', '#a5764c', '#74492b', '#e6c297'], do: 'rgba(80,45,22,', son: false,
      hoa: [['#f5f6f6', '#ffffff', '#d4dde3'], ['#f7f4ea', '#ffffff', '#ddd3bb'], ['#fbfbf8', '#ffffff', '#cfd8d2']],
      tu: [['#a9c6e6', '#dcebf8', '#7da2cb'], ['#eef4fa', '#ffffff', '#c2d4e6']],
      la: ['#5d7d6c', '#7d9c87', '#a3bba6', '#c4d3c2'], vai: ['#a9c4de', '#dbe8f4', '#7e9fc0'],
      da: ['#ece6da', '#e4ddce', '#f3eee4', '#dfd8ca'],
    },
    'xo-thom': {
      troi: [[0, '#9dbcb4'], [.34, '#c0d7cb'], [.62, '#deeade'], [.8, '#f2f3e6'], [1, '#fbf2da']],
      kinh: ['#4d7a5c', '#729c74', '#a7c595', '#d8e6bc', '#d5ae55', '#f1de9e', '#5c9a97', '#a3cfc4'], nenKinh: '#3d634b',
      go: ['#98ae94', '#7e957c', '#52684f', '#c8d7c1'], do: 'rgba(45,70,45,', son: true,
      hoa: [['#f7f6ee', '#ffffff', '#dad9c4'], ['#fbf3e0', '#fffdf6', '#e2d2ac'], ['#f3f6ec', '#ffffff', '#c9d6bb']],
      tu: [['#c3d6a6', '#e9f1d8', '#9ab57c'], ['#f4f6ea', '#ffffff', '#d2dcc2']],
      la: ['#4a674c', '#6a8767', '#93ac8a', '#bccdb0'], vai: ['#a8bfa0', '#dae6d2', '#7f9b78'],
      da: ['#ebe7da', '#e2ddcd', '#f2efe5', '#ddd9c9'],
    },
    'sam-panh': {
      troi: [[0, '#a5bfd6'], [.32, '#c9d6de'], [.6, '#ece6da'], [.8, '#fbe9cc'], [1, '#fbdfb4']],
      kinh: ['#b8863a', '#d9a954', '#f0cf85', '#fbe8ba', '#eeb38c', '#f6d3b8', '#8fb9c2', '#9dbd9f'], nenKinh: '#93703c',
      go: ['#efe4cd', '#ddcba8', '#ac8e60', '#fffaee'], do: 'rgba(130,100,55,', son: true,
      hoa: [['#fbf3e4', '#fffefa', '#e6d0aa'], ['#f7d9bd', '#fdeede', '#dcae86'], ['#fffaf0', '#ffffff', '#e4d8c0']],
      tu: [['#f1ddba', '#fcf3df', '#d3b683'], ['#fdf8ee', '#ffffff', '#e5d9c2']],
      la: ['#68775a', '#879674', '#adb894', '#d1d5b6'], vai: ['#dcc393', '#f4e6c6', '#b89a63'],
      da: ['#efe6d6', '#e7dcc8', '#f6efe2', '#e1d6c1'],
    },
  };

  /* ---------- Đá ---------- */
  // Khối đá xây: mỗi viên một sắc, mạch vữa, mép sáng mép tối, rỗ li ti
  function xayDa(g, p, x, y, w, h, cao = 42) {
    g.fillStyle = p.da[0]; g.fillRect(x, y, w, h);
    let hang = 0;
    for (let yy = y; yy < y + h; yy += cao, hang++) {
      let xx = x - rnd(60);
      while (xx < x + w) {
        const rong = rnd(58, 128);
        g.fillStyle = chon(p.da); g.fillRect(xx + 1, yy + 1, rong - 2, cao - 2);
        g.fillStyle = doc(g, yy, yy + cao, [[0, 'rgba(255,255,255,.34)'], [.2, 'rgba(255,255,255,0)'], [.8, 'rgba(120,100,70,0)'], [1, 'rgba(120,100,70,.12)']]); g.fillRect(xx + 1, yy + 1, rong - 2, cao - 2);
        g.strokeStyle = 'rgba(150,132,104,.38)'; g.lineWidth = 1.3; g.strokeRect(xx + .5, yy + .5, rong, cao);
        g.strokeStyle = 'rgba(255,255,252,.65)'; g.lineWidth = 1; g.beginPath(); g.moveTo(xx + 2, yy + cao - 1); g.lineTo(xx + 2, yy + 2); g.lineTo(xx + rong - 2, yy + 2); g.stroke();
        for (let i = 0; i < 26; i++) tron(g, xx + rnd(rong), yy + rnd(cao), rnd(.4, 1.6), chon(['rgba(140,120,92,.2)', 'rgba(255,255,255,.6)', 'rgba(120,108,90,.13)']));
        if (rnd() < .35) { g.beginPath(); g.ellipse(xx + rnd(rong), yy + rnd(cao), rnd(8, 30), rnd(4, 12), rnd(-.4, .4), 0, TAU); g.fillStyle = chon(['rgba(176,156,122,.11)', 'rgba(255,253,246,.3)', 'rgba(150,160,160,.08)']); g.fill(); }
        xx += rong;
      }
    }
  }
  // Vòm nhọn: rộng 2*nua, hai tâm cung cách trục 140, chân vòm ở y = chan, đáy ở y = day
  const LECH = 140, BK = 430, NUA = 290;
  function vom(g, cx, chan, day, o = 0, kin = true) {
    const r = BK + o, a = Math.acos(LECH / r);
    g.moveTo(cx - NUA - o, day); g.lineTo(cx - NUA - o, chan);
    g.arc(cx + LECH, chan, r, Math.PI, Math.PI + a);
    g.arc(cx - LECH, chan, r, TAU - a, TAU);
    g.lineTo(cx + NUA + o, day);
    if (kin) g.closePath();
  }
  const dinhVom = (chan, o = 0) => chan - Math.sqrt((BK + o) ** 2 - LECH ** 2);
  // Vòm nhọn bất kỳ cỡ (kính, khung nhỏ): w rộng, đỉnh y0, đáy y1
  function nhon(g, x, y0, w, y1, k = .74) {
    const r = w * k, chan = y0 + Math.sqrt(r * r - (r - w / 2) ** 2), a = Math.acos((r - w / 2) / r);
    g.moveTo(x, y1); g.lineTo(x, chan);
    g.arc(x + r, chan, r, Math.PI, Math.PI + a);
    g.arc(x + w - r, chan, r, TAU - a, TAU);
    g.lineTo(x + w, y1); g.closePath();
    return chan;
  }

  /* ---------- Kính màu ---------- */
  function manhKinh(g, p, x, y, w, h, o = 26) {
    g.fillStyle = p.nenKinh; g.fillRect(x, y, w, h);
    const cot = Math.ceil(w / o) + 2, hang = Math.ceil(h / (o * 1.25)) + 2, d = [];
    for (let j = 0; j < hang; j++) { d.push([]); for (let i = 0; i < cot; i++) d[j].push([x + (i - .5) * o + (j % 2) * o * .5 + rnd(-o * .2, o * .2), y + (j - .5) * o * 1.25 + rnd(-o * .2, o * .2)]); }
    for (let j = 0; j < hang - 1; j++) for (let i = 0; i < cot - 1; i++) {
      const q = [d[j][i], d[j][i + 1], d[j + 1][i + 1], d[j + 1][i]];
      g.beginPath(); q.forEach(([a, b], n) => (n ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
      const mau = chon(p.kinh), [a, b] = q[0];
      g.fillStyle = mau; g.fill();
      g.fillStyle = toa(g, a + o * .35, b + o * .35, 1, o * 1.2, [[0, 'rgba(255,255,255,.6)'], [.5, 'rgba(255,255,255,.12)'], [1, 'rgba(20,35,60,.16)']]); g.fill();
      g.strokeStyle = 'rgba(66,62,66,.8)'; g.lineWidth = Math.max(1.2, o * .075); g.stroke();
    }
  }
  function boCauKinh(g, x, y, r) {
    g.save(); g.translate(x, y);
    g.fillStyle = toa(g, 0, 0, 2, r * 1.6, [[0, 'rgba(255,250,220,.98)'], [.5, 'rgba(255,235,170,.55)'], [1, 'rgba(255,230,160,0)']]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    for (let i = 0; i < 20; i++) { g.save(); g.rotate(i / 20 * TAU); g.fillStyle = 'rgba(255,244,196,.75)'; g.beginPath(); g.moveTo(r * .7, -1.6); g.lineTo(r * (i % 2 ? 1.55 : 1.25), 0); g.lineTo(r * .7, 1.6); g.fill(); g.restore(); }
    g.fillStyle = '#fffefb'; g.strokeStyle = 'rgba(80,80,100,.7)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, r * .72); g.quadraticCurveTo(r * .2, r * .3, r * .13, -r * .05); g.quadraticCurveTo(r * .85, -r * .1, r * .95, -r * .62); g.quadraticCurveTo(r * .35, -r * .5, r * .06, -r * .25); g.quadraticCurveTo(r * .14, -r * .62, 0, -r * .66); g.quadraticCurveTo(-r * .14, -r * .62, -r * .06, -r * .25); g.quadraticCurveTo(-r * .35, -r * .5, -r * .95, -r * .62); g.quadraticCurveTo(-r * .85, -r * .1, -r * .13, -r * .05); g.quadraticCurveTo(-r * .2, r * .3, 0, r * .72); g.fill(); g.stroke();
    g.restore();
  }
  function kinhDung(g, p, x, y0, w, y1, o, hinh = true) {
    g.save(); g.beginPath(); const chan = nhon(g, x, y0, w, y1); g.clip();
    manhKinh(g, p, x, y0, w, y1 - y0, o);
    // viền kính một vòng mảnh nhỏ
    g.beginPath(); nhon(g, x + w * .11, y0 + w * .15, w * .78, y1 - w * .11); g.strokeStyle = 'rgba(60,56,60,.85)'; g.lineWidth = w * .035; g.stroke();
    g.strokeStyle = p.kinh[5]; g.lineWidth = w * .016; g.stroke();
    if (hinh) {
      boCauKinh(g, x + w / 2, chan + w * .02, w * .25);
      for (const [ty, r] of [[.58, .2], [.8, .15]]) {
        const cx = x + w / 2, cy = y0 + (y1 - y0) * ty;
        tron(g, cx, cy, w * r * 1.28, 'rgba(60,56,60,.85)'); tron(g, cx, cy, w * r * 1.2, p.kinh[3]);
        for (let i = 0; i < 6; i++) { g.save(); g.translate(cx, cy); g.rotate(i * TAU / 6 + (ty > .7 ? .52 : 0)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w * r * .55, -w * r * .42, w * r * 1.12, 0); g.quadraticCurveTo(w * r * .55, w * r * .42, 0, 0); g.fillStyle = doc(g, -w * r * .4, w * r * .4, [[0, '#ffffff'], [1, '#e8eef0']]); g.fill(); g.strokeStyle = 'rgba(70,66,70,.75)'; g.lineWidth = 1.4; g.stroke(); g.restore(); }
        tron(g, cx, cy, w * r * .24, p.kinh[4]);
      }
    }
    // thanh ngang và ánh sáng xiên
    for (let y = chan + w * .2; y < y1; y += (y1 - chan) / 3.4) { g.fillStyle = 'rgba(66,60,60,.8)'; g.fillRect(x, y, w, Math.max(2, w * .018)); }
    g.fillStyle = (() => { const m = g.createLinearGradient(x, y0, x + w, y0 + w * 1.6); [[0, 'rgba(255,255,255,0)'], [.34, 'rgba(255,255,255,.34)'], [.5, 'rgba(255,255,255,0)'], [.72, 'rgba(255,255,255,.18)'], [.84, 'rgba(255,255,255,0)']].forEach(s => m.addColorStop(...s)); return m; })(); g.fillRect(x, y0, w, y1 - y0);
    g.restore();
  }
  function khungDa(g, p, x, y0, w, y1, day) {
    g.save(); bong(g, day * .8, day * .4); g.beginPath(); nhon(g, x - day, y0 - day * 1.25, w + day * 2, y1 + day); g.fillStyle = doc(g, y0, y1, [[0, '#f8f4ea'], [.6, p.da[0]], [1, p.da[3]]]); g.fill(); tat(g); g.restore();
    for (const [k, m, lw] of [[.78, 'rgba(255,255,255,.95)', 2.5], [.55, 'rgba(140,120,90,.55)', 2], [.28, 'rgba(255,255,255,.85)', 2], [.06, 'rgba(110,95,75,.7)', 3]]) { g.beginPath(); nhon(g, x - day * k, y0 - day * k * 1.25, w + day * k * 2, y1 + day * k); g.strokeStyle = m; g.lineWidth = lw; g.stroke(); }
  }
  function hoaKinhTron(g, p, x, y, r) {
    g.save(); bong(g, 18, 8); tron(g, x, y, r + 22, doc(g, y - r, y + r, [[0, '#fbf8f0'], [1, p.da[3]]])); tat(g); g.restore();
    for (const [o, m, w] of [[20, 'rgba(255,255,255,.95)', 2.5], [13, 'rgba(135,115,88,.55)', 2], [8, 'rgba(255,255,255,.9)', 2]]) { g.beginPath(); g.arc(x, y, r + o, 0, TAU); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; tron(g, x + Math.cos(a) * (r + 15.5), y + Math.sin(a) * (r + 15.5), 2.2, 'rgba(255,252,242,.95)'); tron(g, x + Math.cos(a) * (r + 15.5) + .6, y + Math.sin(a) * (r + 15.5) + 1.6, 1.4, 'rgba(120,100,75,.35)'); }
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    manhKinh(g, p, x - r, y - r, r * 2, r * 2, r * .2);
    for (let i = 0; i < 8; i++) {
      g.save(); g.translate(x, y); g.rotate(i * TAU / 8);
      g.beginPath(); g.moveTo(r * .2, 0); g.bezierCurveTo(r * .42, -r * .3, r * .86, -r * .3, r * .92, 0); g.bezierCurveTo(r * .86, r * .3, r * .42, r * .3, r * .2, 0);
      g.fillStyle = toa(g, r * .6, 0, 2, r * .42, [[0, '#ffffff'], [.45, p.kinh[i % 2 ? 3 : 5]], [1, p.kinh[i % 2 ? 1 : 4]]]); g.fill();
      g.strokeStyle = '#f4efe2'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(110,95,75,.6)'; g.lineWidth = 1.2; g.stroke();
      g.rotate(TAU / 16); tron(g, r * .82, 0, r * .095, p.kinh[6 + (i % 2)]); g.strokeStyle = '#f4efe2'; g.lineWidth = 4; g.stroke(); g.restore();
    }
    tron(g, x, y, r * .24, '#f4efe2'); tron(g, x, y, r * .19, toa(g, x - 4, y - 4, 1, r * .2, [[0, '#fffdf0'], [1, p.kinh[4]]]));
    g.strokeStyle = 'rgba(95,75,40,.8)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y - r * .13); g.lineTo(x, y + r * .13); g.moveTo(x - r * .09, y - r * .035); g.lineTo(x + r * .09, y - r * .035); g.stroke();
    g.fillStyle = toa(g, x - r * .4, y - r * .5, 2, r * 1.3, [[0, 'rgba(255,255,255,.38)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(10,20,40,.2)']]); g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = 'rgba(110,95,75,.8)'; g.lineWidth = 2.5; g.stroke();
  }
  function thanhGia(g, x, y, h) {
    const w = h * .62, t = h * .13;
    g.save(); bong(g, 8, 4);
    g.beginPath(); g.roundRect(x - t / 2, y, t, h, 3); g.roundRect(x - w / 2, y + h * .24, w, t, 3); g.fillStyle = vang(g, x - w / 2, y, x + w / 2, y + h); g.fill('nonzero'); tat(g);
    for (const [a, b] of [[0, 0], [-w / 2, h * .24 + t / 2], [w / 2, h * .24 + t / 2]]) tron(g, x + a, y + b, t * .62, vang(g, x + a - t, y + b - t, x + a + t, y + b + t));
    g.strokeStyle = 'rgba(255,250,225,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1, y + 4); g.lineTo(x - 1, y + h - 4); g.stroke(); g.restore();
  }

  /* ---------- Hoa, lá ---------- */
  function la(g, p, x, y, goc, dai, rong = .34) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 6, 4, 'rgba(40,50,40,.26)');
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .45, -dai * rong, dai, 0); g.quadraticCurveTo(dai * .45, dai * rong, 0, 0);
    const c = chon(p.la); g.fillStyle = doc(g, -dai * rong, dai * rong, [[0, p.la[3]], [.45, c], [1, p.la[0]]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(255,255,240,.38)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * .92, 0); g.stroke();
    for (let t = .25; t < .8; t += .18) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(dai * t, 0); g.lineTo(dai * (t + .15), s * dai * rong * .38); g.strokeStyle = 'rgba(255,255,240,.18)'; g.stroke(); }
    g.restore();
  }
  function bachDan(g, p, x, y, goc, dai, co = 1) {
    g.save(); g.translate(x, y); g.rotate(goc);
    const song = t => [dai * t, Math.sin(t * 2.4) * dai * .12];
    g.strokeStyle = p.la[0]; g.lineWidth = 2 * co; g.beginPath(); for (let t = 0; t <= 1; t += .05) g.lineTo(...song(t)); g.stroke();
    for (let t = .08; t <= 1; t += .1) { const [a, b] = song(t); for (const s of [-1, 1]) { const r = (13 - t * 6) * co * rnd(.85, 1.15), px = a + rnd(-3, 3), py = b + s * r * .95; bong(g, 4, 3, 'rgba(40,55,45,.25)'); g.beginPath(); g.ellipse(px, py, r, r * .84, s * .5, 0, TAU); g.fillStyle = toa(g, px - r * .3, py - r * .35, 1, r * 1.3, [[0, p.la[3]], [.6, chon([p.la[1], p.la[2]])], [1, p.la[0]]]); g.fill(); tat(g); } }
    g.restore();
  }
  function hong(g, p, x, y, r, bo = p.hoa) {
    const [m, sang, toi] = chon(bo);
    g.save(); g.translate(x, y); bong(g, r * .45, r * .22, 'rgba(70,65,60,.34)'); tron(g, 0, 0, r * .8, m); tat(g);
    let a = rnd(TAU);
    for (let v = 0; v < 5; v++) {
      const R = r * (1 - v * .17), so = 7 - v;
      for (let k = 0; k < so; k++) {
        a += TAU / so + rnd(-.15, .15);
        g.save(); g.rotate(a); bong(g, r * .16, r * .05, 'rgba(90,85,70,.28)');
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .25, -R * .74, R, -R * .56, R, 0); g.bezierCurveTo(R * .97, R * .56, R * .28, R * .7, 0, 0);
        g.fillStyle = toa(g, 0, 0, 0, R, [[0, toi], [.55, m], [1, sang]]); g.fill(); tat(g);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .9; g.beginPath(); g.moveTo(R * .72, -R * .38); g.quadraticCurveTo(R * 1.03, 0, R * .72, R * .38); g.stroke(); g.restore();
      }
    }
    tron(g, 0, 0, r * .11, toi); g.beginPath(); g.arc(0, 0, r * .17, .5, 4.4); g.strokeStyle = sang; g.lineWidth = r * .07; g.stroke(); g.restore();
  }
  // Hoa loa kèn (huệ tây): sáu cánh nhọn, nhị vàng
  function hue(g, p, x, y, r, goc) {
    g.save(); g.translate(x, y); g.rotate(goc);
    for (let k = 0; k < 6; k++) {
      const i = (k * 2) % 6 + (k > 2 ? 1 : 0);
      g.save(); g.rotate(i * TAU / 6 + (k > 2 ? 0 : .02)); bong(g, r * .2, r * .09, 'rgba(70,70,60,.34)');
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .38, r * .74, -r * .36, r * 1.14, -r * .02); g.bezierCurveTo(r * .74, r * .36, r * .2, r * .38, 0, 0);
      g.fillStyle = toa(g, 0, 0, 0, r * 1.15, [[0, '#c9d69a'], [.22, '#f3f5e2'], [.55, '#ffffff'], [.86, p.hoa[0][0]], [1, p.hoa[0][2]]]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(165,175,140,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(r * .1, 0); g.quadraticCurveTo(r * .6, r * .05, r * 1.06, -r * .01); g.stroke();
      for (let n = 0; n < 6; n++) tron(g, rnd(r * .2, r * .55), rnd(-r * .09, r * .09), r * .014, 'rgba(180,150,80,.55)');
      g.restore();
    }
    for (let i = 0; i < 5; i++) { const a = i * 1.1 - 2.2 + rnd(-.2, .2), l = r * rnd(.45, .66); g.strokeStyle = '#b9c488'; g.lineWidth = r * .028; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * l * .4, Math.sin(a) * l * .4 - r * .12, Math.cos(a) * l, Math.sin(a) * l); g.stroke(); g.save(); g.translate(Math.cos(a) * l, Math.sin(a) * l); g.rotate(a + 1.4); g.beginPath(); g.ellipse(0, 0, r * .075, r * .032, 0, 0, TAU); g.fillStyle = '#d6a33c'; g.fill(); g.restore(); }
    g.restore();
  }
  // Cẩm tú cầu: chùm hoa bốn cánh nhỏ
  function tuCau(g, p, x, y, R) {
    const [m, s, t] = chon(p.tu);
    g.save(); bong(g, R * .3, R * .16, 'rgba(60,70,80,.3)'); tron(g, x, y, R * .72, t); tat(g); g.restore();
    for (let i = 0; i < 46; i++) {
      const a = rnd(TAU), d = Math.sqrt(rnd()) * R * .86, r = R * rnd(.14, .23);
      g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(rnd(TAU)); bong(g, 3, 1.5, 'rgba(60,70,90,.3)');
      for (let k = 0; k < 4; k++) { g.rotate(TAU / 4); g.beginPath(); g.ellipse(r * .55, 0, r * .62, r * .45, 0, 0, TAU); g.fillStyle = toa(g, 0, 0, 0, r * 1.2, [[0, t], [.45, m], [1, s]]); g.fill(); if (!k) tat(g); }
      tron(g, 0, 0, r * .17, '#f4e7b4'); g.restore();
    }
  }
  const phan = (g, x, y, n = 16, w = 26) => { for (let i = 0; i < n; i++) { const a = x + rnd(-w, w), b = y + rnd(-w, w); g.strokeStyle = 'rgba(110,135,105,.55)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2 + rnd(-6, 6), (y + b) / 2, a, b); g.stroke(); bong(g, 2, 1.5, 'rgba(80,90,80,.35)'); tron(g, a, b, rnd(1.8, 4), chon(['#ffffff', '#fffdf4', '#f4f1e4'])); tat(g); } };
  function cum(g, p, x, y, co) {
    for (let i = 0; i < 5; i++) bachDan(g, p, x, y, rnd(TAU), rnd(80, 128) * co, co);
    for (let i = 0; i < 12; i++) la(g, p, x + rnd(-26, 26) * co, y + rnd(-26, 26) * co, rnd(TAU), rnd(46, 94) * co);
    for (let i = 0; i < 4; i++) phan(g, x + rnd(-64, 64) * co, y + rnd(-64, 64) * co, 12, 24 * co);
    tuCau(g, p, x + rnd(-52, -34) * co, y + rnd(-20, 36) * co, 34 * co);
    if (rnd() < .6) tuCau(g, p, x + rnd(30, 52) * co, y + rnd(20, 44) * co, 26 * co);
    hue(g, p, x + rnd(30, 48) * co, y + rnd(-38, -18) * co, 44 * co, rnd(TAU));
    hong(g, p, x + rnd(-8, 8), y + rnd(-6, 10), 40 * co);
    for (let i = 0; i < 3; i++) { const a = rnd(TAU); hong(g, p, x + Math.cos(a) * 54 * co, y + Math.sin(a) * 50 * co, rnd(17, 27) * co); }
  }
  function ruyBang(g, p, x, y, dai, co) {
    for (const [s, l] of [[-1, 1], [1, .8], [-.35, 1.2]]) {
      g.save(); bong(g, 6, 4, 'rgba(60,60,70,.22)');
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 40 * co, y + dai * l * .3, x - s * 12 * co, y + dai * l * .62, x + s * 28 * co, y + dai * l); g.lineTo(x + s * 38 * co, y + dai * l - 14 * co); g.lineTo(x + s * 44 * co, y + dai * l + 2); g.bezierCurveTo(x + s * 6 * co, y + dai * l * .62, x + s * 58 * co, y + dai * l * .3, x + 12 * co * s, y);
      g.fillStyle = ngang(g, x - 40 * co, x + 40 * co, [[0, p.vai[2]], [.4, p.vai[1]], [.7, p.vai[0]], [1, p.vai[1]]]); g.globalAlpha = .93; g.fill(); g.globalAlpha = 1; tat(g); g.restore();
    }
  }
  function no(g, p, x, y, co) {
    for (const s of [-1, 1]) { g.save(); bong(g, 7, 4, 'rgba(60,60,70,.3)'); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 30 * co, y - 40 * co, x + s * 74 * co, y - 26 * co, x + s * 62 * co, y); g.bezierCurveTo(x + s * 76 * co, y + 28 * co, x + s * 28 * co, y + 30 * co, x, y); g.fillStyle = toa(g, x + s * 36 * co, y - 8 * co, 2, 48 * co, [[0, p.vai[1]], [.6, p.vai[0]], [1, p.vai[2]]]); g.fill(); tat(g); g.beginPath(); g.moveTo(x + s * 8 * co, y - 2); g.quadraticCurveTo(x + s * 36 * co, y - 14 * co, x + s * 56 * co, y - 6 * co); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2 * co; g.stroke(); g.restore(); }
    g.beginPath(); g.ellipse(x, y, 12 * co, 14 * co, 0, 0, TAU); g.fillStyle = toa(g, x - 3, y - 4, 1, 15 * co, [[0, p.vai[1]], [1, p.vai[2]]]); g.fill();
  }

  /* ---------- Mặt tiền thánh đường 900×1300, lòng cửa trong suốt: x 160..740, đỉnh y 390, ngưỡng y 1200 ---------- */
  const CX = 450, CHAN = Math.round(390 + Math.sqrt(BK * BK - LECH * LECH)), NGUONG = 1200;
  function veMat(g, p) {
    const thanDau = () => { g.beginPath(); g.moveTo(62, NGUONG + 8); g.lineTo(62, 520); g.lineTo(CX, 62); g.lineTo(838, 520); g.lineTo(838, NGUONG + 8); g.closePath(); };
    g.save(); bong(g, 26, 14, 'rgba(60,70,80,.38)'); thanDau(); g.fillStyle = p.da[0]; g.fill(); tat(g); thanDau(); g.clip();
    xayDa(g, p, 40, 40, 820, 1180, 40);
    g.fillStyle = ngang(g, 60, 840, [[0, 'rgba(255,250,235,.42)'], [.45, 'rgba(255,250,235,0)'], [1, 'rgba(120,115,120,.16)']]); g.fillRect(0, 0, 900, 1300);
    g.restore();
    // gờ mái dốc: ba lớp chỉ đá và hoa đá bò dọc mái
    const mai = (dy, w, m) => { g.beginPath(); g.moveTo(50, 532 + dy); g.lineTo(CX, 56 + dy); g.lineTo(850, 532 + dy); g.strokeStyle = m; g.lineWidth = w; g.lineJoin = 'miter'; g.stroke(); };
    g.save(); bong(g, 12, 9, 'rgba(90,75,55,.45)'); mai(0, 24, '#ece5d6'); tat(g); g.restore();
    mai(-9, 4, '#fffdf6'); mai(1, 3, 'rgba(150,130,100,.55)'); mai(6, 3, '#fbf7ee'); mai(24, 7, 'rgba(236,229,214,.9)'); mai(29, 2, 'rgba(140,122,96,.55)');
    for (const s of [-1, 1]) for (let t = .08; t < .93; t += .092) {
      const x = CX + s * (400 * (1 - t)), y = 56 + 476 * (1 - t) - 12;
      g.save(); g.translate(x, y); g.rotate(s * .87); bong(g, 5, 4, 'rgba(90,75,55,.4)');
      for (const [a, r] of [[-.7, 9], [.7, 9], [0, 12]]) { g.beginPath(); g.ellipse(Math.sin(a) * 9, -Math.cos(a) * 9 - 4, r * .55, r, a, 0, TAU); g.fillStyle = toa(g, -2, -14, 1, 16, [[0, '#fffdf6'], [1, p.da[3]]]); g.fill(); }
      g.restore();
    }
    thanhGia(g, CX, 0, 70);
    tron(g, CX, 70, 14, doc(g, 56, 84, [[0, '#fffdf6'], [1, p.da[3]]]));
    hoaKinhTron(g, p, CX, 222, 66);
    // hai ô kính nhọn nhỏ hai bên vai
    for (const x of [176, 676]) { khungDa(g, p, x, 372, 48, 468, 11); kinhDung(g, p, x, 372, 48, 468, 13, false); }
    // trụ ốp hai bên, ba bậc thu, chóp nhọn
    for (const [x0, s] of [[0, 1], [808, -1]]) {
      for (const [y0, w, lui] of [[470, 66, 14], [700, 80, 7], [950, 92, 0]]) {
        const x = x0 + (s > 0 ? lui : 0), y1 = y0 === 950 ? NGUONG + 8 : y0 + 260;
        g.save(); bong(g, 14, 8, 'rgba(70,60,50,.4)'); g.fillStyle = p.da[0]; g.fillRect(x, y0, w, y1 - y0); tat(g); g.beginPath(); g.rect(x, y0, w, y1 - y0); g.clip(); xayDa(g, p, x, y0, w, y1 - y0, 36);
        g.fillStyle = ngang(g, x, x + w, [[0, 'rgba(255,252,240,.65)'], [.35, 'rgba(255,252,240,.1)'], [.75, 'rgba(120,108,100,.08)'], [1, 'rgba(100,92,92,.32)']]); g.fillRect(x, y0, w, y1 - y0); g.restore();
        g.save(); bong(g, 8, 6, 'rgba(80,66,50,.4)'); g.beginPath(); g.moveTo(x - 5, y0 + 24); g.lineTo(x + w / 2, y0 - 12); g.lineTo(x + w + 5, y0 + 24); g.lineTo(x + w + 5, y0 + 34); g.lineTo(x - 5, y0 + 34); g.closePath(); g.fillStyle = doc(g, y0 - 12, y0 + 34, [[0, '#fffdf6'], [.8, p.da[2]], [1, p.da[3]]]); g.fill(); tat(g); g.restore();
        // ô khắc lõm trên mặt trụ
        if (y0 > 480) { g.beginPath(); nhon(g, x + w * .28, y0 + 58, w * .44, y0 + 190); g.fillStyle = doc(g, y0 + 58, y0 + 190, [[0, 'rgba(110,94,72,.32)'], [1, 'rgba(110,94,72,.1)']]); g.fill(); g.strokeStyle = 'rgba(255,255,250,.85)'; g.lineWidth = 2; g.stroke(); }
      }
      const cx = x0 + (s > 0 ? 47 : 33);
      g.save(); bong(g, 10, 6); g.fillStyle = ngang(g, cx - 24, cx + 24, [[0, '#fffdf5'], [.55, p.da[0]], [1, '#c9c1b2']]); g.fillRect(cx - 22, 370, 44, 102);
      g.beginPath(); g.moveTo(cx - 30, 376); g.lineTo(cx, 218); g.lineTo(cx + 30, 376); g.closePath(); g.fillStyle = ngang(g, cx - 30, cx + 30, [[0, '#fffdf5'], [.5, p.da[2]], [.52, p.da[3]], [1, '#c3baa8']]); g.fill(); tat(g); g.restore();
      for (let t = .2; t < .9; t += .17) for (const k of [-1, 1]) tron(g, cx + k * 30 * t, 218 + 158 * t, 5.5, toa(g, cx + k * 30 * t - 2, 216 + 158 * t, 1, 7, [[0, '#fffdf6'], [1, p.da[3]]]));
      g.beginPath(); nhon(g, cx - 10, 392, 20, 458); g.fillStyle = 'rgba(105,92,76,.42)'; g.fill(); g.strokeStyle = '#fffdf6'; g.lineWidth = 2; g.stroke();
      thanhGia(g, cx, 176, 40);
      g.fillStyle = '#fbf7ee'; g.fillRect(cx - 32, 368, 64, 10);
    }
    // cửa vòm: bốn lớp cuốn lùi sâu
    const lop = [[96, '#f6f1e6', '#d8d0bf'], [72, '#e5ddcc', '#b9ae9a'], [50, '#fbf8f0', '#ddd5c5'], [26, '#e0d8c6', '#ab9f8a']];
    lop.forEach(([o, s, t], i) => {
      g.save(); g.beginPath(); vom(g, CX, CHAN, NGUONG, o); bong(g, 14, 7, 'rgba(80,66,48,.5)'); g.fillStyle = doc(g, dinhVom(CHAN, o), NGUONG, [[0, s], [.55, s], [1, t]]); g.fill(); tat(g); g.restore();
      for (const [d, m, w] of [[-2, '#fffef9', 3], [-8, 'rgba(135,116,90,.42)', 2], [-15, 'rgba(255,255,250,.8)', 2.4]]) { g.beginPath(); vom(g, CX, CHAN, NGUONG, o + d, false); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
      // mạch đá cuốn toả tâm
      const r = BK + o, a = Math.acos(LECH / r);
      for (const [tx, a0, a1] of [[CX + LECH, Math.PI, Math.PI + a], [CX - LECH, TAU - a, TAU]]) for (let k = 1; k < 11; k++) { const q = a0 + (a1 - a0) * (k + (i % 2) * .5) / 11.5; g.strokeStyle = 'rgba(130,112,86,.45)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(tx + Math.cos(q) * (r - 26), CHAN + Math.sin(q) * (r - 26)); g.lineTo(tx + Math.cos(q) * r, CHAN + Math.sin(q) * r); g.stroke(); }
      // hàng hạt tròn và lá khắc
      if (i % 2 === 0) for (const [tx, a0, a1] of [[CX + LECH, Math.PI, Math.PI + a], [CX - LECH, TAU - a, TAU]]) for (let k = 0; k <= 34; k++) {
        const q = a0 + (a1 - a0) * k / 34, x = tx + Math.cos(q) * (r - 12), y = CHAN + Math.sin(q) * (r - 12);
        if (i === 0) { g.save(); g.translate(x, y); g.rotate(q + 1.1); g.beginPath(); g.ellipse(0, 0, 8, 3.8, 0, 0, TAU); g.fillStyle = 'rgba(255,253,244,.95)'; bong(g, 2, 2, 'rgba(110,92,68,.5)'); g.fill(); tat(g); g.restore(); }
        else { bong(g, 2, 2, 'rgba(100,84,62,.55)'); tron(g, x, y, 3.6, '#fffaf0'); tat(g); }
      }
    });
    // cột nhỏ đỡ cuốn: thân tròn, đầu cột chạm lá, chân cột
    for (const s of [-1, 1]) lop.forEach(([o], i) => {
      const x = CX + s * (NUA + o - 12), w = 17;
      g.save(); bong(g, 9, 3, 'rgba(70,56,40,.5)', s * -3);
      g.fillStyle = ngang(g, x - w / 2, x + w / 2, [[0, '#a89c87'], [.28, '#fffdf6'], [.55, '#eee7d8'], [1, '#a99d89']]); g.fillRect(x - w / 2, CHAN, w, NGUONG - CHAN); tat(g); g.restore();
      for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(150,140,125,${rnd(.1, .3)})`; g.lineWidth = .8; const yy = rnd(CHAN, NGUONG - 30), xx = x + rnd(-w / 2, w / 2); g.beginPath(); g.moveTo(xx, yy); g.bezierCurveTo(xx + rnd(-5, 5), yy + 9, xx + rnd(-5, 5), yy + 18, xx + rnd(-4, 4), yy + rnd(20, 34)); g.stroke(); }
      g.save(); bong(g, 7, 5, 'rgba(70,56,40,.5)'); g.beginPath(); g.moveTo(x - w / 2, CHAN + 28); g.quadraticCurveTo(x - w / 2 - 2, CHAN + 8, x - 15, CHAN - 4); g.lineTo(x + 15, CHAN - 4); g.quadraticCurveTo(x + w / 2 + 2, CHAN + 8, x + w / 2, CHAN + 28); g.closePath(); g.fillStyle = doc(g, CHAN - 4, CHAN + 28, [[0, '#fffdf5'], [1, '#d4cbb8']]); g.fill(); tat(g);
      for (const [dx, a] of [[-8, -.45], [0, 0], [8, .45]]) { g.beginPath(); g.ellipse(x + dx, CHAN + 11, 3.6, 12, a, 0, TAU); g.fillStyle = '#fffdf6'; bong(g, 2, 1, 'rgba(100,84,60,.6)'); g.fill(); tat(g); }
      g.fillStyle = vang(g, x - 16, CHAN - 11, x + 16, CHAN - 3); g.fillRect(x - 16, CHAN - 11, 32, 6); g.fillStyle = '#eee7d8'; g.fillRect(x - w / 2 - 2, CHAN + 28, w + 4, 5); g.restore();
      g.save(); bong(g, 6, 4); for (const [h, y] of [[8, NGUONG - 38], [12, NGUONG - 28], [16, NGUONG - 14]]) { g.beginPath(); g.roundRect(x - w / 2 - (y - NGUONG + 44) / 7, y, w + (y - NGUONG + 44) / 3.5, h, 4); g.fillStyle = doc(g, y, y + h, [[0, '#fffcf3'], [1, '#c6bca8']]); g.fill(); } g.restore();
    });
    // viền vàng ôm lòng cửa
    g.beginPath(); vom(g, CX, CHAN, NGUONG, 4, false); g.strokeStyle = vang(g, 160, 390, 740, 1200); g.lineWidth = 8; g.stroke();
    g.beginPath(); vom(g, CX, CHAN, NGUONG, 7, false); g.strokeStyle = 'rgba(255,252,232,.9)'; g.lineWidth = 1.4; g.stroke();
    // khoét lòng cửa
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); vom(g, CX, CHAN, NGUONG); g.fillStyle = '#000'; g.fill(); g.restore();
    // ba bậc thềm
    for (const [y, h, thut] of [[NGUONG, 30, 56], [NGUONG + 30, 32, 30], [NGUONG + 62, 34, 4]]) {
      g.save(); bong(g, 12, 8, 'rgba(70,66,66,.38)'); g.beginPath(); g.roundRect(thut, y, 900 - thut * 2, h, 4); g.fillStyle = doc(g, y, y + h, [[0, '#fffefa'], [.3, '#f6f1e6'], [.38, p.da[0]], [1, '#cdc4b2']]); g.fill(); tat(g); g.clip();
      for (let i = 0; i < 520; i++) tron(g, rnd(900), y + rnd(h), rnd(.4, 1.5), chon(['rgba(130,112,88,.25)', 'rgba(255,255,255,.7)']));
      for (let x = thut + rnd(60, 130); x < 900 - thut; x += rnd(90, 170)) { g.fillStyle = 'rgba(135,118,92,.4)'; g.fillRect(x, y + 10, 1.5, h); } g.restore();
    }
    // dải hoa leo lệch bên trái, cụm nhỏ bên phải, hoa dồn hai chân cửa
    const diem = (s, tu, den, n) => Array.from({ length: n }, (_, i) => {
      const t = tu + (den - tu) * i / (n - 1), dai = NGUONG - CHAN, cung = (BK + 62) * (Math.acos(LECH / (BK + 62))), L = t * (dai + cung);
      if (L < dai) return [CX + s * (NUA + 66), NGUONG - L];
      const q = (L - dai) / (BK + 62);
      return [CX - s * LECH + s * Math.cos(q) * (BK + 62), CHAN - Math.sin(q) * (BK + 62)];
    });
    for (const [s, tu, den, n, co] of [[-1, .36, .9, 17, 1], [1, .4, .64, 7, .8]]) {
      const ds = diem(s, tu, den, n);
      ds.forEach(([x, y], i) => { const t = 1 - Math.abs(i / (n - 1) - .62) * 1.2; bachDan(g, p, x + rnd(-8, 8), y + rnd(-8, 8), rnd(TAU), rnd(40, 74) * co, .8); for (let k = 0; k < 3; k++) la(g, p, x + rnd(-14, 14), y + rnd(-14, 14), rnd(TAU), rnd(26, 52) * co * (.5 + t * .6)); });
      ds.forEach(([x, y], i) => { const t = Math.max(.15, 1 - Math.abs(i / (n - 1) - .62) * 1.5); if (i % 2 === 0) phan(g, x + rnd(-20, 20), y + rnd(-20, 20), 8, 20); if (i % 3 === 1) tuCau(g, p, x + rnd(-8, 8), y + rnd(-8, 8), (17 + 14 * t) * co); hong(g, p, x + rnd(-14, 14), y + rnd(-14, 14), (10 + 20 * t) * co * rnd(.8, 1.15)); if (i % 5 === 3) hue(g, p, x + rnd(-14, 14), y + rnd(-14, 14), 30 * co, rnd(TAU)); });
      const m = ds[Math.round((n - 1) * .62)]; ruyBang(g, p, m[0] + s * 12, m[1] + 24, 150 * co, co); hue(g, p, m[0] - 6, m[1] - 8, 44 * co, rnd(TAU)); hong(g, p, m[0] + s * 8, m[1] + 22, 31 * co);
    }
    // chậu hoa đá và hoa trắng dưới thềm
    for (const s of [-1, 1]) {
      const x = CX + s * 346;
      g.save(); bong(g, 12, 8, 'rgba(60,55,50,.45)');
      g.beginPath(); g.moveTo(x - 62, 1150); g.bezierCurveTo(x - 58, 1206, x - 28, 1214, x - 22, 1222); g.lineTo(x - 34, 1262); g.lineTo(x + 34, 1262); g.lineTo(x + 22, 1222); g.bezierCurveTo(x + 28, 1214, x + 58, 1206, x + 62, 1150); g.closePath(); g.fillStyle = ngang(g, x - 62, x + 62, [[0, '#d8d0c0'], [.3, '#fffdf6'], [.65, '#ece5d5'], [1, '#b6ac99']]); g.fill(); tat(g);
      for (let k = -4; k <= 4; k++) { g.strokeStyle = 'rgba(140,124,98,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + k * 13, 1164); g.quadraticCurveTo(x + k * 11, 1196, x + k * 5, 1214); g.stroke(); }
      g.fillStyle = vang(g, x - 66, 1150, x + 66, 1160); g.fillRect(x - 66, 1148, 132, 9); g.restore();
      for (let i = 0; i < 9; i++) bachDan(g, p, x + rnd(-20, 20), 1130, -Math.PI / 2 + rnd(-1.5, 1.5), rnd(74, 120));
      for (let i = 0; i < 5; i++) phan(g, x + rnd(-64, 64), 1100 + rnd(-52, 34), 14, 24);
      cum(g, p, x, 1118, 1.02); hue(g, p, x - s * 34, 1062, 40, rnd(TAU)); hong(g, p, x + s * 18, 1052, 24); tuCau(g, p, x - s * 50, 1142, 30); hong(g, p, x + s * 46, 1146, 28);
      for (let i = 0; i < 5; i++) la(g, p, x - s * rnd(50, 80), 1252 + rnd(-8, 12), rnd(TAU), rnd(26, 44));
      hong(g, p, x - s * 72, 1254, 23); hong(g, p, x - s * 108, 1272, 14); phan(g, x - s * 80, 1238, 10, 22);
    }
    // cánh hoa vương trên thềm
    for (let i = 0; i < 90; i++) { const x = rnd(110, 790), y = rnd(1208, 1292); g.save(); g.translate(x, y); g.rotate(rnd(TAU)); bong(g, 3, 2, 'rgba(80,75,70,.3)'); g.beginPath(); g.ellipse(0, 0, rnd(5, 10), rnd(2.6, 5), 0, 0, TAU); g.fillStyle = chon([p.hoa[0][1], p.hoa[1][0], '#ffffff', p.tu[0][1]]); g.fill(); g.restore(); }
  }

  /* ---------- Hai cánh cửa gỗ 580×810 (cắt đôi bằng CSS) ---------- */
  function veCua(g, p) {
    const W = 580, H = 810, chan = CHAN - 390;
    g.save(); g.beginPath(); vom(g, 290, chan, H); g.clip();
    g.fillStyle = p.go[1]; g.fillRect(0, 0, W, H);
    // ván dọc, thớ gỗ, mắt gỗ
    for (let i = 0; i < 12; i++) { const x = i * W / 12; g.fillStyle = ngang(g, x, x + W / 12, [[0, p.go[3]], [.09, p.go[0]], [.55, p.go[1]], [.92, p.go[1]], [1, p.go[2]]]); g.fillRect(x, 0, W / 12, H); g.fillStyle = `rgba(0,0,0,${rnd(0, .06)})`; g.fillRect(x, 0, W / 12, H); }
    for (let i = 0; i < 1900; i++) { const x = rnd(W), y = rnd(-60, H), l = rnd(18, 120); g.strokeStyle = rnd() < .6 ? p.do + rnd(.08, p.son ? .16 : .34) + ')' : `rgba(255,236,206,${rnd(.1, .28)})`; g.lineWidth = rnd(.5, 1.5); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + rnd(-4, 4), y + l * .3, x + rnd(-4, 4), y + l * .7, x + rnd(-2, 2), y + l); g.stroke(); }
    for (let i = 0; i < 14; i++) { const x = rnd(W), y = rnd(H); for (let k = 1; k < 6; k++) { g.beginPath(); g.ellipse(x, y, k * 1.3, k * 4.2, 0, 0, TAU); g.strokeStyle = p.do + (p.son ? .09 : .2) + ')'; g.lineWidth = .9; g.stroke(); } }
    // khung đố: ô vòm trên, ô tròn giữa, ô chữ nhật dưới
    const o = (duong, sau = 1) => {
      g.save(); duong(); bong(g, 9, 5, p.do + '.7)'); g.strokeStyle = p.go[2]; g.lineWidth = 15 * sau; g.stroke(); tat(g); g.restore();
      duong(); g.strokeStyle = p.go[0]; g.lineWidth = 9 * sau; g.stroke();
      g.save(); g.translate(-1.6, -2); duong(); g.strokeStyle = p.go[3]; g.lineWidth = 2.4; g.stroke(); g.restore();
      g.save(); g.translate(2, 2.4); duong(); g.strokeStyle = p.do + '.6)'; g.lineWidth = 1.6; g.stroke(); g.restore();
      duong(); g.strokeStyle = vang(g, 0, 0, W, H); g.lineWidth = 1.6; g.stroke();
    };
    for (const s of [-1, 1]) {
      const cx = 290 + s * 142;
      const ongTren = () => { g.beginPath(); if (s < 0) { g.moveTo(62, 480); g.lineTo(62, 406); g.bezierCurveTo(66, 270, 150, 158, 254, 96); g.lineTo(254, 480); g.closePath(); } else { g.moveTo(518, 480); g.lineTo(518, 406); g.bezierCurveTo(514, 270, 430, 158, 326, 96); g.lineTo(326, 480); g.closePath(); } };
      o(ongTren);
      // chạm trong ô trên: thanh giá bốn lá và dây lá cuốn
      const kx = cx + s * -6;
      g.save(); g.strokeStyle = p.go[3]; g.lineWidth = 3.4; g.lineCap = 'round';
      for (const m of [-1, 1]) { g.beginPath(); g.moveTo(kx, 466); g.bezierCurveTo(kx + m * 62, 440, kx - m * 8, 382, kx + m * 40, 362); g.bezierCurveTo(kx + m * 60, 352, kx + m * 60, 386, kx + m * 40, 382); bong(g, 3, 3, p.do + '.75)'); g.stroke(); tat(g); for (const [t, y] of [[34, 446], [18, 412], [24, 382]]) { g.beginPath(); g.ellipse(kx + m * t, y, 13, 5.4, m * -.7, 0, TAU); g.fillStyle = doc(g, y - 6, y + 6, [[0, p.go[3]], [1, p.go[1]]]); bong(g, 3, 3, p.do + '.75)'); g.fill(); tat(g); } }
      g.restore();
      const bonLa = (x, y, r) => { g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 - Math.PI / 2; g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .82, a - 1.95, a + 1.95); } g.closePath(); };
      o(() => bonLa(kx, 290, 27), .7);
      thanhGia(g, kx, 264, 52);
      o(() => { g.beginPath(); g.arc(cx, 566, 58, 0, TAU); });
      o(() => bonLa(cx, 566, 22), .55);
      tron(g, cx, 566, 11, vang(g, cx - 11, 555, cx + 11, 577));
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .39; tron(g, cx + Math.cos(a) * 44, 566 + Math.sin(a) * 44, 3.4, vang(g, cx - 40, 530, cx + 40, 600)); }
      o(() => { g.beginPath(); g.rect(cx - 82, 654, 164, 122); });
      o(() => { g.beginPath(); g.moveTo(cx, 670); g.lineTo(cx + 62, 715); g.lineTo(cx, 760); g.lineTo(cx - 62, 715); g.closePath(); }, .7);
      for (const [x, y] of [[cx, 715], [cx - 64, 672], [cx + 64, 672], [cx - 64, 758], [cx + 64, 758]]) { bong(g, 3, 2, p.do + '.7)'); tron(g, x, y, x === cx ? 9 : 5, vang(g, x - 8, y - 8, x + 8, y + 8)); tat(g); }
    }
    // bản lề đồng uốn lá
    for (const [x0, s] of [[0, 1], [W, -1]]) for (const y of [438, 632, 790]) {
      g.save(); g.translate(x0, y); g.scale(s, 1); bong(g, 5, 4, p.do + '.7)');
      g.strokeStyle = vang(g, 0, -24, 150, 24); g.lineCap = 'round';
      g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(122, 0); g.stroke();
      g.lineWidth = 4.4; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(66, 0); g.bezierCurveTo(96, 0, 106, m * 14, 94, m * 21); g.bezierCurveTo(82, m * 25, 80, m * 11, 91, m * 12); g.stroke(); g.beginPath(); g.moveTo(112, 0); g.quadraticCurveTo(128, m * 2, 134, m * 13); g.stroke(); }
      g.beginPath(); g.moveTo(120, -9); g.lineTo(148, 0); g.lineTo(120, 9); g.closePath(); g.fillStyle = vang(g, 120, -9, 148, 9); g.fill(); tat(g);
      for (let x = 8; x < 66; x += 18) tron(g, x, 0, 2.6, '#fff6d4'); g.restore();
    }
    // đinh đồng chạy quanh mép
    for (let t = 0; t <= 1; t += .02) { const r = BK - 16, a = Math.acos(LECH / (BK - 4)) - .012; for (const [tx, q] of [[290 + LECH, Math.PI + a * t], [290 - LECH, TAU - a * t]]) { bong(g, 2, 2, p.do + '.7)'); tron(g, tx + Math.cos(q) * r, chan + Math.sin(q) * r, 3.4, vang(g, 0, 0, W, H)); tat(g); } }
    for (let y = chan + 22; y < H; y += 24) for (const x of [16, W - 16]) { bong(g, 2, 2, p.do + '.7)'); tron(g, x, y, 3.4, vang(g, x - 4, y - 4, x + 4, y + 4)); tat(g); }
    // khe giữa hai cánh
    g.fillStyle = ngang(g, 272, 308, [[0, 'rgba(0,0,0,0)'], [.46, p.do + '.5)'], [.5, 'rgba(35,22,10,.9)'], [.54, 'rgba(255,240,214,.55)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(272, 0, 36, H);
    // vòng hoa cưới ghép từ hai cánh, nơ buông
    const R = 64, wx = 290, wy = 404;
    for (let k = 0; k < 56; k++) { const a = k / 56 * TAU, x = wx + Math.cos(a) * R, y = wy + Math.sin(a) * R; la(g, p, x, y, a + 1.57 + rnd(-.7, .7), rnd(18, 34)); if (k % 4 === 0) bachDan(g, p, x, y, a + 1.7, rnd(30, 44), .6); }
    ruyBang(g, p, wx - 8, wy + R, 128, .9); ruyBang(g, p, wx + 8, wy + R, 112, .8);
    for (const [a, r] of [[1.35, 25], [1.9, 19], [2.35, 13], [.8, 16], [.35, 12], [3.7, 18], [4.15, 12], [5.5, 11], [-.35, 10]]) { const x = wx + Math.cos(a) * R, y = wy + Math.sin(a) * R; phan(g, x, y, 7, 18); hong(g, p, x, y, r); }
    hue(g, p, wx - 40, wy + 52, 23, .4); tuCau(g, p, wx + 46, wy + 46, 15);
    no(g, p, wx, wy + R + 4, .6);
    // tay nắm vòng đồng
    for (const s of [-1, 1]) { const x = 290 + s * 28, y = 536; bong(g, 5, 4, p.do + '.7)'); tron(g, x, y, 12, vang(g, x - 12, y - 12, x + 12, y + 12)); g.beginPath(); g.arc(x, y + 20, 17, 0, TAU); g.strokeStyle = vang(g, x - 18, y, x + 18, y + 40); g.lineWidth = 5.5; g.stroke(); tat(g); tron(g, x - 3, y - 4, 3, '#fff9e0'); }
    // đổ bóng theo cuốn cửa
    g.beginPath(); vom(g, 290, chan, H + 40, 0, false); g.save(); bong(g, 34, 8, 'rgba(25,15,5,.72)'); g.strokeStyle = 'rgba(25,15,5,.65)'; g.lineWidth = 7; g.stroke(); g.restore();
    g.fillStyle = doc(g, 0, H, [[0, 'rgba(255,248,230,.14)'], [.7, 'rgba(255,248,230,0)'], [1, 'rgba(30,20,10,.18)']]); g.fillRect(0, 0, W, H);
    g.restore();
  }

  /* ---------- Trời, vườn xa, sân lát đá ---------- */
  function may(g, W, y0, y1, n) {
    for (let c = 0; c < n; c++) { const cx = rnd(-80, W + 80), cy = rnd(y0, y1), dai = rnd(60, 220); for (let k = 0; k < 24; k++) { const x = cx + rnd(-dai, dai), y = cy + rnd(-12, 10) - Math.cos((x - cx) / dai * 1.5) * rnd(26); g.save(); g.translate(x, y); g.scale(rnd(1.5, 3), 1); const r = rnd(12, 30); tron(g, 0, 0, r, toa(g, 0, 0, 0, r, [[0, `rgba(255,255,255,${rnd(.12, .34)})`], [1, 'rgba(255,255,255,0)']])); g.restore(); } }
  }
  function veTroi(g, p, W, H) {
    g.fillStyle = doc(g, 0, H, p.troi); g.fillRect(0, 0, W, H);
    g.save(); g.translate(W * .5, H * .54);
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + rnd(-.06, .06), w = rnd(.016, .045); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, W * .8, a - w, a + w); g.fillStyle = toa(g, 0, 0, 60, W * .7, [[0, 'rgba(255,252,236,.34)'], [1, 'rgba(255,252,236,0)']]); g.fill(); }
    g.restore();
    g.fillStyle = toa(g, W * .5, H * .56, 30, W * .5, [[0, 'rgba(255,250,232,.9)'], [.45, 'rgba(255,246,222,.35)'], [1, 'rgba(255,246,222,0)']]); g.fillRect(0, 0, W, H);
    may(g, W, H * .06, H * .72, 36);
    may(g, W, H * .8, H, 16);
    for (let i = 0; i < 90; i++) { const x = rnd(W), y = rnd(H), r = rnd(2, 9); tron(g, x, y, r, toa(g, x, y, 0, r, [[0, `rgba(255,252,234,${rnd(.4, .85)})`], [1, 'rgba(255,252,234,0)']])); }
  }
  // Vườn xa và sân lát đá trước cửa: trong suốt phía trên, chân trời ở y = 190, tan dần ở đáy
  // Vẽ cả lớp ra tấm nháp rồi làm mờ một lần cho nhanh
  const mo = (g, W, H, muc, a, ve) => { const [c, h] = tam(W, H); ve(h); g.save(); g.filter = `blur(${muc}px)`; g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); };
  function veSan(g, p, W, H) {
    const CT = 190;
    const tanCay = (y, n, r0, r1, a, m) => mo(g, W, CT + 90, m, a, h => { for (let i = 0; i < n; i++) { const x = rnd(W), r = rnd(r0, r1); for (let k = 0; k < 13; k++) tron(h, x + rnd(-r, r), y + rnd(-r * .8, r * .5), r * rnd(.35, .62), chon([p.la[1], p.la[2], p.la[3]])); } });
    tanCay(CT - 42, 90, 26, 54, .6, 4);
    mo(g, W, CT + 20, 1.8, .7, h => { for (let i = 0; i < 46; i++) { const x = rnd(W), cao = rnd(80, 170), w = cao * .135; h.beginPath(); h.moveTo(x, CT - cao); h.bezierCurveTo(x + w * 1.2, CT - cao * .66, x + w, CT - cao * .1, x, CT); h.bezierCurveTo(x - w, CT - cao * .1, x - w * 1.2, CT - cao * .66, x, CT - cao); h.fillStyle = ngang(h, x - w, x + w, [[0, p.la[2]], [1, p.la[0]]]); h.fill(); } });
    tanCay(CT - 4, 130, 16, 34, .9, 1.5);
    for (let i = 0; i < 1600; i++) { const x = rnd(W), y = CT + rnd(-26, 10); tron(g, x, y, rnd(1.4, 4), chon(['rgba(255,255,255,.95)', p.hoa[1][0], p.tu[0][1]])); }
    g.fillStyle = doc(g, CT + 6, H, [[0, '#e6e0d2'], [.35, '#f4efe4'], [1, '#e8e1d1']]); g.fillRect(0, CT + 8, W, H);
    let y = CT + 8, h = 8;
    while (y < H) { g.fillStyle = 'rgba(145,128,102,.32)'; g.fillRect(0, y, W, 1.4); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, y + 2, W, 1.2); y += h; h *= 1.28; }
    for (let k = -40; k <= 40; k++) { g.strokeStyle = 'rgba(145,128,102,.25)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(W / 2 + k * 52, CT + 8); g.lineTo(W / 2 + k * 165, H); g.stroke(); }
    for (let i = 0; i < 9000; i++) { const yy = rnd(CT + 8, H); tron(g, rnd(W), yy, rnd(.4, 1.8), chon(['rgba(140,122,96,.17)', 'rgba(255,255,255,.65)'])); }
    g.beginPath(); g.moveTo(W / 2 - 100, CT + 8); g.lineTo(W / 2 + 100, CT + 8); g.lineTo(W / 2 + 250, H); g.lineTo(W / 2 - 250, H); g.closePath(); g.fillStyle = ngang(g, W / 2 - 250, W / 2 + 250, [[0, 'rgba(255,255,255,.75)'], [.5, '#ffffff'], [1, 'rgba(255,255,255,.75)']]); g.fill(); g.strokeStyle = 'rgba(196,164,100,.85)'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 800; i++) { const t = rnd(), yy = CT + 14 + t * (H - CT - 20), rong = 120 + t * 270, x = W / 2 + (rnd() < .75 ? (rnd() < .5 ? -1 : 1) * rnd(rong * .6, rong * 1.4) : rnd(-rong, rong)); g.save(); g.translate(x, yy); g.rotate(rnd(TAU)); bong(g, 3, 2, 'rgba(90,85,80,.28)'); g.beginPath(); g.ellipse(0, 0, 3 + t * 6, 1.6 + t * 3, 0, 0, TAU); g.fillStyle = chon(['#ffffff', p.hoa[0][0], p.hoa[1][0], p.tu[0][0]]); g.fill(); g.restore(); }
    for (const s of [-1, 1]) for (const [dx, t, co] of [[330, .1, .3], [430, .38, .48], [600, .72, .68], [900, .2, .4], [1250, .5, .56], [1500, .12, .32]]) cum(g, p, W / 2 + s * dx, CT + 10 + t * (H - CT), co);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = doc(g, H - 150, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); g.fillRect(0, H - 150, W, 150); g.globalCompositeOperation = 'source-over';
  }

  /* ---------- Lòng nhà thờ nhìn dọc lối đi ---------- */
  function veLong(g, p) {
    const W = 1000, H = 1400, VX = 500, VY = 770;
    g.fillStyle = doc(g, 0, H, [[0, p.kinh[1]], [.14, '#cfc8b9'], [.4, '#efe9dc'], [.6, '#fffaf0'], [1, '#d3c9b5']]); g.fillRect(0, 0, W, H);
    xayDa(g, p, 0, 190, W, 720, 30); g.fillStyle = doc(g, 190, 520, [[0, 'rgba(80,90,110,.42)'], [1, 'rgba(80,90,110,0)']]); g.fillRect(0, 0, W, 520);
    // cung thánh cuối nhà thờ: ba cửa kính cao toả sáng
    const k0 = .2;
    g.fillStyle = '#efe9dc'; g.fillRect(VX - 150, VY - 420, 300, 560);
    xayDa(g, p, VX - 150, VY - 420, 300, 560, 20);
    for (const [x, y, w, h] of [[VX - 112, 450, 54, 330], [VX - 40, 396, 80, 384], [VX + 58, 450, 54, 330]]) { khungDa(g, p, x, y, w, y + h, 9); kinhDung(g, p, x, y, w, y + h, 12, w > 60); }
    g.fillStyle = toa(g, VX, 620, 20, 380, [[0, 'rgba(255,246,214,.6)'], [.35, 'rgba(255,240,205,.24)'], [1, 'rgba(255,240,205,0)']]); g.fillRect(0, 200, W, 900);
    // sàn
    g.save(); g.beginPath(); g.moveTo(VX - 160, 900); g.lineTo(VX + 160, 900); g.lineTo(W + 500, H); g.lineTo(-500, H); g.closePath(); g.clip();
    g.fillStyle = doc(g, 900, H, [[0, '#f6f0e0'], [1, '#cbbfa8']]); g.fillRect(0, 900, W, 500);
    let y = 900, h = 7, n = 0;
    while (y < H) { for (let i = -16; i < 16; i++) if ((i + n) & 1) { const a = i / 6.4, b = (i + 1) / 6.4, k = (y - VY) / (900 - VY), k2 = (y + h - VY) / (900 - VY); g.beginPath(); g.moveTo(VX + a * 160 * k, y); g.lineTo(VX + b * 160 * k, y); g.lineTo(VX + b * 160 * k2, y + h); g.lineTo(VX + a * 160 * k2, y + h); g.closePath(); g.fillStyle = 'rgba(160,146,122,.28)'; g.fill(); } y += h; h *= 1.22; n++; }
    g.restore();
    // thảm lối đi
    g.beginPath(); g.moveTo(VX - 42, 900); g.lineTo(VX + 42, 900); g.lineTo(VX + 230, H); g.lineTo(VX - 230, H); g.closePath(); g.fillStyle = doc(g, 900, H, [[0, '#fffdf6'], [1, '#ffffff']]); g.fill(); g.strokeStyle = vang(g, 270, 900, 730, H); g.lineWidth = 4; g.stroke();
    // các nhịp cột và vòm, xa trước gần sau
    for (let i = 6; i >= 1; i--) {
      const s = 1.32 ** (6 - i) * k0 * 1.55, nua = 560 * s + 20, chan = VY - 360 * s, day = VY + 130 + 560 * (s - .31), dinh = VY - 900 * s - 40, w = 150 * s;
      // vòm gân ngang
      g.save(); bong(g, 20 * s, 10 * s, 'rgba(90,76,58,.45)');
      g.beginPath(); g.moveTo(VX - nua, chan); g.quadraticCurveTo(VX - nua * .92, dinh + (chan - dinh) * .24, VX, dinh); g.quadraticCurveTo(VX + nua * .92, dinh + (chan - dinh) * .24, VX + nua, chan);
      g.strokeStyle = '#e9e2d2'; g.lineWidth = w * .62; g.stroke(); tat(g);
      g.strokeStyle = '#fffcf3'; g.lineWidth = w * .2; g.stroke(); g.strokeStyle = 'rgba(184,150,86,.8)'; g.lineWidth = Math.max(1, w * .045); g.stroke(); g.restore();
      // cửa sổ kính giữa hai cột
      for (const m of [-1, 1]) { const x = VX + m * (nua + w * 1.05) - w * .42, y0 = chan - w * .6; if (x > -w && x < W) { khungDa(g, p, x, y0, w * .84, y0 + w * 3.3, w * .13); kinhDung(g, p, x, y0, w * .84, y0 + w * 3.3, Math.max(6, w * .17), false); } }
      for (const m of [-1, 1]) {
        const x = VX + m * nua;
        g.save(); bong(g, 24 * s, 6 * s, 'rgba(80,66,50,.5)', m * -8 * s);
        g.fillStyle = ngang(g, x - w / 2, x + w / 2, [[0, '#b9ae99'], [.3, '#fffdf5'], [.55, '#ece5d5'], [1, '#ada18c']]); g.fillRect(x - w * .34, chan, w * .68, day - chan); tat(g); g.restore();
        for (const d of [-.17, .02, .19]) { g.fillStyle = 'rgba(140,124,100,.3)'; g.fillRect(x + w * d, chan, Math.max(1, w * .02), day - chan); g.fillStyle = 'rgba(255,255,250,.8)'; g.fillRect(x + w * d + w * .025, chan, Math.max(1, w * .018), day - chan); }
        for (const [yy, hh, ww] of [[chan - w * .2, w * .22, .98], [chan, w * .13, .84], [day - w * .26, w * .26, .94]]) { g.fillStyle = doc(g, yy, yy + hh, [[0, '#fffdf6'], [1, '#bfb49e']]); g.fillRect(x - w * ww / 2, yy, w * ww, hh); }
        g.fillStyle = vang(g, x - w / 2, chan, x + w / 2, chan); g.fillRect(x - w * .46, chan + w * .1, w * .92, Math.max(1, w * .05));
      }
      // ghế gỗ và bó hoa đầu ghế
      if (i <= 5) for (const m of [-1, 1]) {
        const x0 = VX + m * 330 * s, yg = VY + 130 + 560 * (s - .31), cao = 190 * s, dai = 320 * s;
        g.save(); bong(g, 14 * s, 10 * s, 'rgba(70,50,30,.45)');
        g.fillStyle = doc(g, yg - cao, yg, [[0, p.go[3]], [.1, p.go[0]], [1, p.go[1]]]); g.beginPath(); g.roundRect(m > 0 ? x0 : x0 - dai, yg - cao * .72, dai, cao * .72, 5 * s); g.fill(); tat(g); g.restore();
        for (let k = 1; k < 5; k++) { g.fillStyle = p.do + '.2)'; g.fillRect(m > 0 ? x0 : x0 - dai, yg - cao * .72 + k * cao * .13, dai, Math.max(1, 3 * s)); }
        g.fillStyle = ngang(g, x0 - 20 * s, x0 + 20 * s, [[0, p.go[3]], [1, p.go[2]]]); g.beginPath(); g.roundRect(x0 - 18 * s, yg - cao * .9, 36 * s, cao * .9 + 8 * s, 12 * s); g.fill();
        ruyBang(g, p, x0, yg - cao * .72, 150 * s, s * 1.3);
        cum(g, p, x0, yg - cao * .76, s * .86);
      }
    }
    // luồng sáng màu rọi xiên
    const [cs, hs] = tam(W, H);
    for (let i = 0; i < 12; i++) { const m = i % 2 ? 1 : -1, x = VX + m * rnd(250, 520), y0 = rnd(240, 620); hs.beginPath(); hs.moveTo(x, y0); hs.lineTo(x + m * -26, y0 - 40); hs.lineTo(x - m * rnd(330, 600), y0 + rnd(520, 800)); hs.lineTo(x - m * rnd(210, 300), y0 + rnd(640, 860)); hs.closePath(); const mau = chon(p.kinh.slice(1, 6)); const q = hs.createLinearGradient(x, y0, x - m * 420, y0 + 700); q.addColorStop(0, mau + 'ee'); q.addColorStop(1, mau + '00'); hs.fillStyle = q; hs.fill(); }
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .42; g.filter = 'blur(12px)'; g.drawImage(cs, 0, 0); g.restore();
    for (let i = 0; i < 300; i++) { const t = rnd(), yy = 906 + t * 490, rong = 48 + t * 200; g.save(); g.translate(VX + rnd(-rong, rong), yy); g.rotate(rnd(TAU)); bong(g, 3, 2, 'rgba(110,100,90,.35)'); g.beginPath(); g.ellipse(0, 0, 2.5 + t * 7, 1.4 + t * 3.4, 0, 0, TAU); g.fillStyle = chon([p.hoa[1][0], p.tu[0][0], p.hoa[0][2]]); g.fill(); g.restore(); }
    for (let i = 0; i < 140; i++) { const x = rnd(W), yy = rnd(200, 1100), r = rnd(1, 3.4); tron(g, x, yy, r * 3, toa(g, x, yy, 0, r * 3, [[0, 'rgba(255,250,224,.85)'], [1, 'rgba(255,250,224,0)']])); }
    g.fillStyle = toa(g, VX, 720, 260, 940, [[0, 'rgba(60,55,50,0)'], [1, 'rgba(70,62,52,.28)']]); g.fillRect(0, 0, W, H);
  }

  /* ---------- Chuông, bồ câu, nhẫn ---------- */
  function veChuong(g, p) {
    const x = 120;
    g.strokeStyle = vang(g, x - 20, 20, x + 20, 80); g.lineWidth = 4; g.beginPath(); g.ellipse(x, 56, 12, 24, 0, 0, TAU); g.stroke();
    ruyBang(g, p, x, 78, 190, .95);
    // quả lắc
    g.strokeStyle = '#8d6c31'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 6, 258); g.stroke(); tron(g, x + 7, 262, 14, toa(g, x + 2, 257, 1, 16, [[0, '#fff0bd'], [1, '#8d6b2d']]));
    const than = () => { g.beginPath(); g.moveTo(x - 26, 112); g.bezierCurveTo(x - 66, 128, x - 44, 210, x - 82, 232); g.quadraticCurveTo(x - 96, 242, x - 92, 250); g.quadraticCurveTo(x, 270, x + 92, 250); g.quadraticCurveTo(x + 96, 242, x + 82, 232); g.bezierCurveTo(x + 44, 210, x + 66, 128, x + 26, 112); g.quadraticCurveTo(x, 94, x - 26, 112); g.closePath(); };
    g.save(); bong(g, 16, 10, 'rgba(60,48,25,.42)'); than(); g.fillStyle = ngang(g, x - 94, x + 94, [[0, '#8c692d'], [.18, '#dcbb6c'], [.32, '#fff2c4'], [.46, '#e2c273'], [.72, '#b89147'], [.9, '#e9ce8a'], [1, '#85632a']]); g.fill(); tat(g); than(); g.clip();
    for (const [y, w] of [[134, 3], [142, 1.5], [214, 2], [224, 4], [236, 1.5]]) { g.strokeStyle = 'rgba(110,82,32,.6)'; g.lineWidth = w; g.beginPath(); g.moveTo(x - 100, y); g.quadraticCurveTo(x, y + 15, x + 100, y); g.stroke(); g.strokeStyle = 'rgba(255,248,216,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 100, y + w); g.quadraticCurveTo(x, y + 15 + w, x + 100, y + w); g.stroke(); }
    for (let k = -3; k <= 3; k++) { const a = x + k * 20; g.fillStyle = 'rgba(255,244,206,.85)'; g.beginPath(); g.ellipse(a, 176 + 6 - Math.abs(k), 4, 10, k * .18, 0, TAU); g.fill(); tron(g, a + 10, 190 + 5 - Math.abs(k), 3, 'rgba(120,90,38,.5)'); }
    for (let i = 0; i < 260; i++) tron(g, x + rnd(-90, 90), rnd(100, 262), rnd(.4, 1.3), chon(['rgba(255,250,220,.6)', 'rgba(110,80,30,.3)']));
    g.restore();
    g.beginPath(); g.ellipse(x, 251, 90, 8, 0, 0, Math.PI); g.strokeStyle = '#fff0bd'; g.lineWidth = 3; g.stroke();
    tron(g, x, 100, 11, vang(g, x - 11, 90, x + 11, 112));
    for (let i = 0; i < 5; i++) bachDan(g, p, x, 82, Math.PI * (i < 3 ? 1 : 0) + rnd(-.8, .4), rnd(52, 78), .75);
    phan(g, x - 28, 80, 10, 20); phan(g, x + 30, 84, 8, 18);
    no(g, p, x, 82, .85); hong(g, p, x - 22, 102, 18); hong(g, p, x + 24, 98, 13);
  }
  function veBoCau(g) {
    const longVu = (ox, oy, ds, sang) => ds.forEach(([a, l, w]) => { g.save(); g.translate(ox, oy); g.rotate(a); bong(g, 4, 2, 'rgba(70,90,120,.3)'); g.beginPath(); g.moveTo(0, -w * .4); g.quadraticCurveTo(l * .6, -w, l, 0); g.quadraticCurveTo(l * .6, w * .8, 0, w * .4); g.fillStyle = ngang(g, 0, l, [[0, sang ? '#ffffff' : '#e5ecf4'], [.7, sang ? '#f8fbfe' : '#dbe4ef'], [1, sang ? '#d5e0ee' : '#bccbde']]); g.fill(); tat(g); g.strokeStyle = 'rgba(150,170,196,.5)'; g.lineWidth = .8; g.beginPath(); g.moveTo(4, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); });
    // cánh xa
    longVu(196, 132, Array.from({ length: 9 }, (_, i) => [-2.0 + i * .13, 118 - Math.abs(i - 3) * 9, 13]), false);
    // đuôi
    longVu(140, 158, Array.from({ length: 7 }, (_, i) => [2.58 + i * .12, 98 - Math.abs(i - 3) * 6, 12]), false);
    // thân và đầu
    g.save(); bong(g, 14, 8, 'rgba(60,80,110,.32)');
    g.beginPath(); g.moveTo(110, 158); g.bezierCurveTo(140, 196, 232, 190, 262, 144); g.bezierCurveTo(272, 128, 296, 130, 296, 112); g.bezierCurveTo(296, 92, 268, 84, 252, 100); g.bezierCurveTo(236, 118, 214, 124, 186, 126); g.bezierCurveTo(152, 128, 130, 140, 110, 158); g.fillStyle = toa(g, 220, 120, 10, 120, [[0, '#ffffff'], [.6, '#f4f8fc'], [1, '#c9d6e6']]); g.fill(); tat(g); g.restore();
    tron(g, 278, 106, 3.4, '#33415a'); tron(g, 277, 105, 1.1, '#fff');
    g.beginPath(); g.moveTo(294, 108); g.lineTo(314, 115); g.lineTo(293, 118); g.closePath(); g.fillStyle = doc(g, 108, 118, [[0, '#f3d796'], [1, '#c49648']]); g.fill();
    // cánh gần xoè lên
    longVu(184, 148, Array.from({ length: 12 }, (_, i) => [-2.52 + i * .095, 154 - Math.abs(i - 6) * 9, 13]), true);
    longVu(188, 150, Array.from({ length: 8 }, (_, i) => [-2.4 + i * .13, 82 - Math.abs(i - 3) * 5, 14]), true);
    longVu(194, 152, Array.from({ length: 6 }, (_, i) => [-2.5 + i * .2, 44, 12]), true);
    for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(160,180,208,.35)'; g.lineWidth = .8; const x = rnd(150, 240), y = rnd(140, 172); g.beginPath(); g.arc(x, y, rnd(3, 6), .2, 2.4); g.stroke(); }
    // nhành ô liu ở mỏ
    g.strokeStyle = '#7f9a6c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(308, 116); g.quadraticCurveTo(322, 138, 312, 166); g.stroke();
    for (const [x, y, a] of [[316, 126, .2], [310, 132, 2.6], [320, 142, .7], [311, 150, 2.3], [315, 160, 1.1]]) la(g, { la: ['#6f8c5f', '#8aa676', '#a9c093', '#cadbb4'] }, x, y, a, 22);
  }
  function veNhan(g, p) {
    const vong = (x, y, rx, ry, goc, nua) => {
      g.save(); g.translate(x, y); g.rotate(goc);
      if (nua) { g.beginPath(); g.rect(-rx - 30, -ry - 30, rx * 2 + 60, ry + 30); g.clip(); }
      bong(g, 12, 10, 'rgba(80,60,30,.42)');
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.strokeStyle = vang(g, -rx, -ry, rx, ry); g.lineWidth = 24; g.stroke(); tat(g);
      g.lineWidth = 3; g.strokeStyle = 'rgba(120,86,30,.6)'; g.beginPath(); g.ellipse(0, 0, rx - 11, ry - 11, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, rx + 11.5, ry + 11.5, 0, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,252,230,.95)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, rx + 3, ry + 3, 0, 3.5, 4.9); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 0, rx - 5, ry - 5, 0, .4, 1.6); g.stroke();
      g.restore();
    };
    for (let i = 0; i < 4; i++) bachDan(g, p, 210, 190, [2.9, .25, 2.5, .6][i], 150, 1);
    vong(168, 140, 82, 88, -.18); vong(256, 154, 82, 88, .16); vong(168, 140, 82, 88, -.18, true);
    for (const s of [-1, 1]) { hong(g, p, 210 + s * 122, 218, 26); phan(g, 210 + s * 150, 204, 9, 22); hong(g, p, 210 + s * 82, 232, 18); }
    tuCau(g, p, 210, 240, 28); hong(g, p, 188, 236, 17);
    for (const [x, y, r] of [[102, 82, 16], [318, 96, 12], [216, 66, 9]]) { g.fillStyle = '#fffdf0'; bong(g, 8, 0, 'rgba(255,220,130,.9)'); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? r * .2 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); tat(g); }
  }

  /* ---------- Cửa kính đứng, vệt sáng màu, vân đá, hoa văn ---------- */
  function veKinh(g, p) { khungDa(g, p, 34, 44, 232, 724, 28); kinhDung(g, p, 34, 44, 232, 724, 30, true); g.fillStyle = doc(g, 724, 760, [[0, '#fbf8f0'], [1, p.da[3]]]); g.beginPath(); g.roundRect(0, 726, 300, 30, 5); g.fill(); }
  /* ---------- Cửa sổ hoa hồng 900×900: lớp kính (cắt thành từng ô bằng CSS) và lớp khung đá ---------- */
  const R1 = 128, R2 = 297, R3 = 392;
  const quat = (g, r0, r1, a, nua) => { g.beginPath(); g.arc(450, 450, r1, a - nua, a + nua); g.arc(450, 450, r0, a + nua, a - nua, true); g.closePath(); };
  function veHongKinh(g, p) {
    g.save(); g.beginPath(); g.arc(450, 450, R3 + 14, 0, TAU); g.clip();
    manhKinh(g, p, 0, 0, 900, 900, 30);
    // mỗi ô một họ màu riêng để nhìn rõ từng cánh
    const phu = (mau, a) => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = mau; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 - Math.PI / 2;
      quat(g, R1, R2, a, TAU / 24); phu(i % 2 ? p.kinh[2] : p.kinh[0], .56);
      g.save(); g.translate(450, 450); g.rotate(a);
      for (const [x, r, m] of [[250, 24, i % 2 ? p.kinh[4] : p.kinh[3]], [196, 17, p.kinh[5]], [158, 10, p.kinh[i % 2 ? 6 : 4]]]) {
        for (let k = 0; k < 6; k++) { g.save(); g.translate(x, 0); g.rotate(k * TAU / 6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .55, -r * .6, r * 1.15, 0); g.quadraticCurveTo(r * .55, r * .6, 0, 0); g.fillStyle = m; g.fill(); g.strokeStyle = 'rgba(66,60,60,.7)'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
        tron(g, x, 0, r * .28, '#fff6d8');
      }
      g.restore();
    }
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24 - Math.PI / 2 + TAU / 48; quat(g, R2, R3 + 14, a, TAU / 48); phu(chon([p.kinh[1], p.kinh[4], p.kinh[6], p.kinh[0]]), .45); const x = 450 + Math.cos(a) * 345, y = 450 + Math.sin(a) * 345; tron(g, x, y, 15, toa(g, x - 4, y - 5, 1, 17, [[0, '#ffffff'], [.5, p.kinh[5]], [1, p.kinh[4]]])); }
    tron(g, 450, 450, R1, toa(g, 420, 410, 6, R1 * 1.2, [[0, '#fffefa'], [.55, '#fdf6df'], [.8, p.kinh[5]], [1, p.kinh[4]]]));
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; g.strokeStyle = 'rgba(190,150,70,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(450 + Math.cos(a) * 94, 450 + Math.sin(a) * 94); g.lineTo(450 + Math.cos(a) * R1, 450 + Math.sin(a) * R1); g.stroke(); }
    g.beginPath(); g.arc(450, 450, 94, 0, TAU); g.fillStyle = 'rgba(255,253,244,.94)'; g.fill(); g.strokeStyle = vang(g, 356, 356, 544, 544); g.lineWidth = 5; g.stroke();
    g.fillStyle = toa(g, 330, 300, 10, 620, [[0, 'rgba(255,255,255,.34)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(15,30,55,.24)']]); g.fillRect(0, 0, 900, 900);
    g.restore();
  }
  // Các lỗ kính trên đĩa đá: tâm, mười hai cánh nhọn, hai mươi bốn mắt tròn, mười hai giọt nhỏ
  function loHong(g, v) {
    v(() => g.arc(450, 450, R1 - 8, 0, TAU));
    for (let i = 0; i < 12; i++) {
      g.save(); g.translate(450, 450); g.rotate(i * TAU / 12 - Math.PI / 2);
      v(() => { g.moveTo(138, -17); g.bezierCurveTo(178, -34, 222, -64, 254, -57); g.bezierCurveTo(282, -50, 292, -22, 296, 0); g.bezierCurveTo(292, 22, 282, 50, 254, 57); g.bezierCurveTo(222, 64, 178, 34, 138, 17); g.closePath(); });
      g.rotate(TAU / 24); v(() => g.arc(279, 0, 13, 0, TAU));
      g.restore();
    }
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24 - Math.PI / 2 + TAU / 48; v(() => g.arc(450 + Math.cos(a) * 345, 450 + Math.sin(a) * 345, 35, 0, TAU)); }
  }
  function veHongDa(g, p) {
    g.save(); bong(g, 26, 14, 'rgba(40,40,50,.42)'); tron(g, 450, 450, 436, doc(g, 20, 880, [[0, '#fffcf4'], [.55, p.da[0]], [1, p.da[3]]])); tat(g); g.restore();
    g.save(); g.beginPath(); g.arc(450, 450, 436, 0, TAU); g.clip();
    for (let i = 0; i < 5200; i++) tron(g, rnd(900), rnd(900), rnd(.5, 1.9), chon(['rgba(140,122,96,.2)', 'rgba(255,255,255,.75)', 'rgba(120,115,110,.13)']));
    g.restore();
    for (const [r, m, w] of [[434, '#fffdf6', 3], [424, 'rgba(135,116,90,.5)', 2], [418, '#fffdf6', 3], [391, 'rgba(135,116,90,.45)', 2], [386, '#fffdf6', 2]]) { g.beginPath(); g.arc(450, 450, r, 0, TAU); g.strokeStyle = m; g.lineWidth = w; g.stroke(); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, x = 450 + Math.cos(a) * 405, y = 450 + Math.sin(a) * 405; bong(g, 3, 2, 'rgba(100,84,62,.55)'); tron(g, x, y, 6, '#fffaf0'); tat(g); }
    // khoét lỗ rồi viền chỉ đá quanh mỗi lỗ
    g.save(); g.globalCompositeOperation = 'destination-out'; loHong(g, ve => { g.beginPath(); ve(); g.fill(); }); g.restore();
    loHong(g, ve => {
      g.beginPath(); ve(); g.strokeStyle = 'rgba(120,102,78,.75)'; g.lineWidth = 3; g.stroke();
      g.save(); g.translate(-1.4, -1.8); g.beginPath(); ve(); g.strokeStyle = 'rgba(255,253,244,.95)'; g.lineWidth = 6; g.stroke(); g.restore();
      g.beginPath(); ve(); g.strokeStyle = 'rgba(70,60,55,.6)'; g.lineWidth = 1.6; g.stroke();
    });
    g.beginPath(); g.arc(450, 450, R1 - 8, 0, TAU); g.strokeStyle = vang(g, 330, 330, 570, 570); g.lineWidth = 7; g.stroke();
  }
  // Vệt nắng màu: bóng cửa sổ hoa hồng đổ xiên lên tường đá
  function veSang(g, p) {
    const [k, h] = tam(900, 900); veHongKinh(h, p);
    h.globalCompositeOperation = 'destination-in'; h.beginPath(); loHong(h, ve => { h.moveTo(450, 450); ve(); }); const [m, mh] = tam(900, 900); loHong(mh, ve => { mh.beginPath(); ve(); mh.fill(); }); h.drawImage(m, 0, 0);
    const [t, th] = tam(900, 900);
    th.translate(450, 450); th.transform(.82, .2, .5, .82, 0, 0); th.scale(.8, .8); th.drawImage(k, -450, -450);
    g.filter = 'blur(6px) saturate(1.7)'; g.drawImage(t, 0, 0); g.filter = 'none';
  }
  /* ---------- Khung kính chì hình vòm nhọn 600×820, lòng trong suốt: x 48..552, đỉnh y 56, đáy 772 ---------- */
  function veVien(g, p) {
    g.save(); bong(g, 6, 3, 'rgba(40,36,34,.4)'); g.beginPath(); nhon(g, 2, 2, 596, 818); g.fillStyle = vang(g, 0, 0, 600, 820); g.fill(); tat(g); g.restore();
    g.save(); g.beginPath(); nhon(g, 11, 13, 578, 809); g.clip(); manhKinh(g, p, 0, 0, 600, 820, 23); g.restore();
    // mắt kính tròn chạy quanh khung
    const vong = []; const w = 546, r = w * .74, x0 = 27, y0 = 33, chan = y0 + Math.sqrt(r * r - (r - w / 2) ** 2), an = Math.acos((r - w / 2) / r);
    for (let y = 794; y > chan; y -= 58) vong.push([x0, y], [x0 + w, y]);
    for (let t = 0; t <= 1.001; t += 1 / 7) vong.push([x0 + r + Math.cos(Math.PI + an * t) * r, chan + Math.sin(Math.PI + an * t) * r], [x0 + w - r + Math.cos(TAU - an * t) * r, chan + Math.sin(TAU - an * t) * r]);
    for (let x = x0 + 78; x < x0 + w - 40; x += 78) vong.push([x, 794]);
    for (const [x, y] of vong) { tron(g, x, y, 13.5, 'rgba(66,58,56,.85)'); tron(g, x, y, 11, toa(g, x - 3, y - 4, 1, 13, [[0, '#ffffff'], [.5, p.kinh[5]], [1, p.kinh[4]]])); }
    for (const [d, m, lw] of [[9, vang(g, 0, 0, 600, 820), 6], [45, 'rgba(60,52,50,.9)', 9], [47, vang(g, 600, 0, 0, 820), 5]]) { g.beginPath(); nhon(g, d, d + 6, 600 - d * 2, 820 - d); g.strokeStyle = m; g.lineWidth = lw; g.stroke(); }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); nhon(g, 50, 57, 500, 770); g.fill(); g.restore();
    g.beginPath(); nhon(g, 51, 58, 498, 769); g.strokeStyle = 'rgba(255,248,222,.95)'; g.lineWidth = 2; g.stroke();
  }
  /* ---------- Nến thờ, cột đá, dây chuông ---------- */
  function veNen(g, p) {
    g.save(); bong(g, 10, 7, 'rgba(60,45,25,.4)');
    g.beginPath(); g.roundRect(34, 30, 52, 128, [10, 10, 4, 4]); g.fillStyle = ngang(g, 34, 86, [[0, '#d9ccb0'], [.3, '#fffdf4'], [.6, '#f8f0de'], [1, '#c9b995']]); g.fill(); tat(g); g.restore();
    for (const [x, l] of [[40, 38], [52, 18], [74, 52]]) { g.beginPath(); g.roundRect(x, 32, 9, l, 6); g.fillStyle = 'rgba(255,253,244,.95)'; bong(g, 3, 2, 'rgba(120,100,70,.35)'); g.fill(); tat(g); }
    g.beginPath(); g.ellipse(60, 33, 25, 7, 0, 0, TAU); g.fillStyle = toa(g, 54, 30, 2, 28, [[0, '#fff3cf'], [1, '#e5d6b2']]); g.fill();
    g.strokeStyle = '#4a3b2a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(60, 34); g.quadraticCurveTo(58, 24, 61, 17); g.stroke();
    g.fillStyle = vang(g, 20, 150, 100, 190); g.save(); bong(g, 8, 6, 'rgba(60,45,25,.45)');
    g.beginPath(); g.roundRect(28, 146, 64, 14, 5); g.fill(); g.beginPath(); g.moveTo(40, 160); g.quadraticCurveTo(52, 176, 44, 186); g.lineTo(76, 186); g.quadraticCurveTo(68, 176, 80, 160); g.fill(); g.beginPath(); g.roundRect(22, 184, 76, 13, 6); g.fill(); g.restore();
    for (let x = 36; x < 90; x += 12) tron(g, x, 153, 2.4, '#fff7da');
    phan(g, 26, 188, 7, 16); phan(g, 96, 190, 6, 14); la(g, p, 30, 190, 3.3, 24); la(g, p, 90, 192, -.2, 24); hong(g, p, 32, 190, 11); hong(g, p, 90, 192, 9);
  }
  function veCot(g, p) {
    const W = 120, H = 480;
    g.fillStyle = ngang(g, 0, W, [[0, '#a99f8d'], [.18, '#e9e2d2'], [.36, '#fffdf6'], [.62, p.da[0]], [1, '#a59a87']]); g.fillRect(0, 0, W, H);
    for (const x of [22, 46, 72, 96]) { g.fillStyle = ngang(g, x - 7, x + 7, [[0, 'rgba(120,104,80,0)'], [.35, 'rgba(120,104,80,.3)'], [.55, 'rgba(120,104,80,.1)'], [.8, 'rgba(255,255,250,.9)'], [1, 'rgba(255,255,250,0)']]); g.fillRect(x - 7, 0, 14, H); }
    for (let i = 0; i < 1500; i++) tron(g, rnd(W), rnd(H), rnd(.4, 1.4), chon(['rgba(130,112,88,.22)', 'rgba(255,255,255,.7)']));
    for (const y of [150, 390]) { g.fillStyle = 'rgba(120,102,80,.34)'; g.fillRect(0, y, W, 2); g.fillStyle = '#fffef8'; g.fillRect(0, y + 2, W, 2); }
  }

  function veDa(g) {
    const S = 480;
    g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
    for (let j = 0; j < 6; j++) { const y = j * 80; let x = (j % 2) * 80; for (let i = 0; i < 3; i++, x += 160) for (const d of [0, -S]) { g.fillStyle = `rgba(150,130,100,${rnd(0, .05)})`; g.fillRect(x + d + 1, y + 1, 158, 78); g.strokeStyle = 'rgba(150,132,105,.2)'; g.lineWidth = 1.4; g.strokeRect(x + d + .5, y + .5, 160, 80); g.strokeStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.moveTo(x + d + 3, y + 78); g.lineTo(x + d + 3, y + 3); g.lineTo(x + d + 158, y + 3); g.stroke(); } }
    for (let i = 0; i < 5200; i++) tron(g, rnd(S), rnd(S), rnd(.4, 1.3), chon(['rgba(150,128,96,.2)', 'rgba(120,120,130,.12)', 'rgba(190,170,130,.16)']));
    for (let i = 0; i < 40; i++) { const x = rnd(40, S - 40), y = rnd(40, S - 40), r = rnd(14, 40); tron(g, x, y, r, toa(g, x, y, 0, r, [[0, 'rgba(170,150,115,.08)'], [1, 'rgba(170,150,115,0)']])); }
  }
  function veGoc(g, p) {
    for (let i = 0; i < 9; i++) bachDan(g, p, 70, 70, rnd(-.15, 1.75), rnd(240, 430), 1.5);
    for (let i = 0; i < 26; i++) la(g, p, rnd(40, 250), rnd(40, 250), rnd(-.4, 2), rnd(70, 140));
    for (let i = 0; i < 9; i++) phan(g, rnd(60, 360), rnd(60, 360), 14, 36);
    ruyBang(g, p, 170, 180, 330, 1.5);
    cum(g, p, 130, 140, 1.7); tuCau(g, p, 292, 100, 58); hue(g, p, 120, 290, 82, 1.3); hong(g, p, 262, 218, 56); hong(g, p, 56, 66, 62); hong(g, p, 366, 150, 30); hong(g, p, 150, 396, 30); tuCau(g, p, 54, 210, 52); hue(g, p, 330, 52, 56, 4);
  }
  function veDay(g, p) {
    const diem = t => [60 + t * 880, 96 + Math.sin(t * Math.PI) * 74];
    for (let i = 0; i <= 46; i++) { const t = i / 46, [x, y] = diem(t), s = i < 23 ? Math.PI : 0; bachDan(g, p, x, y, s + rnd(-.45, .45), rnd(48, 82), .85); la(g, p, x, y + rnd(-12, 12), rnd(TAU), rnd(26, 52)); }
    for (let i = 1; i < 20; i++) { const t = i / 20, [x, y] = diem(t), k = Math.sin(t * Math.PI); if (i % 2) hong(g, p, x, y + rnd(-8, 8), 14 + k * 22); else { tuCau(g, p, x, y + rnd(-8, 8), 12 + k * 20); } phan(g, x + 20, y - 14, 7, 18); }
    cum(g, p, 500, 168, .92); hue(g, p, 442, 160, 40, 2.6); hue(g, p, 566, 156, 36, .3);
    for (const x of [64, 936]) { ruyBang(g, p, x, 96, 150, .8); hong(g, p, x, 96, 24); }
  }

  const VIEC = {
    bocau: [340, 260, g => veBoCau(g)],
    da: [480, 480, g => veDa(g)],
  };
  for (const [ten, p] of Object.entries(MAU)) Object.assign(VIEC, {
    [`mat-${ten}`]: [900, 1300, g => veMat(g, p), .86],
    [`cua-${ten}`]: [580, 810, g => veCua(g, p), .88],
    [`troi-${ten}`]: [1200, 1100, g => veTroi(g, p, 1200, 1100), .8],
    [`san-${ten}`]: [3200, 560, g => veSan(g, p, 3200, 560), .8],
    [`long-${ten}`]: [1000, 1400, g => veLong(g, p), .8],
    [`kinh-${ten}`]: [300, 760, g => veKinh(g, p)],
    [`hong-${ten}`]: [900, 900, g => veHongKinh(g, p), .86],
    [`rao-${ten}`]: [900, 900, g => veHongDa(g, p), .88],
    [`vien-${ten}`]: [600, 820, g => veVien(g, p), .88],
    [`nen-${ten}`]: [120, 210, g => veNen(g, p)],
    [`cot-${ten}`]: [120, 480, g => veCot(g, p), .78],
    [`sang-${ten}`]: [800, 800, g => veSang(g, p), .7],
    [`chuong-${ten}`]: [240, 290, g => veChuong(g, p)],
    [`nhan-${ten}`]: [420, 290, g => veNhan(g, p)],
    [`goc-${ten}`]: [520, 520, g => veGoc(g, p), .84],
    [`day-${ten}`]: [1000, 280, g => veDay(g, p)],
  });

  window.danhSach = Object.keys(VIEC);
  window.ve = ten => {
    const [W, H, f, q = .84] = VIEC[ten];
    const [c, g] = tam(W, H);
    // cùng một hạt giống cho cùng loại hình: ba chủ đề chung bố cục, khác màu
    seed = 11 + [...ten.split('-')[0]].reduce((a, k) => (a * 31 + k.charCodeAt(0)) % 99991, 7);
    f(g);
    return c.toDataURL('image/webp', q);
  };
}

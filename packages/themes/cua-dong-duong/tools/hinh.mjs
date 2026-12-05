// Nét vẽ chạy trong trình duyệt (ve-anh.mjs nạp cả hàm này vào trang): cửa sổ vòm Đông Dương, cánh lá sách,
// gạch bông, cau cảnh, hoa giấy, hoa sứ, bó hoa cưới, vữa vôi, nắng lọt qua lá sách.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 7;
  const gieo = s => { seed = s; };
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const chon = ds => ds[Math.floor(rnd(ds.length))];
  const tron = (g, x, y, r, m) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = m; g.fill(); };
  const bong = (g, blur, y, m = 'rgba(55,40,20,.35)', x = 0) => { g.shadowColor = m; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; };
  const doc = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const toa = (g, x, y, r0, r1, ds) => { const m = g.createRadialGradient(x, y, r0, x, y, r1); ds.forEach(([p, c]) => m.addColorStop(p, c)); return m; };
  const tam = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const hop = (g, x, y, w, h, r, m) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = m; g.fill(); };

  /* ---------- Ba ô cửa, trùng tên ba chủ đề trong theme.js ---------- */
  const MAU = {
    'la-sach': {
      go: ['#173f33', '#255c4a', '#347561', '#5b9b82', '#a9d1bc'], vua: ['#fffdf3', '#f4edd6', '#ddd0ac'],
      kinh: ['#fdf1bd', '#cfe8c8', '#f8d59a', '#e6f3de'],
      gach: { nen: '#f2e9cf', a: '#2f6e58', b: '#d9a33f', c: '#bb6a46', d: '#8fb7a0' },
      giay: [['#ee7f66', '#ffb59e', '#c9533f'], ['#f69b77', '#ffd0b8', '#d96a48'], ['#fffaf0', '#ffffff', '#e0d6bd']],
      la: ['#214d33', '#356b42', '#5a8f4e', '#9abd72'], chau: ['#e9e2c9', '#fffbea', '#b7a982', '#2f6e58'],
    },
    'nghe-vang': {
      go: ['#3e2212', '#613719', '#814d29', '#a97143', '#dcb083'], vua: ['#fff8e6', '#fbeac2', '#e2c484'],
      kinh: ['#fff0b0', '#bfe0d6', '#ffd68a', '#fbf0d2'],
      gach: { nen: '#f7ecd2', a: '#7a4726', b: '#e2aa31', c: '#4a877d', d: '#cf9d70' },
      giay: [['#f59a35', '#ffcb7e', '#cf6c14'], ['#fbb64a', '#ffe0a0', '#d98a1e'], ['#fffaf0', '#ffffff', '#e5d5b0']],
      la: ['#2c4c27', '#47692f', '#6f8c3c', '#adbd68'], chau: ['#b8693a', '#e29a66', '#7d4020', '#f6d9a8'],
    },
    'lam-kem': {
      go: ['#2d536f', '#427291', '#5d8fae', '#8ab6cf', '#d3e8f2'], vua: ['#ffffff', '#f6f0df', '#d9ceb2'],
      kinh: ['#fff3c4', '#cfe6f4', '#ffe0bd', '#eef7fb'],
      gach: { nen: '#f6f1e2', a: '#3f6f93', b: '#d8ab5a', c: '#8db4cc', d: '#2c4c68' },
      giay: [['#f7b29c', '#ffd9cb', '#de8a72'], ['#fffaf0', '#ffffff', '#dcd6c4'], ['#fbd0bd', '#ffeae0', '#e4a48c']],
      la: ['#24504a', '#3a6c5e', '#608f77', '#a3c2a6'], chau: ['#f1f4f4', '#ffffff', '#b9c6cc', '#3f6f93'],
    },
  };
  const VANG = ['#7a5416', '#b98a2f', '#e6c166', '#fff0b8', '#c99a3d'];
  const vangDoc = (g, x0, y0, x1, y1) => doc(g, x0, y0, x1, y1, [[0, VANG[3]], [.28, VANG[2]], [.55, VANG[1]], [.78, VANG[3]], [1, VANG[0]]]);

  // Vân gỗ sơn: nền chuyển sắc, thớ dọc theo chiều dài thanh, vài vệt tróc sáng
  function go(g, m, x, y, w, h, dung = h >= w, sang = 2) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = dung ? doc(g, x, 0, x + w, 0, [[0, m.go[Math.min(4, sang + 1)]], [.18, m.go[sang]], [.82, m.go[sang]], [1, m.go[Math.max(0, sang - 1)]]]) : doc(g, 0, y, 0, y + h, [[0, m.go[Math.min(4, sang + 1)]], [.2, m.go[sang]], [.8, m.go[sang]], [1, m.go[Math.max(0, sang - 1)]]]);
    g.fillRect(x, y, w, h);
    const n = Math.round(w * h / 190);
    for (let i = 0; i < n; i++) {
      const px = x + rnd(w), py = y + rnd(h), dai = rnd(10, 70), day = rnd(.5, 1.5);
      g.strokeStyle = rnd() < .5 ? `rgba(255,248,224,${rnd(.04, .15)})` : `rgba(10,14,10,${rnd(.05, .17)})`;
      g.lineWidth = day; g.beginPath(); g.moveTo(px, py);
      if (dung) g.quadraticCurveTo(px + rnd(-2.4, 2.4), py + dai / 2, px + rnd(-1.2, 1.2), py + dai);
      else g.quadraticCurveTo(px + dai / 2, py + rnd(-2.4, 2.4), px + dai, py + rnd(-1.2, 1.2));
      g.stroke();
    }
    for (let i = 0; i < n / 22; i++) tron(g, x + rnd(w), y + rnd(h), rnd(.4, 1.8), `rgba(255,244,214,${rnd(.15, .5)})`);
    g.restore();
  }
  // Gờ nổi quanh một ô chữ nhật: cạnh trên, trái sáng; cạnh dưới, phải tối (lom = true thì ngược lại)
  function go3(g, x, y, w, h, d, lom = false) {
    const sang = 'rgba(255,248,220,.5)', toi = 'rgba(5,12,8,.45)';
    const ve = (ds, mau) => { g.beginPath(); ds.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = mau; g.fill(); };
    ve([[x, y], [x + w, y], [x + w - d, y + d], [x + d, y + d]], lom ? toi : sang);
    ve([[x, y], [x + d, y + d], [x + d, y + h - d], [x, y + h]], lom ? 'rgba(5,12,8,.3)' : 'rgba(255,248,220,.28)');
    ve([[x + w, y], [x + w, y + h], [x + w - d, y + h - d], [x + w - d, y + d]], lom ? 'rgba(255,248,220,.26)' : 'rgba(5,12,8,.3)');
    ve([[x, y + h], [x + d, y + h - d], [x + w - d, y + h - d], [x + w, y + h]], lom ? sang : toi);
  }
  function dinh(g, x, y, r) { bong(g, 4, 2, 'rgba(0,0,0,.45)'); tron(g, x, y, r, toa(g, x - r * .35, y - r * .4, 0, r * 1.2, [[0, VANG[3]], [.45, VANG[2]], [1, VANG[0]]])); tat(g); g.strokeStyle = 'rgba(70,45,5,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r * .6, y + r * .2); g.lineTo(x + r * .6, y - r * .2); g.stroke(); }

  /* ---------- Cánh cửa lá sách (420 x 1120, bản lề bên trái) ---------- */
  function canhCua(m, sang) {
    const [c, g] = tam(420, 1120); gieo(31);
    go(g, m, 0, 0, 420, 1120, true, 2);
    const O = [[48, 58, 324, 400], [48, 508, 324, 300]];
    for (const [x, y, w, h] of O) {
      g.fillStyle = sang ? doc(g, 0, y, 0, y + h, [[0, '#fffbe6'], [.5, '#ffe9a6'], [1, '#ffd88a']]) : m.go[0];
      g.fillRect(x, y, w, h);
      const buoc = 33;
      for (let t = y + 3; t < y + h - 8; t += buoc) {
        const day = sang ? 17 : 29;
        bong(g, sang ? 5 : 8, sang ? 3 : 6, 'rgba(0,10,5,.55)');
        g.fillStyle = doc(g, 0, t, 0, t + day, sang ? [[0, m.go[4]], [.22, m.go[3]], [1, m.go[1]]] : [[0, m.go[4]], [.12, m.go[3]], [.55, m.go[2]], [1, m.go[1]]]);
        g.fillRect(x, t, w, day); tat(g);
        g.fillStyle = 'rgba(255,250,225,.6)'; g.fillRect(x, t, w, 1.6);
        for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,250,225,.16)' : 'rgba(0,12,6,.18)'; g.fillRect(x + rnd(w), t + rnd(2, day - 2), rnd(8, 42), rnd(.6, 1.4)); }
        if (sang) {
          // quầng nắng tràn qua khe
          g.fillStyle = doc(g, 0, t + day - 6, 0, t + day + 8, [[0, 'rgba(255,232,150,0)'], [.5, 'rgba(255,244,190,.75)'], [1, 'rgba(255,232,150,0)']]);
          g.fillRect(x, t + day - 6, w, 14);
        }
      }
      // bóng trong lòng ô
      g.fillStyle = doc(g, x, 0, x + 26, 0, [[0, 'rgba(0,10,5,.45)'], [1, 'rgba(0,10,5,0)']]); g.fillRect(x, y, 26, h);
      go3(g, x - 12, y - 12, w + 24, h + 24, 12, true);
      g.strokeStyle = 'rgba(255,248,220,.35)'; g.lineWidth = 1.5; g.strokeRect(x - 17, y - 17, w + 34, h + 34);
    }
    // ván huỳnh dưới có hoa thị chạm
    const [x, y, w, h] = [48, 858, 324, 204];
    go3(g, x - 12, y - 12, w + 24, h + 24, 12, true);
    go(g, m, x, y, w, h, false, 1); go3(g, x + 12, y + 12, w - 24, h - 24, 16);
    go(g, m, x + 28, y + 28, w - 56, h - 56, false, 2);
    g.save(); g.translate(x + w / 2, y + h / 2);
    for (let v = 0; v < 2; v++) for (let k = 0; k < 8; k++) {
      g.save(); g.rotate(k * TAU / 8 + v * TAU / 16); bong(g, 4, 2, 'rgba(0,10,5,.5)');
      g.beginPath(); const R = v ? 30 : 54; g.moveTo(0, 0); g.quadraticCurveTo(R * .5, -R * .3, R, 0); g.quadraticCurveTo(R * .5, R * .3, 0, 0);
      g.fillStyle = doc(g, 0, -R * .3, 0, R * .3, [[0, m.go[4]], [.5, m.go[3]], [1, m.go[1]]]); g.fill(); tat(g); g.restore();
    }
    dinh(g, 0, 0, 10); g.restore();
    for (const s of [-1, 1]) { g.save(); g.translate(x + w / 2 + s * 102, y + h / 2); g.rotate(Math.PI / 4); go3(g, -14, -14, 28, 28, 8); g.restore(); }
    // mép ngoài, bản lề và núm đồng
    go3(g, 0, 0, 420, 1120, 7);
    for (const by of [110, 540, 960]) {
      bong(g, 6, 3, 'rgba(0,0,0,.45)'); hop(g, 0, by, 36, 78, 3, vangDoc(g, 0, by, 36, by + 78)); hop(g, -3, by - 5, 12, 88, 6, vangDoc(g, -3, 0, 9, 0)); tat(g);
      dinh(g, 24, by + 16, 4.4); dinh(g, 24, by + 62, 4.4);
    }
    bong(g, 8, 5, 'rgba(0,0,0,.5)'); hop(g, 380, 560, 24, 104, 12, vangDoc(g, 380, 560, 404, 664)); tat(g);
    dinh(g, 392, 578, 5); dinh(g, 392, 646, 5);
    tron(g, 392, 612, 9, toa(g, 389, 608, 0, 11, [[0, VANG[3]], [1, VANG[0]]]));
    // nắng xiên trên mặt sơn
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = doc(g, 0, 0, 420, 640, [[0, 'rgba(255,238,180,.2)'], [.5, 'rgba(255,238,180,0)'], [1, 'rgba(0,15,25,.14)']]); g.fillRect(0, 0, 420, 1120);
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  /* ---------- Chữ hỷ trên đĩa sơn son thếp vàng ---------- */
  function hy(g, x, y, r) {
    g.save(); g.translate(x, y); bong(g, r * .35, r * .18, 'rgba(60,30,5,.45)');
    tron(g, 0, 0, r, vangDoc(g, -r, -r, r, r)); tat(g);
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; tron(g, Math.cos(a) * r * .89, Math.sin(a) * r * .89, r * .034, i % 2 ? VANG[3] : VANG[0]); }
    tron(g, 0, 0, r * .8, VANG[0]);
    tron(g, 0, 0, r * .75, toa(g, -r * .3, -r * .35, 0, r * 1.05, [[0, '#e0633f'], [.5, '#bf3b26'], [1, '#8d2416']]));
    g.strokeStyle = 'rgba(255,225,150,.8)'; g.lineWidth = r * .022; g.beginPath(); g.arc(0, 0, r * .66, 0, TAU); g.stroke();
    g.font = `700 ${r * .94}px "SimSun","MS Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    bong(g, 3, 2, 'rgba(60,10,0,.6)'); g.fillStyle = doc(g, 0, -r * .5, 0, r * .5, [[0, '#fff4c4'], [.5, '#f1ce74'], [1, '#d9a944']]);
    g.fillText('囍', 0, r * .03); g.strokeStyle = g.fillStyle; g.lineWidth = r * .012; g.strokeText('囍', 0, r * .03); tat(g); g.restore();
  }

  /* ---------- Khung cửa sổ: vòm vữa, ô gió nan quạt, đố gỗ, bậu đá (900 x 1270) ---------- */
  // Ô cửa (để trống): x 150..750, y 420..1220
  const CX = 450, CY = 392;
  const vom = (g, hw, day = 1222) => { g.beginPath(); g.moveTo(CX - hw, day); g.lineTo(CX - hw, CY); g.arc(CX, CY, hw, Math.PI, TAU); g.lineTo(CX + hw, day); g.closePath(); };
  function vua(g, m, x, y, w, h, n) {
    for (let i = 0; i < n; i++) { g.fillStyle = chon(['rgba(255,255,255,.55)', 'rgba(150,125,85,.1)', 'rgba(255,255,255,.25)', 'rgba(120,100,70,.07)']); g.beginPath(); g.ellipse(x + rnd(w), y + rnd(h), rnd(.8, 5), rnd(.6, 2.4), rnd(TAU), 0, TAU); g.fill(); }
  }
  function khung(m) {
    const [c, g] = tam(900, 1270); gieo(57);
    // vành vữa nhiều chỉ
    const chi = [[390, 0], [379, 2], [366, 1], [356, 2], [345, 1]];
    for (const [hw, tone] of chi) { bong(g, 14, 7, 'rgba(70,50,20,.34)', 4); vom(g, hw); g.fillStyle = m.vua[tone]; g.fill(); tat(g); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.stroke(); }
    g.save(); vom(g, 390); g.clip(); vua(g, m, 40, 0, 820, 1222, 2600);
    g.fillStyle = doc(g, 60, 0, 840, 900, [[0, 'rgba(255,240,190,.3)'], [.55, 'rgba(255,240,190,0)'], [1, 'rgba(120,90,40,.16)']]); g.fillRect(0, 0, 900, 1270);
    // hạt tròn chạy quanh vòm
    for (let i = 0; i <= 60; i++) { const a = Math.PI + i / 60 * Math.PI, x = CX + Math.cos(a) * 372, y = CY + Math.sin(a) * 372; bong(g, 3, 2); tron(g, x, y, 5.2, toa(g, x - 2, y - 2, 0, 7, [[0, m.vua[0]], [1, m.vua[2]]])); tat(g); }
    // gạch men nhỏ khảm dọc hai trụ
    for (let y = 440; y < 1190; y += 58) for (const x of [87.5, 812.5]) {
      g.save(); g.translate(x, y + 14); g.rotate(Math.PI / 4); bong(g, 3, 2); hop(g, -13, -13, 26, 26, 3, m.gach.a); tat(g); hop(g, -8.5, -8.5, 17, 17, 2, m.gach.nen); hop(g, -4, -4, 8, 8, 1, m.gach.b); g.restore();
      tron(g, x, y + 43, 3.4, m.gach.a);
    }
    g.restore();
    // đỉnh vòm: viên khoá chạm
    bong(g, 10, 6); g.beginPath(); g.moveTo(414, 2); g.lineTo(486, 2); g.lineTo(471, 66); g.lineTo(429, 66); g.closePath(); g.fillStyle = doc(g, 414, 0, 486, 0, [[0, m.vua[0]], [.6, m.vua[1]], [1, m.vua[2]]]); g.fill(); tat(g);
    for (const [dx, s] of [[0, 1]]) { g.strokeStyle = m.gach.a; g.lineWidth = 3 * s; g.beginPath(); g.arc(450 + dx, 32, 13, 0, TAU); g.stroke(); tron(g, 450, 32, 6, m.gach.b); }
    // đố gỗ
    bong(g, 16, 8, 'rgba(40,25,5,.5)'); vom(g, 335, 1222); g.fillStyle = m.go[2]; g.fill(); tat(g);
    g.save(); vom(g, 335, 1222); g.clip(); go(g, m, 115, 40, 670, 1182, true, 2); g.restore();
    for (const [hw, mau, w] of [[333, 'rgba(255,248,220,.55)', 3], [319, 'rgba(0,15,8,.4)', 5], [313, 'rgba(255,248,220,.4)', 2], [303, 'rgba(0,15,8,.55)', 5]]) { vom(g, hw, 1222); g.strokeStyle = mau; g.lineWidth = w; g.stroke(); }
    // ô gió: kính màu nhạt, nan quạt
    const R = 300;
    g.save(); g.beginPath(); g.arc(CX, CY, R, Math.PI, TAU); g.closePath(); g.clip();
    g.fillStyle = toa(g, CX, CY, 20, R, [[0, '#fff9de'], [1, m.kinh[0]]]); g.fillRect(150, 90, 600, 310);
    const SO = 9;
    for (let i = 0; i < SO; i++) {
      const a0 = Math.PI + i / SO * Math.PI, a1 = Math.PI + (i + 1) / SO * Math.PI;
      g.beginPath(); g.arc(CX, CY, R, a0, a1); g.arc(CX, CY, 205, a1, a0, true); g.closePath(); g.fillStyle = m.kinh[1 + (i % 2)]; g.fill();
    }
    for (let i = 0; i < 900; i++) { const x = rnd(150, 750), y = rnd(90, 392); tron(g, x, y, rnd(.6, 2.2), `rgba(255,255,255,${rnd(.15, .6)})`); }
    for (let i = 0; i < 6; i++) { g.save(); g.translate(150 + i * 120, 250); g.rotate(.62); g.fillStyle = `rgba(255,255,255,${rnd(.12, .34)})`; g.fillRect(-rnd(6, 20), -300, rnd(10, 34), 600); g.restore(); }
    g.restore();
    const nan = (ve, w) => { bong(g, 6, 4, 'rgba(30,20,0,.45)'); g.beginPath(); ve(); g.strokeStyle = m.go[2]; g.lineWidth = w; g.stroke(); tat(g); g.beginPath(); ve(); g.strokeStyle = m.go[3]; g.lineWidth = w * .45; g.stroke(); g.beginPath(); ve(); g.strokeStyle = 'rgba(255,248,220,.6)'; g.lineWidth = 1.3; g.stroke(); };
    nan(() => g.arc(CX, CY, 295, Math.PI, TAU), 13);
    nan(() => g.arc(CX, CY, 205, Math.PI, TAU), 10);
    nan(() => g.arc(CX, CY, 112, Math.PI, TAU), 10);
    for (let i = 1; i < SO; i++) { const a = Math.PI + i / SO * Math.PI; nan(() => { g.moveTo(CX + Math.cos(a) * 112, CY + Math.sin(a) * 112); g.lineTo(CX + Math.cos(a) * 296, CY + Math.sin(a) * 296); }, 9); }
    for (let i = 0; i < SO; i++) {
      const a = Math.PI + (i + .5) / SO * Math.PI;
      nan(() => g.arc(CX + Math.cos(a) * 250, CY + Math.sin(a) * 250, 25, 0, TAU), 5);
      tron(g, CX + Math.cos(a) * 250, CY + Math.sin(a) * 250, 8, vangDoc(g, CX + Math.cos(a) * 250 - 8, CY + Math.sin(a) * 250 - 8, CX + Math.cos(a) * 250 + 8, CY + Math.sin(a) * 250 + 8));
    }
    hy(g, CX, 300, 90);
    // đà ngang giữa ô gió và hai cánh
    bong(g, 12, 7, 'rgba(20,15,0,.5)'); g.fillStyle = m.go[2]; g.fillRect(115, 390, 670, 30); tat(g);
    go(g, m, 115, 390, 670, 30, false, 2); go3(g, 115, 390, 670, 30, 6);
    for (let x = 160; x <= 745; x += 36.5) dinh(g, x, 405, 3.6);
    // đầu trụ ở chân vòm
    for (const x of [48, 752]) { bong(g, 12, 8); hop(g, x, 380, 100, 20, 3, doc(g, 0, 380, 0, 400, [[0, m.vua[0]], [1, m.vua[2]]])); hop(g, x + 10, 400, 80, 14, 3, m.vua[1]); hop(g, x - 4, 368, 108, 14, 3, m.vua[0]); tat(g); }
    // khoét ô cửa
    g.clearRect(150, 420, 600, 800);
    g.fillStyle = doc(g, 150, 0, 168, 0, [[0, 'rgba(0,15,8,.45)'], [1, 'rgba(0,15,8,0)']]); g.fillRect(150, 420, 18, 800);
    g.fillStyle = doc(g, 750, 0, 734, 0, [[0, 'rgba(0,15,8,.3)'], [1, 'rgba(0,15,8,0)']]); g.fillRect(732, 420, 18, 800);
    g.fillStyle = doc(g, 0, 420, 0, 442, [[0, 'rgba(0,15,8,.5)'], [1, 'rgba(0,15,8,0)']]); g.fillRect(150, 420, 600, 22);
    // bậu đá mài
    bong(g, 16, 10, 'rgba(50,35,10,.45)'); hop(g, 22, 1218, 856, 24, 5, doc(g, 0, 1218, 0, 1242, [[0, m.vua[0]], [.5, m.vua[1]], [1, m.vua[2]]])); hop(g, 44, 1242, 812, 18, 4, doc(g, 0, 1242, 0, 1260, [[0, m.vua[2]], [.35, m.vua[1]], [1, m.vua[2]]])); tat(g);
    for (let i = 0; i < 700; i++) tron(g, rnd(26, 874), rnd(1220, 1240), rnd(.5, 1.7), chon([m.gach.a, m.gach.b, '#ffffff', '#8b8372']) );
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(24, 1219, 852, 2);
    return c;
  }

  /* ---------- Khung vòm chân dung (800 x 1060), lòng: x 62..738, y 62..998, đỉnh vòm tròn ---------- */
  function vomAnh(m) {
    const [c, g] = tam(800, 1060); gieo(83);
    const duong = (lui, day) => { g.beginPath(); const r = 400 - lui; g.moveTo(lui, day); g.lineTo(lui, 400); g.arc(400, 400, r, Math.PI, TAU); g.lineTo(800 - lui, day); g.closePath(); };
    for (const [lui, mau] of [[6, m.vua[0]], [16, m.vua[2]], [24, m.vua[1]]]) { bong(g, 8, 4); duong(lui, 1022 - lui / 4); g.fillStyle = mau; g.fill(); tat(g); }
    g.save(); duong(32, 1014); g.clip(); go(g, m, 0, 0, 800, 1060, true, 2); g.restore();
    for (const [lui, mau, w] of [[34, 'rgba(255,248,220,.6)', 3], [46, 'rgba(0,15,8,.35)', 4], [59, 'rgba(0,15,8,.55)', 5]]) { duong(lui, 1002); g.strokeStyle = mau; g.lineWidth = w; g.stroke(); }
    for (let i = 0; i <= 22; i++) { const a = Math.PI + i / 22 * Math.PI; dinh(g, 400 + Math.cos(a) * 347, 400 + Math.sin(a) * 347, 4.4); }
    g.save(); g.globalCompositeOperation = 'destination-out'; duong(62, 998); g.fillStyle = '#000'; g.fill(); g.restore();
    bong(g, 14, 9, 'rgba(45,30,5,.45)'); hop(g, 0, 1000, 800, 30, 5, doc(g, 0, 1000, 0, 1030, [[0, m.vua[0]], [1, m.vua[2]]])); hop(g, 30, 1030, 740, 18, 4, m.vua[1]); tat(g);
    for (let i = 0; i < 400; i++) tron(g, rnd(4, 796), rnd(1004, 1026), rnd(.5, 1.7), chon([m.gach.a, m.gach.b, '#ffffff']));
    hy(g, 400, 48, 44);
    return c;
  }

  /* ---------- Gạch bông ---------- */
  function vienGach(m, S = 256, mau = m.gach) {
    const [c, g] = tam(S, S); gieo(97);
    const u = S / 256; g.scale(u, u);
    g.fillStyle = mau.nen; g.fillRect(0, 0, 256, 256);
    // bốn góc: một phần tư bông tròn, ghép bốn viên thành hoa
    for (const [x, y, q] of [[0, 0, 0], [256, 0, 1], [256, 256, 2], [0, 256, 3]]) {
      g.save(); g.translate(x, y); g.rotate(q * Math.PI / 2);
      tron(g, 0, 0, 92, mau.a); tron(g, 0, 0, 80, mau.nen); tron(g, 0, 0, 68, mau.d); tron(g, 0, 0, 44, mau.b); tron(g, 0, 0, 26, mau.nen); tron(g, 0, 0, 15, mau.c);
      for (let k = 0; k < 3; k++) { const a = (k + .5) / 3 * Math.PI / 2; tron(g, Math.cos(a) * 56, Math.sin(a) * 56, 6.5, mau.nen); }
      g.restore();
    }
    g.save(); g.translate(128, 128);
    // hoa tám cánh giữa viên
    for (let k = 0; k < 4; k++) {
      g.save(); g.rotate(k * Math.PI / 2 + Math.PI / 4);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(26, -34, 72, -30, 96, 0); g.bezierCurveTo(72, 30, 26, 34, 0, 0); g.fillStyle = mau.a; g.fill();
      g.beginPath(); g.moveTo(16, 0); g.bezierCurveTo(34, -18, 60, -16, 76, 0); g.bezierCurveTo(60, 16, 34, 18, 16, 0); g.fillStyle = mau.d; g.fill();
      g.restore();
      g.save(); g.rotate(k * Math.PI / 2);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -24, 74, 0); g.quadraticCurveTo(30, 24, 0, 0); g.fillStyle = mau.c; g.fill();
      g.beginPath(); g.moveTo(86, 0); g.lineTo(108, -20); g.lineTo(127, 0); g.lineTo(108, 20); g.closePath(); g.fillStyle = mau.b; g.fill();
      tron(g, 108, 0, 6, mau.nen);
      g.restore();
    }
    tron(g, 0, 0, 24, mau.nen); tron(g, 0, 0, 17, mau.b); tron(g, 0, 0, 7, mau.a);
    g.restore();
    // men cũ: lốm đốm và mạch vữa
    for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,252,235,${rnd(.1, .4)})` : `rgba(80,60,30,${rnd(.04, .15)})`; g.fillRect(rnd(256), rnd(256), rnd(.6, 2.6), rnd(.6, 2)); }
    for (let i = 0; i < 18; i++) tron(g, rnd(256), rnd(256), rnd(14, 44), toa(g, 0, 0, 0, 1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']]));
    g.strokeStyle = 'rgba(120,100,70,.55)'; g.lineWidth = 2.4; g.strokeRect(1.2, 1.2, 253.6, 253.6);
    g.strokeStyle = 'rgba(255,255,245,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, 253); g.lineTo(3, 3); g.lineTo(253, 3); g.stroke();
    return c;
  }
  // Sàn gạch nhìn phối cảnh (1600 x 440), phía trên có len chân tường
  function san(m) {
    const gach = vienGach(m), T = gach.getContext('2d').getImageData(0, 0, 256, 256).data;
    const [c, g] = tam(1600, 440);
    const d = g.createImageData(1600, 400), a = d.data;
    const ngang = 400;
    for (let y = 0; y < 400; y++) for (let x = 0; x < 1600; x++) {
      let r = 0, gg = 0, b = 0;
      for (const [ox, oy] of [[.25, .25], [.75, .75], [.25, .75], [.75, .25]]) {
        const z = 520 / (y + oy + ngang * .55), u = (x + ox - 800) * z * .98 + 128, v = z * 520;
        const tu = ((Math.floor(u * 1.6) % 256) + 256) % 256, tv = ((Math.floor(v * 1.6) % 256) + 256) % 256, i = (tv * 256 + tu) * 4;
        r += T[i]; gg += T[i + 1]; b += T[i + 2];
      }
      const j = (y * 1600 + x) * 4; a[j] = r / 4; a[j + 1] = gg / 4; a[j + 2] = b / 4; a[j + 3] = 255;
    }
    g.putImageData(d, 0, 40);
    g.fillStyle = doc(g, 0, 40, 0, 150, [[0, 'rgba(50,35,10,.42)'], [1, 'rgba(50,35,10,0)']]); g.fillRect(0, 40, 1600, 110);
    g.fillStyle = doc(g, 0, 300, 0, 440, [[0, 'rgba(60,40,10,0)'], [1, 'rgba(60,40,10,.16)']]); g.fillRect(0, 300, 1600, 140);
    gieo(5);
    for (let i = 0; i < 4; i++) { g.save(); g.translate(260 + i * 380, 240); g.transform(1, 0, -.8, 1, 0, 0); g.fillStyle = doc(g, -90, 0, 90, 0, [[0, 'rgba(255,244,200,0)'], [.5, 'rgba(255,244,200,.3)'], [1, 'rgba(255,244,200,0)']]); g.fillRect(-90, -200, 180, 400); g.restore(); }
    go(g, m, 0, 0, 1600, 40, false, 2); go3(g, -8, 0, 1616, 40, 6); g.fillStyle = 'rgba(255,248,220,.6)'; g.fillRect(0, 9, 1600, 2);
    return c;
  }

  /* ---------- Lá, hoa ---------- */
  function la(g, m, x, y, goc, dai, rong = .34) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 7, 5, 'rgba(35,45,20,.3)');
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dai * .22, -dai * rong, dai * .68, -dai * rong * .8, dai, 0); g.bezierCurveTo(dai * .68, dai * rong * .8, dai * .22, dai * rong, 0, 0);
    const c = chon(m.la); g.fillStyle = doc(g, 0, -dai * rong, 0, dai * rong, [[0, c], [.48, c], [.52, m.la[0]], [1, m.la[1]]]); g.fill(); tat(g);
    g.strokeStyle = 'rgba(240,250,200,.36)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * .93, 0); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { g.moveTo(dai * i / 5.6, 0); g.lineTo(dai * (i + 1) / 5.6, s * dai * rong * .46); } g.stroke(); g.restore();
  }
  // Một chùm hoa giấy: ba lá bắc mỏng có gân, giữa là nhuỵ trắng nhỏ
  function giayHoa(g, bo, x, y, r, goc) {
    const [c, sang, toi] = bo;
    g.save(); g.translate(x, y); g.rotate(goc); g.scale(1, rnd(.72, 1));
    for (let k = 0; k < 3; k++) {
      g.save(); g.rotate(k * TAU / 3 + rnd(-.16, .16)); bong(g, r * .4, r * .22, 'rgba(70,35,20,.3)');
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .12, -r * .8, r * .76, -r * .72, r * 1.08, 0); g.bezierCurveTo(r * .76, r * .72, r * .12, r * .8, 0, 0);
      g.fillStyle = doc(g, 0, -r * .4, r, r * .35, [[0, toi], [.45, c], [1, sang]]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * .98, 0); for (const s of [-1, 1]) { g.moveTo(r * .24, 0); g.quadraticCurveTo(r * .5, s * r * .12, r * .76, s * r * .34); g.moveTo(r * .46, 0); g.lineTo(r * .84, s * r * .17); } g.stroke(); g.restore();
    }
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 1; g.strokeStyle = '#c9b45a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .22, Math.sin(a) * r * .22); g.stroke(); tron(g, Math.cos(a) * r * .24, Math.sin(a) * r * .24, r * .085, '#fffbe6'); }
    g.restore();
  }
  function su(g, x, y, r, goc) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, r * .34, r * .2, 'rgba(60,40,20,.36)'); tron(g, 0, 0, r * .45, '#fff8ec'); tat(g);
    for (let k = 0; k < 5; k++) {
      g.save(); g.rotate(k * TAU / 5); bong(g, 5, 2, 'rgba(110,80,45,.32)');
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .52, r * .84, -r * .68, r * 1.04, -r * .15); g.bezierCurveTo(r * 1.1, r * .24, r * .68, r * .38, 0, 0);
      g.fillStyle = toa(g, 0, 0, 0, r * 1.05, [[0, '#ec9614'], [.25, '#ffd04a'], [.56, '#fff5da'], [1, '#ffffff']]); g.fill(); tat(g);
      g.strokeStyle = 'rgba(200,165,115,.5)'; g.lineWidth = .9; g.stroke(); g.restore();
    }
    g.restore();
  }
  function hong(g, x, y, r, bo = ['#fbf1dc', '#fffdf6', '#e6cfa4']) {
    const [m, sang, toi] = bo;
    g.save(); g.translate(x, y); bong(g, r * .4, r * .22); tron(g, 0, 0, r * .8, m); tat(g);
    let a = rnd(TAU);
    for (let v = 0; v < 5; v++) {
      const R = r * (1 - v * .17), so = 7 - v;
      for (let k = 0; k < so; k++) {
        a += TAU / so + rnd(-.15, .15); g.save(); g.rotate(a); bong(g, r * .13, r * .05, 'rgba(110,70,30,.3)');
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .25, -R * .74, R * .98, -R * .56, R, 0); g.bezierCurveTo(R * .96, R * .56, R * .28, R * .68, 0, 0);
        g.fillStyle = toa(g, 0, 0, 0, R, [[0, toi], [.55, m], [1, sang]]); g.fill(); tat(g);
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .9; g.beginPath(); g.moveTo(R * .72, -R * .38); g.quadraticCurveTo(R * 1.02, 0, R * .72, R * .38); g.stroke(); g.restore();
      }
    }
    tron(g, 0, 0, r * .1, toi); g.restore();
  }
  const nhai = (g, x, y, n, tam2 = 22) => {
    for (let i = 0; i < n; i++) {
      const px = x + rnd(-tam2, tam2), py = y + rnd(-tam2, tam2), r = rnd(3.4, 6.4);
      g.save(); g.translate(px, py); g.rotate(rnd(TAU)); bong(g, 3, 2, 'rgba(80,60,30,.35)');
      for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.beginPath(); g.ellipse(r * .72, 0, r * .75, r * .4, 0, 0, TAU); g.fillStyle = '#fffdf4'; g.fill(); }
      tat(g); tron(g, 0, 0, r * .28, '#f0c64a'); g.restore();
    }
  };
  const canhNho = (g, ds, w, mau) => { g.beginPath(); g.moveTo(ds[0], ds[1]); g.bezierCurveTo(ds[2], ds[3], ds[4], ds[5], ds[6], ds[7]); g.strokeStyle = mau; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  const bez = (ds, t) => { const u = 1 - t; return [u * u * u * ds[0] + 3 * u * u * t * ds[2] + 3 * u * t * t * ds[4] + t * t * t * ds[6], u * u * u * ds[1] + 3 * u * u * t * ds[3] + 3 * u * t * t * ds[5] + t * t * t * ds[7]]; };

  // Giàn hoa giấy rủ từ góc trên trái (820 x 820)
  function giay(m) {
    const [c, g] = tam(820, 820); gieo(113);
    const CANH = [[-20, 40, 190, -10, 400, 40, 700, 70], [-20, 90, 160, 110, 250, 220, 390, 330], [10, -10, 90, 180, 40, 380, 130, 640], [-10, 150, 90, 200, 110, 290, 220, 420], [200, 10, 330, 90, 400, 130, 480, 200], [-10, 250, 60, 330, 20, 420, 48, 500]];
    for (const ds of CANH) { bong(g, 8, 7, 'rgba(40,30,10,.32)'); canhNho(g, ds, 7, '#6a5232'); tat(g); canhNho(g, ds, 2, '#a88a5c'); }
    for (const ds of CANH) for (let i = 0; i < 38; i++) { const [x, y] = bez(ds, i / 38); la(g, m, x + rnd(-22, 22), y + rnd(-22, 22), rnd(TAU), rnd(24, 56) * (1 - i / 38 * .4), .36); }
    const CUM = [[40, 40, 120], [180, 40, 90], [90, 140, 90], [320, 45, 74], [470, 52, 62], [610, 62, 44], [240, 200, 70], [350, 300, 56], [60, 280, 74], [70, 420, 56], [110, 560, 46], [128, 640, 30], [190, 390, 46], [420, 150, 48], [40, 500, 40], [700, 76, 28], [480, 205, 32]];
    for (const [x, y, R] of CUM) {
      const bo = chon([m.giay[0], m.giay[0], m.giay[1], m.giay[2]]);
      for (let i = 0; i < R / 3.4; i++) { const a = rnd(TAU), d = R * Math.sqrt(rnd()); giayHoa(g, rnd() < .84 ? bo : m.giay[2], x + Math.cos(a) * d, y + Math.sin(a) * d * .82, rnd(14, 27), rnd(TAU)); }
      for (let i = 0; i < 3; i++) la(g, m, x + rnd(-R, R), y + rnd(-R, R), rnd(TAU), rnd(24, 40));
    }
    for (let i = 0; i < 22; i++) giayHoa(g, chon(m.giay), rnd(30, 420), rnd(240, 790) * rnd(.6, 1), rnd(8, 16), rnd(TAU));
    return c;
  }
  // Cụm hoa sứ và nhài trắng đặt góc (620 x 620)
  function cumSu(m) {
    const [c, g] = tam(620, 620); gieo(131);
    for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rnd(-.1, .1), d = rnd(40, 130); la(g, m, 310 + Math.cos(a) * d, 310 + Math.sin(a) * d, a + rnd(-.5, .5), rnd(90, 160), .27); }
    for (let i = 0; i < 9; i++) { const a = rnd(TAU), d = rnd(120, 230); nhai(g, 310 + Math.cos(a) * d, 310 + Math.sin(a) * d, 10); }
    hong(g, 318, 300, 92); hong(g, 205, 372, 60, [m.giay[1][0], m.giay[1][1], m.giay[1][2]]); hong(g, 420, 236, 56);
    for (const [x, y, r] of [[205, 218, 70], [420, 372, 74], [300, 440, 52], [325, 165, 48], [140, 300, 40], [490, 300, 38]]) su(g, x, y, r, rnd(TAU));
    for (let i = 0; i < 6; i++) nhai(g, rnd(180, 440), rnd(180, 440), 4, 16);
    return c;
  }
  // Bó hoa cưới buộc nơ lụa (620 x 760)
  function boHoa(m) {
    const [c, g] = tam(620, 760); gieo(149);
    for (let i = 0; i < 22; i++) { const x = 310 + rnd(-52, 52); bong(g, 5, 3); canhNho(g, [310 + rnd(-20, 20), 440, 310 + (x - 310) * .5, 520, x, 590, 310 + (x - 310) * 2, rnd(660, 736)], rnd(5, 8), chon(['#5d7d3c', '#7b9a4e', '#4a6a32'])); tat(g); }
    for (let i = 0; i < 70; i++) { const a = rnd(TAU), d = rnd(60, 180); la(g, m, 310 + Math.cos(a) * d, 285 + Math.sin(a) * d * .86, a + rnd(-.5, .5), rnd(50, 112), .28); }
    for (let i = 0; i < 12; i++) { const a = rnd(TAU), d = rnd(150, 230); nhai(g, 310 + Math.cos(a) * d, 280 + Math.sin(a) * d * .8, 9, 20); }
    for (const [x, y, r, b] of [[205, 200, 66, 2], [400, 192, 70, 0], [305, 168, 58, 1], [172, 308, 68, 0], [448, 308, 62, 2], [232, 392, 62, 1], [388, 392, 66, 0], [310, 282, 94, 0]]) {
      if (b === 2) su(g, x, y, r * .92, rnd(TAU)); else hong(g, x, y, r, b === 1 ? [m.giay[0][1], '#fff7f0', m.giay[0][0]] : undefined);
    }
    for (let i = 0; i < 9; i++) nhai(g, rnd(170, 450), rnd(190, 410), 4, 14);
    // nơ lụa
    const lua = (x0, y0, x1, y1) => doc(g, x0, y0, x1, y1, [[0, '#fffefa'], [.35, '#eaddc0'], [.62, '#fffaf0'], [1, '#d8c59c']]);
    for (const s of [-1, 1]) {
      bong(g, 12, 8);
      g.beginPath(); g.moveTo(310, 520); g.bezierCurveTo(310 + s * 40, 590, 310 + s * 110, 610, 310 + s * 96, 740); g.lineTo(310 + s * 62, 718); g.lineTo(310 + s * 44, 748); g.bezierCurveTo(310 + s * 70, 630, 310 + s * 16, 600, 296 + s * 6, 540); g.closePath(); g.fillStyle = lua(220, 520, 410, 740); g.fill();
      g.beginPath(); g.moveTo(310, 512); g.bezierCurveTo(310 + s * 70, 440, 310 + s * 150, 462, 310 + s * 132, 520); g.bezierCurveTo(310 + s * 116, 576, 310 + s * 50, 552, 310, 524); g.fillStyle = lua(310, 460, 310 + s * 140, 560); g.fill(); tat(g);
      g.beginPath(); g.moveTo(310 + s * 24, 514); g.quadraticCurveTo(310 + s * 80, 490, 310 + s * 118, 508); g.strokeStyle = 'rgba(150,120,70,.35)'; g.lineWidth = 2.4; g.stroke();
    }
    bong(g, 8, 5); hop(g, 284, 494, 52, 46, 16, lua(284, 494, 336, 540)); tat(g);
    for (let i = -3; i <= 3; i++) tron(g, 310 + i * 7.4, 517 + Math.abs(i), 3.6, toa(g, 308 + i * 7.4, 515, 0, 5, [[0, '#fff'], [1, '#cdbd9a']]));
    return c;
  }
  // Dây hoa ngang đặt trên đầu thẻ (900 x 240)
  function day(m) {
    const [c, g] = tam(900, 240); gieo(163);
    for (const s of [-1, 1]) {
      const ds = [450, 128, 450 + s * 130, 90, 450 + s * 250, 190, 450 + s * 420, 116];
      canhNho(g, ds, 4, '#6a6236');
      for (let i = 0; i < 42; i++) { const t = i / 42, [x, y] = bez(ds, t); la(g, m, x + rnd(-8, 8), y + rnd(-14, 14), (s > 0 ? 0 : Math.PI) + rnd(-1.25, 1.25), rnd(30, 70) * (1 - t * .45)); }
      for (let i = 1; i < 9; i++) { const t = i / 9, [x, y] = bez(ds, t); if (i % 2) giayHoa(g, chon(m.giay), x, y + rnd(-18, 18), 25 - i * 1.4, rnd(TAU)); else su(g, x, y + rnd(-14, 14), 31 - i * 1.8, rnd(TAU)); nhai(g, x + s * 26, y + rnd(-26, 26), 4, 12); }
    }
    for (let i = 0; i < 20; i++) la(g, m, 450 + rnd(-60, 60), 124 + rnd(-24, 24), rnd(TAU), rnd(34, 62));
    hong(g, 450, 120, 52); su(g, 372, 128, 40, 1); su(g, 530, 124, 38, 2.4); giayHoa(g, m.giay[0], 410, 74, 26, 1); giayHoa(g, m.giay[0], 500, 172, 24, 3); nhai(g, 495, 78, 8); nhai(g, 405, 172, 8);
    return c;
  }
  // Chậu cau cảnh (640 x 960)
  function cau(m) {
    const [c, g] = tam(640, 960); gieo(181);
    const than = [[320, 700, 300, 600, 270, 470, 200, 330], [322, 700, 330, 560, 330, 430, 322, 232], [328, 700, 350, 600, 390, 480, 448, 352], [318, 700, 280, 640, 240, 580, 176, 532], [330, 700, 370, 650, 410, 590, 472, 560]];
    const tauLa = (x0, y0, x1, y1, x2, y2, n) => {
      const ds = [x0, y0, x0 + (x1 - x0) * .7, y0 + (y1 - y0) * .9, x1, y1, x2, y2];
      for (let i = 2; i < n; i++) {
        const t = i / n, [x, y] = bez(ds, t), [xs, ys] = bez(ds, Math.min(1, t + .02)), huong = Math.atan2(ys - y, xs - x), dai = (96 + rnd(26)) * Math.sin(Math.min(1, t * .93 + .09) * Math.PI) ** .6;
        for (const s of [-1, 1]) {
          g.save(); g.translate(x, y); g.rotate(huong + s * rnd(.56, .86)); bong(g, 6, 5, 'rgba(25,45,20,.22)');
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .5, -9, dai, s * 5); g.quadraticCurveTo(dai * .5, 8, 0, 0);
          const k = chon(m.la); g.fillStyle = doc(g, 0, 0, dai, 0, [[0, m.la[0]], [.4, k], [1, s > 0 ? m.la[3] : k]]); g.fill(); tat(g);
          g.strokeStyle = 'rgba(235,250,190,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(1, 0); g.lineTo(dai * .9, s * 3.6); g.stroke(); g.restore();
        }
      }
      canhNho(g, ds, 4, '#8fa25a');
    };
    for (const ds of than) { bong(g, 8, 4); canhNho(g, ds, 9, '#7d8a46'); tat(g); canhNho(g, ds, 3, '#b9c07a'); }
    tauLa(200, 330, 90, 200, 20, 350, 24); tauLa(448, 352, 560, 220, 624, 384, 24); tauLa(322, 232, 330, 40, 150, 60, 26); tauLa(322, 240, 380, 60, 552, 112, 24);
    tauLa(200, 332, 150, 140, 60, 140, 22); tauLa(448, 354, 480, 170, 600, 200, 20); tauLa(176, 532, 60, 470, 22, 640, 20); tauLa(472, 560, 590, 500, 618, 668, 20); tauLa(322, 238, 270, 120, 285, 18, 18);
    // đĩa lót và chậu sứ
    const [p, sang, toi, hoa] = m.chau;
    g.fillStyle = toa(g, 320, 930, 10, 220, [[0, 'rgba(40,25,5,.45)'], [1, 'rgba(40,25,5,0)']]); g.save(); g.translate(320, 930); g.scale(1, .16); g.translate(-320, -930); g.beginPath(); g.arc(320, 930, 220, 0, TAU); g.fill(); g.restore();
    const than2 = () => { g.beginPath(); g.moveTo(196, 692); g.bezierCurveTo(168, 760, 186, 850, 236, 920); g.quadraticCurveTo(320, 940, 404, 920); g.bezierCurveTo(454, 850, 472, 760, 444, 692); g.closePath(); };
    bong(g, 16, 8); than2(); g.fillStyle = doc(g, 180, 0, 460, 0, [[0, p], [.22, sang], [.5, p], [1, toi]]); g.fill(); tat(g);
    g.save(); than2(); g.clip();
    for (const y of [722, 736, 890, 904]) { g.fillStyle = hoa; g.fillRect(150, y, 340, 5); }
    for (let i = -1; i < 6; i++) {
      const x = 190 + i * 56;
      g.save(); g.translate(x, 812); for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.ellipse(15, 0, 13, 5.4, 0, 0, TAU); g.fillStyle = hoa; g.fill(); } tron(g, 0, 0, 6, sang); g.restore();
      canhNho(g, [x + 8, 786, x + 24, 760, x + 40, 760, x + 52, 786], 3, hoa); canhNho(g, [x + 8, 840, x + 24, 866, x + 40, 866, x + 52, 840], 3, hoa);
    }
    g.fillStyle = doc(g, 180, 0, 460, 0, [[0, 'rgba(0,0,0,.14)'], [.22, 'rgba(255,255,255,.35)'], [.3, 'rgba(255,255,255,0)'], [.62, 'rgba(0,0,0,0)'], [1, 'rgba(30,15,0,.42)']]); g.fillRect(150, 690, 340, 260);
    g.restore();
    bong(g, 10, 7); hop(g, 178, 668, 284, 34, 14, doc(g, 178, 0, 462, 0, [[0, p], [.22, sang], [.55, p], [1, toi]])); tat(g); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(196, 672, 248, 3);
    for (let i = 0; i < 90; i++) tron(g, rnd(214, 426), rnd(662, 674), rnd(2, 6), chon(['#4a321c', '#6b4a2a', '#35230f']));
    for (let i = 0; i < 12; i++) la(g, m, rnd(240, 400), 672, rnd(-2.8, -.3), rnd(40, 80));
    return c;
  }
  // Chốt đồng: đế tròn và then gạt (320 x 320)
  function chotDe() {
    const [c, g] = tam(320, 320); gieo(7);
    bong(g, 18, 10, 'rgba(20,10,0,.5)'); tron(g, 160, 160, 104, vangDoc(g, 56, 56, 264, 264)); tat(g);
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; tron(g, 160 + Math.cos(a) * 112, 160 + Math.sin(a) * 112, 17, vangDoc(g, 160 + Math.cos(a) * 112 - 17, 160 + Math.sin(a) * 112 - 17, 160 + Math.cos(a) * 112 + 17, 160 + Math.sin(a) * 112 + 17)); }
    tron(g, 160, 160, 108, vangDoc(g, 264, 264, 56, 56)); tron(g, 160, 160, 96, vangDoc(g, 70, 60, 250, 260));
    for (let r = 88; r > 30; r -= 9) { g.strokeStyle = r % 2 ? 'rgba(90,60,10,.35)' : 'rgba(255,245,200,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(160, 160, r, 0, TAU); g.stroke(); }
    for (let k = 0; k < 12; k++) { g.save(); g.translate(160, 160); g.rotate(k * TAU / 12); g.beginPath(); g.ellipse(64, 0, 20, 7, 0, 0, TAU); g.fillStyle = 'rgba(110,72,12,.4)'; g.fill(); g.beginPath(); g.ellipse(63, -1.5, 18, 4, 0, 0, TAU); g.fillStyle = 'rgba(255,238,170,.55)'; g.fill(); g.restore(); }
    return c;
  }
  function chotThen() {
    const [c, g] = tam(320, 320);
    bong(g, 14, 12, 'rgba(20,10,0,.55)');
    hop(g, 18, 141, 284, 38, 19, doc(g, 0, 141, 0, 179, [[0, VANG[3]], [.35, VANG[2]], [.75, VANG[1]], [1, VANG[0]]]));
    for (const x of [30, 290]) tron(g, x, 160, 29, toa(g, x - 9, 150, 0, 36, [[0, VANG[3]], [.5, VANG[2]], [1, VANG[0]]]));
    tron(g, 160, 160, 38, toa(g, 148, 146, 0, 48, [[0, VANG[3]], [.5, VANG[2]], [1, VANG[0]]])); tat(g);
    tron(g, 160, 160, 17, vangDoc(g, 177, 177, 143, 143)); g.strokeStyle = 'rgba(80,52,6,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(149, 166); g.lineTo(171, 154); g.stroke();
    for (const x of [74, 90, 230, 246]) { g.fillStyle = 'rgba(90,60,10,.5)'; g.fillRect(x, 143, 4, 34); g.fillStyle = 'rgba(255,244,200,.8)'; g.fillRect(x + 4, 143, 2.4, 34); }
    return c;
  }
  // Vữa vôi: vân quét loang, lặp liền mạch (640 x 640), dùng kiểu multiply
  function tuong() {
    const [c, g] = tam(640, 640); gieo(211);
    g.fillStyle = '#f8f8f8'; g.fillRect(0, 0, 640, 640);
    const lap = (x, y, ve) => { for (const dx of [-640, 0, 640]) for (const dy of [-640, 0, 640]) { g.save(); g.translate(x + dx, y + dy); ve(); g.restore(); } };
    for (let i = 0; i < 90; i++) { const x = rnd(640), y = rnd(640), r = rnd(40, 130), sang = rnd() < .5, a = rnd(.1, .34); lap(x, y, () => { g.scale(1, rnd(.9, 1.1)); tron(g, 0, 0, r, toa(g, 0, 0, 0, r, sang ? [[0, `rgba(255,255,255,${a * 2})`], [1, 'rgba(255,255,255,0)']] : [[0, `rgba(190,182,165,${a})`], [1, 'rgba(190,182,165,0)']])); }); }
    for (let i = 0; i < 340; i++) { const x = rnd(640), y = rnd(640), w = rnd(16, 80), goc = rnd(-.4, .4) + (rnd() < .5 ? 1.57 : 0), mau = rnd() < .55 ? 'rgba(255,255,255,.55)' : 'rgba(180,170,150,.11)', day2 = rnd(1, 7); lap(x, y, () => { g.rotate(goc); g.strokeStyle = mau; g.lineWidth = day2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w / 2, -6, w, 0); g.stroke(); }); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.9)' : 'rgba(150,140,120,.22)'; g.fillRect(rnd(640), rnd(640), rnd(.6, 1.8), rnd(.6, 1.8)); }
    return c;
  }
  // Nắng lọt qua lá sách: những vệt xiên ấm trên nền trong suốt (900 x 1100)
  function soc() {
    const [c, g] = tam(900, 1100); gieo(223);
    for (const [ox, oy] of [[40, 90], [410, 230]]) {
      g.save(); g.translate(ox, oy); g.transform(1, .46, .1, 1, 0, 0); g.filter = 'blur(5px)';
      for (let y = 0; y < 700; y += 44) {
        g.fillStyle = doc(g, 0, 0, 330, 0, [[0, 'rgba(255,238,170,.3)'], [.12, 'rgba(255,246,200,.95)'], [.8, 'rgba(255,240,180,.8)'], [1, 'rgba(255,232,160,0)']]);
        g.fillRect(rnd(-5, 5), y + (y > 440 ? 18 : 0), 330 + rnd(-14, 14), 23);
      }
      g.filter = 'none'; g.restore();
    }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = toa(g, 420, 520, 150, 600, [[0, '#000'], [.65, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, 900, 1100);
    return c;
  }
  // Bóng lá cau in trên tường (760 x 760), dùng kiểu multiply
  function bongLa() {
    const [c, g] = tam(760, 760); gieo(241);
    g.filter = 'blur(7px)';
    for (const [x1, y1, x2, y2] of [[330, 60, 700, 360], [420, 260, 610, 640], [180, 40, 460, 560], [80, 20, 200, 420], [380, -20, 740, 90]]) {
      const ds = [-20, -20, x1 * .6, y1 * .5, x1, y1, x2, y2];
      canhNho(g, ds, 6, 'rgba(120,95,50,.26)');
      for (let i = 2; i < 30; i++) {
        const t = i / 30, [x, y] = bez(ds, t), [xs, ys] = bez(ds, Math.min(1, t + .02)), h = Math.atan2(ys - y, xs - x), dai = 120 * Math.sin(Math.min(1, t * .9 + .1) * Math.PI) ** .6;
        for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(h + s * rnd(.6, .9)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * .5, -9, dai, 0); g.quadraticCurveTo(dai * .5, 9, 0, 0); g.fillStyle = 'rgba(125,100,55,.2)'; g.fill(); g.restore(); }
      }
    }
    return c;
  }
  // Gạch men trầm cho tấm nền đậm (lặp, 256)
  function gachTram(m) { return vienGach(m, 256, { nen: m.go[1], a: m.go[2], b: m.go[2], c: m.go[0], d: m.go[0] }); }

  const HINH = {
    tuong: () => [tuong(), .8], soc: () => [soc(), .72], 'bong-la': () => [bongLa(), .6], 'chot-de': () => [chotDe(), .9], 'chot-then': () => [chotThen(), .9],
  };
  for (const [ten, m] of Object.entries(MAU)) Object.assign(HINH, {
    [`khung-${ten}`]: () => [khung(m), .86], [`canh-${ten}`]: () => [canhCua(m, false), .82], [`ke-${ten}`]: () => [canhCua(m, true), .82],
    [`vom-${ten}`]: () => [vomAnh(m), .86], [`gach-${ten}`]: () => [vienGach(m), .84], [`tram-${ten}`]: () => [gachTram(m), .8], [`san-${ten}`]: () => [san(m), .82],
    [`giay-${ten}`]: () => [giay(m), .84], [`su-${ten}`]: () => [cumSu(m), .84], [`bo-${ten}`]: () => [boHoa(m), .86], [`day-${ten}`]: () => [day(m), .86], [`cau-${ten}`]: () => [cau(m), .84],
  });
  // đồ nghề cho tools/ve-cuoi.mjs (ảnh cưới minh hoạ)
  window.DO = { MAU, VANG, gieo, rnd, chon, tron, bong, tat, doc, toa, tam, hop, vangDoc, canhCua, vienGach, la, giayHoa, su, hong, nhai, canhNho, bez, boHoa, giay, cau, soc, tuong, bongLa, hy, dinh };
  window.danhSach = Object.keys(HINH);
  window.ve = t => { const [c, q] = HINH[t](); return c.toDataURL('image/webp', q); };
}

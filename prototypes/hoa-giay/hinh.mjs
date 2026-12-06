// Bộ vẽ thủ công cho mẫu "Hiên Hoa Giấy" (hoa-giay):
// Tường vôi vàng nắng phố cổ, mái ngói âm dương, giàn hoa giấy hồng cam (KHÔNG tím), cửa chớp gỗ xanh.
// Mỗi bông hoa giấy vẽ đúng 3 lá bắc mỏng có gân + nhụy kem nhỏ giữa tâm, xếp thành chùm dày rủ nắng.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 23;
  const rnd = (a = 1, b) => {
    seed = (seed * 16807) % 2147483647;
    const r = (seed - 1) / 2147483646;
    return b === undefined ? r * a : a + r * (b - a);
  };
  const hex2rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, t, alpha = 1) => {
    const A = hex2rgb(a), B = hex2rgb(b);
    const r = Math.round(A[0] + (B[0] - A[0]) * t);
    const g = Math.round(A[1] + (B[1] - A[1]) * t);
    const bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return alpha < 1 ? `rgba(${r},${g},${bl},${alpha})` : `rgb(${r},${g},${bl})`;
  };
  const tron = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };

  // Ba bảng màu (KHÔNG tím, KHÔNG trùng tên bien-som)
  const BANG = {
    'nang-hoi-an': {
      tuong: ['#f4dc9e', '#e9c87a', '#d7ae5a'],
      dam: '#163d3b',
      cua: ['#1d5651', '#2c716a', '#113633'],
      ngoi: ['#9b4a2f', '#c26946', '#6b2e1b'],
      hoa: [['#d94b43', '#f48673', '#ffd5c4'], ['#e8684a', '#fba886', '#ffe4d2'], ['#f2b89a', '#fff1e4', '#fffaf4']],
      la: ['#2c5938', '#4a7f4e', '#8bb075'],
      canh: ['#593b28', '#805a3e'],
      go: ['#6e462b', '#4d2e1a', '#8c5d3c'],
      gold: ['#c99538', '#fae29e', '#8b601a'],
      seal: ['#a8382c', '#6e1e16', '#fae4a4'],
      den: ['#e85d48', '#f5a15a', '#6e2218'],
    },
    'xom-hoa-cam': {
      tuong: ['#f6e3be', '#ecd19c', '#dab678'],
      dam: '#3e241b',
      cua: ['#4e3022', '#6e4633', '#2d1810'],
      ngoi: ['#8d3b22', '#b95938', '#5e2311'],
      hoa: [['#c93a24', '#f06e44', '#ffc7a6'], ['#e56228', '#fa9b5e', '#ffe0bf'], ['#f0a868', '#ffdfba', '#fff6e8']],
      la: ['#345a35', '#55804a', '#96b376'],
      canh: ['#4a2d1d', '#734a31'],
      go: ['#5a3621', '#3b2112', '#7a4b2f'],
      gold: ['#cc9334', '#fce39c', '#8c5d16'],
      seal: ['#9c2c1c', '#63170d', '#fce4a2'],
      den: ['#d94624', '#f79c4c', '#61190c'],
    },
    'hien-hoa-trang': {
      tuong: ['#f7e8c4', '#eed8a6', '#ddc084'],
      dam: '#1e3a2c',
      cua: ['#244d38', '#386b51', '#143022'],
      ngoi: ['#9c5838', '#c47a54', '#6d3920'],
      hoa: [['#e8c8be', '#fff4ee', '#ffffff'], ['#e89688', '#fbd1c6', '#fff6f2'], ['#d9d2c0', '#fbf8f0', '#ffffff']],
      la: ['#245234', '#41784e', '#82ad7c'],
      canh: ['#543c2a', '#7c5c42'],
      go: ['#63432b', '#442b19', '#825b3c'],
      gold: ['#bf9238', '#f6df98', '#845f1c'],
      seal: ['#8e352c', '#5d1c16', '#f7e19c'],
      den: ['#e8926a', '#f7cfa2', '#6d3420'],
    },
  };

  /* ---------- Tường vôi vàng nắng có vân vữa & bóng lá (480x480 liền mép 4 chiều) ---------- */
  function veTuong(g, p) {
    const W = 480, H = 480;
    g.fillStyle = p.tuong[1];
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 36; i++) {
      const x = rnd(W), y = rnd(H), r = rnd(40, 110);
      const col = rnd() > 0.5 ? 'rgba(255,250,234,.16)' : mix(p.tuong[2], p.tuong[0], 0.5, 0.14);
      for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
        if (x + dx < -r || x + dx > W + r || y + dy < -r || y + dy > H + r) continue;
        const rg = g.createRadialGradient(x + dx, y + dy, 4, x + dx, y + dy, r);
        rg.addColorStop(0, col);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        tron(g, x + dx, y + dy, r, rg);
      }
    }
    for (let i = 0; i < 2800; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(130,90,42,.08)' : 'rgba(255,252,240,.22)';
      g.fillRect(rnd(W), rnd(H), rnd(1, 3), rnd(1, 2));
    }
  }

  /* ---------- Bụi nắng vàng ấm trên nền hiên đậm (520x520 liền mép 4 chiều) ---------- */
  function veLang(g, p) {
    const W = 520, H = 520;
    for (let i = 0; i < 160; i++) {
      const x = rnd(W), y = rnd(H), r = rnd(1.0, 2.8);
      const col = mix(p.gold[0], '#fff8dc', rnd(), rnd(0.18, 0.56));
      for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
        if (x + dx < -r || x + dx > W + r || y + dy < -r || y + dy > H + r) continue;
        tron(g, x + dx, y + dy, r, col);
      }
    }
  }

  /* ---------- Nét vẽ lá tim & bông hoa giấy 3 lá bắc mỏng có gân ---------- */
  function veLaGiay(g, p, x, y, goc, dai, rong) {
    g.save();
    g.translate(x, y);
    g.rotate(goc);
    g.shadowColor = 'rgba(28,16,8,.2)';
    g.shadowBlur = 4;
    g.shadowOffsetY = 2;
    const grad = g.createLinearGradient(0, 0, dai, 0);
    grad.addColorStop(0, p.la[0]);
    grad.addColorStop(0.58, p.la[1]);
    grad.addColorStop(1, p.la[2]);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(dai * 0.22, -rong * 0.72, dai * 0.72, -rong * 0.56, dai, 0);
    g.bezierCurveTo(dai * 0.72, rong * 0.56, dai * 0.22, rong * 0.72, 0, 0);
    g.closePath();
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,252,235,.35)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * 0.86, 0);
    g.moveTo(dai * 0.35, 0); g.lineTo(dai * 0.58, -rong * 0.28);
    g.moveTo(dai * 0.35, 0); g.lineTo(dai * 0.58, rong * 0.28);
    g.stroke();
    g.restore();
  }

  function veLaBac(g, x, y, goc, dai, rong, m0, m1, m2) {
    g.save();
    g.translate(x, y);
    g.rotate(goc);
    const grad = g.createRadialGradient(dai * 0.25, 0, 1, dai * 0.5, 0, dai * 0.95);
    grad.addColorStop(0, m0);
    grad.addColorStop(0.58, m1);
    grad.addColorStop(1, m2);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(dai * 0.2, -rong * 0.8, dai * 0.78, -rong * 0.7, dai, 0);
    g.bezierCurveTo(dai * 0.78, rong * 0.7, dai * 0.2, rong * 0.8, 0, 0);
    g.closePath();
    g.fill();
    // Viền sáng mép lá bắc giấy mỏng bắt nắng
    g.strokeStyle = 'rgba(255,252,244,.38)';
    g.lineWidth = 0.8;
    g.stroke();
    // Gân lá bắc đặc trưng của hoa giấy
    g.strokeStyle = mix(m0, '#ffffff', 0.22, 0.36);
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(1, 0); g.lineTo(dai * 0.84, 0);
    g.moveTo(dai * 0.32, 0); g.lineTo(dai * 0.62, -rong * 0.34);
    g.moveTo(dai * 0.32, 0); g.lineTo(dai * 0.62, rong * 0.34);
    g.stroke();
    g.restore();
  }

  // Một bông hoa giấy thật gồm 3 lá bắc xoay 120° ôm 3 ống nhụy trắng kem nhỏ xíu
  function veBongGiay(g, p, x, y, r, loai = 0) {
    const [m0, m1, m2] = p.hoa[loai % p.hoa.length];
    const lech = rnd(TAU);
    g.save();
    g.shadowColor = 'rgba(48,18,12,.24)';
    g.shadowBlur = r * 0.32;
    g.shadowOffsetY = r * 0.1;
    for (let k = 0; k < 3; k++) {
      const a = lech + (k / 3) * TAU + rnd(-0.14, 0.14);
      veLaBac(g, x, y, a, r * rnd(0.92, 1.12), r * rnd(0.76, 0.94), m0, m1, m2);
    }
    g.restore();
    for (let k = 0; k < 3; k++) {
      const a = lech + (k / 3) * TAU + 0.5;
      tron(g, x + Math.cos(a) * r * 0.14, y + Math.sin(a) * r * 0.14, Math.max(1.8, r * 0.085), '#fffaf0');
    }
  }

  // Chùm hoa giấy rủ thành từng cụm dày dọc đường cong
  function veChumGiay(g, p, diem, { soCum = 12, soLa = 24, to = 1 } = {}) {
    g.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const [x1, y1] = diem(i / 30), [x2, y2] = diem((i + 1) / 30);
      g.strokeStyle = mix(p.canh[0], p.canh[1], i / 30);
      g.lineWidth = (7 - (i / 30) * 4.5) * to;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    for (let i = 0; i < soLa; i++) {
      const t = (i + 0.4) / soLa;
      const [x, y] = diem(t);
      const [x2, y2] = diem(Math.min(1, t + 0.03));
      const a = Math.atan2(y2 - y, x2 - x) + (i % 2 ? 1 : -1) * rnd(0.65, 1.35);
      veLaGiay(g, p, x + rnd(-10, 10) * to, y + rnd(-10, 10) * to, a, rnd(34, 54) * to, rnd(20, 30) * to);
    }
    for (let i = 0; i < soCum; i++) {
      const t = soCum === 1 ? 0.5 : i / (soCum - 1);
      const [cx, cy] = diem(t);
      const soBong = 2 + (i % 3 === 0 ? 2 : 1);
      for (let b = 0; b < soBong; b++) {
        const px = cx + rnd(-34, 34) * to;
        const py = cy + rnd(-28, 32) * to;
        veBongGiay(g, p, px, py, rnd(22, 34) * to, (i + b) % 3);
      }
    }
  }

  /* ---------- CỔNG HIÊN TƯỜNG VÀNG PHỦ GIÀN HOA GIẤY + MÁI NGÓI ÂM DƯƠNG + XÀ GỖ (900x1260) ---------- */
  function veCong(g, p) {
    const W = 900, H = 1260;
    const lx = 152, rx = 748, topY = 178, archR = 298, archCy = topY + archR, botY = 1170;

    // 1. Bóng đổ cổng hiên
    g.save();
    g.shadowColor = 'rgba(20,12,8,.45)';
    g.shadowBlur = 36;
    g.shadowOffsetY = 18;
    const path = new Path2D();
    path.moveTo(64, 154);
    path.lineTo(W - 64, 154);
    path.lineTo(W - 64, botY);
    path.lineTo(64, botY);
    path.closePath();
    path.moveTo(lx, botY);
    path.lineTo(lx, archCy);
    path.arc(W / 2, archCy, archR, Math.PI, 0, false);
    path.lineTo(rx, botY);
    path.closePath();

    const wallG = g.createLinearGradient(64, 154, W - 64, botY);
    wallG.addColorStop(0, p.tuong[0]);
    wallG.addColorStop(0.5, p.tuong[1]);
    wallG.addColorStop(1, p.tuong[2]);
    g.fillStyle = wallG;
    g.fill(path, 'evenodd');
    g.restore();

    // Vân tường vôi & cột hiên đắp nổi
    g.save();
    g.clip(path, 'evenodd');
    for (let i = 0; i < 42; i++) {
      const x = rnd(64, W - 64), y = rnd(154, botY), r = rnd(30, 95);
      const rg = g.createRadialGradient(x, y, 4, x, y, r);
      rg.addColorStop(0, rnd() > 0.5 ? 'rgba(255,250,232,.22)' : 'rgba(160,110,48,.14)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      tron(g, x, y, r, rg);
    }
    // Bóng mái hiên & giàn hoa hắt xuống tường vàng
    const eaveShadow = g.createLinearGradient(0, 154, 0, 315);
    eaveShadow.addColorStop(0, 'rgba(65,34,14,.42)');
    eaveShadow.addColorStop(1, 'rgba(65,34,14,0)');
    g.fillStyle = eaveShadow;
    g.fillRect(64, 154, W - 128, 160);
    // Phào cột vôi nổi hai bên trụ cổng
    for (const px of [78, W - 104]) {
      const colG = g.createLinearGradient(px, 0, px + 26, 0);
      colG.addColorStop(0, 'rgba(255,250,236,.42)');
      colG.addColorStop(0.5, 'rgba(255,250,236,.08)');
      colG.addColorStop(1, 'rgba(110,70,25,.24)');
      g.fillStyle = colG;
      g.fillRect(px, 160, 26, botY - 160);
    }
    g.restore();

    // Chỉ phào vòm cổ điển chạy viền lòng cổng
    g.strokeStyle = mix(p.gold[0], p.gold[1], 0.5);
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(lx, botY); g.lineTo(lx, archCy);
    g.arc(W / 2, archCy, archR, Math.PI, 0, false);
    g.lineTo(rx, botY);
    g.stroke();
    g.strokeStyle = 'rgba(255,250,236,.75)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(lx - 12, botY); g.lineTo(lx - 12, archCy);
    g.arc(W / 2, archCy, archR + 12, Math.PI, 0, false);
    g.lineTo(rx + 12, botY);
    g.stroke();

    // Bậc thềm đá ong hiên nhà phía dưới
    const baseG = g.createLinearGradient(0, botY - 14, 0, botY + 26);
    baseG.addColorStop(0, '#f5e4c2');
    baseG.addColorStop(0.5, '#d7bc8e');
    baseG.addColorStop(1, '#a98758');
    g.fillStyle = baseG;
    g.beginPath(); g.roundRect(42, botY - 12, W - 84, 38, 8); g.fill();
    g.strokeStyle = 'rgba(255,250,236,.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(48, botY - 10); g.lineTo(W - 48, botY - 10); g.stroke();

    // Xà gỗ hiên dưới mái ngói
    const beamG = g.createLinearGradient(0, 162, 0, 192);
    beamG.addColorStop(0, p.go[2]);
    beamG.addColorStop(0.5, p.go[0]);
    beamG.addColorStop(1, p.go[1]);
    g.fillStyle = beamG;
    g.beginPath(); g.roundRect(46, 164, W - 92, 26, 4); g.fill();

    // 2. Mái ngói âm dương phố cổ trên đỉnh hiên
    g.save();
    g.shadowColor = 'rgba(35,16,8,.42)';
    g.shadowBlur = 18;
    g.shadowOffsetY = 10;
    const roofG = g.createLinearGradient(0, 84, 0, 174);
    roofG.addColorStop(0, p.ngoi[1]);
    roofG.addColorStop(0.65, p.ngoi[0]);
    roofG.addColorStop(1, p.ngoi[2]);
    g.fillStyle = roofG;
    g.beginPath();
    g.moveTo(82, 90);
    g.lineTo(W - 82, 90);
    g.lineTo(W - 30, 172);
    g.lineTo(30, 172);
    g.closePath();
    g.fill();
    g.restore();

    const soNgoi = 17;
    for (let i = 0; i < soNgoi; i++) {
      const u = i / (soNgoi - 1);
      const xTop = 92 + u * (W - 184);
      const xBot = 48 + u * (W - 96);
      const ng = g.createLinearGradient(xBot - 16, 0, xBot + 16, 0);
      ng.addColorStop(0, p.ngoi[2]);
      ng.addColorStop(0.45, p.ngoi[1]);
      ng.addColorStop(1, p.ngoi[2]);
      g.strokeStyle = ng;
      g.lineWidth = 18;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(xTop, 95); g.lineTo(xBot, 168); g.stroke();
      tron(g, xBot, 172, 13, p.ngoi[2]);
      tron(g, xBot, 172, 9, p.ngoi[1]);
    }

    // 3. GIÀN HOA GIẤY NỞ RỘ PHỦ TRÊN MÁI NGÓI VÀ RỦ XUỐNG HAI BÊN VÒM HIÊN
    veChumGiay(g, p, t => [
      48 + t * 804,
      194 - Math.sin(t * Math.PI) * 102 + Math.sin(t * 7) * 14,
    ], { soCum: 17, soLa: 36, to: 1.14 });

    veChumGiay(g, p, t => [
      114 - Math.sin(t * Math.PI * 0.8) * 32 + Math.sin(t * 5) * 14,
      195 + t * 560,
    ], { soCum: 12, soLa: 24, to: 1.0 });

    veChumGiay(g, p, t => [
      786 + Math.sin(t * Math.PI * 0.8) * 32 - Math.sin(t * 5) * 14,
      195 + t * 500,
    ], { soCum: 11, soLa: 22, to: 0.96 });

    veChumGiay(g, p, t => [82 + t * 88, 1140 - t * 65], { soCum: 4, soLa: 9, to: 0.84 });
    veChumGiay(g, p, t => [818 - t * 88, 1140 - t * 65], { soCum: 4, soLa: 9, to: 0.84 });
  }

  /* ---------- CÁNH CỬA GỖ CHỚP XANH CỔ ĐIỂN (320x820, dùng cho 2 cánh trái/phải) ---------- */
  function veCua(g, p) {
    const W = 320, H = 820;
    const frameG = g.createLinearGradient(0, 0, W, 0);
    frameG.addColorStop(0, p.cua[2]);
    frameG.addColorStop(0.22, p.cua[1]);
    frameG.addColorStop(0.82, p.cua[0]);
    frameG.addColorStop(1, p.cua[2]);
    g.fillStyle = frameG;
    g.fillRect(0, 0, W, H);

    for (let x = 0; x < W; x += 4) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,250,235,.04)' : 'rgba(0,0,0,.07)';
      g.fillRect(x, 0, 2, H);
    }

    const veOChop = (y0, y1) => {
      g.fillStyle = p.cua[2];
      g.fillRect(34, y0, W - 68, y1 - y0);
      g.strokeStyle = 'rgba(255,244,216,.24)';
      g.lineWidth = 2;
      g.strokeRect(34, y0, W - 68, y1 - y0);
      const step = 22;
      for (let y = y0 + 10; y < y1 - 12; y += step) {
        const sg = g.createLinearGradient(0, y, 0, y + 16);
        sg.addColorStop(0, p.cua[1]);
        sg.addColorStop(0.62, p.cua[0]);
        sg.addColorStop(1, p.cua[2]);
        g.fillStyle = sg;
        g.fillRect(40, y, W - 80, 14);
        g.fillStyle = 'rgba(255,248,228,.22)';
        g.fillRect(40, y, W - 80, 1.5);
        g.fillStyle = 'rgba(0,0,0,.38)';
        g.fillRect(40, y + 14, W - 80, 5);
      }
    };
    veOChop(44, 488);

    g.fillStyle = p.cua[0];
    g.fillRect(34, 522, W - 68, 250);
    g.strokeStyle = p.cua[2];
    g.lineWidth = 6;
    g.strokeRect(34, 522, W - 68, 250);
    g.strokeStyle = mix(p.gold[0], p.gold[1], 0.5, 0.45);
    g.lineWidth = 2;
    g.strokeRect(48, 536, W - 96, 222);

    const hx = W - 24, hy = 468;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.45)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    const brass = g.createRadialGradient(hx - 4, hy - 4, 2, hx, hy, 18);
    brass.addColorStop(0, '#fff7d4');
    brass.addColorStop(0.5, p.gold[1]);
    brass.addColorStop(1, p.gold[2]);
    tron(g, hx, hy, 14, brass);
    g.strokeStyle = brass;
    g.lineWidth = 5;
    g.beginPath(); g.arc(hx, hy + 24, 15, 0, TAU); g.stroke();
    g.restore();

    g.strokeStyle = 'rgba(255,234,175,.28)';
    g.lineWidth = 2;
    g.strokeRect(2, 2, W - 4, H - 4);
  }

  /* ---------- GIÀN HOA GIẤY LEO DỌC HIÊN (260x960 liền mép theo chiều dọc) ---------- */
  function veGian(g, p) {
    const W = 260, H = 960;
    // Thanh lam gỗ dọc hiên nhà
    g.save();
    g.shadowColor = 'rgba(20,10,4,.26)';
    g.shadowBlur = 10;
    g.shadowOffsetX = 4;
    const postG = g.createLinearGradient(14, 0, 34, 0);
    postG.addColorStop(0, p.go[2]);
    postG.addColorStop(0.5, p.go[0]);
    postG.addColorStop(1, p.go[1]);
    g.fillStyle = postG;
    g.fillRect(14, 0, 20, H);
    g.restore();

    // Thanh ngang giàn gỗ đều đặn
    for (let y = 60; y < H; y += 160) {
      const rg = g.createLinearGradient(0, y, 0, y + 12);
      rg.addColorStop(0, p.go[2]);
      rg.addColorStop(1, p.go[1]);
      g.fillStyle = rg;
      g.fillRect(0, y, 130, 11);
      tron(g, 24, y + 5.5, 3, p.gold[1]);
    }

    // Dây leo gỗ uốn lượn liền mạch trên-dưới
    const vx = y => 38 + Math.sin((y / H) * TAU * 2) * 20;
    g.lineCap = 'round';
    for (let y = 0; y < H; y += 8) {
      const y2 = y + 8;
      g.strokeStyle = y % 32 < 16 ? p.canh[0] : p.canh[1];
      g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(vx(y), y); g.lineTo(vx(y2), y2); g.stroke();
    }

    // Lá tim xanh & chùm hoa giấy hồng cam nở dọc giàn (lặp liền mạch ở y=0 và y=H)
    for (let y = 20; y < H; y += 28) {
      const x = vx(y);
      const side = ((y / 28) % 2 ? 1 : 0.45);
      veLaGiay(g, p, x, y, rnd(-0.6, 0.9) * side, rnd(32, 52), rnd(18, 28));
      if (y % 56 === 20) {
        veLaGiay(g, p, x + 10, y + 10, rnd(0.2, 1.1), rnd(28, 44), rnd(16, 24));
      }
    }
    const cumY = [60, 190, 310, 440, 560, 690, 820, 930];
    cumY.forEach((cy, idx) => {
      const cx = vx(cy) + 26 + (idx % 2) * 32;
      veBongGiay(g, p, cx, cy, rnd(26, 36), idx % 3);
      veBongGiay(g, p, cx + rnd(-22, 26), cy + rnd(-22, 24), rnd(20, 30), (idx + 1) % 3);
      veBongGiay(g, p, cx + rnd(-18, 30), cy + rnd(10, 36), rnd(18, 26), (idx + 2) % 3);
    });
  }

  /* ---------- ĐÈN LỒNG HỘI AN TREO THẺ LỄ (260x340) ---------- */
  function veDen(g, p) {
    const W = 260, H = 340, cx = 130, cy = 178, rx = 74, ry = 82;
    // Dây treo đồng
    g.strokeStyle = p.gold[0];
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, cy - ry - 10); g.stroke();

    // Hào quang ấm quanh đèn lồng
    const halo = g.createRadialGradient(cx, cy, 18, cx, cy, 126);
    halo.addColorStop(0, 'rgba(255,232,164,.46)');
    halo.addColorStop(1, 'rgba(255,232,164,0)');
    tron(g, cx, cy, 126, halo);

    // Thân đèn lồng lụa Hội An
    g.save();
    g.shadowColor = 'rgba(26,12,6,.36)';
    g.shadowBlur = 18;
    g.shadowOffsetY = 8;
    const bodyG = g.createRadialGradient(cx - 18, cy - 22, 8, cx, cy, ry * 1.1);
    bodyG.addColorStop(0, '#fff5d0');
    bodyG.addColorStop(0.45, p.den[1]);
    bodyG.addColorStop(0.82, p.den[0]);
    bodyG.addColorStop(1, p.den[2]);
    g.fillStyle = bodyG;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    g.fill();
    g.restore();

    // Nan tre uốn cong dọc thân đèn
    g.save();
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
    g.strokeStyle = 'rgba(92,28,16,.28)';
    g.lineWidth = 2;
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
      g.beginPath();
      g.ellipse(cx, cy, Math.max(8, Math.abs(k) * rx), ry, 0, 0, TAU);
      g.stroke();
    }
    g.restore();

    // Khung gỗ & đồng trên/dưới đèn
    const capG = g.createLinearGradient(cx - 28, 0, cx + 28, 0);
    capG.addColorStop(0, p.go[1]); capG.addColorStop(0.5, p.gold[1]); capG.addColorStop(1, p.go[1]);
    g.fillStyle = capG;
    g.beginPath(); g.roundRect(cx - 26, cy - ry - 12, 52, 16, 4); g.fill();
    g.beginPath(); g.roundRect(cx - 26, cy + ry - 4, 52, 16, 4); g.fill();

    // Tua rua lụa đỏ/vàng phía dưới
    for (let i = -3; i <= 3; i++) {
      g.strokeStyle = i % 2 ? p.den[0] : p.gold[0];
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + i * 3.2, cy + ry + 12);
      g.lineTo(cx + i * 4.5, H - 14 - Math.abs(i) * 3);
      g.stroke();
    }
    tron(g, cx, cy + ry + 16, 7, p.gold[1]);
  }

  /* ---------- CHÙM HOA GÓC HIÊN (480x480) ---------- */
  function veGoc(g, p) {
    veChumGiay(g, p, t => [14 + t * 355, 22 + Math.sin(t * 3.2) * 32 + t * 24], { soCum: 7, soLa: 15, to: 0.92 });
    veChumGiay(g, p, t => [24 + Math.sin(t * 3.5) * 26 + t * 22, 16 + t * 350], { soCum: 7, soLa: 15, to: 0.88 });
  }

  /* ---------- CỤM HOA ĐƠN TRANG TRÍ GÓC (320x320) ---------- */
  function veBong(g, p) {
    for (let i = 0; i < 6; i++) {
      veLaGiay(g, p, 160, 160, (i / 6) * TAU + 0.2, rnd(84, 114), 46);
    }
    veBongGiay(g, p, 160, 156, 62, 0);
    veBongGiay(g, p, 112, 198, 44, 1);
    veBongGiay(g, p, 212, 134, 42, 2);
  }

  /* ---------- DẢI HOA GIẤY NGANG CHIA ĐOẠN (900x220) ---------- */
  function veNhanh(g, p) {
    veChumGiay(g, p, t => [70 + t * 760, 112 + Math.sin(t * Math.PI * 2) * 24], { soCum: 10, soLa: 20, to: 0.78 });
  }

  /* ---------- TRIỆN SONG HỶ ĐỒNG & GỐM SON (520x520) ---------- */
  function veHy(g, p) {
    const cx = 260, cy = 260, R = 160;
    const glow = g.createRadialGradient(cx, cy, 110, cx, cy, 245);
    glow.addColorStop(0, mix(p.gold[1], p.gold[0], 0.5, 0.3));
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    tron(g, cx, cy, 245, glow);

    veLaGiay(g, p, 112, 340, 2.35, 64, 28);
    veLaGiay(g, p, 408, 180, -0.7, 64, 28);

    g.save();
    g.shadowColor = 'rgba(42,14,10,.36)';
    g.shadowBlur = 24;
    g.shadowOffsetY = 10;
    const bg = g.createRadialGradient(cx - 38, cy - 38, 16, cx, cy, R);
    bg.addColorStop(0, p.seal[0]);
    bg.addColorStop(1, p.seal[1]);
    tron(g, cx, cy, R, bg);
    g.restore();

    const rim = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, p.gold[1]);
    rim.addColorStop(0.5, p.gold[0]);
    rim.addColorStop(1, p.gold[1]);
    g.strokeStyle = rim;
    g.lineWidth = 11;
    g.beginPath(); g.arc(cx, cy, R * 0.92, 0, TAU); g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, R * 0.81, 0, TAU); g.stroke();

    g.fillStyle = p.seal[2];
    g.font = '700 182px "Microsoft YaHei","SimSun",serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('囍', cx, cy + 10);

    veBongGiay(g, p, 134, 358, 38, 0);
    veBongGiay(g, p, 386, 162, 36, 1);
  }

  const KICH_THUOC = {
    tuong: [480, 480, veTuong],
    lang: [520, 520, veLang],
    cong: [900, 1260, veCong],
    cua: [320, 820, veCua],
    gian: [260, 960, veGian],
    den: [260, 340, veDen],
    goc: [480, 480, veGoc],
    bong: [320, 320, veBong],
    nhanh: [900, 220, veNhanh],
    hy: [520, 520, veHy],
  };

  window.danhSach = Object.keys(BANG).flatMap(t => Object.keys(KICH_THUOC).map(k => `${k}-${t}`));
  window.ve = ten => {
    const i = ten.indexOf('-');
    const loai = ten.slice(0, i);
    const topic = ten.slice(i + 1);
    const [W, H, fn] = KICH_THUOC[loai];
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    seed = [...ten].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 99991, 23);
    fn(g, BANG[topic]);
    return c.toDataURL('image/webp', 0.92);
  };
}

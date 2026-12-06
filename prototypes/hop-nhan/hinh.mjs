// Bộ vẽ thủ công nâng cao cho mẫu "Hộp Nhẫn Nhung" (hop-nhan):
// - Nền nhung tuyết & lụa ngà liền mạch 100% (toroidal wrap, không vết ghép ô)
// - Hộp nhẫn nhung 3D có độ nổi khối, bo nẹp đồng, bản lề, khóa bấm, lót lụa xếp ly rẻ quạt
// - Vòng hào quang nẹp đồng + cụm hoa hồng trắng, lá xanh trầm & ngọc trai ôm chân hộp
// - Cặp nhẫn cưới vàng & kim cương đa giác + nhẫn đơn lăn dọc trang + chân dung vẽ cọ đồng bộ
// 3 bảng màu: luc-bao, lam-dem, nau-tram. KHÔNG tím, KHÔNG đỏ tràn lan.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 37;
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

  const BANG = {
    'luc-bao': {
      nhung: ['#061b15', '#0b2b22', '#134234', '#1d5846'],
      lua: ['#fcf7eb', '#f4ebd7', '#e5d7be'],
      vang: ['#fff4c8', '#e5c16c', '#b7882f', '#6e4c10'],
      ngoc: ['#fffdf8', '#ece2ce'],
      hoa: ['#fffdf7', '#f5e8d0', '#dfc7a3'],
      la: ['#1e4637', '#356854', '#558c74'],
      vest: ['#0d2b22', '#174638'],
      vay: ['#fffdf8', '#f2e8d5'],
    },
    'lam-dem': {
      nhung: ['#071224', '#0d1e3b', '#17315c', '#23467a'],
      lua: ['#f9f7f0', '#ede8db', '#dcd4c2'],
      vang: ['#fff0c2', '#e0b764', '#b0822d', '#69470f'],
      ngoc: ['#fcfbff', '#e3dfd6'],
      hoa: ['#fcfaf4', '#ede5d5', '#d5c7af'],
      la: ['#1f3858', '#36567d', '#5579a3'],
      vest: ['#0d1e3b', '#1b3560'],
      vay: ['#fcfaf4', '#ebe5d8'],
    },
    'nau-tram': {
      nhung: ['#170d08', '#261710', '#3b241a', '#523426'],
      lua: ['#fbf3e6', '#f0e2cc', '#dfcab0'],
      vang: ['#fff0be', '#e0b45c', '#ab7b26', '#65420d'],
      ngoc: ['#fffaf0', '#e9dac5'],
      hoa: ['#fffaf0', '#f1e0c8', '#d7bc99'],
      la: ['#3b2a1e', '#5a412e', '#7d5f47'],
      vest: ['#281710', '#41281d'],
      vay: ['#fffaf0', '#efe0cb'],
    },
  };

  function rrPath(g, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + k, y);
    g.lineTo(x + w - k, y);
    g.quadraticCurveTo(x + w, y, x + w, y + k);
    g.lineTo(x + w, y + h - k);
    g.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
    g.lineTo(x + k, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - k);
    g.lineTo(x, y + k);
    g.quadraticCurveTo(x, y, x + k, y);
    g.closePath();
  }

  function goldGrad(g, p, x0, y0, x1, y1) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, p.vang[0]);
    gr.addColorStop(0.28, p.vang[1]);
    gr.addColorStop(0.54, p.vang[2]);
    gr.addColorStop(0.76, p.vang[0]);
    gr.addColorStop(1, p.vang[3]);
    return gr;
  }

  function velvetGrain(g, p, x, y, w, h, density = 3600) {
    g.save();
    for (let i = 0; i < density; i++) {
      const px = x + rnd(w), py = y + rnd(h);
      const bright = rnd() > 0.45;
      g.fillStyle = bright
        ? mix(p.nhung[3], '#ffffff', 0.16, rnd(0.03, 0.1))
        : mix(p.nhung[0], '#000000', 0.4, rnd(0.05, 0.16));
      g.fillRect(px, py, rnd(1, 2.2), rnd(1, 2.2));
    }
    g.lineWidth = 0.7;
    for (let i = 0; i < density * 0.22; i++) {
      const px = x + rnd(w), py = y + rnd(h), ang = rnd(-0.6, 0.6);
      g.strokeStyle = rnd() > 0.5 ? mix(p.nhung[3], '#ffffff', 0.12, 0.08) : mix(p.nhung[0], '#000000', 0.3, 0.11);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(ang) * 4, py + Math.sin(ang) * 4);
      g.stroke();
    }
    g.restore();
  }

  /* ---------- 1. Nền nhung tuyết liền mạch tuyệt đối (480x480) ---------- */
  function veNhung(g, p) {
    const W = 480, H = 480;
    g.fillStyle = p.nhung[1];
    g.fillRect(0, 0, W, H);

    // Loang nhung quấn biên (toroidal wrap) để ghép 100% không vết nối
    for (let i = 0; i < 24; i++) {
      const cx = rnd(W), cy = rnd(H), r = rnd(60, 130);
      const bright = rnd() > 0.48;
      const c0 = bright ? mix(p.nhung[3], '#ffffff', 0.06, 0.18) : mix(p.nhung[0], '#000000', 0.35, 0.2);
      for (const ox of [-W, 0, W]) {
        for (const oy of [-H, 0, H]) {
          const x = cx + ox, y = cy + oy;
          if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
          const rg = g.createRadialGradient(x, y, 4, x, y, r);
          rg.addColorStop(0, c0);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          tron(g, x, y, r, rg);
        }
      }
    }

    // Lưới chần kim tuyến cực mảnh (bước 80 chia hết 480)
    g.save();
    g.strokeStyle = mix(p.vang[1], p.nhung[3], 0.65, 0.065);
    g.lineWidth = 1;
    const step = 80;
    for (let i = -H; i <= W + H; i += step) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke();
      g.beginPath(); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke();
    }
    g.restore();

    velvetGrain(g, p, 0, 0, W, H, 4500);
  }

  /* ---------- 2. Nền lụa ngà liền mạch tuyệt đối (480x480) ---------- */
  function veLua(g, p) {
    const W = 480, H = 480;
    g.fillStyle = p.lua[1];
    g.fillRect(0, 0, W, H);

    // Ánh lụa quấn biên
    for (let i = 0; i < 16; i++) {
      const cx = rnd(W), cy = rnd(H), r = rnd(60, 130);
      const c0 = rnd() > 0.5 ? 'rgba(255,255,255,0.22)' : mix(p.lua[2], '#806a48', 0.14, 0.08);
      for (const ox of [-W, 0, W]) {
        for (const oy of [-H, 0, H]) {
          const x = cx + ox, y = cy + oy;
          if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
          const rg = g.createRadialGradient(x, y, 4, x, y, r);
          rg.addColorStop(0, c0);
          rg.addColorStop(1, 'rgba(255,255,255,0)');
          tron(g, x, y, r, rg);
        }
      }
    }

    // Sớ lụa tơ tằm đan mịn
    for (let i = 0; i < 2000; i++) {
      const x = rnd(W), y = rnd(H), len = rnd(8, 28);
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.3)' : mix(p.lua[2], '#806a48', 0.2, 0.08);
      g.fillRect(x, y, len, 1);
      if (x + len > W) g.fillRect(x - W, y, len, 1);
    }
  }

  /* ---------- 3. Vòng hào quang đồng & chấm ngọc sau hộp nhẫn (900x900) ---------- */
  function veVong(g, p) {
    const cx = 450, cy = 450;
    // Hào quang dịu
    const aura = g.createRadialGradient(cx, cy, 80, cx, cy, 430);
    aura.addColorStop(0, mix(p.vang[0], '#ffffff', 0.25, 0.28));
    aura.addColorStop(0.55, mix(p.vang[1], p.nhung[2], 0.35, 0.12));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    tron(g, cx, cy, 430, aura);

    // 2 vòng đồng mảnh + vòng chấm ngọc trai
    g.strokeStyle = mix(p.vang[1], '#ffffff', 0.2, 0.48);
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(cx, cy, 355, 0, TAU); g.stroke();
    g.lineWidth = 1.2;
    g.strokeStyle = mix(p.vang[1], '#ffffff', 0.2, 0.28);
    g.beginPath(); g.arc(cx, cy, 326, 0, TAU); g.stroke();

    const dots = 48;
    for (let i = 0; i < dots; i++) {
      const a = (i / dots) * TAU;
      const x = cx + Math.cos(a) * 382, y = cy + Math.sin(a) * 382;
      const r = i % 4 === 0 ? 5.2 : 2.8;
      tron(g, x, y, r, i % 4 === 0 ? p.vang[0] : mix(p.vang[1], '#ffffff', 0.2, 0.65));
    }
  }

  /* ---------- 4. Cụm hoa hồng trắng, lá xanh & ngọc trai ôm chân hộp (1100x480) ---------- */
  function drawRose(g, p, cx, cy, R) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.42)';
    g.shadowBlur = 12;
    g.shadowOffsetY = 5;
    for (const [scale, count, cA, cB] of [
      [1.0, 7, p.hoa[1], p.hoa[2]],
      [0.72, 6, p.hoa[0], p.hoa[1]],
      [0.45, 5, '#ffffff', p.hoa[0]],
    ]) {
      const rot0 = rnd(TAU);
      for (let i = 0; i < count; i++) {
        const a = rot0 + (i / count) * TAU;
        const r = R * scale;
        const px = cx + Math.cos(a) * r * 0.44;
        const py = cy + Math.sin(a) * r * 0.44;
        const gr = g.createRadialGradient(px - r * 0.12, py - r * 0.12, r * 0.08, px, py, r * 0.65);
        gr.addColorStop(0, cA);
        gr.addColorStop(1, cB);
        tron(g, px, py, r * 0.52, gr);
      }
    }
    tron(g, cx, cy, R * 0.18, p.vang[1]);
    tron(g, cx - 2, cy - 2, R * 0.09, p.vang[0]);
    g.restore();
  }

  function drawLeaf(g, p, x, y, ang, len, wid) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.shadowColor = 'rgba(0,0,0,0.34)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, p.la[0]);
    gr.addColorStop(0.55, p.la[1]);
    gr.addColorStop(1, p.la[2]);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -wid, len, 0);
    g.quadraticCurveTo(len * 0.45, wid, 0, 0);
    g.fill();
    g.strokeStyle = 'rgba(255,248,220,0.22)';
    g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(4, 0); g.lineTo(len * 0.85, 0); g.stroke();
    g.restore();
  }

  function drawPearl(g, p, x, y, r) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.38)';
    g.shadowBlur = 6;
    g.shadowOffsetY = 2;
    const pg = g.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.55, p.ngoc[0]);
    pg.addColorStop(1, p.ngoc[1]);
    tron(g, x, y, r, pg);
    g.restore();
  }

  function veCumHoa(g, p) {
    // Hai chùm trái và phải ôm lấy chân hộp nhẫn
    const side = (cx, dir) => {
      for (const [ang, len, wid] of [
        [-2.4, 155, 30], [-1.9, 170, 32], [-1.45, 130, 26], [-2.8, 125, 24],
        [0.4, 135, 25], [0.8, 120, 22], [2.5, 145, 28],
      ]) {
        const a = dir > 0 ? ang : Math.PI - ang;
        drawLeaf(g, p, cx, 320, a, len, wid);
      }
      // Chuỗi lá bạch đàn rủ mảnh
      for (let i = 0; i < 6; i++) {
        const px = cx + dir * (i * 22 + 24);
        const py = 225 - i * 16;
        drawPearl(g, p, px, py, 6.5 - i * 0.5);
      }
      drawRose(g, p, cx - dir * 14, 315, 58);
      drawRose(g, p, cx + dir * 56, 355, 46);
      drawRose(g, p, cx - dir * 68, 255, 42);
      drawRose(g, p, cx + dir * 18, 248, 34);
      drawPearl(g, p, cx + dir * 32, 310, 9);
      drawPearl(g, p, cx - dir * 48, 342, 8);
      drawPearl(g, p, cx + dir * 82, 322, 6);
    };
    side(185, 1);
    side(915, -1);
  }

  /* ---------- 5. Góc chạm đồng & ngọc trai (360x360) ---------- */
  function veGoc(g, p) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.42)';
    g.shadowBlur = 12;
    g.shadowOffsetY = 5;

    g.strokeStyle = goldGrad(g, p, 14, 14, 280, 280);
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(22, 312); g.lineTo(22, 54);
    g.quadraticCurveTo(22, 22, 54, 22);
    g.lineTo(312, 22);
    g.stroke();

    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(36, 280); g.lineTo(36, 62);
    g.quadraticCurveTo(36, 36, 62, 36);
    g.lineTo(280, 36);
    g.stroke();

    const scroll = (sx, sy, rot) => {
      g.save();
      g.translate(sx, sy);
      g.rotate(rot);
      g.strokeStyle = goldGrad(g, p, -10, -10, 90, 90);
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(36, -12, 68, 8, 56, 42);
      g.bezierCurveTo(46, 66, 18, 58, 22, 36);
      g.bezierCurveTo(25, 22, 40, 26, 36, 38);
      g.stroke();
      g.restore();
    };
    scroll(48, 48, 0);
    scroll(48, 48, Math.PI / 2);
    g.restore();

    drawLeaf(g, p, 62, 66, 0.25, 48, 12);
    drawLeaf(g, p, 64, 64, 1.32, 46, 12);
    drawRose(g, p, 54, 54, 22);
    drawPearl(g, p, 98, 42, 5.5);
    drawPearl(g, p, 42, 98, 5.5);
    drawPearl(g, p, 144, 34, 4);
    drawPearl(g, p, 34, 144, 4);
  }

  /* ---------- 6. Thân hộp nhẫn nhung & khe đệm lụa (1000x820) ---------- */
  function veHopThan(g, p) {
    const x = 110, y = 170, w = 780, h = 540, r = 56;

    // Bóng đổ dày dưới đáy hộp
    g.save();
    const sh = g.createRadialGradient(500, 715, 70, 500, 715, 445);
    sh.addColorStop(0, 'rgba(0,0,0,0.78)');
    sh.addColorStop(0.58, 'rgba(0,0,0,0.36)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.beginPath(); g.ellipse(500, 712, 450, 78, 0, 0, TAU); g.fill();
    g.restore();

    // Chân đế đồng chạm khắc phía dưới
    g.save();
    rrPath(g, x + 22, y + h - 38, w - 44, 62, 26);
    g.fillStyle = goldGrad(g, p, x, y + h - 38, x + w, y + h + 24);
    g.fill();
    g.restore();

    // Thân hộp nhung phía trước (tạo chiều sâu khối 3D rõ rệt)
    g.save();
    rrPath(g, x, y + 68, w, h - 54, r);
    const bodyG = g.createLinearGradient(x, y + 68, x + w, y + h + 14);
    bodyG.addColorStop(0, p.nhung[2]);
    bodyG.addColorStop(0.2, p.nhung[1]);
    bodyG.addColorStop(0.75, p.nhung[0]);
    bodyG.addColorStop(1, p.nhung[1]);
    g.fillStyle = bodyG;
    g.fill();
    g.clip();
    velvetGrain(g, p, x, y + 68, w, h - 54, 4600);
    // Bo sáng dọc cạnh trái/phải của khối nhung
    const sideL = g.createLinearGradient(x, 0, x + 76, 0);
    sideL.addColorStop(0, 'rgba(255,255,255,0.16)');
    sideL.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sideL; g.fillRect(x, y + 68, 76, h);
    g.restore();

    // Nẹp góc đồng 2 góc dưới trước
    for (const [bx, sx] of [[x + 4, 1], [x + w - 48, -1]]) {
      g.save();
      rrPath(g, bx, y + h - 52, 44, 48, 14);
      g.fillStyle = goldGrad(g, p, bx, y + h - 52, bx + 44, y + h);
      g.fill();
      g.restore();
    }

    // Vành miệng hộp nẹp đồng sáng
    g.save();
    rrPath(g, x, y, w, h - 120, r);
    g.fillStyle = goldGrad(g, p, x, y, x + w, y + h - 120);
    g.fill();
    g.strokeStyle = p.vang[3];
    g.lineWidth = 3;
    g.stroke();
    g.restore();

    // Lòng đệm nhung bên trong + khe nhẫn sâu
    g.save();
    rrPath(g, x + 22, y + 20, w - 44, h - 160, r - 14);
    const inG = g.createRadialGradient(500, 330, 40, 500, 355, 420);
    inG.addColorStop(0, p.nhung[3]);
    inG.addColorStop(0.6, p.nhung[1]);
    inG.addColorStop(1, p.nhung[0]);
    g.fillStyle = inG;
    g.fill();
    g.clip();

    const padTop = g.createLinearGradient(0, y + 20, 0, 385);
    padTop.addColorStop(0, mix(p.nhung[0], '#000000', 0.35, 0.72));
    padTop.addColorStop(0.55, mix(p.nhung[3], '#ffffff', 0.08, 0.36));
    padTop.addColorStop(1, mix(p.nhung[0], '#000000', 0.78, 0.88));
    g.fillStyle = padTop;
    g.fillRect(x + 22, y + 20, w - 44, 200);

    const padBot = g.createLinearGradient(0, 382, 0, y + h - 140);
    padBot.addColorStop(0, mix(p.nhung[0], '#000000', 0.82, 0.88));
    padBot.addColorStop(0.32, mix(p.nhung[3], '#ffffff', 0.1, 0.42));
    padBot.addColorStop(1, mix(p.nhung[0], '#000000', 0.32, 0.72));
    g.fillStyle = padBot;
    g.fillRect(x + 22, 382, w - 44, 185);

    for (const sy of [372, 390]) {
      g.strokeStyle = 'rgba(0,0,0,0.82)';
      g.lineWidth = 7.5;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + 110, sy); g.lineTo(x + w - 110, sy); g.stroke();
      g.strokeStyle = mix(p.nhung[3], '#ffffff', 0.18, 0.28);
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 114, sy + 5); g.lineTo(x + w - 114, sy + 5); g.stroke();
    }
    velvetGrain(g, p, x + 22, y + 20, w - 44, h - 160, 3200);
    g.restore();

    g.save();
    rrPath(g, x + 36, y + 34, w - 72, h - 188, r - 22);
    g.strokeStyle = mix(p.vang[1], '#ffffff', 0.15, 0.48);
    g.lineWidth = 2;
    g.stroke();
    g.restore();

    for (const hx of [x + 125, x + w - 195]) {
      rrPath(g, hx, y - 6, 70, 16, 4);
      g.fillStyle = goldGrad(g, p, hx, y - 6, hx + 70, y + 10);
      g.fill();
    }
  }

  /* ---------- 7. Nắp hộp nhung ngoài phồng khối 3D (1000x700) ---------- */
  function veHopNap(g, p) {
    const x = 104, y = 76, w = 792, h = 472, r = 56;

    // Thành nắp hộp phồng 3D phía dưới tạo độ dày rõ ràng
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.68)';
    g.shadowBlur = 28;
    g.shadowOffsetY = 18;
    rrPath(g, x - 2, y + 48, w + 4, h, r);
    g.fillStyle = p.nhung[0];
    g.fill();
    g.restore();

    // Đường nẹp đồng giữa mép nắp & thân hộp
    g.save();
    rrPath(g, x - 3, y + h + 12, w + 6, 44, 24);
    g.fillStyle = goldGrad(g, p, x, y + h + 12, x + w, y + h + 56);
    g.fill();
    g.restore();

    // Thành vát dưới của nắp nhung
    g.save();
    rrPath(g, x, y + 26, w, h, r);
    const rimG = g.createLinearGradient(x, y + 26, x + w, y + h + 26);
    rimG.addColorStop(0, p.nhung[2]);
    rimG.addColorStop(0.5, p.nhung[1]);
    rimG.addColorStop(1, p.nhung[0]);
    g.fillStyle = rimG;
    g.fill();
    g.clip();
    velvetGrain(g, p, x, y + 26, w, h, 2600);
    g.restore();

    // Mặt đỉnh nắp nhung phồng gối
    g.save();
    rrPath(g, x, y, w, h - 18, r);
    const dome = g.createRadialGradient(460, 210, 40, 500, 290, 480);
    dome.addColorStop(0, p.nhung[3]);
    dome.addColorStop(0.42, p.nhung[2]);
    dome.addColorStop(0.84, p.nhung[1]);
    dome.addColorStop(1, p.nhung[0]);
    g.fillStyle = dome;
    g.fill();
    g.clip();

    // Ánh lụa nhung chéo mềm trên gối nắp
    const sheen = g.createLinearGradient(x, y, x + w * 0.7, y + h * 0.7);
    sheen.addColorStop(0, 'rgba(255,255,255,0.2)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = sheen;
    g.fillRect(x, y, w, h);

    velvetGrain(g, p, x, y, w, h - 18, 5200);
    g.restore();

    // Đường chỉ vàng nạm đôi quanh nắp
    g.save();
    rrPath(g, x + 26, y + 22, w - 52, h - 62, r - 18);
    g.strokeStyle = goldGrad(g, p, x + 26, y + 22, x + w - 26, y + h - 40);
    g.lineWidth = 3.2;
    g.stroke();

    rrPath(g, x + 40, y + 36, w - 80, h - 90, r - 24);
    g.strokeStyle = mix(p.vang[1], '#ffffff', 0.25, 0.62);
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();

    const cornerFiligree = (cx, cy, sx, sy) => {
      g.save();
      g.translate(cx, cy);
      g.scale(sx, sy);
      g.strokeStyle = goldGrad(g, p, 0, 0, 80, 80);
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 56); g.quadraticCurveTo(0, 0, 56, 0);
      g.moveTo(8, 38); g.bezierCurveTo(10, 12, 34, 10, 38, 18);
      g.bezierCurveTo(42, 26, 26, 32, 22, 24);
      g.stroke();
      tron(g, 14, 14, 3.5, p.vang[0]);
      g.restore();
    };
    cornerFiligree(x + 50, y + 46, 1, 1);
    cornerFiligree(x + w - 50, y + 46, -1, 1);
    cornerFiligree(x + 50, y + h - 62, 1, -1);
    cornerFiligree(x + w - 50, y + h - 62, -1, -1);

    // Mặt phù điêu đồng & lụa ngà ở tâm nắp (để HTML đặt chữ viết tắt)
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.48)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 6;
    rrPath(g, 370, 198, 260, 180, 90);
    g.fillStyle = goldGrad(g, p, 370, 198, 630, 378);
    g.fill();
    g.restore();

    g.save();
    rrPath(g, 380, 208, 240, 160, 80);
    const medal = g.createRadialGradient(500, 274, 10, 500, 288, 128);
    medal.addColorStop(0, p.lua[0]);
    medal.addColorStop(0.75, p.lua[1]);
    medal.addColorStop(1, p.lua[2]);
    g.fillStyle = medal;
    g.fill();
    g.strokeStyle = p.vang[2];
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  /* ---------- 8. Mặt trong nắp lót lụa xếp ly (1000x700) ---------- */
  function veNapTrong(g, p) {
    const x = 104, y = 94, w = 792, h = 518, r = 56;
    g.save();
    rrPath(g, x, y, w, h, r);
    g.fillStyle = p.nhung[1];
    g.fill();
    g.strokeStyle = goldGrad(g, p, x, y, x + w, y + h);
    g.lineWidth = 6;
    g.stroke();
    g.restore();

    g.save();
    rrPath(g, x + 28, y + 26, w - 56, h - 52, r - 18);
    g.fillStyle = p.lua[1];
    g.fill();
    g.clip();

    const cx = 500, cy = 352;
    const pleats = 30;
    for (let i = 0; i < pleats; i++) {
      const a0 = (i / pleats) * TAU;
      const a1 = ((i + 1) / pleats) * TAU;
      const am = (a0 + a1) / 2;
      const R = 600;
      const gr = g.createLinearGradient(
        cx + Math.cos(a0) * 140, cy + Math.sin(a0) * 140,
        cx + Math.cos(a1) * 140, cy + Math.sin(a1) * 140
      );
      gr.addColorStop(0, mix(p.lua[2], '#6d5738', 0.14));
      gr.addColorStop(0.45, p.lua[0]);
      gr.addColorStop(0.85, p.lua[1]);
      gr.addColorStop(1, mix(p.lua[2], '#6d5738', 0.18));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
      g.lineTo(cx + Math.cos(am) * R, cy + Math.sin(am) * R);
      g.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R);
      g.closePath();
      g.fill();
    }

    g.strokeStyle = goldGrad(g, p, x, y, x + 180, y + 180);
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x + 20, y + 110); g.lineTo(x + 110, y + 20);
    g.moveTo(x + w - 20, y + 110); g.lineTo(x + w - 110, y + 20);
    g.stroke();

    const innerShadow = g.createRadialGradient(500, 352, 160, 500, 352, 430);
    innerShadow.addColorStop(0, 'rgba(255,255,255,0.2)');
    innerShadow.addColorStop(0.75, 'rgba(255,255,255,0)');
    innerShadow.addColorStop(1, 'rgba(35,24,12,0.28)');
    g.fillStyle = innerShadow;
    g.fillRect(x, y, w, h);
    g.restore();

    g.save();
    rrPath(g, x + 38, y + 36, w - 76, h - 72, r - 24);
    g.strokeStyle = p.vang[2];
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  /* ---------- 9. Khóa đồng bấm (300x200) ---------- */
  function veKhoa(g, p) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 7;
    rrPath(g, 56, 36, 188, 124, 30);
    g.fillStyle = goldGrad(g, p, 56, 36, 244, 160);
    g.fill();
    g.restore();

    g.save();
    rrPath(g, 66, 46, 168, 104, 24);
    g.fillStyle = goldGrad(g, p, 234, 46, 66, 150);
    g.fill();
    g.strokeStyle = p.vang[3];
    g.lineWidth = 2;
    g.stroke();
    g.restore();

    for (const [dx, dy] of [[84, 64], [216, 64], [84, 136], [216, 136]]) {
      tron(g, dx, dy, 4.5, p.vang[3]);
      tron(g, dx - 1, dy - 1, 2.8, p.vang[0]);
    }

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.45)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    rrPath(g, 108, 66, 84, 64, 32);
    g.fillStyle = goldGrad(g, p, 108, 66, 192, 130);
    g.fill();
    g.restore();

    g.save();
    rrPath(g, 116, 74, 68, 48, 24);
    g.strokeStyle = p.vang[0];
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  /* ---------- 10. Cặp nhẫn cưới & nhẫn đơn ---------- */
  function drawBand(g, p, cx, cy, rx, ry, thick, tilt, isLeft) {
    g.save();
    g.translate(cx, cy);
    g.rotate(tilt);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.52)';
    g.beginPath(); g.ellipse(0, ry + 14, rx * 0.94, 24, 0, 0, TAU); g.fill();
    g.restore();

    const ringStroke = (w, style) => {
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, TAU);
      g.strokeStyle = style;
      g.lineWidth = w;
      g.stroke();
    };
    ringStroke(thick + 4, p.vang[3]);
    ringStroke(thick, goldGrad(g, p, -rx, -ry, rx, ry));

    g.beginPath();
    g.ellipse(0, 0, rx - 1, ry - 1, 0, isLeft ? -2.4 : -2.1, isLeft ? -0.5 : -0.2);
    g.strokeStyle = '#ffffff';
    g.lineWidth = thick * 0.34;
    g.lineCap = 'round';
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, rx - thick * 0.44, ry - thick * 0.44, 0, 0, TAU);
    g.strokeStyle = mix(p.vang[0], '#ffffff', 0.45, 0.72);
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }

  function drawDiamond(g, p, cx, cy, r) {
    g.save();
    g.translate(cx, cy);
    for (const [px, py] of [[-r * 0.78, -r * 0.45], [r * 0.78, -r * 0.45], [-r * 0.72, r * 0.58], [r * 0.72, r * 0.58]]) {
      tron(g, px, py, 5.5, p.vang[1]);
      tron(g, px - 1, py - 1, 2.5, '#ffffff');
    }
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.92]);
    }
    const dg = g.createRadialGradient(-r * 0.2, -r * 0.25, 2, 0, 0, r);
    dg.addColorStop(0, '#ffffff');
    dg.addColorStop(0.45, '#e8f5ff');
    dg.addColorStop(0.8, '#bfd8ea');
    dg.addColorStop(1, '#8faec7');
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = dg;
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.6;
    g.stroke();

    const spark = (sx, sy, sr) => {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(sx, sy - sr);
      g.quadraticCurveTo(sx, sy, sx + sr, sy);
      g.quadraticCurveTo(sx, sy, sx, sy + sr);
      g.quadraticCurveTo(sx, sy, sx - sr, sy);
      g.quadraticCurveTo(sx, sy, sx, sy - sr);
      g.fill();
    };
    spark(-r * 0.35, -r * 0.45, r * 0.95);
    spark(r * 0.5, r * 0.25, r * 0.55);
    g.restore();
  }

  function veNhanDoi(g, p) {
    drawBand(g, p, 274, 294, 114, 118, 28, -0.18, true);
    drawBand(g, p, 424, 286, 108, 112, 26, 0.2, false);
    drawDiamond(g, p, 408, 174, 30);
  }

  function veNhanDon(g, p) {
    const cx = 120, cy = 120, r = 74, thick = 22;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.45)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 8;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU);
    g.strokeStyle = goldGrad(g, p, cx - r, cy - r, cx + r, cy + r);
    g.lineWidth = thick;
    g.stroke();
    g.restore();

    g.beginPath(); g.arc(cx, cy, r, -2.3, -0.55);
    g.strokeStyle = 'rgba(255,255,255,0.88)';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.stroke();

    g.beginPath(); g.arc(cx, cy, r - thick * 0.44, 0, TAU);
    g.strokeStyle = p.vang[3];
    g.lineWidth = 2;
    g.stroke();

    drawDiamond(g, p, cx, cy - r, 14);
  }

  /* ---------- 11. Chân dung Chú rể (Vest) & Cô dâu (Váy cưới) vẽ cọ nhiều lớp (600x800) ---------- */
  function drawPortraitBg(g, p) {
    const W = 600, H = 800;
    const bg = g.createRadialGradient(300, 290, 30, 300, 380, 480);
    bg.addColorStop(0, mix(p.lua[0], p.vang[0], 0.22));
    bg.addColorStop(0.55, mix(p.nhung[2], p.lua[2], 0.28));
    bg.addColorStop(1, p.nhung[0]);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    // Hào quang mịn sau vai
    const rim = g.createRadialGradient(300, 260, 20, 300, 260, 260);
    rim.addColorStop(0, 'rgba(255,248,220,0.38)');
    rim.addColorStop(1, 'rgba(255,248,220,0)');
    tron(g, 300, 260, 260, rim);
    // Hoa góc nhẹ trong khung tranh
    drawLeaf(g, p, 40, 740, -0.9, 130, 24);
    drawLeaf(g, p, 560, 740, -2.2, 130, 24);
  }

  function veChuRe(g, p) {
    drawPortraitBg(g, p);
    // Vai áo vest đồng bộ bảng màu + nếp gấp vải có bóng đổ
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.48)';
    g.shadowBlur = 24;
    g.shadowOffsetY = 12;
    const coat = g.createLinearGradient(120, 430, 480, 790);
    coat.addColorStop(0, p.vest[1]);
    coat.addColorStop(0.55, p.vest[0]);
    coat.addColorStop(1, '#070c0a');
    g.fillStyle = coat;
    g.beginPath();
    g.moveTo(88, 800);
    g.bezierCurveTo(96, 560, 146, 488, 244, 466);
    g.lineTo(356, 466);
    g.bezierCurveTo(454, 488, 504, 560, 512, 800);
    g.closePath();
    g.fill();
    g.restore();

    // Sơ mi lụa trắng xếp nếp chữ V
    const shirt = g.createLinearGradient(246, 466, 354, 650);
    shirt.addColorStop(0, '#ffffff');
    shirt.addColorStop(1, p.lua[2]);
    g.fillStyle = shirt;
    g.beginPath();
    g.moveTo(248, 466);
    g.lineTo(300, 658);
    g.lineTo(352, 466);
    g.closePath();
    g.fill();

    // Ve áo vest bóng lụa satin
    for (const s of [-1, 1]) {
      g.fillStyle = mix(p.vest[1], '#ffffff', 0.08);
      g.beginPath();
      g.moveTo(300 + s * 54, 464);
      g.lineTo(300 + s * 98, 514);
      g.lineTo(300 + s * 64, 562);
      g.lineTo(300 + s * 76, 578);
      g.lineTo(300, 666);
      g.lineTo(300 + s * 46, 468);
      g.closePath();
      g.fill();
    }

    // Nơ cổ đồng ánh kim
    g.fillStyle = goldGrad(g, p, 260, 480, 340, 520);
    g.beginPath();
    g.moveTo(300, 496); g.lineTo(256, 480); g.lineTo(256, 518); g.closePath();
    g.moveTo(300, 496); g.lineTo(344, 480); g.lineTo(344, 518); g.closePath();
    g.fill();
    tron(g, 300, 498, 9, p.vang[0]);

    // Hoa cài áo trắng & lá xanh
    drawLeaf(g, p, 386, 572, -1.2, 46, 10);
    drawRose(g, p, 392, 558, 22);

    // Cổ & khuôn mặt sáng ấm tự nhiên
    const skin = g.createLinearGradient(260, 210, 340, 470);
    skin.addColorStop(0, '#fae0c8');
    skin.addColorStop(0.65, '#eec19e');
    skin.addColorStop(1, '#dca37d');
    g.fillStyle = skin;
    g.beginPath();
    g.roundRect(268, 392, 64, 90, 26);
    g.fill();

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.28)';
    g.shadowBlur = 18;
    g.shadowOffsetY = 8;
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(300, 310, 82, 104, 0, 0, TAU);
    g.fill();
    g.restore();

    // Tóc chải lịch lãm có highlight ánh sáng
    const hair = g.createLinearGradient(210, 180, 390, 320);
    hair.addColorStop(0, '#2a1f1a');
    hair.addColorStop(0.5, '#19120f');
    hair.addColorStop(1, '#362721');
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(216, 302);
    g.bezierCurveTo(210, 200, 270, 178, 318, 188);
    g.bezierCurveTo(372, 198, 392, 240, 382, 308);
    g.bezierCurveTo(366, 250, 318, 232, 262, 246);
    g.bezierCurveTo(234, 254, 224, 280, 216, 302);
    g.closePath();
    g.fill();

    // Nét mặt tinh tế (mày, mắt, má ấm, nụ cười)
    g.strokeStyle = '#3a271f';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(248, 286); g.quadraticCurveTo(266, 278, 282, 286);
    g.moveTo(318, 286); g.quadraticCurveTo(334, 278, 352, 286);
    g.stroke();
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(254, 308); g.quadraticCurveTo(268, 300, 280, 308);
    g.moveTo(320, 308); g.quadraticCurveTo(332, 300, 346, 308);
    g.stroke();
    tron(g, 254, 336, 16, 'rgba(232,140,122,0.22)');
    tron(g, 346, 336, 16, 'rgba(232,140,122,0.22)');
    g.strokeStyle = '#b46252';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(282, 366); g.quadraticCurveTo(300, 378, 318, 366);
    g.stroke();
  }

  function veCoDau(g, p) {
    drawPortraitBg(g, p);
    // Voan lụa mềm rủ sau vai
    g.save();
    const veil = g.createRadialGradient(300, 240, 30, 300, 440, 320);
    veil.addColorStop(0, 'rgba(255,255,255,0.52)');
    veil.addColorStop(1, 'rgba(255,252,244,0.08)');
    g.fillStyle = veil;
    g.beginPath();
    g.moveTo(255, 220);
    g.bezierCurveTo(150, 320, 120, 540, 118, 800);
    g.lineTo(482, 800);
    g.bezierCurveTo(480, 540, 450, 320, 345, 220);
    g.closePath();
    g.fill();
    g.restore();

    // Váy cưới lụa ngà xếp ly mềm
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.38)';
    g.shadowBlur = 22;
    g.shadowOffsetY = 10;
    const gown = g.createLinearGradient(140, 480, 460, 800);
    gown.addColorStop(0, p.vay[0]);
    gown.addColorStop(0.65, p.vay[1]);
    gown.addColorStop(1, mix(p.vay[1], '#b89f78', 0.25));
    g.fillStyle = gown;
    g.beginPath();
    g.moveTo(96, 800);
    g.bezierCurveTo(120, 585, 184, 514, 240, 486);
    g.quadraticCurveTo(300, 520, 360, 486);
    g.bezierCurveTo(416, 514, 480, 585, 504, 800);
    g.closePath();
    g.fill();
    g.restore();

    // Vai trần + cổ thon + chuỗi ngọc trai
    const skin = g.createLinearGradient(250, 210, 350, 510);
    skin.addColorStop(0, '#fce4cf');
    skin.addColorStop(0.65, '#f0c5a6');
    skin.addColorStop(1, '#dfa886');
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(212, 512);
    g.bezierCurveTo(234, 474, 268, 462, 274, 444);
    g.lineTo(274, 386);
    g.lineTo(326, 386);
    g.lineTo(326, 444);
    g.bezierCurveTo(332, 462, 366, 474, 388, 512);
    g.quadraticCurveTo(300, 546, 212, 512);
    g.closePath();
    g.fill();

    for (let i = -4; i <= 4; i++) {
      const a = i * 0.21;
      drawPearl(g, p, 300 + Math.sin(a) * 56, 440 + Math.cos(a) * 28, 5.2);
    }

    // Bó hoa cưới cầm tay phía trước
    drawLeaf(g, p, 246, 670, -2.3, 96, 20);
    drawLeaf(g, p, 354, 670, -0.8, 96, 20);
    drawRose(g, p, 274, 650, 42);
    drawRose(g, p, 332, 654, 40);
    drawRose(g, p, 302, 616, 46);
    drawPearl(g, p, 302, 674, 6);

    // Khuôn mặt cô dâu + búi tóc cài trâm ngọc trai
    const hair = g.createLinearGradient(220, 160, 380, 350);
    hair.addColorStop(0, '#2e201a');
    hair.addColorStop(0.55, '#1d1410');
    hair.addColorStop(1, '#3a2922');
    g.fillStyle = hair;
    tron(g, 300, 198, 44, hair);

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.24)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 6;
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(300, 312, 76, 98, 0, 0, TAU);
    g.fill();
    g.restore();

    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(220, 326);
    g.bezierCurveTo(214, 216, 266, 192, 300, 194);
    g.bezierCurveTo(334, 192, 386, 216, 380, 326);
    g.bezierCurveTo(366, 256, 328, 242, 300, 264);
    g.bezierCurveTo(272, 242, 234, 256, 220, 326);
    g.closePath();
    g.fill();

    // Cài tóc ngọc trai & đồng
    for (let i = -2; i <= 2; i++) drawPearl(g, p, 300 + i * 16, 212 + Math.abs(i) * 4, 5.5 - Math.abs(i) * 0.7);
    drawPearl(g, p, 224, 344, 5);
    drawPearl(g, p, 376, 344, 5);

    g.strokeStyle = '#3a271f';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(250, 288); g.quadraticCurveTo(268, 280, 284, 288);
    g.moveTo(316, 288); g.quadraticCurveTo(332, 280, 350, 288);
    g.stroke();
    g.beginPath();
    g.moveTo(256, 312); g.quadraticCurveTo(268, 304, 280, 312);
    g.moveTo(320, 312); g.quadraticCurveTo(332, 304, 344, 312);
    g.stroke();
    tron(g, 256, 338, 18, 'rgba(236,136,124,0.28)');
    tron(g, 344, 338, 18, 'rgba(236,136,124,0.28)');
    g.strokeStyle = '#c4534d';
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(284, 366); g.quadraticCurveTo(300, 378, 316, 366);
    g.stroke();
  }

  function veChiaMuc(g, p) {
    g.save();
    g.strokeStyle = goldGrad(g, p, 20, 50, 300, 50);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(20, 50); g.lineTo(126, 50);
    g.moveTo(194, 50); g.lineTo(300, 50);
    g.stroke();

    g.translate(160, 50);
    g.fillStyle = goldGrad(g, p, -20, -20, 20, 20);
    g.beginPath();
    g.moveTo(0, -18); g.lineTo(22, 0); g.lineTo(0, 18); g.lineTo(-22, 0); g.closePath();
    g.fill();
    tron(g, 0, 0, 5.5, p.ngoc[0]);
    tron(g, -30, 0, 3.5, p.vang[1]);
    tron(g, 30, 0, 3.5, p.vang[1]);
    g.restore();
  }

  const LOAI = {
    nhung: [480, 480, veNhung],
    lua: [480, 480, veLua],
    vong: [900, 900, veVong],
    cum: [1100, 480, veCumHoa],
    goc: [360, 360, veGoc],
    'hop-than': [1000, 820, veHopThan],
    'hop-nap': [1000, 700, veHopNap],
    'nap-trong': [1000, 700, veNapTrong],
    khoa: [300, 200, veKhoa],
    'nhan-doi': [700, 520, veNhanDoi],
    'nhan-don': [240, 240, veNhanDon],
    'chu-re': [600, 800, veChuRe],
    'co-dau': [600, 800, veCoDau],
    chia: [320, 100, veChiaMuc],
  };

  window.danhSach = Object.keys(BANG).flatMap(t => Object.keys(LOAI).map(l => `${l}-${t}`));
  window.ve = ten => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    let loai = '';
    let topic = '';
    for (const k of Object.keys(LOAI)) {
      if (ten.startsWith(k + '-')) {
        loai = k;
        topic = ten.slice(k.length + 1);
        break;
      }
    }
    const [w, h, fn] = LOAI[loai];
    c.width = w;
    c.height = h;
    seed = 101 + loai.length * 977 + loai.charCodeAt(0) + topic.charCodeAt(0) * 31;
    fn(g, BANG[topic]);
    return c.toDataURL('image/webp', 0.88);
  };
}

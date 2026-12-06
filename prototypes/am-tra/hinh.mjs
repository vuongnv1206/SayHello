// Bộ vẽ thủ công cho mẫu "Ấm Trà Tân Hôn" (am-tra):
// Ba bảng màu: Trà Sen (men ngọc xanh sen), Bạch Trà (gốm lam khói & sứ trắng), Hồng Trà (gốm đất nung nâu trầm).
// KHÔNG tím, KHÔNG đỏ tràn lan; mỗi bảng màu đổi cả chất men ấm, chén, khay gỗ và hoa trà/sen.
export function VE() {
  const TAU = Math.PI * 2;
  let seed = 31;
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
    'tra-sen': {
      dam: '#12332c',
      chieu: ['#f4ead6', '#e9dac0', '#d8c39f'],
      gom: ['#4b8b77', '#7db8a2', '#265446', '#bfe2d2'], // men ngọc xanh sen
      su: ['#fffdf5', '#f3ebda', '#d8cbb2'],
      tra: ['#f4c452', '#d68f22', '#fff0b2'],
      khay: ['#4f301e', '#754a30', '#2e1a0f'],
      hoa: [['#d9787e', '#f7b8bc', '#fff4f2'], ['#e8a69e', '#fce2da', '#fffaf6']],
      la: ['#35664c', '#588c6c', '#98bfa2'],
      gold: ['#c89438', '#fae29e', '#885f1a'],
      seal: ['#9b2b28', '#681916', '#fae4a4'],
    },
    'bach-tra': {
      dam: '#17293d',
      chieu: ['#f5f1e8', '#e8e2d3', '#d4ccb8'],
      gom: ['#dce4e8', '#f9fbfc', '#8ea3b4', '#ffffff'], // sứ trắng thanh khiết
      su: ['#ffffff', '#eef2f5', '#c8d3dc'],
      tra: ['#f5d87e', '#cfa23a', '#fff6d4'],
      khay: ['#382c26', '#59483e', '#211915'],
      hoa: [['#d8b468', '#f6e4b4', '#fffdf4'], ['#b8c9d4', '#ebf1f4', '#ffffff']],
      la: ['#3b5e54', '#60877a', '#a2c2b4'],
      gold: ['#c6963c', '#fae4a4', '#855f1c'],
      seal: ['#264a6e', '#162f4a', '#fae4a4'],
    },
    'hong-tra': {
      dam: '#321c16',
      chieu: ['#f6ebd8', '#ead8bc', '#d6be9a'],
      gom: ['#8e4228', '#bf6644', '#562414', '#e09674'], // gốm đất nung tử sa
      su: ['#fff8ec', '#f2e2c8', '#d4bc98'],
      tra: ['#e89834', '#b85a14', '#ffe09c'],
      khay: ['#3e2116', '#613626', '#24110b'],
      hoa: [['#d46a4e', '#f4a88a', '#ffeadc'], ['#e8b670', '#fae2b8', '#fffaf0']],
      la: ['#48633e', '#6c8a5a', '#a8bf8e'],
      gold: ['#cc9636', '#fce39c', '#8c5e16'],
      seal: ['#8e281e', '#5a150e', '#fce4a2'],
    },
  };

  /* ---------- Nền chiếu trúc & lụa ngà (480x480) ---------- */
  function veChieu(g, p) {
    const W = 480, H = 480;
    g.fillStyle = p.chieu[0];
    g.fillRect(0, 0, W, H);
    // Nan trúc dệt ngang mảnh
    for (let y = 0; y < H; y += 8) {
      g.fillStyle = y % 16 === 0 ? mix(p.chieu[1], p.chieu[2], 0.4, 0.35) : 'rgba(255,253,246,.32)';
      g.fillRect(0, y, W, 3);
      g.fillStyle = 'rgba(130,96,52,.07)';
      g.fillRect(0, y + 3, W, 1);
    }
    // Đường chỉ dệt dọc
    for (let x = 24; x < W; x += 60) {
      g.fillStyle = 'rgba(140,104,58,.08)';
      g.fillRect(x, 0, 2, H);
    }
  }

  /* ---------- Hơi trà & nhũ vàng trên nền đậm (520x520) ---------- */
  function veLang(g, p) {
    const W = 520, H = 520;
    for (let i = 0; i < 12; i++) {
      const x = rnd(W), y = rnd(H), r = rnd(50, 120);
      const rg = g.createRadialGradient(x, y, 4, x, y, r);
      rg.addColorStop(0, mix(p.gold[1], '#ffffff', 0.4, 0.07));
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      tron(g, x, y, r, rg);
    }
    for (let i = 0; i < 150; i++) {
      tron(g, rnd(W), rnd(H), rnd(1.0, 2.6), mix(p.gold[0], '#fff8dc', rnd(), rnd(0.18, 0.55)));
    }
  }

  /* ---------- Hoa trà / hoa sen & lá ---------- */
  function veLa(g, p, x, y, goc, dai, rong) {
    g.save(); g.translate(x, y); g.rotate(goc);
    const gr = g.createLinearGradient(0, 0, dai, 0);
    gr.addColorStop(0, p.la[0]); gr.addColorStop(0.6, p.la[1]); gr.addColorStop(1, p.la[2]);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(dai * 0.28, -rong * 0.65, dai * 0.78, -rong * 0.45, dai, 0);
    g.bezierCurveTo(dai * 0.78, rong * 0.45, dai * 0.28, rong * 0.65, 0, 0);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,252,238,.32)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(2, 0); g.lineTo(dai * 0.85, 0); g.stroke();
    g.restore();
  }

  function veBongTra(g, p, x, y, r, loai = 0) {
    const [m0, m1, m2] = p.hoa[loai % p.hoa.length];
    const so = 6, lech = rnd(TAU);
    g.save();
    g.shadowColor = 'rgba(30,14,10,.22)'; g.shadowBlur = r * 0.3; g.shadowOffsetY = r * 0.08;
    for (let tang = 0; tang < 2; tang++) {
      const scale = tang === 0 ? 1 : 0.64;
      for (let k = 0; k < so; k++) {
        const a = lech + (k / so) * TAU + tang * 0.5;
        g.save(); g.translate(x, y); g.rotate(a);
        const rr = r * scale;
        const gr = g.createRadialGradient(rr * 0.25, 0, 1, rr * 0.5, 0, rr);
        gr.addColorStop(0, m0); gr.addColorStop(0.6, m1); gr.addColorStop(1, m2);
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, 0);
        g.bezierCurveTo(rr * 0.24, -rr * 0.68, rr * 0.84, -rr * 0.6, rr, 0);
        g.bezierCurveTo(rr * 0.84, rr * 0.6, rr * 0.24, rr * 0.68, 0, 0);
        g.closePath(); g.fill();
        g.restore();
      }
    }
    g.restore();
    // Nhụy vàng
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, d = r * rnd(0.14, 0.28);
      tron(g, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.6, r * 0.065), p.gold[1]);
    }
    tron(g, x, y, r * 0.12, p.gold[0]);
  }

  /* ---------- KHAY TRÀ GỖ TRẮC CHẠM ĐỒNG (920x340) ---------- */
  function veKhay(g, p) {
    const W = 920, H = 340;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.48)'; g.shadowBlur = 26; g.shadowOffsetY = 14;
    const gr = g.createLinearGradient(60, 40, W - 60, H - 30);
    gr.addColorStop(0, p.khay[1]); gr.addColorStop(0.5, p.khay[0]); gr.addColorStop(1, p.khay[2]);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(110, 90); g.lineTo(W - 110, 90);
    g.lineTo(W - 44, 244); g.lineTo(44, 244);
    g.closePath(); g.fill();
    g.restore();

    // Chân khay & thành gỗ nổi 3D
    const frontG = g.createLinearGradient(44, 244, 44, 294);
    frontG.addColorStop(0, p.khay[0]); frontG.addColorStop(1, p.khay[2]);
    g.fillStyle = frontG;
    g.beginPath(); g.roundRect(44, 242, W - 88, 42, [0, 0, 14, 14]); g.fill();

    // Khe nan thoát trà trên mặt khay
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const y = 114 + i * 18, pad = 128 - i * 8;
      g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad, y); g.stroke();
      g.strokeStyle = 'rgba(255,244,216,.1)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(pad, y + 2); g.lineTo(W - pad, y + 2); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 3;
    }

    // Nẹp góc đồng vàng
    g.strokeStyle = p.gold[1]; g.lineWidth = 3;
    g.beginPath(); g.moveTo(116, 94); g.lineTo(W - 116, 94); g.stroke();
    g.beginPath(); g.moveTo(56, 244); g.lineTo(W - 56, 244); g.stroke();
  }

  /* ---------- ẤM TRÀ GỐM CỔ VẼ HOA & TRIỆN HỶ (520x440) ---------- */
  function veAm(g, p) {
    const cx = 250, cy = 248;

    // 1. Quai ấm bên trái
    g.save();
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 6;
    g.strokeStyle = p.gom[2]; g.lineWidth = 24; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 102, cy - 42);
    g.bezierCurveTo(cx - 196, cy - 58, cx - 192, cy + 68, cx - 94, cy + 56);
    g.stroke();
    g.strokeStyle = p.gom[1]; g.lineWidth = 10;
    g.beginPath(); g.moveTo(cx - 104, cy - 44);
    g.bezierCurveTo(cx - 188, cy - 58, cx - 184, cy + 62, cx - 96, cy + 52);
    g.stroke();
    g.restore();

    // 2. Vòi ấm cong mềm bên phải (chếch sang phải để rót trà xuống hai chén)
    g.save();
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 6;
    const spG = g.createLinearGradient(cx + 80, cy - 40, cx + 210, cy + 40);
    spG.addColorStop(0, p.gom[0]); spG.addColorStop(0.5, p.gom[1]); spG.addColorStop(1, p.gom[2]);
    g.fillStyle = spG;
    g.beginPath();
    g.moveTo(cx + 88, cy + 42);
    g.bezierCurveTo(cx + 150, cy + 44, cx + 178, cy - 10, cx + 206, cy - 58);
    g.lineTo(cx + 186, cy - 66);
    g.bezierCurveTo(cx + 158, cy - 18, cx + 132, cy - 2, cx + 92, cy - 24);
    g.closePath(); g.fill();
    // Viền vàng miệng vòi
    g.strokeStyle = p.gold[1]; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx + 186, cy - 66); g.lineTo(cx + 206, cy - 58); g.stroke();
    g.restore();

    // 3. Thân ấm tròn đầy đặn có men chuyển sắc & ánh sáng bóng gốm
    g.save();
    g.shadowColor = 'rgba(0,0,0,.42)'; g.shadowBlur = 22; g.shadowOffsetY = 12;
    const bodyG = g.createRadialGradient(cx - 38, cy - 34, 18, cx, cy, 134);
    bodyG.addColorStop(0, p.gom[3]);
    bodyG.addColorStop(0.32, p.gom[1]);
    bodyG.addColorStop(0.75, p.gom[0]);
    bodyG.addColorStop(1, p.gom[2]);
    g.fillStyle = bodyG;
    g.beginPath(); g.ellipse(cx, cy + 8, 126, 98, 0, 0, TAU); g.fill();
    g.restore();

    // Họa tiết nhánh hoa trà vẽ tay trên bụng ấm
    g.save();
    g.beginPath(); g.ellipse(cx, cy + 8, 124, 96, 0, 0, TAU); g.clip();
    veLa(g, p, cx - 54, cy + 32, -0.5, 42, 16);
    veLa(g, p, cx + 48, cy + 20, 2.5, 42, 16);
    veBongTra(g, p, cx - 44, cy + 12, 24, 0);
    veBongTra(g, p, cx + 46, cy + 16, 20, 1);
    // Triện Song Hỷ tròn nhũ vàng giữa thân ấm
    tron(g, cx, cy + 8, 30, p.seal[0]);
    g.strokeStyle = p.gold[1]; g.lineWidth = 2.4;
    g.beginPath(); g.arc(cx, cy + 8, 27, 0, TAU); g.stroke();
    g.fillStyle = p.seal[2];
    g.font = '700 32px "Microsoft YaHei","SimSun",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('囍', cx, cy + 10);
    g.restore();

    // 4. Cổ ấm & nắp ấm có núm vàng
    const lidG = g.createLinearGradient(cx - 72, cy - 118, cx + 72, cy - 78);
    lidG.addColorStop(0, p.gom[2]); lidG.addColorStop(0.45, p.gom[3]); lidG.addColorStop(1, p.gom[2]);
    g.fillStyle = lidG;
    g.beginPath(); g.ellipse(cx, cy - 84, 68, 20, 0, 0, TAU); g.fill();
    g.strokeStyle = p.gold[1]; g.lineWidth = 3;
    g.beginPath(); g.ellipse(cx, cy - 82, 70, 16, 0, 0, Math.PI); g.stroke();
    // Núm nắp tròn
    const knobG = g.createRadialGradient(cx - 5, cy - 114, 2, cx, cy - 108, 18);
    knobG.addColorStop(0, '#fff7d4'); knobG.addColorStop(0.5, p.gold[1]); knobG.addColorStop(1, p.gold[2]);
    tron(g, cx, cy - 108, 16, knobG);
  }

  /* ---------- CHÉN TRÀ SONG HỶ ĐỰNG TRÀ VÀNG (240x220) ---------- */
  function veChen(g, p) {
    const cx = 120, cy = 118;
    // Bóng tiếp xúc
    tron(g, cx, cy + 68, 52, 'rgba(0,0,0,.32)');

    // Thân chén sứ
    g.save();
    g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowBlur = 14; g.shadowOffsetY = 8;
    const cupG = g.createLinearGradient(cx - 78, cy - 20, cx + 78, cy + 40);
    cupG.addColorStop(0, p.su[2]); cupG.addColorStop(0.35, p.su[0]); cupG.addColorStop(0.75, p.su[1]); cupG.addColorStop(1, p.su[2]);
    g.fillStyle = cupG;
    g.beginPath();
    g.moveTo(cx - 78, cy - 24);
    g.bezierCurveTo(cx - 76, cy + 46, cx - 44, cy + 66, cx, cy + 68);
    g.bezierCurveTo(cx + 44, cy + 66, cx + 76, cy + 46, cx + 78, cy - 24);
    g.closePath(); g.fill();
    g.restore();

    // Đế chén viền vàng
    g.strokeStyle = p.gold[1]; g.lineWidth = 3;
    g.beginPath(); g.ellipse(cx, cy + 66, 32, 6, 0, 0, Math.PI); g.stroke();

    // Mặt nước trà vàng óng trong lòng chén
    g.fillStyle = p.su[2];
    g.beginPath(); g.ellipse(cx, cy - 24, 78, 24, 0, 0, TAU); g.fill();
    const teaG = g.createRadialGradient(cx - 10, cy - 24, 6, cx, cy - 22, 68);
    teaG.addColorStop(0, p.tra[2]); teaG.addColorStop(0.55, p.tra[0]); teaG.addColorStop(1, p.tra[1]);
    g.fillStyle = teaG;
    g.beginPath(); g.ellipse(cx, cy - 22, 68, 19, 0, 0, TAU); g.fill();
    // Vệt ánh sáng lấp lánh trên mặt trà
    g.strokeStyle = 'rgba(255,255,245,.75)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx - 14, cy - 24, 34, 7, -0.1, 0.2, Math.PI * 0.9); g.stroke();

    // Viền miệng chén nhũ vàng
    g.strokeStyle = p.gold[1]; g.lineWidth = 3.2;
    g.beginPath(); g.ellipse(cx, cy - 24, 78, 24, 0, 0, TAU); g.stroke();

    // Chữ Song Hỷ nhỏ trên thành chén
    tron(g, cx, cy + 26, 17, p.seal[0]);
    g.strokeStyle = p.gold[1]; g.lineWidth = 1.6;
    g.beginPath(); g.arc(cx, cy + 26, 15, 0, TAU); g.stroke();
    g.fillStyle = p.seal[2];
    g.font = '700 18px "Microsoft YaHei","SimSun",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('囍', cx, cy + 27);
  }

  /* ---------- CÀNH HOA GÓC / BÔNG ĐƠN / NHÁNH CHIA / TRIỆN HỶ ---------- */
  function veSen(g, p) {
    // Cành hoa trà/sen góc trên trái
    g.strokeStyle = '#5a3b26'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(14, 24); g.quadraticCurveTo(180, 72, 340, 48); g.stroke();
    g.beginPath(); g.moveTo(24, 14); g.quadraticCurveTo(68, 180, 42, 340); g.stroke();
    for (const [lx, ly, la] of [[120, 56, -0.5], [220, 62, 0.5], [300, 52, -0.4], [54, 140, 1.1], [56, 240, 0.4]]) {
      veLa(g, p, lx, ly, la, 56, 22);
    }
    veBongTra(g, p, 82, 76, 48, 0);
    veBongTra(g, p, 194, 62, 34, 1);
    veBongTra(g, p, 294, 52, 26, 0);
    veBongTra(g, p, 62, 186, 34, 1);
    veBongTra(g, p, 52, 286, 26, 0);
  }

  function veBong(g, p) {
    for (let i = 0; i < 5; i++) veLa(g, p, 160, 160, (i / 5) * TAU + 0.2, rnd(88, 114), 40);
    veBongTra(g, p, 160, 160, 78, 0);
  }

  function veNhanh(g, p) {
    g.strokeStyle = '#5a3b26'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(70, 106); g.quadraticCurveTo(450, 82, 830, 108); g.stroke();
    for (const [lx, ly, la] of [[280, 96, -2.5], [370, 92, 2.5], [530, 92, -0.5], [620, 98, 0.5]]) {
      veLa(g, p, lx, ly, la, 46, 18);
    }
    veBongTra(g, p, 450, 92, 42, 0);
    veBongTra(g, p, 315, 96, 26, 1);
    veBongTra(g, p, 585, 96, 26, 1);
  }

  function veHy(g, p) {
    const cx = 260, cy = 260, R = 156;
    const glow = g.createRadialGradient(cx, cy, 110, cx, cy, 240);
    glow.addColorStop(0, mix(p.gold[1], p.gold[0], 0.5, 0.28)); glow.addColorStop(1, 'rgba(255,255,255,0)');
    tron(g, cx, cy, 240, glow);
    veLa(g, p, 112, 340, 2.3, 62, 24);
    veLa(g, p, 408, 180, -0.7, 62, 24);
    g.save();
    g.shadowColor = 'rgba(30,14,10,.36)'; g.shadowBlur = 22; g.shadowOffsetY = 10;
    const bg = g.createRadialGradient(cx - 38, cy - 38, 16, cx, cy, R);
    bg.addColorStop(0, p.seal[0]); bg.addColorStop(1, p.seal[1]);
    tron(g, cx, cy, R, bg);
    g.restore();
    g.strokeStyle = p.gold[1]; g.lineWidth = 10;
    g.beginPath(); g.arc(cx, cy, R * 0.92, 0, TAU); g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, R * 0.81, 0, TAU); g.stroke();
    g.fillStyle = p.seal[2];
    g.font = '700 176px "Microsoft YaHei","SimSun",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('囍', cx, cy + 10);
    veBongTra(g, p, 134, 355, 34, 0);
    veBongTra(g, p, 386, 165, 32, 1);
  }

  const KICH_THUOC = {
    chieu: [480, 480, veChieu],
    lang: [520, 520, veLang],
    khay: [920, 340, veKhay],
    am: [520, 440, veAm],
    chen: [240, 220, veChen],
    sen: [480, 480, veSen],
    bong: [320, 320, veBong],
    nhanh: [900, 200, veNhanh],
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
    seed = [...ten].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 99991, 31);
    fn(g, BANG[topic]);
    return c.toDataURL('image/webp', 0.92);
  };
}

// Vẽ 6 tranh minh hoạ 900x1200 (JPEG ~90) cho Hộp Nhẫn Nhung (images/anh1..6.jpg).
// Chạy: node packages/themes-wip/hop-nhan/tools/ve-anh.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';

function VE_ANH() {
  const TAU = Math.PI * 2;
  let seed = 53;
  const rnd = (a = 1, b) => {
    seed = (seed * 16807) % 2147483647;
    const r = (seed - 1) / 2147483646;
    return b === undefined ? r * a : a + r * (b - a);
  };
  const tron = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const goldGrad = (g, x0, y0, x1, y1) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, '#fff5cc');
    gr.addColorStop(0.32, '#e4be68');
    gr.addColorStop(0.58, '#b4842c');
    gr.addColorStop(0.8, '#ffefb8');
    gr.addColorStop(1, '#6d4a0f');
    return gr;
  };
  const rrPath = (g, x, y, w, h, r) => {
    const k = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.quadraticCurveTo(x + w, y, x + w, y + k);
    g.lineTo(x + w, y + h - k); g.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
    g.lineTo(x + k, y + h); g.quadraticCurveTo(x, y + h, x, y + h - k);
    g.lineTo(x, y + k); g.quadraticCurveTo(x, y, x + k, y);
    g.closePath();
  };

  function bokeh(g, W, H, count = 28) {
    for (let i = 0; i < count; i++) {
      const x = rnd(W), y = rnd(H * 0.75), r = rnd(14, 56);
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, `rgba(255,234,172,${rnd(0.06, 0.22).toFixed(2)})`);
      rg.addColorStop(1, 'rgba(255,234,172,0)');
      tron(g, x, y, r, rg);
    }
  }

  function silkDrapes(g, y0, H, cA = '#faf4e6', cB = '#e5d3b3') {
    const base = g.createLinearGradient(0, y0, 0, H);
    base.addColorStop(0, cA);
    base.addColorStop(1, cB);
    g.fillStyle = base;
    g.fillRect(0, y0, 900, H - y0);
    // Nếp lụa rủ mềm bằng các dải gradient ngang mờ dần không lộ cạnh sắc
    for (let i = 0; i < 8; i++) {
      const cx = 60 + i * 112;
      const gr = g.createRadialGradient(cx, (y0 + H) * 0.52, 8, cx + 30, (y0 + H) * 0.52, 110);
      gr.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(60,44,24,0.12)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, y0, 900, H - y0);
    }
  }

  function rose(g, cx, cy, R) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.34)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 6;
    for (const [s, n, ca, cb] of [[1, 8, '#f5e8d0', '#d8bd94'], [0.72, 7, '#fffdf7', '#f0dec2'], [0.46, 5, '#ffffff', '#faf2e4']]) {
      const off = rnd(TAU);
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * TAU, r = R * s;
        const px = cx + Math.cos(a) * r * 0.44, py = cy + Math.sin(a) * r * 0.44;
        const gr = g.createRadialGradient(px - r * 0.14, py - r * 0.14, 2, px, py, r * 0.62);
        gr.addColorStop(0, ca); gr.addColorStop(1, cb);
        tron(g, px, py, r * 0.52, gr);
      }
    }
    tron(g, cx, cy, R * 0.16, '#dfb65c');
    g.restore();
  }

  function leaf(g, x, y, ang, len, wid, c1 = '#1f4d3c', c2 = '#4f856d') {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.shadowColor = 'rgba(0,0,0,0.28)'; g.shadowBlur = 8;
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -wid, len, 0);
    g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.fill();
    g.restore();
  }

  function pearl(g, x, y, r) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 5;
    const pg = g.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#f6efe0'); pg.addColorStop(1, '#cbbba0');
    tron(g, x, y, r, pg);
    g.restore();
  }

  function band(g, cx, cy, rx, ry, thick, tilt) {
    g.save(); g.translate(cx, cy); g.rotate(tilt);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU);
    g.strokeStyle = '#6e4c10'; g.lineWidth = thick + 3; g.stroke();
    g.strokeStyle = goldGrad(g, -rx, -ry, rx, ry); g.lineWidth = thick; g.stroke();
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, -2.3, -0.5);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = thick * 0.32; g.lineCap = 'round'; g.stroke();
    g.restore();
  }

  /* ---------- ANH 1: Hộp nhẫn nhung trên dải lụa ngà & hoa hồng trắng ---------- */
  function veAnh1(g) {
    const bg = g.createRadialGradient(450, 340, 40, 450, 520, 740);
    bg.addColorStop(0, '#174d3d'); bg.addColorStop(0.6, '#0b2b22'); bg.addColorStop(1, '#041410');
    g.fillStyle = bg; g.fillRect(0, 0, 900, 1200);
    bokeh(g, 900, 1200, 34);
    silkDrapes(g, 740, 1200);

    // Hoa & lá nền sau hộp
    leaf(g, 240, 760, -2.4, 180, 34); leaf(g, 660, 760, -0.7, 180, 34);
    leaf(g, 200, 820, 2.7, 160, 30); leaf(g, 700, 820, 0.4, 160, 30);

    // Hộp nhẫn mở hé đặt trên lụa
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); g.ellipse(450, 810, 240, 46, 0, 0, TAU); g.fill();
    g.restore();

    // Nắp hộp dựng lên
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24;
    rrPath(g, 260, 290, 380, 260, 38);
    g.fillStyle = '#0c2c22'; g.fill();
    g.strokeStyle = goldGrad(g, 260, 290, 640, 550); g.lineWidth = 6; g.stroke();
    rrPath(g, 282, 312, 336, 216, 26);
    g.fillStyle = '#fbf4e4'; g.fill();
    g.restore();
    // Nếp lụa quạt trong nắp
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = 'rgba(180,150,100,0.22)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(450, 420); g.lineTo(282 + i * 22, 312); g.stroke();
    }

    // Thân hộp & cặp nhẫn
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 28; g.shadowOffsetY = 14;
    rrPath(g, 245, 535, 410, 265, 40);
    g.fillStyle = '#0d3126'; g.fill();
    g.strokeStyle = goldGrad(g, 245, 535, 655, 800); g.lineWidth = 8; g.stroke();
    g.restore();

    rrPath(g, 268, 558, 364, 175, 28);
    g.fillStyle = '#071f17'; g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(310, 656); g.lineTo(590, 656); g.stroke();

    band(g, 412, 622, 54, 58, 15, -0.18);
    band(g, 488, 616, 52, 56, 14, 0.18);
    tron(g, 482, 560, 12, '#eef8ff');
    tron(g, 480, 558, 6, '#ffffff');

    // Hoa hồng trắng & chuỗi ngọc trai quanh chân hộp
    for (let i = 0; i < 12; i++) pearl(g, 190 + i * 48, 860 + Math.sin(i * 0.7) * 26, 9);
    rose(g, 245, 790, 68);
    rose(g, 655, 795, 64);
    rose(g, 325, 865, 52);
    rose(g, 585, 868, 50);
  }

  /* ---------- ANH 2: Khay nhẫn ánh nến & ly champagne ---------- */
  function veAnh2(g) {
    const bg = g.createLinearGradient(0, 0, 900, 1200);
    bg.addColorStop(0, '#09221b'); bg.addColorStop(0.5, '#11382c'); bg.addColorStop(1, '#051510');
    g.fillStyle = bg; g.fillRect(0, 0, 900, 1200);
    bokeh(g, 900, 1200, 40);

    // Đĩa khay đồng tròn góc nghiêng
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
    g.fillStyle = goldGrad(g, 180, 620, 720, 960);
    g.beginPath(); g.ellipse(450, 790, 310, 150, 0, 0, TAU); g.fill();
    g.restore();

    g.fillStyle = '#0c2c23';
    g.beginPath(); g.ellipse(450, 782, 278, 128, 0, 0, TAU); g.fill();
    g.strokeStyle = '#f2d079'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(450, 782, 260, 116, 0, 0, TAU); g.stroke();

    // Hai cây nến đồng thon dài lung linh phía sau
    for (const [cx, cy, h] of [[245, 420, 260], [655, 450, 230]]) {
      const glow = g.createRadialGradient(cx, cy - 30, 8, cx, cy - 30, 160);
      glow.addColorStop(0, 'rgba(255,232,150,0.55)');
      glow.addColorStop(1, 'rgba(255,210,110,0)');
      tron(g, cx, cy - 30, 160, glow);

      g.fillStyle = goldGrad(g, cx - 22, cy, cx + 22, cy + h);
      g.fillRect(cx - 12, cy + 120, 24, h - 120);
      g.beginPath(); g.ellipse(cx, cy + h, 46, 16, 0, 0, TAU); g.fill();

      g.fillStyle = '#faf2df';
      g.fillRect(cx - 14, cy, 28, 126);
      // Ngọn lửa nến
      g.fillStyle = '#fff9d6';
      g.beginPath(); g.ellipse(cx, cy - 26, 9, 22, 0, 0, TAU); g.fill();
    }

    // Cặp nhẫn đặt trên đệm lụa nhỏ giữa khay
    rrPath(g, 345, 705, 210, 130, 65);
    g.fillStyle = '#faf3e3'; g.fill();
    band(g, 420, 764, 46, 46, 13, -0.2);
    band(g, 480, 764, 46, 46, 13, 0.2);

    leaf(g, 280, 865, -0.3, 120, 24);
    leaf(g, 620, 865, -2.8, 120, 24);
    rose(g, 300, 845, 46);
    rose(g, 600, 845, 46);
  }

  /* ---------- ANH 3: Hộp kỷ vật hoa trắng, thiệp lụa & dấu sáp đồng ---------- */
  function veAnh3(g) {
    silkDrapes(g, 0, 1200, '#faf5e8', '#e6d6ba');
    // Hộp nhung xanh ngọc góc chéo ở trên
    g.save();
    g.translate(450, 480); g.rotate(-0.12);
    g.shadowColor = 'rgba(30,22,10,0.38)'; g.shadowBlur = 32; g.shadowOffsetY = 18;
    rrPath(g, -220, -180, 440, 340, 34);
    g.fillStyle = '#0e362b'; g.fill();
    g.strokeStyle = goldGrad(g, -220, -180, 220, 160); g.lineWidth = 7; g.stroke();
    g.restore();

    // Tấm thiệp lụa viết thư tay nằm nghiêng phía trước
    g.save();
    g.translate(460, 680); g.rotate(0.08);
    g.shadowColor = 'rgba(30,22,10,0.34)'; g.shadowBlur = 24; g.shadowOffsetY = 12;
    rrPath(g, -210, -140, 420, 300, 14);
    g.fillStyle = '#fffdf7'; g.fill();
    g.strokeStyle = '#d4ad55'; g.lineWidth = 3; g.stroke();
    // Dấu sáp đồng
    tron(g, 0, -140, 34, goldGrad(g, -34, -174, 34, -106));
    g.fillStyle = '#5a4326';
    for (let i = 0; i < 4; i++) g.fillRect(-130, -40 + i * 38, 260 - (i % 2) * 50, 4);
    g.restore();

    leaf(g, 210, 380, 0.8, 150, 28); leaf(g, 680, 340, 2.3, 150, 28);
    rose(g, 230, 430, 62); rose(g, 690, 380, 54);
    rose(g, 240, 860, 56); rose(g, 660, 890, 52);
    for (let i = 0; i < 8; i++) pearl(g, 290 + i * 44, 920 + Math.sin(i) * 18, 8);
  }

  /* ---------- ANH 4: Chân dung Chú rể (Vest xanh lục bảo + nơ vàng + hoa cài áo) ---------- */
  function veAnh4(g) {
    const W = 900, H = 1200;
    const bg = g.createRadialGradient(450, 430, 40, 450, 560, 720);
    bg.addColorStop(0, '#215948'); bg.addColorStop(0.55, '#0d2e24'); bg.addColorStop(1, '#061812');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    bokeh(g, W, H, 20);
    leaf(g, 80, 1120, -0.9, 190, 34); leaf(g, 820, 1120, -2.2, 190, 34);

    // Áo vest đuôi tôm / tuxedo xanh nhung đậm
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.52)'; g.shadowBlur = 32; g.shadowOffsetY = 14;
    const coat = g.createLinearGradient(180, 640, 720, 1200);
    coat.addColorStop(0, '#164638'); coat.addColorStop(0.5, '#0c2920'); coat.addColorStop(1, '#05140f');
    g.fillStyle = coat;
    g.beginPath();
    g.moveTo(130, 1200);
    g.bezierCurveTo(145, 840, 220, 730, 365, 695);
    g.lineTo(535, 695);
    g.bezierCurveTo(680, 730, 755, 840, 770, 1200);
    g.closePath(); g.fill();
    g.restore();

    // Sơ mi trắng xếp ly & ve áo satin bóng
    const shirt = g.createLinearGradient(370, 695, 530, 980);
    shirt.addColorStop(0, '#ffffff'); shirt.addColorStop(1, '#e8dec9');
    g.fillStyle = shirt;
    g.beginPath(); g.moveTo(372, 695); g.lineTo(450, 985); g.lineTo(528, 695); g.closePath(); g.fill();
    for (let y = 780; y < 930; y += 36) tron(g, 450, y, 5, '#d8b35e');

    for (const s of [-1, 1]) {
      g.fillStyle = '#194b3c';
      g.beginPath();
      g.moveTo(450 + s * 80, 692);
      g.lineTo(450 + s * 145, 770);
      g.lineTo(450 + s * 96, 842);
      g.lineTo(450 + s * 112, 868);
      g.lineTo(450, 995);
      g.lineTo(450 + s * 68, 698);
      g.closePath(); g.fill();
    }

    // Nơ vàng champagne
    g.fillStyle = goldGrad(g, 390, 715, 510, 775);
    g.beginPath(); g.moveTo(450, 742); g.lineTo(384, 716); g.lineTo(384, 774); g.closePath();
    g.moveTo(450, 742); g.lineTo(516, 716); g.lineTo(516, 774); g.closePath(); g.fill();
    tron(g, 450, 744, 14, '#fff2c2');

    // Hoa hồng cài áo bên ngực trái
    leaf(g, 582, 858, -1.2, 68, 15);
    rose(g, 592, 836, 32);

    // Cổ & khuôn mặt
    const skin = g.createLinearGradient(390, 320, 510, 710);
    skin.addColorStop(0, '#fae0c8'); skin.addColorStop(0.65, '#eec19e'); skin.addColorStop(1, '#dca37d');
    g.fillStyle = skin;
    rrPath(g, 402, 588, 96, 134, 38); g.fill();

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
    g.fillStyle = skin;
    g.beginPath(); g.ellipse(450, 464, 122, 154, 0, 0, TAU); g.fill();
    g.restore();

    const hair = g.createLinearGradient(320, 270, 580, 480);
    hair.addColorStop(0, '#2a1f1a'); hair.addColorStop(0.5, '#19120f'); hair.addColorStop(1, '#362721');
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(324, 452);
    g.bezierCurveTo(316, 300, 405, 266, 476, 282);
    g.bezierCurveTo(558, 298, 588, 360, 574, 462);
    g.bezierCurveTo(548, 376, 476, 348, 392, 368);
    g.bezierCurveTo(352, 382, 336, 420, 324, 452);
    g.closePath(); g.fill();

    g.strokeStyle = '#3a271f'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(372, 428); g.quadraticCurveTo(398, 416, 422, 428);
    g.moveTo(478, 428); g.quadraticCurveTo(502, 416, 528, 428); g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(382, 462); g.quadraticCurveTo(402, 450, 420, 462);
    g.moveTo(480, 462); g.quadraticCurveTo(498, 450, 518, 462); g.stroke();
    tron(g, 382, 504, 24, 'rgba(232,140,122,0.22)');
    tron(g, 518, 504, 24, 'rgba(232,140,122,0.22)');
    g.strokeStyle = '#b46252'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(422, 548); g.quadraticCurveTo(450, 566, 478, 548); g.stroke();
  }

  /* ---------- ANH 5: Chân dung Cô dâu (Váy cưới lụa ngà + voan + vòng ngọc trai + bó hoa trắng) ---------- */
  function veAnh5(g) {
    const W = 900, H = 1200;
    const bg = g.createRadialGradient(450, 430, 40, 450, 560, 720);
    bg.addColorStop(0, '#2a6250'); bg.addColorStop(0.55, '#10352a'); bg.addColorStop(1, '#061913');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    bokeh(g, W, H, 24);

    // Voan cưới rủ mềm
    const veil = g.createRadialGradient(450, 360, 45, 450, 660, 480);
    veil.addColorStop(0, 'rgba(255,255,255,0.55)'); veil.addColorStop(1, 'rgba(255,252,244,0.08)');
    g.fillStyle = veil;
    g.beginPath();
    g.moveTo(382, 330);
    g.bezierCurveTo(225, 480, 180, 810, 178, 1200);
    g.lineTo(722, 1200);
    g.bezierCurveTo(720, 810, 675, 480, 518, 330);
    g.closePath(); g.fill();

    // Váy cưới lụa ngà trễ vai
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.42)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    const gown = g.createLinearGradient(210, 720, 690, 1200);
    gown.addColorStop(0, '#fffdf8'); gown.addColorStop(0.65, '#f2e8d5'); gown.addColorStop(1, '#d8c5a8');
    g.fillStyle = gown;
    g.beginPath();
    g.moveTo(144, 1200);
    g.bezierCurveTo(180, 878, 276, 770, 360, 728);
    g.quadraticCurveTo(450, 780, 540, 728);
    g.bezierCurveTo(624, 770, 720, 878, 756, 1200);
    g.closePath(); g.fill();
    g.restore();

    const skin = g.createLinearGradient(375, 315, 525, 765);
    skin.addColorStop(0, '#fce4cf'); skin.addColorStop(0.65, '#f0c5a6'); skin.addColorStop(1, '#dfa886');
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(318, 768);
    g.bezierCurveTo(350, 710, 402, 692, 412, 666);
    g.lineTo(412, 578); g.lineTo(488, 578); g.lineTo(488, 666);
    g.bezierCurveTo(498, 692, 550, 710, 582, 768);
    g.quadraticCurveTo(450, 820, 318, 768);
    g.closePath(); g.fill();

    for (let i = -5; i <= 5; i++) {
      const a = i * 0.18;
      pearl(g, 450 + Math.sin(a) * 86, 658 + Math.cos(a) * 42, 7.5);
    }

    // Bó hoa cưới
    leaf(g, 368, 1005, -2.3, 144, 30); leaf(g, 532, 1005, -0.8, 144, 30);
    rose(g, 412, 975, 62); rose(g, 498, 980, 58); rose(g, 454, 922, 68);
    pearl(g, 454, 1012, 9);

    const hair = g.createLinearGradient(330, 240, 570, 520);
    hair.addColorStop(0, '#2e201a'); hair.addColorStop(0.55, '#1d1410'); hair.addColorStop(1, '#3a2922');
    g.fillStyle = hair;
    tron(g, 450, 296, 66, hair);

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.26)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
    g.fillStyle = skin;
    g.beginPath(); g.ellipse(450, 468, 114, 146, 0, 0, TAU); g.fill();
    g.restore();

    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(330, 488);
    g.bezierCurveTo(322, 324, 400, 288, 450, 292);
    g.bezierCurveTo(500, 288, 578, 324, 570, 488);
    g.bezierCurveTo(548, 384, 492, 362, 450, 396);
    g.bezierCurveTo(408, 362, 352, 384, 330, 488);
    g.closePath(); g.fill();

    for (let i = -3; i <= 3; i++) pearl(g, 450 + i * 22, 316 + Math.abs(i) * 5, 8 - Math.abs(i) * 0.8);
    pearl(g, 336, 516, 7.5); pearl(g, 564, 516, 7.5);

    g.strokeStyle = '#3a271f'; g.lineWidth = 4.6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(376, 432); g.quadraticCurveTo(402, 420, 426, 432);
    g.moveTo(474, 432); g.quadraticCurveTo(498, 420, 524, 432); g.stroke();
    g.beginPath();
    g.moveTo(384, 468); g.quadraticCurveTo(402, 456, 420, 468);
    g.moveTo(480, 468); g.quadraticCurveTo(498, 456, 516, 468); g.stroke();
    tron(g, 384, 506, 26, 'rgba(236,136,124,0.28)');
    tron(g, 516, 506, 26, 'rgba(236,136,124,0.28)');
    g.strokeStyle = '#c4534d'; g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(426, 548); g.quadraticCurveTo(450, 566, 474, 548); g.stroke();
  }

  /* ---------- ANH 6: Bàn tiệc nhung & ánh nến vàng sang trọng ---------- */
  function veAnh6(g) {
    const bg = g.createLinearGradient(0, 0, 0, 1200);
    bg.addColorStop(0, '#071c16'); bg.addColorStop(0.45, '#0f3328'); bg.addColorStop(1, '#05120e');
    g.fillStyle = bg; g.fillRect(0, 0, 900, 1200);
    bokeh(g, 900, 620, 38);

    // Mặt bàn phủ khăn nhung xanh thẫm + dải lụa ngà chạy giữa bàn
    silkDrapes(g, 640, 1200, '#0e3328', '#051610');
    g.fillStyle = '#faf3e2';
    g.beginPath(); g.moveTo(330, 640); g.lineTo(570, 640); g.lineTo(760, 1200); g.lineTo(140, 1200); g.closePath(); g.fill();

    // Giá nến 3 nhánh đồng ánh vàng
    const glow = g.createRadialGradient(450, 380, 20, 450, 380, 280);
    glow.addColorStop(0, 'rgba(255,232,160,0.42)'); glow.addColorStop(1, 'rgba(255,220,120,0)');
    tron(g, 450, 380, 280, glow);

    g.strokeStyle = goldGrad(g, 330, 400, 570, 740);
    g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(450, 460); g.lineTo(450, 720); g.stroke();
    g.beginPath(); g.moveTo(350, 490); g.quadraticCurveTo(450, 580, 550, 490); g.stroke();
    g.fillStyle = goldGrad(g, 390, 710, 510, 740);
    g.beginPath(); g.ellipse(450, 725, 68, 18, 0, 0, TAU); g.fill();

    for (const [cx, cy] of [[350, 420], [450, 390], [550, 420]]) {
      g.fillStyle = '#fff9ec'; g.fillRect(cx - 10, cy, 20, 75);
      g.fillStyle = '#fff5ba'; g.beginPath(); g.ellipse(cx, cy - 18, 8, 18, 0, 0, TAU); g.fill();
    }

    // Đĩa sứ viền vàng & ly thủy tinh hai bên
    for (const dx of [250, 650]) {
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 16;
      tron(g, dx, 920, 86, goldGrad(g, dx - 86, 834, dx + 86, 1006));
      tron(g, dx, 920, 78, '#fffdf7');
      tron(g, dx, 920, 56, '#f2e8d4');
      g.restore();
    }

    // Hoa hồng trắng chạy giữa bàn
    leaf(g, 340, 760, -2.5, 130, 24); leaf(g, 560, 760, -0.6, 130, 24);
    rose(g, 450, 760, 58); rose(g, 375, 815, 44); rose(g, 525, 815, 44);
    rose(g, 450, 875, 50);
  }

  const JOBS = { anh1: veAnh1, anh2: veAnh2, anh3: veAnh3, anh4: veAnh4, anh5: veAnh5, anh6: veAnh6 };
  window.dsAnh = Object.keys(JOBS);
  window.veAnh = ten => {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1200;
    const g = c.getContext('2d');
    seed = 200 + ten.charCodeAt(3) * 77;
    JOBS[ten](g);
    return c.toDataURL('image/jpeg', 0.9);
  };
}

const GOC = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(GOC, 'images');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setContent('<body>');
await page.addScriptTag({ content: `(${VE_ANH})()` });
for (const ten of await page.evaluate(() => window.dsAnh)) {
  const url = await page.evaluate(t => window.veAnh(t), ten);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(outDir, `${ten}.jpg`), buf);
  console.log('image', `${ten}.jpg`, `${Math.round(buf.length / 1024)}KB`);
}
await browser.close();

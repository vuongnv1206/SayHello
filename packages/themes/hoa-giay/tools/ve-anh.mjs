// Vẽ tranh art/*.webp và bộ 6 ảnh minh hoạ chất lượng cao cho Hiên Hoa Giấy (images/anh1..6.jpg).
// Ảnh xem trước images/xem-truoc.jpg được chụp từ bìa thật bằng tools/chup-bia.mjs.
// Chạy từ gốc dự án: node packages/themes-wip/hoa-giay/tools/ve-anh.mjs [--anh]
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { VE } from './hinh.mjs';

const GOC = fileURLToPath(new URL('..', import.meta.url));
const chiAnh = process.argv.includes('--anh');
mkdirSync(join(GOC, 'art'), { recursive: true });
mkdirSync(join(GOC, 'images'), { recursive: true });

// 6 ảnh minh hoạ 900x1200 nhiều lớp ánh sáng, nếp vải, móc gỗ, hoa giấy 3 lá bắc, đồng bộ trang phục chú rể & cô dâu.
function VE_ANH() {
  const TAU = Math.PI * 2;
  let seed = 41;
  const rnd = (a = 1, b) => {
    seed = (seed * 16807) % 2147483647;
    const r = (seed - 1) / 2147483646;
    return b === undefined ? r * a : a + r * (b - a);
  };
  const tron = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const doc = (g, x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([p, k]) => m.addColorStop(p, k)); return m; };
  const bong = (g, blur, y, m = 'rgba(48,26,14,.3)', x = 8) => { g.shadowColor = m; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = x; };
  const tat = g => { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; };

  function hatGiay(g, W, H, so = 12000) {
    for (let i = 0; i < so; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,252,240,.13)' : 'rgba(95,62,28,.075)';
      g.fillRect(rnd(W), rnd(H), 1.6, 1.6);
    }
  }

  function phongVaiKem(g, W, H) {
    g.fillStyle = doc(g, 0, 0, 0, H, [[0, '#f5ebda'], [0.55, '#ead8b8'], [1, '#d7bd93']]);
    g.fillRect(0, 0, W, H);
    // Nếp rèm vải dọc mềm bắt nắng sáng
    for (let i = 0; i < 9; i++) {
      const x = i * 112 - 35 + rnd(-16, 16);
      g.fillStyle = doc(g, x, 0, x + 112, 0, [
        [0, 'rgba(255,255,255,0)'],
        [0.42, 'rgba(255,252,244,.36)'],
        [0.74, 'rgba(130,96,52,.11)'],
        [1, 'rgba(255,255,255,0)'],
      ]);
      g.fillRect(x, 0, 112, H);
    }
    // Tia nắng xiên qua nan cửa chớp
    g.save();
    for (let i = 0; i < 4; i++) {
      const x = i * 240 - 40;
      g.fillStyle = 'rgba(255,251,235,.16)';
      g.beginPath();
      g.moveTo(x, 0); g.lineTo(x + 95, 0); g.lineTo(x + 310, H); g.lineTo(x + 215, H);
      g.closePath(); g.fill();
    }
    g.restore();
    // Đốm nắng mềm & bóng lá
    for (let i = 0; i < 55; i++) tron(g, rnd(W), rnd(H), rnd(4, 16), `rgba(255,252,240,${rnd(0.1, 0.34)})`);
  }

  function nenNang(g, W, H, c0 = '#f7e5bc', c1 = '#e8c47c') {
    g.fillStyle = doc(g, 0, 0, W, H, [[0, c0], [1, c1]]);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(255,252,236,.15)';
      g.beginPath();
      g.moveTo(i * 210 - 60, 0); g.lineTo(i * 210 + 44, 0);
      g.lineTo(i * 210 + 270, H); g.lineTo(i * 210 + 166, H); g.closePath();
      g.fill();
    }
    for (let i = 0; i < 70; i++) tron(g, rnd(W), rnd(H), rnd(2, 9), `rgba(255,250,232,${rnd(0.14, 0.4)})`);
  }

  function laGiay(g, x, y, a, d, w, mau = ['#2c5938', '#4f8554', '#8fb678']) {
    g.save();
    g.translate(x, y); g.rotate(a);
    bong(g, 8, 5, 'rgba(38,24,10,.22)', 3);
    const gr = doc(g, 0, -w * 0.5, d, w * 0.5, [[0, mau[0]], [0.6, mau[1]], [1, mau[2]]]);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(d * 0.22, -w * 0.72, d * 0.74, -w * 0.56, d, 0);
    g.bezierCurveTo(d * 0.74, w * 0.56, d * 0.22, w * 0.72, 0, 0);
    g.fill();
    tat(g);
    g.strokeStyle = 'rgba(255,252,235,.34)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(2, 0); g.lineTo(d * 0.84, 0); g.stroke();
    g.restore();
  }

  function canhLa(g, x, y, goc, dai, mau = ['#487a52', '#284d33']) {
    g.save(); g.translate(x, y); g.rotate(goc); bong(g, 10, 7, 'rgba(42,26,12,.25)', 5);
    g.strokeStyle = '#5c7550'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dai * 0.5, -22, dai, -8); g.stroke();
    for (let i = 1; i <= 6; i++) for (const s of [-1, 1]) {
      const t = i / 6.4, px = dai * t, py = -22 * Math.sin(t * Math.PI) * 0.9 - 8 * t * t;
      g.save(); g.translate(px, py); g.rotate(s * rnd(0.62, 0.96));
      g.beginPath(); g.ellipse(20, 0, 20, 11, 0, 0, TAU);
      g.fillStyle = doc(g, 0, -11, 38, 11, [[0, mau[0]], [1, mau[1]]]); g.fill();
      tat(g);
      g.strokeStyle = 'rgba(255,252,235,.36)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(3, 0); g.lineTo(36, 0); g.stroke();
      bong(g, 10, 7, 'rgba(42,26,12,.25)', 5); g.restore();
    }
    g.restore();
  }

  function bongGiay(g, x, y, r, c0 = '#d94b43', c1 = '#f48673', c2 = '#ffe0d0') {
    const a0 = rnd(TAU);
    g.save();
    bong(g, r * 0.36, r * 0.16, 'rgba(54,18,12,.26)', r * 0.08);
    for (let k = 0; k < 3; k++) {
      g.save(); g.translate(x, y); g.rotate(a0 + (k / 3) * TAU + rnd(-0.14, 0.14));
      const gr = g.createRadialGradient(r * 0.25, 0, 1, r * 0.5, 0, r);
      gr.addColorStop(0, c0); gr.addColorStop(0.58, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(r * 0.2, -r * 0.78, r * 0.78, -r * 0.68, r, 0);
      g.bezierCurveTo(r * 0.78, r * 0.68, r * 0.2, r * 0.78, 0, 0);
      g.fill();
      tat(g);
      g.strokeStyle = 'rgba(255,252,244,.38)'; g.lineWidth = 0.9; g.stroke();
      g.strokeStyle = 'rgba(255,252,244,.28)';
      g.beginPath(); g.moveTo(2, 0); g.lineTo(r * 0.8, 0); g.stroke();
      g.restore();
    }
    g.restore();
    for (let k = 0; k < 3; k++) {
      const a = a0 + (k / 3) * TAU + 0.5;
      tron(g, x + Math.cos(a) * r * 0.13, y + Math.sin(a) * r * 0.13, Math.max(2, r * 0.09), '#fffaf0');
    }
  }

  function hoaTrangNhieuCanh(g, x, y, r) {
    g.save(); g.translate(x, y);
    bong(g, r * 0.45, r * 0.22, 'rgba(65,45,25,.28)', r * 0.1);
    tron(g, 0, 0, r * 0.75, '#fcfaf4'); tat(g);
    let a = rnd(TAU);
    for (let v = 0; v < 4; v++) {
      const R = r * (1 - v * 0.2), so = 7 - v;
      for (let k = 0; k < so; k++) {
        a += TAU / so + rnd(-0.18, 0.18);
        g.save(); g.rotate(a);
        bong(g, r * 0.14, r * 0.06, 'rgba(85,65,40,.22)', 0);
        g.beginPath(); g.moveTo(0, 0);
        g.bezierCurveTo(R * 0.2, -R * 0.72, R * 0.95, -R * 0.6, R, 0);
        g.bezierCurveTo(R * 0.95, R * 0.6, R * 0.2, R * 0.72, 0, 0);
        g.fillStyle = doc(g, 0, 0, R, 0, [[0, '#eadfd0'], [0.58, '#fbf8f2'], [1, '#ffffff']]);
        g.fill(); tat(g); g.restore();
      }
    }
    tron(g, 0, 0, r * 0.13, '#d99e3b');
    g.restore();
  }

  function mocAo(g, yOff = 0) {
    g.save();
    bong(g, 14, 12, 'rgba(42,24,10,.32)', 8);
    g.lineCap = 'round';
    g.strokeStyle = doc(g, 400, 130 + yOff, 500, 310 + yOff, [[0, '#f3d98e'], [0.5, '#b48a34'], [1, '#e8c86e']]);
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(416, 164 + yOff);
    g.bezierCurveTo(414, 118 + yOff, 486, 118 + yOff, 482, 170 + yOff);
    g.bezierCurveTo(480, 202 + yOff, 452, 210 + yOff, 450, 246 + yOff);
    g.lineTo(450, 286 + yOff);
    g.stroke();
    tron(g, 416, 166 + yOff, 11, '#c9a048');
    // Thanh gỗ óc chó cong đỡ vai áo
    g.strokeStyle = doc(g, 0, 270 + yOff, 0, 360 + yOff, [[0, '#9c6638'], [0.5, '#734522'], [1, '#4a2a12']]);
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(246, 356 + yOff);
    g.quadraticCurveTo(450, 248 + yOff, 654, 356 + yOff);
    g.stroke();
    tat(g);
    // Viền sáng trên thanh gỗ
    g.strokeStyle = 'rgba(255,235,198,.35)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(260, 346 + yOff); g.quadraticCurveTo(450, 246 + yOff, 640, 346 + yOff); g.stroke();
    g.restore();
  }

  function nhanVang(g, cx, cy, r) {
    for (const [dx, rot] of [[-r * 0.54, -0.22], [r * 0.54, 0.24]]) {
      g.save();
      g.translate(cx + dx, cy);
      g.rotate(rot);
      bong(g, 20, 12, 'rgba(68,36,10,.38)', 6);
      const rg = doc(g, -r, -r, r, r, [[0, '#fff5cc'], [0.3, '#e5b24a'], [0.58, '#9b6b18'], [0.82, '#fae298'], [1, '#b88322']]);
      g.strokeStyle = rg; g.lineWidth = r * 0.24;
      g.beginPath(); g.ellipse(0, 0, r, r * 0.88, 0, 0, TAU); g.stroke();
      tat(g);
      g.strokeStyle = 'rgba(255,250,224,.82)'; g.lineWidth = r * 0.05;
      g.beginPath(); g.arc(0, 0, r * 0.9, -2.6, -0.4); g.stroke();
      g.restore();
    }
  }

  const ANH = {
    // anh1: Hiên nắng phố cổ Hội An — mái ngói, giàn hoa giấy rủ, lụa kem và đôi nhẫn cưới
    anh1(g, W, H) {
      nenNang(g, W, H, '#fbf0d4', '#e4ba6c');
      // Vòm sáng nắng ấm phía sân
      const glow = g.createRadialGradient(W * 0.5, H * 0.44, 40, W * 0.5, H * 0.44, 390);
      glow.addColorStop(0, 'rgba(255,252,240,.94)'); glow.addColorStop(0.55, 'rgba(255,244,210,.45)'); glow.addColorStop(1, 'rgba(255,244,210,0)');
      tron(g, W * 0.5, H * 0.44, 390, glow);
      // Bóng lá mờ xa trên tường vôi vàng
      g.save(); g.globalAlpha = 0.22;
      for (let i = 0; i < 16; i++) laGiay(g, rnd(W), rnd(H * 0.65), rnd(TAU), rnd(60, 105), 36, ['#98845c', '#bfa678', '#dfd0a8']);
      g.restore();
      // Mái ngói âm dương góc trên & giàn hoa giấy rủ
      g.fillStyle = doc(g, 0, 0, 0, 125, [[0, '#a34c2e'], [1, '#682b18']]);
      g.fillRect(0, 0, W, 98);
      for (let x = 28; x < W; x += 56) {
        tron(g, x, 98, 22, '#682b18');
        tron(g, x, 98, 15, '#c26946');
      }
      for (let i = 0; i < 28; i++) laGiay(g, i * 35 + rnd(-10, 10), rnd(55, 160), rnd(0.2, 2.8), rnd(38, 62), rnd(20, 32));
      for (let i = 0; i < 40; i++) bongGiay(g, rnd(10, W - 10), rnd(32, 195), rnd(24, 42), i % 3 ? '#d94b43' : '#e8684a', i % 2 ? '#f48673' : '#fba886', '#ffe4d2');
      // Nhánh rủ hai bên khung hiên
      for (let i = 0; i < 12; i++) {
        laGiay(g, rnd(30, 120), 190 + i * 52, rnd(-0.6, 0.8), rnd(34, 52), 24);
        bongGiay(g, rnd(30, 130), 190 + i * 52, rnd(22, 34), i % 2 ? '#d94b43' : '#f0785a');
        laGiay(g, W - rnd(30, 120), 190 + i * 52, rnd(2.4, 3.6), rnd(34, 52), 24);
        bongGiay(g, W - rnd(30, 130), 190 + i * 52, rnd(22, 34), i % 2 ? '#e8684a' : '#d94b43');
      }
      // Thềm gạch nung & dải lụa kem dưới nắng
      g.fillStyle = doc(g, 0, H * 0.66, 0, H, [[0, 'rgba(182,120,68,.24)'], [1, 'rgba(130,74,34,.58)']]);
      g.beginPath(); g.moveTo(0, H * 0.69); g.lineTo(W, H * 0.69); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.save(); bong(g, 28, 14, 'rgba(72,38,14,.28)', 0);
      g.fillStyle = doc(g, 180, H * 0.6, 720, H, [[0, '#fffdf8'], [0.55, '#f6ead4'], [1, '#dec69e']]);
      g.beginPath();
      g.moveTo(220, H * 0.66); g.quadraticCurveTo(450, H * 0.62, 680, H * 0.66);
      g.quadraticCurveTo(790, H * 0.85, 840, H); g.lineTo(60, H);
      g.quadraticCurveTo(110, H * 0.85, 220, H * 0.66); g.closePath(); g.fill();
      g.restore();
      // Cụm hoa giấy & lá bên cạnh đôi nhẫn vàng
      for (let i = 0; i < 8; i++) laGiay(g, W * 0.5 + rnd(-150, 150), H * 0.72 + rnd(-30, 40), rnd(TAU), rnd(44, 66), 24);
      for (let i = 0; i < 10; i++) bongGiay(g, W * 0.5 + rnd(-150, 150), H * 0.73 + rnd(-30, 40), rnd(24, 38), i % 2 ? '#d94b43' : '#e8684a');
      nhanVang(g, W * 0.5, H * 0.63, 90);
      hatGiay(g, W, H, 10000);
    },

    // anh2: Album 1 — Bó hoa giấy cưới thắt lụa kem & đôi nhẫn vàng trên nền lụa xếp nếp
    anh2(g, W, H) {
      phongVaiKem(g, W, H);
      // Bóng đổ mềm của bó hoa
      const sh = g.createRadialGradient(W * 0.5, H * 0.52, 40, W * 0.5, H * 0.54, 320);
      sh.addColorStop(0, 'rgba(74,42,18,.26)'); sh.addColorStop(1, 'rgba(74,42,18,0)');
      tron(g, W * 0.5, H * 0.54, 320, sh);
      // Cuống hoa xanh
      for (let i = -5; i <= 5; i++) {
        g.strokeStyle = i % 2 ? '#3e6b46' : '#59885b'; g.lineWidth = 14; g.lineCap = 'round';
        g.beginPath(); g.moveTo(450 + i * 20, 580); g.quadraticCurveTo(450 + i * 6, 770, 450 + i * 11, 960 + rnd(-16, 18)); g.stroke();
      }
      // Dải ruy-băng lụa buộc cuống hoa
      g.save(); bong(g, 14, 10, 'rgba(65,36,16,.28)', 6);
      g.fillStyle = doc(g, 370, 720, 530, 860, [[0, '#fffcf5'], [0.5, '#f2e4cc'], [1, '#d9c29e']]);
      g.beginPath(); g.moveTo(372, 720); g.quadraticCurveTo(450, 746, 528, 720); g.lineTo(520, 840); g.quadraticCurveTo(450, 865, 380, 840); g.closePath(); g.fill();
      for (const [dx, y1, w] of [[-78, 1090, 34], [64, 1070, 32]]) {
        g.beginPath(); g.moveTo(450, 790);
        g.quadraticCurveTo(450 + dx * 0.5, 920, 450 + dx, y1);
        g.lineTo(450 + dx + w, y1 - 24);
        g.quadraticCurveTo(450 + dx * 0.5 + w * 0.5, 910, 466, 790); g.fill();
      }
      g.restore();
      // Cành lá & hoa giấy nở rộ + hoa trắng điểm
      for (let a = 0; a < TAU; a += 0.45) canhLa(g, 450 + Math.cos(a) * 110, 480 + Math.sin(a) * 90, a, rnd(150, 210));
      for (let i = 0; i < 28; i++) {
        const a = rnd(TAU), d = rnd(30, 195);
        bongGiay(g, 450 + Math.cos(a) * d, 470 + Math.sin(a) * d * 0.82, rnd(32, 52), i % 3 ? '#d94b43' : '#e8684a', i % 2 ? '#f48673' : '#fba886', '#ffe4d2');
      }
      hoaTrangNhieuCanh(g, 445, 455, 76);
      hoaTrangNhieuCanh(g, 345, 520, 54);
      hoaTrangNhieuCanh(g, 555, 505, 50);
      nhanVang(g, 450, 910, 68);
      hatGiay(g, W, H, 10000);
    },

    // anh3: Album 2 — Đèn lồng Hội An ấm áp dưới giàn hoa giấy hoàng hôn
    anh3(g, W, H) {
      nenNang(g, W, H, '#1f4d49', '#0e2827');
      // Thanh xà gỗ hiên trên cùng & giàn hoa giấy rủ
      g.fillStyle = doc(g, 0, 0, 0, 48, [[0, '#5a361e'], [1, '#2b160a']]);
      g.fillRect(0, 0, W, 48);
      for (let i = 0; i < 24; i++) laGiay(g, i * 40 + rnd(-10, 10), rnd(25, 110), rnd(0.2, 2.8), rnd(38, 60), 26);
      for (let i = 0; i < 32; i++) bongGiay(g, rnd(20, W - 20), rnd(25, 130), rnd(24, 40), i % 3 ? '#d94b43' : '#e8684a', i % 2 ? '#f48673' : '#fba886', '#ffe4d2');
      // Bokeh ấm hoàng hôn
      for (let i = 0; i < 45; i++) tron(g, rnd(W), rnd(180, H), rnd(3, 18), `rgba(255,222,146,${rnd(0.06, 0.25)})`);
      for (const [lx, ly, lr, c0, c1, c2] of [
        [215, 490, 96, '#fff3c4', '#f49b56', '#9b3a1c'],
        [455, 390, 118, '#fff4cf', '#e85d48', '#7d1f16'],
        [695, 515, 90, '#fff6d8', '#f5c466', '#9a581c'],
      ]) {
        const gl = g.createRadialGradient(lx, ly, 16, lx, ly, lr * 2.1);
        gl.addColorStop(0, 'rgba(255,224,142,.48)'); gl.addColorStop(1, 'rgba(255,224,142,0)');
        tron(g, lx, ly, lr * 2.1, gl);
        g.strokeStyle = '#d6a448'; g.lineWidth = 3.5;
        g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, ly - lr); g.stroke();
        g.save(); bong(g, 24, 14, 'rgba(0,0,0,.45)', 0);
        const lg = g.createRadialGradient(lx - lr * 0.2, ly - lr * 0.2, 10, lx, ly, lr);
        lg.addColorStop(0, c0); lg.addColorStop(0.55, c1); lg.addColorStop(1, c2);
        g.fillStyle = lg;
        g.beginPath(); g.ellipse(lx, ly, lr * 0.85, lr, 0, 0, TAU); g.fill();
        g.restore();
        // Nan tre cong trên đèn lồng
        g.save();
        g.beginPath(); g.ellipse(lx, ly, lr * 0.85, lr, 0, 0, TAU); g.clip();
        g.strokeStyle = 'rgba(78,24,12,.28)'; g.lineWidth = 2;
        for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
          g.beginPath(); g.ellipse(lx, ly, Math.max(8, Math.abs(k) * lr * 0.85), lr, 0, 0, TAU); g.stroke();
        }
        g.restore();
        g.fillStyle = doc(g, lx - 28, 0, lx + 28, 0, [[0, '#5a361e'], [0.5, '#d6a448'], [1, '#5a361e']]);
        g.beginPath(); g.roundRect(lx - 26, ly - lr - 12, 52, 16, 4); g.fill();
        g.beginPath(); g.roundRect(lx - 26, ly + lr - 4, 52, 16, 4); g.fill();
        // Tua rua lụa
        for (let t = -3; t <= 3; t++) {
          g.strokeStyle = t % 2 ? '#e85d48' : '#f2c265'; g.lineWidth = 2.6;
          g.beginPath(); g.moveTo(lx + t * 3.5, ly + lr + 12); g.lineTo(lx + t * 5, ly + lr + 95 - Math.abs(t) * 4); g.stroke();
        }
      }
      hatGiay(g, W, H, 9000);
    },

    // anh4: Chú rể — Vest xanh cổ vịt may đo treo móc gỗ óc chó + nơ đỏ son + hoa cài áo hoa giấy
    anh4(g, W, H) {
      phongVaiKem(g, W, H);
      // Hai cành lá bạch đàn & hoa giấy mảnh hai bên khung
      canhLa(g, 70, 480, -1.08, 290, ['#5f8d68', '#335c3e']);
      canhLa(g, 835, 495, -2.05, 310, ['#5f8d68', '#335c3e']);
      canhLa(g, 845, 470, -1.72, 230, ['#e5be6b', '#b48730']);
      mocAo(g, 0);

      // Thân áo vest xanh cổ vịt có khối vai & chiết eo
      const vestPath = () => {
        g.beginPath();
        g.moveTo(312, 292);
        g.bezierCurveTo(212, 336, 122, 376, 86, 444);
        g.lineTo(72, 1210); g.lineTo(828, 1210); g.lineTo(814, 444);
        g.bezierCurveTo(778, 376, 688, 336, 588, 292);
        g.closePath();
      };
      g.save(); bong(g, 36, 20, 'rgba(30,22,12,.38)', 12); vestPath();
      g.fillStyle = doc(g, 120, 290, 780, 1180, [[0, '#225954'], [0.48, '#17433f'], [1, '#0e2b29']]);
      g.fill(); g.restore();

      // Vải dệt chéo mịn trên thân áo vest
      g.save(); vestPath(); g.clip();
      g.strokeStyle = 'rgba(255,250,236,.04)'; g.lineWidth = 1.5;
      for (let d = -600; d < 1500; d += 10) {
        g.beginPath(); g.moveTo(d, 280); g.lineTo(d + 520, 1210); g.stroke();
      }
      // Đường ly ngực & túi ngực trái
      g.strokeStyle = 'rgba(8,22,21,.45)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(156, 480); g.quadraticCurveTo(132, 820, 120, 1200); g.stroke();
      g.beginPath(); g.moveTo(744, 480); g.quadraticCurveTo(768, 820, 780, 1200); g.stroke();
      g.restore();

      // Áo sơ mi trắng xếp ly + cổ bẻ nhọn
      g.save();
      g.beginPath(); g.moveTo(324, 286); g.lineTo(450, 760); g.lineTo(576, 286);
      g.quadraticCurveTo(450, 250, 324, 286); g.closePath();
      g.fillStyle = doc(g, 324, 260, 576, 760, [[0, '#ffffff'], [0.7, '#f7f1e6'], [1, '#e0d6c4']]);
      g.fill();
      g.strokeStyle = 'rgba(180,165,142,.45)'; g.lineWidth = 2;
      for (const sx of [388, 418, 450, 482, 512]) { g.beginPath(); g.moveTo(sx, 390); g.lineTo(sx, 730); g.stroke(); }
      for (const cy of [490, 575, 660]) {
        tron(g, 450, cy, 11, '#c99538');
        tron(g, 450, cy, 7.5, '#194642');
        tron(g, 448, cy - 2, 2.5, 'rgba(255,255,255,.55)');
      }
      // Cổ áo sơ mi bẻ hai bên
      bong(g, 10, 6, 'rgba(30,22,12,.22)', 0);
      g.fillStyle = '#fffdf8';
      g.beginPath(); g.moveTo(332, 248); g.lineTo(450, 386); g.lineTo(392, 442); g.lineTo(306, 304); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(568, 248); g.lineTo(450, 386); g.lineTo(508, 442); g.lineTo(594, 304); g.closePath(); g.fill();
      g.restore();

      // Ve áo vest có viền lụa & bóng đổ
      for (const [s, cA, cB] of [[-1, '#2b6b64', '#163f3b'], [1, '#27635d', '#143b37']]) {
        g.save(); bong(g, 14, 6, 'rgba(8,22,20,.45)', s * 4);
        g.beginPath();
        g.moveTo(450 + s * 126, 286);
        g.lineTo(450 + s * 224, 380);
        g.lineTo(450 + s * 172, 492);
        g.lineTo(450 + s * 222, 534);
        g.lineTo(450 + s * 10, 910);
        g.lineTo(450 + s * 28, 560);
        g.closePath();
        g.fillStyle = doc(g, 450 + s * 220, 290, 450, 900, [[0, cA], [1, cB]]);
        g.fill();
        g.strokeStyle = 'rgba(130,192,184,.38)'; g.lineWidth = 2.5; g.stroke();
        g.restore();
      }
      // Khuy đồng cổ áo vest
      g.strokeStyle = '#0d2624'; g.lineWidth = 4; g.beginPath(); g.moveTo(450, 905); g.lineTo(450, 1210); g.stroke();
      for (const ky of [920, 1040]) {
        g.save(); bong(g, 10, 6, 'rgba(0,0,0,.45)', 3);
        tron(g, 466, ky, 22, doc(g, 444, ky - 22, 488, ky + 22, [[0, '#fae29e'], [0.55, '#c99538'], [1, '#7a5214']]));
        tat(g); tron(g, 466, ky, 13, '#9c6e22'); tron(g, 462, ky - 4, 4, 'rgba(255,250,225,.6)');
        g.restore();
      }

      // Khăn cài túi ngực & túi ngực
      g.fillStyle = '#fffcf5';
      g.beginPath(); g.moveTo(570, 718); g.lineTo(605, 668); g.lineTo(632, 694); g.lineTo(662, 666); g.lineTo(692, 718); g.closePath(); g.fill();
      g.fillStyle = '#123633'; g.fillRect(558, 716, 152, 16);

      // Nơ lụa đỏ cam trầm có nếp gấp
      g.save(); bong(g, 12, 8, 'rgba(25,10,8,.38)', 0);
      const noG = doc(g, 326, 355, 574, 455, [[0, '#962b22'], [0.48, '#c24234'], [1, '#781d15']]);
      g.fillStyle = noG;
      g.beginPath(); g.moveTo(450, 398); g.bezierCurveTo(394, 356, 336, 340, 332, 382); g.bezierCurveTo(328, 438, 338, 466, 364, 460); g.quadraticCurveTo(410, 444, 450, 422); g.fill();
      g.beginPath(); g.moveTo(450, 398); g.bezierCurveTo(506, 356, 564, 340, 568, 382); g.bezierCurveTo(572, 438, 562, 466, 536, 460); g.quadraticCurveTo(490, 444, 450, 422); g.fill();
      g.beginPath(); g.roundRect(426, 378, 48, 54, 14); g.fill();
      tat(g);
      g.strokeStyle = 'rgba(58,12,8,.45)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(358, 390); g.quadraticCurveTo(395, 405, 424, 412); g.moveTo(542, 390); g.quadraticCurveTo(505, 405, 476, 412); g.stroke();
      g.restore();

      // Hoa cài ve áo: cành lá + 3 bông hoa giấy hồng cam quấn nơ đồng
      canhLa(g, 608, 604, -1.35, 160, ['#5f8d68', '#335c3e']);
      canhLa(g, 616, 610, -0.48, 125, ['#487a52', '#284d33']);
      g.strokeStyle = '#4e754c'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.moveTo(614, 594); g.lineTo(594, 692); g.stroke();
      g.fillStyle = '#e6bd6b'; g.fillRect(592, 628, 28, 22);
      bongGiay(g, 610, 578, 48, '#d94b43', '#f48673', '#ffe4d2');
      bongGiay(g, 654, 544, 34, '#e8684a', '#fba886', '#fff2e4');
      bongGiay(g, 566, 560, 30, '#f2b89a', '#fff1e4', '#fffaf4');
      hatGiay(g, W, H, 13000);
    },

    // anh5: Cô dâu — Váy cưới lụa ren trắng kem treo móc gỗ óc chó + đai lụa đỏ cam + hoa giấy eo váy (cùng phông & chất liệu với anh4!)
    anh5(g, W, H) {
      phongVaiKem(g, W, H);
      canhLa(g, 70, 480, -1.08, 290, ['#5f8d68', '#335c3e']);
      canhLa(g, 835, 495, -2.05, 310, ['#5f8d68', '#335c3e']);
      canhLa(g, 845, 470, -1.72, 230, ['#e5be6b', '#b48730']);
      mocAo(g, 0);

      // Dây vai lụa kem mảnh nối thanh gỗ xuống cúp ngực
      g.save(); bong(g, 8, 6, 'rgba(55,34,14,.26)'); g.strokeStyle = '#fffdf9'; g.lineWidth = 7;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(450 + s * 150, 330); g.quadraticCurveTo(450 + s * 126, 392, 450 + s * 112, 454); g.stroke();
      }
      g.restore();

      // Chân váy xoè nhiều nếp xếp ly bồng bềnh
      const vayPath = () => {
        g.beginPath();
        g.moveTo(364, 692);
        g.bezierCurveTo(324, 824, 186, 956, 80, 1218);
        g.lineTo(820, 1218);
        g.bezierCurveTo(714, 956, 576, 824, 536, 692);
        g.closePath();
      };
      g.save(); bong(g, 38, 20, 'rgba(62,40,18,.32)', 12); vayPath();
      g.fillStyle = doc(g, 80, 0, 820, 0, [[0, '#eadfce'], [0.28, '#ffffff'], [0.64, '#fbf7f0'], [1, '#e2d4be']]);
      g.fill(); g.restore();

      g.save(); vayPath(); g.clip();
      for (let i = 0; i <= 15; i++) {
        const t = i / 15, x0 = 370 + t * 160, x1 = 56 + t * 788 + rnd(-20, 20), w = rnd(26, 50);
        g.beginPath();
        g.moveTo(x0, 698); g.bezierCurveTo(x0 + (x1 - x0) * 0.16, 855, x1 - w, 995, x1 - w, 1218);
        g.lineTo(x1 + w * 0.4, 1218); g.bezierCurveTo(x1, 995, x0 + (x1 - x0) * 0.22, 855, x0 + 4, 698);
        g.fillStyle = doc(g, x1 - w, 0, x1 + w * 0.4, 0, [
          [0, 'rgba(255,255,255,.95)'],
          [0.55, 'rgba(226,214,196,.48)'],
          [1, 'rgba(182,162,136,.52)'],
        ]);
        g.fill();
      }
      // Nhũ vàng mịn rải chân váy & viền ren sò dưới gấu
      for (let i = 0; i < 480; i++) tron(g, rnd(90, 810), 720 + rnd() ** 0.65 * 490, rnd(0.8, 2.2), `rgba(208,164,84,${rnd(0.18, 0.56)})`);
      for (const [y, a] of [[1112, 0.85], [1148, 0.65]]) {
        g.strokeStyle = `rgba(184,162,130,${a})`; g.lineWidth = 2;
        g.beginPath();
        for (let x = 60; x <= 840; x += 5) g.lineTo(x, y + Math.abs(Math.sin(x / 22)) * 16);
        g.stroke();
      }
      g.restore();

      // Thân áo cúp ngực tim thêu ren hoa & hạt ngọc trai
      const aoPath = () => {
        g.beginPath();
        g.moveTo(324, 454);
        g.bezierCurveTo(352, 416, 420, 422, 450, 480);
        g.bezierCurveTo(480, 422, 548, 416, 576, 454);
        g.bezierCurveTo(562, 554, 530, 624, 538, 698);
        g.quadraticCurveTo(450, 720, 362, 698);
        g.bezierCurveTo(370, 624, 338, 554, 324, 454);
        g.closePath();
      };
      g.save(); bong(g, 24, 12, 'rgba(62,40,18,.3)'); aoPath();
      g.fillStyle = doc(g, 324, 0, 576, 0, [[0, '#ebe0cf'], [0.28, '#ffffff'], [0.7, '#fcfaf6'], [1, '#e0d3be']]);
      g.fill(); g.restore();

      g.save(); aoPath(); g.clip();
      for (let y = 434; y < 692; y += 22) {
        for (let x = 328 + ((y / 22) % 2) * 12; x < 576; x += 25) {
          const x2 = x + rnd(-3, 3), y2 = y + rnd(-3, 3), a = y < 560 ? 0.85 : Math.max(0, 0.85 - (y - 560) / 115);
          g.strokeStyle = `rgba(176,158,130,${a * 0.7})`; g.lineWidth = 1.2;
          for (let k = 0; k < 5; k++) {
            g.beginPath(); g.arc(x2 + Math.cos((k * TAU) / 5) * 5, y2 + Math.sin((k * TAU) / 5) * 5, 3.4, 0, TAU); g.stroke();
          }
          tron(g, x2, y2, 1.7, `rgba(208,168,94,${a})`);
        }
      }
      g.strokeStyle = 'rgba(176,158,132,.48)'; g.lineWidth = 2;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 72, 442); g.quadraticCurveTo(450 + s * 36, 554, 450 + s * 42, 696); g.stroke(); }
      g.restore();

      // Viền ngọc trai quanh cúp ngực
      g.strokeStyle = 'rgba(255,255,255,.96)'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(324, 454); g.bezierCurveTo(352, 416, 420, 422, 450, 480); g.bezierCurveTo(480, 422, 548, 416, 576, 454); g.stroke();
      for (let t = 0; t <= 1; t += 0.05) for (const s of [-1, 1]) {
        const u = 1 - t;
        const x = u ** 3 * 126 + 3 * u ** 2 * t * 98 + 3 * u * t ** 2 * 30;
        const y = u ** 3 * 454 + 3 * u ** 2 * t * 416 + 3 * u * t ** 2 * 422 + t ** 3 * 480;
        tron(g, 450 + s * x, y + 7, 3, '#fffdf8');
      }

      // Đai lụa đỏ cam san hô (đồng bộ màu nơ chú rể!) & dải nơ thả dài
      g.save(); bong(g, 12, 8, 'rgba(65,24,14,.32)', 4);
      g.fillStyle = doc(g, 0, 682, 0, 736, [[0, '#c24234'], [1, '#852219']]);
      g.beginPath(); g.moveTo(362, 682); g.quadraticCurveTo(450, 704, 538, 682); g.lineTo(540, 714); g.quadraticCurveTo(450, 738, 360, 714); g.closePath(); g.fill();
      for (const [dx, y1, w] of [[-58, 985, 29], [-16, 1045, 24]]) {
        g.beginPath(); g.moveTo(390, 714);
        g.bezierCurveTo(378 + dx * 0.3, 815, 390 + dx, 895, 370 + dx, y1);
        g.lineTo(370 + dx + w, y1 - 18);
        g.bezierCurveTo(398 + dx + w, 895, 398 + dx * 0.3 + w, 815, 410, 714);
        g.fillStyle = doc(g, 300, 0, 440, 0, [[0, '#d85545'], [1, '#93291e']]); g.fill();
      }
      g.restore();

      // Cụm hoa giấy cài eo váy — cùng loại hoa cài áo chú rể
      canhLa(g, 392, 696, -2.38, 118, ['#5f8d68', '#335c3e']);
      canhLa(g, 400, 710, 2.52, 96, ['#487a52', '#284d33']);
      canhLa(g, 410, 692, -0.75, 88, ['#5f8d68', '#335c3e']);
      bongGiay(g, 396, 704, 50, '#d94b43', '#f48673', '#ffe4d2');
      bongGiay(g, 344, 730, 32, '#e8684a', '#fba886', '#fff2e4');
      bongGiay(g, 446, 730, 28, '#f2b89a', '#fff1e4', '#fffaf4');
      hoaTrangNhieuCanh(g, 366, 668, 22);
      hatGiay(g, W, H, 13000);
    },

    // anh6: Lời cảm ơn — Bàn tiệc nến ấm dưới giàn hoa giấy & dây đèn vàng buổi tối
    anh6(g, W, H) {
      nenNang(g, W, H, '#1b4743', '#0b2221');
      // Bóng lá mờ & giàn hoa giấy trên cao
      for (let i = 0; i < 18; i++) laGiay(g, rnd(W), rnd(220), rnd(TAU), rnd(46, 74), 26);
      for (let i = 0; i < 22; i++) bongGiay(g, rnd(W), rnd(20, 175), rnd(22, 36), i % 3 ? '#d94b43' : '#e8684a', i % 2 ? '#f48673' : '#fba886', '#ffe4d2');
      // Dây đèn vàng ấm
      for (const [y0, sag] of [[150, 95], [270, 75]]) {
        g.strokeStyle = 'rgba(255,224,148,.42)'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0 - 15); g.stroke();
        for (let i = 1; i <= 10; i++) {
          const t = i / 11, x = t * W, yy = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 15) + 18;
          const gl = g.createRadialGradient(x, yy, 2, x, yy, 46);
          gl.addColorStop(0, '#fff9dc'); gl.addColorStop(0.38, 'rgba(255,212,118,.55)'); gl.addColorStop(1, 'rgba(255,212,118,0)');
          tron(g, x, yy, 46, gl);
          tron(g, x, yy, 7, '#fffdf2');
        }
      }
      // Bokeh ấm
      for (let i = 0; i < 55; i++) tron(g, rnd(W), rnd(200, 820), rnd(3, 18), `rgba(255,224,148,${rnd(0.08, 0.28)})`);
      // Khăn bàn lụa kem xếp nếp
      g.fillStyle = doc(g, 0, H * 0.72, 0, H, [[0, '#f7ebd4'], [1, '#cfb994']]);
      g.beginPath(); g.moveTo(0, H * 0.73); g.quadraticCurveTo(W / 2, H * 0.69, W, H * 0.73); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 145;
        g.fillStyle = doc(g, x - 30, 0, x + 30, 0, [[0, 'rgba(155,126,86,0)'], [0.5, 'rgba(155,126,86,.24)'], [1, 'rgba(155,126,86,0)']]);
        g.fillRect(x - 30, H * 0.73, 60, H * 0.27);
      }
      // Nến sáp & chân đế đồng
      for (const [cx, cy, ch, r] of [[155, H * 0.75, 190, 26], [250, H * 0.77, 130, 22], [650, H * 0.77, 140, 22], [745, H * 0.75, 200, 26]]) {
        const fg = g.createRadialGradient(cx, cy - ch - 24, 4, cx, cy - ch - 24, 95);
        fg.addColorStop(0, 'rgba(255,250,210,.9)'); fg.addColorStop(0.38, 'rgba(255,196,92,.45)'); fg.addColorStop(1, 'rgba(255,196,92,0)');
        tron(g, cx, cy - ch - 24, 95, fg);
        g.save(); bong(g, 14, 8, 'rgba(42,24,10,.3)', 4);
        g.fillStyle = doc(g, cx - r, 0, cx + r, 0, [[0, '#fffaf0'], [0.6, '#f2e2c4'], [1, '#cbb286']]);
        g.beginPath(); g.roundRect(cx - r, cy - ch, r * 2, ch, 7); g.fill();
        g.restore();
        g.fillStyle = '#c89232'; g.beginPath(); g.roundRect(cx - r - 6, cy - 8, r * 2 + 12, 12, 4); g.fill();
        // Ngọn lửa nến
        g.fillStyle = '#ffdf88';
        g.beginPath(); g.moveTo(cx, cy - ch - 4); g.bezierCurveTo(cx - 14, cy - ch - 22, cx - 5, cy - ch - 44, cx, cy - ch - 56); g.bezierCurveTo(cx + 6, cy - ch - 44, cx + 14, cy - ch - 22, cx, cy - ch - 4); g.fill();
        g.fillStyle = '#fffdf6';
        g.beginPath(); g.moveTo(cx, cy - ch - 6); g.bezierCurveTo(cx - 6, cy - ch - 18, cx - 2, cy - ch - 28, cx, cy - ch - 34); g.bezierCurveTo(cx + 3, cy - ch - 28, cx + 6, cy - ch - 18, cx, cy - ch - 6); g.fill();
      }
      // Cụm hoa giấy giữa bàn
      for (let i = 0; i < 16; i++) laGiay(g, W / 2 + rnd(-155, 155), H * 0.72 + rnd(-55, 35), rnd(TAU), rnd(46, 68), 26);
      for (let i = 0; i < 22; i++) bongGiay(g, W / 2 + rnd(-145, 145), H * 0.7 + rnd(-60, 35), rnd(28, 44), i % 3 ? '#d94b43' : '#e8684a', i % 2 ? '#f48673' : '#fba886', '#ffe4d2');
      hoaTrangNhieuCanh(g, W / 2, H * 0.71, 44);
      hatGiay(g, W, H, 10000);
    },
  };

  window.veAnhMau = ten => {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1200;
    const g = c.getContext('2d');
    seed = [...ten].reduce((s, ch) => (s * 37 + ch.charCodeAt(0)) % 99991, 41);
    ANH[ten](g, 900, 1200);
    return c.toDataURL('image/jpeg', 0.9);
  };
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<body>');

if (!chiAnh) {
  await page.addScriptTag({ content: `(${VE})()` });
  const ds = await page.evaluate(() => window.danhSach);
  for (const ten of ds) {
    const url = await page.evaluate(t => window.ve(t), ten);
    writeFileSync(join(GOC, 'art', `${ten}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('art', ds.length, 'files');
}

await page.addScriptTag({ content: `(${VE_ANH})()` });
for (const ten of ['anh1', 'anh2', 'anh3', 'anh4', 'anh5', 'anh6']) {
  const url = await page.evaluate(t => window.veAnhMau(t), ten);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(GOC, 'images', `${ten}.jpg`), buf);
  console.log('img', ten, `${Math.round(buf.length / 1024)}KB`);
}
await browser.close();

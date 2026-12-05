// Ảnh cưới minh hoạ (images/anh1..6.jpg) vẽ bằng canvas, cùng đồ nghề với hinh.mjs:
//   anh1 đôi uyên ương áo dài đứng trên ban công nắng, anh2 đôi nhẫn trên gạch bông, anh3 bó hoa bên cánh lá sách,
//   anh4 áo dài chú rể, anh5 áo dài cô dâu (một cặp, cùng phông), anh6 bàn trà hai người trên ban công.
// Chạy từ gốc dự án: node packages/themes-wip/cua-dong-duong/tools/ve-cuoi.mjs [anh1 ...]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { VE } from './hinh.mjs';

function CUOI() {
  const D = window.DO, TAU = Math.PI * 2;
  const { MAU, gieo, rnd, chon, tron, bong, tat, doc, toa, tam, hop, vangDoc, la, giayHoa, su, hong, nhai, canhNho } = D;
  const M = MAU['la-sach'];
  const W = 900, H = 1200;
  const duong = (g, ds) => { g.beginPath(); g.moveTo(ds[0], ds[1]); for (let i = 2; i < ds.length; i += 6) { const q = ds.slice(i, i + 6); while (q.length < 6) q.push(ds[0], ds[1]); g.bezierCurveTo(...q); } g.closePath(); };
  const khoi = (g, ds, mau, bg = 14) => { bong(g, bg, 6, 'rgba(50,35,15,.28)'); duong(g, ds); g.fillStyle = mau; g.fill(); tat(g); };
  const net = (g, ds, mau, w) => { g.beginPath(); g.moveTo(ds[0], ds[1]); g.bezierCurveTo(...ds.slice(2)); g.strokeStyle = mau; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  const dom = (g, n, x, y, w, h, ds, r0, r1) => { for (let i = 0; i < n; i++) { const px = x + rnd(w), py = y + rnd(h), r = rnd(r0, r1); tron(g, px, py, r, toa(g, px, py, 0, r, [[0, chon(ds)], [1, 'rgba(255,255,255,0)']])); } };
  const hat = g => { for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,250,235,.1)' : 'rgba(60,40,20,.06)'; g.fillRect(rnd(W), rnd(H), 1.4, 1.4); } g.fillStyle = toa(g, W / 2, H * .45, 300, 860, [[0, 'rgba(60,35,10,0)'], [1, 'rgba(60,35,10,.26)']]); g.fillRect(0, 0, W, H); };

  function lanCan(g, y0, y1) {
    const sat = '#2f4a40';
    for (let x = -10; x <= W; x += 76) {
      g.strokeStyle = sat; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
      const giua = (y0 + y1) / 2;
      g.lineWidth = 4.6;
      for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(x + 38, giua); g.bezierCurveTo(x + 38 + s * 8, giua + t * 70, x + 38 + s * 36, giua + t * 76, x + 38 + s * 30, giua + t * 46); g.bezierCurveTo(x + 38 + s * 26, giua + t * 30, x + 38 + s * 14, giua + t * 38, x + 38 + s * 18, giua + t * 50); g.stroke(); }
      tron(g, x + 38, giua, 8, vangDoc(g, x + 30, giua - 8, x + 46, giua + 8));
    }
    for (const [y, h] of [[y0 - 12, 20], [y0 + 30, 7], [y1 - 8, 14]]) { bong(g, 8, 5); hop(g, -20, y, W + 40, h, 4, doc(g, 0, y, 0, y + h, [[0, '#6f9384'], [.35, '#3c5d50'], [1, '#1d332b']])); tat(g); }
  }
  // Phố cổ nhoè nắng: tường vàng, mái ngói, cửa lá sách
  function pho(g) {
    g.fillStyle = doc(g, 0, 0, 0, 800, [[0, '#bfe0ea'], [.38, '#e6f1e6'], [.62, '#fdedc4'], [1, '#f6d9a0']]); g.fillRect(0, 0, W, H);
    g.fillStyle = toa(g, 640, 250, 10, 520, [[0, 'rgba(255,252,222,1)'], [.25, 'rgba(255,240,185,.6)'], [1, 'rgba(255,235,180,0)']]); g.fillRect(0, 0, W, 800);
    g.filter = 'blur(3.5px)';
    const nha = (x, y, w, h, tuong, mai) => {
      g.fillStyle = tuong; g.fillRect(x, y, w, h);
      g.beginPath(); g.moveTo(x - 22, y + 6); g.lineTo(x + 18, y - 54); g.lineTo(x + w - 18, y - 54); g.lineTo(x + w + 22, y + 6); g.closePath(); g.fillStyle = mai; g.fill();
      for (let r = y - 48; r < y + 6; r += 11) { g.strokeStyle = 'rgba(120,50,25,.35)'; g.lineWidth = 2; g.beginPath(); for (let px = x - 16; px < x + w + 16; px += 13) g.arc(px, r, 7, 0, Math.PI); g.stroke(); }
      for (let px = x + 20; px < x + w - 40; px += 66) for (let py = y + 36; py < y + h - 50; py += 104) {
        g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(px - 4, py + 66); g.lineTo(px - 4, py + 14); g.arc(px + 18, py + 14, 22, Math.PI, TAU); g.lineTo(px + 40, py + 66); g.fill();
        g.fillStyle = '#5d8c78'; g.fillRect(px + 2, py + 12, 15, 52); g.fillRect(px + 20, py + 12, 15, 52);
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let k = py + 18; k < py + 62; k += 7) { g.beginPath(); g.moveTo(px + 2, k); g.lineTo(px + 35, k); g.stroke(); }
      }
    };
    nha(-30, 500, 250, 400, '#f1ce7e', '#d07a52'); nha(210, 585, 190, 320, '#f7e6bf', '#c46a48'); nha(390, 545, 220, 360, '#efd9a2', '#d9895c'); nha(600, 475, 340, 430, '#f4cd86', '#c2704c');
    for (let i = 0; i < 520; i++) { const x = rnd(-20, W + 20), y = rnd(660, 880); tron(g, x, y, rnd(9, 24), chon(['rgba(100,140,80,.65)', 'rgba(140,170,95,.6)', 'rgba(70,112,70,.6)', 'rgba(235,135,110,.5)'])); }
    g.filter = 'none';
    g.fillStyle = 'rgba(255,240,205,.28)'; g.fillRect(0, 0, W, 900);
    dom(g, 70, 0, 150, W, 650, ['rgba(255,250,220,.65)', 'rgba(255,235,170,.5)'], 8, 34);
  }

  // Cô dâu áo dài trắng ngà, nhìn từ phía sau
  function coDau(g, x) {
    g.save(); g.translate(x, 0);
    // quần lụa
    khoi(g, [-58, 900, -68, 970, -86, 1060, -96, 1118, -60, 1126, -30, 1124, -6, 1118, -4, 1050, -2, 980, 2, 940, 4, 1000, 10, 1070, 14, 1120, 40, 1126, 70, 1124, 92, 1116, 80, 1040, 62, 960, 52, 900, 30, 890, -30, 890, -58, 900], doc(g, -96, 0, 92, 0, [[0, '#e9decb'], [.45, '#fffcf4'], [.6, '#ded1ba'], [1, '#f6eedc']]));
    // tà áo
    const ta = [-52, 640, -44, 690, -62, 740, -66, 780, -74, 860, -100, 960, -122, 1050, -80, 1074, -20, 1062, 20, 1070, 56, 1076, 100, 1062, 118, 1040, 90, 950, 72, 860, 62, 780, 54, 730, 40, 690, 46, 640, 20, 630, -30, 630, -52, 640];
    khoi(g, ta, doc(g, -120, 0, 120, 0, [[0, '#eadcc2'], [.25, '#fffdf6'], [.55, '#fbf3e2'], [.78, '#e4d4b6'], [1, '#fff8e8']]));
    g.save(); duong(g, ta); g.clip();
    for (const [a, b, c] of [[-30, -52, -84], [4, 0, -14], [26, 48, 62], [-46, -66, -100]]) { net(g, [a, 740, a, 860, b, 960, c, 1080], 'rgba(160,135,90,.26)', 9); net(g, [a + 9, 750, a + 9, 860, b + 12, 960, c + 14, 1080], 'rgba(255,255,255,.8)', 5); }
    for (let i = 0; i < 38; i++) { const px = rnd(-100, 100), py = rnd(920, 1050), r = rnd(4, 9) * (py - 890) / 160; for (let k = 0; k < 5; k++) tron(g, px + Math.cos(k * 1.26) * r, py + Math.sin(k * 1.26) * r, r * .62, 'rgba(206,164,82,.78)'); tron(g, px, py, r * .45, '#fff4cc'); }
    g.restore();
    // thân áo
    khoi(g, [-22, 468, -40, 478, -74, 482, -82, 508, -80, 548, -50, 580, -46, 610, -46, 628, -54, 636, -54, 650, -20, 660, 20, 660, 48, 650, 48, 636, 42, 626, 40, 610, 44, 580, 72, 548, 76, 508, 68, 482, 36, 478, 20, 468, 8, 476, -10, 476, -22, 468], doc(g, -82, 0, 76, 0, [[0, '#eee0c6'], [.35, '#fffdf7'], [.68, '#f3e8d2'], [1, '#e2d1b0']]));
    net(g, [-2, 480, -4, 530, 2, 590, -2, 650], 'rgba(170,140,90,.28)', 2.4);
    for (const s of [-1, 1]) net(g, [s * 28, 524, s * 24, 560, s * 14, 600, s * 20, 650], 'rgba(170,140,90,.22)', 4);
    // tay áo: tay phải giữ bó hoa, tay trái nắm tay chú rể
    khoi(g, [-66, 484, -92, 496, -98, 540, -102, 584, -108, 620, -116, 648, -124, 692, -118, 702, -104, 704, -100, 690, -90, 652, -76, 600, -70, 560, -66, 530, -58, 500, -66, 484], doc(g, -124, 0, -60, 0, [[0, '#e6d6b8'], [.5, '#fffbf2'], [1, '#e9dac0']]), 8);
    khoi(g, [60, 484, 86, 496, 94, 540, 96, 570, 102, 612, 104, 664, 96, 706, 92, 714, 82, 714, 76, 708, 80, 660, 76, 612, 66, 570, 62, 540, 56, 510, 60, 484], doc(g, 56, 0, 104, 0, [[0, '#e9dac0'], [.5, '#fffbf2'], [1, '#e2d0ae']]), 8);
    tron(g, -112, 710, 11, '#e9bd9a'); tron(g, 87, 716, 11, '#e9bd9a');
    // cổ, tóc búi, khăn vấn
    hop(g, -17, 438, 34, 40, 10, doc(g, -17, 0, 17, 0, [[0, '#e5b690'], [.5, '#f6d1b2'], [1, '#d9a781']]));
    hop(g, -22, 461, 44, 17, 6, '#fff9ec'); g.fillStyle = '#cda65a'; g.fillRect(-21, 461, 42, 2.4);
    tron(g, 0, 400, 50, toa(g, 14, 378, 4, 62, [[0, '#5a3c2c'], [.5, '#2c1c14'], [1, '#150c08']]));
    for (let i = 0; i < 70; i++) { const a = rnd(Math.PI * 1.1, Math.PI * 1.9); net(g, [0, 366, Math.cos(a) * 30, 372, Math.cos(a) * 48, 396, Math.cos(a) * rnd(30, 48), rnd(420, 444)], `rgba(150,105,70,${rnd(.15, .45)})`, 1); }
    g.beginPath(); g.ellipse(0, 436, 31, 22, 0, 0, TAU); g.fillStyle = toa(g, 8, 428, 2, 34, [[0, '#4e3224'], [1, '#170d08']]); g.fill();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, 436, 26 - i * 6, 18 - i * 4.4, i * .3, 0, Math.PI * 1.5); g.strokeStyle = 'rgba(160,112,74,.45)'; g.lineWidth = 1.4; g.stroke(); }
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, 374 + k * 7, 52 - k, 22, 0, Math.PI * 1.02, Math.PI * 1.98); g.strokeStyle = k === 1 ? '#e8d6ac' : '#fff6e0'; g.lineWidth = 9; g.stroke(); }
    for (let i = -5; i <= 5; i++) tron(g, i * 8.6, 365 - Math.cos(i / 5.4 * 1.5) * 12 + 2, 3, toa(g, i * 8.6 - 1, 352, 0, 20, [[0, '#fff1c0'], [1, '#c89838']]));
    for (const [px, py, r] of [[26, 424, 11], [38, 410, 8], [14, 450, 8]]) su(g, px, py, r, rnd(TAU));
    g.restore();
  }
  // Chú rể áo dài xanh thẫm, nhìn từ phía sau
  function chuRe(g, x) {
    g.save(); g.translate(x, 0);
    for (const s of [-1, 1]) { khoi(g, [s * 8, 880, s * 6, 950, s * 10, 1030, s * 16, 1102, s * 30, 1106, s * 46, 1106, s * 60, 1100, s * 62, 1030, s * 66, 950, s * 64, 880, s * 44, 870, s * 20, 870, s * 8, 880], doc(g, s * 6, 0, s * 66, 0, [[0, '#d9d3c4'], [.5, '#f8f4e9'], [1, '#cfc7b4']]), 8); g.beginPath(); g.ellipse(s * 40, 1114, 30, 13, 0, 0, TAU); g.fillStyle = doc(g, 0, 1102, 0, 1126, [[0, '#4a352a'], [1, '#17100b']]); g.fill(); }
    const ao = [-24, 446, -50, 458, -96, 462, -108, 494, -102, 540, -78, 570, -74, 620, -70, 700, -88, 840, -98, 968, -60, 990, 60, 990, 98, 968, 88, 840, 70, 700, 74, 620, 78, 570, 102, 540, 108, 494, 96, 462, 50, 458, 24, 446, 10, 454, -10, 454, -24, 446];
    const mauAo = doc(g, -108, 0, 108, 0, [[0, '#12383a'], [.28, '#2a6260'], [.55, '#1d4c4c'], [.8, '#2d6663'], [1, '#143c3e']]);
    khoi(g, ao, mauAo);
    g.save(); duong(g, ao); g.clip();
    for (let py = 480; py < 990; py += 52) for (let px = -104 + ((py / 52) % 2) * 26; px < 110; px += 52) { g.strokeStyle = 'rgba(232,205,130,.28)'; g.lineWidth = 1.6; g.beginPath(); g.arc(px, py, 12, 0, TAU); g.stroke(); for (let k = 0; k < 4; k++) tron(g, px + Math.cos(k * 1.57) * 6, py + Math.sin(k * 1.57) * 6, 2.4, 'rgba(232,205,130,.24)'); }
    for (const [a, c] of [[-40, -60], [0, -6], [38, 56]]) net(g, [a, 720, a, 820, c, 900, c, 992], 'rgba(0,15,18,.35)', 10);
    net(g, [-1, 760, -1, 830, -1, 920, -1, 992], 'rgba(0,12,14,.6)', 3);
    g.restore();
    for (const s of [-1, 1]) khoi(g, [s * 90, 466, s * 118, 478, s * 128, 530, s * 132, 580, s * 138, 640, s * 142, 704, s * 130, 712, s * 112, 712, s * 100, 640, s * 92, 580, s * 86, 540, s * 78, 500, s * 90, 466], doc(g, s * 78, 0, s * 142, 0, [[0, '#14393c'], [.6, '#2b625f'], [1, '#163f41']]), 10);
    tron(g, -126, 722, 13, '#dcab85'); tron(g, 126, 722, 13, '#dcab85');
    hop(g, -22, 420, 44, 38, 12, doc(g, -22, 0, 22, 0, [[0, '#cf9a74'], [.5, '#e9bd98'], [1, '#c28c66']]));
    hop(g, -28, 442, 56, 17, 6, '#17424a'); g.fillStyle = '#d8b265'; g.fillRect(-27, 442, 54, 2.4);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 49, 396, 9, 15, 0, 0, TAU); g.fillStyle = '#dcab85'; g.fill(); }
    tron(g, 0, 388, 49, toa(g, 14, 372, 4, 62, [[0, '#4c362a'], [.55, '#251811'], [1, '#120b07']]));
    for (let i = 0; i < 90; i++) { const px = rnd(-40, 40); net(g, [px * .6, 370, px * .9, 390, px, 410, px * .86, rnd(420, 436)], `rgba(140,100,68,${rnd(.1, .4)})`, 1); }
    // khăn đóng
    khoi(g, [-52, 384, -62, 340, -40, 320, 0, 318, 40, 320, 62, 340, 52, 384, 30, 368, -30, 368, -52, 384], doc(g, -60, 0, 60, 0, [[0, '#0e2f33'], [.4, '#2c6260'], [1, '#0f3236']]), 8);
    for (let k = 0; k < 5; k++) net(g, [-55 + k * 2, 374 - k * 11, -26, 356 - k * 11, 26, 356 - k * 11, 55 - k * 2, 374 - k * 11], k % 2 ? 'rgba(232,208,140,.4)' : 'rgba(0,10,12,.55)', 2.2);
    g.restore();
  }

  const ANH = {
    anh1() {
      const [c, g] = tam(W, H); gieo(301);
      pho(g);
      lanCan(g, 700, 940);
      // sàn gạch ban công
      const o = D.vienGach(M);
      g.fillStyle = '#e9dfc2'; g.fillRect(0, 940, W, 260);
      for (let hang = 0, y = 940; y < H; hang++) { const cao = 30 + hang * 16, rong = cao * 3; for (let x = 450 - Math.ceil(450 / rong + 1) * rong; x < W; x += rong) { g.save(); g.transform(1, 0, (x + rong / 2 - 450) / 520, 1, x - (x + rong / 2 - 450) / 520 * 0, y); g.drawImage(o, 0, 0, rong + 2.5, cao + 1.5); g.restore(); } y += cao; }
      g.fillStyle = doc(g, 0, 940, 0, 1200, [[0, 'rgba(60,45,20,.35)'], [.4, 'rgba(255,240,190,.12)'], [1, 'rgba(70,45,15,.3)']]); g.fillRect(0, 940, W, 260);
      for (const [x, w] of [[372, 150], [532, 138]]) { g.save(); g.translate(x, 1122); g.scale(1, .17); tron(g, -40, 0, w, toa(g, -40, 0, 0, w, [[0, 'rgba(40,25,5,.55)'], [1, 'rgba(40,25,5,0)']])); g.restore(); }
      chuRe(g, 548);
      coDau(g, 346);
      // tay nắm tay, bó hoa bên tay cô dâu trái
      g.save(); g.translate(150, 616); g.rotate(-.34); g.drawImage(D.boHoa(M), 0, 0, 150, 184); g.restore();
      gieo(307);
      // viền nắng ngược quanh đôi uyên ương
      g.fillStyle = toa(g, 640, 300, 40, 640, [[0, 'rgba(255,240,180,.36)'], [1, 'rgba(255,240,180,0)']]); g.fillRect(0, 0, W, H);
      g.drawImage(D.giay(M), -110, -110, 620, 620);
      g.save(); g.translate(W + 90, -90); g.scale(-1, 1); g.drawImage(D.giay(M), 0, 0, 450, 450); g.restore();
      g.drawImage(D.cau(M), 700, 800, 270, 405);
      g.save(); g.translate(180, 800); g.scale(-1, 1); g.drawImage(D.cau(M), 0, 0, 270, 405); g.restore();
      gieo(311);
      for (let i = 0; i < 60; i++) { const x = rnd(W), y = rnd(120, 1190); if (x < 215 || x > 690 || y > 1135) giayHoa(g, chon(M.giay), x, y, rnd(7, 15), rnd(TAU)); }
      hat(g);
      return c;
    },
    anh2() {
      const [c, g] = tam(W, H); gieo(331);
      const o = D.vienGach(M, 360);
      g.save(); g.translate(450, 600); g.rotate(-.16); for (let x = -1080; x < 1080; x += 360) for (let y = -1080; y < 1080; y += 360) g.drawImage(o, x, y); g.restore();
      g.fillStyle = 'rgba(255,248,226,.3)'; g.fillRect(0, 0, W, H);
      g.drawImage(D.soc(), -140, -80, 1150, 1400);
      // khay thiếp lụa
      g.save(); g.translate(450, 640); g.rotate(.07); bong(g, 44, 28, 'rgba(50,35,10,.42)'); hop(g, -290, -250, 580, 500, 26, doc(g, -290, -250, 290, 250, [[0, '#fffdf6'], [.5, '#f6edd8'], [1, '#e8dabb']])); tat(g);
      g.strokeStyle = '#c9a253'; g.lineWidth = 4; g.strokeRect(-266, -226, 532, 452); g.lineWidth = 1.4; g.strokeRect(-254, -214, 508, 428);
      for (let i = 0; i < 60; i++) net(g, [rnd(-250, 250), rnd(-220, 220), rnd(-100, 100), rnd(-200, 200), rnd(-100, 100), rnd(-200, 200), rnd(-250, 250), rnd(-220, 220)], 'rgba(255,255,255,.18)', 2);
      D.hy(g, 0, -116, 66);
      for (const [x, y, r, xo] of [[-72, 96, 106, -.3], [80, 74, 96, .35]]) {
        g.save(); g.translate(x, y); g.rotate(xo); g.scale(1, .74);
        bong(g, 22, 22, 'rgba(70,45,5,.45)'); g.lineWidth = 34; g.strokeStyle = vangDoc(g, -r, -r, r, r); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); tat(g);
        g.lineWidth = 8; g.strokeStyle = 'rgba(255,250,220,.9)'; g.beginPath(); g.arc(0, -4, r + 5, Math.PI * 1.05, Math.PI * 1.55); g.stroke(); g.beginPath(); g.arc(0, 3, r - 9, .1, 1.1); g.stroke();
        g.lineWidth = 3; g.strokeStyle = 'rgba(100,65,5,.55)'; g.beginPath(); g.arc(0, 0, r - 17, 0, TAU); g.stroke(); g.restore();
      }
      for (let k = 0; k < 7; k++) tron(g, -150 + Math.cos(k) * 9, 34 + Math.sin(k * 2) * 9, 7, toa(g, -152, 30, 0, 16, [[0, '#fff'], [1, '#a9cfe0']]));
      g.restore();
      const hoa = (x, y, s, q) => { g.save(); g.translate(x, y); g.rotate(q); g.scale(s, s); for (let i = 0; i < 18; i++) { const a = rnd(TAU); la(g, M, Math.cos(a) * 50, Math.sin(a) * 50, a, rnd(90, 160), .28); } hong(g, 0, 0, 82); su(g, 96, 34, 58, 1); su(g, -44, 90, 50, 2); su(g, -80, -48, 44, 4); nhai(g, 70, -70, 14, 34); nhai(g, 40, 104, 8, 26); g.restore(); };
      hoa(130, 200, 1.35, .3); hoa(790, 1040, 1.5, 2.8); hoa(820, 170, .72, 1.6);
      for (let i = 0; i < 22; i++) giayHoa(g, chon(M.giay), rnd(W), rnd(H), rnd(14, 26), rnd(TAU));
      for (let i = 0; i < 26; i++) { const x = 120 + i * 17, y = 1010 + Math.sin(i / 5) * 54; bong(g, 8, 6); tron(g, x, y, 10, toa(g, x - 3, y - 4, 0, 13, [[0, '#ffffff'], [.6, '#f3ead8'], [1, '#c8b896']])); tat(g); }
      hat(g);
      return c;
    },
    anh3() {
      const [c, g] = tam(W, H); gieo(353);
      const canh = D.canhCua(M, false);
      g.fillStyle = '#f3ead0'; g.fillRect(0, 0, W, H);
      g.drawImage(canh, -60, -90, 510, 1360); g.save(); g.translate(960, -90); g.scale(-1, 1); g.drawImage(canh, 0, 0, 510, 1360); g.restore();
      g.fillStyle = 'rgba(15,35,25,.16)'; g.fillRect(0, 0, W, H);
      g.drawImage(D.soc(), -60, -40, 1100, 1350);
      g.save(); g.translate(0, 0); bong(g, 50, 34, 'rgba(10,20,10,.45)'); g.drawImage(D.boHoa(M), 40, 130, 820, 1005); tat(g); g.restore();
      gieo(359);
      dom(g, 60, 0, 0, W, H, ['rgba(255,244,200,.45)', 'rgba(255,255,255,.3)'], 6, 28);
      hat(g);
      return c;
    },
    anh4() { return aoDai(false); },
    anh5() { return aoDai(true); },
    anh6() {
      const [c, g] = tam(W, H); gieo(401);
      pho(g); lanCan(g, 640, 880);
      g.fillStyle = doc(g, 0, 880, 0, H, [[0, '#cdb98e'], [1, '#e8dab6']]); g.fillRect(0, 880, W, H - 880);
      // bàn trà tròn phủ khăn
      bong(g, 30, 22, 'rgba(45,30,10,.4)');
      duong(g, [150, 900, 160, 990, 120, 1130, 90, 1200, 300, 1215, 600, 1215, 810, 1200, 780, 1130, 740, 990, 750, 900, 600, 960, 300, 960, 150, 900]); g.fillStyle = doc(g, 90, 0, 810, 0, [[0, '#d9ccae'], [.2, '#fffbef'], [.34, '#e6dac0'], [.52, '#fffcf3'], [.68, '#dfd2b4'], [.84, '#fff8e8'], [1, '#d2c3a2']]); g.fill();
      g.beginPath(); g.ellipse(450, 900, 304, 76, 0, 0, TAU); g.fillStyle = doc(g, 150, 840, 750, 960, [[0, '#fffef8'], [1, '#eadfc6']]); g.fill(); tat(g);
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; tron(g, 450 + Math.cos(a) * 288, 900 + Math.sin(a) * 68, 4, 'rgba(190,160,100,.5)'); }
      // bình hoa
      bong(g, 20, 14); duong(g, [415, 690, 380, 730, 372, 800, 410, 880, 440, 892, 462, 892, 492, 880, 530, 800, 520, 730, 486, 690, 466, 700, 434, 700, 415, 690]); g.fillStyle = doc(g, 372, 0, 530, 0, [[0, '#2c5b73'], [.28, '#9fc4d6'], [.45, '#4d819c'], [1, '#1e425a']]); g.fill(); tat(g);
      g.drawImage(D.boHoa(M), 0, 0, 620, 470, 215, 340, 470, 356);
      gieo(409);
      // hai tách trà
      for (const [x, s] of [[262, 1], [648, -1]]) {
        bong(g, 14, 10); g.beginPath(); g.ellipse(x, 928, 76, 20, 0, 0, TAU); g.fillStyle = '#fffdf6'; g.fill(); tat(g);
        g.strokeStyle = '#c9a04e'; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.moveTo(x - 46, 866); g.bezierCurveTo(x - 42, 940, x + 42, 940, x + 46, 866); g.closePath(); g.fillStyle = doc(g, x - 46, 0, x + 46, 0, [[0, '#e7dcc2'], [.3, '#ffffff'], [1, '#d3c4a2']]); g.fill();
        g.beginPath(); g.ellipse(x, 866, 46, 13, 0, 0, TAU); g.fillStyle = '#c98a35'; g.fill(); g.strokeStyle = '#fffdf6'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#c9a04e'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = '#fbf4e2'; g.lineWidth = 10; g.beginPath(); g.arc(x - s * 50, 890, 18, 0, TAU); g.stroke();
        for (let k = 0; k < 3; k++) net(g, [x - 16 + k * 16, 840, x - 40 + k * 22, 800, x + 18 + k * 10, 780, x - 10 + k * 14, 730], 'rgba(255,255,255,.5)', 4);
      }
      for (const [x, y, r] of [[360, 948, 34], [545, 952, 28], [455, 968, 22]]) su(g, x, y, r, rnd(TAU));
      g.fillStyle = toa(g, 640, 260, 40, 700, [[0, 'rgba(255,236,170,.34)'], [1, 'rgba(255,236,170,0)']]); g.fillRect(0, 0, W, H);
      g.drawImage(D.giay(M), -120, -120, 600, 600);
      g.save(); g.translate(W + 110, -100); g.scale(-1, 1); g.drawImage(D.giay(M), 0, 0, 520, 520); g.restore();
      hat(g);
      return c;
    },
  };

  // Áo dài treo trên móc đồng, trước tường vôi và một cánh lá sách; chú rể và cô dâu cùng một phông
  function aoDai(dau) {
    const [c, g] = tam(W, H); gieo(431);
    g.fillStyle = '#f2e8cc'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'multiply'; const t = D.tuong(); for (let x = 0; x < W; x += 640) for (let y = 0; y < H; y += 640) g.drawImage(t, x, y); g.globalCompositeOperation = 'source-over';
    const canh = D.canhCua(M, false);
    g.save(); bong(g, 36, 16, 'rgba(40,30,10,.4)', 14); g.drawImage(canh, -250, -40, 440, 1174); g.restore();
    g.save(); g.translate(1150, -40); g.scale(-1, 1); bong(g, 36, 16, 'rgba(40,30,10,.4)', 14); g.drawImage(canh, 0, 0, 440, 1174); g.restore();
    const o = D.vienGach(M, 150); for (let x = 0; x < W; x += 150) g.drawImage(o, x, 1090);
    g.fillStyle = doc(g, 0, 1070, 0, 1200, [[0, '#4b7f6b'], [.12, '#2d5a49'], [.16, 'rgba(50,35,10,.4)'], [.5, 'rgba(50,35,10,0)'], [1, 'rgba(50,35,10,.25)']]); g.fillRect(0, 1070, W, 130);
    g.drawImage(D.soc(), -20, -60, 1050, 1280);
    g.drawImage(D.bongLa(), 220, -40, 760, 760);
    // móc đồng
    bong(g, 8, 8); g.strokeStyle = vangDoc(g, 410, 60, 500, 250); g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(450, 232); g.lineTo(450, 170); g.bezierCurveTo(450, 140, 492, 138, 490, 106); g.bezierCurveTo(488, 72, 428, 70, 424, 108); g.stroke();
    g.lineWidth = 22; g.strokeStyle = doc(g, 0, 220, 0, 300, [[0, '#d9a66b'], [1, '#7d4f27']]); g.beginPath(); g.moveTo(250, 306); g.quadraticCurveTo(450, 196, 650, 306); g.stroke(); tat(g);
    const nen = dau ? ['#e6d5b4', '#fffdf5', '#f6ecd6', '#d8c49c'] : ['#0f3438', '#2d6764', '#1d4d4e', '#0c2a2f'];
    const mauAo = doc(g, 180, 0, 720, 0, [[0, nen[3]], [.18, nen[1]], [.34, nen[2]], [.5, nen[1]], [.7, nen[2]], [.84, nen[1]], [1, nen[3]]]);
    // quần
    for (const s of [-1, 1]) khoi(g, [450 + s * 6, 760, 450 + s * 4, 880, 450 + s * 12, 980, 450 + s * 18, 1096, 450 + s * 60, 1108, 450 + s * 110, 1106, 450 + s * 150, 1092, 450 + s * 130, 960, 450 + s * 112, 850, 450 + s * 110, 760, 450 + s * 80, 750, 450 + s * 40, 750, 450 + s * 6, 760], doc(g, 450, 0, 450 + s * 150, 0, [[0, '#d9ceb4'], [.5, '#fffbef'], [1, '#d3c6a8']]), 16);
    // tay áo
    for (const s of [-1, 1]) khoi(g, [450 + s * 130, 288, 450 + s * 200, 300, 450 + s * 232, 360, 450 + s * 250, 440, 450 + s * 270, 540, 450 + s * 288, 660, 450 + s * 290, 740, 450 + s * 270, 756, 450 + s * 230, 756, 450 + s * 214, 742, 450 + s * 200, 640, 450 + s * 184, 540, 450 + s * 160, 470, 450 + s * 140, 420, 450 + s * 120, 340, 450 + s * 130, 288], doc(g, 450 + s * 120, 0, 450 + s * 290, 0, [[0, nen[3]], [.45, nen[2]], [.75, nen[1]], [1, nen[3]]]), 22);
    const rong = dau ? 0 : 20;
    const than = [394, 248, 350, 268, 280, 274, 248, 300, 262 - rong, 380, 300 - rong, 440, 306 - rong, 520, 310 - rong, 600, 270 - rong, 700, 262 - rong, 780, 252, 860, 236, 960, 232, 1030, 300, 1052, 390, 1040, 450, 1046, 520, 1052, 610, 1052, 668, 1030, 664, 940, 650, 860, 638, 780, 630 + rong, 700, 590 + rong, 600, 594 + rong, 520, 600 + rong, 440, 638 + rong, 380, 652, 300, 620, 274, 550, 268, 506, 248, 484, 262, 416, 262, 394, 248];
    khoi(g, than, mauAo, 30);
    g.save(); duong(g, than); g.clip();
    for (const [a, d, e] of [[370, 340, 300], [450, 446, 420], [530, 560, 600], [330, 300, 250], [575, 610, 650]]) { net(g, [a, 560, a, 720, d, 880, e, 1060], dau ? 'rgba(165,135,85,.2)' : 'rgba(0,14,18,.3)', 16); net(g, [a + 16, 570, a + 14, 720, d + 18, 880, e + 22, 1060], dau ? 'rgba(255,255,255,.75)' : 'rgba(120,190,180,.16)', 8); }
    if (dau) {
      for (let i = 0; i < 64; i++) { const t2 = rnd(), x = rnd(250, 660), y = 1050 - t2 * t2 * 330, r = rnd(6, 15) * (1 - t2 * .5); for (let k = 0; k < 5; k++) tron(g, x + Math.cos(k * 1.26) * r, y + Math.sin(k * 1.26) * r, r * .6, 'rgba(204,162,80,.82)'); tron(g, x, y, r * .5, '#fff3c6'); net(g, [x, y, x + rnd(-20, 20), y + 22, x + rnd(-30, 30), y + 34, x + rnd(-26, 26), y + 54], 'rgba(190,150,70,.55)', 1.6); }
      for (let i = 0; i < 30; i++) { const x = rnd(500, 620), y = 300 + (620 - x) * 1.4 + rnd(-30, 30); for (let k = 0; k < 5; k++) tron(g, x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 4, 'rgba(204,162,80,.75)'); }
    } else {
      for (let y = 300; y < 1050; y += 92) for (let x = 250 + ((y - 300) / 92 % 2) * 46; x < 670; x += 92) { g.strokeStyle = 'rgba(235,206,128,.42)'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, 18, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) tron(g, x + Math.cos(k * .785) * 10, y + Math.sin(k * .785) * 10, 3.2, 'rgba(235,206,128,.4)'); tron(g, x, y, 4, 'rgba(235,206,128,.55)'); }
    }
    g.restore();
    // đường nẹp lệch và khuy ngọc
    net(g, [452, 270, 480, 330, 540, 350, 618, 400], '#c9a04e', 4); net(g, [618, 400, 598, 470, 588, 540, 590 + rong, 600], '#c9a04e', 3);
    for (const [x, y] of [[462, 292], [522, 344], [606, 392], [596, 486], [590 + rong, 590]]) { bong(g, 5, 3); tron(g, x, y, 9, dau ? toa(g, x - 3, y - 3, 0, 12, [[0, '#ffffff'], [1, '#c8b58a']]) : vangDoc(g, x - 9, y - 9, x + 9, y + 9)); tat(g); }
    // cổ đứng
    khoi(g, [392, 220, 420, 234, 480, 234, 508, 220, 512, 236, 512, 250, 508, 262, 476, 280, 424, 280, 392, 262, 388, 250, 388, 236, 392, 220], doc(g, 388, 0, 512, 0, [[0, nen[3]], [.4, nen[1]], [1, nen[3]]]), 10);
    net(g, [393, 224, 424, 242, 476, 242, 507, 224], '#d9b564', 4);
    if (dau) {
      // chuỗi ngọc và kiềng
      for (const [sau, to] of [[380, 7], [450, 6]]) for (let i = 0; i <= 30; i++) { const t2 = i / 30, u = 1 - t2, x = u * u * 398 + 2 * u * t2 * 450 + t2 * t2 * 502, y = u * u * 270 + 2 * u * t2 * sau + t2 * t2 * 270; bong(g, 4, 3); tron(g, x, y, to, toa(g, x - 2, y - 3, 0, to + 3, [[0, '#fff'], [.6, '#f4ecd9'], [1, '#bfae88']])); tat(g); }
    } else {
      D.hy(g, 372, 420, 30);
    }
    // hoa cài
    g.save(); g.translate(dau ? 320 : 566, dau ? 690 : 400); const s = dau ? 1.15 : .5; g.scale(s, s);
    for (let i = 0; i < 14; i++) { const a = rnd(TAU); la(g, M, Math.cos(a) * 30, Math.sin(a) * 30, a, rnd(60, 110), .28); }
    hong(g, 0, 0, 54); su(g, 62, 20, 36, 1); su(g, -30, 58, 32, 3); nhai(g, 46, -44, 10, 24); if (dau) { hong(g, -62, -14, 36, ['#f7b9a2', '#ffe4d8', '#d98a70']); for (const q of [-1, 1]) net(g, [0, 40, q * 30, 110, q * 4, 170, q * 40, 250], '#f4ead0', 13); }
    g.restore();
    // chậu cau góc
    g.drawImage(D.cau(M), dau ? -60 : 690, 800, 270, 405);
    hat(g);
    return c;
  }

  window.anh = t => ANH[t]().toDataURL('image/jpeg', .84);
  window.dsAnh = Object.keys(ANH);
}

const GOC = fileURLToPath(new URL('..', import.meta.url));
const loc = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<body>');
await page.addScriptTag({ content: `(${VE})(); (${CUOI})();` });
for (const ten of (await page.evaluate(() => window.dsAnh)).filter(t => !loc.length || loc.includes(t))) {
  const buf = Buffer.from((await page.evaluate(t => window.anh(t), ten)).split(',')[1], 'base64');
  writeFileSync(`${GOC}/images/${ten}.jpg`, buf);
  console.log(ten, `${Math.round(buf.length / 1024)}KB`);
}
await browser.close();

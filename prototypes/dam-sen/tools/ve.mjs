// Vẽ toàn bộ art/*.webp: SVG trong hinh.mjs, đoá sen khối trong ../sen3d.js, rồi ghép thành cụm hoa.
// Chạy từ gốc dự án: node prototypes/dam-sen/tools/ve.mjs [tên ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as H from './hinh.mjs';

const GOC = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright');
mkdirSync(`${GOC}art`, { recursive: true });
const chi = process.argv.slice(2);
const can = t => !chi.length || chi.includes(t);

const trinhDuyet = await chromium.launch();
const trang = await trinhDuyet.newPage();
await trang.setContent('<body></body>');
await trang.addScriptTag({ path: `${GOC}sen3d.js` });

const luu = (ten, url) => { const dl = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`${GOC}art/${ten}.webp`, dl); console.log(ten, Math.round(dl.length / 1024), 'KB'); };

/* Đưa một SVG hoặc đoá sen vào kho ảnh của trang */
async function nap(ten, [w, h, ma]) {
  await trang.evaluate(async ({ ten, w, h, ma }) => {
    const u = URL.createObjectURL(new Blob([ma], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = u; await img.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(u);
    (window.KHO ||= {})[ten] = c;
  }, { ten, w, h, ma });
}
async function sen(ten, w, h, s) {
  await trang.evaluate(({ ten, w, h, s }) => {
    const c = document.createElement('canvas');
    const g = Sen3D.tao(c, { preserveDrawingBuffer: true });
    g.ve({ ...s, co: [w, h], dpr: 1.6 });
    const ra = document.createElement('canvas'); ra.width = w; ra.height = h;
    const x = ra.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
    g.gl.getExtension('WEBGL_lose_context')?.loseContext();
    (window.KHO ||= {})[ten] = ra;
  }, { ten, w, h, s });
}
const xuat = async (ten, q = .86) => luu(ten, await trang.evaluate(({ ten, q }) => KHO[ten].toDataURL('image/webp', q), { ten, q }));
/* ghép: [tên, x tâm, y tâm, rộng, góc, lật, độ tối] */
async function ghep(ten, w, h, ds) {
  await trang.evaluate(({ ten, w, h, ds }) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    for (const [t, cx, cy, rong, goc = 0, lat = 1, toi = 1, bong = 1] of ds) {
      const a = KHO[t], cao = rong * a.height / a.width;
      x.save(); x.translate(cx, cy); x.rotate(goc * Math.PI / 180); x.scale(lat, 1);
      x.filter = toi < 1 ? `brightness(${toi}) saturate(.9)` : 'none';
      if (bong) { x.shadowColor = 'rgba(6,3,26,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 12; }
      x.drawImage(a, -rong / 2, -cao / 2, rong, cao); x.restore();
    }
    (window.KHO ||= {})[ten] = c;
  }, { ten, w, h, ds });
}

const NEN = {
  troi: [H.troi(), .82], trang: [H.trang(), .86], bo: [H.bo(), .86], nuoc: [H.nuoc(), .8],
  'la-noi': [H.laNoi(101, .3, .42), .86], 'la-noi-2': [H.laNoi(211, 2.7, .36), .86],
  'la-dung': [H.laDung(77, -6), .86], 'la-dung-2': [H.laDung(133, 9), .86],
  lieu: [H.lieu(), .86], goc: [H.goc(), .9], canh: [H.canhRoi(), .9],
};
for (const [ten, [hinh, q]] of Object.entries(NEN)) { await nap(ten, hinh); if (can(ten)) await xuat(ten, q); }

/* Các đoá sen */
await sen('sen-no', 900, 640, { no: 1, nghieng: .74, xoay: .12, tam: [450, 400], don: 335, sang: .8 });
await sen('sen-nghieng', 900, 600, { no: .9, nghieng: .42, xoay: -.5, tam: [450, 420], don: 345, sang: .55 });
await sen('sen-ho', 640, 640, { no: .42, nghieng: .3, xoay: .4, tam: [320, 500], don: 365, sang: .5 });
await sen('sen-bup', 420, 900, { no: 0, nghieng: .06, xoay: .2, tam: [210, 465], don: 440, sang: 0, cuong: .9 });
await sen('sen-chum', 420, 900, { no: .17, nghieng: .14, xoay: 1.1, tam: [210, 430], don: 380, sang: .2, cuong: 1.1 });
for (const t of ['sen-no', 'sen-nghieng', 'sen-ho', 'sen-bup', 'sen-chum']) if (can(t)) await xuat(t, .9);

/* Cụm hoa ngang: chân thiệp, ngăn phần */
if (can('cum')) {
  await ghep('cum', 1400, 750, [
    ['la-dung', 250, 400, 400, -16, 1, .72], ['la-dung-2', 1160, 390, 420, 18, 1, .72],
    ['sen-bup', 150, 350, 190, -24], ['sen-chum', 1268, 330, 190, 25, -1], ['sen-bup', 470, 296, 150, -8, -1, .9], ['sen-chum', 950, 300, 160, 9, 1, .92],
    ['la-noi', 320, 560, 620, -4], ['la-noi-2', 1090, 564, 640, 5], ['la-dung', 520, 520, 270, 6, -1, .86], ['la-noi-2', 760, 622, 600, -1, 1, .9],
    ['sen-nghieng', 335, 468, 430, -9], ['sen-ho', 1050, 424, 350, 10], ['sen-no', 700, 450, 640],
    ['la-noi', 150, 648, 330, 6, -1], ['la-noi', 1270, 650, 320, -8],
  ]);
  await xuat('cum', .86);
}
/* Cụm góc: đặt ở hai góc dưới */
if (can('goc-sen')) {
  await ghep('goc-sen', 760, 900, [
    ['la-dung-2', 130, 430, 440, -20, 1, .66], ['sen-bup', 330, 330, 210, 14], ['la-dung', 120, 640, 400, 4, -1, .88],
    ['sen-chum', 80, 280, 180, -16], ['la-noi', 290, 790, 620, -6], ['sen-ho', 450, 640, 330, 14], ['sen-no', 210, 720, 500, -8],
    ['la-noi-2', 420, 850, 440, 8, -1],
  ]);
  await xuat('goc-sen', .86);
}
await trinhDuyet.close();

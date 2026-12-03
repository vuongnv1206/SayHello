// Vẽ toàn bộ tranh trong art/ bằng mã. Chạy từ gốc dự án: node prototypes/mam-qua/tools/ve-anh.mjs [tên ...]
//   than nap khan tua  : dựng 3D (trap.mjs)
//   trau-cau vong cum-trai cum-phai canh gam hy bong-* ... : tranh SVG chụp bằng Chromium (la-cau.mjs)
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { veTrap } from './trap.mjs';
import { veLaCau, TEN_LA } from './la-cau.mjs';

const ART = fileURLToPath(new URL('../art', import.meta.url));
mkdirSync(ART, { recursive: true });
const chi = process.argv.slice(2);
const baChieu = ['than', 'nap', 'khan', 'tua'];
if (!chi.length || chi.some(c => baChieu.includes(c))) await veTrap(ART, chi.length ? chi : null);
if (!chi.length || chi.some(c => TEN_LA.includes(c))) await veLaCau(ART, chi.length ? chi : null);

// Mặt nạ cho dải sáng lướt trên khăn và nắp: nhúng thẳng vào CSS vì mở bằng file:// không nạp được ảnh mặt nạ rời.
let css = '/* Tệp sinh bởi tools/ve-anh.mjs */\n:root {\n';
for (const ten of ['khan', 'nap']) {
  const b = await sharp(`${ART}/trap-${ten}.webp`).resize(325, 300).webp({ quality: 20, alphaQuality: 80 }).toBuffer();
  css += `  --mat-${ten}: url(data:image/webp;base64,${b.toString('base64')});\n`;
}
writeFileSync(`${ART}/mat-na.css`, css + '}\n');
console.log('art/mat-na.css', Math.round(css.length / 1024), 'KB');

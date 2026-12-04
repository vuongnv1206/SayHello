// Cắt toàn bộ hình giấy của Thiệp Nổi (art/*.webp) và ảnh minh hoạ mẫu (images/*.jpg) từ SVG.
// Chạy từ gốc dự án: node packages/themes-wip/thiep-noi/tools/ve-anh.mjs [tên ...]
// Ảnh xem trước images/xem-truoc.jpg chụp riêng bằng tools/chup-bia.mjs.
import { mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import * as K from './hinh.mjs';

const GOC = fileURLToPath(new URL('..', import.meta.url));
let len = GOC;
while (!existsSync(join(len, 'apps', 'web', 'package.json'))) len = resolve(len, '..');
const sharp = createRequire(join(len, 'apps', 'web', 'package.json'))('sharp');

const loc = process.argv.slice(2);
const viec = K.danhSach().filter(v => !loc.length || loc.some(l => v.ten.startsWith(l)));
mkdirSync(join(GOC, 'art'), { recursive: true });
mkdirSync(join(GOC, 'images'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const v of viec) {
  const { w, h, svg } = v.ve();
  const k = v.co || 1;
  await page.setViewportSize({ width: Math.round(w * k), height: Math.round(h * k) });
  await page.setContent(`<body style="margin:0">${svg.replace(/^<svg ([^>]*?)width="\d+" height="\d+"/, `<svg $1width="${Math.round(w * k)}" height="${Math.round(h * k)}"`)}</body>`);
  const png = await page.screenshot({ omitBackground: true });
  const anh = v.ten.startsWith('anh');
  const file = join(GOC, anh ? 'images' : 'art', `${v.ten}.${anh ? 'jpg' : 'webp'}`);
  const s = sharp(png);
  const info = await (anh ? s.flatten({ background: '#fbf5e8' }).jpeg({ quality: 82, mozjpeg: true }) : s.webp({ quality: v.q || 84, alphaQuality: 88, effort: 6 })).toFile(file);
  console.log(v.ten, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
}
await browser.close();

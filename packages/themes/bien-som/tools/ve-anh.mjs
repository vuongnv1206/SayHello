// Vẽ hình của mẫu Biển Sớm (art/*.webp) bằng canvas trong trình duyệt: trời, biển, cát, cổng hoa sứ, voan, vỏ sò, lá dừa.
// Chạy từ gốc dự án: node packages/themes/bien-som/tools/ve-anh.mjs [tên ...]
// Ảnh xem trước images/xem-truoc.jpg chụp riêng bằng tools/chup-bia.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { VE } from './hinh.mjs';

const GOC = fileURLToPath(new URL('..', import.meta.url));
const loc = process.argv.slice(2);
mkdirSync(join(GOC, 'art'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<body>');
await page.addScriptTag({ content: `(${VE})()` });
const ds = await page.evaluate(() => window.danhSach);
for (const ten of ds.filter(t => !loc.length || loc.some(l => t.startsWith(l)))) {
  const url = await page.evaluate(t => window.ve(t), ten);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(GOC, 'art', `${ten}.webp`), buf);
  console.log(ten, `${Math.round(buf.length / 1024)}KB`);
}
await browser.close();

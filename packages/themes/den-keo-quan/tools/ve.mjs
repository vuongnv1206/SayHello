// Vẽ tranh cho mẫu Đèn Kéo Quân bằng canvas trong Chromium, xuất WebP vào art/.
//   node packages/themes-wip/den-keo-quan/tools/ve.mjs [thư mục xem thử]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { veTrongTrang } from './net.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ART = join(dirname(fileURLToPath(import.meta.url)), '..', 'art');
const xem = process.argv[2] ? resolve(process.argv[2]) : '';
mkdirSync(ART, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<body></body>');
const files = await page.evaluate(veTrongTrang);
let tong = 0;
for (const [ten, url] of Object.entries(files)) {
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(ART, `${ten}.webp`), buf);
  tong += buf.length;
  console.log(ten, Math.round(buf.length / 1024) + 'KB');
}
console.log('tổng', Math.round(tong / 1024) + 'KB');
if (xem) {
  mkdirSync(xem, { recursive: true });
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.setContent(`<body style="margin:0;padding:8px;background:#6b7fa8;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;font:13px sans-serif">${Object.entries(files)
    .map(([t, u]) => `<figure style="margin:0;background:${/trang|vet|giay|may|troi/.test(t) ? '#16214a' : '#e9d3a4'}"><img src="${u}" style="display:block;max-width:${/^quan|vet|chan|troi|may/.test(t) ? 1480 : 230}px;max-height:340px"><figcaption>${t}</figcaption></figure>`).join('')}</body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(xem, 'tranh.png'), fullPage: true });
}
await browser.close();

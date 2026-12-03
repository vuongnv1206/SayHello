// Vẽ toàn bộ art/*.webp bằng canvas (tools/but.js). Chạy từ gốc dự án: node prototypes/phong-thu/tools/ve.mjs [tên ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ART = fileURLToPath(new URL('../art/', import.meta.url));
const BUT = fileURLToPath(new URL('./but.js', import.meta.url));
mkdirSync(ART, { recursive: true });
const trinhDuyet = await chromium.launch();
const trang = await trinhDuyet.newPage();
trang.on('pageerror', e => console.error(e.message));
await trang.addScriptTag({ path: BUT });
const chi = process.argv.slice(2);
for (const ten of await trang.evaluate(() => Object.keys(window.VE))) {
  if (chi.length && !chi.includes(ten)) continue;
  const url = await trang.evaluate(t => { const [c, loai, q] = window.VE[t](); return c.toDataURL(loai, q); }, ten);
  const dl = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`${ART}${ten}.webp`, dl);
  console.log(ten, Math.round(dl.length / 1024), 'KB');
}
await trinhDuyet.close();

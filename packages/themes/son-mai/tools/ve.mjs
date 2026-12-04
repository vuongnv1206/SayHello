// Vẽ toàn bộ tranh trong art/ bằng mã (canvas trong Chromium). Chạy từ gốc dự án:
//   node packages/themes-wip/son-mai/tools/ve.mjs [tên ...]
// Sau khi mẫu chuyển sang packages/themes/ thì đổi đường dẫn tương ứng. Hình dựng trong ve-trong.js.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ART = fileURLToPath(new URL('../art', import.meta.url));
const TEN = ['nen', 'vang', 'trung', 'son', 'tranh', 'sen', 'truc', 'hac', 'hy', 'vien', 'goc', 'hop', 'vay', 'vet'];
const chon = process.argv.slice(2);
mkdirSync(ART, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', e => { console.error(e); process.exitCode = 1; });
await page.setContent('<!doctype html><title>ve</title>');
await page.addScriptTag({ path: fileURLToPath(new URL('./ve-trong.js', import.meta.url)) });
for (const ten of chon.length ? chon : TEN) {
  const t0 = Date.now();
  const ra = await page.evaluate(t => window.ve(t), ten);
  for (const [file, url] of Object.entries(ra)) {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(`${ART}/${file}.webp`, buf);
    console.log(`${file}.webp ${(buf.length / 1024).toFixed(0)}KB ${Date.now() - t0}ms`);
  }
}
await browser.close();

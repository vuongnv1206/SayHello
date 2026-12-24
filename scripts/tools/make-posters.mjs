// Chụp ảnh bìa của từng mẫu cho các khung điện thoại ở trang chủ.
//   node tests/make-posters.mjs [gốc=http://localhost:3000] [mã mẫu ...]
// Cần server đang chạy bản mới nhất. Chạy lại khi bìa của một mẫu thay đổi.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { ROOT, discoverThemes } from '../../tests/e2e/lib/registries.mjs';

const [base = 'http://localhost:3000', ...only] = process.argv.slice(2);
const out = join(ROOT, 'apps', 'web', 'public', 'posters');
mkdirSync(out, { recursive: true });

const themes = (await discoverThemes()).filter(t => !only.length || only.includes(t.id));
const browser = await chromium.launch();
for (const { id } of themes) {
  const page = await browser.newPage({ viewport: { width: 400, height: 822 }, deviceScaleFactor: 1.5 });
  await page.goto(`${base.replace(/\/$/, '')}/demo/${id}/?k=${encodeURIComponent('Khách mời')}`, { waitUntil: 'load', timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: join(out, `${id}.jpg`), type: 'jpeg', quality: 78 });
  await page.close();
  console.log(`✓ ${id}`);
}
await browser.close();

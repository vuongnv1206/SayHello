// Vẽ tranh art/*.webp cho bản phác tĩnh prototypes/hop-nhan/ và chụp ảnh 390x844 + 1573x835.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { VE } from './hinh.mjs';

const GOC = fileURLToPath(new URL('.', import.meta.url));
const SHOTS = 'C:/Users/admin/.gemini/antigravity-cli/scratch/teamwork_tmp/2e24275d-48f3-48b3-afcc-58abc01017e8/shots-hop-nhan-proto';
mkdirSync(join(GOC, 'art'), { recursive: true });
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setContent('<body>');
await page.addScriptTag({ content: `(${VE})()` });
const ds = await page.evaluate(() => window.danhSach);
for (const ten of ds) {
  const url = await page.evaluate(t => window.ve(t), ten);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(GOC, 'art', `${ten}.webp`), buf);
  console.log('art', ten, `${Math.round(buf.length / 1024)}KB`);
}
await page.close();

const fileUrl = pathToFileURL(join(GOC, 'index.html')).href;
for (const topic of ['luc-bao', 'lam-dem', 'nau-tram']) {
  for (const [tag, vp] of [['m390', { width: 390, height: 844 }], ['d1573', { width: 1573, height: 835 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(`${fileUrl}?topic=${topic}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(450);
    await p.screenshot({ path: join(SHOTS, `${topic}-${tag}-bia.png`) });

    if (topic === 'luc-bao') {
      // Chụp trạng thái bật nắp hộp nhẫn
      await p.click('#san-hop');
      await p.waitForTimeout(1200);
      await p.screenshot({ path: join(SHOTS, `${topic}-${tag}-mo-nap.png`) });

      // Chụp toàn bộ các phần thân thiệp
      await p.screenshot({ path: join(SHOTS, `${topic}-${tag}-full.png`), fullPage: true });
    }
    await ctx.close();
  }
}
await browser.close();
console.log('Saved all Stage A screenshots to:', SHOTS);

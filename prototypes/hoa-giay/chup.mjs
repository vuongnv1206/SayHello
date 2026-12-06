// Vẽ tranh art/*.webp cho bản phác tĩnh prototypes/hoa-giay/ và chụp ảnh 390x844 + 1573x835.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { VE } from './hinh.mjs';

const GOC = fileURLToPath(new URL('.', import.meta.url));
mkdirSync(join(GOC, 'art'), { recursive: true });
mkdirSync(join(GOC, 'anh'), { recursive: true });

const browser = await chromium.launch();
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

const fileUrl = pathToFileURL(join(GOC, 'index.html')).href;
for (const topic of ['nang-hoi-an', 'xom-hoa-cam', 'hien-hoa-trang']) {
  for (const [tag, vp] of [['m390', { width: 390, height: 844 }], ['d1573', { width: 1573, height: 835 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(`${fileUrl}?topic=${topic}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const out = join(GOC, 'anh', `${topic}-${tag}.png`);
    await p.screenshot({ path: out });
    console.log('shot', out);
    await ctx.close();
  }
}
await browser.close();

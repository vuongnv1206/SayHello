// Chụp bìa cổng hoa làm ảnh xem trước (images/xem-truoc.jpg). Chạy sau khi đổi bìa:
//   node packages/themes/bien-som/tools/chup-bia.mjs
import http from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = fileURLToPath(new URL('..', import.meta.url));
const root = resolve(dir, '../../..');
const { chromium } = createRequire(join(root, 'package.json'))('playwright');
const { renderDocument } = await import(pathToFileURL(join(root, 'packages/engine/src/index.js')).href);
const theme = (await import(pathToFileURL(join(dir, 'theme.js')).href)).default;
const demo = JSON.parse(readFileSync(join(dir, 'demo.json'), 'utf8'));
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const GOC = [['/_e/engine/', join(root, 'packages/engine/src')], ['/_t/', dir], ['/assets/', join(root, 'apps/web/public/assets')]];
const srv = http.createServer((q, r) => {
  const p = new URL(q.url, 'http://x').pathname;
  if (p === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(renderDocument(theme, demo, { assetBase: '/_t/', themeUrl: '/_t/', engineUrl: '/_e/engine/' })); }
  for (const [pre, base] of GOC) {
    const f = p.startsWith(pre) && resolve(base, p.slice(pre.length));
    if (f && existsSync(f) && statSync(f).isFile()) { r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); return r.end(readFileSync(f)); }
  }
  r.writeHead(404); r.end();
});
await new Promise(ok => srv.listen(0, ok));
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 450, height: 600 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto(`http://127.0.0.1:${srv.address().port}/?tier=lite`, { waitUntil: 'load' });
await page.addStyleTag({ content: '.theme-bien-som .bs-chan, .theme-bien-som .bs-keo, .sh-music, .sh-fx-btn, .sh-quick-btn { display: none !important } .theme-bien-som .bs-bia { justify-content: center !important; gap: 26px } .theme-bien-som .bs-bia-khung { width: 360px !important; margin: -20px 0 -10px !important } .theme-bien-som .bs-bia .bs-goc { width: 120px } .theme-bien-som .bs-bia .bs-voan { clip-path: polygon(0 0, 54% 0, 24% 24%, 9% 53%, 10% 59%, 28% 100%, 0 100%) !important } .theme-bien-som .bs-bia .bs-voan::after { opacity: 1 !important } .theme-bien-som .bs-bia-ten .bs-doi { font-size: 42px !important }' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.screenshot({ path: join(dir, 'images/xem-truoc.jpg'), type: 'jpeg', quality: 86 });
await br.close();
srv.close();

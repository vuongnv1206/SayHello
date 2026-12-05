// Chụp ô cửa đã mở làm ảnh xem trước (images/xem-truoc.jpg). Chạy sau khi đổi bìa:
//   node packages/themes/cua-dong-duong/tools/chup-bia.mjs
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
const page = await br.newPage({ viewport: { width: 450, height: 600 }, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${srv.address().port}/?tier=standard`, { waitUntil: 'load' });
await page.waitForTimeout(1200);
await page.click('.sh-gate [data-skip]');
await page.waitForTimeout(3200);
await page.addStyleTag({ content: '.sh-music, .sh-fx-btn, .sh-quick-btn, .sh-lop-hat, .sh-roi, .cdd-ngay-dau { display: none !important }' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(dir, 'images/xem-truoc.jpg'), type: 'jpeg', quality: 86 });
await br.close();
srv.close();

// Dựng ảnh minh hoạ chú rể (images/anh4.jpg) và vòng hoa trang-tri/hoa-ngang-trai.webp. Cần cài three@0.170 vào thư mục này trước khi chạy.
// node render.mjs [số mẫu] [tệp ra]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire('D:/MyCode/SayHello/package.json');
const { chromium } = req('playwright');
const sharp = req('sharp');
const VONG = out => out.endsWith('.webp');
const N = Number(process.argv[2] || 12), out = process.argv[3] || path.join(here, 'anh4.jpg');
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 900, height: out.endsWith('.webp') ? 315 : 1200 } });
page.on('console', m => console.log('[page]', m.text()));
page.on('pageerror', e => console.log('[err]', e.message));
await page.route('http://kv.local/**', r => {
  const p = new URL(r.request().url()).pathname;
  if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/scene.js"></script>' });
  r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(here, p)) });
});
await page.goto('http://kv.local/' + (VONG(out) ? '?vong' : ''));
await page.waitForFunction(() => window.sanSang, null, { timeout: 60000 });
const url = await page.evaluate(n => window.veAnh(n), N);
await browser.close();
if (VONG(out)) { const w = await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 84, alphaQuality: 90 }).toBuffer(); fs.writeFileSync(out, w); console.log(out, w.length); process.exit(0); }
const png = Buffer.from(url.split(',')[1], 'base64');
let q = 90, jpg;
do { jpg = await sharp(png).jpeg({ quality: q, mozjpeg: true }).toBuffer(); q -= 2; } while (jpg.length > 98000 && q > 60);
fs.writeFileSync(out, jpg);
console.log(out, jpg.length, 'q', q + 2);

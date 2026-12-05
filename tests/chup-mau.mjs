// Chụp trọn một mẫu để tự soi: bìa, các khung trong lúc mở, từng phần; điện thoại và máy tính.
// Cần server đang chạy (npm run dev). Dùng: node tests/chup-mau.mjs <id> [thư mục ảnh] [địa chỉ server]
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const [id, ra = join(tmpdir(), 'sayhello-chup'), goc = 'http://localhost:3000'] = process.argv.slice(2);
if (!id) { console.error('Dùng: node tests/chup-mau.mjs <id> [thư mục ảnh] [server]'); process.exit(1); }
const dich = resolve(ra);
mkdirSync(dich, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function ghep(ten, ds, cot, rong) {
  const p = await browser.newPage({ viewport: { width: cot * (rong + 8), height: 600 } });
  await p.setContent(`<body style="margin:0;background:#222;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(${cot},${rong}px);gap:8px;align-items:start">${ds.map(([n, d]) => `<div>${n}<img style="width:100%;display:block" src="data:image/png;base64,${d}"></div>`).join('')}</body>`);
  const f = join(dich, `${id}-${ten}.png`);
  await p.screenshot({ path: f, fullPage: true });
  await p.close();
  console.log('  ảnh:', f);
}

for (const [may, W, H] of [['dien-thoai', 390, 844], ['may-tinh', 1573, 835]]) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  const loi = [];
  p.on('pageerror', e => loi.push(e.message));
  const chup = async ten => [ten, (await p.screenshot()).toString('base64')];
  const vao = async () => {
    await p.goto(`${goc}/demo/${id}/?tier=standard&k=Ch%E1%BB%8B%20Lan`, { timeout: 90000 });
    await p.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(2400);
  };
  const [cot, rong] = W > H ? [3, 520] : [6, 262];

  await vao();
  const mo = [await chup('bìa')];
  const t0 = Date.now();
  await p.evaluate(() => (document.querySelector('.sh-gate [data-open]') || document.querySelector('.sh-gate [data-skip]')).click());
  for (const moc of [350, 800, 1300, 2000, 5000]) {
    await p.waitForTimeout(Math.max(0, moc - (Date.now() - t0)));
    mo.push(await chup(`${moc}ms`));
  }

  await vao();
  const phan = [await chup('bìa')];
  await p.click('.sh-gate [data-skip]');
  await p.waitForTimeout(1500);
  const so = { hatRoi: 0, khoiCho: 0 };
  for (const s of await p.evaluate(() => [...document.querySelectorAll('.sh-scene:not(.sh-gate)')].map(x => x.id))) {
    await p.evaluate(i => document.getElementById(i)?.scrollIntoView({ behavior: 'instant' }), s);
    await p.waitForTimeout(250);
    so.khoiCho = Math.max(so.khoiCho, await p.evaluate(() => document.querySelectorAll('.sh-cho').length));
    await p.waitForTimeout(1900);
    so.hatRoi = Math.max(so.hatRoi, await p.evaluate(() => document.querySelectorAll('.sh-roi i, canvas').length));
    phan.push(await chup(s));
  }
  const khac = await p.evaluate(() => ({
    tranNgang: document.documentElement.scrollWidth - innerWidth,
    anhRongNhat: [...document.querySelectorAll('.sh-scene:not(.sh-gate) img[alt]')].map(i => `${i.closest('.sh-scene')?.id}:${Math.round(i.getBoundingClientRect().width)}px`),
  }));
  console.log(`\n== ${may} ${W}×${H}`);
  console.log(`  hạt rơi: ${so.hatRoi}${so.hatRoi ? '' : '  <-- KHÔNG CÓ hoa rơi'}`);
  console.log(`  khối chờ hiện khi lướt: ${so.khoiCho}${so.khoiCho ? '' : '  <-- reveal() KHÔNG CHẠY'}`);
  console.log(`  tràn ngang: ${khac.tranNgang}px`);
  console.log('  bề rộng ảnh:', khac.anhRongNhat.join(', '));
  console.log('  lỗi trang:', loi.length ? loi.join(' | ') : 'không');
  await p.close();
  await ghep(`${may}-mo`, mo, W > H ? 3 : 6, rong);
  await ghep(`${may}-phan`, phan, cot, rong);
}
await browser.close();

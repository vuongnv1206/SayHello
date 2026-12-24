// SoÃ¡t má»™t máº«u Ä‘ang viáº¿t mÃ  khÃ´ng cáº§n build á»©ng dá»¥ng: tá»± má»Ÿ mÃ¡y chá»§ tÄ©nh, cháº¡y cÃ¡c kiá»ƒm tra cá»§a E2E
// trÃªn má»i chá»§ Ä‘á», vÃ  chá»¥p áº£nh Ä‘á»ƒ xem báº±ng máº¯t.
//   node tests/preview-theme.mjs packages/themes-wip/<id> [--shots <thÆ° má»¥c>]
import http from 'node:http';
import { sharedPhotos } from '../../packages/shared-photos.mjs';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './e2e/lib/registries.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../../packages/standard-kit/src/index.js';
import { createSafeContext, ensureQuickOpenVisible, launchBrowser, openGate, runGateRitual } from './e2e/lib/browser.mjs';
import {
  assertCoverGateTiming, assertFiveSecondDiscoverability, assertNoHorizontalOverflow, assertReadableVietnameseText,
  assertReducedMotion, assertVisibleImagesLoaded, assertWcagContrast, scrollFullPage,
} from './e2e/lib/assertions.mjs';

const [dirArg, ...rest] = process.argv.slice(2);
if (!dirArg) {
  console.log('DÃ¹ng: node tests/preview-theme.mjs <thÆ° má»¥c máº«u> [--shots <thÆ° má»¥c>]');
  process.exit(1);
}
const kitId = dirArg === '--theme' ? rest.shift() : '';
const kitEntry = kitId ? STANDARD_CATALOG.find(entry => entry.id === kitId) : null;
if (kitId && !kitEntry) throw new Error(`KhÃ´ng cÃ³ máº«u standard-kit: ${kitId}`);
const dir = resolve(kitEntry ? join(ROOT, 'packages/standard-kit') : dirArg);
const shotsDir = rest[0] === '--shots' ? resolve(rest[1]) : '';
const { renderDocument } = await import(pathToFileURL(join(ROOT, 'packages', 'engine', 'src', 'index.js')).href);
const theme = kitEntry ? STANDARD_THEMES[kitId] : (await import(pathToFileURL(join(dir, 'theme.js')).href)).default;
const demo = kitEntry ? STANDARD_DEMOS[kitId] : JSON.parse(readFileSync(join(dir, 'demo.json'), 'utf8'));
const themeSource = kitEntry ? '' : readFileSync(join(dir, 'theme.js'), 'utf8');
const id = theme.id;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const MOUNTS = [
  ['/_e/themes/phong-thu/images/postcards/', join(ROOT, 'packages/themes/phong-thu/images/postcards')],
  ['/_e/engine/', join(ROOT, 'packages', 'engine', 'src')],
  [`/_e/themes/${id}/`, dir],
  ['/assets/', join(ROOT, 'apps', 'web', 'public', 'assets')],
  ['/_e/standard-kit/assets/', join(ROOT, 'packages/standard-kit/assets')],
  ['/_e/standard-kit/', join(ROOT, 'packages/standard-kit/src')],
];
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (code, type, body) => { res.writeHead(code, { 'Content-Type': type }); res.end(body); };
  if (url.pathname === '/') {
    const topic = url.searchParams.get('topic') || undefined;
    return send(200, TYPES['.html'], renderDocument(theme, demo, { assetBase: `/_e/themes/${id}/`, themeUrl: `/_e/themes/${id}/`, topic }));
  }
  if (url.pathname === '/favicon.ico') return send(204, 'image/x-icon', '');
  if (kitEntry && url.pathname === `/_e/themes/${id}/theme.js`) return send(200, TYPES['.js'], `import {getStandardTheme} from '@sayhello/standard-kit';export default getStandardTheme(${JSON.stringify(id)});`);
  if (kitEntry && url.pathname === `/_e/themes/${id}/theme.css`) return send(200, TYPES['.css'], `@import "/_e/standard-kit/layouts/${kitEntry.layoutId}.css";`);
  const photo = sharedPhotos.get(url.pathname);
  if (photo) return send(200, TYPES[extname(url.pathname)], readFileSync(photo));
  for (const [prefix, base] of MOUNTS) {
    if (!url.pathname.startsWith(prefix)) continue;
    const file = resolve(base, decodeURIComponent(url.pathname.slice(prefix.length)));
    if (file.startsWith(base + sep) && existsSync(file) && statSync(file).isFile()) {
      return send(200, TYPES[extname(file).toLowerCase()] || 'application/octet-stream', readFileSync(file));
    }
  }
  send(404, 'text/plain; charset=utf-8', 'KhÃ´ng tÃ¬m tháº¥y');
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const webUrl = `http://127.0.0.1:${server.address().port}`;

const VIEWPORTS = [
  { name: '320', viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
  { name: '390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: '1440', viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
];
const topics = (theme.topics?.length ? theme.topics : theme.palettes || [{ id: '' }]).map(t => t.id);
const browser = await launchBrowser();
let failed = 0;
let passed = 0;

async function check(name, opts, fn) {
  const session = await createSafeContext(browser, { webUrl, ...opts });
  try {
    const { page, tracker } = await session.newTrackedPage();
    await fn(page, session);
    tracker.assertClean(name);
    passed++;
    console.log(`  Äáº T   ${name}`);
  } catch (err) {
    failed++;
    console.log(`  Lá»–I   ${name}\n        ${String(err.message || err).slice(0, 900)}`);
  } finally {
    await session.ctx.close();
  }
}
const go = async (page, query) => {
  await page.goto(`${webUrl}/?${query}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, { timeout: 20000 });
};

for (const topic of topics) {
  for (const vp of VIEWPORTS) {
    const label = `${topic || id} ${vp.name}px`;
    await check(label, vp, async (page, session) => {
      await go(page, `topic=${topic}&tier=standard&k=${encodeURIComponent('KhÃ¡ch Thá»­')}`);
      await assertWcagContrast(page, { label: `${label} (bÃ¬a)` });
      await assertNoHorizontalOverflow(page, `${label} (bÃ¬a)`);
      await assertReducedMotion(page, { label: `${label} (bÃ¬a)` });
      const timing = await openGate(page);
      assertCoverGateTiming({ unlockMs: timing.unlockMs, maxMs: 900, label });
      await assertFiveSecondDiscoverability(page, {
        groomShort: demo.groom?.short, brideShort: demo.bride?.short, date: demo.date, city: demo.city,
        venue: demo.events?.[0]?.venue, label,
      });
      await scrollFullPage(page);
      await assertVisibleImagesLoaded(page, label);
      await assertNoHorizontalOverflow(page, label);
      await assertReadableVietnameseText(page, { minPx: 13, label });
      await assertWcagContrast(page, { label: `${label} (má»Ÿ)` });
      await assertReducedMotion(page, { label });

      const quick = await ensureQuickOpenVisible(page);
      await quick.click({ timeout: 5000 });
      await page.locator('#sh-quick').waitFor({ state: 'visible', timeout: 3000 });
      await page.waitForTimeout(150);
      await assertWcagContrast(page, { label: `${label} (thÃ´ng tin nhanh)` });
      await page.locator('#sh-quick [data-sh="quick-close"]').first().click();

      for (const [kind, field] of [['rsvp', null], ['wish', 'message']]) {
        const form = page.locator(`.sh-scene form[data-sh="${kind}"]`).first();
        if (!(await form.count())) {
          if (kind === 'rsvp') throw new Error('thiáº¿u form há»“i Ã¢m trong cáº£nh');
          continue;
        }
        await form.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        const name = form.locator('input[name="name"]');
        if (!(await name.inputValue())) await name.fill('KhÃ¡ch Thá»­');
        if (field) await form.locator(`textarea[name="${field}"]`).fill('ChÃºc hai báº¡n trÄƒm nÄƒm háº¡nh phÃºc!');
        await form.locator('[type="submit"]').click({ timeout: 5000 });
        await page.waitForFunction(k => /Cáº£m Æ¡n/.test(document.querySelector(`.sh-scene form[data-sh="${k}"] .sh-msg`)?.textContent || ''), kind, { timeout: 6000 });
      }
      await page.waitForTimeout(500);
      await assertNoHorizontalOverflow(page, `${label} (sau há»“i Ã¢m)`);
      await assertWcagContrast(page, { label: `${label} (sau há»“i Ã¢m)` });
    });
  }
  await check(`${topic || id} báº£n nháº¹`, { ...VIEWPORTS[1], reducedMotion: 'reduce' }, async page => {
    await go(page, `topic=${topic}&tier=lite`);
    await openGate(page);
    await scrollFullPage(page);
    await assertReducedMotion(page, { label: 'báº£n nháº¹', motionTier: 'lite', reducedMotion: true });
    await assertNoHorizontalOverflow(page, 'báº£n nháº¹');
  });
}
const sampleGroup = (demo.guestGroups || []).find(group => group.id && (group.greeting || group.note));
if (sampleGroup) await check(`nhÃ³m khÃ¡ch ?n=${sampleGroup.id}`, VIEWPORTS[1], async page => {
  await go(page, `n=${encodeURIComponent(sampleGroup.id)}&open=1`);
  if (await page.$eval('[data-sh="group-note"]', el => el.hidden).catch(() => true)) throw new Error('khÃ´ng hiá»‡n lá»i nháº¯n nhÃ³m khÃ¡ch');
  const note = await page.locator('[data-sh="group-note"] p').textContent();
  if (note !== [sampleGroup.greeting,sampleGroup.note].filter(Boolean).join(' Â· ')) throw new Error('lá»i nháº¯n nhÃ³m khÃ´ng Ä‘Ãºng dá»¯ liá»‡u');
});
if (id === 'cuon-phim') await check('trÃ¬nh xem áº£nh cÆ°á»›i cá»§a engine', VIEWPORTS[1], async page => {
  await go(page, 'tier=standard');
  await openGate(page);
  const photoOrder = [...new Set([demo.images.hero, demo.images.groom, demo.images.bride, ...(demo.images.album || []), demo.images.thanks].filter(Boolean))];
  const total = photoOrder.length;
  const firstAlbumPhoto = photoOrder.indexOf(demo.images.album[2]) + 1;
  const mainPhoto = page.locator('.sh-scene[data-album] .sh-album-lon');
  await mainPhoto.scrollIntoViewIfNeeded();
  await mainPhoto.click();
  const viewer = page.locator('dialog.sh-xem[open]');
  await viewer.waitFor({ state: 'visible' });
  const actual = await viewer.locator('.sh-xem-dem').textContent();
  if (actual !== `${firstAlbumPhoto} / ${total}`) throw new Error(`trÃ¬nh xem bÃ¡o "${actual}"; áº£nh album Ä‘áº§u pháº£i lÃ  ${firstAlbumPhoto}/${total}`);
  await viewer.locator('.sh-xem-toi').click();
  if (await viewer.locator('.sh-xem-dem').textContent() !== `${firstAlbumPhoto + 1} / ${total}`) throw new Error('nÃºt xem áº£nh tiáº¿p theo khÃ´ng hoáº¡t Ä‘á»™ng');
  await page.keyboard.press('Escape');
  await viewer.waitFor({ state: 'hidden' });
});
if (themeSource.includes('data-ritual')) {
  await check('Ä‘i háº¿t nghi thá»©c má»Ÿ', VIEWPORTS[1], async page => { await go(page, 'tier=standard'); await runGateRitual(page); });
}

if (shotsDir) {
  mkdirSync(shotsDir, { recursive: true });
  const shoot = async (opts, query, { open = true, full = true } = {}) => {
    const page = await browser.newPage({ ...opts, reducedMotion: 'reduce' });
    await page.goto(`${webUrl}/?${query}${open ? '&open=1&tier=lite' : ''}&k=${encodeURIComponent('Chá»‹ Lan')}`, { waitUntil: 'load' });
    await page.waitForTimeout(700);
    if (full) {
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
    }
    const buf = await page.screenshot({ fullPage: full });
    await page.close();
    return `data:image/png;base64,${buf.toString('base64')}`;
  };
  const sheet = async (file, items, imgWidth, height) => {
    const page = await browser.newPage({ viewport: { width: Math.min(items.length, 4) * (imgWidth + 10), height: height || 100 } });
    await page.setContent(`<body style="margin:0;background:#777;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start">${items
      .map(i => `<figure style="margin:0;width:${imgWidth}px"><figcaption style="background:#000;color:#fff;font:15px sans-serif;padding:3px">${i.label}</figcaption><img src="${i.src}" style="width:${imgWidth}px;display:block"></figure>`)
      .join('')}</body>`);
    await page.screenshot({ path: join(shotsDir, file), fullPage: !height });
    await page.close();
  };
  const covers = [];
  for (const topic of topics) covers.push({ label: `bÃ¬a ${topic}`, src: await shoot({ viewport: { width: 360, height: 640 } }, `topic=${topic}`, { open: false, full: false }) });
  await sheet('bia.png', covers, 360);
  const bodies = [];
  for (const topic of topics) bodies.push({ label: topic, src: await shoot({ viewport: { width: 360, height: 800 } }, `topic=${topic}`) });
  await sheet('than-dien-thoai.png', bodies, 360, 2800);
  const wide = [];
  for (const topic of topics) wide.push({ label: `${topic} 1440`, src: await shoot({ viewport: { width: 1440, height: 900 } }, `topic=${topic}`, { full: false }) });
  await sheet('may-tinh.png', wide, 700);
  console.log(`áº¢nh: ${shotsDir}`);
}

await browser.close();
server.close();
console.log(`\n${id}: Ä‘áº¡t ${passed}, lá»—i ${failed}`);
process.exit(failed ? 1 : 0);

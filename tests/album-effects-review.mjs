import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launchBrowser } from './e2e/lib/browser.mjs';

const activeIds = JSON.parse(readFileSync('apps/web/src/lib/themes.ts', 'utf8').match(/const activeThemeIds = (\[[^\n]+?\])/)[1]);
const ids = process.argv.length > 3 ? process.argv.slice(3) : activeIds;
const browser = await launchBrowser();
const base = process.argv[2] ?? 'http://localhost:46039';
let failures = 0;
async function review(id) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin===new URL(base).origin ? route.continue() : route.abort();
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(base + '/demo/' + id + '/?fixture=common&open=1');
    await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready') && document.querySelector('[data-sh=fx]'), null, {timeout:5000});
    const fx = page.locator('[data-sh="fx"]');
    const album = page.locator(':not([data-photo-strip]):has(> [data-clone="1"])').first();
    let mode = 'editorial-viewer';
    if (await album.count()) {
      await album.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForTimeout(250);
      const offset = () => album.evaluate(el => el.scrollLeft);
      const before = await offset();
      await page.waitForTimeout(450);
      assert.notEqual(await offset(), before, 'album chưa tự trôi');
      await fx.evaluate(el => el.click());
      const stopped = await offset();
      await page.waitForTimeout(450);
      assert.equal(await offset(), stopped, 'album vẫn tự trôi khi tắt');
      await album.evaluate(el => { el.scrollLeft += 35; });
      const manual = await offset();
      assert.notEqual(manual, stopped, 'album không cuộn được khi tắt');
      await page.waitForTimeout(300);
      assert.equal(await offset(), manual, 'album tự trôi sau thao tác tay');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
      assert.equal(await fx.getAttribute('aria-pressed'), 'false', 'mất lựa chọn sau tải lại');
      await album.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForTimeout(250);
      const persisted = await offset();
      await page.waitForTimeout(450);
      assert.equal(await offset(), persisted, 'album tự trôi sau tải lại');
      await fx.evaluate(el => el.click());
      await page.waitForTimeout(450);
      await album.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
      for(let attempt=0;attempt<10 && await offset()===persisted;attempt++) await page.waitForTimeout(200);
      assert.notEqual(await offset(),persisted,'không tự trôi sau khi bật lại');
      mode = 'loop';
    } else {
      await fx.evaluate(el => el.click());
      assert.equal(await fx.getAttribute('aria-pressed'), 'false');
      await fx.evaluate(el => el.click());
      assert.equal(await fx.getAttribute('aria-pressed'), 'true');
    }
    const image=page.locator('.sh-scene[data-album] img.sh-anh-xem:visible, .sh-album-slide.is-active img').first();
    if (await image.count()) {
      await image.evaluate(img=>img.click());
    } else {
      await page.locator('.sh-scene img.sh-anh-xem:visible').first().evaluate(img=>img.click(),null,{timeout:2500});
    }
    const dialog=page.locator('dialog.sh-xem[open]');
    await dialog.waitFor({timeout:2500});
    const thumbs=dialog.locator('.sh-album-dai button:not([data-clone])');
    const count=await thumbs.count();
    assert.ok(count>1,'thiếu ảnh trong trình xem');
    await thumbs.last().evaluate(b=>b.click());
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(()=>document.querySelector('.sh-xem-dem')?.textContent.startsWith('1 /'),null,{timeout:1800});
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(n=>document.querySelector('.sh-xem-dem')?.textContent===n+' / '+n,count,{timeout:1800});
    await page.mouse.move(280,360);
    await page.mouse.down();
    await page.mouse.move(120,360,{steps:5});
    assert.ok(await dialog.locator(':scope > img').first().evaluate(img=>img.style.transform.includes('-160px')), 'ảnh không theo tay');
    await page.mouse.up();
    await page.waitForFunction(()=>document.querySelector('.sh-xem-dem')?.textContent.startsWith('1 /'),null,{timeout:1800});
    await page.keyboard.press('Escape');
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang ở ' + width);
    }
    assert.deepEqual(errors, []);
    console.log(id, 'PASS', mode);
  } catch (error) {
    failures++;
    console.error(id,await page.evaluate(()=>[document.documentElement.dataset.motion,document.documentElement.dataset.fx,
      [...document.querySelectorAll(':not([data-photo-strip]):has(> [data-clone="1"])')].map(el=>[el.className,el.scrollLeft,el.scrollWidth,el.getBoundingClientRect().top]) ]));
    console.error(id, 'FAIL', error.message);
  } finally {
    await page.close();
  }
}
try {
  for (const id of ids) await review(id);
} finally {
  await browser.close();
}
process.exitCode = failures ? 1 : 0;

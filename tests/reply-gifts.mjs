import { launchBrowser } from './e2e/lib/browser.mjs';
import assert from 'node:assert/strict';
// Run against node tests/theme-review.mjs --serve (local demo only).
import sharp from 'sharp';
const b = await launchBrowser(), url = process.argv[2] || 'http://127.0.0.1:4318';
assert.equal(new URL(url).hostname, '127.0.0.1');
const fixture = await sharp({ create: { width: 224, height: 224, channels: 3, background: 'white' } }).png().toBuffer();
try {
    await Promise.all(['gio-lanh', 'mam-qua', 'phong-thu'].map(async (id) => {
        for (let w of [390, 320]) {
            let p = await b.newPage({ viewport: { width: w, height: 844 }, reducedMotion: w === 390 ? 'no-preference' : 'reduce' });
            await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (value) => window.copied = value } }));
            p.setDefaultTimeout(4500);
            let errors = [];
            p.on('pageerror', e => errors.push(e.message));
            await p.route('**/img.vietqr.io/**', r => w === 320 ? r.abort() : r.fulfill({ contentType: 'image/png', body: fixture }));
            await p.goto(url + '/demo/' + id + '/?open=1' + (w === 320 ? '&tier=lite' : ''));
            await p.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
            let f = p.locator('#xac-nhan form'), g = p.locator('#mung-cuoi');
            for (let j of [1, 0]) {
                await f.locator('.sh-choice label').nth(j).click();
                assert.equal(await f.locator('.sh-row').isVisible(), j === 0);
            }
            await f.locator('.sh-pick label').first().click();
            assert.equal(await f.locator('[name=ev]').first().isChecked(), false);
            await f.locator('input[name=name]').fill('Nguyễn Thanh Hà');
            await f.locator('select[name=guests]').selectOption('2');
            await f.locator('select[name=side]').selectOption({ index: 1 });
            await f.locator('select[name=side]').blur();
            await f.scrollIntoViewIfNeeded();
            await f.locator('[type=submit]').click();
            await p.locator('#xac-nhan form.is-sent').waitFor();
            for (let j of [0, 1]) {
                await g.locator('summary').nth(j).click();
                assert.equal(await g.locator('details[open]').count(), 1);
                let img = g.locator('[data-sh=qr]').nth(j);
                await img.scrollIntoViewIfNeeded({ timeout: 600 }).catch(() => { });
                await img.evaluate(x => x.decode().catch(() => { }));
                assert.equal(await img.isVisible(), w === 390);
                if (w === 320)
                    assert.ok(await g.locator('[role=status]').nth(j).isVisible());
                await p.evaluate(() => window.copied = null);
                await g.locator('button[data-copy]').nth(j).click();
                await p.waitForFunction(() => window.copied === '0000000000');
            }
            assert.deepEqual(errors, []);
            assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w);
            console.log('PASS', id, w);
            await p.close();
        }
    }));
}
finally {
    await b.close();
}

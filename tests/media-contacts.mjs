import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { discoverThemes, loadTheme } from './e2e/lib/registries.mjs';
import sharp from 'sharp';
import { createLocalDb, startGateway, LOCAL_KEY } from '../supabase/local.mjs';
const WEB = join(process.cwd(), 'apps/web');
const NEXT = createRequire(join(WEB, 'package.json')).resolve('next/dist/bin/next');
const BASE = 'http://127.0.0.1:3300';
const headers = { Origin: BASE, 'Content-Type': 'application/json' };
const db = await createLocalDb();
const gateway = await startGateway(db, 0);
const child = spawn(process.execPath, [NEXT, 'start', '-p', '3300'], { cwd: WEB, stdio: ['ignore', 'ignore', 'pipe'], env: {
  ...process.env, SUPABASE_URL: `http://127.0.0.1:${gateway.address().port}`, SUPABASE_SECRET_KEY: LOCAL_KEY,
  SUPABASE_PUBLISHABLE_KEY: '', SITE_URL: '', PRICE_PER_INVITE: '299000', PRICE_PER_PREMIUM_INVITE: '499000', PRICE_PER_SIGNATURE_INVITE: '799000',
  BG_REMOVE_PROVIDER: 'mock',
  PAYMENT_BANK_CODE: 'VCB', PAYMENT_ACCOUNT_NUMBER: '0000000000', PAYMENT_ACCOUNT_NAME: 'TEST',
} });
let browser, log = '', passed = 0;
child.stderr.on('data', s => { log += s; });
const step = async (name, fn) => { await fn(); passed++; console.log(`✓ ${name}`); };
const form = (theme = 'hop-nhan', published = false) => ({ slug: 'anh-rieng', theme, palette: '', groom: 'Minh', bride: 'Trúc', published,
  events: [{ title: 'Lễ thành hôn', date: '2027-10-24T09:00', venue: 'Tư gia' }], main: 0, accounts: [] });
async function login(ctx, email) {
  assert.equal((await ctx.request.post(`${BASE}/api/dang-nhap/`, { headers, data: { email } })).status(), 200);
  const link = gateway.outbox.findLast(m => m.email === email).link;
  const data = Object.fromEntries(new URLSearchParams(link.split('#')[1]));
  assert.equal((await ctx.request.post(`${BASE}/api/dang-nhap/phien/`, { headers, data })).status(), 200);
}
try {
  for (let end = Date.now() + 60000;;) {
    try { await fetch(BASE, { signal: AbortSignal.timeout(1500) }); break; } catch {}
    if (Date.now() > end || child.exitCode !== null) throw Error(`Next failed: ${log}`);
    await new Promise(r => setTimeout(r, 300));
  }
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  const owner = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const other = await browser.newContext();
  const guest = await browser.newContext();
  await login(owner, 'anh@thu.vn'); await login(other, 'khac@thu.vn');
  assert.equal((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers, data: form() })).status(), 201);
  const contacts = `${BASE}/api/cua-toi/thiep/anh-rieng/danh-sach/`;
  const photos = `${BASE}/api/cua-toi/thiep/anh-rieng/anh/`;
  const page = await owner.newPage();
  const image = await sharp({ create: { width: 480, height: 640, channels: 4, background: { r: 110, g: 50, b: 30, alpha: 0.5 } } }).png().toBuffer();
  let photo;
  await step('API từ chối khách, chủ khác, CSRF, dữ liệu quá lớn và định dạng giả', async () => {
    assert.equal((await guest.request.get(contacts)).status(), 401);
    assert.equal((await other.request.get(contacts)).status(), 404);
    assert.equal((await other.request.get(photos)).status(), 404);
    assert.equal((await guest.request.post(`${photos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: image })).status(), 401);
    assert.equal((await other.request.post(`${photos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: image })).status(), 404);
    assert.equal((await owner.request.put(contacts, { headers: { ...headers, Origin: 'https://evil.example' }, data: { text: 'A', revision: 0 } })).status(), 403);
    assert.equal((await owner.request.put(contacts, { headers, data: { text: 'ế'.repeat(40000), revision: 0 } })).status(), 400);
    assert.equal((await owner.request.post(`${photos}?slot=hero`, { headers: { Origin: 'https://evil.example', 'Content-Type': 'image/png' }, data: image })).status(), 403);
    assert.equal((await owner.request.post(`${photos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/svg+xml' }, data: '<svg/>' })).status(), 415);
    assert.equal((await owner.request.post(`${photos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: '<svg/>' })).status(), 400);
    assert.equal((await owner.request.post(`${photos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: Buffer.alloc(4 * 1024 * 1024 + 1) })).status(), 413);
  });
  await step('tách nền AI 1 chạm: lưu cutout WebP alpha, chặn chủ khác và kiểm quota', async () => {
    const aiSlug = 'ai-tach-nen';
    assert.equal((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers, data: form('hop-nhan', true) && { ...form('hop-nhan', true), slug: aiSlug } })).status(), 201);
    const aiPhotos = `${BASE}/api/cua-toi/thiep/${aiSlug}/anh/`;
    const aiCutout = `${aiPhotos}tach-nen/`;
    assert.equal((await owner.request.post(`${aiPhotos}?slot=hero`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: image })).status(), 201);
    assert.equal((await other.request.post(aiCutout, { headers, data: { sourceSlot: 'hero' } })).status(), 404);
    assert.equal((await owner.request.post(aiCutout, { headers, data: { sourceSlot: 'album-1' } })).status(), 400);
    for (let i = 0; i < 5; i++) {
      const res = await owner.request.post(aiCutout, { headers, data: { sourceSlot: 'hero' } });
      assert.equal(res.status(), 201, await res.text());
      const body = await res.json();
      assert.equal(body.photo.slot, 'hero-cutout');
    }
    assert.equal((await owner.request.post(aiCutout, { headers, data: { sourceSlot: 'hero' } })).status(), 429);
    assert.equal((await owner.request.delete(`${BASE}/api/cua-toi/thiep/${aiSlug}/`, { headers, data: { confirm: aiSlug } })).status(), 200);
  });
  await step('biên payload: 100000 byte có escape và UTF-8; xoá ảnh qua UI với slug 64 ký tự', async () => {
    const slug = 'a'.repeat(64);
    assert.equal((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers, data: { ...form(), slug } })).status(), 201);
    const api = `${BASE}/api/cua-toi/thiep/${slug}`;
    let revision = 0;
    for (const text of ['\n"\\'.repeat(33333) + 'x', 'ế'.repeat(33333) + 'a']) {
      assert.equal(Buffer.byteLength(text), 100000);
      const payload = { text, revision };
      if (revision === 0) assert.ok(JSON.stringify(payload).length > 100100);
      const r = await owner.request.put(`${api}/danh-sach/`, { headers, data: payload });
      assert.equal(r.status(), 200, await r.text());
      revision++;
      assert.deepEqual(await (await owner.request.get(`${api}/danh-sach/`)).json(), { text, revision });
    }
    assert.equal((await owner.request.put(`${api}/danh-sach/`, { headers, data: { text: 'a'.repeat(100001), revision } })).status(), 400);
    assert.equal((await owner.request.put(`${api}/danh-sach/`, { headers, data: { text: 'a'.repeat(220001), revision } })).status(), 413);
    assert.equal((await (await owner.request.get(`${api}/danh-sach/`)).json()).revision, revision);

    const r = await owner.request.post(`${api}/anh/?slot=groom-cutout`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: image });
    assert.equal(r.status(), 201, await r.text());
    const longPhoto = (await r.json()).photo;
    // URL không thuộc hợp đồng DELETE; mô phỏng URL hiển thị dài để bắt việc UI gửi cả object.
    await page.route(`${api}/anh/`, async route => {
      if (route.request().method() !== 'GET') return route.continue();
      const response = await route.fetch();
      const data = await response.json();
      data.photos = data.photos.map(p => ({ ...p, url: p.url + '?display=' + 'x'.repeat(300) }));
      await route.fulfill({ response, json: data });
    });
    await page.goto(`${BASE}/tao-thiep/?sua=${slug}`);
    await page.getByText('Ảnh tách nền (không bắt buộc)', { exact: true }).click();
    const removed = page.waitForResponse(response => response.url() === `${api}/anh/` && response.request().method() === 'DELETE');
    await page.getByRole('button', { name: 'Gỡ chú rể tách nền', exact: true }).click();
    const response = await removed;
    assert.deepEqual(response.request().postDataJSON(), { slot: longPhoto.slot, id: longPhoto.id });
    assert.equal(response.status(), 200, await response.text());
    assert.equal((await owner.request.get(`${BASE}${longPhoto.url}`)).status(), 404);
    await page.unroute(`${api}/anh/`);
    assert.equal((await owner.request.delete(`${api}/`, { headers, data: { confirm: slug } })).status(), 200);
  });
  await step('giao diện khôi phục danh sách localStorage, lưu DB và đọc ở thiết bị khác', async () => {
    await page.goto(`${BASE}/quan-ly/anh-rieng/`);
    await page.evaluate(() => localStorage.setItem('sayhello:khach-moi:anh-rieng', 'Cô Hoa, Nhà gái'));
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#share-names')?.value === 'Cô Hoa, Nhà gái');
    await page.getByRole('button', { name: 'Lưu danh sách', exact: true }).click();
    await page.getByText('Danh sách đã đồng bộ.', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem('sayhello:khach-moi:anh-rieng')), null);
    const second = await browser.newContext(); await login(second, 'anh@thu.vn');
    assert.deepEqual(await (await second.request.get(contacts)).json(), { text: 'Cô Hoa, Nhà gái', revision: 1 });
    const update = await second.request.put(contacts, { headers, data: { text: 'Anh Nam, Nhà trai', revision: 1 } });
    assert.equal(update.status(), 200);
    await page.fill('#share-names', 'Bản trên máy cũ');
    await page.getByRole('button', { name: 'Lưu danh sách', exact: true }).click();
    await page.getByText('Danh sách đã thay đổi trên thiết bị khác.', { exact: false }).waitFor();
    assert.equal(await page.inputValue('#share-names'), 'Bản trên máy cũ');
    assert.equal((await (await second.request.get(contacts)).json()).text, 'Anh Nam, Nhà trai');
    page.on('dialog', dialog => dialog.accept());
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#share-names')?.value === 'Anh Nam, Nhà trai');
    await second.close();
  });
  await step('tải ảnh qua giao diện, ảnh riêng tư và xem trước không lẫn ảnh mẫu', async () => {
    await page.goto(`${BASE}/tao-thiep/?sua=anh-rieng`);
    await page.locator('#photo-hero:not([disabled])').waitFor();
    const uploaded = page.waitForResponse(r => r.url().includes('/anh/?slot=hero') && r.request().method() === 'POST');
    await page.locator('#photo-hero').setInputFiles({ name: 'cuoi.png', mimeType: 'image/png', buffer: image });
    const response = await uploaded;
    assert.equal(response.status(), 201, await response.text());
    photo = (await response.json()).photo;
    assert.equal((await guest.request.get(`${BASE}${photo.url}`)).status(), 404);
    assert.equal((await other.request.get(`${BASE}${photo.url}`)).status(), 404);
    const own = await owner.request.get(`${BASE}${photo.url}`);
    assert.equal(own.status(), 200, await own.text());
    assert.equal(own.headers()['cache-control'], 'private, no-store');
    const metadata = await sharp(await own.body()).metadata();
    assert.equal(metadata.format, 'webp'); assert.ok(metadata.hasAlpha); assert.equal(metadata.exif, undefined);
    const preview = await owner.request.post(`${BASE}/api/xem-thu/`, { headers, data: { ...form(), photoSlug: 'anh-rieng' } });
    assert.match(await preview.text(), new RegExp(photo.id));
    const foreignPreview = await other.request.post(`${BASE}/api/xem-thu/`, { headers, data: { ...form(), photoSlug: 'anh-rieng' } });
    assert.doesNotMatch(await foreignPreview.text(), new RegExp(photo.id));
    mkdirSync('test-results/media', { recursive: true });
    await page.locator('#h-anh').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: 'test-results/media/photo-editor-mobile.png', animations: 'disabled' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 320, height: 568 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#h-anh').scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'test-results/media/photo-editor-desktop.png', animations: 'disabled' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  });
  await step('thư viện chung, đổi mẫu và khôi phục vị trí sau tải lại', async () => {
    const create = await owner.request.post(BASE+'/api/cua-toi/thiep/',{headers,data:{...form('gio-lanh'),slug:'anh-mau'}});
    assert.equal(create.status(),201,await create.text());
    await page.goto(BASE+'/tao-thiep/?sua=anh-mau');
    const files=page.getByLabel('Tải nhiều ảnh cưới');
    await page.waitForFunction(()=>document.querySelector('#photo-hero')?.disabled===false);
    const saved=()=>page.waitForResponse(r=>r.url().includes('/anh-mau/anh/')&&r.request().method()==='PATCH',{timeout:10000});
    const batch=saved();
    await files.setInputFiles([1,2,3].map(n=>({name:n+'.png',mimeType:'image/png',buffer:image})));
    assert.equal((await batch).status(),200);
    const hero=page.locator('fieldset select').filter({has:page.locator('option',{hasText:'Ảnh 3'})}).first();
    const pick=async i=>{
      const commit=saved();
      await hero.selectOption({index:i});
      assert.equal((await commit).status(),200);
      return hero.inputValue();
    };
    const first=await pick(2);
    const change=async id=>{
      await page.locator('label:has(input[name=theme][value="'+id+'"])').click();
      await hero.locator('option').nth(3).waitFor({state:'attached',timeout:10000});
    };
    await change('thu-tay');
    assert.notEqual(await pick(3),first);
    await change('gio-lanh');
    assert.equal(await hero.inputValue(),first);
    await page.reload();
    await hero.locator('option').nth(3).waitFor({state:'attached',timeout:10000});
    assert.equal(await hero.inputValue(),first);
    const deleted=await owner.request.delete(BASE+'/api/cua-toi/thiep/anh-mau/',{headers,data:{confirm:'anh-mau'}});
    assert.equal(deleted.status(),200);
    assert.equal((await db.query('select count(*)::int n from public.photo_layouts')).rows[0].n,0);
  });
  await step('mọi mẫu hiện hành dùng ảnh riêng và tính tiền đúng tier, mẫu thiếu phân loại không lọt giá thường', async () => {
    for (const entry of await discoverThemes()) {
      const {id} = entry, theme = await loadTheme(entry);
      const saved = await owner.request.put(`${BASE}/api/cua-toi/thiep/anh-rieng/`, { headers, data: form(id, true) });
      assert.equal(saved.status(), 200, id);
      const html = await (await guest.request.get(`${BASE}/t/anh-rieng/`)).text();
      assert.match(html, new RegExp(photo.id), id);
      assert.doesNotMatch(html, /"images\/anh\d+\.jpg"/, id);
      const order = await owner.request.post(`${BASE}/api/cua-toi/don-hang/`, { headers, data: { slug: 'anh-rieng' } });
      assert.equal(order.status(), 200, id);
      assert.equal((await order.json()).amount, theme.tier === 'signature' ? 799000 : theme.tier === 'premium' ? 499000 : 299000, id);
    }
    assert.equal((await guest.request.get(`${BASE}${photo.url}`)).status(), 200);
    assert.equal((await owner.request.put(`${BASE}/api/cua-toi/thiep/anh-rieng/`, { headers, data: form('hop-nhan', false) })).status(), 200);
    assert.equal((await guest.request.get(`${BASE}${photo.url}`)).status(), 404);
  });
  await step('lời cảm ơn Giờ Lành và sổ chúc dùng đúng tên/thứ tự, kể cả tên chứa ký tự HTML', async () => {
    for (const theme of ['gio-lanh']) {
      for (const order of ['groom-first', 'bride-first']) {
        const errors = [];
        const capture = message => { if (message.type() === 'error') errors.push(message.text()); };
        page.on('console', capture);
        const saved = await owner.request.put(`${BASE}/api/cua-toi/thiep/anh-rieng/`, { headers, data: { ...form(theme, true), groom: 'Bảo <3', bride: 'Vy & An', order } });
        assert.equal(saved.status(), 200, await saved.text());
        await page.goto(`${BASE}/t/anh-rieng/?open=1&tier=lite`);
        await page.waitForFunction(() => window.__sayhello?.opened);
        const wishName = await page.evaluate(() => {
          window.__sayhello.emit('wishes', [{ name:'Khách <script>', message:'Chúc mừng!' }]);
          return document.querySelector('#loi-chuc .sh-wish b')?.textContent;
        });
        const thanks = page.locator('#cam-on .gl-doi');
        assert.equal((await thanks.textContent()).trim(), order === 'bride-first' ? 'Vy & An & Bảo <3' : 'Bảo <3 & Vy & An');
        assert.equal(wishName, 'Khách <script>');
        assert.equal(await page.locator('#loi-chuc script, #cam-on script').count(), 0);
        assert.deepEqual(errors, [], `${theme} ${order}`);
        page.off('console', capture);
      }
    }
  });
  await step('thay, gỡ ảnh và xoá thiệp dọn cả Storage, metadata, danh sách khách', async () => {
    const post = slot => owner.request.post(`${photos}?slot=${slot}`, { headers: { Origin: BASE, 'Content-Type': 'image/png' }, data: image });
    const replacement = await post('hero'); assert.equal(replacement.status(), 201);
    assert.equal((await owner.request.get(`${BASE}${photo.url}`)).status(), 404);
    let records = (await db.query('select * from public._local_objects')).rows;
    assert.equal(records.length, 1);
    photo = (await replacement.json()).photo;
    assert.equal((await owner.request.delete(photos, { headers, data: { slot: photo.slot, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' } })).status(), 409);
    assert.equal((await owner.request.delete(photos, { headers, data: photo })).status(), 200);
    assert.equal((await db.query('select * from public._local_objects')).rows.length, 0);
    assert.equal((await post('hero-cutout')).status(), 201);
    const cutout = (await (await owner.request.get(photos)).json()).photos[0];
    const html = await (await owner.request.get(`${BASE}/t/anh-rieng/`)).text();
    assert.match(html, new RegExp(cutout.id));
    // Mô phỏng metadata đã xoá nhưng lần dọn Storage trước bị gián đoạn.
    await db.query('delete from public.invitation_photos where id = $1', [cutout.id]);
    assert.equal((await db.query('select * from public._local_objects')).rows.length, 1);
    const cleanup = spawn(process.execPath, ['apps/web/scripts/cleanup-photos.mjs'], { stdio: ['ignore', 'pipe', 'pipe'], env: {
      ...process.env, SUPABASE_URL: `http://127.0.0.1:${gateway.address().port}`, SUPABASE_SECRET_KEY: LOCAL_KEY,
    } });
    let cleanupLog = ''; cleanup.stdout.on('data', s => { cleanupLog += s; }); cleanup.stderr.on('data', s => { cleanupLog += s; });
    assert.equal(await new Promise(r => cleanup.on('exit', r)), 0, cleanupLog);
    assert.equal((await db.query('select * from public._local_objects')).rows.length, 0);
    assert.equal((await post('hero')).status(), 201);
    assert.equal((await owner.request.delete(`${BASE}/api/cua-toi/thiep/anh-rieng/`, { headers, data: { confirm: 'anh-rieng' } })).status(), 200);
    for (const table of ['invitation_photos', 'invitation_contacts', '_local_objects', 'photo_cleanup'])
      assert.equal((await db.query(`select * from public.${table}`)).rows.length, 0, table);
  });
  console.log(`Ảnh và danh sách khách đạt ${passed} nhóm kiểm thử`);
} catch (e) { console.error(log); throw e; }
finally { await browser?.close(); child.kill(); await new Promise(r => gateway.close(r)); await db.close(); }

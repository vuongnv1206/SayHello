// Kiểm tra luồng của cặp đôi từ đầu đến cuối: đăng nhập bằng liên kết email giả -> tạo thiệp -> khách mở /t/<slug>/
// và gửi hồi âm -> /quan-ly liệt kê. Tự dựng database tạm, cổng Supabase giả và server Next; cần chạy `npm run build` trước.
//   npm run test:couple        (cổng mặc định 3200, đổi bằng COUPLE_PORT)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createLocalDb, startGateway, LOCAL_KEY } from '../supabase/local.mjs';

const WEB = join(fileURLToPath(new URL('..', import.meta.url)), 'apps', 'web');
const NEXT = createRequire(join(WEB, 'package.json')).resolve('next/dist/bin/next');
const PORT = Number(process.env.COUPLE_PORT) || 3200;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.COUPLE_SHOTS || '';

const db = await createLocalDb();
const gateway = await startGateway(db, 0);
let browser, passed = 0, child, log = '';
const step = async (name, fn) => { await fn(); passed++; console.log(`✓ ${name}`); };
const rows = async sql => (await db.query(sql)).rows;

async function startNext() {
  child = spawn(process.execPath, [NEXT, 'start', '-p', String(PORT)], {
    cwd: WEB, stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, SUPABASE_URL: `http://127.0.0.1:${gateway.address().port}`, SUPABASE_SECRET_KEY: LOCAL_KEY, SUPABASE_PUBLISHABLE_KEY: '', SITE_URL: '' },
  });
  child.stderr.on('data', chunk => { log += chunk; });
  for (const end = Date.now() + 60000; Date.now() < end;) {
    if (child.exitCode !== null) break;
    try { await fetch(BASE, { signal: AbortSignal.timeout(2000) }); return; } catch { await new Promise(r => setTimeout(r, 300)); }
  }
  throw new Error(`Next không khởi động được ở cổng ${PORT}\n${log}`);
}

const json = { 'Content-Type': 'application/json', Origin: BASE };
const newestLink = email => gateway.outbox.findLast(m => m.email === email).link;

const form = (slug, over = {}) => ({
  slug, theme: 'hy-khoi', palette: '', published: true, groom: 'Nhật Minh', bride: 'Thanh Trúc', city: 'Huế',
  events: [{ title: 'Lễ thành hôn', date: '2027-10-24T09:00', venue: 'Tư gia nhà gái', address: '' }, { title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Nhà hàng Bên Sông', address: '12 Lê Lợi' }],
  main: 1, accounts: [{ who: 'Chú rể', bankCode: 'VCB', number: '0000000000', name: 'Doan Nhat Minh' }, { who: 'Cô dâu', bankCode: '', number: '', name: '' }],
  ...over,
});

async function login(context, email) {
  const r = await context.request.post(`${BASE}/api/dang-nhap/`, { headers: json, data: { email } });
  assert.equal(r.status(), 200, await r.text());
  const page = await context.newPage();
  await page.goto(newestLink(email));
  await page.waitForURL('**/quan-ly/');
  return page;
}

try {
  await startNext();
  browser = await chromium.launch();
  const width = Number(process.env.COUPLE_W) || 390;
  const mobile = { viewport: { width, height: width > 800 ? 900 : 844 } };
  const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}-${width}.png`), fullPage: true }); };

  await step('trang đăng nhập và các API ghi từ chối yêu cầu không hợp lệ', async () => {
    const anon = await browser.newContext(mobile);
    const page = await anon.newPage();
    await page.goto(`${BASE}/dang-nhap/`);
    assert.ok(await page.locator('input[type=email]').isVisible());
    await shot(page, 'dang-nhap');
    const post = (path, data, headers = json) => anon.request.post(`${BASE}${path}`, { headers, data });
    assert.equal((await post('/api/dang-nhap/', { email: 'a@b.vn' }, { 'Content-Type': 'application/json', Origin: 'https://evil.example' })).status(), 403);
    assert.equal((await post('/api/dang-nhap/', { email: 'a@b.vn' }, { 'Content-Type': 'application/json' })).status(), 403);
    assert.equal((await post('/api/dang-nhap/', { email: 'không phải email' })).status(), 400);
    assert.equal((await post('/api/dang-nhap/', { email: 'a@b.vn' }, { 'Content-Type': 'text/plain', Origin: BASE })).status(), 415);
    assert.equal((await anon.request.get(`${BASE}/api/cua-toi/thiep/`)).status(), 401);
    assert.equal((await post('/api/cua-toi/thiep/', form('khong-dang-nhap'))).status(), 401);
    assert.equal((await post('/api/dang-nhap/phien/', { access_token: 'gia', refresh_token: 'gia' })).status(), 401);
    assert.equal((await anon.request.get(`${BASE}/t/khong-co/`)).status(), 404);
    await anon.close();
  });

  await step('giới hạn gửi email theo địa chỉ email', async () => {
    const ctx = await browser.newContext();
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await ctx.request.post(`${BASE}/api/dang-nhap/`, { headers: json, data: { email: 'dong@thu.vn' } })).status());
    assert.deepEqual(statuses, [200, 200, 200, 429]);
    await ctx.close();
  });

  const owner = await browser.newContext(mobile);
  let ownerPage;
  await step('đăng nhập bằng liên kết: cookie httpOnly, token bị xoá khỏi địa chỉ', async () => {
    ownerPage = await login(owner, 'co-dau@thu.vn');
    const cookies = await owner.cookies();
    const access = cookies.find(c => c.name === 'sh_at');
    assert.ok(access?.httpOnly && access.sameSite === 'Lax', JSON.stringify(access));
    assert.ok(cookies.find(c => c.name === 'sh_rt')?.httpOnly);
    assert.ok(!ownerPage.url().includes('access_token'));
    assert.equal(await ownerPage.evaluate(() => document.cookie), '');
    await ownerPage.getByText('Bạn chưa có thiệp nào').waitFor();
    await shot(ownerPage, 'quan-ly-trong');
    const bad = await owner.newPage();
    await bad.goto(`${BASE}/dang-nhap/xac-nhan/#access_token=gia&refresh_token=gia`);
    await bad.getByRole('alert').getByText('Liên kết đã hết hạn').waitFor();
    await bad.close();
  });

  await step('tạo thiệp bằng giao diện: chọn mẫu, điền thông tin, địa chỉ tự gợi ý', async () => {
    await ownerPage.goto(`${BASE}/tao-thiep/`);
    await ownerPage.locator('input[name=theme][value=hy-khoi]').waitFor({ state: 'attached' });
    await ownerPage.locator('label:has(input[name=theme][value=hy-khoi])').click();
    await ownerPage.fill('#groom', 'Nhật Minh');
    await ownerPage.fill('#bride', 'Thanh Trúc');
    await ownerPage.fill('#t0', 'Tiệc cưới');
    await ownerPage.fill('#d0', '2027-10-24T17:30');
    await ownerPage.fill('#v0', 'Nhà hàng Bên Sông');
    assert.equal(await ownerPage.inputValue('#slug'), 'nhat-minh-thanh-truc');
    await shot(ownerPage, 'tao-thiep');
    await ownerPage.getByRole('button', { name: 'Tạo thiệp' }).click();
    await ownerPage.waitForURL('**/quan-ly/');
    await ownerPage.getByText('Nhật Minh & Thanh Trúc').waitFor();
    await shot(ownerPage, 'quan-ly');
    const [row] = await rows("select slug, theme, published, accepting, content->'groom'->>'short' as groom from public.invitations where owner_id is not null");
    assert.deepEqual(row, { slug: 'nhat-minh-thanh-truc', theme: 'hy-khoi', published: true, accepting: true, groom: 'Nhật Minh' });
  });

  await step('địa chỉ trùng, dữ liệu sai và yêu cầu từ trang khác đều bị từ chối', async () => {
    const post = (data, headers = json) => owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers, data });
    assert.equal((await post(form('nhat-minh-thanh-truc'))).status(), 409);
    assert.equal((await post(form('thiep-moi'), { 'Content-Type': 'application/json', Origin: 'https://evil.example' })).status(), 403);
    assert.equal((await post(form('ab'))).status(), 400);
    assert.equal((await post(form('thiep-moi', { theme: 'khong-co' }))).status(), 400);
    assert.equal((await post(form('thiep-moi', { events: [] }))).status(), 400);
    assert.equal((await post(form('thiep-moi', { palette: '__proto__' }))).status(), 400);
    assert.equal((await post(form('thiep-moi', { groom: '<b>x</b>'.padEnd(40, 'x') }))).status(), 201); // cắt còn 30 ký tự, được escape khi dựng
  });

  await step('khách mở /t/<slug>/, thiệp mang tên cặp đôi và nhận hồi âm vào đúng thiệp', async () => {
    const guest = await browser.newContext(mobile);
    const html = await (await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/`)).text();
    assert.match(html, /Nhật Minh/);
    assert.doesNotMatch(html, /Đoàn Quang Hải/); // tên người thân của thiệp mẫu không lọt vào
    assert.match(html, /"apiUrl":"\/api\/thiep"/);
    assert.match(html, /"slug":"nhat-minh-thanh-truc"/);
    assert.doesNotMatch(html, /<b>x/); // HTML người dùng nhập được escape
    const page = await guest.newPage();
    await page.goto(`${BASE}/t/nhat-minh-thanh-truc/?k=${encodeURIComponent('Cô Hoa')}`);
    await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
    await shot(page, 'thiep-bia');
    await page.evaluate(() => window.__sayhello.open());
    const rsvp = page.locator('.sh-scene form[data-sh="rsvp"]').first();
    await rsvp.locator('[name="name"]').fill('Cô Hoa');
    await rsvp.locator('[type="submit"]').click();
    await rsvp.and(page.locator('.is-sent')).waitFor();
    assert.equal((await rows("select count(*)::int as n from public.rsvps r join public.invitations i on i.id = r.invitation_id where i.slug = 'nhat-minh-thanh-truc' and r.name = 'Cô Hoa'"))[0].n, 1);
    const wish = await guest.request.post(`${BASE}/api/thiep/nhat-minh-thanh-truc/`, { headers: json, data: { type: 'wish', name: 'Anh Nam', message: 'Chúc hai bạn hạnh phúc' } });
    assert.equal(wish.status(), 200);
    assert.deepEqual((await (await guest.request.get(`${BASE}/api/thiep/nhat-minh-thanh-truc/`)).json()).wishes.map(w => w.name), ['Anh Nam']);
    await guest.close();
  });

  await step('/quan-ly liệt kê thiệp kèm số hồi âm và lời chúc', async () => {
    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.getByText('1 xác nhận · 1 lời chúc').waitFor();
    assert.equal(await ownerPage.getByText('Đã công khai').count(), 2);
  });

  await step('sửa thiệp: đổi tên và ẩn thì khách thấy 404, chỉ chủ xem thử được', async () => {
    await ownerPage.goto(`${BASE}/tao-thiep/?sua=nhat-minh-thanh-truc`);
    await ownerPage.waitForFunction(() => document.querySelector('#groom')?.value === 'Nhật Minh');
    assert.equal(await ownerPage.locator('#slug').isEditable(), false);
    await ownerPage.fill('#groom', 'Quốc Bảo');
    await ownerPage.getByLabel('Công khai thiệp để khách mở được').uncheck();
    await ownerPage.getByRole('button', { name: 'Lưu thay đổi' }).click();
    await ownerPage.waitForURL('**/quan-ly/');
    await ownerPage.getByText('Chưa công khai').waitFor();
    const guest = await browser.newContext();
    assert.equal((await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/`)).status(), 404);
    assert.equal((await guest.request.post(`${BASE}/api/thiep/nhat-minh-thanh-truc/`, { headers: json, data: { type: 'wish', name: 'A', message: 'B' } })).status(), 403);
    await guest.close();
    const mine = await owner.request.get(`${BASE}/t/nhat-minh-thanh-truc/`);
    assert.equal(mine.status(), 200);
    const html = await mine.text();
    assert.match(html, /Quốc Bảo/);
    assert.match(html, /Bản xem thử/);
    assert.match(mine.headers()['cache-control'], /no-store/);
  });

  await step('người khác không đọc hay sửa được thiệp của chủ', async () => {
    const other = await browser.newContext();
    await (await login(other, 'nguoi-khac@thu.vn')).close();
    const api = `${BASE}/api/cua-toi/thiep/nhat-minh-thanh-truc/`;
    assert.equal((await other.request.get(api)).status(), 404);
    assert.equal((await other.request.put(api, { headers: json, data: form('nhat-minh-thanh-truc', { groom: 'Kẻ lạ' }) })).status(), 404);
    assert.equal((await other.request.get(`${BASE}/t/nhat-minh-thanh-truc/`)).status(), 404); // chưa công khai, không phải chủ
    assert.deepEqual((await (await other.request.get(`${BASE}/api/cua-toi/thiep/`)).json()).items, []);
    assert.equal((await rows("select content->'groom'->>'short' as g from public.invitations where slug = 'nhat-minh-thanh-truc'"))[0].g, 'Quốc Bảo');
    await other.close();
  });

  await step('mỗi người tạo tối đa 5 thiệp', async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers: json, data: form(`them-${i}`, { published: false }) })).status());
    assert.deepEqual(results, [201, 201, 201, 403, 403]); // đã có 2 thiệp ở các bước trước
  });

  await step('đăng xuất xoá phiên, /quan-ly đưa về trang đăng nhập', async () => {
    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.getByRole('button', { name: 'Đăng xuất' }).click();
    await ownerPage.waitForURL(`${BASE}/`);
    assert.equal((await owner.request.get(`${BASE}/api/cua-toi/thiep/`)).status(), 401);
    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.waitForURL('**/dang-nhap/');
  });

  console.log(`\nLuồng cặp đôi ổn (${passed} bước)`);
} catch (error) {
  if (log) console.error(`--- log server ---\n${log}`);
  throw error;
} finally {
  await browser?.close();
  child?.kill();
  gateway.close();
  await db.close();
}

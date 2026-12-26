// Kiểm tra đường hồi âm từ đầu đến cuối: thiệp trong trình duyệt -> /api/thiep/<slug>/ -> hàm Postgres.
// Tự dựng database tạm và hai server Next riêng; cần chạy `npm run build` trước.   npm run test:api
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createLocalDb, startGateway, LOCAL_KEY } from '../supabase/local.mjs';

const WEB = join(fileURLToPath(new URL('..', import.meta.url)), 'apps', 'web');
const NEXT = createRequire(join(WEB, 'package.json')).resolve('next/dist/bin/next');

async function startNext(port, env) {
  const child = spawn(process.execPath, [NEXT, 'start', '-p', String(port)], { cwd: WEB, env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '';
  child.stderr.on('data', chunk => { log += chunk; });
  const base = `http://127.0.0.1:${port}`;
  for (const end = Date.now() + 60000; Date.now() < end;) {
    if (child.exitCode !== null) break;
    try { await fetch(base, { signal: AbortSignal.timeout(2000) }); return { base, child }; }
    catch { await new Promise(r => setTimeout(r, 300)); }
  }
  child.kill();
  throw new Error(`Next không khởi động được ở cổng ${port}\n${log}`);
}

const db = await createLocalDb();
await db.exec("insert into public.invitations (slug) values ('thiep-thu'); insert into public.invitations (slug, accepting) values ('da-dong', false);");
const gateway = await startGateway(db, 0);
const servers = [];
let browser, passed = 0;
const step = async (name, fn) => { await fn(); passed++; console.log(`✓ ${name}`); };
const rows = async sql => (await db.query(sql)).rows;

try {
  const web = await startNext(3191, { SUPABASE_URL: `http://127.0.0.1:${gateway.address().port}`, SUPABASE_SECRET_KEY: LOCAL_KEY });
  servers.push(web);
  const off = await startNext(3192, { SUPABASE_URL: '', SUPABASE_SECRET_KEY: '' });
  servers.push(off);

  const url = (slug, base = web.base) => `${base}/api/thiep/${slug}/`;
  const post = async (slug, body, { type = 'application/json', base } = {}) => {
    const r = await fetch(url(slug, base), { method: 'POST', headers: { 'Content-Type': type }, body: typeof body === 'string' ? body : JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  const wish = { type: 'wish', name: 'Anh Nam', message: 'Chúc hai bạn trăm năm hạnh phúc' };
  const rsvp = { type: 'rsvp', name: 'Chị Lan', attend: 'Có', guests: '2', gid: 'ab12cd34' };

  await step('chỉ đọc lời chúc đồng ý công khai và đã được duyệt', async () => {
    assert.deepEqual(await post('thiep-thu', wish), { status: 200, body: { ok: true } });
    const r = await fetch(url('thiep-thu'));
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await r.json(), { wishes: [] });
    await db.exec(`update public.invitations set published=true, content='{"guestbook":true}' where slug='thiep-thu'`);
    assert.equal((await post('thiep-thu',{...wish,consent:true})).status,200);
    assert.deepEqual(await rows('select consent,hidden from public.wishes'),[{consent:false,hidden:true}]);
    assert.equal((await post('thiep-thu',{...wish,message:'Gửi riêng',consent:'true'})).status,200);
    assert.equal((await post('thiep-thu',{...wish,message:'Mừng ngày vui!',consent:true})).status,200);
    assert.deepEqual(await (await fetch(url('thiep-thu'))).json(),{wishes:[]});
    await db.exec('update public.wishes set hidden=false where consent');
    assert.deepEqual(await (await fetch(url('thiep-thu'))).json(),{wishes:[{name:wish.name,message:'Mừng ngày vui!'}]});
    await db.exec("update public.invitations set content='{}' where slug='thiep-thu'");
    assert.deepEqual(await (await fetch(url('thiep-thu'))).json(),{wishes:[]});
    await db.exec(`update public.invitations set content='{"guestbook":true}' where slug='thiep-thu'`);
  });

  await step('gửi hồi âm, gửi lại thì cập nhật', async () => {
    assert.equal((await post('thiep-thu', rsvp)).status, 200);
    assert.equal((await post('thiep-thu', { ...rsvp, attend: 'Không' })).status, 200);
    assert.deepEqual(await rows('select name, attending, guests from public.rsvps'), [{ name: 'Chị Lan', attending: false, guests: 0 }]);
  });

  await step('từ chối yêu cầu sai', async () => {
    assert.equal((await post('khong-co', wish)).status, 404);
    assert.equal((await post('KHONG_HOP_LE', wish)).status, 404);
    assert.equal((await post('da-dong', wish)).status, 403);
    assert.equal((await post('thiep-thu', '{hỏng')).status, 400);
    assert.equal((await post('thiep-thu', { ...wish, message: '' })).status, 400);
    assert.equal((await post('thiep-thu', wish, { type: 'text/plain' })).status, 415);
    assert.equal((await post('thiep-thu', { ...wish, message: 'x'.repeat(7000) })).status, 413);
  });

  await step('chưa cấu hình Supabase thì báo 503', async () => {
    assert.equal((await post('thiep-thu', wish, { base: off.base })).status, 503);
    assert.equal((await fetch(url('thiep-thu', off.base))).status, 503);
  });

  await step('khách gửi hồi âm ngay trên thiệp', async () => {
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    // Thiệp mẫu không bật nơi nhận; sửa dữ liệu trong trang để trỏ vào thiệp thử
    await page.route(u => u.pathname === '/demo/gio-lanh/', async route => {
      const response = await route.fetch();
      const html = await response.text();
      assert.match(html, /"apiUrl":""/);
      await route.fulfill({ response, body: html.replace('"guestbook":false','"guestbook":true').replace('"apiUrl":""', '"apiUrl":"/api/thiep"').replace(/"slug":"[^"]*"/, '"slug":"thiep-thu"') });
    });
    await page.goto(`${web.base}/demo/gio-lanh/?k=${encodeURIComponent('Cô Hoa')}`);
    await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
    await page.evaluate(() => window.__sayhello.open());
    await page.locator('.sh-wishes .sh-wish', { hasText: 'Mừng ngày vui!' }).first().waitFor({ state: 'attached' });
    const form = page.locator('.sh-scene form[data-sh="rsvp"]').first();
    await form.locator('[name="name"]').fill('Cô Hoa');
    await form.locator('label:has([name=attend][value="Có"])').click();
    await form.locator('[type="submit"]').click();
    await form.and(page.locator('.is-sent')).waitFor();
    assert.equal((await rows("select count(*)::int as n from public.rsvps where name = 'Cô Hoa'"))[0].n, 1);
  });

  console.log(`\nĐường hồi âm ổn (${passed} bước)`);
} finally {
  await browser?.close();
  for (const { child } of servers) child.kill();
  gateway.close();
  await db.close();
}

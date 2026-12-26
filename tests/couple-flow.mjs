import { discoverThemes } from './e2e/lib/registries.mjs';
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
  slug, theme: 'exhibit', palette: '', published: true, groom: 'Nhật Minh', bride: 'Thanh Trúc', city: 'Huế',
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
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const width = Number(process.env.COUPLE_W) || 390;
  const mobile = { viewport: { width, height: width > 800 ? 900 : width === 320 ? 568 : 844 } };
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

  const click = name=>ownerPage.getByRole('button',{name:name==='Gửi'?/^(Lưu & gửi|Gửi)$/:name,exact:true}).click();
  const edit = async slug=>{
    await ownerPage.goto(BASE+'/tao-thiep/?sua='+slug,{waitUntil:'domcontentloaded'});
    await ownerPage.getByRole('navigation',{name:'Công cụ chỉnh thiệp'}).waitFor();
  };
  async function update(confirm='Cập nhật thiệp'){
    await click('Lưu thay đổi');
    await click(confirm);
    await ownerPage.waitForURL('**/quan-ly/');
  }
  ownerPage.setDefaultTimeout(10000);
  await step('tạo thiệp bằng giao diện: chọn mẫu, điền thông tin, địa chỉ tự gợi ý', async () => {
    await ownerPage.goto(BASE + '/');
    await ownerPage.getByRole('button', { name: /^Xem tất cả \(/ }).click();
    await ownerPage.getByRole('button', { name: 'Thu gọn theo trang' }).waitFor();
    const demos = await ownerPage.locator('a[href^="/demo/"]').evaluateAll(links => [...new Set(links.map(link => link.pathname.split('/')[2]))].sort());
    const registry = await discoverThemes();
    const source = (await import('node:fs')).readFileSync(join(WEB,'src/lib/themes.ts'),'utf8');
    const archived = new Set(JSON.parse(source.match(/archivedThemeIds = new Set\((\[[^\]]+\])/)[1].replace(/,\s*\]/,']')));
    assert.deepEqual(demos, registry.map(theme=>theme.id).filter(id=>!archived.has(id)).sort());
    for (const id of archived) {
      const preview = await owner.request.post(BASE + '/api/xem-thu/', {
        headers: json, data: form('xem-thu', { theme: id, letter: 'Cùng ngồi lại bên nhau.\nHẹn gặp nhé!', groom: 'Quang Vinh', bride: 'Hồng Nga' }),
      });
      assert.equal(preview.status(), 200);
      const markup = await preview.text();
      if (id==='thu-tay') assert.ok(markup.includes('Cùng ngồi lại bên nhau.'));
      assert.ok(markup.includes('theme-' + id) && markup.includes('Quang Vinh') && markup.includes('Hồng Nga'));
      assert.ok(markup.includes('"apiUrl":""') && markup.includes('"slug":"xem-thu"'));
    }
    await ownerPage.goto(BASE+'/tao-thiep/?mau=stitch&ngay=2027-10-24');
    await click('Thiết kế');
    const search=ownerPage.getByPlaceholder('Tìm mẫu thiệp...');
    const choices=ownerPage.locator('[role=dialog] button:has(img)');
    await search.fill('gio-lanh');
    assert.equal(await choices.count(),0);
    await search.fill('exhibit');
    await choices.first().click();
    await ownerPage.waitForFunction(()=>JSON.parse(localStorage.getItem('sayhello:nhap-thiep'))?.theme==='exhibit');
    await ownerPage.keyboard.press('Escape');
    await ownerPage.getByRole('button',{name:/Hoàn thiện nhanh/}).click();
    await ownerPage.getByLabel('Chú rể',{exact:true}).fill('Nhật Minh');
    await ownerPage.getByLabel('Cô dâu',{exact:true}).fill('Thanh Trúc');
    await ownerPage.getByPlaceholder('Địa điểm',{exact:true}).fill('Nhà hàng Bên Sông');
    await click('Xong');
    await click('Nội dung');
    await ownerPage.locator('input[value="Lễ thành hôn"]').first().fill('Tiệc cưới');
    await click('Đóng');
    await click('Gửi');
    assert.equal(await ownerPage.inputValue('#st-slug'), 'nhat-minh-thanh-truc');
    await ownerPage.getByText('Sổ lưu bút công khai',{exact:true}).click();
    await shot(ownerPage, 'tao-thiep');
    await click('Lưu & tạo đường dẫn');
    await ownerPage.waitForURL('**/quan-ly/');
    await ownerPage.getByText('Nhật Minh & Thanh Trúc').waitFor();
    await shot(ownerPage, 'quan-ly');
    const [row] = await rows("select slug, theme, published, accepting, content->'groom'->>'short' as groom from public.invitations where owner_id is not null");
    assert.equal((await rows("select content->'events'->0->>'lunar' as lunar from public.invitations where slug='nhat-minh-thanh-truc'"))[0].lunar,'Nhằm ngày 25 tháng 9 năm Đinh Mùi');
    assert.deepEqual(row, { slug: 'nhat-minh-thanh-truc', theme: 'exhibit', published: true, accepting: true, groom: 'Nhật Minh' });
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

  await step('trường tuỳ chọn nhập qua giao diện hiện đủ trên thiệp; 13 mẫu cũ không tràn ngang ở 320px', async () => {
    const details = form('thiep-moi');
    details.events[0].lunar='Nhằm ngày 6 tháng 2 năm Đinh Mùi';
    const seeded = await owner.request.put(BASE+'/api/cua-toi/thiep/thiep-moi/',{headers:json,data:details});
    assert.equal(seeded.status(),200,await seeded.text());
    await edit('thiep-moi');
    await click('Nội dung');
    await ownerPage.getByLabel('Chú rể',{exact:true}).fill('Gia Bảo');
    await ownerPage.getByLabel('Cô dâu',{exact:true}).fill('Khánh Vy');
    await ownerPage.getByText('Thông tin thêm (khách thử, họ tên)').click();
    await ownerPage.getByPlaceholder('Họ tên đầy đủ chú rể').fill('Phạm Nguyễn Hoàng Gia Bảo');
    await ownerPage.getByPlaceholder('Họ tên đầy đủ cô dâu').fill('Nguyễn Thị Ngọc Khánh Vy');
    await click('Đổi thứ tự tên');
    const wording = ownerPage.locator('details').filter({hasText:'Lời mời và xưng hô'});
    await wording.locator('summary').click();
    await wording.getByRole('combobox',{name:'Giọng văn'}).click();
    await ownerPage.getByRole('option',{name:'Thân mật',exact:true}).click();
    await wording.getByLabel('Lời mời xác nhận').fill('Bạn báo sớm giúp hai đứa mình nhé.');
    await wording.getByLabel('Lời cảm ơn').fill('Cảm ơn cả nhà đã thương hai đứa mình.');
    await ownerPage.locator('summary').filter({hasText:'Nhà trai'}).click();
    await ownerPage.getByLabel('Tên ông · Nhà trai').fill('Phạm Quang Huy');
    await ownerPage.locator('summary').filter({hasText:'Nhà gái'}).click();
    await ownerPage.getByLabel('Tên bà · Nhà gái').fill('Đỗ Thị Lan');
    await ownerPage.getByLabel('Địa chỉ · Nhà gái').fill('Thôn Tây, Xã Nam Sách, Tỉnh Hải Dương');
    await shot(ownerPage,'tao-thiep-day-du');
    assert.ok(await ownerPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await click('Đóng');
    await click('Thêm');
    await click('Nhạc & cách xưng hô');
    await ownerPage.getByRole('combobox',{name:'Nhạc nền'}).click();
    await ownerPage.getByRole('option',{name:'Hộp nhạc',exact:true}).click();
    await click('Đóng');
    await click('Gửi');
    await update();
    await edit('thiep-moi');
    await click('Nội dung');
    assert.equal(await ownerPage.getByPlaceholder('Họ tên đầy đủ chú rể').inputValue(),'Phạm Nguyễn Hoàng Gia Bảo');
    // Model existing records on retired themes. Owners cannot create or switch to them.
    const legacy = theme=>db.query("update public.invitations set theme=$1 where slug='thiep-moi'",[theme]);
    const [{ content }] = await rows("select content from public.invitations where slug = 'thiep-moi'");
    assert.equal(content.order,'bride-first');
    assert.equal(content.music,'hop-nhac');
    assert.equal(content.voice,'than-mat');
    assert.equal(content.texts.rsvpLead,'Bạn báo sớm giúp hai đứa mình nhé.');
    assert.equal(await ownerPage.getByLabel('Tên bà · Nhà gái').inputValue(),'Đỗ Thị Lan');
    const guest = await browser.newContext({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    const page = await guest.newPage();
    for (const theme of ['trang-nga', 'da-yen', 'dam-sen-v2', 'gio-lanh-standard', 'son-mai-vip', 'hong-thiep', 'linh-lan', 'tap-chi-cuoi', 'thu-tay', 'mam-qua', 'phong-thu', 'gio-lanh', 'bien-som']) {
      await legacy(theme);
      const saved = await owner.request.put(`${BASE}/api/cua-toi/thiep/thiep-moi/`, {
        headers: json,
        data: { ...form('thiep-moi', { theme, groom: content.groom.short, bride: content.bride.short }), groomFull: content.groom.full, brideFull: content.bride.full, order: content.order, families: content.families, events: content.events.map(e => ({ ...e, arrival: "Qua lối gỗ bên phải.", date: e.date.slice(0, 16) })), voice: content.voice, music: content.music, ...content.texts, letter: "Mình còn nhớ hôm ấy.\nHẹn nhau ở Huế nhé!" },
      });
      assert.equal(saved.status(), 200, await saved.text());
      const stored=(await (await owner.request.get(BASE+'/api/cua-toi/thiep/thiep-moi/')).json()).item;
      if (theme==='bien-som') assert.equal(stored.content.events[0].arrival,'Qua lối gỗ bên phải.');
      if (theme==='thu-tay') assert.ok(stored.content.texts.letter.includes('Mình còn nhớ hôm ấy.'));
      await page.goto(BASE + '/t/thiep-moi/?open=1');
      await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
      assert.ok(await page.locator('body.theme-' + theme).count(), theme);
      const text = await page.evaluate(() => document.body.textContent);
      assert.equal(text.includes('Qua lối gỗ bên phải.'), theme === 'bien-som');
      assert.equal(text.includes('Mình còn nhớ hôm ấy.'), theme === 'thu-tay');
      for (const part of ['Phạm Nguyễn Hoàng Gia Bảo', 'Nguyễn Thị Ngọc Khánh Vy', 'Đỗ Thị Lan', 'Nhằm ngày 6 tháng 2 năm Đinh Mùi', 'Cảm ơn cả nhà đã thương hai đứa mình.', 'Tên của bạn']) assert.ok(text.includes(part), `${theme}: thiếu ${part}`);
      assert.equal(await page.getAttribute('#sh-audio', 'src'), '/assets/music/hop-nhac.mp3', theme);
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 20)); } });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 320, `${theme}: tràn ngang`);
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `day-du-${theme}.png`), fullPage: true });
      // thiệp báo hỷ của cặp đôi: cùng mẫu và tên, chỉ ghi lễ thành hôn, không hồi âm và mừng cưới
      const baoHy = await guest.request.get(`${BASE}/t/thiep-moi/bao-hy/`);
      assert.equal(baoHy.status(), 200, theme);
      const trang = await baoHy.text();
      assert.doesNotMatch(trang, /Mình còn nhớ hôm ấy/);
      assert.match(trang, /Nguyễn Thị Ngọc Khánh Vy/, theme);
      const lo = /data-sh="(rsvp|qr|copy)"|Xác nhận tham dự|Nhà hàng Bên Sông/.exec(trang);
      assert.equal(lo, null, `${theme}: ${lo && trang.slice(lo.index - 300, lo.index + 100)}`);
      assert.match(trang, /\/t\/thiep-moi\/anh\/\?loai=bao-hy/, theme);
      assert.equal((await guest.request.get(`${BASE}/t/thiep-moi/anh/?loai=bao-hy`)).status(), 200, theme);
      await page.goto(`${BASE}/t/thiep-moi/bao-hy/?open=1`);
      await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 320, `${theme}: thiệp báo hỷ tràn ngang`);
    }

    // thiệp ăn hỏi và cảm ơn: ăn hỏi chỉ mở khi cặp đôi khai buổi lễ ăn hỏi
    const luu = async (theme, events) => {
      await legacy(theme);
      const saved = await owner.request.put(`${BASE}/api/cua-toi/thiep/thiep-moi/`, {
        headers: json,
        data: { ...form('thiep-moi', { theme, groom: content.groom.short, bride: content.bride.short }), events: events.map(e => ({ ...e, date: e.date.slice(0, 16) })) },
      });
      assert.equal(saved.status(), 200, await saved.text());
    };
    const anHoi = { title: 'Lễ ăn hỏi', date: '2027-02-01T09:00', venue: 'Tư gia nhà gái', address: 'Huế' };
    const trangThai = async path => (await guest.request.get(`${BASE}/t/thiep-moi/${path}`)).status();
    for (const theme of ['da-yen', 'dam-sen-v2', 'gio-lanh-standard', 'son-mai-vip', 'hong-thiep', 'linh-lan', 'tap-chi-cuoi', 'thu-tay', 'mam-qua', 'phong-thu', 'gio-lanh', 'bien-som']) {
      await luu(theme, content.events);
      assert.equal(await trangThai('an-hoi/'), 404, `${theme}: chưa khai lễ ăn hỏi`);
      await luu(theme, [anHoi, ...content.events.map((e, i) => ({ ...e, main: i === 0 }))].slice(0, 4));
      for (const kind of ['an-hoi', 'cam-on']) {
        const res = await guest.request.get(`${BASE}/t/thiep-moi/${kind}/`);
        assert.equal(res.status(), 200, `${theme} ${kind}`);
        const trang = await res.text();
        assert.match(trang, new RegExp(`data-loai="${kind}"`), theme);
        assert.doesNotMatch(trang, /data-sh="(rsvp|qr)"/, `${theme} ${kind}`);
        assert.equal(await trangThai(`anh/?loai=${kind}`), 200, `${theme} ${kind}: ảnh xem trước`);
        await page.goto(`${BASE}/t/thiep-moi/${kind}/?open=1`);
        await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 320, `${theme} ${kind}: tràn ngang`);
      }
    }
    await guest.close();
  });

  await step('khách mở /t/<slug>/, thiệp mang tên cặp đôi và nhận hồi âm vào đúng thiệp', async () => {
    const guest = await browser.newContext(mobile);
    const html = await (await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/`)).text();
    assert.match(html, /Nhật Minh/);
    assert.doesNotMatch(html, /Đoàn Quang Hải/); // tên người thân của thiệp mẫu không lọt vào
    assert.match(html, /"apiUrl":"\/api\/thiep"/);
    assert.match(html, /"slug":"nhat-minh-thanh-truc"/);
    assert.doesNotMatch(html, /<b>x/); // HTML người dùng nhập được escape
    // ảnh xem trước khi gửi link: PNG dựng riêng cho thiệp, thiệp không có thì 404
    assert.match(html, /<meta property="og:image" content="[^"]+\/t\/nhat-minh-thanh-truc\/anh\/\?v=[a-f0-9]{16}">/);
    const anh = await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/anh/`);
    assert.equal(anh.status(), 200);
    assert.equal(anh.headers()['content-type'], 'image/png');
    const png = await anh.body();
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    if (SHOTS) (await import('node:fs')).writeFileSync(join(SHOTS, 'anh-xem-truoc.png'), png);
    assert.equal((await guest.request.get(`${BASE}/t/khong-co-thiep/anh/`)).status(), 404);
    const page = await guest.newPage();
    await page.goto(`${BASE}/t/nhat-minh-thanh-truc/?k=${encodeURIComponent('Cô Hoa')}`);
    await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
    await shot(page, 'thiep-bia');
    await page.evaluate(() => window.__sayhello.open());
    const rsvp = page.locator('.sh-scene form[data-sh="rsvp"]').first();
    await rsvp.locator('[name="name"]').fill('Cô Hoa');
    await rsvp.locator('label:has([name=attend][value="Có"])').click();
    await rsvp.locator('[type="submit"]').click();
    await rsvp.and(page.locator('.is-sent')).waitFor();
    assert.equal((await rows("select count(*)::int as n from public.rsvps r join public.invitations i on i.id = r.invitation_id where i.slug = 'nhat-minh-thanh-truc' and r.name = 'Cô Hoa'"))[0].n, 1);
    const wish = await guest.request.post(`${BASE}/api/thiep/nhat-minh-thanh-truc/`, { headers: json, data: { type: 'wish', name: 'Anh Nam', message: 'Chúc hai bạn hạnh phúc' } });
    assert.equal(wish.status(), 200);
    assert.deepEqual((await (await guest.request.get(`${BASE}/api/thiep/nhat-minh-thanh-truc/`)).json()).wishes.map(w => w.name), []);
    // thiệp này mới có buổi tiệc nên chưa có thiệp báo hỷ; giờ tiệc không lộ ra
    const chiTiec = await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/bao-hy/`);
    assert.equal(chiTiec.status(), 404);
    assert.match(await chiTiec.text(), /cần một buổi lễ thành hôn/);
    assert.equal((await guest.request.get(`${BASE}/t/nhat-minh-thanh-truc/anh/?loai=bao-hy`)).status(), 404);
    assert.equal((await guest.request.get(`${BASE}/t/khong-co-thiep/bao-hy/`)).status(), 404);
    await guest.close();
  });

  await step('/quan-ly liệt kê thiệp kèm số hồi âm và lời chúc', async () => {
    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.getByText('1 xác nhận · 1 lời chúc').waitFor();
    assert.equal(await ownerPage.getByText('Đã công khai').count(), 2);
  });

  await step('chủ thiệp xem khách: số liệu, tìm và lọc, ẩn/hiện lời chúc, tải CSV', async () => {
    const slug = 'nhat-minh-thanh-truc', pub = `${BASE}/api/thiep/${slug}/`;
    const guest = await browser.newContext();
    const send = data => guest.request.post(pub, { headers: json, data });
    assert.equal((await send({ type: 'rsvp', gid: 'k-lan', name: '=HYPERLINK("http://x.vn")', attend: 'Có', guests: 3, side: 'Nhà gái', events: 'Tiệc cưới', note: '@nhóm, "ăn chay"\nbàn 2', wish: 'Mừng hai con' })).status(), 200);
    assert.equal((await send({ type: 'rsvp', gid: 'k-binh', name: 'Anh Bình', attend: 'Không', guests: 0, side: '', events: '', note: '', wish: '' })).status(), 200);
    await db.exec(`update public.invitations set content=content||'{"guestbook":true}' where slug='nhat-minh-thanh-truc'`);
    assert.equal((await send({ type: 'wish', consent: true, name: '<i>Bạn cũ</i>', message: 'Trăm năm hạnh phúc' })).status(), 200);

    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.getByText('3 xác nhận · 3 lời chúc').waitFor();
    await ownerPage.locator(`a[href="/quan-ly/${slug}/"]`).click();
    await ownerPage.waitForURL(`**/quan-ly/${slug}/`);
    const stat = async name => Number(await ownerPage.locator('dt', { hasText: name }).locator('xpath=preceding-sibling::dd').innerText());
    await ownerPage.getByText('Tổng khách dự kiến').waitFor();
    await ownerPage.getByText('Tuỳ chọn thêm: lời mời ăn hỏi, lời cảm ơn sau cưới').waitFor();
    assert.deepEqual([await stat('Người xác nhận đến'), await stat('Người từ chối'), await stat('Tổng khách dự kiến'), await stat('Lời chúc')], [2, 1, 4, 3]);
    await ownerPage.locator(width >= 768 ? '[data-view=table]' : '[data-view=cards]').waitFor();
    const tableVisible = await ownerPage.locator('[data-view=table]').isVisible();
    assert.equal(tableVisible, width >= 768);
    assert.equal(await ownerPage.locator('[data-view=cards]').isVisible(), width < 768);
    const names = ownerPage.locator(tableVisible ? '[data-view=table] tbody th' : '[data-view=cards] b');
    assert.equal(await names.count(), 3);
    await shot(ownerPage, 'khach');
    await ownerPage.getByRole('searchbox', { name: 'Tìm theo tên khách' }).fill('binh');
    assert.deepEqual(await names.allInnerTexts(), ['Anh Bình']);
    await ownerPage.getByRole('searchbox', { name: 'Tìm theo tên khách' }).fill('');
    await ownerPage.getByRole('button', { name: 'Không đến', exact: true }).click();
    assert.equal(await names.count(), 1);
    await ownerPage.getByRole('button', { name: 'Đến', exact: true }).click();
    assert.equal(await names.count(), 2);
    assert.equal(await ownerPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    assert.equal(await ownerPage.locator('b', { hasText: '<i>Bạn cũ</i>' }).count(), 1); // HTML hiện nguyên chữ, không được dựng

    // link riêng và mã QR cho từng khách: bỏ dòng trống và tên trùng, tải lại vẫn còn danh sách
    await ownerPage.getByRole('button',{name:/^Danh sách khách mời/}).click();
    await ownerPage.fill('#share-names', ['Cô Hoa', '', '  Gia đình   anh Nam ', 'Cô Hoa'].join(String.fromCharCode(10)));
    await ownerPage.getByRole('button', { name: 'Lưu danh sách', exact: true }).click();
    await ownerPage.getByText('Danh sách đã đồng bộ.', { exact: true }).waitFor();
    const links = ownerPage.getByRole('list', { name: 'Link riêng từng khách' }).getByRole('listitem');
    assert.equal(await links.count(), 2);
    assert.equal(await links.nth(1).getByRole('link', { name: 'Xem thử' }).getAttribute('href'), `${BASE}/t/${slug}/?k=${encodeURIComponent('Gia đình anh Nam')}`);
    await links.nth(0).getByRole('button', { name: 'Mã QR' }).click();
    const qr = ownerPage.getByRole('img', { name: 'Mã QR thiệp gửi Cô Hoa' });
    await qr.waitFor();
    assert.ok(await qr.evaluate(img => img.decode().then(() => img.naturalWidth > 0)));
    assert.equal(await ownerPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await shot(ownerPage, 'gui-thiep');
    await ownerPage.reload();
    await ownerPage.getByRole('button',{name:/^Danh sách khách mời/}).click();
    await links.nth(1).waitFor();

    // khách chưa hồi âm: ghép theo tên, lọc được, in tờ mã QR cho đúng nhóm đang xem
    await ownerPage.fill('#share-names', ['Cô Hoa', 'anh  bình', 'Bác Tư'].join(String.fromCharCode(10)));
    await ownerPage.getByRole('button', { name: 'Lưu danh sách', exact: true }).click();
    await ownerPage.getByText('Danh sách đã đồng bộ.', { exact: true }).waitFor();
    await ownerPage.getByText('3 khách · 2 đã hồi âm').waitFor();
    await ownerPage.getByRole('button', { name: 'Chỉ khách chưa hồi âm' }).click();
    assert.equal(await links.count(), 1);
    assert.equal(await links.nth(0).getByRole('button', { name: 'Chép lời nhắc' }).count(), 1);
    const [sheet] = await Promise.all([ownerPage.waitForEvent('popup'), ownerPage.getByRole('button', { name: 'In tờ mã QR' }).click()]);
    await sheet.locator('figure').first().waitFor();
    assert.deepEqual(await sheet.locator('figure b').allTextContents(), ['Bác Tư']);
    assert.ok(await sheet.locator('img').first().evaluate(img => img.decode().then(() => img.naturalWidth > 0)));
    await sheet.close();
    await ownerPage.getByRole('button', { name: 'Xem tất cả khách' }).click();

    // ẩn một lời chúc: khách không thấy nữa, chủ vẫn thấy và hiện lại được
    const publicNames = async () => (await (await guest.request.get(pub)).json()).wishes.map(w => w.name);
    assert.deepEqual(await publicNames(), []);
    await ownerPage.getByRole('button', { name: 'Duyệt lời chúc của <i>Bạn cũ</i>' }).click();
    await ownerPage.getByRole('button', { name: 'Ẩn lời chúc của <i>Bạn cũ</i>' }).click();
    await ownerPage.getByText('Chưa công khai').waitFor();
    await shot(ownerPage, 'khach-an');
    assert.deepEqual(await publicNames(), []);
    await ownerPage.reload();
    await ownerPage.getByText('Chưa công khai').waitFor();
    await ownerPage.getByRole('button', { name: 'Duyệt lời chúc của <i>Bạn cũ</i>' }).click();
    await ownerPage.getByText('Chưa công khai').waitFor({ state: 'detached' });
    assert.deepEqual(await publicNames(), ['<i>Bạn cũ</i>']);

    // CSV
    const csvResponse = await owner.request.get(`${BASE}/api/cua-toi/thiep/${slug}/hoi-am/`);
    assert.equal(csvResponse.status(), 200);
    assert.match(csvResponse.headers()['content-type'], /text\/csv; charset=utf-8/);
    assert.match(csvResponse.headers()['content-disposition'], /attachment; filename="hoi-am-nhat-minh-thanh-truc\.csv"/);
    const bytes = await csvResponse.body();
    assert.deepEqual([...bytes.subarray(0, 3)], [0xEF, 0xBB, 0xBF]);
    const csv = bytes.toString('utf8');
    assert.ok(csv.startsWith('﻿Tên,Tham dự,Số người,Buổi dự,Nhóm khách,Ghi chú,Thời gian gửi\r\n'));
    assert.ok(csv.includes(`"'=HYPERLINK(""http://x.vn"")",Đến,3,Tiệc cưới,Nhà gái,"'@nhóm, ""ăn chay"" bàn 2",`), csv);
    assert.ok(csv.includes('Anh Bình,Không đến,0,,,,'), csv);
    assert.equal((await ownerPage.request.get(`${BASE}/api/cua-toi/thiep/${slug}/hoi-am/`)).status(), 200);
    await guest.close();
  });

  await step('người khác và người chưa đăng nhập không xem hay ẩn được khách của thiệp', async () => {
    const slug = 'nhat-minh-thanh-truc', api = `${BASE}/api/cua-toi/thiep/${slug}`;
    const [{ id }] = await rows(`select w.id from public.wishes w join public.invitations i on i.id = w.invitation_id where i.slug = '${slug}' limit 1`);
    const other = await browser.newContext(mobile);
    const otherPage = await login(other, 'nguoi-la@thu.vn');
    for (const path of ['khach', 'hoi-am']) assert.equal((await other.request.get(`${api}/${path}/`)).status(), 404, path);
    assert.equal((await other.request.post(`${api}/loi-chuc/`, { headers: json, data: { id, hidden: true } })).status(), 404);
    await otherPage.goto(`${BASE}/quan-ly/${slug}/`);
    await otherPage.getByRole('alert').getByText('Không có thiệp này').waitFor();
    assert.equal((await rows(`select count(*)::int as n from public.wishes where not hidden`))[0].n, 1);
    const anon = await browser.newContext();
    assert.equal((await anon.request.get(`${api}/khach/`)).status(), 401);
    assert.equal((await anon.request.get(`${api}/hoi-am/`)).status(), 401);
    assert.equal((await anon.request.post(`${api}/loi-chuc/`, { headers: json, data: { id, hidden: true } })).status(), 401);
    // chủ thiệp: sai Origin, sai dữ liệu
    assert.equal((await owner.request.post(`${api}/loi-chuc/`, { headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, data: { id, hidden: true } })).status(), 403);
    for (const data of [{ id: 'x', hidden: true }, { id, hidden: 'có' }, { id: -1, hidden: true }, {}]) assert.equal((await owner.request.post(`${api}/loi-chuc/`, { headers: json, data })).status(), 400, JSON.stringify(data));
    assert.equal((await owner.request.get(`${BASE}/api/cua-toi/thiep/khong-co-dau/khach/`)).status(), 404);
    await other.close();
    await anon.close();
  });

  await step('sửa thiệp: đổi tên và ẩn thì khách thấy 404, chỉ chủ xem thử được', async () => {
    await edit('nhat-minh-thanh-truc');
    await click('Nội dung');
    await ownerPage.getByLabel('Chú rể',{exact:true}).fill('Quốc Bảo');
    await click('Đóng');
    await click('Gửi');
    assert.equal(await ownerPage.locator('#st-slug').isEditable(),false);
    assert.ok(await ownerPage.getByRole('switch',{name:/Nhận hồi âm/}).isChecked());
    await ownerPage.getByText('Mở công khai cho khách xem').click();
    await update('Chuyển sang riêng tư');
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

  await step('khoá nhận hồi âm: thiệp vẫn mở được, form báo đã ngừng, trang mở sẵn từ trước cũng biết', async () => {
    const slug = 'thiep-moi', pub = `${BASE}/api/thiep/${slug}/`;
    const guest = await browser.newContext(mobile);
    const stale = await guest.newPage(); // mở trước khi chủ khoá
    await stale.goto(`${BASE}/t/${slug}/?open=1`);
    await stale.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));

    await edit(slug);
    await click('Gửi');
    await ownerPage.getByText('Nhận hồi âm và lời chúc',{exact:true}).click();
    await update();
    await ownerPage.getByText('Đã khoá hồi âm').waitFor();
    const [row] = await rows(`select published, accepting from public.invitations where slug = '${slug}'`);
    assert.deepEqual(row, { published: true, accepting: false });
    assert.equal((await guest.request.post(pub, { headers: json, data: { type: 'wish', name: 'A', message: 'B' } })).status(), 403);

    const early = stale.locator('.sh-scene form[data-sh="rsvp"]').first();
    await early.locator('[name="name"]').fill('Khách muộn');
    await early.locator('label:has([name=attend][value="Có"])').click();
    await early.locator('[type="submit"]').click();
    await early.locator('.sh-closed').waitFor();
    assert.equal(await early.locator('[type="submit"]').isVisible(), false);

    const page = await guest.newPage();
    await page.goto(`${BASE}/t/${slug}/?open=1`);
    await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'));
    for (const kind of ['rsvp', 'wish']) {
      const closed = page.locator(`.sh-scene form[data-sh="${kind}"]`).first();
      await closed.locator('.sh-closed').scrollIntoViewIfNeeded();
      assert.equal(await closed.locator('.sh-closed').innerText(), 'Thiệp đã ngừng nhận hồi âm mới.');
      assert.equal(await closed.locator('input, select, textarea, button').filter({ visible: true }).count(), 0, kind);
      if (SHOTS) await closed.screenshot({ path: join(SHOTS, `khoa-${kind}.png`) });
    }
    assert.ok(await page.locator('a', { hasText: 'Chỉ đường' }).count());
    assert.ok(await page.locator('img[data-sh="qr"]').count());
    await guest.close();
  });

  await step('xoá vĩnh viễn lời chúc cần xác nhận hai bước; người khác không xoá được', async () => {
    const slug = 'nhat-minh-thanh-truc', api = `${BASE}/api/cua-toi/thiep/${slug}/loi-chuc/`;
    const count = async () => (await rows(`select count(*)::int as n from public.wishes w join public.invitations i on i.id = w.invitation_id where i.slug = '${slug}'`))[0].n;
    const [{ id }] = await rows(`select id from public.wishes where name = 'Anh Nam'`);
    const before = await count();
    const other = await browser.newContext();
    await (await login(other, 'xoa-trom@thu.vn')).close();
    assert.equal((await other.request.delete(api, { headers: json, data: { id } })).status(), 404);
    assert.equal((await owner.request.delete(api, { headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, data: { id } })).status(), 403);
    assert.equal((await owner.request.delete(api, { headers: json, data: { id: 'x' } })).status(), 400);
    await other.close();

    await ownerPage.goto(`${BASE}/quan-ly/${slug}/`);
    await ownerPage.getByRole('button', { name: 'Xoá vĩnh viễn lời chúc của Anh Nam' }).click();
    await shot(ownerPage, 'xoa-loi-chuc');
    await ownerPage.getByRole('button', { name: 'Giữ lại' }).click();
    assert.equal(await count(), before);
    await ownerPage.getByRole('button', { name: 'Xoá vĩnh viễn lời chúc của Anh Nam' }).click();
    await ownerPage.getByRole('button', { name: 'Xác nhận xoá lời chúc của Anh Nam' }).click();
    await ownerPage.getByRole('button', { name: 'Xoá vĩnh viễn lời chúc của Anh Nam' }).waitFor({ state: 'detached' });
    await ownerPage.getByRole('button', { name: 'Xác nhận xoá lời chúc của Anh Nam' }).waitFor({ state: 'detached' });
    assert.equal(await count(), before - 1);
  });

  await step('mỗi người tạo tối đa 5 thiệp', async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers: json, data: form(`them-${i}`, { published: false }) })).status());
    assert.deepEqual(results, [201, 201, 201, 403, 403]); // đã có 2 thiệp ở các bước trước
  });

  await step('xoá thiệp: gõ đúng địa chỉ mới xoá được, hạn mức được trả lại', async () => {
    const slug = 'them-0', api = `${BASE}/api/cua-toi/thiep/${slug}/`;
    const del = (context, data, headers = json) => context.request.delete(api, { headers, data });
    assert.equal((await del(owner, { confirm: 'sai' })).status(), 400);
    assert.equal((await del(owner, { confirm: slug }, { 'Content-Type': 'application/json', Origin: 'https://evil.example' })).status(), 403);
    const other = await browser.newContext();
    assert.equal((await del(other, { confirm: slug })).status(), 401);
    await (await login(other, 'xoa-ho@thu.vn')).close();
    assert.equal((await del(other, { confirm: slug })).status(), 404);
    await other.close();

    await ownerPage.goto(`${BASE}/quan-ly/`);
    await ownerPage.getByText('Bạn đã tạo đủ 5 thiệp').waitFor();
    const item = ownerPage.locator('li', { hasText: `/t/${slug}/` });
    await item.getByRole('button', { name: 'Xoá thiệp' }).click();
    const dialog = ownerPage.getByRole('dialog');
    const confirm = dialog.getByRole('button', { name: 'Xoá vĩnh viễn' });
    assert.ok(await confirm.isDisabled());
    await dialog.getByRole('textbox').fill('them');
    assert.ok(await confirm.isDisabled());
    if (SHOTS) await ownerPage.screenshot({ path: join(SHOTS, `xoa-thiep-${width}.png`) });
    await dialog.getByRole('textbox').fill(slug);
    await confirm.click();
    await item.waitFor({ state: 'detached' });
    await ownerPage.getByText('+ Tạo thêm thiệp').waitFor();
    assert.equal((await rows(`select count(*)::int as n from public.invitations where slug = '${slug}'`))[0].n, 0);
    assert.equal((await owner.request.post(`${BASE}/api/cua-toi/thiep/`, { headers: json, data: form('thay-the', { published: false }) })).status(), 201);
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

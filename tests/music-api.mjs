import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createLocalDb, startGateway, LOCAL_KEY } from '../supabase/local.mjs';
const WEB = join(process.cwd(), 'apps/web');
const NEXT = createRequire(join(WEB, 'package.json')).resolve('next/dist/bin/next');
const BASE = 'http://127.0.0.1:3378';
const headers = { Origin: BASE, 'Content-Type': 'application/json' };
const db = await createLocalDb();
const gateway = await startGateway(db, 0);
const child = spawn(process.execPath, [NEXT, 'start', '-p', '3378'], { cwd: WEB, stdio: ['ignore', 'ignore', 'pipe'], env: {
  ...process.env, SUPABASE_URL: `http://127.0.0.1:${gateway.address().port}`, SUPABASE_SECRET_KEY: LOCAL_KEY,
  SUPABASE_PUBLISHABLE_KEY: '', SITE_URL: '', PRICE_PER_INVITE: '299000', PRICE_PER_PREMIUM_INVITE: '499000', PRICE_PER_SIGNATURE_INVITE: '799000',
  BG_REMOVE_PROVIDER: 'mock',
  PAYMENT_BANK_CODE: 'VCB', PAYMENT_ACCOUNT_NUMBER: '0000000000', PAYMENT_ACCOUNT_NAME: 'TEST',
} });
let browser, log = '';
child.stderr.on('data', s => { log += s; });
const step = async (name, fn) => { await fn(); console.log(`✓ ${name}`); };
const form = (theme = 'da-yen', published = false) => ({ slug: 'anh-rieng', theme, palette: '', groom: 'Minh', bride: 'Trúc', published,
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
  await step('nhạc MP3 riêng, công khai, tua và gỡ', async () => {
    const id = crypto.randomUUID();
    const api = BASE+'/api/cua-toi/thiep/anh-rieng/';
    const path = 'nhac/'+id+'/';
    const url = BASE+'/api/thiep/anh-rieng/'+path;
    const frame = Buffer.alloc(417);
    frame.set([255,251,144,0]);
    const data = Buffer.concat(Array(120).fill(frame));
    const upload = { headers: {Origin:BASE,'Content-Type':'audio/mpeg'}, data };
    const save = (published,music='upload-'+id) => owner.request.put(api,{
      headers, data:{...form('da-yen',published),music},
    });
    assert.equal((await other.request.post(api+path,upload)).status(),409);
    assert.equal((await owner.request.post(api+path,{...upload,data:Buffer.alloc(512)})).status(),415);
    assert.equal((await owner.request.post(api+path,upload)).status(),200);
    assert.equal((await owner.request.get(url)).status(),404);
    assert.equal((await save(false)).status(),200);
    assert.deepEqual(await (await owner.request.get(url)).body(),data);
    assert.equal((await guest.request.get(url)).status(),404);
    assert.equal((await save(true)).status(),200);
    const range = await guest.request.get(url,{headers:{Range:'bytes=401-501'}});
    assert.equal(range.status(),206);
    assert.deepEqual(await range.body(),data.subarray(401,502));
    assert.equal((await guest.request.get(url,{headers:{Range:'bytes=99999-'}})).status(),416);
    assert.equal((await save(false,'off')).status(),200);
    assert.equal((await owner.request.get(url)).status(),404);
  });
} catch (e) { console.error(log); throw e; }
finally { await browser?.close(); child.kill(); await new Promise(r => gateway.close(r)); await db.close(); }

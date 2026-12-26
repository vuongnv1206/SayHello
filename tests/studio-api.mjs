import sharp from 'sharp';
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
  await step('mẫu ẩn giữ thiệp cũ, không nhận thiệp mới hoặc đổi từ mẫu khác', async () => {
    const api = BASE + '/api/cua-toi/thiep/';
    for (const [id, available] of [['gio-lanh', false], ['tin-hy', true], ['vows', true]]) {
      const demo = await guest.request.get(BASE + '/demo/' + id + '/');
      assert.equal(demo.status(), 200);
      assert.equal((await demo.text()).includes('/demo-studio.js'), available, id);
    }
    const create = theme => owner.request.post(api, { headers, data: form(theme) });
    assert.equal((await create('da-yen')).status(), 400);
    assert.equal((await create('vows')).status(), 201);
    const update = () => owner.request.put(api + 'anh-rieng/', { headers, data: form('da-yen') });
    assert.equal((await update()).status(), 400);
    // Mô phỏng thiệp đã lưu trước khi Dạ Yến ngừng nhận đơn mới.
    await db.query("update public.invitations set theme='da-yen' where slug='anh-rieng'");
    assert.equal((await update()).status(), 200);
    const page = await owner.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(BASE + '/tao-thiep/?sua=anh-rieng', { waitUntil: 'domcontentloaded' });
    await page.locator('button[title*="Dạ Yến"]').waitFor();
    await page.goto(BASE + '/tao-thiep/?mau=gio-lanh', { waitUntil: 'domcontentloaded' });
    await page.getByRole('status').filter({ hasText: 'ngừng nhận thiệp mới' }).waitFor();
    await page.evaluate(() => localStorage.setItem('sayhello:nhap-thiep', JSON.stringify({
      theme: 'gio-lanh', groom: 'Minh', bride: 'Trúc', palette: 'son-tham',
    })));
    await page.goto(BASE + '/tao-thiep/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('status').filter({ hasText: 'xem lại Giờ Lành' }).waitFor();
    await page.waitForTimeout(800);
    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('sayhello:nhap-thiep')));
    assert.equal(draft.theme, 'gio-lanh');
    assert.equal(draft.palette, 'son-tham');
    assert.equal(draft.groom, 'Minh');
    await page.evaluate(() => localStorage.removeItem('sayhello:nhap-thiep'));
    await page.close();
  });
  await step('bản xem riêng, cập nhật nguyên tử, hết hạn và thu hồi cả ảnh', async()=>{
    const editor = crypto.randomUUID();
    const post = (data,key=editor) => guest.request.post(BASE+'/api/ban-xem/',{headers:{...headers,'X-Preview-Editor':key},data});
    const fields={...form('phong-thu'),accounts:[{bankCode:'VCB',number:'0012345678',name:'AN MAI'}],
      guest:'PrivateGuest',guestbook:true,studio:true,guestPreview:false,apiUrl:'/api/thiep',music:'upload-'+crypto.randomUUID()};
    const stage = await post({action:'stage',fields});
    assert.equal(stage.status(),200,await stage.text());
    const {id,version,sources}=await stage.json();
    assert.equal(sources.length,1);
    const url=BASE+'/xem/'+id+'/';
    const read=()=>guest.request.get(url);
    assert.equal((await read()).status(),404);
    assert.equal((await post({action:'commit',id,version})).status(),404);
    const endpoint=BASE+'/api/ban-xem/?id='+id+'&version='+version+'&slot=0';
    const silence = Buffer.alloc(417*80);
    for(let i=0;i<80;i++) silence.set([255,251,144,0],417*i);
    const upload = key=>guest.request.put(endpoint,{headers:{Origin:BASE,'Content-Type':'audio/mpeg','X-Preview-Editor':key},data:silence});
    assert.equal((await upload(crypto.randomUUID())).status(),404);
    assert.equal((await upload(editor)).status(),200);
    assert.equal((await post({action:'commit',id,version})).status(),200);
    const result=await read();
    assert.equal(result.status(),200);
    const html=await result.text();
    for (const value of [editor,'0012345678','PrivateGuest','sh-editor-targets','/tao-thiep/','img.vietqr.io','/api/thiep/']) assert.ok(!html.includes(value),value);
    assert.match(html,/"simulate":true/);
    assert.match(html,/"apiUrl":""/);
    assert.match(result.headers()['cache-control'],/no-store/);
    const audio = url+version+'/0/';
    const partial=await guest.request.get(audio,{headers:{Range:'bytes=0-1'}});
    assert.equal(partial.status(),206);
    assert.deepEqual(await partial.body(),silence.subarray(0,2));
    assert.equal((await post({action:'remove',id},crypto.randomUUID())).status(),404);
    assert.equal((await post({action:'stage',id,fields},crypto.randomUUID())).status(),404);
    const next=await (await post({action:'stage',id,fields:{...fields,music:'off',groom:'Đức'}})).json();
    assert.equal(await (await read()).text(),html);
    assert.equal((await post({action:'commit',id,version:next.version})).status(),200);
    assert.match(await (await read()).text(),/Đức/);
    assert.equal((await guest.request.get(audio)).status(),404);
    await db.query("update public.studio_previews set expires=now()-interval '1 minute' where id=$1",[id]);
    assert.equal((await read()).status(),404);

    const studio = await browser.newPage({viewport:{width:390,height:844}});
    studio.setDefaultTimeout(10000);
    await studio.addInitScript(draft=>{
      if(window===top && !localStorage.getItem('sayhello:nhap-thiep')) localStorage.setItem('sayhello:nhap-thiep',JSON.stringify(draft));
    },{...form('stitch'),events:[{title:'Lễ thành hôn',date:'2030-10-24T09:00',venue:'Tư gia',address:'Hà Nội'}]});
    const button = name=>studio.getByRole('button',{name,exact:true});
    await studio.goto(BASE+'/tao-thiep/');
    await button('Ảnh').click();
    const buffer=await sharp({create:{width:500,height:500,channels:3,background:'#00ff00'}}).png().toBuffer();
    await studio.getByLabel('Tải ảnh cưới nháp').setInputFiles({name:'test.png',mimeType:'image/png',buffer});
    await button('Ghim ảnh 1').waitFor();
    await button('Đóng').click();
    await button('Gửi').click();
    await button('Xem và tải ảnh thiệp').click();
    const pixel = async () => studio.getByAltText('Ảnh xem trước đường dẫn').evaluate(async img=>{
      await img.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0);
      return ctx.getImageData(100,100,1,1).data[0];
    });
    await button('Chỉ tải bản chữ').waitFor();
    assert.ok(await pixel()<20);
    await button('Chỉ tải bản chữ').click();
    await button('Dùng ảnh chính').waitFor();
    assert.ok(await pixel()>200);
    await studio.keyboard.press('Escape');
    await button('Xem thử').click();
    await button('Chia sẻ bản xem thử').click();
    await button('Tạo link và QR').click();
    const link=studio.getByRole('link',{name:'Mở bản xem'});
    await link.waitFor();
    const shared=await link.getAttribute('href');
    assert.ok(shared.startsWith(BASE+'/xem/'));
    const jsQR = createRequire(join(WEB,'package.json'))('jsqr');
    const pixels = await studio.getByAltText('QR xem thử trên điện thoại').evaluate(async img=>{
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=320;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0,320,320);
      return Array.from(ctx.getImageData(0,0,320,320).data);
    });
    assert.equal(jsQR(Uint8ClampedArray.from(pixels),320,320)?.data,shared);
    const mobile=await guest.newPage();
    await mobile.goto(shared);
    await mobile.waitForFunction(()=>window.__sayhello?.data.simulate);
    const image=mobile.locator('img[src*="/xem/"]').first();
    const src=await image.getAttribute('src');
    assert.equal((await guest.request.get(new URL(src,BASE).href)).headers()['content-type'],'image/webp');
    await mobile.evaluate(()=>window.__sayhello.backend.send({type:'wish',name:'Khách',message:'Không ghi'}));
    assert.equal((await db.query('select count(*)::int as n from public.wishes')).rows[0].n,0);
    await button('Thu hồi link').click();
    await button('Tạo link và QR').waitFor();
    assert.equal((await guest.request.get(shared)).status(),404);
    assert.equal((await guest.request.get(new URL(src,BASE).href)).status(),404);
    await mobile.close();
    await studio.close();

    const reverse = await browser.newPage({viewport:{width:390,height:844}});
    reverse.setDefaultTimeout(10000);
    await reverse.addInitScript(draft=>{
      if (window===top) localStorage.setItem('sayhello:nhap-thiep',JSON.stringify(draft));
    },{...form('hiyori-b'),palette:'blue'});
    await reverse.goto(BASE+'/tao-thiep/');
    const tap = name=>reverse.getByRole('button',{name,exact:true}).click();
    await tap('Ảnh');
    await reverse.getByLabel('Tải ảnh cưới nháp').setInputFiles({name:'cover.png',mimeType:'image/png',buffer});
    await reverse.getByRole('button',{name:'Ghim ảnh 1'}).waitFor();
    await tap('Đóng');
    await tap('Gửi');
    await tap('Xem và tải ảnh thiệp');
    const reds=await reverse.getByAltText('Ảnh xem trước đường dẫn').evaluate(async img=>{
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=1200;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      return [100,900].map(x=>ctx.getImageData(x,100,1,1).data[0]);
    });
    assert.ok(reds[0]>200 && reds[1]<20,JSON.stringify(reds));
    await reverse.close();
    console.log('PASS Hiyori blue draft photo on the right');
  });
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
    const imageUrl = BASE+'/t/anh-rieng/anh/';
    assert.equal((await guest.request.get(imageUrl+'?kho=doc')).status(),404);
    assert.equal((await save(true)).status(),200);
    const image = async (args) => {
      const result=await guest.request.post(BASE+'/api/xem-thu/anh/',{headers,data:{...form(),...args}});
      assert.equal(result.status(),200);
      assert.match(result.headers()['cache-control'],/no-store/);
      return result.body();
    };
    for(const portrait of [false,true]){
      const response = await guest.request.get(imageUrl+(portrait?'?kho=doc':''));
      assert.equal(response.status(),200);
      assert.equal(response.headers()['content-type'],'image/png');
      const bytes=await response.body();
      assert.equal(bytes.readUInt32BE(16),portrait?1080:1200);
      assert.equal(bytes.readUInt32BE(20),portrait?1350:630);
      assert.ok(bytes.equals(await image({portrait})), 'preview and public PNG should match');
    }
    const uploadPhoto=await owner.request.post(api+'anh/?slot=hero',{headers:{Origin:BASE,'Content-Type':'image/png'},
      data:await sharp({create:{width:500,height:500,channels:3,background:'#00ff00'}}).png().toBuffer()});
    assert.equal(uploadPhoto.status(),201,await uploadPhoto.text());
    const {photo}=await uploadPhoto.json();
    for(const query of ['','?kho=doc','?anh=an']){
      const result=await guest.request.get(imageUrl+query);
      assert.equal(result.status(),200);
      const [red]=await sharp(await result.body()).extract({left:100,top:100,width:1,height:1}).raw().toBuffer();
      assert.ok(query.includes('anh=an')?red>200:red<20);
    }
    const privateImage=await guest.request.post(BASE+'/api/xem-thu/anh/',{headers,data:{...form(),photoSlug:'anh-rieng'}});
    assert.equal(privateImage.status(),403);
    assert.equal((await owner.request.delete(api+'anh/',{headers,data:{slot:'hero',id:photo.id}})).status(),200);
    assert.equal((await guest.request.get(imageUrl)).headers()['x-share-photo'],'0');
    const bands = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="1600"><rect width="500" height="800" fill="red"/><rect y="800" width="500" height="800" fill="blue"/></svg>');
    const uploadBand=await owner.request.post(api+'anh/?slot=library',{headers:{Origin:BASE,'Content-Type':'image/png'},data:await sharp(bands).png().toBuffer()});
    assert.equal(uploadBand.status(),201);
    const band=(await uploadBand.json()).photo;
    let revision=0;
    for (const focus of [20,80,null]) {
      const patch=await owner.request.patch(api+'anh/',{headers,data:{theme:'da-yen',revision,
        data:{roles:{},order:focus?[band.id]:[],palette:'',focus:focus?{[band.id]:focus}:{}}}});
      assert.equal(patch.status(),200,await patch.text());
      revision=(await patch.json()).revision;
      const result=await guest.request.get(imageUrl+'?kho=doc');
      assert.equal(result.headers()['x-share-photo'],focus?'1':'0');
      if (focus) {
        const [red,,blue]=await sharp(await result.body()).extract({left:500,top:300,width:1,height:1}).raw().toBuffer();
        assert.equal(red>blue,focus===20);
      }
    }
    assert.equal((await owner.request.delete(api+'anh/',{headers,data:{slot:band.slot,id:band.id}})).status(),200);
    console.log('PASS personal cover, focus, hidden photo, text-only export, removal and owner gate');
    const palette = value=>image({theme:'hiyori-b',palette:value});
    assert.ok(!(await palette('rose')).equals(await palette('sage')));
    console.log('PASS public and draft PNG, case colors and private access');
    const range = await guest.request.get(url,{headers:{Range:'bytes=401-501'}});
    assert.equal(range.status(),206);
    assert.deepEqual(await range.body(),data.subarray(401,502));
    assert.equal((await guest.request.get(url,{headers:{Range:'bytes=99999-'}})).status(),416);
    assert.equal((await save(false,'off')).status(),200);
    assert.equal((await owner.request.get(url)).status(),404);
  });
  await step('sổ công khai cần đồng ý và duyệt, tắt là ngừng hiển thị', async () => {
    const api = BASE+'/api/cua-toi/thiep/anh-rieng/';
    // Phần này kiểm tra sổ lời chúc trên thiệp Phong Thư đã lưu từ trước.
    await db.query("update public.invitations set theme='phong-thu' where slug='anh-rieng'");
    const publicUrl = BASE+'/api/thiep/anh-rieng/';
    const list = async () => (await (await guest.request.get(publicUrl)).json()).wishes;
    const save = async (guestbook,wishMotion="off",palette="") => {
      const fields = form('phong-thu',true);
      fields.events.push({title:'Tiệc cưới',date:'2027-10-24T18:00',venue:'Nhà hàng'});
      const r = await owner.request.put(api,{headers,data:{...fields,guestbook,wishMotion,palette}});
      assert.equal(r.status(),200,await r.text());
    };
    await save(false);
    const page = await guest.newPage();
    page.setDefaultTimeout(8000);
    await page.route(/^https:\/\//,route=>route.abort());
    await page.goto(BASE+'/t/anh-rieng/?open=1&tier=lite');
    assert.equal(await page.locator('[name=consent]').count(),0);
    await save(true);
    await page.reload();
    await page.waitForFunction(()=>window.__sayhello?.opened);
    const wish = page.locator('form[data-sh=wish]').first();
    const consent = wish.locator('[name=consent]');
    assert.equal(await consent.isVisible(),false);
    const rsvp = page.locator('form[data-sh=rsvp]').first();
    const response = () => page.waitForResponse(r=>r.url()===publicUrl && r.request().method()==='POST');
    await rsvp.locator('[name=name]').fill('Lan');
    assert.equal(await rsvp.locator('[name=attend]:checked').count(),0);
    assert.equal(await rsvp.evaluate(el=>el.checkValidity()),false);
    assert.equal(await rsvp.locator('[name=guests]').isVisible(),false);
    await rsvp.locator('label:has([name=attend][value="Có"])').click();
    assert.equal(await rsvp.locator('[name=side]').inputValue(),'');
    const events = rsvp.locator('label:has([name=ev])');
    assert.equal(await events.count(),2);
    await events.first().click();
    await events.last().click();
    assert.equal(await rsvp.evaluate(el=>el.checkValidity()),false);
    await events.last().click();
    assert.equal(await rsvp.evaluate(el=>el.checkValidity()),true);
    await rsvp.locator('[name=guests]').selectOption('3');
    await rsvp.locator('[name=side]').selectOption({index:1});
    await rsvp.locator('label:has([name=attend][value="Không"])').click();
    assert.equal(await rsvp.locator('[name=guests]').isVisible(),false);
    const sent = response();
    await rsvp.locator('[type=submit]').click();
    const reply = await sent;
    assert.equal(reply.status(),200);
    const body = reply.request().postDataJSON();
    assert.equal(body.attend,'Không');
    assert.equal(body.guests,'0');
    assert.equal(body.side,'');
    assert.equal(body.events,'');
    assert.ok(!('wish' in body));
    await rsvp.and(page.locator('.is-sent')).waitFor();
    assert.equal(await wish.locator('[name=name]').inputValue(),'Lan');
    await wish.locator('[name=message]').fill('Viết lại');
    await consent.check();
    await wish.locator('[name=message]').fill('');
    assert.equal(await consent.isVisible(),false);
    assert.equal(await consent.isChecked(),false);
    const send = async (name,share) => {
      await wish.locator('[name=name]').fill(name);
      await wish.locator('[name=message]').fill('Gửi '+name);
      if (share) await consent.check();
      const sent = page.waitForResponse(r=>r.url()===publicUrl && r.request().method()==='POST');
      await wish.locator('[type=submit]').click();
      assert.equal((await sent).status(),200);
      await wish.getByText(share ? /Đã gửi lời chúc\. Lời chúc/ : /lời chúc riêng/).waitFor();
      assert.equal(await page.locator('.sh-wish').count(),0);
    };
    await send('Lan',false);
    await page.reload();
    await page.waitForFunction(()=>window.__sayhello?.opened);
    await send('Mai',true);
    assert.deepEqual(await list(),[]);
    const admin = await owner.newPage();
    admin.setDefaultTimeout(8000);
    await admin.goto(BASE+'/quan-ly/anh-rieng/');
    await admin.getByText('Gửi riêng',{exact:true}).waitFor();
    await admin.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async value=>{window.testClipboard=value;}
    },configurable:true}));
    const share = admin.locator('section[aria-labelledby=h-share]');
    await share.getByText('Xem và tải ảnh thiệp').click();
    await share.getByAltText('Ảnh xem trước đường dẫn').waitFor();
    await share.getByRole('button',{name:'Thiệp ảnh dọc'}).click();
    const download = admin.waitForEvent('download');
    await share.getByRole('link',{name:/1080 × 1350/}).click();
    assert.equal((await download).suggestedFilename(),'anh-rieng-doc.png');
    await share.getByText('Xem và tải ảnh thiệp').click();
    const name = share.getByLabel('Tên khách trên thiệp');
    const preview = share.locator('[data-share-message]');
    const clipboard = () => admin.evaluate(()=>window.testClipboard);
    for (const width of [320,390,1440]) {
      await admin.setViewportSize({width,height:860});
      assert.equal(await share.locator('#share-names').count(),0);
      await name.fill('  Cô   Hoa & Chú #1 ');
      const recipient = 'Cô Hoa & Chú #1';
      const url = BASE+'/t/anh-rieng/?k='+encodeURIComponent(recipient);
      assert.equal(await share.getByRole('link',{name:'Xem thiệp',exact:true}).getAttribute('href'),url);
      await share.getByRole('combobox',{name:'Cách xưng hô'}).click();
      await admin.getByRole('option',{name:'Chúng con'}).click();
      assert.equal(await preview.textContent(),'Chúng con trân trọng kính mời '+recipient+' đến chung vui trong ngày cưới.\n'+url);
      await share.getByRole('button',{name:'Chép lời mời',exact:true}).click();
      await share.getByRole('button',{name:'Đã chép',exact:true}).waitFor();
      assert.equal(await clipboard(),await preview.textContent());
      await share.getByRole('button',{name:'Chép link riêng'}).click();
      await share.getByRole('button',{name:'Chép lời mời',exact:true}).waitFor();
      assert.equal(await clipboard(),url);
      assert.ok(await share.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await share.getByRole('button',{name:'Xóa tên'}).click();
      assert.equal(await share.getByRole('link',{name:'Xem thiệp',exact:true}).getAttribute('href'),BASE+'/t/anh-rieng/');
      assert.ok(!(await preview.textContent()).includes(recipient));
    }
    await admin.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw new Error('denied');};});
    await share.getByRole('button',{name:'Chép link chung'}).click();
    assert.equal(await share.getByLabel('Chọn và sao chép thủ công').inputValue(),BASE+'/t/anh-rieng/');
    await share.getByRole('button',{name:/^Danh sách khách mời/}).click();
    assert.equal(await share.locator('#share-names').inputValue(),'');
    assert.equal(await admin.getByRole('button',{name:'Duyệt lời chúc của Lan'}).count(),0);
    const [privateWish] = (await db.query("select id from public.wishes where name='Lan'")).rows;
    assert.equal((await owner.request.post(api+'loi-chuc/',{headers,data:{id:privateWish.id,hidden:false}})).status(),404);
    await admin.getByRole('button',{name:'Duyệt lời chúc của Mai'}).click();
    await admin.getByRole('button',{name:'Ẩn lời chúc của Mai'}).waitFor();
    assert.deepEqual(await list(),[{name:'Mai',message:'Gửi Mai'}]);
    await page.reload();
    await page.locator('.sh-wish').getByText('Gửi Mai').waitFor();
    const excerpt = page.locator('.sh-wish-motion p');
    const checkStatic = async () => {
      await page.locator('.sh-wish').getByText('Gửi Mai').waitFor();
      assert.equal(await excerpt.count(),0);
    };
    await checkStatic();
    for (const [width,style,palette] of [[320,'toast','nau-tram'],[390,'bubble','reu-sau'],[1440,'fly','lam-khoi']]) {
      await save(true,style,palette);
      await page.setViewportSize({width,height:840});
      await page.goto(BASE+'/t/anh-rieng/?open=1&tier=standard');
      await excerpt.waitFor({state:'attached'});
      assert.equal(await page.locator('.sh-wish-motion').getAttribute('data-style'),style);
      assert.equal(await excerpt.locator('span').textContent(),'Gửi Mai');
      const rect = await excerpt.evaluate(el=>{
        const animation = el.getAnimations()[0];
        const {delay,duration} = animation.effect.getTiming();
        animation.currentTime = delay+duration/2;
        return el.getBoundingClientRect().toJSON();
      });
      assert.ok(rect.x>=-1 && rect.right<=width+1 && rect.height>20,JSON.stringify(rect));
      await wish.locator('[name=message]').focus();
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.sh-wish-motion p')).animationPlayState==='paused');
      assert.equal(await excerpt.isVisible(),false);
      await page.evaluate(()=>{
        document.activeElement.blur();
        const d=document.createElement('dialog');
        d.id='test-viewer';
        document.body.append(d);
        d.showModal();
      });
      assert.equal(await excerpt.isVisible(),false);
      await page.evaluate(()=>document.querySelector('#test-viewer').close());
      await excerpt.waitFor();
      await page.getByRole('button',{name:'Tắt hiệu ứng lời chúc'}).click();
      await checkStatic();
      await page.getByRole('button',{name:'Bật hiệu ứng lời chúc'}).click();
      await excerpt.waitFor();
      await page.locator('[data-sh=fx]').click();
      await checkStatic();
      await page.locator('[data-sh=fx]').click();
      await excerpt.waitFor();
      await excerpt.evaluate(el=>el.getAnimations()[0].finish());
      await page.getByRole('button',{name:'Xem lại hiệu ứng lời chúc'}).click();
      await excerpt.waitFor();
      assert.equal(await excerpt.locator('span').textContent(),'Gửi Mai');
      console.log('PASS',width,style);
    }
    await page.goto(BASE+'/t/anh-rieng/?open=1&tier=lite');
    await checkStatic();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(BASE+'/t/anh-rieng/?open=1');
    await checkStatic();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await save(true,'fly','nau-tram');
    await page.goto(BASE+'/t/anh-rieng/?open=1&tier=standard');
    await checkStatic();
    await save(false);
    assert.deepEqual(await list(),[]);
  });
  await step('xác nhận trước khi đổi trạng thái và chống ghi đè từ tab cũ', async () => {
    const api=BASE+'/api/cua-toi/thiep/anh-rieng/';
    const read=async()=> (await (await owner.request.get(api)).json()).item;
    const existing=await read();
    assert.ok(existing.studioRevision);
    const content=async()=> (await guest.request.get(BASE+'/t/anh-rieng/')).text();
    assert.ok(!(await content()).includes(existing.studioRevision));
    const save=async (revision,groom)=>owner.request.put(api,{headers,data:{...form('phong-thu',true),studioRevision:revision,groom}});
    const responses=await Promise.all([save(existing.studioRevision,'Bình'),save(existing.studioRevision,'An')]);
    assert.deepEqual(responses.map(r=>r.status()).sort(),[200,409]);
    const fresh=await read();
    assert.notEqual(fresh.studioRevision,existing.studioRevision);
    assert.equal((await save(existing.studioRevision,'Khác')).status(),409);
    assert.equal((await read()).content.groom.short,fresh.content.groom.short);
    assert.equal((await other.request.put(api,{headers,data:{...form('vows'),studioRevision:fresh.studioRevision}})).status(),404);
    const admin=await owner.newPage();
    admin.setDefaultTimeout(12000);
    await admin.setViewportSize({width:390,height:844});
    await admin.goto(BASE+'/tao-thiep/?sua=anh-rieng',{waitUntil:'domcontentloaded'});
    const click=name=>admin.getByRole('button',{name,exact:true}).click();
    await click('Gửi');
    await admin.getByText('Nhận hồi âm và lời chúc',{exact:true}).click();
    await click('Lưu thay đổi');
    const confirm=admin.getByRole('alertdialog');
    await confirm.getByText('Dừng nhận xác nhận tham dự',{exact:true}).waitFor();
    await confirm.getByText('Quay lại sửa').click();
    assert.equal((await read()).studioRevision,fresh.studioRevision);
    await click('Lưu thay đổi');
    const put=admin.waitForResponse(r=>r.url()===api && r.request().method()==='PUT');
    await confirm.getByText('Cập nhật thiệp',{exact:true}).click();
    const result=await put;
    assert.equal(result.request().postDataJSON().studioRevision,fresh.studioRevision);
    assert.equal(result.status(),200);
    assert.equal((await read()).accepting,false);
    assert.equal((await guest.request.get(BASE+'/t/anh-rieng/')).status(),200);
    await admin.close();
  });
  await step('lịch sử riêng, hoàn tác, khôi phục giữ URL và phản hồi', async () => {
    const api=BASE+'/api/cua-toi/thiep/anh-rieng/';
    const history=api+'lich-su/';
    const read=async()=> (await (await owner.request.get(api)).json()).item;
    const versions=async()=> (await (await owner.request.get(history)).json()).items;
    assert.equal((await guest.request.get(history)).status(),401);
    assert.equal((await other.request.get(history)).status(),404);
    const rows=async table=>(await db.query('select * from public.'+table+' order by id')).rows;
    const replies=await rows('rsvps'), wishes=await rows('wishes');
    assert.ok(replies.length && wishes.length);
    for(let i=0;i<12;i++){
      const fields={...form('phong-thu',true),groom:'An '+i,accepting:false,
        accounts:[{who:'Chú rể',bankCode:'VCB',number:'000000000'+i,name:'AN'}]};
      const r=await owner.request.put(api,{headers,data:fields});
      assert.equal(r.status(),200,await r.text());
    }
    const list=await versions();
    assert.equal(list.length,10);
    assert.equal(list[0].content.groom.short,'An 10');
    assert.ok(list.every(item=>!('accounts' in item.content) && !('music' in item.content)));
    const before=await read();
    const page=await owner.newPage();
    page.setDefaultTimeout(15000);
    await page.setViewportSize({width:390,height:844});
    await page.goto(BASE+'/tao-thiep/?sua=anh-rieng',{waitUntil:'domcontentloaded'});
    const click=name=>page.getByRole('button',{name,exact:true}).click();
    const open=async()=>{
      await click('Gửi');
      await click('Lịch sử phát hành');
      await page.getByRole('button',{name:/Gần nhất.*An 10/}).click();
    };
    await open();
    await click('Quay lại bước trước');
    await open();
    const draftKey='sayhello:studio-edit:v1:'+before.studioRevision;
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.fields.groom==='An 10',draftKey);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.getByText(/Đã mở lại nháp trên thiết bị/).waitFor();
    assert.equal((await read()).studioRevision,before.studioRevision);
    await click('Gửi');
    await click('Lưu thay đổi');
    const alert=page.getByRole('alertdialog');
    await alert.getByText('Tên hai bạn').waitFor();
    const put=page.waitForResponse(r=>r.url()===api && r.request().method()==='PUT');
    await alert.getByText('Cập nhật thiệp',{exact:true}).click();
    assert.equal((await put).status(),200);
    const after=await read();
    assert.equal(after.content.groom.short,'An 10');
    assert.deepEqual(after.content.accounts,before.content.accounts);
    assert.equal(after.accepting,false);
    assert.equal((await versions())[0].content.groom.short,'An 11');
    assert.equal((await guest.request.get(BASE+'/t/anh-rieng/')).status(),200);
    assert.deepEqual(await rows('rsvps'),replies);
    assert.deepEqual(await rows('wishes'),wishes);
    await page.close();
  });
  await step('nháp nội dung riêng theo phiên bản, hai tab và lỗi lưu', async () => {
    const api=BASE+'/api/cua-toi/thiep/anh-rieng/';
    const read=async()=> (await (await owner.request.get(api)).json()).item;
    const item=await read();
    const key='sayhello:studio-edit:v1:'+item.studioRevision;
    const pageFor=async()=>{
      const page=await owner.newPage();
      page.setDefaultTimeout(15000);
      await page.setViewportSize({width:390,height:844});
      await page.goto(BASE+'/tao-thiep/?sua=anh-rieng',{waitUntil:'domcontentloaded'});
      await page.getByRole('button',{name:'Gửi',exact:true}).click();
      await page.getByText('Lịch sử phát hành',{exact:true}).waitFor();
      return page;
    };
    const first=await pageFor(), second=await pageFor();
    const toggle=page=>page.getByText('Nhận hồi âm và lời chúc',{exact:true}).click();
    await toggle(first);
    await first.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.settings.accepting===true,key);
    const original=await first.evaluate(k=>localStorage.getItem(k),key);
    assert.ok(!original.includes(item.content.accounts[0].number));
    await second.getByText('Mở công khai cho khách xem',{exact:true}).click();
    await second.waitForFunction(k=>JSON.parse(sessionStorage.getItem(k))?.settings.published===false,key);
    assert.equal(await first.evaluate(k=>localStorage.getItem(k),key),original);
    await second.reload({waitUntil:'domcontentloaded'});
    await second.getByText(/Tab khác đã sửa nháp/).waitFor();
    await second.getByRole('button',{name:'Dùng bản trên máy chủ'}).click();
    await second.waitForFunction(k=>!sessionStorage.getItem(k),key);
    assert.equal(await first.evaluate(k=>localStorage.getItem(k),key),original);
    await second.close();
    await first.reload({waitUntil:'domcontentloaded'});
    await first.getByText(/Đã mở lại nháp trên thiết bị/).waitFor();
    assert.equal((await read()).studioRevision,item.studioRevision);
    const click=name=>first.getByRole('button',{name,exact:true}).click();
    await click('Gửi');
    await first.route(api,route=>route.request().method()==='PUT'
      ? route.fulfill({status:502,json:{error:'Gián đoạn thử nghiệm'}}):route.continue());
    await click('Lưu thay đổi');
    await first.getByRole('alertdialog').getByText('Mở xác nhận tham dự').waitFor();
    await click('Cập nhật thiệp');
    await first.getByText('Gián đoạn thử nghiệm').waitFor();
    assert.equal((await read()).accepting,false);
    assert.equal((await guest.request.get(BASE+'/t/anh-rieng/')).status(),200);
    assert.ok(await first.evaluate(k=>localStorage.getItem(k),key));
    await first.unroute(api);
    await click('Lưu thay đổi');
    await click('Cập nhật thiệp');
    await first.waitForURL('**/quan-ly/');
    assert.equal((await read()).accepting,true);
    assert.equal(await first.evaluate(k=>localStorage.getItem(k),key),null);
    await first.close();
  });
  await step('ảnh nháp và bố cục chỉ phát hành cùng nội dung khi lưu thành công',async()=>{
    const api=BASE+'/api/cua-toi/thiep/anh-rieng/', photos=api+'anh/';
    const page=BASE+'/t/anh-rieng/';
    const read=async()=> (await (await owner.request.get(api)).json()).item;
    const fields={...form('stitch',true),groom:'Ảnh'};
    assert.equal((await owner.request.put(api,{headers,data:fields})).status(),200);
    const current=await read();
    const revision=current.studioRevision;
    const draft={'X-Studio-Revision':revision};
    const put=async studioRevision=>owner.request.put(api,{headers,data:{...fields,studioRevision}});
    const upload=async(color,slot,extra={})=>{
      const res=await owner.request.post(photos+'?slot='+slot,{headers:{Origin:BASE,'Content-Type':'image/png',...extra},
        data:await sharp({create:{width:400,height:500,channels:3,background:color}}).png().toBuffer()});
      assert.equal(res.status(),201,await res.text());
      return (await res.json()).photo;
    };
    const red=await upload('#ff0000','hero');
    const png=async()=> (await guest.request.get(page+'anh/')).body();
    const before=await png();
    const green=await upload('#00ff00','hero',draft);
    const blue=await upload('#0000ff','library',draft);
    const layout={roles:{hero:blue.id},order:[blue.id],focus:{},palette:''};
    const patch=await owner.request.patch(photos,{headers:{...headers,...draft},data:{theme:'stitch',revision:0,data:layout}});
    assert.equal(patch.status(),200,await patch.text());
    assert.equal((await owner.request.get(BASE+blue.url)).status(),200);
    assert.equal((await other.request.get(BASE+blue.url)).status(),404);
    assert.equal((await guest.request.get(BASE+green.url)).status(),404);
    const verifyOld=async()=>{
      assert.equal((await guest.request.get(BASE+red.url)).status(),200);
      assert.equal((await guest.request.get(BASE+blue.url)).status(),404);
      const html=await (await guest.request.get(page)).text();
      assert.ok(html.includes(red.id) && !html.includes(blue.id));
      assert.ok(before.equals(await png()));
    };
    await verifyOld();
    assert.equal((await put(crypto.randomUUID())).status(),409);
    await verifyOld();
    assert.equal((await put(revision)).status(),200);
    const after=await read();
    assert.notEqual(after.studioRevision,revision);
    assert.equal((await guest.request.get(BASE+red.url)).status(),404);
    assert.equal((await guest.request.get(BASE+blue.url)).status(),200);
    assert.ok((await (await guest.request.get(page)).text()).includes(blue.id));
    assert.ok(!before.equals(await png()));
    const remove=async rev=>owner.request.delete(photos,{headers:{...headers,'X-Studio-Revision':rev},data:{id:blue.id,slot:blue.slot}});
    assert.equal((await remove(revision)).status(),409);
    assert.equal((await remove(after.studioRevision)).status(),200);
    assert.equal((await guest.request.get(BASE+blue.url)).status(),200);
    assert.equal((await put(after.studioRevision)).status(),200);
    assert.equal((await guest.request.get(BASE+blue.url)).status(),404);
    assert.equal((await db.query('select count(*)::int n from public.studio_photo_release')).rows[0].n,0);
    assert.equal((await owner.request.delete(photos,{headers,data:{id:green.id,slot:green.slot}})).status(),200);
    const live=await png();
    const studio=await owner.newPage();
    studio.setDefaultTimeout(15000);
    await studio.setViewportSize({width:390,height:844});
    const open=()=>studio.goto(BASE+'/tao-thiep/?sua=anh-rieng',{waitUntil:'domcontentloaded'});
    const tap=name=>studio.getByRole('button',{name,exact:true}).click();
    await open();
    const ready=studio.waitForResponse(r=>r.request().method()==='GET' && r.url().startsWith(photos+'?theme='));
    await tap('Ảnh');
    await ready;
    const patchDone=studio.waitForResponse(r=>r.request().method()==='PATCH' && r.url()===photos);
    await studio.getByLabel('Tải nhiều ảnh cưới').setInputFiles({name:'studio.png',mimeType:'image/png',
      buffer:await sharp({create:{width:500,height:400,channels:3,background:'#ffaa00'}}).png().toBuffer()});
    const saved=await patchDone;
    assert.equal(saved.status(),200);
    assert.equal(saved.request().headers()['x-studio-revision'],(await read()).studioRevision);
    assert.equal((await read()).photoDraft,true);
    assert.ok(live.equals(await png()));
    await open();
    await tap('Gửi');
    await studio.getByText(/Ảnh nháp sẽ được lưu/).waitFor();
    await tap('Lưu thay đổi');
    await studio.waitForURL('**/quan-ly/');
    assert.equal((await read()).photoDraft,false);
    assert.ok(!live.equals(await png()));
    await studio.close();
  });
} catch (e) { console.error(log); throw e; }
finally { await browser?.close(); child.kill(); await new Promise(r => gateway.close(r)); await db.close(); }

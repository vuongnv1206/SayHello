import sharp from 'sharp'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
import {launchBrowser} from './e2e/lib/browser.mjs'
import {createLocalDb,startGateway,LOCAL_KEY} from '../supabase/local.mjs'
import solar from '../packages/themes/gio-lanh/nhat-quang/theme.js'
import {STANDARD_THEMES} from '../packages/standard-kit/src/index.js'
import {mkdirSync} from 'node:fs'

const db=await createLocalDb()
const gateway=await startGateway(db,0)
const port=process.env.EDITION_PORT||'46103'
const base='http://127.0.0.1:'+port
const next=createRequire(new URL('../apps/web/package.json',import.meta.url)).resolve('next/dist/bin/next')
const server=spawn(process.execPath,[next,'start','-p',port,'-H','127.0.0.1'],{
 cwd:new URL('../apps/web/',import.meta.url),stdio:'inherit',
 env:{...process.env,SUPABASE_URL:'http://127.0.0.1:'+gateway.address().port,SUPABASE_SECRET_KEY:LOCAL_KEY,SUPABASE_PUBLISHABLE_KEY:'',SITE_URL:''}
})
let browser
try{
 for(let i=0;i<60;i++){
  if(server.exitCode!==null)throw Error('Next failed')
  try{await fetch(base);break}catch{await new Promise(done=>setTimeout(done,300))}
 }
 mkdirSync('test-results',{recursive:true})
 browser=await launchBrowser()
 const owner=await browser.newContext({viewport:{width:390,height:844}})
 const email='editor@example.test'
 const response=await owner.request.post(base+'/api/dang-nhap/',{headers:{Origin:base},data:{email}})
 assert.equal(response.status(),200,await response.text())
 const p=await owner.newPage()
 p.setDefaultTimeout(9000)
 await p.goto(gateway.outbox.findLast(m=>m.email===email).link)
 await p.waitForURL('**/quan-ly/')
 const guest=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 guest.on('pageerror',e=>errors.push(e.message))
 const ids=process.env.HERITAGE_ONLY?['hong-thiep-premium','trau-cau-premium','ao-dai-premium']:process.env.NEXT_THREE?['hai-mien','phong-su-cuoi','tin-hy','linh-lan']:process.env.PAGES_ONLY?['lich-ban','hoa-ep']:process.env.VIP_ONLY?'thiep-noi-anh-vip gio-lanh-nhat-quang'.split(' '):'den-trang-bac cuon-phim-am-ban tan-cay-chang-vang tap-chi-an-pham'.split(' ')
 for(const [index,id] of ids.entries()){
  const palette=id===solar.id?solar.palettes[1].id:STANDARD_THEMES[id].topics[1].id
  const name=['An','Bình','Huy','Duy'][index]
  await p.goto(base+'/tao-thiep/?mau='+id+'&mau-sac='+palette+'&ngay=2027-10-24')
  await p.fill('#groom',name)
  await p.fill('#bride','Quỳnh')
  if(id==='tin-hy')await p.fill('#news-day','2026-10-18')
  else await p.fill('#v0','Vườn Hạ')
  if(id==='hai-mien'){
   await p.fill('#region0','Huế')
   await p.selectOption('#family0','bride')
  }
  if(id==='hai-mien'||process.env.VIP_ONLY||process.env.PAGES_ONLY){
   await p.getByRole('button',{name:/Thêm buổi lễ/}).click()
   await p.fill('#t1','Tiệc cưới')
   await p.fill('#d1','06/11/2027 17:30')
   await p.fill('#v1','Sảnh Thu')
  }
  if(process.env.HERITAGE_ONLY){
   await p.selectOption('#b0','VCB');await p.fill('#n0','1234567890');await p.fill('#o0','NGUYEN QUYNH');
  }
  const slug=await p.inputValue('#slug')
  console.log('saving',slug,id,palette)
  const saved=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/cua-toi/thiep/'))
  await p.getByRole('button',{name:'Tạo thiệp',exact:true}).click()
  const r=await saved
  assert.ok(r.ok(),String(r.status()))
  await p.waitForURL('**/quan-ly/')
  const row=await db.query('select theme,palette from public.invitations where slug=$1',[slug])
  assert.deepEqual(row.rows[0],{theme:id,palette})
  const res=await guest.goto(base+'/t/'+slug+'/?open=1')
  assert.equal(res.status(),200)
  const pageText=await guest.locator('body').innerText()
  if(id==='tin-hy'){
   assert.equal(await guest.locator('html').getAttribute('data-loai'),'bao-hy')
   assert.equal(await guest.locator('form[data-sh=rsvp], [data-sh=countdown], [data-sh=qr]').count(),0)
   assert(pageText.includes('2026')&&pageText.includes('Quỳnh'))
  }else assert.ok(pageText.includes('Vườn Hạ')&&pageText.includes('Quỳnh'),pageText.slice(0,120))
  assert.equal(await guest.locator('html').getAttribute('data-topic'),palette)
  await guest.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.dataset.sh==='qr'?Promise.resolve():i.decode().catch(()=>{})}))})
  if(process.env.VIP_ONLY){
   const sun=id===solar.id
   const strip=guest.locator(sun?'.proofs button':'.view-strip button')
   assert.ok(await strip.count()>1)
   await strip.last().click({timeout:4000})
   await guest.locator((sun?'.proofs':'.view-strip')+' button:last-child[aria-pressed=true]').waitFor({timeout:4000})
   if(sun){
    for(const [i,date,place] of [[1,'2027-11-06','Sảnh Thu'],[0,'2027-10-24','Vườn Hạ']]){
     await guest.locator('.hours button').nth(i).click()
     const calendar=guest.locator('[data-solar-date]:visible')
     assert.equal(await calendar.count(),1)
     assert.ok((await calendar.locator('[data-target]').getAttribute('data-target')).startsWith(date))
     assert.ok((await guest.locator('.appointment').innerText()).includes(place))
     assert.equal(await guest.locator('input[name=ev]:checked').count(),2)
    }
   }else{
    assert.equal(await guest.locator('.fold-reply header time').count(),2)
    assert.equal(await guest.locator('.foldout img').count(),2)
   }
   await strip.first().click()
   await guest.waitForTimeout(350)
  }
  if(process.env.PAGES_ONLY){
   const last=guest.locator('.contacts button').last()
   await last.click({timeout:3500})
   await guest.locator('.contacts button:last-child[aria-pressed=true]').waitFor({timeout:3500})
   await guest.locator('.rail img').last().click()
   await guest.locator('dialog.sh-xem[open]').waitFor({timeout:3500})
   await guest.keyboard.press('Escape')
   if(id==='lich-ban'){
    for(const index of [1,0]){
     await guest.locator('.tabs button').nth(index).click({timeout:3500})
     assert.equal(await guest.locator('.ed-ev:visible').count(),1)
     assert.ok((await guest.locator('[data-sheet]:visible [data-target]').getAttribute('data-target')).startsWith(index?'2027-11-06':'2027-10-24'))
     assert.equal(await guest.locator('[data-sheet]:visible').getAttribute('data-sheet'),String(index))
     assert.equal(await guest.locator('input[name=ev]:checked').count(),2)
    }
   }
  }
  if(id==='den-trang-bac'){
   assert.equal(await guest.locator('#album input[type=range]').count(),0)
   assert.deepEqual(await guest.locator('img').evaluateAll(images=>images.filter(i=>getComputedStyle(i).filter.includes('grayscale')).map(i=>i.src)),[])
   await guest.locator('.contacts button').last().click()
   await guest.locator('.contacts button[aria-pressed=true]:last-child').waitFor()
   await guest.locator('.rail img').last().click()
   await guest.locator('dialog.sh-xem[open]').waitFor()
   await guest.keyboard.press('Escape')
   await guest.locator('.contacts button').first().click()
  }
  await guest.screenshot({fullPage:true,path:'test-results/saved-'+id+'.png'})
  if(id==='phong-su-cuoi'||process.env.HERITAGE_ONLY){
   for(const n of [1,3,4]){
    const data=await sharp({create:{width:480,height:640,channels:3,background:['','#dabb9b','','#743522','#e4cdb2'][n]}}).png().toBuffer()
    const r=await owner.request.post(base+'/api/cua-toi/thiep/'+slug+'/anh/?slot=album-'+n,{headers:{Origin:base,'Content-Type':'image/png'},data})
    assert(r.ok(),await r.text())
   }
  }
  await p.goto(base+'/tao-thiep/?sua='+slug)
  await p.locator('input[name=theme][value="'+id+'"]:checked').waitFor({state:'attached'})
  if(id==='tin-hy')assert.equal(await p.inputValue('#news-day'),'2026-10-18')
  else assert.equal(await p.inputValue('#v0'),'Vườn Hạ')
  if(id==='hai-mien'){
   assert.equal(await p.inputValue('#region0'),'Huế')
   assert.equal(await p.inputValue('#family0'),'bride')
   assert.equal(await p.inputValue('#v1'),'Sảnh Thu')
   await guest.locator('.towns button').last().click()
   assert((await guest.locator('.leaf:visible').innerText()).includes('Sảnh Thu'))
  }
  if(id==='phong-su-cuoi'){
   await p.locator('summary').filter({hasText:'Album ảnh cưới'}).click()
   const chapter=p.getByLabel('Tên chương bắt đầu từ ảnh này').nth(1)
   await chapter.fill('Bữa cơm gia đình')
   await p.getByRole('button',{name:'Lưu thay đổi'}).click()
   await p.waitForURL('**/quan-ly/')
   await guest.reload()
   await guest.getByText('Bữa cơm gia đình',{exact:true}).first().waitFor()
   assert.equal(await guest.locator('.frames button').count(),3)
  }
  if(process.env.HERITAGE_ONLY){
   // Replace the cover, keep album gaps and then reorder through the actual editor.
   const image=await sharp({create:{width:800,height:480,channels:3,background:'#b1c8a9'}}).png().toBuffer();
   const up=await owner.request.post(base+'/api/cua-toi/thiep/'+slug+'/anh/?slot=hero',{headers:{Origin:base,'Content-Type':'image/png'},data:image});assert(up.ok(),await up.text());
   await p.reload();
   await p.locator('summary').filter({hasText:'Album ảnh cưới'}).click();
   await p.getByRole('button',{name:'Đưa Ảnh album 3 lên trước',exact:true}).click();
   await p.waitForTimeout(800);
   await p.getByRole('button',{name:'Lưu thay đổi'}).click();await p.waitForURL('**/quan-ly/');
   await guest.reload();
   assert.equal(await guest.locator('.heritage-rail figure').count(),3);
   const urls=await guest.locator('.heritage-rail img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
   assert(urls.every(u=>!u.includes('/_e/')),'no demonstration images');
   const photos=await owner.request.get(base+'/api/cua-toi/thiep/'+slug+'/anh/');
   const rows=(await photos.json()).photos.filter(p=>p.slot.startsWith('album-')).sort((a,b)=>a.slot.localeCompare(b.slot));
   assert.deepEqual(urls,rows.map(p=>p.url));
   await guest.locator('.heritage-rail img').first().click();await guest.locator('dialog[open]').waitFor();await guest.keyboard.press('Escape');
   const gifts=guest.locator('.ed-gifts details').first();await gifts.locator('summary').click();
   assert((await gifts.locator('[data-sh=qr]').getAttribute('src')).includes('1234567890'));
   assert.equal(await gifts.locator('[data-sh=copy]').getAttribute('data-copy'),'1234567890');
   const rsvp=guest.locator('form[data-sh=rsvp]');await rsvp.locator('[name=name]').fill('Khách thử RSVP');
   const sent=guest.waitForResponse(r=>r.request().method()==='POST'&&r.url().includes('/api/thiep/'+slug+'/'));
   await rsvp.locator('button[type=submit]').click();assert((await sent).ok());
   const wish=guest.locator('form[data-sh=wish]');await wish.locator('[name=name]').fill('Khách thử lời chúc');await wish.locator('[name=message]').fill('Chúc hai bạn hạnh phúc.');
   const wished=guest.waitForResponse(r=>r.request().method()==='POST'&&r.url().includes('/api/thiep/'+slug+'/'));
   await wish.locator('button[type=submit]').click();assert((await wished).ok());
   await guest.context().grantPermissions(['clipboard-read','clipboard-write']);
   await gifts.locator('[data-sh=copy]').click();assert.equal(await guest.evaluate(()=>navigator.clipboard.readText()),'1234567890');
   await guest.screenshot({fullPage:true,path:'test-results/created-'+id+'.png'});
   for(const photo of rows.slice(1)){
    const del=await owner.request.delete(base+'/api/cua-toi/thiep/'+slug+'/anh/',{headers:{Origin:base},data:{slot:photo.slot,id:photo.id}});assert(del.ok(),await del.text());
   }
   await guest.reload();assert.equal(await guest.locator('.heritage-rail figure').count(),1,'single uploaded album photo remains visible');
   const last=rows[0];const del=await owner.request.delete(base+'/api/cua-toi/thiep/'+slug+'/anh/',{headers:{Origin:base},data:{slot:last.slot,id:last.id}});assert(del.ok(),await del.text());
   await guest.reload();assert.equal(await guest.locator('.heritage-rail figure').count(),0);
   assert.equal(await guest.locator('img[src*="/_e/"]').count(),0,'no demo after deleting album');
  }
  console.log('saved, viewed and reopened',id)
 }
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 server.kill()
 gateway.close()
 await db.close()
}

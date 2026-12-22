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
 const ids=process.env.PAGES_ONLY?['lich-ban','hoa-ep']:process.env.VIP_ONLY?'thiep-noi-anh-vip gio-lanh-nhat-quang'.split(' '):'den-trang-bac cuon-phim-am-ban tan-cay-chang-vang tap-chi-an-pham'.split(' ')
 for(const [index,id] of ids.entries()){
  const palette=id===solar.id?solar.palettes[1].id:STANDARD_THEMES[id].topics[1].id
  const name=['An','Bình','Huy','Duy'][index]
  await p.goto(base+'/tao-thiep/?mau='+id+'&mau-sac='+palette+'&ngay=2027-10-24')
  await p.fill('#groom',name)
  await p.fill('#bride','Quỳnh')
  await p.fill('#v0','Vườn Hạ')
  if(process.env.VIP_ONLY||process.env.PAGES_ONLY){
   await p.getByRole('button',{name:/Thêm buổi lễ/}).click()
   await p.fill('#t1','Tiệc cưới')
   await p.fill('#d1','2027-11-06T17:30')
   await p.fill('#v1','Sảnh Thu')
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
  assert.ok(pageText.includes('Vườn Hạ')&&pageText.includes('Quỳnh'),pageText.slice(0,120))
  assert.equal(await guest.locator('html').getAttribute('data-topic'),palette)
  await guest.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))})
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
  await p.goto(base+'/tao-thiep/?sua='+slug)
  await p.locator('input[name=theme][value="'+id+'"]:checked').waitFor({state:'attached'})
  assert.equal(await p.inputValue('#v0'),'Vườn Hạ')
  console.log('saved, viewed and reopened',id)
 }
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 server.kill()
 gateway.close()
 await db.close()
}

import {launchBrowser} from './e2e/lib/browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const ids='le-duong-nghi-le cuon-phim-am-ban tan-cay-chang-vang da-yen-anh-nen hong-thiep-song-hy tap-chi-an-pham den-trang-bac dam-sen-mat-ho'.split(' ')
const base='http://127.0.0.1:'+(process.env.REVIEW_PORT||46054)+'/demo/'
mkdirSync('test-results',{recursive:true})
const browser=await launchBrowser()
async function check(id){
 const p=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 try {
  await p.goto(base+id+'/')
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:'test-results/'+id+'-gate.jpg'})
  await p.locator('[data-open]').first().click()
  await p.waitForTimeout(1650)
  const thumb=p.locator('.contacts button,.frames button,.lotus-prints button').last()
  if(id==='tap-chi-an-pham'){
   const toc=p.locator('.contents a')
   assert.deepEqual(await toc.evaluateAll(as=>as.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)),[])
   await toc.nth(1).click()
   assert.ok(p.url().endsWith('#album'))
  }else{
   await thumb.click()
   await p.waitForTimeout(950)
   assert.equal(await thumb.getAttribute('aria-pressed'),'true')
  }
  if(id==='cuon-phim-am-ban'){
   await p.locator('[data-choose]').click()
   assert.equal(await p.locator('#cam-on .ed-photo img').first().getAttribute('src'),await p.locator('.rail img').last().evaluate(i=>i.src))
  }
  if(id==='den-trang-bac'){
   const slide=p.locator('.exposure input')
   await slide.fill('50')
   assert.match(await p.locator('.silver-print').evaluate(i=>getComputedStyle(i).clipPath),/50%/)
   await p.locator('.colour').click()
   assert.equal(await p.locator('.colour').getAttribute('aria-pressed'),'true')
  }
  for(const key of ['rsvp','wish']){
   const form=p.locator('form[data-sh='+key+']')
   await form.locator('[name=name]').fill('Minh An')
   if(key==='wish')await form.locator('textarea').first().fill('Chúc hai em hạnh phúc!')
   await form.locator('[type=submit]').click()
   await p.waitForTimeout(650)
   assert.match(await form.locator('[role=status]').textContent(),/Cảm ơn/)
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  for(const [width,fixture] of [[390,''],[320,'long'],[320,'empty'],[1440,'two-photos']]){
   await p.setViewportSize({width,height:844})
   await p.goto(base+id+'/?open=1&fixture='+fixture)
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))})
   await p.waitForTimeout(350)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,fixture)
   if(!fixture)await p.screenshot({path:'test-results/'+id+'.png',fullPage:true})
  }
  assert.deepEqual(errors,[])
  console.log('OK',id)
 }catch(e){console.error(id,errors,e.message);process.exitCode=1}
 finally{await p.close()}
}
try{for(let i=0;i<ids.length;i+=4)await Promise.all(ids.slice(i,i+4).map(check))}
finally{await browser.close()}
writeFileSync('test-results/collection-review.html','<!doctype html><meta charset="utf-8"><title>SayHello</title><style>body{display:flex;gap:20px;background:#edeae5;margin:20px}a{position:sticky;top:0;background:white;color:#422;display:block;padding:12px}img{display:block;width:365px}</style>'+ids.map((id,i)=>'<section><a href="'+base+id+'/" target="_blank">'+(i+3)+' · '+id+'</a><img src="'+id+'-gate.jpg"><img src="'+id+'.png"></section>').join(''))

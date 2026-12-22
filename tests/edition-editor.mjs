import {launchBrowser} from './e2e/lib/browser.mjs'
import {STANDARD_THEMES} from '../packages/standard-kit/src/index.js'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const base=process.env.WEB_URL||'http://127.0.0.1:46106'
const browser=await launchBrowser()
mkdirSync('test-results',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 await p.goto(base+'/')
 await p.getByLabel('Tìm mẫu thiệp').fill('su xanh')
 const swatch=p.getByRole('group',{name:'Chọn bảng màu cho mẫu Sắc Ảnh'}).getByRole('button',{name:'Sứ Xanh'})
 await swatch.click()
 const use=p.locator('a[href*="mau=den-trang-bac"][href*="mau-sac=su-xanh"]').first()
 await use.click()
 await p.waitForURL('**/tao-thiep/**')
 await p.locator('input[name="palette"][value="su-xanh"]:checked').waitFor({state:'attached'})
 for(const id of 'den-trang-bac cuon-phim-am-ban tan-cay-chang-vang tap-chi-an-pham'.split(' ')){
  const theme=STANDARD_THEMES[id]
  for(const colour of theme.topics.slice(0,id==='den-trang-bac'?4:1)){
   await p.goto(base+'/tao-thiep/?mau='+id+'&mau-sac='+colour.id+'&chu=Nam&dau=Lan')
   const preview=p.waitForResponse(r=>r.url().includes('/api/xem-thu/'))
   await p.getByRole('button',{name:'Xem trước thiệp',exact:true}).click()
   const result=await preview
   const payload=result.request().postDataJSON()
   assert.equal(payload.theme,id)
   assert.equal(payload.palette,colour.id)
   assert.equal(result.status(),200)
   const frame=p.frameLocator('dialog iframe')
   const gate=frame.locator('[data-open]').first()
   await gate.waitFor()
   const html=await frame.locator('body').innerText()
   assert.ok(html.includes('Nam')&&html.includes('Lan'))
   await p.waitForTimeout(400)
   await p.screenshot({path:'test-results/editor-'+id+'-'+colour.id+'.jpg'})
   await gate.click()
   await frame.locator('#cam-on').waitFor({state:'attached'})
   console.log('ok',id,colour.id,await frame.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--sk-bg')))
  }
 }
 for(const id of ['den-trang','cuon-phim','tiec-duoi-tan-cay']){
  const res=await p.goto(base+'/demo/'+id+'/')
  assert.equal(res.status(),200)
  await p.locator('[data-open]').first().waitFor()
 }
 await p.goto(base+'/tao-thiep/?mau=den-trang&mau-sac=muc-den')
 await p.locator('input[name=theme][value="den-trang-bac"]:checked').waitFor({state:'attached'})
 await p.evaluate(()=>localStorage.setItem('sayhello:nhap-thiep',JSON.stringify({theme:'cuon-phim',palette:'sand'})))
 await p.goto(base+'/tao-thiep/')
 await p.locator('input[name=theme][value="cuon-phim-am-ban"]:checked').waitFor({state:'attached'})
 await p.locator('input[name=palette][value="sand"]:checked').waitFor({state:'attached'})
 assert.deepEqual(errors,[])
}finally{await browser.close()}

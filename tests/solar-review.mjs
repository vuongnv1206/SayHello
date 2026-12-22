// Local review only. See docs/GIO-LANH-VIP.md.
import {launchBrowser} from './e2e/lib/browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const b=await launchBrowser()
try{
const p=await b.newPage({viewport:{width:390,height:844}})
p.setDefaultTimeout(4200)
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
p.on('pageerror',e=>console.log('ERROR',e.message))
const url=(process.env.REVIEW_URL || 'http://127.0.0.1:46048')+'/demo/gio-lanh-nhat-quang/'
await p.goto(url)
await p.evaluate(()=>document.fonts.ready)
const shot=i=>p.screenshot({path:'test-results/light-'+i+'.jpg',quality:91})
await shot('cover')
await p.locator('[data-open]').click()
await p.waitForTimeout(1550)
const btn=p.locator('.hours button')
for(let i of [0,1,2]){
 await btn.nth(i).click()
 await p.waitForTimeout(1090)
 const text=await p.locator('.readout').textContent()
 console.log(i,text,await p.locator('.appointment').textContent(),await p.locator('.venues article:visible').count())
 assert.equal(await p.locator('.venues article:visible').count(),1)
 assert.ok((await p.locator('.evening [data-rendezvous]').textContent()).includes(text))
 assert.equal(await p.locator('input[name=ev]:checked').count(),3)
 await shot(i)
}
await sharp({create:{width:1170,height:844,channels:3,background:'white'}}).composite([0,1,2].map(i=>({input:'test-results/light-'+i+'.jpg',left:i*390,top:0}))).toFile('test-results/dial.jpg')
await sharp('test-results/dial.jpg').resize(810).toFile('test-results/dial-s.jpg')
await p.locator('.proofs button').last().click()
await p.waitForTimeout(900)
assert.equal(await p.locator('.proofs button').last().getAttribute('aria-pressed'),'true')
await p.locator('.reel figure img').last().click()
await p.waitForTimeout(300)
assert.equal(await p.locator('dialog[open]').count(),1)
await p.keyboard.press('Escape')
for(const [key,name] of [['rsvp','Gia đình An'],['wish','Anh Bình']]){
 const form=p.locator('form[data-sh='+key+']')
 await form.locator('[name=name]').fill(name)
 if(key==='wish')await form.locator('textarea').first().fill('Chúc hai em hạnh phúc!')
 await form.locator('[type=submit]').click()
 await p.waitForTimeout(600)
 assert.match(await form.locator('[role=status]').textContent(),/Cảm ơn/)
}
await p.locator('.sun-gift summary').first().click()
assert.equal(await p.locator('details[open] [data-sh=qr]').count(),1)
await p.emulateMedia({reducedMotion:'reduce'})
await p.goto(url+'?open=1&n=nha-gai')
await p.waitForTimeout(400)
console.log('group',await p.locator('.hours button:visible').allTextContents())
assert.equal(await p.locator('.hours button:visible').count(),2)
}finally{await b.close()}

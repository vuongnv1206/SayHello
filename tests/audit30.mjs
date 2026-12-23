import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {launchBrowser} from './e2e/lib/browser.mjs'

const ids=JSON.parse(readFileSync('apps/web/src/lib/themes.ts','utf8').match(/activeThemeIds = (\[.*\]);/)[1])
if(!ids.length||new Set(ids).size!==ids.length)throw Error('Expected unique choices')
const dir='test-results/audit-'+(process.argv[2]||'before')
const origin='http://127.0.0.1:'+(process.env.REVIEW_PORT||46120)
mkdirSync(dir,{recursive:true})
const b=await launchBrowser()
const results=[]
async function check(id){
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5000)
 const url=origin+'/demo/'+id+'/?fixture=audit&tier=lite'
 try{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  const btn=p.locator('[data-open]').first()
  await btn.waitFor()
  await p.screenshot({path:dir+'/'+id+'-gate.jpg',quality:85})
  const start=await btn.boundingBox()
  await btn.click()
  await p.waitForTimeout(350)
  await p.evaluate(async()=>Promise.all([...document.images].filter(i=>!i.matches('[data-sh=qr]')).map(i=>{i.loading='eager';return i.decode().catch(()=>{})})))
  const scan=()=>p.evaluate(()=>{
    const visible=e=>e.getClientRects().length>0
    const pics=[...document.querySelectorAll('.sh-scene img')].filter(i=>i.src.includes('giay-nga'))
    const clipped=[...document.querySelectorAll('h1,h2,h3,button,summary,p,.sh-scene')].filter(e=>visible(e)&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+5&&!['auto','scroll'].includes(getComputedStyle(e).overflowX)).map(e=>e.tagName+'.'+e.className).slice(0,6)
    return {height:document.body.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,clipped,photos:new Set(pics.map(i=>i.src)).size,broken:pics.filter(i=>i.complete&&!i.naturalWidth).length,forms:[...document.querySelectorAll('form[data-sh]')].filter(visible).map(e=>e.dataset.sh),qr:document.querySelectorAll('[data-sh=qr]').length,gate:visible(document.querySelector('.sh-gate')||document.createElement('div')),blocks:[...document.querySelectorAll('.sh-scene')].filter(visible).map(e=>e.id)}
  })
  const main=await scan()
  const buf=await p.screenshot({path:dir+'/'+id+'.jpg',type:'jpeg',quality:87,fullPage:true})
  const h=(await sharp(buf).metadata()).height
  const tiles=[{input:await sharp(dir+'/'+id+'-gate.jpg').resize(92).toBuffer(),left:0,top:0}]
  for(let top=0;top<h;top+=1650){
    tiles.push({input:await sharp(buf).extract({left:0,top,width:390,height:Math.min(1650,h-top)}).resize(92).toBuffer(),left:tiles.length*92,top:0})
  }
  await sharp({create:{width:tiles.length*92,height:390,channels:3,background:'#eee'}}).composite(tiles).jpeg().toFile(dir+'/'+id+'-panel.jpg')
  await p.setViewportSize({width:320,height:700})
  await p.goto(url+'&long&n=first')
  await p.evaluate(()=>document.fonts.ready)
  const smallGate=await scan()
  await btn.click()
  await p.waitForTimeout(300)
  const small=await scan()
  const row={id,main,small,smallGate,errors,start:start?.y}
  results.push(row)
  if(errors.length || main.gate || small.gate || smallGate.overflow ||
     [main,small].some(r=>r.overflow || r.broken || !r.photos ||
       !['rsvp','wish'].every(key=>r.forms.includes(key)) ||
       r.clipped.some(selector=>!selector.startsWith('SECTION.')))) {
    console.error('Review failed',id)
    process.exitCode=1
  }
  writeFileSync(dir+'/'+id+'.json',JSON.stringify(row,null,2))
  console.log(id,main.photos,main.forms.length,main.qr,main.gate,small.overflow,smallGate.overflow,...errors)
 }catch(e){console.error(id,e.message.slice(0,160));process.exitCode=1}
 finally{await p.close()}
}
const queue=process.argv.length>3?process.argv.slice(3):[...ids]
try{await Promise.all(Array.from({length:4},async()=>{while(queue.length)await check(queue.shift())}))}finally{await b.close()}
writeFileSync(dir+'/index.html','<!doctype html><meta charset="utf-8"><title>SayHello · Danh mục</title><style>body{display:flex;gap:16px;background:#efeae2}a{display:block;background:white;padding:12px;position:sticky;top:0;color:#413229}img{display:block;width:360px}</style>'+ids.map((id,i)=>'<section><a target="_blank" href="'+origin+'/demo/'+id+'/?fixture=audit">'+(i+1)+' · '+id+'</a><img src="'+id+'-gate.jpg"><img loading="lazy" src="'+id+'.jpg"></section>').join(''))

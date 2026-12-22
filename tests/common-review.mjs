import fs from 'node:fs'
import sharp from 'sharp'
import {launchBrowser} from './e2e/lib/browser.mjs'
const ids=[...fs.readFileSync('apps/web/src/lib/themes.generated.ts','utf8').matchAll(/^    id: "([^"]+)"/gm)].map(x=>x[1])
const out='test-results/common/'
fs.mkdirSync(out,{recursive:true})
const b=await launchBrowser()
const todo=process.argv.length>2?process.argv.slice(2):ids.slice()
async function inspectSmall(id,url){
 const p=await b.newPage({viewport:{width:320,height:640}})
 try{
 p.on('pageerror',e=>console.log('error',id,e.message))
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 let cover=await p.evaluate(()=>document.documentElement.scrollWidth)
 await p.locator('[data-open],.sh-gate button').first().click({timeout:4000})
 await p.waitForTimeout(2100)
 let stats=await p.evaluate(async()=>{
 let width=0, max=0
 for(let y=0;y<document.documentElement.scrollHeight;y+=480){
 scrollTo({top:y,behavior:'instant'})
 await new Promise(r=>setTimeout(r,85))
 width=Math.max(width,document.documentElement.scrollWidth)
 max=Math.max(max,document.getAnimations().length)
 }
 return [width,scrollY,document.documentElement.scrollHeight,max]
 })
 await p.waitForTimeout(750)

 return {cover,width:stats[0],scroll:stats[1],height:stats[2]}
 }finally{await p.close()}
}
async function run(){
 while(todo.length){
 const id=todo.shift(),url='http://127.0.0.1:'+(process.env.REVIEW_PORT||46039)+'/demo/'+id+'/?fixture=common'
 const p=await b.newPage({viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 try{
 const file=out+id
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(550)
 await p.screenshot({path:file+'-cover.jpg',quality:86})
 const open=p.locator('[data-open],.sh-gate button').first()
 if(await open.count()){
 await open.click({timeout:2500})
 await p.waitForTimeout(440)
 await p.screenshot({path:file+'-open.jpg',quality:82})
 }else errors.push('gate')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(url+'&tier=lite&open=1')
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))})
 await p.waitForTimeout(400)
 const stats=await p.evaluate(()=>({width:document.body.scrollWidth,photos:[...new Set([...document.images].map(i=>i.src.split('/').pop()))],rsvp:!!document.querySelector('form[data-sh=rsvp]'),end:document.body.innerText.slice(-75)}))
 const buf=await p.screenshot({fullPage:true,path:file+'.jpg',quality:88})
 const {height}=await sharp(buf).metadata()
 const tiles=[]
 for(const [i,s] of ['cover','open'].entries())if(fs.existsSync(file+'-'+s+'.jpg'))tiles.push({input:await sharp(file+'-'+s+'.jpg').resize(106).toBuffer(),left:0,top:230*i})
 for(let y=0;y<height;y+=1690)tiles.push({input:await sharp(buf).extract({top:y,left:0,width:390,height:Math.min(1690,height-y)}).resize(106).toBuffer(),left:106*(1+y/1690),top:0})
 await sharp({create:{width:106*(1+Math.ceil(height/1690)),height:460,channels:3,background:'#ddd'}}).composite(tiles).jpeg({quality:88}).toFile(file+'-board.jpg')
 if(process.env.REVIEW_NARROW==='1')stats.mobile=await inspectSmall(id,url)
 fs.writeFileSync(file+'.json',JSON.stringify({...stats,height,errors}))
 console.log(id,height,errors)
 }catch(e){console.log(id,e.message)}finally{await p.close()}
 }}
try{await Promise.all([run(),run(),run()])}finally{await b.close()}

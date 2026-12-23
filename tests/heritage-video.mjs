import {mkdirSync} from 'node:fs'
import {launchBrowser} from './e2e/lib/browser.mjs'
mkdirSync("test-results/heritage-video",{recursive:true})
const b=await launchBrowser()
try{
 const p=await b.newPage({viewport:{width:1170,height:844}})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.text().includes('[thiệp]'))console.log(m.text())})
 await p.setContent('<style>body{display:flex;margin:0}iframe{border:none}</style>'+'hong-thiep-premium trau-cau-premium ao-dai-premium'.split(' ').map(id=>'<iframe width="390" height="844" src="http://127.0.0.1:'+46366+'/demo/'+id+'/?tier=standard"></iframe>').join(''))
 const frames=p.frames().slice(1)
 await Promise.all(frames.map(f=>f.evaluate(async()=>{await document.fonts.ready;document.querySelectorAll('img:not([data-sh=qr])').forEach(i=>i.loading='eager')})))
 for(let i=0;i<298;i++){
  if(i===16)await Promise.all(frames.map(f=>f.evaluate(()=>document.querySelector('[data-open]').click())))
  if(i===20)console.log(await Promise.all(frames.map(f=>f.evaluate(()=>[document.documentElement.dataset.motion,document.getAnimations().map(a=>a.animationName).slice(0,8)]))))
  if(false)await frames[0].evaluate(()=>document.querySelector('.towns button:last-child').click())
  if(false)await frames[0].evaluate(()=>document.querySelectorAll('.contacts button')[1]?.click())
  if(i>=46)await Promise.all(frames.map(f=>f.evaluate(t=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*t,behavior:'instant'}),Math.min(1,(i-46)/228))))
  await p.screenshot({path:'test-results/heritage-video/frame'+String(i).padStart(3,'0')+'.jpg',quality:88})
 }
}finally{await b.close()}

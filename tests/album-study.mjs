import { chromium } from 'playwright';
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:46241';
const dir='test-results/album-study';
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
async function capture(id,width){
  const video=width===390;
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:width===320?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const name=dir+'/'+id+'-'+width;
  let encoder,finished;
  const frame=async()=>{if(video)encoder.stdin.write(await page.screenshot({type:'jpeg',quality:85}));};
  try{
    await page.goto(base+'/demo/'+id+'/?study=1');
    await page.waitForSelector('html.sh-ready',{timeout:5000});
    await page.evaluate(()=>document.fonts.ready);
    if(video){
      encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','12','-i','-','-pix_fmt','yuv420p','-c:v','libx264',name+'.mp4'],{windowsHide:true});
      finished=new Promise(resolve=>encoder.on('exit',resolve));
      await page.screenshot({path:name+'-cover.jpg'});
      await frame();
    }
    await page.locator('[data-open]').first().evaluate(el=>el.click());
    for(let i=0;i<18;i++){await frame();await page.waitForTimeout(35);}
    await page.waitForSelector('html.sh-open',{timeout:5000});
    await page.evaluate(()=>{for(const img of document.images)img.loading='eager';});
    for(let y=0;y<50000;y+=video?105:560){
      const done=await page.evaluate(y=>{scrollTo({top:y,behavior:'instant'});return scrollY+innerHeight>=document.documentElement.scrollHeight-2;},y);
      await page.waitForTimeout(45);
      await frame();
      if(done)break;
    }
    await page.waitForTimeout(750);
    // Offscreen reveal elements are intentionally hidden. Capture the static layout separately.
    await page.goto(base+'/demo/'+id+'/?study=1&open=1&tier=lite');
    await page.waitForSelector('html.sh-ready');
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode().catch(()=>{});}));});
    await page.screenshot({fullPage:true,path:name+'.jpg',quality:84});
    const stats=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.body.scrollHeight,
      missing:[...document.images].filter(i=>i.offsetWidth&&!i.naturalWidth).length,
      scenes:document.querySelectorAll('.sh-scene').length}));
    console.log(id,width,stats,errors);
    assert.ok(stats.width<=width);
    assert.equal(stats.missing,0);
    assert.deepEqual(errors,[]);
  }finally{
    if(encoder){encoder.stdin.end();await finished;}
    await page.close();
  }
}
try{
  for(const width of [390,320,1440])await Promise.all(['gio-lanh-standard','gio-lanh','gio-lanh-vip'].map(id=>capture(id,width).catch(e=>{console.error(id,width,e.message);process.exitCode=1;})));
}finally{await browser.close();}

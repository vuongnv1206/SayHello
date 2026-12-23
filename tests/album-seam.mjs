import assert from 'node:assert/strict';
import {launchBrowser} from './e2e/lib/browser.mjs';
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
const base=process.argv[2]||'http://127.0.0.1:46241';
const browser=await launchBrowser();
const page=await browser.newPage({viewport:{width:390,height:844}});
const out='test-results/album-study';
mkdirSync(out,{recursive:true});
const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','15','-i','-','-pix_fmt','yuv420p','-c:v','libx264',out+'/loop-8.mp4'],{windowsHide:true});
const finished=new Promise(resolve=>video.on('exit',resolve));
try{
  for(const count of [0,1,2,11,8]){
    await page.goto(base+'/');
    await page.setContent('<link rel="stylesheet" href="/_e/engine/base.css"><style>body{margin:0;background:#fff6e7}.sh-scene{width:390px}</style><section class="sh-scene" data-album></section>');
    const result=await page.evaluate(async n=>{
      const {bindPhotos,setupThumbs}=await import('/_e/engine/client/photos.js');
      const ctx={opened:true,reduced:false,effectsOff:false,on(){}};
      setupThumbs(ctx);
      const scene=document.querySelector('.sh-scene');
      const photos=Array.from({length:n},(_,i)=>'/_e/themes/gio-lanh/images/sunrise/anh'+(i%8+1)+'.jpg?i='+i);
      for(const src of photos){
        const img=document.createElement('img');img.src=src;scene.append(img);
      }
      bindPhotos({photos},ctx);
      const rail=scene.querySelector('.sh-album-track');
      if(!rail)return 0;
      const strip=scene.querySelector('.sh-album-dai');
      rail.dispatchEvent(new PointerEvent('pointerdown'));
      for(const el of [rail,strip]){
        const slides=[...el.children];
        if(el===strip && slides.length===n)continue;
        if(slides.length!==n*3)throw Error('copy count');
        const period=el===rail ? slides[2*n].offsetLeft-slides[n].offsetLeft : slides[n].offsetLeft-slides[0].offsetLeft;
        const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        el.scrollTo({left:period,behavior:'instant'});
        await frame();
        for(const dir of [1,-1]){
          for(let i=0;i<3*n;i++){
            const start=el.scrollLeft, step=dir*period/n;
            el.scrollLeft+=step;
            await frame();
            const delta=el.scrollLeft-start-step;
            if(Math.abs(delta-Math.round(delta/period)*period)>1.1)throw Error('lost distance '+el.className+' '+delta);
          }
        }
      }
      return rail.children.length/3;
    },count);
    assert.equal(result,count<2?0:count);
    console.log(count,'rail and strip PASS');
  }
  const thumb=page.locator('.sh-scene .sh-album-dai button:not([data-clone])');
  await thumb.last().evaluate(b=>b.click());
  await page.waitForTimeout(550);
  const record=async()=>video.stdin.write(await page.screenshot({type:'jpeg',quality:88}));
  for(const selector of ['.sh-album-next','.sh-album-prev']){
    await record();
    await page.locator(selector).click();
    for(let i=0;i<10;i++)await record();
  }
  await page.locator('.sh-album-slide.is-active img').click();
  await page.locator('dialog[open]').waitFor({timeout:2500});
  await page.locator('dialog .sh-album-dai button:not([data-clone])').last().evaluate(b=>b.click());
  for(const dir of [-1,1]){
    await page.mouse.move(195,360);
    await page.mouse.down();
    for(let step=1;step<=9;step++){await page.mouse.move(195+dir*step*18,360);await record();}
    await page.mouse.up();
    for(let i=0;i<8;i++)await record();
    await page.waitForFunction(value=>document.querySelector('.sh-xem-dem').textContent===value,dir<0?'1 / 8':'8 / 8',{timeout:1000});
    assert.ok(await page.locator('dialog .sh-album-dai img').first().evaluate(img=>img.clientHeight>0&&img.naturalWidth>0));
    await record();
  }
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.sh-album-dem').textContent(),'8 / 8');
  console.log('viewer and close PASS');
}finally{video.stdin.end();await finished;await browser.close();}

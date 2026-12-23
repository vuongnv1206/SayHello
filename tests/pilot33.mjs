import {launchBrowser} from './e2e/lib/browser.mjs';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:'+(process.env.REVIEW_PORT||4318);
const ids=['hai-mien','phong-su-cuoi','tin-hy','linh-lan'];
const dir='test-results/pilot33';
mkdirSync(dir,{recursive:true});
const b=await launchBrowser();
const issues=[];
async function check(id,width,query){
  const news=id==='tin-hy';
  const p=await b.newPage({viewport:{width,height:width===320?700:844},reducedMotion:'reduce'});
  p.setDefaultTimeout(4000);
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('[thiệp]'))issues.push([id,m.text()])});
  p.on('pageerror',e=>issues.push([id,e.message]));
  const url=origin+'/demo/'+id+'/?tier=lite&'+query;
  try{
    await p.goto(url);
    await p.evaluate(()=>document.fonts.ready);
    const file=dir+'/'+id;
    if(!query&&width===390)await p.screenshot({path:file+'-gate.jpg',quality:94});
    const btn=p.locator('[data-open]').first();
    await btn.click();
    await p.waitForTimeout(300);
    await p.evaluate(async()=>Promise.all([...document.images].filter(i=>!i.matches('[data-sh=qr]')).map(i=>{i.loading='eager';return i.decode().catch(()=>{})})));
    const result=await p.evaluate(()=>({
      overflow:document.documentElement.scrollWidth-innerWidth,
      broken:[...document.images].filter(i=>!i.matches('[data-sh=qr]')&&!i.naturalWidth).map(i=>i.src),
      forms:[...document.querySelectorAll('form[data-sh]')].filter(f=>f.getClientRects().length).map(f=>f.dataset.sh),
      gate:!!document.querySelector('.sh-gate')?.getClientRects().length,
      places:document.querySelectorAll('.towns button:not([hidden])').length,
      h:document.body.scrollHeight
    }));
    console.log(id,width,query,JSON.stringify(result));
    if(width===390&&!query){
      const buf=await p.screenshot({path:file+'.jpg',quality:90,fullPage:true});
      const h=(await sharp(buf).metadata()).height, tiles=[];
      for(let top=0;top<h;top+=2200)tiles.push({input:await sharp(buf).extract({left:0,top,width,height:Math.min(2200,h-top)}).resize(153).toBuffer(),left:tiles.length*155,top:0});
      await sharp({create:{width:tiles.length*155,height:864,channels:3,background:'#ccc'}}).composite(tiles).jpeg().toFile(file+'-panel.jpg');
    }
    assert(!result.gate&&!result.overflow&&!result.broken.length,'render');
    assert(result.forms.includes('wish')&&result.forms.includes('rsvp')!==news,'forms');
    if(news)assert.equal(await p.locator('[data-sh=qr],[data-sh=countdown]').count(),0);
    if(!query&&width===390){
      await p.locator(id==='phong-su-cuoi'?'.frames button':'#album figure img').first().click();
      await p.locator('dialog.sh-xem[open]').waitFor();
      await p.keyboard.press('Escape');
      if(!news){
        await p.locator('.ed-gifts summary,.bell-gifts summary').first().click();
        assert(await p.locator('[data-sh=copy]').first().isVisible());
      }
    }
    if(id==='hai-mien'){
      if(query==='n=first'||query==='n=second'){
        const invited=query==='n=first'?0:1;
        assert(await p.locator('#place-'+invited).isVisible());
        assert(!await p.locator('#place-'+(1-invited)).isVisible());
        assert.equal(result.places,1);
        assert(!await p.locator('.towns').isVisible());
      }
      if(!query){
        const checked=()=>p.locator('form input:checked').evaluateAll(a=>a.map(i=>i.value));
        const before=await checked();
        await p.locator('.towns button').last().click();
        assert(await p.locator('#place-1').isVisible());
        assert.deepEqual(await checked(),before);
        await p.locator('.contacts button').last().click();
        await p.waitForTimeout(240);
        assert.equal(await p.locator('.contacts button').last().getAttribute('aria-pressed'),'true');
      }
    }
  }catch(e){issues.push([id,width,query,e.message.slice(0,150)])}finally{await p.close()}
}
try{
  await Promise.all(ids.map(async id=>{
    for(const [width,q] of [[390,''],[320,'fixture=long'],[320,'fixture=empty'],[390,'fixture=one'],[390,'fixture=common'],[1440,''],[390,'n=first'],[390,'n=second'],[390,'fixture=single']]){
      await check(id,width,q);
    }
  }));
}finally{await b.close()}
if(issues.length){console.log(issues);process.exitCode=1}

// Start tests/theme-review.mjs --serve and pass its local URL.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';

const url=process.argv[2]||'http://127.0.0.1:4318';
const out='test-results/lanh';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
async function check(id){
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('[thiệp]'))errors.push(msg.text());});
  page.setDefaultTimeout(5000);
  const base=url+'/demo/'+id+'/?lanh=1&k=Anh%20Tu%E1%BA%A5n';
  const goto=async suffix=>{
    await page.goto(base+suffix);
    await page.waitForSelector('html.sh-ready');
    assert.deepEqual(errors,[]);
  };
  await goto('');
  if(id==='gio-lanh-vip')assert.equal(await page.locator('.horizon:visible').count(),1);
  await page.locator('[data-open]').waitFor();
  await page.click('[data-open]');
  await page.waitForSelector('html.sh-open');
  assert.match(await page.innerText('#mo-dau'),/Anh Tuấn/);
  for(const [i,time] of ['09:00','11:00','17:30'].entries()){
    await page.click('.gl-chon button[data-ev="'+i+'"]');
    assert.equal(await page.locator('.gl-buoi:visible').getAttribute('data-ev'),String(i));
    assert.match(await page.locator('.month:visible [data-target]').getAttribute('data-target'),new RegExp(time));
    assert.match(await page.innerText('.gl-dong-ho'),new RegExp(time));
  }
  assert.equal(await page.locator('.sh-xem-het,.all-photos').count(),0);
  assert.ok(await page.locator('#khoanh-khac img').count()>0);
  const track=page.locator('#album-cuoi .sh-album-track');
  await track.scrollIntoViewIfNeeded();
  const drag=async el=>{
    const {x,y,width,height}=await el.boundingBox();
    await page.mouse.move(x+width*.8,y+height*.5);
    await page.mouse.down();
    await page.mouse.move(x+width*.16,y+height*.5,{steps:14});
    await page.mouse.up();
    await page.waitForTimeout(500);
  };
  const counter=page.locator('#album-cuoi .sh-album-dem');
  const first=await counter.innerText();
  await drag(track);
  assert.notEqual(await counter.innerText(),first);
  await track.click();
  await page.waitForSelector('dialog.sh-xem[open]');
  const viewer=page.locator('dialog.sh-xem[open] .sh-xem-dem');
  const beforeSwipe=await viewer.innerText();
  await drag(page.locator('dialog.sh-xem[open]'));
  const afterSwipe=await viewer.innerText();
  assert.notEqual(afterSwipe,beforeSwipe);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog.sh-xem[open]',{state:'hidden'});
  await page.waitForFunction(value=>document.querySelector('.sh-album-dem').textContent===value,afterSwipe);
  assert.equal(await page.locator('#xac-nhan input[name=ev]:checked').count(),0);
  const submit=page.locator('#xac-nhan button[type=submit]');
  await submit.click();
  assert.match(await page.innerText('.reply-status'),/Xin chọn/);
  await page.locator('label[data-ev="2"]').first().click();
  await submit.click();
  await page.waitForFunction(()=>document.querySelector('.reply-status').textContent.includes('17:30'));
  await page.locator('label:has(input[name=attend][value="Không"])').click();
  await submit.click();
  assert.doesNotMatch(await page.innerText('.reply-status'),/Hẹn gặp/);
  if(id==='gio-lanh-vip'){
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('.save-print')]);
    await download.saveAs(out+'/ky-niem.png');
  }
  await goto('&fixture=single-invite&n=first');
  await page.click('[data-skip]');
  assert.equal(await page.locator('.gl-buoi:visible').getAttribute('data-ev'),'0');
  assert.doesNotMatch(await page.innerText('.invitation'),/17:30/);
  for(const f of ['wide-print','evening','empty','long','duplicate','two-photos','bride-first']){
    await page.setViewportSize({width:320,height:720});
    await goto('&fixture='+f);
    await page.click('[data-open]');
    await page.waitForSelector('html.sh-open');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
    assert.equal(await page.locator('.sh-xem-het,.all-photos').count(),0);
    if(f==='two-photos')assert.equal(await page.locator('.sh-album-track').count(),1);
    if(f==='evening'){
      assert.equal(await page.locator('#album-cuoi, #mung-cuoi, .gl-chan-dung').count(),0);
      assert.match(await page.innerText('#thoi-gian'),/17:30/);
    }
    if(f==='bride-first') assert.match(await page.locator('.gl-ten-rieng').first().innerText(),/Thanh Trúc/);
    if(id==='gio-lanh-vip' && ['wide-print','long'].includes(f)){
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('.save-print')]);
      await download.saveAs(out+'/'+f+'.png');
    }
    if(f==='long')await page.screenshot({path:out+'/'+id+'-long.jpg',fullPage:true});
  }
  assert.deepEqual(errors,[]);
  console.log(id,'PASS');
  await page.close();
}
try {
  const results=await Promise.allSettled(['gio-lanh-standard','gio-lanh','gio-lanh-vip'].map(check));
  for (const result of results) if(result.status==='rejected'){console.error(result.reason);process.exitCode=1;}
}finally{await browser.close();}

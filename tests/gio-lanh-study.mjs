// Start tests/theme-review.mjs --serve and pass its local URL.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';

const url=process.argv[2]||'http://127.0.0.1:4318';
const out='test-results/gio-lanh-v2';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
async function check(id){
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('[thiệp]'))errors.push(msg.text());});
  page.setDefaultTimeout(5000);
  const base=url+'/demo/'+id+'/?study=1&k=Anh%20Tu%E1%BA%A5n';
  const goto=async suffix=>{
    await page.goto(base+suffix);
    await page.waitForSelector('html.sh-ready');
    assert.deepEqual(errors,[]);
  };
  await goto('');
  await page.click('[data-open]');
  await page.waitForSelector('html.sh-open');
  assert.match(await page.innerText('#mo-dau'),/Anh Tuấn/);
  for(const [i,time] of ['09:00','11:00','17:30'].entries()){
    await page.click('.gl-chon button[data-ev="'+i+'"]');
    assert.equal(await page.locator('.gl-buoi:visible').getAttribute('data-ev'),String(i));
    assert.match(await page.locator('.month:visible [data-target]').getAttribute('data-target'),new RegExp(time));
    if(id==='gio-lanh-vip')assert.equal(await page.locator('.dial:visible .hours').evaluate(e=>e.style.transform),['rotate(270deg)','rotate(330deg)','rotate(165deg)'][i]);
  }
  await page.locator('#album-cuoi .sh-album-slide.is-active, #album-cuoi .sh-xem-het').first().click();
  await page.waitForSelector('dialog.sh-xem[open]');
  await page.keyboard.press('Escape');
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
    const [file]=await Promise.all([page.waitForEvent('download'),page.click('.farewell button')]);
    await file.saveAs(out+'/ky-vat.png');
  }
  await goto('&fixture=single-invite&n=first');
  await page.click('[data-skip]');
  assert.equal(await page.locator('.gl-buoi:visible').getAttribute('data-ev'),'0');
  assert.doesNotMatch(await page.innerText('.invitation'),/17:30/);
  for(const f of ['evening','empty','long','duplicate','two-photos','bride-first']){
    await page.setViewportSize({width:320,height:720});
    await goto('&fixture='+f);
    await page.click('[data-open]');
    await page.waitForSelector('html.sh-open');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
    if(f==='evening'){
      assert.equal(await page.locator('#album-cuoi, #mung-cuoi, .gl-chan-dung').count(),0);
      assert.match(await page.innerText('#thoi-gian'),/17:30/);
    }
    if(f==='bride-first') assert.match(await page.locator('.gl-ten-rieng').first().innerText(),/Thanh Trúc/);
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

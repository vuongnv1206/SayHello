// Run against: node tests/theme-review.mjs --serve
// node tests/remake-pilots.mjs [http://127.0.0.1:4318]
import assert from 'node:assert/strict';
import { launchBrowser, createSafeContext, openGate } from './e2e/lib/browser.mjs';
import { assertNoHorizontalOverflow, assertVisibleImagesLoaded } from './e2e/lib/assertions.mjs';
const base=process.argv[2] || 'http://127.0.0.1:4318';
const browser=await launchBrowser();
let passed=0;
try {
 for(const id of ['mam-qua','dam-sen','hop-nhan']) {
  const session=await createSafeContext(browser,{webUrl:base,viewport:{width:390,height:844}});
  const {page,tracker}=await session.newTrackedPage();
  try {
   const go=async query=>{
    await page.goto(`${base}/demo/${id}/?${query}`,{waitUntil:'networkidle'});
    await page.waitForFunction(()=>document.documentElement.classList.contains('sh-ready'));
   };
   await go('tier=standard');
   await openGate(page);
   // The shared viewer collects all photos and supplies a thumbnail strip.
   assert.equal(await page.locator('.sh-album-dai').count(),1);
   const images=page.locator('.sh-scene img.sh-anh-xem');
   const srcs=await images.evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));
   assert.equal(new Set(srcs).size,srcs.length,'every authored photo occurs once');
   const album=page.locator('.sh-scene[data-album] .sh-album-lon').first();
   assert.ok(await album.count(),'album still contains real photos');
   await album.focus();await page.keyboard.press('Enter');
   const viewer=page.locator('dialog.sh-xem[open]');await viewer.waitFor();
   const before=await viewer.locator('.sh-xem-dem').textContent();
   await page.keyboard.press('ArrowRight');
   assert.notEqual(await viewer.locator('.sh-xem-dem').textContent(),before);
   await page.keyboard.press('Escape');await viewer.waitFor({state:'hidden'});
   passed++;
   for(const fixture of ['long','empty','two-photos','duplicate','bride-first']) {
    await go(`fixture=${fixture}&open=1&tier=lite`);
    await assertNoHorizontalOverflow(page,`${id} ${fixture}`);
    await assertVisibleImagesLoaded(page,`${id} ${fixture}`);
    const photos=await page.locator('.sh-scene img.sh-anh-xem').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));
    assert.equal(new Set(photos).size,photos.length,`${id} ${fixture}: duplicate photos`);
    const body=await page.locator('body').innerText();
    assert.doesNotMatch(body,/undefined|NaN/);
    if(fixture==='empty')assert.equal(photos.length,0);
    if(fixture==='two-photos')assert.equal(photos.length,2);
    if(fixture==='bride-first') {
     const people=await page.locator(id==='hop-nhan'?'#doi-lua':'#hai-nguoi').innerText();
     const names=people.toLocaleLowerCase('vi');
     assert.ok(names.includes('thanh trúc') && names.indexOf('thanh trúc') < names.indexOf('nhật minh'),people);
    }
    passed++;
   }
   // Live form interaction stays useful without decorative animation.
   if(id==='mam-qua'){
    await go('open=1&tier=lite');
    const links=page.locator('#hai-nguoi .mq-hen');
    assert.equal(await links.count(),2);
    await links.first().click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'mq-le-1');
    await go('open=1&tier=lite&n=nha-gai');
    assert.equal(await page.locator('.mq-hen:visible').count(),2);
    assert.equal(await page.locator('.tg-lich:visible').count(),0);
    assert.equal(await page.locator('.buoi:visible').count(),1);
    await page.locator('.buoi:visible .mq-tra-loi').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'xac-nhan');
    assert.equal(await page.locator('.mq-hen[href="#mq-le-1"]:visible').count(),0);
    passed++;
   }
   if(id==='hop-nhan'){
    await go('open=1&tier=lite');
    await page.locator('#loi-chuc textarea').fill('Chúc hai bạn một ngày thật vui.');
    assert.match(await page.locator('.hn-khac-chu').textContent(),/một ngày thật vui/);
    passed++;
   }
   tracker.assertClean(id);
   console.log(`PASS ${id}: viewer, fixtures, keyboard, interaction`);
  } finally {await session.ctx.close();}
 }
 // Postage prints use the shared viewer without duplicating the carousel.
 const old=await createSafeContext(browser,{webUrl:base,viewport:{width:390,height:844}});
 try{
  const {page}=await old.newTrackedPage();
  await page.goto(`${base}/demo/phong-thu/?open=1&tier=lite`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.documentElement.classList.contains('sh-ready'));
  assert.equal(await page.locator('.sh-album-dai').count(),0);
  assert.ok(await page.locator('.con-tem img.sh-anh-xem').count()); passed++;console.log('PASS postage prints');
 }finally{await old.ctx.close();}
 console.log(`Passed ${passed} scenarios`);
} finally {await browser.close();}

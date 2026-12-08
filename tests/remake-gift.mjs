import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.argv[2];
if(!base)throw Error('Usage: node tests/remake-gift.mjs <invitation URL>');
const out='test-results/remake-gift';await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try{for(const width of [320,390,1440])for(const tier of ['lite','standard']){
 const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write'],reducedMotion:tier==='lite'?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=new URL(base);url.searchParams.set('tier',tier);url.searchParams.set('open','1');url.searchParams.set('k','Khach thu');
 await page.goto(url.href);await page.waitForFunction(()=>window.__sayhello?.opened);await page.evaluate(()=>document.fonts.ready);
 for(const id of ['anh-cung-nhau','anh-ngay-chung-doi']){
  const scene=page.locator(`#${id}`);assert.equal(await scene.count(),1);await scene.scrollIntoViewIfNeeded();const image=scene.locator('img');await image.evaluate(i=>i.decode());await image.click();assert(await page.locator('dialog.sh-xem').evaluate(d=>d.open));await page.keyboard.press('Escape');
 }
 const gift=page.locator('#mung-cuoi'),summary=gift.locator('summary'),panels=gift.locator('[data-gift-account]');
 assert.equal(await panels.count(),2);await summary.scrollIntoViewIfNeeded();await summary.focus();await page.keyboard.press('Enter');assert(await gift.locator('details').evaluate(d=>d.open));
 assert(await panels.nth(0).isVisible());assert(!(await panels.nth(1).isVisible()));
 const qr=panels.nth(0).locator('[data-sh=qr]');assert.match(await qr.getAttribute('src'),/VCB/);assert.match(decodeURIComponent(await qr.getAttribute('src')),/Mung cuoi Khach thu/);
 await panels.nth(0).locator('[data-sh=copy]').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'0000000000');
 await gift.locator('[name=gift-recipient]').last().check();assert(!(await panels.nth(0).isVisible()));assert(await panels.nth(1).isVisible());assert.match(await panels.nth(1).locator('[data-sh=qr]').getAttribute('src'),/TCB/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const visibleQr=panels.nth(1).locator('[data-sh=qr]');await visibleQr.evaluate(i=>i.decode());assert(await visibleQr.evaluate(i=>i.naturalWidth>0));
 await gift.locator('.gift-letter').scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/${url.pathname.split('/').filter(Boolean).join('-')}-${width}-${tier}.png`});
 await page.evaluate(()=>navigator.clipboard.writeText=()=>Promise.reject(new Error('clipboard blocked')));await panels.nth(1).locator('[data-sh=copy]').click();await page.waitForFunction(()=>getSelection()?.toString()==='0000000000');
 await summary.click();assert(!(await gift.locator('details').evaluate(d=>d.open)));assert.deepEqual(errors,[]);
 await context.close();console.log('Photo pauses, gift, QR guest and clipboard fallback PASS',width,tier);
}}finally{await browser.close();}

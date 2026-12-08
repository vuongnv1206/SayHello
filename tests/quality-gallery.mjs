import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {discoverThemes} from './e2e/lib/registries.mjs';
const catalog=await discoverThemes(),premium=catalog.filter(t=>t.tier==='premium'),standard=catalog.filter(t=>t.tier==='basic');
assert.equal(premium.length,22);
const browser=await chromium.launch();
try{for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});await page.goto('http://localhost:3000/');
 const filters=page.getByRole('group',{name:'Bộ sản phẩm và mức giá'});
 await filters.getByRole('button',{name:`Tiêu chuẩn (${standard.length})`,exact:true}).click();
 const headings=await page.locator('#mau h3').allTextContents();assert.equal(headings.length,standard.length);for(const name of headings)assert(standard.some(t=>t.name===name));
 assert.equal(await page.locator('#mau').getByText('Bộ Tiêu chuẩn · Giá tiêu chuẩn',{exact:true}).count(),standard.length);
 await filters.getByRole('button',{name:`Cao cấp (${premium.length})`,exact:true}).click();
 assert.equal(await page.locator('#mau').getByText('Bộ Tiêu chuẩn · Giá tiêu chuẩn',{exact:true}).count(),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log('Quality gallery PASS',width,`${premium.length} premium / ${standard.length} standard`);await page.close();
}}finally{await browser.close();}

import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {renderDocument} from '../packages/engine/src/index.js';
import theme from '../packages/themes-standard/am-tra/theme.js';
import demo from '../packages/themes-standard/am-tra/demo.json' with {type:'json'};
const root=process.cwd(),out=path.join(root,'test-results/am-tra-cutout');await mkdir(out,{recursive:true});
// Diagnostic vector pairs share coordinates; no wedding/person assets generated.
const svg=(wide,foreground)=>{const w=wide?1200:900,h=wide?800:1200;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${foreground?'':`<rect width="${w}" height="${h}" fill="#d7e7de"/><path d="M0 ${h/2}H${w}M${w/2} 0V${h}" stroke="#789785" stroke-width="8"/>`}<ellipse cx="${w/2}" cy="${h*.35}" rx="${w*.19}" ry="${h*.3}" fill="#a94b42"/><rect x="${w*.36}" y="${h*.5}" width="${w*.28}" height="${h*.48}" fill="#a94b42"/></svg>`;};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://x');if(u.pathname==='/'){
const wide=u.searchParams.get('shape')==='landscape',cutout=u.searchParams.get('cutout')!=='off',key=wide?'landscape':'portrait';
const data={...demo,apiUrl:'',sheetUrl:'',images:{...demo.images,hero:`/fixture/${key}-background.svg`,cutouts:cutout?{hero:`/fixture/${key}-foreground.svg`}:{}}};
if(u.searchParams.has('long')){data.groom={short:'Minh',full:'Nguyễn Hoàng Phương Nhật Minh Quang Trường'};data.bride={short:'Trúc',full:'Trần Ngọc Thanh Trúc Phương Thảo Minh Anh'};data.order='bride-first';data.families=[];}
res.setHeader('Content-Type','text/html;charset=utf-8');res.end(renderDocument(theme,data,{assetBase:'/_e/themes/am-tra/',themeUrl:'/_e/themes/am-tra/'}));return;}
if(u.pathname.startsWith('/fixture/')){res.setHeader('Content-Type','image/svg+xml');res.end(svg(u.pathname.includes('landscape'),u.pathname.includes('foreground')));return;}
for(const [prefix,base] of [['/_e/engine/',path.join(root,'packages/engine/src')],['/_e/themes/am-tra/',path.join(root,'packages/themes-standard/am-tra')],['/assets/',path.join(root,'apps/web/public/assets')]])if(u.pathname.startsWith(prefix)){const file=path.resolve(base,decodeURIComponent(u.pathname.slice(prefix.length)));if(!file.startsWith(base+path.sep))break;res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'})[path.extname(file)]||'application/octet-stream');res.end(await readFile(file));return;}res.writeHead(404);res.end();}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();let passed=0;
try{for(const width of [320,390,1440])for(const shape of ['portrait','landscape'])for(const cutout of ['on','off']){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(`http://127.0.0.1:${server.address().port}/?open=1&tier=lite&shape=${shape}&cutout=${cutout}`);await p.waitForFunction(()=>window.__sayhello?.opened);
const frame=p.locator('.intro-couple');await frame.scrollIntoViewIfNeeded();await frame.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
if(cutout==='on'){const bg=await frame.locator('.photo-pair-bg').boundingBox(),fg=await frame.locator('.photo-pair-fg').boundingBox();for(const key of ['x','y','width','height'])assert(Math.abs(bg[key]-fg[key])<1,`${shape} ${width}: ${key}`);assert.equal(await frame.locator('.photo-pair-fg').evaluate(i=>getComputedStyle(i).pointerEvents),'none');assert.equal(await frame.locator('.photo-pair-fg').getAttribute('role'),null);}else assert.equal(await frame.locator('.photo-pair-fg').count(),0);
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
assert(await p.locator('.clink-cups img').evaluateAll(imgs=>imgs.length===2&&imgs.every(img=>{const css=getComputedStyle(img);return css.transform==='none'&&css.rotate==='none';})),`lite cups must stay level at ${width}px`);
await p.screenshot({path:path.join(out,`${width}-${shape}-${cutout}.png`)});
await frame.locator('img').first().click();assert(await p.locator('dialog.sh-xem').evaluate(d=>d.open));assert((await p.locator('dialog.sh-xem img').getAttribute('src')).includes('background.svg'));await p.keyboard.press('Escape');assert.deepEqual(errors,[]);await p.close();passed++;
}console.log(`${passed}/12 cutout alignment, fallback and native viewer cases PASS`);
for(const [width,height] of [[320,568],[375,600],[390,844]]){const p=await browser.newPage({viewport:{width,height}});await p.goto(`http://127.0.0.1:${server.address().port}/?tier=lite&long=1`);await p.waitForFunction(()=>window.__sayhello);await p.evaluate(()=>document.fonts.ready);const button=await p.locator('[data-open]').boundingBox();assert(button.y>=0&&button.y+button.height<=height,`long cover ${width}: ${button.y+button.height}`);await p.screenshot({path:path.join(out,`${width}-long-cover.png`)});await p.locator('[data-open]').click();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.close();console.log('Long names and missing families PASS',width);}
}finally{await browser.close();await new Promise(r=>server.close(r));}


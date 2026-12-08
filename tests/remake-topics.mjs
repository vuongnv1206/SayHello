import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {listThemeSources} from '../packages/theme-catalog.mjs';
import {renderDocument} from '../packages/engine/src/index.js';
const ids=process.argv.slice(2),selected=listThemeSources().filter(source=>ids.length?ids.includes(source.id):source.collection.id==='codex-antigravity');
const root=process.cwd(),themes=new Map();
for(const source of selected)themes.set(source.id,{...source,theme:(await import(pathToFileURL(path.join(source.dir,'theme.js')))).default,demo:JSON.parse(await fs.readFile(path.join(source.dir,'demo.json'),'utf8'))});
assert(themes.size,'No selected themes');
const mime={'.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://x'),match=/^\/demo\/([a-z-]+)\/$/.exec(url.pathname);
 if(match&&themes.has(match[1])){const {theme,demo}=themes.get(match[1]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end(renderDocument(theme,{...demo,apiUrl:'',sheetUrl:''},{assetBase:`/_e/themes/${theme.id}/`,themeUrl:`/_e/themes/${theme.id}/`,topic:url.searchParams.get('topic')||''}));return;}
 const mounts=[['/_e/engine/',path.join(root,'packages/engine/src')],['/assets/',path.join(root,'apps/web/public/assets')],...[...themes.values()].map(t=>[`/_e/themes/${t.id}/`,t.dir])];
 for(const [prefix,base] of mounts){if(!url.pathname.startsWith(prefix))continue;const file=path.resolve(base,decodeURIComponent(url.pathname.slice(prefix.length)));if(!file.startsWith(base+path.sep))break;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));return;}
 res.writeHead(404);res.end();
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch(),failures=[];
try{for(const {id,theme} of themes.values())for(const topic of theme.topics){const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:''}));
 await page.goto(`http://127.0.0.1:${server.address().port}/demo/${id}/?topic=${topic.id}&tier=lite&open=1`);await page.waitForFunction(()=>window.__sayhello?.opened);
 const actual=await page.locator(`.theme-${id}`).evaluate((el,keys)=>Object.fromEntries(keys.map(key=>[key,getComputedStyle(el).getPropertyValue(key).trim()])),Object.keys(topic.vars));
 for(const [key,value] of Object.entries(topic.vars))if(actual[key]!==value)failures.push(`${id}/${topic.id}: ${key}=${actual[key]}, expected ${value}`);
 console.log('Checked topic inheritance',id,topic.id);await page.close();
}assert.deepEqual(failures,[],'Topic variables must reach the actual theme, including engine controls');
}finally{await browser.close();await new Promise(r=>server.close(r));}

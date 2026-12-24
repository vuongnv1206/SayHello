import {lanh} from '../../packages/themes/gio-lanh/lanh.js';
// Local renderer for visual review, without Next.js or writes to customer data.
// node tests/theme-review.mjs --capture test-results/remake/before [theme ids...]
// node tests/theme-review.mjs --serve [theme ids...] (port 4318)
import { remake, directions } from './remake/remake.mjs';
import http from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderDocument } from '../../packages/engine/src/index.js';
import { listThemeSources } from '../../packages/theme-catalog.mjs';
import { launchBrowser, createSafeContext } from './e2e/lib/browser.mjs';

import { STANDARD_DEMOS as reviewDemos } from '../../packages/standard-kit/src/index.js';
const root = resolve('.');
import {proof} from '../../packages/themes/gio-lanh/proof.js';
import {study} from '../../packages/themes/gio-lanh/study.js';
const [mode, ...args] = process.argv.slice(2);
const output = mode === '--capture' ? resolve(args.shift()) : '';
const selected = args;
const sources = listThemeSources().filter(x => x.collection.folder === 'themes' && (!selected.length || selected.includes(x.id)));
const entries = new Map(await Promise.all(sources.map(async x => [x.id, {
  ...x, theme: (await import(pathToFileURL(join(x.dir, 'theme.js')).href)).default,
  demo: JSON.parse(readFileSync(join(x.dir, 'demo.json'), 'utf8')),
}])));
// Standard Kit uses the same generated entry points as the web app (run sync-engine first).
if (selected.length) {
  const { STANDARD_THEMES, STANDARD_DEMOS } = await import('../../packages/standard-kit/src/index.js');
  for (const id of selected) if (Object.hasOwn(STANDARD_THEMES, id)) {
    entries.set(id, { id, theme: STANDARD_THEMES[id], demo: STANDARD_DEMOS[id] });
  }
}
const {drafts:heritageDrafts}=await import('../../packages/standard-kit/src/editions/heritage-catalog.js');
for(const entry of heritageDrafts)if(selected.includes(entry.id))entries.set(entry.id,entry);
if (!selected.length || selected.includes('da-yen')) {
  const theme = (await import('../../packages/themes/thap-ly/da-yen.js')).default;
  const demo = JSON.parse(readFileSync('packages/themes/thap-ly/da-yen.json', 'utf8'));
  entries.set(theme.id, { id:theme.id, theme, demo });
}
if (!selected.length || selected.includes('dam-sen-v2')) {
  const theme = (await import('../../packages/themes/dam-sen/v2.js')).default;
  const demo = JSON.parse(readFileSync('packages/themes/dam-sen/v2.json', 'utf8'));
  entries.set(theme.id, { id:theme.id, theme, demo });
}
if (!selected.length || selected.includes('son-mai-vip')) {
  const theme = (await import('../../packages/themes/son-mai/vip.js')).default;
  const demo = JSON.parse(readFileSync('packages/themes/son-mai/vip.json', 'utf8'));
  entries.set(theme.id, { id: theme.id, theme, demo });
}
for (const edition of ['standard', 'vip']) {
  const id = 'gio-lanh-' + edition;
  if (selected.length && !selected.includes(id)) continue;
  const theme = (await import('../../packages/themes/gio-lanh/' + edition + '.js')).default;
  const demo = JSON.parse(readFileSync('packages/themes/gio-lanh/demo.json', 'utf8'));
  entries.set(id, { id, theme, demo: { ...demo, slug: 'demo-' + id } });
}
if (selected.includes('gio-lanh-nhat-quang')) {
  const theme = (await import('../../packages/themes/gio-lanh/nhat-quang/theme.js')).default;
  const demo = JSON.parse(readFileSync('packages/themes/gio-lanh/demo.json', 'utf8'));
  entries.set(theme.id, {id:theme.id, theme, demo:{...demo,slug:'demo-'+theme.id}});
}
import { editions, customFiles } from './edition-list.mjs';
const pilots=['hai-mien','phong-su-cuoi','tin-hy'];
for(const [id,source] of editions) {
  if(!selected.includes(id)) continue;
  const {STANDARD_DEMOS} = await import('../../packages/standard-kit/src/index.js');
  const path = customFiles.get(id) || 'standard-kit/src/editions/'+id;
  const theme = (await import('../../packages/'+path+'.js')).default;
  const demo = STANDARD_DEMOS[source] || JSON.parse(readFileSync(source,'utf8'));
  entries.set(id,{id,theme,demo:{...demo,slug:'demo-'+id}});
}
if(selected.includes('vows')){
  const {default:theme}=await import('../../packages/standard-kit/src/editions/vows.js');
  const {default:demo}=await import('./vows-demo.mjs');
  entries.set('vows',{id:'vows',theme,demo});
}
const types = { '.ttf':'font/ttf', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.mp3':'audio/mpeg' };
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (code, type, body) => { res.writeHead(code, {'Content-Type':type}); res.end(body); };
  if(entries.has('vows')){
    if(url.pathname==='/_e/themes/vows/theme.js')
      return send(200,types['.js'],"export {default} from '/_e/standard-kit/editions/vows.js';");
    if(url.pathname==='/_e/standard-kit/editions/vows.js')
      return send(200,types['.js'],readFileSync('packages/standard-kit/src/editions/vows.js'));
    if(url.pathname==='/_e/themes/vows/theme.css')
      return send(200,'text/css; charset=utf-8',readFileSync('packages/standard-kit/src/editions/vows.css'));
  }
  const studio = join(root,'docs/collections/design-briefs/full');
  const files = {'/gio-lanh/':'tiers.html','/tiers.css':'tiers.css','/tiers.js':'tiers.js','/tranh.png':'tranh.png'};
  if(Object.hasOwn(files,url.pathname) && existsSync(join(studio,files[url.pathname]))){
    const file = files[url.pathname];
    return send(200,types[extname(file)] || 'text/html; charset=utf-8',readFileSync(join(studio,file)));
  }
  if (url.pathname === '/remake.mjs' || url.pathname === '/remake.css') {
    return send(200, url.pathname.endsWith('css') ? 'text/css' : 'text/javascript', readFileSync(join(root,'tests/remake',url.pathname.slice(1))));
  }
  const heritageFile=/^\/heritage\/([a-z-]+)\/theme\.(js|css)$/.exec(url.pathname);
  if(heritageFile&&heritageDrafts.some(x=>x.id===heritageFile[1])){
   const base='/_e/standard-kit/editions/'+(heritageFile[1]==='trau-cau-premium'?'trau-cau':heritageFile[1]);
   return heritageFile[2]==='css'?send(200,types['.css'],'@import "'+base+'.css";'):send(200,types['.js'],'export {default} from "'+base+'.js";');
  }
  const editionFile = /^\/editions\/([a-z-]+)\/theme\.(js|css)$/.exec(url.pathname);
  if(editionFile && editions.has(editionFile[1])){
    const path='/_e/'+(customFiles.get(editionFile[1]) || 'standard-kit/editions/'+editionFile[1]);
    return editionFile[2]==='css' ? send(200,types['.css'],'@import "'+path+'.css";') :
      send(200,types['.js'],'export {default} from "'+path+'.js";');
  }
  const module = /^\/remake\/([a-z-]+)\/theme\.(js|css)$/.exec(url.pathname);
  if (module && Object.hasOwn(directions, module[1])) {
    const base = '/_e/themes/' + module[1];
    if (module[2] === 'css') return send(200,'text/css','@import "/remake.css";');
    return send(200,'text/javascript','import theme from "' + base + '/theme.js"; import {remake} from "/remake.mjs"; export default remake(theme);');
  }
  if(url.pathname==='/lanh-wide.svg')return send(200,'image/svg+xml',
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="720"><rect width="1600" height="720" fill="#ead6af"/><circle cx="125" cy="360" r="120" fill="#a44925"/><circle cx="1475" cy="360" r="120" fill="#26465b"/></svg>');
  const trial=/^\/(?:study|proof|lanh)\/(gio-lanh(?:-vip|-standard)?)\/theme\.(js|css)$/.exec(url.pathname);
  if(trial){
    if(url.pathname.startsWith('/lanh/')){
      if(trial[2]==='css')return send(200,types['.css'],'@import "/_e/themes/gio-lanh/lanh.css";');
      const file=trial[1].split('-')[2]||'theme';
      return send(200,types['.js'],"import base from '/_e/themes/gio-lanh/"+file+".js';import {lanh} from '/_e/themes/gio-lanh/lanh.js';export default lanh(base);");
    }
    if(url.pathname.startsWith('/proof/')){
      if(trial[2]==='css')return send(200,types['.css'],'@import "/_e/themes/gio-lanh/proof.css";');
      const file=trial[1].split('-')[2]||'theme';
      return send(200,types['.js'],"import base from '/_e/themes/gio-lanh/"+file+".js';import {proof} from '/_e/themes/gio-lanh/proof.js';export default proof(base);");
    }
    if(trial[2]==='css')return send(200,types['.css'],'@import "/_e/themes/gio-lanh/study.css";');
    const file={'gio-lanh':'theme','gio-lanh-standard':'standard','gio-lanh-vip':'vip'}[trial[1]];
    return send(200,types['.js'],`import base from '/_e/themes/gio-lanh/${file}.js'; import {study} from '/_e/themes/gio-lanh/study.js'; export default study(base);`);
  }
  const match = /^\/demo\/([^/]+)\/$/.exec(url.pathname);
  if (match && entries.has(match[1])) {
    const {id, theme, demo} = entries.get(match[1]);
    const audit=url.searchParams.get('fixture')==='audit';
    const data = structuredClone(audit ? reviewDemos['lich-ban'] : demo);
    if(id==='tap-chi-an-pham'){
      const pic=n=>'/_e/themes/gio-lanh/images/sunrise/anh'+n+'.jpg';
      data.images={hero:pic(1),preview:pic(1),bride:pic(5),groom:pic(4),thanks:pic(6),album:[3,7,8,2].map(pic)};
    }
    if(id==='da-yen-anh-nen'||id==='dam-sen-mat-ho'){
      data.images.album.push(...['street','gate','table'].map(k=>'/_e/standard-kit/assets/'+k+'.webp').filter(src=>!data.images.album.includes(src)));
    }
    if(editions.has(id)){
      // The additional stills are preview fixtures only. Never substitute them for guest photos.
      const coast=n=>'/_e/themes/bien-som/images/coast/'+n+'.webp';
      const sun=n=>'/_e/themes/gio-lanh/images/sunrise/anh'+n+'.jpg';
      const kit=n=>'/_e/standard-kit/assets/'+n+'.webp';
      const details={
        'tap-chi-an-pham':[kit('table'),kit('tea'),kit('street')],
        'hong-thiep-song-hy':[sun(7),sun(8),kit('tea')],
        'tan-cay-chang-vang':[sun(7),kit('table'),sun(8)],
        'da-yen-anh-nen':[sun(7),sun(8),kit('tea')],
        'dam-sen-mat-ho':[sun(2),sun(7),sun(8)],
      };
      const album=data.images.album;
      data.images.album=[album[0],...(details[id]||['sail','walk','dinner'].map(coast)),...album.slice(1)];
    }
    const sample = {hero:data.images.hero || data.images.album?.[0],bride:data.images.bride || data.images.album?.[1]};
    const fixture = url.searchParams.get('fixture');
    // Shared layout fixture with still-life artwork and no human subjects.
    if (fixture === 'common'||audit) {
      const art = name => '/_e/themes/thap-ly/art/' + name + '.webp';
      data.images = {
        hero: art('thap-day'), preview: art('thap-day'), bride: art('hoa-a'),
        groom: art('hoa-b'), thanks: art('thap-rong'),
        album: ['chai','den','ly-phai','ly-trai','no-xanh-ruou-nut'].map(art),
      };
    }
    if(audit){
      data.slug='demo-'+id;
      data.guestGroups=[{id:'first',events:[0]}];
      if(url.searchParams.has('long')){
        data.groom.short='Nguyá»…n HoÃ ng PhÆ°Æ¡ng NguyÃªn';
        data.bride.short='Tráº§n Thá»‹ Ngá»c Quá»³nh Anh';
        data.events.forEach(e=>e.address='ÄÆ°á»ng ven sÃ´ng, khu phá»‘ cÃ³ Ä‘á»‹a chá»‰ ráº¥t dÃ i, phÆ°á»ng Kim Long, thÃ nh phá»‘ Huáº¿');
      }
    }
    if (fixture === 'single-invite') data.guestGroups=[{id:'first',events:[0]}];
    if (fixture === 'empty') Object.assign(data,{families:[],events:[],accounts:[],images:{album:[]},music:'',places:[]});
    if (fixture === 'long') {
      data.groom.short = 'Nguyá»…n HoÃ ng PhÆ°Æ¡ng NguyÃªn'; data.bride.short = 'Tráº§n Thá»‹ Ngá»c Quá»³nh Anh';
      data.events.forEach(e => {e.address = 'ÄÆ°á»ng ven sÃ´ng, khu phá»‘ cÃ³ Ä‘á»‹a chá»‰ ráº¥t dÃ i\nPhÆ°á»ng Kim Long, ThÃ nh phá»‘ Huáº¿';});
    }
    if (fixture === 'bride-first') data.order = 'bride-first';
    if (fixture === 'two-photos') data.images = {album:[sample.hero,sample.bride]};
    if (fixture === 'duplicate') data.images = {hero:sample.hero,groom:sample.hero,bride:sample.hero,thanks:sample.hero,album:[sample.hero,sample.bride,sample.hero]};
    if(id==='vows'){
      if(fixture==='wide-print')data.images={hero:'/lanh-wide.svg',album:[]};
      if(fixture==='plain'){data.story=[];delete data.privateNote;delete data.dressCode;}
    }
    if(pilots.includes(id)||id==='vows'){
      if(id==='tin-hy')data.kind='bao-hy';
      if(fixture==='one')data.images={hero:sample.hero,album:[]};
      if(fixture==='single')data.events=data.events.slice(0,1);
    }
    const revised = url.searchParams.has("remake") && Object.hasOwn(directions, id);
    const trialMode=(url.searchParams.has('lanh')||url.searchParams.has('study')||url.searchParams.has('proof')) && ['gio-lanh','gio-lanh-standard','gio-lanh-vip'].includes(id);
    if (trialMode && !fixture) {
      // Lead with the couple, not a vase. Keep every demo photo available.
      const order = [1,3,5,6,2,0,4,7];
      for (const key of ['album','captions']) {
        const values = data.images[key];
        if (values?.length === order.length) data.images[key]=order.map(i=>values[i]);
      }
    }
    if (trialMode && fixture === 'wide-print') {
      data.images={hero:'/lanh-wide.svg',album:[sample.hero,sample.bride]};
    }
    if (trialMode && fixture === 'evening') {
      data.images={hero:data.images.hero,album:[]};
      data.events=data.events.filter(e=>e.main);
      data.accounts=[];
      data.guestGroups=[];
    }
    const lanhMode=trialMode && url.searchParams.has("lanh");
    const design=trialMode && url.searchParams.has('proof');
    let html = renderDocument(lanhMode ? lanh(theme) : design ? proof(theme) : trialMode ? study(theme) : revised ? remake(theme) : theme,data,{assetBase:`/_e/themes/${theme.baseTheme || id}/`,themeUrl:lanhMode ? "/lanh/"+id+"/" : design ? "/proof/"+id+"/" : trialMode ? "/study/"+id+"/" : heritageDrafts.some(x=>x.id===id)?'/heritage/'+id+'/':audit ? '/_e/themes/'+id+'/' : editions.has(id) ? '/editions/'+id+'/' : id==='gio-lanh-nhat-quang' ? '/_e/themes/gio-lanh/nhat-quang/' : id==='thiep-noi-anh-vip' ? '/_e/standard-kit/relief/' : revised ? `/remake/${id}/` : `/_e/themes/${id}/`,topic:url.searchParams.get('topic') || undefined});
    const edition=url.searchParams.get('edition');
    if(existsSync(join(studio,'tiers.js')) && id==='gio-lanh' && ['standard','premium','vip'].includes(edition)){
      html=html.replace('</head>',`<link rel="stylesheet" href="/tiers.css"><script defer src="/tiers.js"></script></head>`);
    }
    return send(200,'text/html; charset=utf-8',html);
  }
  if (url.pathname === '/') return send(200,'text/html; charset=utf-8',`<!doctype html><meta name="viewport" content="width=device-width"><title>Review máº«u thiá»‡p</title><body style="font:18px system-ui;padding:32px"><h1>Review máº«u thiá»‡p</h1>${[...entries.values()].map(x=>`<p><a href="/demo/${x.id}/${Object.hasOwn(directions,x.id) ? '?remake' : ''}">${x.theme.name}</a></p>`).join('')}`);
  if (url.pathname === '/favicon.ico') return send(204,'image/x-icon','');
  const mounts = [['/_e/engine/',join(root,'packages/engine/src')],['/assets/',join(root,'apps/web/public/assets')], ...sources.map(x=>[`/_e/themes/${x.id}/`,x.dir]),['/_e/',join(root,'apps/web/public/_e')]];
  for (const [prefix, base] of mounts) if (url.pathname.startsWith(prefix)) {
    const file = resolve(base,decodeURIComponent(url.pathname.slice(prefix.length)));
    if (file.startsWith(resolve(base)+sep) && existsSync(file) && statSync(file).isFile()) return send(200,types[extname(file)]||'application/octet-stream',readFileSync(file));
  }
  send(404,'text/plain','Not found');
});
await new Promise(ok=>server.listen(mode==='--serve'?Number(process.env.REVIEW_PORT || 4318):0,'127.0.0.1',ok));
const base = `http://127.0.0.1:${server.address().port}`;
console.log(base);
if (mode === '--capture') {
  const browser=await launchBrowser();
  try {
    for (const {id,theme} of entries.values()) {
      const dir=join(output,id); mkdirSync(dir,{recursive:true});
      const topics=theme.topics?.length?theme.topics:theme.palettes || [{id:''}];
      for (const width of [320,390,1440]) {
        const height=width===320?568:width===390?844:900;
        const session=await createSafeContext(browser,{webUrl:base,viewport:{width,height},reducedMotion:'reduce'});
        const {page}=await session.newTrackedPage();
        try {
          await page.goto(`${base}/demo/${id}/?k=KhÃ¡ch%20má»i`,{waitUntil:'networkidle'});
          await page.waitForFunction(()=>document.documentElement.classList.contains('sh-ready'));
          await page.screenshot({path:join(dir,`cover-${width}.png`)});
          await page.goto(`${base}/demo/${id}/?open=1&tier=lite`,{waitUntil:'networkidle'});
          await page.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=650){scrollTo(0,y);await new Promise(r=>setTimeout(r,20));}scrollTo(0,0); });
          await page.screenshot({path:join(dir,`body-${width}.png`),fullPage:true});
          if(width===390) for(const topic of topics) {
            await page.goto(`${base}/demo/${id}/?topic=${topic.id}`,{waitUntil:'networkidle'});
            await page.screenshot({path:join(dir,`palette-${topic.id}.png`)});
          }
        } finally {await session.ctx.close();}
      }
      console.log(`Captured ${id}`);
    }
  } finally {await browser.close(); server.close();}
} else if(mode!=='--serve') {server.close();throw Error('Use --capture <dir> [ids] or --serve [ids]');}

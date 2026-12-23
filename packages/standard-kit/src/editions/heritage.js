import {defineTheme,html,parts,mapUrl} from '@sayhello/engine';
import {STANDARD_THEMES} from '../catalog.js';
import {buildEdition,pictures} from '../layouts/edition.js';
import {gioCua,ngayDu,renderCountdownAndCal} from '../helpers.js';
const betel=()=>html`<svg class="betel" viewBox="0 0 180 120" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="betel-leaf"><path d="M89 106C67 88 22 64 27 35C31 11 59 10 74 30C87 8 117 14 121 38C126 65 101 90 89 106Z" fill="var(--sk-bg)"/><path d="M89 106Q63 63 74 30M76 80Q48 65 38 42M70 61Q52 48 49 31M79 88Q97 62 108 45M73 65Q87 44 100 32" stroke-width=".65"/></g><g class="areca"><path d="M116 110Q132 64 150 12M127 76Q111 46 150 12Q172 52 127 76Z"/><path d="M150 12Q148 46 127 76M131 61L151 49M138 45L152 33" stroke-width=".65"/><ellipse cx="117" cy="97" rx="10" ry="14" transform="rotate(25 117 97)" fill="var(--sk-bg)"/><path d="M121 85Q112 98 113 108" stroke-width=".65"/></g></svg>`;
const textile=()=>html`<div class="silk-surface" aria-hidden="true"><span></span><span></span><span></span></div>`;
const pair=c=>html`<span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span>`;
export function heritage(id,name,source,style){
 const base=STANDARD_THEMES[source];
 const built=buildEdition(style==='silk'?'aodai':'paper');
 const scenes=built.scenes.map(scene=>{
  const render=scene.render;
  const mount=scene.mount;

  return {...scene,...scene.id==='album'?{when:c=>c.data.images?.albumSlots?.length?c.album.length>0:pictures(c).album.length>0}:{},mount(el,c){
   const dispose=mount?.(el,c);
   let observer;
   const rail=el.querySelector('.heritage-rail');
   if(rail){
    const controls=[...el.querySelectorAll('.heritage-proofs button')];
    const update=()=>{const index=Math.round(rail.scrollLeft/Math.max(1,rail.clientWidth));controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))};
    controls.forEach((b,i)=>b.addEventListener('click',()=>rail.children[i].scrollIntoView({behavior:c.reduced?'instant':'smooth',block:'nearest',inline:'start'})));
    rail.addEventListener('scroll',update,{passive:true});update();
   }
   const targets=el.querySelectorAll('.heritage-motion');
   if(!c.reduced&&typeof IntersectionObserver!=='undefined'){
    observer=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.classList.toggle('arrived',e.isIntersecting)}),{threshold:.12});
    targets.forEach(t=>observer.observe(t));
   }
   return ()=>{observer?.disconnect();if(typeof dispose==='function')dispose();};
  },render:c=>{
   if(scene.id==='bia')return html`<div class="heritage-cover ${style}"><div class="cover-leaf">${style==='silk'?textile():''}${style==='pair'?betel():''}<p>THIỆP MỜI CƯỚI</p>${pictures(c).hero?html`<img src="${pictures(c).hero}" alt="${c.names.pair}">`:''}<h1>${pair(c)}</h1><p>Trân trọng kính mời ${c.guest('Quý khách')}</p><button data-open type="button">Mở thiệp</button>${style==='pair'?html`<div class="betel-fold" aria-hidden="true"><span></span><span></span></div>`:''}</div><div class="cover-fold" aria-hidden="true"></div></div>`;
   if(scene.id==='album'){
    const list=c.data.images?.albumSlots?.length?[...c.album]:pictures(c).album;
    return html`<div class="heritage ${style} album-page">${style==='silk'?textile():''}<header>${style==='pair'?betel():''}<p>ẢNH CƯỚI</p><h2>${pair(c)}</h2></header>
     <div class="heritage-rail" role="region" aria-label="Album ảnh cưới, vuốt để xem" tabindex="0" data-album-layout="editorial">${list.map((src,i)=>html`<figure class="heritage-motion"><img src="${src}" loading="lazy" alt="Ảnh cưới ${i+1}"><figcaption>${c.captions[c.album.indexOf(src)]||''}</figcaption></figure>`)}</div>
     ${list.length>1?html`<div class="heritage-proofs" data-no-zoom>${list.map((src,i)=>html`<button type="button" aria-label="Đến ảnh ${i+1}"><img src="${src}" alt="" loading="lazy"></button>`)}</div>`:''}</div>`;
   }
   if(scene.id==='su-kien')return html`<div class="heritage ${style} schedule-page">${style==='silk'?textile():''}<p>LỊCH CƯỚI</p><h2>Trân trọng kính mời</h2>${style==='pair'?betel():''}<div class="heritage-events">${c.events.map((e,i)=>html`<article class="heritage-motion" data-ev="${i}"><span class="event-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><h3>${e.title}</h3><strong>${gioCua(e.date)}</strong><p>${ngayDu(parts(e.date))}</p><p>${e.venue}</p><address>${e.address||''}</address>${e.address||e.venue?html`<a href="${mapUrl({...e,label:e.venue})}" target="_blank" rel="noopener">Xem bản đồ ↗</a>`:''}${e.ics?html`<a href="${e.ics}">Lưu lịch</a>`:''}</article>`)}</div><div data-ev="${c.events.indexOf(c.main)}">${renderCountdownAndCal(c,'ed')}</div></div>`;
   return html`<div class="heritage ${style} section-${scene.id}">${style==='silk'?textile():html`<div class="seam" aria-hidden="true"></div>`}${style==='pair'&&['doi-lua','rsvp','cam-on'].includes(scene.id)?html`<div class="betel-join">${betel()}</div>`:''}${render(c)}</div>`;
  }};
 });
 return defineTheme({...base,id,name,tier:'premium',layout:base.layout,gateMs:900,moment:{...built.moment,id,durationMs:870},scenes});
}

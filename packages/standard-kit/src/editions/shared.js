import {bindFilmstrip} from '../relief/drag.js';
import {pictures} from '../layouts/edition.js';
import {withPages} from './pages.js';
import {html,parts} from '@sayhello/engine';
import {gioCua,ngayDu,renderEvents,renderCountdownAndCal} from '../helpers.js';

// Only override the scenes with edition-specific art or mechanics.
export function edition(base,id,name,tier,changes,extras={}) {
  return withPages({...base,id,name,tier,...extras,
    scenes:base.scenes.map(s=>({...s,...changes[s.id]}))});
}
export function scene(base,id) {
  return base.scenes.find(s=>s.id===id);
}
export function after(scene,enhance) {
  return {mount(el,ctx) {
    scene.mount?.(el,ctx);
    enhance(el,ctx);
  }};
}
export function schedule(ctx,title) {
  return html`<div class="ed-page agenda">
    <h2 class="ed-in">${title}</h2>
    ${renderEvents(ctx,'ed')}
    <div class="calendar-sheet" data-ev="${ctx.events.indexOf(ctx.main)}">${renderCountdownAndCal(ctx,'ed')}</div>
  </div>`;
}
export function tickets(ctx) {
  return html`<div class="ticket-lines">${ctx.events.map((e,i)=>html`
    <div data-ev="${i}"><strong>${gioCua(e.date)}</strong><span>${e.title}<br>${e.venue || ngayDu(parts(e.date))}</span></div>`)}
  </div>`;
}
// Native horizontal scrolling, arrow keys, clickable proofs and full-resolution lightbox.
export function prints(list,title,cls='',captions=[]) {
  return html`<div class="folio ${cls}" data-album-layout="editorial">
    <h2>${title}</h2>
    <div class="rail" tabindex="0" role="region" aria-label="${title}">
      ${list.map((src,i)=>html`<figure><img src="${src}" alt="${captions[i] || 'Ảnh cưới '+(i+1)}" data-caption="${captions[i] || ''}" loading="lazy"></figure>`)}
    </div>
    ${list.length>1 ? html`<div class="contacts" data-no-zoom>${list.map((src,i)=>html`
      <button type="button" aria-label="Xem ảnh ${i+1}"><img src="${src}" alt="" loading="lazy"></button>`)}</div>`:''}
  </div>`;
}
export function bindPrints(el,ctx,onChange) {
  const rail=el.querySelector('.rail');
  if(!rail?.children.length)return;
  const buttons=[...el.querySelectorAll('.contacts button')];
  bindPrintRail(rail,buttons,ctx,onChange);
}

export function bindPrintRail(rail,buttons,ctx,onChange) {
  const frames=[...rail.children];
  const count=frames.length;
  if(count<2 || !buttons.length)return;
  const strip=buttons[0].parentElement;
  rail.style.position='relative';
  let current=-1;
  const distance=frame=>Math.abs(frame.offsetLeft+frame.offsetWidth/2-rail.scrollLeft-rail.clientWidth/2);
  const update=()=>{
    const slides=[...rail.children];
    const best=slides.reduce((a,b)=>distance(a)<=distance(b)?a:b);
    const i=slides.indexOf(best)%count;
    if(i===current)return;
    current=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    if(!strip.classList.contains('dragging'))ctx.centerThumb?.(strip,buttons[i]);
    if(typeof onChange==='function')onChange(i,frames[i]);
  };
  const ctrl=bindFilmstrip(rail,strip,update,ctx);
  const jump=i=>{
    ctrl.pause();
    const candidates=[...rail.children].filter((_,j)=>j%count===(i+count)%count);
    const frame=candidates.reduce((a,b)=>distance(a)<=distance(b)?a:b);
    rail.scrollTo({left:frame.offsetLeft-(rail.clientWidth-frame.offsetWidth)/2,
      behavior:ctx.reduced||ctx.effectsOff?'instant':'smooth'});
  };
  buttons.forEach((b,i)=>b.onclick=()=>jump(i));
  rail.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    jump(current+(e.key==='ArrowRight'?1:-1));
  });
  update();
}

export function coverFirst(ctx,style){
  const {hero,album}=pictures(ctx,style);
  return album.includes(hero)?[hero,...album.filter(src=>src!==hero)]:album;
}

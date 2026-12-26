import {eventTimes,html, parts, mapUrl} from '@sayhello/engine';
import {ngayDu, gioCua, renderCountdownAndCal} from '../helpers.js';
import {pictures} from './edition.js';
import {buildCorrespondence} from './correspondence.js';

const trail = () => html`<svg class="trail" viewBox="0 0 300 74" fill="none" stroke="currentColor" aria-hidden="true">
  <path d="M0 47Q42 12 93 34T190 38T300 16M0 52Q42 17 93 39T190 43T300 21" opacity=".38"/>
  <path class="journey" d="M28 21C36 73 130 72 145 38S234 8 271 54" pathLength="1" stroke-width="1.6"/>
  <circle cx="28" cy="21" r="5"/><circle cx="271" cy="54" r="5"/><circle cx="145" cy="38" r="3" fill="currentColor"/>
</svg>`;

function cover(ctx,book){
 const {hero}=pictures(ctx);
 return html`<div class="ed-cover"><div class="ed-front">
   <p class="ed-kicker">${({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn'}</p>
   ${hero?html`<figure class="ed-photo"><img src="${hero}" alt="${ctx.names.pair}"></figure>`:''}
   <h1><span>${ctx.names.first}</span><i>&amp;</i><span>${ctx.names.second}</span></h1>
   ${book?'':trail()}
   <p class="ed-date">${ngayDu(parts(ctx.main?.date || ctx.date))}</p>
   <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
   <button type="button" data-open>${book?'Mở sổ':'Mở thiệp'}</button>
 </div></div>`;
}

function mountBook(el,ctx){
 const album=el.querySelector('.ed-album');
 el.querySelector('.sign-book')?.addEventListener('click',()=>{
   const target=ctx.scene('luu-but');
   target?.scrollIntoView({behavior:ctx.reduced?'auto':'smooth'});
   target?.focus({preventScroll:true});
 });
 const pages=[...album.children];
 if(pages.length<2)return;
 const controls=el.querySelector('.turn');
 const buttons=controls.querySelectorAll('button');
 let current=0;
 function show(next){
   const back=next<current;
   current=next;
   pages.forEach((page,i)=>{page.hidden=i!==current;});
   if(!ctx.reduced)pages[current].animate([
     {transform:'perspective(950px) rotateY('+(back?-55:55)+'deg)',opacity:.35},
     {transform:'none',opacity:1}
   ],{duration:520,easing:'ease-out'});
   controls.querySelector('output').textContent='Trang '+(current+1)+' / '+pages.length;
   buttons[0].disabled=!current;
   buttons[1].disabled=current===pages.length-1;
 }
 controls.hidden=false;
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>show(current+(i?1:-1))));
 show(0);
}

function stops(ctx){
 return html`<div class="stops">${ctx.events.map((e,i)=>{
   const href=e.address || e.venue || e.coords ? mapUrl({...e,label:e.venue}):'';
   return html`<article data-ev="${i}" class="stop ed-in">
     <p class="ed-kicker">${e.title || 'Lễ cưới'}</p>
     <h3>${e.venue}</h3><p>${e.address}</p>
     ${!ctx.announce && ctx.kind!=='cam-on'?html`<strong>${gioCua(e.date)}</strong>`:''}
     <p>${ngayDu(parts(e.date))}</p><p>${e.lunar || ''}</p>
     ${eventTimes(ctx,e)}${href?html`<a href="${href}" class="ed-link" target="_blank" rel="noopener">Chỉ đường</a>`:''}
     ${e.ics && !ctx.announce?html`<a class="ed-link" href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}
   </article>`;
 })}</div>`;
}

export function buildKeepsake(book){
 const base=buildCorrespondence(false);
 const scenes=Object.fromEntries(base.scenes.map(scene=>[scene.id,scene]));
 scenes.bia.render=ctx=>cover(ctx,book);
 const album=scenes.album.render;
 const finale=scenes['cam-on'].render;

 if(book){
   scenes.album.render=ctx=>html`<div class="volume">${album(ctx)}
    <div class="turn" hidden><button type="button">Trang trước</button><output aria-live="polite"></output><button type="button">Trang sau</button></div>
    ${ctx.has('guestbook')?html`<button class="sign-book" type="button">Viết vào sổ</button>`: ''}</div>`;
   scenes.album.mount=mountBook;
 }else{
   scenes['su-kien'].render=ctx=>html`<div class="ed-page itinerary">
    <h2 class="ed-in">Nơi đón khách</h2>${trail()}
    <div class="choose" hidden></div>${stops(ctx)}
    ${ctx.has('countdown')?html`<div class="main-clock" data-ev="${ctx.events.indexOf(ctx.main)}">${renderCountdownAndCal(ctx,'ed')}</div>`:''}
   </div>`;
   scenes['su-kien'].mount=el=>{
     const stops=[...el.querySelectorAll('.stop:not([hidden])')];
     if(stops.length<2)return;
     const nav=el.querySelector('.choose');
     const clock=el.querySelector('.main-clock:not([hidden])');
     nav.hidden=false;
     stops.forEach(stop=>{
       const btn=document.createElement('button');
       btn.type='button';
       btn.textContent=[stop.querySelector('.ed-kicker').textContent,stop.querySelector('strong')?.textContent].filter(Boolean).join(' · ');
       btn.addEventListener('click',()=>{
         stops.forEach(s=>{s.hidden=s!==stop;});
         if(clock)clock.hidden=clock.dataset.ev!==stop.dataset.ev;
         for(const b of nav.children)b.setAttribute('aria-pressed',String(b===btn));
       });
       nav.append(btn);
     });
     const main=stops.findIndex(s=>s.dataset.ev===clock?.dataset.ev);
     nav.children[Math.max(0,main)].click();
   };
   scenes['cam-on'].render=ctx=>html`<div class="arrival">${trail()}${finale(ctx)}</div>`;
 }
 const order=book?['doi-lua','album','luu-but','su-kien','rsvp','mung-cuoi']:['su-kien','rsvp','doi-lua','album','mung-cuoi','luu-but'];
 return {...base,gateMs:930,moment:{...base.moment,id:book?'journal':'route',verbLabel:book?'Mở sổ lưu niệm':'Theo lối hẹn',durationMs:900},
   scenes:['bia','mo-man',...order,'cam-on'].map(id=>scenes[id])};
}

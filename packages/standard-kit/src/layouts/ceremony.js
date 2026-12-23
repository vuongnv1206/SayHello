import { bindFilmstrip } from '../relief/drag.js';
import {html,parts} from '@sayhello/engine';
import {gioCua,ngayDu} from '../helpers.js';

import {buildCorrespondence} from './correspondence.js';
import {pictures} from './edition.js';

// All geometry is decorative. The dates, names and addresses remain selectable text.
function engraving(){
 return html`<svg class="etch" viewBox="0 0 320 124" fill="none" stroke="currentColor" aria-hidden="true">
 <path d="M5 116h310M34 111h252M44 105h232M51 39h218L160 5ZM73 34h174L160 12ZM48 44h224M55 49h210"/>
 ${[60,102,206,248].map(x=>html`<g transform="translate(${x} 50)"><path d="M-3 0h17v4H-3zM0 4v45h11V4M3 6v41M8 6v41M-3 49h17v5H-3z"/></g>`)}
 <path d="M123 104V87a37 37 0 0 1 74 0v17M129 104V87a31 31 0 0 1 62 0v17M136 104V87a24 24 0 0 1 48 0v17M160 63v41M136 87h48M143 70l17 17 17-17"/>
 <circle cx="160" cy="24" r="5"/><path d="M155 24h10m-5-5v10M54 47h212" stroke-width=".7"/>
 ${[0,1].map(i=>html`<g transform="translate(${320*i} 0) scale(${i?-1:1} 1)">
 <path d="M5 112Q-2 98 5 50Q13 98 5 112ZM16 112V72l31-15v55M8 72l39-22v7L16 76M22 111V89a9 9 0 0 1 18 0v22M31 81v30M22 92h18M76 104V74a10 10 0 0 1 20 0v30M86 64v40M76 77h20"/>
 </g>`)}
 </svg>`;
}

function hall(){
 // Each bay is a separate plane. The vanishing point stays on the doorway.
 return html`<div class="nave" aria-hidden="true"><div class="aisle-depth">
 <svg class="sunroom" viewBox="0 0 360 258">
 <path fill="#f6d99f" d="M105 220V111a75 75 0 0 1 150 0v109Z"/>
 <path fill="#fff3d3" d="M124 220V115a56 56 0 0 1 112 0v105Z"/>
 <g stroke="#a78251" fill="none"><path d="M180 37v183M105 111h150M145 111v109m70-109v109M127 58l106 106m0-106L127 164"/>
 <circle cx="180" cy="111" r="24"/></g></svg>
 ${[0,1,2,3].map(i=>html`<svg class="bay bay-${i}" viewBox="0 0 360 258">
 <path fill="var(--sk-deep)" d="M0 0H360V258H302V146a122 122 0 0 0-244 0v112H0Z"/>
 <g stroke="currentColor" fill="none">
 ${[0,6,19].map(d=>html`<path d="M${58-d} 248V146a${122+d} ${122+d} 0 0 1 ${244+2*d} 0v102"/>`)}
 ${Array.from({length:17},(_,k)=>html`<path transform="rotate(${k*10-80} 180 146)" d="M180 6v12" opacity=".55"/>`)}
 <path d="M174 6h12l-3 20h-6Z" fill="currentColor"/>
 ${[0,1].map(side=>html`<g transform="translate(${side*360} 0) scale(${side?-1:1} 1)">
 <path d="M32 143h34v6H32zm4 9h26v5H36zm0 80h26v6H36zm-6 9h38v7H30zM44 157v75m5-75v75m5-75v75"/>
 <path d="M0 258v-37h83v37M0 226h83M12 233h60v19H12Z" fill="var(--sk-deep)"/>
 <path d="M85 257v-47m-4 0h8v18h-8z" fill="#ffedb6"/>
 <path d="M85 207q-6-3 0-12q5 8 0 12" fill="#ffedb6"/>
 </g>`)}
 </g></svg>`)}
 <svg class="runner" viewBox="0 0 360 258"><path d="M112 258L171 190h18l59 68" fill="#f2d6a0"/><path d="M118 258l54-68h16l54 68" fill="#aa8154"/><path stroke="#be965d" d="M124 258l49-68m14 0 49 68"/></svg>
 </div></div>`;
}

function paperGarden(){
 const bloom=(x,y,size,angle)=>html`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
  ${[0,1,2,3,4,5,6,7].map(i=>html`<g transform="rotate(${i*45})">
   <path d="M0 2C-7-7-26-28-16-40L-10-39L-6-43L1-41L6-45Q26-42 12-17L0 2" fill="${i%3===0?'#ebd8c1':'#fffdf4'}" stroke="#d4ba97" stroke-width=".6"/>
   <path d="M0 0Q-8-21 1-41L6-45Q26-42 12-17Z" fill="${i%2?'#efdcc7':'#f8eddd'}"/>
   <path d="M-4-10L-10-30M0-9L-2-32M4-12L9-35" fill="none" stroke="#dfc6a3" stroke-width=".6"/>
  </g>`)}
  <circle r="7" fill="#ae713b"/>
  ${Array.from({length:13},(_,i)=>html`<circle transform="rotate(${i*360/13})" cy="-8" r="1.6" fill="#d7ac65"/>`)}
 </g>`;
 const spray=(x,y,a,n)=>html`<g transform="translate(${x} ${y}) rotate(${a}) scale(${n})">
  <path d="M0 0Q-12-64 12-120" fill="none" stroke="#ab9165" stroke-width="2"/>
  ${[-3,-5,-5,-4,-1,3,8].map((x,i)=>html`<g transform="translate(${x} ${-18-i*15}) scale(${i%2?1:-1} 1) rotate(${i*4-16})">
   <path d="M0 0Q25-6 22-38Q3-31 0 0" fill="#c5b492"/>
   <path d="M0 0Q14-17 22-38Q3-31 0 0" fill="#f2e6cf"/>
  </g>`)}
 </g>`;
 return html`<div class="garden-cut" aria-hidden="true">
 ${[-1,1].map(side=>html`<svg class="folio ${side<0?'verso':'recto'}" viewBox="0 0 360 212">
   <g transform="translate(180 0) scale(${side} 1)">
    <path fill="#af8058" d="M0 134L176 151V180L0 211Z"/>
    <path fill="#fffaf0" d="M0 130L176 150V178L0 208Z"/>
    <path fill="${side<0?'#e9d5b8':'#f1e1ca'}" d="M0 130L176 150L0 185Z"/>
    <path fill="none" stroke="#b99058" stroke-width=".8" d="M0 203L166 175V158"/>
    <path fill="#836344" opacity=".16" d="M0 152L102 167L0 190Z"/>
   </g>
 </svg>`)}
 <svg viewBox="0 0 360 212" class="stems">
  ${spray(177,183,-48,1.18)}${spray(191,182,35,1.32)}${spray(168,173,-17,1.22)}
  <path d="M179 184Q164 114 120 95M181 185Q183 103 206 55M180 186Q215 119 252 117" fill="none" stroke="#af9267" stroke-width="3"/>
  ${bloom(201,62,1.16,9)}${bloom(115,99,.88,20)}
 </svg>
 <svg class="bouquet" viewBox="0 0 360 212">
  ${spray(177,184,-73,.9)}${spray(181,183,74,1.03)}
  ${bloom(249,122,.72,-17)}${bloom(166,133,.94,27)}
  <path fill="#c69c6d" d="M165 179L197 177L193 185L170 187Z"/>
 </svg></div>`;
}
function hallColonnade(){
 // Three neutral geometric arch planes in 3D space framing the couple's portrait portal.
 return html`<div class="hall-arches" aria-hidden="true">
  <svg class="arch-plane arch-0" viewBox="0 0 340 356" fill="none" stroke="currentColor">
   <path d="M18 338V164a152 152 0 0 1 304 0v174" stroke-width="1.05" opacity=".78"/>
   <path d="M28 338V164a142 142 0 0 1 284 0v174" stroke-width=".6" opacity=".48"/>
   ${Array.from({length:17},(_,k)=>html`<path transform="rotate(${k*10-80} 170 164)" d="M170 12v10" stroke-width=".6" opacity=".42"/>`)}
   <path d="M164 10h12l-2.5 14h-7Z" fill="currentColor" stroke="none" opacity=".82"/>
   ${[0,1].map(side=>html`<g transform="translate(${side*340} 0) scale(${side?-1:1} 1)">
    <path d="M12 160h20v4H12zm2 6h16v4H14zm2 4v158m4-158v158m4-158v158m4-158v158m-16 158h16v4H14zm-2 4h20v6H12z" stroke-width=".72" opacity=".68"/>
    <path d="M38 352 76 314" stroke-width=".7" opacity=".42"/>
   </g>`)}
   <path d="M10 338h320" stroke-width=".85" opacity=".56"/>
  </svg>
  <svg class="arch-plane arch-1" viewBox="0 0 340 356" fill="none" stroke="currentColor">
   <path d="M44 326V168a126 126 0 0 1 252 0v158" stroke-width=".9" opacity=".64"/>
   <path d="M51 326V168a119 119 0 0 1 238 0v158" stroke-width=".5" opacity=".36"/>
   <path d="M166 39h8l-1.5 10h-5Z" fill="currentColor" stroke="none" opacity=".62"/>
   ${[0,1].map(side=>html`<g transform="translate(${side*340} 0) scale(${side?-1:1} 1)">
    <path d="M41 164h12v3H41zm1 3v153m8-153v153m-9 0h12v6H41z" stroke-width=".6" opacity=".5"/>
   </g>`)}
   <path d="M32 326h276" stroke-width=".65" opacity=".4"/>
  </svg>
  <svg class="arch-plane arch-2" viewBox="0 0 340 356" fill="none" stroke="currentColor">
   <path d="M66 314V172a104 104 0 0 1 208 0v142" stroke-width=".72" opacity=".48"/>
   <circle cx="170" cy="68" r="2.6" fill="currentColor" stroke="none" opacity=".7"/>
   <path d="M56 314h228" stroke-width=".5" opacity=".32"/>
  </svg>
 </div>`;
}

function vipCover(ctx){
 const {hero}=pictures(ctx);
 const {first,second,pair}=ctx.names;
 const initials=[first,second].map(s=>Array.from(String(s).trim().split(/\s+/).pop()||'')[0]||'');
 const kicker=({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn';
 const showHour=!ctx.announce && ctx.kind!=='bao-hy' && ctx.kind!=='cam-on';
 const dates=ctx.events.length
  ? ctx.events.map((e,i)=>html`<time data-ev="${i}" data-main="${e===ctx.main}" data-hour="${showHour && String(e.date||'').includes('T') ? gioCua(e.date) : ''}">${ngayDu(parts(e.date))}</time>`)
  : [html`<time data-main="true">${ngayDu(parts(ctx.date))}</time>`];
 return html`<div class="ed-cover hall-cover ${hero?'':'no-photo'}">
  <div class="ed-front ${first.length+second.length>26?'long-pair':''}">
   <div class="hall-head">
    <p class="ed-kicker">${kicker}</p>
    <p class="hall-hour" hidden></p>
   </div>
   <div class="hall-stage">
    ${hallColonnade()}
    <div class="hall-portal">
     ${hero
      ? html`<img src="${hero}" alt="${pair}" fetchpriority="high">`
      : html`<div class="hall-monogram" aria-hidden="true"><span>${initials[0]}</span><i>&amp;</i><span>${initials[1]}</span></div>`}
    </div>
   </div>
   <div class="hall-copy">
    <h1><span>${first}</span><i>&amp;</i><span>${second}</span></h1>
    <p class="ed-date hall-dates">${dates}</p>
    <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
    <button type="button" data-open>Mở thiệp</button>
   </div>
  </div>
 </div>`;
}

function mountVipCover(el,ctx){
 const times=[...el.querySelectorAll('.hall-dates time:not([hidden])')];
 const chosen=times.find(t=>t.dataset.main==='true') || times[0];
 el.querySelectorAll('.hall-dates time').forEach(t=>{t.hidden=t!==chosen;});
 const hourEl=el.querySelector('.hall-hour');
 if(hourEl && chosen?.dataset.hour){
  hourEl.textContent=chosen.dataset.hour;
  hourEl.hidden=false;
 }
 const portal=el.querySelector('.hall-portal');
 const img=portal?.querySelector('img');
 const target=ctx.scene('mo-man')?.querySelector('.lead');
 if(img){
  const fit=()=>{
   const wide=img.naturalWidth>img.naturalHeight*1.15;
   portal.classList.toggle('is-wide',wide);
   target?.classList.toggle('is-wide',wide);
  };
  if(img.complete)fit();
  else img.addEventListener('load',fit,{once:true});
 }
 el.querySelector('[data-open]')?.addEventListener('click',()=>{
  const lead=ctx.scene('mo-man')?.querySelector('.lead');
  if(!ctx.reduced && portal && lead && img){
   const from=portal.getBoundingClientRect();
   const to=lead.getBoundingClientRect();
   if(from.width>0 && to.width>0){
    const scale=to.width/from.width;
    portal.style.setProperty('--dx',(to.left+to.width/2-from.left-from.width/2)+'px');
    portal.style.setProperty('--dy',(to.top+to.height/2-from.top-from.height/2)+'px');
    portal.style.setProperty('--fit',String(scale));
   }
  }
  ctx.open();
 },{once:true});
}

export function buildCeremony(style){
 const relief=style==='relief',paper=relief||style==='popup',vip=style==='hall';
 const art=paper?paperGarden:vip?hall:engraving;
 const base=buildCorrespondence(false,true);
 const byId=Object.fromEntries(base.scenes.map(s=>[s.id,s]));
 const durationMs=paper?1450:vip?1080:850;
 if(vip){
  byId.bia.render=vipCover;
  byId.bia.mount=mountVipCover;
 }else{
  byId.bia.render=ctx=>html`<div class="ed-cover"><div class="ed-front">
    <p class="ed-kicker">${({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn'}</p>
    ${art()}
    <h1><span>${ctx.names.first}</span><i>&amp;</i><span>${ctx.names.second}</span></h1>
    <p class="ed-date">${ngayDu(parts(ctx.main?.date || ctx.date))}</p>
    <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
    <button type="button" data-open>Mở thiệp</button></div></div>`;
 }
 const intro=byId['mo-man'].render;
 byId['mo-man'].render=ctx=>html`<div class="entrance">${intro(ctx)}</div>`;
 if(paper){
   const events=byId['su-kien'];
   const mount=events.mount;
   events.mount=(el,ctx)=>{
     // Give the hour its own fold without changing the shared event markup.
     for(const time of el.querySelectorAll('.ed-ev-time')){
       const hour=time.querySelector('.ed-hour');
       if(hour)time.after(hour);
     }
     return mount?.call(events,el,ctx);
   };
 }
 const originalAlbum=byId.album.render;
 byId.album.render=ctx=>html`<div class="exhibit">${originalAlbum(ctx)}
   <div class="browse" hidden><output aria-live="polite"></output></div>
 </div>`;
 byId.album.mount=(el,ctx)=>{
   const photos=[...el.querySelectorAll('.ed-album figure')];
   if(photos.length<2)return;
   const stage=el.querySelector('.ed-album');
   const nav=el.querySelector('.browse');
   nav.hidden=false;
   const out=nav.querySelector('output');
   const prevBtn=document.createElement('button');
   prevBtn.type='button';
   prevBtn.className='turn-btn';
   prevBtn.setAttribute('aria-label','Ảnh trước');
   prevBtn.textContent='‹';
   const nextBtn=document.createElement('button');
   nextBtn.type='button';
   nextBtn.className='turn-btn';
   nextBtn.setAttribute('aria-label','Ảnh sau');
   nextBtn.textContent='›';
   out.before(prevBtn);
   out.after(nextBtn);

   let active=0;
   const strip=document.createElement('div');
   strip.className='view-strip';
   strip.setAttribute('aria-label','Chọn ảnh cưới');
   nav.before(strip);
   photos.forEach((fig,i)=>{
     fig.hidden=false;
     const button=document.createElement('button');
     button.type='button';
     button.setAttribute('aria-label','Xem ảnh '+(i+1));
     const thumb=fig.querySelector('img').cloneNode();
     thumb.alt='';thumb.loading='lazy';
     thumb.removeAttribute('tabindex');
     button.append(thumb);
     button.addEventListener('click',()=>{ ctrl.pause(); jumpTo(i); });
     strip.append(button);
   });

   const buttons=[...strip.children];
   const syncUI=index=>{
     active=Math.max(0,Math.min(photos.length-1,index));
     buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));
     const selected=buttons[active];
     if(selected && !strip.classList.contains('dragging')){
       ctx.centerThumb?.(strip,selected);
     }
     out.textContent=(active+1)+' / '+photos.length;
   };

   const jumpTo=index=>{
     const targetIdx=(index+photos.length)%photos.length;
     const fig=[...stage.children].filter((_,i)=>i%photos.length===targetIdx)
       .sort((a,b)=>Math.abs(a.offsetLeft-stage.scrollLeft)-Math.abs(b.offsetLeft-stage.scrollLeft))[0];
     const left=fig.offsetLeft-(stage.clientWidth-fig.offsetWidth)/2;
     stage.scrollTo({left:Math.max(0,left),behavior:ctx.reduced?'instant':'smooth'});
     syncUI(targetIdx);
   };

   const detectActive=()=>{
     const center=stage.scrollLeft+stage.clientWidth/2;
     let best=0, bestDist=Infinity;
     [...stage.children].forEach((fig,i)=>{
       const d=Math.abs(fig.offsetLeft+fig.offsetWidth/2-center);
       if(d<bestDist){bestDist=d;best=i;}
     });
     if(best%photos.length!==active) syncUI(best%photos.length);
   };

   const ctrl=bindFilmstrip(stage,strip,detectActive,ctx);
   prevBtn.addEventListener('click',()=>{ ctrl.pause(); jumpTo(active-1); });
   nextBtn.addEventListener('click',()=>{ ctrl.pause(); jumpTo(active+1); });
   strip.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     ctrl.pause();
     jumpTo(active+(e.key==='ArrowRight'?1:-1));
     buttons[active].focus({preventScroll:true});
   });
   syncUI(0);
 };
 for(const id of ['su-kien','doi-lua','luu-but','rsvp','mung-cuoi','cam-on']){
   const render=byId[id].render;
   if(vip && id==='rsvp'){
     byId[id].render=ctx=>html`<div class="chapter-rsvp">
       <div class="seating ed-in"><p class="ed-kicker">Đón khách</p>
         ${ctx.events.map((e,i)=>html`<p data-ev="${i}"><b>${gioCua(e.date)}</b> ${e.venue || e.title}</p>`)}
       </div>${render(ctx)}</div>`;
     continue;
   }
   byId[id].render=ctx=>html`<div class="chapter-${id}">
    ${!paper&&(id==='cam-on'||id==='su-kien')?html`<div class="scene-art ed-in">${art()}</div>`:''}
    ${render(ctx)}
   </div>`;
 }
 const order=paper?['doi-lua','album','su-kien','rsvp','mung-cuoi','luu-but']:vip?['doi-lua','su-kien','album','luu-but','rsvp','mung-cuoi']:['su-kien','doi-lua','album','rsvp','mung-cuoi','luu-but'];
 return {...base,gateMs:durationMs+40,moment:{id:style,verb:'open',verbLabel:paper?'Mở thiệp hoa':vip?'Bước vào lễ đường':'Mở chương trình lễ',durationMs,trigger:'click'},
   scenes:['bia','mo-man',...order,'cam-on'].map(id=>byId[id])};
}

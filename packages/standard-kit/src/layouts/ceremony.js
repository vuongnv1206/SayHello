import {html,parts} from '@sayhello/engine';
import {gioCua,ngayDu} from '../helpers.js';

import {buildCorrespondence} from './correspondence.js';

// All geometry is decorative. The dates, names and addresses remain selectable text.
function engraving(){
 return html`<svg class="etch" viewBox="0 0 320 124" fill="none" stroke="currentColor" aria-hidden="true">
 <path d="M5 116h310M34 111h252M44 105h232M51 39h218L160 5ZM73 34h174L160 12ZM48 44h224M55 49h210"/>
 ${[60,102,206,248].map(x=>html`<g transform="translate(${x} 50)"><path d="M-3 0h17v4H-3zM0 4v45h11V4M3 6v41M8 6v41M-3 49h17v5H-3z"/></g>`)}
 <path d="M123 104V87a37 37 0 0 1 74 0v17M129 104V87a31 31 0 0 1 62 0v17M136 104V87a24 24 0 0 1 48 0v17M160 63v41M136 87h48M143 70l17 17 17-17"/>
 <circle cx="160" cy="24" r="5"/>
 ${[0,1].map(i=>html`<g transform="translate(${320*i} 0) scale(${i?-1:1} 1)">
 <path d="M16 112V72l31-15v55M8 72l39-22v7L16 76M22 111V89a9 9 0 0 1 18 0v22M31 81v30M22 92h18M76 104V74a10 10 0 0 1 20 0v30M86 64v40M76 77h20"/>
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
 <path d="M171 6h18l-4 22h-10Z" fill="currentColor"/>
 ${[0,1].map(side=>html`<g transform="translate(${side*360} 0) scale(${side?-1:1} 1)">
 <path d="M32 143h34v6H32zm4 9h26v5H36zm0 80h26v6H36zm-6 9h38v7H30zM44 157v75m5-75v75m5-75v75"/>
 <path d="M0 258v-37h83v37M0 226h83M12 233h60v19H12Z" fill="var(--sk-deep)"/>
 <path d="M85 257v-47m-4 0h8v18h-8z" fill="#ffedb6"/>
 <path d="M85 207q-6-3 0-12q5 8 0 12" fill="#ffedb6"/>
 </g>`)}
 </g></svg>`)}
 <svg class="runner" viewBox="0 0 360 258"><path d="M77 258L166 190h28l89 68" fill="#e7c68c"/><path d="M91 258l78-68h22l78 68" fill="#fff0cb"/><path stroke="#be965d" d="M101 258l70-68m18 0 70 68"/></svg>
 </div></div>`;
}

function illustration(style){
 return html`<div class="panorama ${style}" aria-hidden="true"><div class="print"></div><div class="wing left"></div><div class="wing right"></div></div>`;
}

export function buildCeremony(style){
 const paper=style==='popup',vip=style==='hall';
 const art=paper?()=>illustration('popup'):vip?hall:engraving;
 const base=buildCorrespondence(false,true);
 const byId=Object.fromEntries(base.scenes.map(s=>[s.id,s]));
 const durationMs=paper?1100:vip?1150:850;
 byId.bia.render=ctx=>html`<div class="ed-cover"><div class="ed-front">
   <p class="ed-kicker">${({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn'}</p>
   ${illustration(style)}
   <h1><span>${ctx.names.first}</span><i>&amp;</i><span>${ctx.names.second}</span></h1>
   <p class="ed-date">${ngayDu(parts(ctx.main?.date || ctx.date))}</p>
   <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
   <button type="button" data-open>Mở thiệp</button></div></div>`;
 const intro=byId['mo-man'].render;
 byId['mo-man'].render=ctx=>html`<div class="entrance">${intro(ctx)}</div>`;
 const originalAlbum=byId.album.render;
 byId.album.render=ctx=>html`<div class="exhibit">${originalAlbum(ctx)}
   <div class="browse" hidden><output aria-live="polite"></output></div>
 </div>`;
 byId.album.mount=(el,ctx)=>{
   const photos=[...el.querySelectorAll('.ed-album figure')];
   if(photos.length<2)return;
   const nav=el.querySelector('.browse');
   nav.hidden=false;
   let active=0;
   const strip=document.createElement('div');
   {
     strip.className='view-strip';
     nav.before(strip);
     photos.forEach((fig,i)=>{
       const button=document.createElement('button');
       button.type='button';
       button.setAttribute('aria-label','Xem ảnh '+(i+1));
       const thumb=fig.querySelector('img').cloneNode();
       thumb.alt='';thumb.loading='lazy';
       thumb.removeAttribute('tabindex');
       button.append(thumb);
       button.addEventListener('click',()=>move(i-active));
       strip.append(button);
     });
   }
   let motion;
   const move=dir=>{
     motion?.cancel();
     el.querySelector('.turning')?.remove();
     active=(active+dir+photos.length)%photos.length;
     photos.forEach((fig,i)=>{fig.hidden=i!==active;});
     Array.from(strip.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));
     const selected=strip.children[active];
     strip.scrollTo({left:selected.offsetLeft-(strip.clientWidth-selected.offsetWidth)/2,behavior:ctx.reduced?'instant':'smooth'});
     if(paper){
       photos[active].style.transformOrigin=dir<0?'right':'left';
     }
     nav.querySelector('output').textContent=(active+1)+' / '+photos.length;
     if(dir&&!ctx.reduced&&paper){
       const leaf=photos[(active-dir+photos.length)%photos.length].cloneNode(true);
       leaf.hidden=false;
       leaf.classList.remove('sh-cho','sh-hien');
       leaf.classList.add('turning');
       leaf.inert=true;
       leaf.style.transformOrigin=dir<0?'left':'right';
       el.querySelector('.ed-album').append(leaf);
       leaf.animate([{transform:'none'},{transform:'perspective(1000px) rotateY('+dir*90+'deg)'}],
         {duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>leaf.remove();
     }
     if(dir&&!ctx.reduced)motion=photos[active].animate([
       {transform:paper?'perspective(1000px) rotateY('+dir*68+'deg)':vip?'translateX('+Math.sign(dir)*10+'%) scale(.93)':'translateY(10px)',opacity:.2},
       {transform:'none',opacity:1}
     ],{duration:480,delay:paper?270:0,fill:'backwards',easing:'ease-out'});
   };
   const stage=el.querySelector('.ed-album');
   let start;
   stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
   stage.addEventListener('touchend',e=>{
     if(!start)return;
     const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
     start=null;
     if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1);
   },{passive:true});
   strip.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     move(e.key==='ArrowRight'?1:-1);
     strip.children[active].focus({preventScroll:true});
   });
   move(0);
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
    ${id==='cam-on'||(id==='su-kien'&&!paper)||(id==='doi-lua'&&paper)?html`<div class="scene-art ed-in">${art()}</div>`:''}
    ${render(ctx)}
   </div>`;
 }
 const order=paper?['doi-lua','album','su-kien','rsvp','mung-cuoi','luu-but']:vip?['doi-lua','su-kien','album','luu-but','rsvp','mung-cuoi']:['su-kien','doi-lua','album','rsvp','mung-cuoi','luu-but'];
 return {...base,gateMs:durationMs+40,moment:{id:style,verb:'open',verbLabel:paper?'Dựng nhà giấy':vip?'Bước vào lễ đường':'Mở chương trình lễ',durationMs,trigger:'click'},
   scenes:['bia','mo-man',...order,'cam-on'].map(id=>byId[id])};
}

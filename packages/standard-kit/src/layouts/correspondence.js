import {html,br,parts,reveal,ambient,rsvpForm,wishForm,wishList} from '@sayhello/engine';
import {ngayDu,gioCua,renderEvents,renderCountdownAndCal} from '../helpers.js';
import {pictures,people,gifts} from './edition.js';

const pair = ctx => html`<span>${ctx.names.first}</span><i>&amp;</i><span>${ctx.names.second}</span>`;
const day = ctx => ngayDu(parts(ctx.main?.date || ctx.date));
const shot = (src,alt,cls='') => src ? html`<figure class="ed-photo ${cls}"><img src="${src}" alt="${alt}" loading="${cls==='post-front' || cls==='mono-front'?'eager':'lazy'}"></figure>` : '';
const ceremony = ctx => ({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn';
const invitation = ctx => ctx.kind ? ({'bao-hy':'Hai gia đình trân trọng báo tin vui.','an-hoi':'Hai gia đình trân trọng báo tin lễ ăn hỏi.','cam-on':'Hai gia đình trân trọng cảm ơn quý khách đã chung vui.'})[ctx.kind] : ctx.texts.letter || 'Hai gia đình trân trọng kính mời quý khách đến chung vui cùng';

// A tiled roof and open gate, drawn in ink on both sides of the postcard.
const gate = () => html`<svg class="home-gate" viewBox="0 0 220 62" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round">
 <path d="M2 56h88V29h40v27h88M80 56V28h60v28M74 27l12-14h48l12 14zM81 13q6 1 9-4h40q3 5 9 4M84 33h4m44 0h4M90 47q20-33 40 0M7 54V37h72m62 0h72v17M6 40h73m62 0h73"/>
 <path d="M78 24h64M85 24l6-10m4 10 4-10m5 10 1-10m10 10-1-10m10 10-3-10m13 10-6-10M13 56V42m59 14V42m76 14V42m59 14V42M96 56h28m-32 3h36"/>
 </svg>`;

function cover(ctx,post) {
 const hero=pictures(ctx).hero;
 return html`<div class="ed-cover ${hero?'':'no-photo'}">
   <div class="ed-front">
    ${post?html`<p class="ed-kicker">${ceremony(ctx)} ${ctx.data.city ? ' · '+ctx.data.city : ''}</p>`:html`<p class="ed-kicker">${ceremony(ctx)}</p>`}
    ${post ? gate() : ''}
    ${shot(hero,ctx.names.pair,post?'post-front':'mono-front')}
    <div class="cover-letter">
      <h1>${pair(ctx)}</h1>
      <p class="ed-date">${day(ctx)}</p>
      <p class="ed-to">${ctx.invitation?.greeting||'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
      <button type="button" data-open>${post?'Mở lời mời':'Mở thiệp'}</button>
    </div>
   </div>
 </div>`;
}

function album(ctx,post,illustrated){
 const pics=pictures(ctx,illustrated ? undefined : post?'postcard':'mono');
 return html`<div class="ed-album" data-album-layout="editorial">${pics.album.map((src,i)=>html`<figure class="ed-photo ed-in">
   <img src="${src}" alt="${'Ảnh cưới '+(i+1)}" loading="lazy">
   <figcaption><span aria-hidden="true">${String(i+1).padStart(2,'0')}</span>${ctx.captions[ctx.album.indexOf(src)] || ''}</figcaption>
 </figure>`)}</div>`;
}

export function buildCorrespondence(post,illustrated=false){
 const durationMs=post?900:720;
 const section=(id,title,render,options={})=>({
   id,label:title,...options,
   render:ctx=>html`<div class="ed-page"><header class="chapter ed-in"><p class="ed-kicker">${post?({'su-kien':'Nơi đón khách','doi-lua':'Hai gia đình','album':'Ảnh ngày chung đôi','rsvp':'Hồi âm','mung-cuoi':'Lời mừng','luu-but':'Lưu bút'})[id] || '': ''}</p><h2>${title}</h2></header>${render(ctx)}</div>`,
 });
 const schedule=section('su-kien',post?'Địa điểm và giờ đón khách':'Ngày và nơi tổ chức',ctx=>html`
   ${renderEvents(ctx,'ed')}
   <div class="calendar-sheet" data-ev="${ctx.events.indexOf(ctx.main)}">${renderCountdownAndCal(ctx,'ed')}</div>
 `,{provides:['when','where','map','countdown']});
 const family=section('doi-lua',post?'Cô dâu và chú rể':'Cô dâu & chú rể',people);
 const photos=section('album','Album ảnh cưới',ctx=>album(ctx,post,illustrated),{provides:['album'],when:ctx=>pictures(ctx,illustrated ? undefined : post?'postcard':'mono').album.length>0});
 return {
  layout:'scroll',touch:false,gateMs:durationMs+30,
  moment:{id:post?'postcard':'mono',verb:'open',verbLabel:post?'Lật bưu thiếp':'Mở khung ảnh',trigger:'click',durationMs},
  scenes:[
    {id:'bia',kind:'gate',label:'Bìa thiệp',render:ctx=>cover(ctx,post),mount(el,ctx){el.querySelector('[data-open]').addEventListener('click',()=>ctx.open());}},
    {id:'mo-man',label:'Lời mời',provides:['when','where'],render:ctx=>html`<div class="ed-intro">
      ${shot(pictures(ctx,illustrated ? undefined : post?'postcard':'mono').lead,ctx.names.pair,'lead ed-in')}
      <div class="intro-letter ed-in"><p class="ed-kicker">${ceremony(ctx)}</p>
       <p class="ed-invite">${ctx.invitationLine() || br(invitation(ctx))}</p><h2>${pair(ctx)}</h2>
       <div data-ev="${ctx.events.indexOf(ctx.main)}"><p class="ed-date">${day(ctx)}</p>
       ${(!ctx.kind || ctx.kind==='an-hoi') && ctx.main ? html`<p>${gioCua(ctx.main.date)} · ${ctx.main.venue || ''}</p>`:''}</div>
       ${ctx.kind!=='cam-on'?html`<nav><a href="#su-kien">Giờ và địa điểm</a>${ctx.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}</nav>`:''}
      </div>
     </div>`,
     mount(el,ctx){
      reveal(ctx,'.ed-in,.ed-r,.ed-page .sh-form,.ed-gifts details',{step:70});
      ambient(ctx,{shape:'canh',colors:post?['#bc9776','#eee0cd']:['#dad8d2','#aaa8a2'],count:3,size:.4});
      el.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',e=>{const dest=ctx.scene(a.hash.slice(1));if(!dest)return;e.preventDefault();dest.scrollIntoView({behavior:ctx.reduced?'auto':'smooth'});dest.focus({preventScroll:true});}));
     }},
    ...(post?[family,schedule,photos]:[photos,family,schedule]),
    section('rsvp',post?'Hồi âm cho hai nhà':'Xác nhận tham dự',ctx=>html`
      <p class="ed-note">${ctx.texts.rsvpLead ? br(ctx.texts.rsvpLead) : 'Xin quý khách hồi âm để hai gia đình đón tiếp chu đáo.'}</p>
      ${post && ctx.main?html`<p class="reply-place" data-ev="${ctx.events.indexOf(ctx.main)}">${ctx.main.venue}<br>${ctx.main.address}<br>${day(ctx)}</p>`:''}
      ${rsvpForm(ctx,{wish:false,eventLabel:e=>html`${gioCua(e.date)} ${e.title}`})}`,{provides:['rsvp']}),
    section('mung-cuoi','Mừng cưới',gifts,{provides:['gift'],when:ctx=>ctx.accounts.length>0}),
    section('luu-but',post?'Đôi dòng gửi hai người':'Sổ lời chúc',ctx=>html`${wishForm(ctx)}${wishList(ctx)}`,{provides:['guestbook']}),
    {id:'cam-on',kind:'finale',label:'Lời cảm ơn',render:ctx=>html`<div class="ed-page ed-end">
      ${shot(pictures(ctx).thanks,ctx.names.pair,'ed-in')}
      <div class="closing-letter ed-in">${post ? gate() : ''}<p class="ed-kicker">${post?(ctx.data.city || 'Trân trọng'):'Trân trọng'}</p>
      <h2>${ctx.texts.thankHeading || 'Lời cảm ơn'}</h2>
      <p>${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : 'Hai gia đình trân trọng cảm ơn quý khách đã dành thời gian chung vui.'}</p>
      <p class="ed-sign">${pair(ctx)}</p></div></div>`},
  ],
 };
}

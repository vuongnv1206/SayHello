import {defineTheme,html,br,parts,calendar,countdown,reveal} from '@sayhello/engine';
import {ngayDu,gioCua,renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,CARD_VARIANTS} from '../../../standard-kit/src/helpers.js';

export function photographs(c) {
  const seen=new Set();
  const take=src=>src&&!seen.has(src)?(seen.add(src),src):'';
  const hero=take(c.data.images?.hero?c.img('hero'):c.album[0]);
  const album=c.album.map((src,i)=>({src:take(src),caption:c.captions[i]||''})).filter(p=>p.src);
  const thanks=take(c.data.images?.thanks?c.img('thanks'):'');
  return {hero,album,thanks};
}
// Use surplus photographs along the timeline while keeping eight works on the wall.
function exhibition(c) {
  const {album}=photographs(c);
  const count=Math.min(c.story.length,Math.max(0,album.length-8));
  return {timeline:album.slice(0,count),wall:album.slice(count)};
}
function memories(c) {
  const {timeline}=exhibition(c);
  return html`<h2>Chuyện đôi mình</h2><div class="ex-timeline">${c.story.map((s,i)=>html`
    <article><time>${s.date}</time>
      ${timeline[i]?html`<figure class="ex-frame"><img src="${timeline[i].src}" alt="${timeline[i].caption||s.title}" loading="lazy"></figure>`:''}
      <h3>${s.title}</h3><p>${br(s.text)}</p>
    </article>`)}</div>`;
}
const title=c=>c.texts.ceremony || 'Trân trọng kính mời';
function cover(c) {
  return html`<div class="ex-wall">
    <button type="button" data-open data-ritual><span class="ex-cloth"></span><span class="ex-open-label">Chạm để mở màn</span></button>
    <button class="ex-skip" type="button" data-skip>Bỏ qua</button>
    <div class="ex-shortcuts"><button type="button" data-go="su-kien">Lịch &amp; địa điểm</button>
      ${c.has('rsvp')?html`<button type="button" data-go="rsvp">Hồi âm</button>`:''}
    </div></div>`;
}
function mountCover(el,c) {
  const heading=document.querySelector('.ex-heading');
  const align=()=>el.querySelector('.ex-wall').style.setProperty('--label',heading.offsetHeight+'px');
  align();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(align):null;
  observer?.observe(heading);
  c.on('open',()=>observer?.disconnect());
  el.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button || c.opened) return;
    if (!button.hasAttribute('data-open') || c.effectsOff || c.reduced) el.hidden=true;
    c.open();
    const target=button.dataset.go && c.scene(button.dataset.go);
    if (target) {
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior:'instant'});
    }
  });
}

function mountTicket(el,c) {
  const link=el.querySelector('.ex-ticket-stub a');
  if (!link) return;
  const stub=link.parentElement;
  let tear;
  c.on('effects',({on})=>{if (!on && tear?.playState==='running') tear.finish();});
  link.addEventListener('click',event=>{
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || c.effectsOff || c.reduced) return;
    const target=c.scene(link.hash.slice(1));
    if (!target || !stub.animate) return;
    event.preventDefault();
    if (stub.getAnimations().length) return;
    tear=stub.animate([
      {transform:'none'}, {transform:'translate(5px,4px) rotate(5deg)',offset:.4},
      {transform:'translate(7px,54%) rotate(8deg)',opacity:0}
    ],{duration:440,easing:'ease-in'});
    tear.onfinish=()=>{
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView();
    };
  });
}
function ticket(c) {
  return html`<div class="ex-ticket"><div class="ex-ticket-copy"><p>${title(c)}</p><p>Kính mời ${c.guest()}</p>${c.texts.letter?html`<p>${br(c.texts.letter)}</p>`:''}${c.events.map((e,i)=>html`<div class="ex-ticket-event" data-ev="${i}"><p>${gioCua(e.date)} · ${e.venue}</p></div>`)}</div><div class="ex-ticket-stub"><span>${parts(c.main?.date)?.dd || ''}<i>${parts(c.main?.date)?.mm || ''}</i></span>${c.has('rsvp')?html`<a href="#rsvp">Xé vé hồi âm</a>`:html`<a href="#su-kien">Xem ngày</a>`}</div></div>`;
}
function introduction(c) {
  const {hero}=photographs(c);
  return html`<header class="ex-heading"><h1>${c.names.first} <em>&amp;</em> ${c.names.second}</h1>${c.main?html`<time>${ngayDu(parts(c.main.date))}</time>`:""}</header>${hero?html`<figure class="ex-hero ex-frame"><img src="${hero}" alt="${c.names.pair}" width="900" height="1120" fetchpriority="high"></figure>`:''}${ticket(c)}${c.has('countdown')?countdown(c):''}`;
}
function gallery(c) {
  const {wall:album}=exhibition(c);
  return html`<h2>Ảnh cưới</h2><div data-album-layout="editorial"><div class="ex-gallery">${album.map(({src,caption},i)=>html`<figure><div class="ex-frame"><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy" width="900" height="1000"></div>${album.length>1||caption?html`<figcaption>${album.length>1?html`<span>${String(i+1).padStart(2,'0')}</span>`:''}${caption}</figcaption>`:''}</figure>`)}</div></div>`;
}
function calendars(c) {
  // Share a calendar only for the same ceremony date; group filtering still applies.
  const dates=new Map();
  c.events.forEach((e,i)=>{
    const key=String(e.date).slice(0,10);
    if (!dates.has(key)) dates.set(key,{event:e,indices:[]});
    dates.get(key).indices.push(i);
  });
  return [...dates.values()].map(({event,indices})=>html`<div class="ex-calendar" data-evs="${indices.join(' ')}">${calendar(c,{date:event.date})}</div>`);
}
export default defineTheme({
  id:'exhibit',name:'Exhibit · Phòng Ảnh',version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',
  tagline:'Một phòng ảnh nhỏ, một tấm vé mời dành riêng cho bạn.',gateMs:1050,decorations:[],
  moment:{id:'unveil',verbLabel:'Mở tấm phủ',durationMs:1050},
  topics:[{id:'gallery',name:'Giấy Ngà · Mực Than',themeColor:'#efeee8',swatch:['#efeee8','#44413b','#9c4032']}],
  features:{album:'optional',story:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
  ...CARD_VARIANTS,
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount:mountCover},
    {id:'loi-moi',label:'Lời mời',provides:['countdown'],render:introduction,mount:mountTicket,motion:{standard(el,c){reveal(c,'.theme-exhibit .ex-timeline article, .theme-exhibit .ex-gallery figure',{step:65});}}},
    {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:memories},
    {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>photographs(c).album.length>0,render:gallery},
    {id:'su-kien',label:'Lịch cưới',provides:['when','where','map'],render:c=>html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>${calendars(c)}${renderEvents(c,'ex')}${renderFamilies(c,'ex')}`},
    {id:'rsvp',label:'Xác nhận tham dự',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Xác nhận tham dự</h2>${renderRsvpBlock(c,'ex')}`},
    {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'ex')}`},
    {id:'luu-but',label:'Sổ lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<div class="ex-guest-page"><h2>Sổ lời chúc</h2><p>Mời ${c.guest()} để lại đôi lời.</p>${renderGuestbookBlock(c,'ex')}</div>`},
    {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`${photographs(c).thanks?html`<figure class="ex-closing ex-frame"><img src="${photographs(c).thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680"></figure>`:''}<h2>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>`},
  ],
});

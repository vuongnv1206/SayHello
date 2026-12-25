import {defineTheme,html,br,countdown,reveal} from '@sayhello/engine';
import {renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,guestDetails,hasGuestDetails,contacts,CARD_VARIANTS} from './helpers.js';
import {stationery,mountCover,travel} from './stationery.js';

export function photographs(c) {
  const seen=new Set();
  const take=src=>src&&!seen.has(src)?(seen.add(src),src):'';
  const hero=take(c.data.images?.hero?c.img('hero'):c.album[0]);
  const album=c.album.map((src,i)=>({src:take(src),caption:c.captions[i]||''})).filter(p=>p.src);
  const thanks=take(c.data.images?.thanks?c.img('thanks'):'');
  return {hero,album,thanks};
}
function albumSplit(c) {
  const {album}=photographs(c);
  if (album.length>=4) return {interlude:album.slice(0,2),gallery:album.slice(2)};
  return {interlude:[],gallery:album};
}
function editorialGrid(items,cls='bf-gallery') {
  const wideFirst=items.length%2===1 && items.length>1;
  return html`<div class="${cls}${wideFirst?' has-lead':''}" data-album-layout="editorial">${items.map(({src,caption},i)=>html`<figure class="bf-tile${wideFirst&&i===0?' is-lead':''}"><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy" width="900" height="1125">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}</div>`;
}
const divider=art=>html`<div class="bf-divider" aria-hidden="true">${art()}</div>`;
export function paperInvitation({art,liner,canopyArt,...options}){
  const {cover,invitation,stays}=stationery(art,liner);
  return defineTheme({
  ...options,
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',
  gateMs:0,decorations:[],touch:false,
  moment:{id:'paper-reveal',verbLabel:'Mở lời mời',durationMs:2450},
  features:{album:'optional',story:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
  ...CARD_VARIANTS,
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount:mountCover},
    {id:'loi-moi',label:'Lời mời',render:invitation,motion:{standard(el,c){reveal(c,'.bf-memory, .bf-signoff, #anh-doi figure, .bf-intro>p, #di-lai article, #luu-tru h2, #su-kien h2, .bf-note-card, .bf-details-box, .bf-tile, .bf-stays article',{step:65});}}},
    {id:'anh-doi',label:'Ảnh đôi',when:c=>!!photographs(c).hero,render:c=>html`<figure class="bf-hero-wrap"><img src="${photographs(c).hero}" alt="${c.names.pair}" width="900" height="1000" fetchpriority="high"></figure>`},
    {id:'su-kien',label:'Lịch cưới',provides:['when','where','map','countdown'],render:c=>html`${canopyArt?html`<div class="bf-scene-crown" aria-hidden="true">${canopyArt(true)}</div>`:''}<h2>${c.texts.ceremony||'Lịch cưới'}</h2>${c.has('countdown')?countdown(c):''}${renderEvents(c,'bf')}`},
    {id:'khoanh-khac',label:'Khoảnh khắc',when:c=>albumSplit(c).interlude.length>0,render:c=>editorialGrid(albumSplit(c).interlude,'bf-gallery bf-interlude')},
    {id:'chuong-trinh',label:'Chương trình',when:c=>hasGuestDetails(c),render:c=>html`<h2>Lịch trình &amp; lưu ý</h2><div class="bf-details-box">${guestDetails(c)}</div>`},
    {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:c=>html`<h2>Chuyện đôi mình</h2><div class="bf-story-list">${c.story.map((s,i)=>html`<article class="bf-memory"><span class="bf-mem-no">${String(i+1).padStart(2,'0')}</span><time>${s.date}</time><h3>${s.title}</h3><p>${br(s.text)}</p></article>`)}</div>`},
    {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>albumSplit(c).gallery.length>0,render:c=>html`<h2>Ảnh cưới</h2>${editorialGrid(albumSplit(c).gallery)}`},
    {id:'gia-dinh',label:'Hai gia đình',when:c=>c.families.length>0,render:c=>html`<h2>Hai gia đình</h2>${renderFamilies(c,'bf')}`},
    {id:'loi-nhan',label:'Lời nhắn',when:c=>!!c.data.privateNote,render:c=>html`<div class="bf-note-card">${divider(art)}<h2>Đôi lời gửi bạn</h2><p>${br(c.data.privateNote)}</p></div>`},
    {id:'luu-tru',label:'Nơi lưu trú',when:c=>!!c.data.stays,render:stays},
    {id:'di-lai',label:'Đi lại',when:c=>!!c.data.travel,render:travel},
    {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'bf')}`},
    {id:'rsvp',label:'Xác nhận tham dự',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Xác nhận tham dự</h2>${c.data.deadline?html`<p class="bf-deadline">${c.data.deadline}</p>`:''}${renderRsvpBlock(c,'bf')}`},
    {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<h2>Lời chúc</h2>${renderGuestbookBlock(c,'bf')}`},
    {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`${canopyArt?html`<div class="bf-scene-crown bf-crown-end" aria-hidden="true">${canopyArt(true)}</div>`:''}${photographs(c).thanks?html`<figure class="bf-thanks-fig"><img src="${photographs(c).thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680"></figure>`:''}<div class="bf-signoff">${art()}<h2>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>${contacts(c,'bf')}</div>`},
  ],
});
}

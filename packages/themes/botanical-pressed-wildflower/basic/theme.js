import {defineTheme,html,br,parts,lunarText,countdown} from '@sayhello/engine';
import {ngayDu,gioCua,renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,CARD_VARIANTS} from '../../../standard-kit/src/helpers.js';
import {photoStrip,mountPhotoStrip} from '../../../standard-kit/src/photo-strip.js';
import {wildflower} from './art.js';

export function photographs(c) {
  const seen=new Set();
  const take=src=>src&&!seen.has(src)?(seen.add(src),src):'';
  const hero=take(c.data.images?.hero?c.img('hero'):c.album[0]);
  const album=c.album.map((src,i)=>({src:take(src),caption:c.captions[i]||''})).filter(p=>p.src);
  const thanks=take(c.data.images?.thanks?c.img('thanks'):'');
  return {hero,album,thanks};
}
function invitation(c,gate=false) {
  const long=c.names.first.length+c.names.second.length>32;
  return html`<div class="bf-invitation${long?' bf-long':''}">${wildflower()}<div class="bf-copy"><h1 class="bf-names"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></h1>
    <div class="bf-invite-detail"><p>${c.texts.ceremony||'Trân trọng kính mời'}</p><p>${c.guest()}</p>${!gate&&c.texts.letter?html`<p class="bf-letter">${br(c.texts.letter)}</p>`:''}${c.events.map(e=>{
      const index=c.events.indexOf(e);
      return html`<div class="bf-date ${e===c.main?'is-main':''}" data-ev="${index}"><p>${ngayDu(parts(e.date))}</p>${!c.announce&&c.kind!=='cam-on'?html`<p>${gioCua(e.date)}</p>`:''}<p class="bf-lunar">${e.lunar||lunarText(e.date)}</p><p class="bf-venue">${e.venue}</p></div>`;
    })}</div>
    ${gate?html`<button type="button" class="bf-open" data-open>Mở thiệp</button>${c.has('rsvp')?html`<button type="button" class="bf-reply" data-reply>Xác nhận tham dự</button>`:''}`:c.has('rsvp')?html`<a class="bf-reply" href="#rsvp">Xác nhận tham dự</a>`:''}
    </div></div>`;
}
function cover(c) {
  return html`<div class="bf-cover"><div class="bf-envelope" aria-hidden="true"><span>${wildflower()}</span></div>${invitation(c,true)}<button type="button" data-skip class="bf-skip">Xem thiệp ngay</button></div>`;
}
function mountCover(el,c) {
  el.querySelector('[data-open]').addEventListener('click',()=>c.open());
  el.querySelector('[data-skip]').addEventListener('click',()=>c.open());
  el.querySelector('[data-reply]')?.addEventListener('click',()=>{c.open();c.scene('rsvp')?.scrollIntoView();c.scene('rsvp')?.focus({preventScroll:true});});
}
export default defineTheme({
  id:'botanical-pressed-wildflower',name:'Hoa Đồng Nội',version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',
  tagline:'Một cành hoa mảnh, một lời mời trên giấy kem.',gateMs:650,decorations:[],
  moment:{id:'paper-reveal',verbLabel:'Mở lời mời',durationMs:650},
  topics:[{id:'sage',name:'Giấy Kem · Lá Xám',themeColor:'#f4f0e5',swatch:['#f4f0e5','#66745c','#414638']}],
  features:{album:'optional',story:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
  ...CARD_VARIANTS,
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount:mountCover},
    {id:'loi-moi',label:'Lời mời',render:c=>invitation(c)},
    {id:'anh-doi',label:'Ảnh đôi',when:c=>!!photographs(c).hero,render:c=>html`<figure><img src="${photographs(c).hero}" alt="${c.names.pair}" width="900" height="1000" fetchpriority="high"></figure>`},
    {id:'gia-dinh',label:'Hai gia đình',when:c=>c.families.length>0,render:c=>html`<h2>Hai gia đình</h2>${renderFamilies(c,'bf')}`},
    {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:c=>html`<h2>Chuyện đôi mình</h2>${c.story.map(s=>html`<article class="bf-memory"><time>${s.date}</time><h3>${s.title}</h3><p>${br(s.text)}</p></article>`)}`},
    {id:'su-kien',label:'Lịch cưới',provides:['when','where','map','countdown'],render:c=>html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>${c.has('countdown')?countdown(c):''}${renderEvents(c,'bf')}`},
    {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>photographs(c).album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div data-album-layout="editorial">${photoStrip(photographs(c).album)}</div>`,mount:mountPhotoStrip},
    {id:'rsvp',label:'Xác nhận tham dự',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Xác nhận tham dự</h2>${renderRsvpBlock(c,'bf')}`},
    {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'bf')}`},
    {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<h2>Lời chúc</h2>${renderGuestbookBlock(c,'bf')}`},
    {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`${photographs(c).thanks?html`<figure><img src="${photographs(c).thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680"></figure>`:''}<div class="bf-signoff">${wildflower()}<h2>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p></div>`},
  ],
});

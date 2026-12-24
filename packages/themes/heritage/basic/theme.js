import {defineTheme,html,countdown,mapUrl,parts} from '@sayhello/engine';
import {bindReplyDialog,renderFamilies,ngayDu,gioCua,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock} from '../../../standard-kit/src/helpers.js';

import {drawing,skyline,door,lattice} from './art.js';
function arch(){
  const outline='M4 498V120Q-4 100 16 87Q10 64 41 58Q42 32 74 33Q85 6 114 17Q130 -1 150 12Q170 -1 186 17Q215 6 226 33Q258 32 259 58Q290 64 284 87Q304 100 296 120V498Z';
  return html`<svg class="hr-frame" viewBox="0 0 300 500" preserveAspectRatio="none" aria-hidden="true">
    <path d="M14 480H286M25 472H275M12 122H22M278 122H288M139 39L150 22L161 39L150 52Z" stroke-width=".8"/><path d="${outline}"/><path transform="translate(6 9) scale(.96 .975)" opacity=".47" d="${outline}"/>
  </svg>`;
}
const mainDate=c=>c.main?.date||c.date;
const coverDate=c=>ngayDu(parts(mainDate(c)));
export default defineTheme({id:'heritage',version:'1.0.0',name:'Heritage',layout:'scroll',category:'hien-dai',tier:'basic',decorations:[],gateMs:1820,
 topics:[{id:'jade',name:'Ngọc bích · Giấy lụa',themeColor:'#f2e7d2',swatch:['#f2e7d2','#20483e','#975f43']}],
 features:{album:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
 scenes:[
 {id:'bia',kind:'gate',render:c=>html`<button class="hr-gate" aria-label="Mở thiệp">${lattice()}${door()}${door()}<span><small>Trân trọng kính mời</small><b>${c.names.first.slice(0,1)} &amp; ${c.names.second.slice(0,1)}</b><small>Chạm để mở</small></span></button><button class="hr-skip" type="button" data-skip>Bỏ qua</button>`,mount(el,c){
  el.querySelector('.hr-gate').onclick=()=>c.open();
  el.querySelector('.hr-skip').onclick=()=>{el.hidden=true;c.open();};
 }},
 {id:'loi-moi',label:'Lời mời',render:c=>html`<div class="hr-arch">${arch()}<small>Hai gia đình trân trọng kính mời</small><p>${c.guest('bạn')} đến dự lễ cưới của</p><h1>${c.names.first}<em>&amp;</em>${c.names.second}</h1><p>${coverDate(c)}</p><span>${c.data.city||''}</span></div><a href="#lich">Xem lịch lễ ↓</a><div class="hr-emblem">${drawing(2)}</div>`},
 {id:'ngay',label:'Ngày cưới',provides:['countdown'],render:c=>html`${arch()}<small>Ngày chung đôi</small>${c.has('countdown')?html`<h2>Đếm ngược</h2>${countdown(c)}`:''}<p>${coverDate(c)}</p>${renderFamilies(c,'hr')}`},
 {id:'lich',label:'Lịch lễ',provides:['when','where','map'],render:c=>html`<small>Kính mời chung vui</small><h2>Lịch lễ</h2>${c.events.map((e,i)=>html`<article data-ev="${i}">${drawing(i)}<small>${ngayDu(parts(e.date))} · ${gioCua(e.date)}</small><h3>${e.title}</h3><em>${e.venue}</em><p>${e.address}</p>${e.arrival?html`<p class="hr-arrival">${e.arrival}</p>`:''}${e.address||e.venue?html`<a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a>`:''}${e.ics?html` <a href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}</article>`)}`,
 mount(el){if(!window.IntersectionObserver)return;const observer=new IntersectionObserver(rows=>rows.forEach(r=>{if(r.isIntersecting){r.target.classList.add('draw');observer.unobserve(r.target)}}));el.querySelectorAll('article').forEach(e=>observer.observe(e))}},
 {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>c.album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div class="hr-album" data-album-layout="editorial">${[...new Set(c.album)].map((src,i)=>html`<figure><img src="${src}" alt="Ảnh cưới ${i+1}" loading="lazy" width="480" height="540">${c.captions[c.album.indexOf(src)]?html`<figcaption>${c.captions[c.album.indexOf(src)]}</figcaption>`:''}</figure>`)}</div>`},
 {id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Bạn sẽ đến chứ?</h2><p>${c.texts.rsvpLead||'Mong bạn hồi âm để hai gia đình chuẩn bị đón tiếp.'}</p>
 <div class="hr-answers"><button type="button" data-answer="Có">Sẽ tham dự</button><button type="button" data-answer="Không">Xin phép vắng</button></div>
 ${c.main&&(c.main.address||c.main.venue)?html`<a class="hr-main-map" data-ev="${c.events.indexOf(c.main)}" href="${mapUrl({...c.main,label:c.main.venue})}" target="_blank" rel="noopener noreferrer">Chỉ đường đến tiệc ↗</a>`:""}
 <dialog aria-label="Xác nhận tham dự"><button type="button" aria-label="Đóng">×</button><h3>Hồi âm</h3></dialog>
 <div class="hr-inline">${renderRsvpBlock(c,'hr')}</div>`,mount(el,c){bindReplyDialog(el,c,el.querySelector('.hr-answers'));el.classList.add('hr-dialog-ready');}},
 {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>renderGiftBlock(c,'hr')},
 {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<details><summary>Gửi lời chúc</summary>${renderGuestbookBlock(c,'hr')}</details>`},
 {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`<p>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui cùng hai gia đình.'}</p><h2>${c.names.pair}</h2><small>${coverDate(c)}</small>${skyline()}`,
  mount(el){
    if(!window.IntersectionObserver)return;
    const reveal=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      el.classList.add('hr-visible');
      reveal.disconnect();
    },{threshold:.25});
    reveal.observe(el);
  }}
 ]});

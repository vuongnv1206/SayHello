import { br, eventTimes,defineTheme,html,countdown,mapUrl,parts} from '@sayhello/engine';
import {bindReplyDialog,renderFamilies,ngayDu,gioCua,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,guestDetails,hasGuestDetails} from '../../../standard-kit/src/helpers.js';

import {drawing,skyline} from './art.js';
const mainDate=c=>c.main?.date||c.date;
const coverDate=c=>ngayDu(parts(mainDate(c)));
export default defineTheme({id:'heritage',version:'1.0.0',name:'Heritage',layout:'scroll',category:'hien-dai',tier:'basic',decorations:[],gateMs:1900,
 topics:[{id:'jade',name:'Ngọc bích · Giấy lụa',themeColor:'#faf8f2',swatch:['#faf8f2','#173f37','#975f43']}],
 features:{story:'optional',album:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
 scenes:[
 {id:'bia',kind:'gate',render:c=>html`
  <button class="hr-gate" aria-label="Mở thiệp">
    <i aria-hidden="true"></i><i aria-hidden="true"></i>
    <span class="hr-cover">
      <small>${c.invitation?.greeting||'Trân trọng kính mời'}</small>
      <b>${c.monogram.first} <em>&amp;</em> ${c.monogram.second}</b>
      <span>${coverDate(c)}</span>
      ${drawing(1)}
      <small>Chạm để mở</small>
    </span>
  </button>
  <button class="hr-skip" type="button" data-skip>Bỏ qua</button>`,mount(el,c){
    el.querySelector('.hr-gate').onclick=()=>c.open();
    el.querySelector('.hr-skip').onclick=()=>{el.hidden=true;c.open();};
 }},
 {id:'loi-moi',label:'Lời mời',motion:{standard(el,c){
   if(c.reduced||c.effectsOff||!window.IntersectionObserver)return;
   const blocks=document.querySelectorAll('.hr-invite>small,.hr-invite>p,.hr-invite h1>*,#thu p,#ngay .sh-cd,#lich h2,#lich article,#chuyen article,.hr-album figure,#rsvp h2,.guest-details dl>div');
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(entry.intersectionRatio<.25)continue;
       entry.target.classList.add('sh-hien');
       observer.unobserve(entry.target);
     }
   },{threshold:.25});
   for(const block of blocks)block.classList.add('sh-cho');
   const start=()=>blocks.forEach(block=>observer.observe(block));
   // The engine emits open at the first frame. The reference starts the lettering
   // after the doors leave, including when the guest skips the transition.
   const gate=document.querySelector('.sh-gate');
   const doors=new MutationObserver(()=>{
     if(!gate.hidden)return;
     doors.disconnect();
     start();
   });
   if(!gate||gate.hidden)start();
   else doors.observe(gate,{attributes:true,attributeFilter:['hidden']});
   const ticks=new MutationObserver(records=>{
     for(const {target} of records){
       if(target.dataset.last===target.textContent)continue;
       target.dataset.last=target.textContent;
       target.animate([{translate:'0 -30%',opacity:.2},{translate:'0 0',opacity:1}],{duration:500,easing:'ease'});
     }
   });
   for(const digit of document.querySelectorAll('#ngay [data-u]'))ticks.observe(digit,{childList:true});
   const stop=()=>{
     doors.disconnect();
     observer.disconnect();
     ticks.disconnect();
     blocks.forEach(block=>block.classList.remove('sh-cho','sh-hien'));
   };
   c.on('motion',({motion})=>{if(motion==='lite')stop();});
   c.on('effects',({on})=>{if(!on)stop();});
 }},render:c=>html`
   ${c.data.images?.hero?html`<img class="hr-photo" src="${c.img('hero')}" alt="${c.names.pair}" fetchpriority="high">`:''}
   <div class="hr-invite">
     <small>${c.invitation?.greeting||'Trân trọng kính mời'}</small>
     <p>${c.guest('bạn')} đến dự lễ cưới của</p>
     <h1><span>${c.names.first}</span><em>&amp;</em><span>${c.names.second}</span></h1>
     <p>${coverDate(c)}</p>
     ${c.data.city?html`<p>${c.data.city}</p>`:''}
     <a href="#lich">Xem lịch lễ ↓</a>
   </div>`},
 {id:'thu',label:'Lời mời riêng',when:c=>!!c.data.privateNote,render:c=>html`
   <p>${c.data.privateNote}</p><em>${c.names.pair}</em>`},
 {id:'ngay',label:'Ngày cưới',provides:['countdown'],when:c=>c.has('countdown')||c.families.length>0,
  render:c=>html`${renderFamilies(c,'hr')}${c.has('countdown')?html`<small>Ngày chung đôi</small>${countdown(c)}`:''}`},
 {id:'lich',label:'Lịch lễ',provides:['when','where','map'],render:c=>html`<h2>Lịch lễ</h2>${c.events.map((e,i)=>html`<article data-ev="${i}"><small>${ngayDu(parts(e.date))} <span>· ${gioCua(e.date)}</span></small><h3>${e.title}</h3>${eventTimes(c,e)}<em>${e.venue}</em><p>${e.address}</p>${e.arrival?html`<p class="hr-arrival">${e.arrival}</p>`:''}${e.address||e.venue?html`<a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a>`:''}${e.ics?html` <a href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}</article>`)}`
 },
 {id:'luu-y',label:'Đón khách',when:hasGuestDetails,render:guestDetails},
 {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.has('story'),render:c=>html`
   <h2>Chuyện đôi mình</h2>
   ${c.story.map(s=>html`<article><time>${s.date}</time><div><h3>${s.title}</h3><p>${s.text}</p></div></article>`)}`},
 {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>c.album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div class="hr-album" data-album-layout="editorial">${[...new Set(c.album)].map((src,i)=>html`<figure><img src="${src}" alt="Ảnh cưới ${i+1}" loading="lazy" decoding="async">${c.captions[c.album.indexOf(src)]?html`<figcaption>${c.captions[c.album.indexOf(src)]}</figcaption>`:''}</figure>`)}</div>`},
 {id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>${c.invitation && c.voice==='trang-trong'?'Xác nhận tham dự':'Bạn sẽ đến chứ?'}</h2><p>${c.texts.rsvpLead ? br(c.texts.rsvpLead) : 'Mong bạn hồi âm để hai gia đình chuẩn bị đón tiếp.'}</p>
 ${c.data.deadline?html`<p class="hr-deadline">${c.data.deadline}</p>`:''}
 <div class="hr-answers"><button type="button" data-answer="Có">Sẽ tham dự</button><button type="button" data-answer="Không">Xin phép vắng</button></div>
 ${c.main&&(c.main.address||c.main.venue)?html`<a class="hr-main-map" data-ev="${c.events.indexOf(c.main)}" href="${mapUrl({...c.main,label:c.main.venue})}" target="_blank" rel="noopener noreferrer">Chỉ đường đến tiệc ↗</a>`:""}
 <dialog aria-label="Xác nhận tham dự"><button type="button" aria-label="Đóng">×</button><h3>Hồi âm</h3></dialog>
 <div class="hr-inline">${renderRsvpBlock(c,'hr')}</div>`,mount(el,c){bindReplyDialog(el,c,el.querySelector('.hr-answers'));el.classList.add('hr-dialog-ready');}},
 {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>renderGiftBlock(c,'hr')},
 {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<details><summary>Gửi lời chúc</summary>${renderGuestbookBlock(c,'hr')}</details>`},
 {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`<p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã chung vui cùng hai gia đình.'}</p><h2>${c.names.pair}</h2><small>${coverDate(c)}</small>${skyline()}`,
  mount(el,c){
    if(c.reduced||c.effectsOff||!window.IntersectionObserver)return;
    for(const path of el.querySelectorAll('.hr-sky path:not([stroke="none"])'))path.setAttribute('pathLength','1');
    el.classList.add('hr-trace');
    const reveal=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      el.classList.add('hr-visible');
      reveal.disconnect();
    },{threshold:.25});
    reveal.observe(el);
  }}
 ]});

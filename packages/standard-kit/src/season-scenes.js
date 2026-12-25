import {html,br,calendar,countdown} from '@sayhello/engine';
import {renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,guestDetails,hasGuestDetails} from './helpers.js';
import {photoStrip,mountPhotoStrip} from './photo-strip.js';

import {photographs as pictures} from './paper-invitation.js';
export {pictures};

export function scenes(mark){
  return {
    invite:{id:'loi-moi',label:'Lời mời',render:c=>html`${mark()}<h2>Trân trọng kính mời<br>${c.guest()}</h2>
      <p>${br(c.texts.letter||'Mời bạn đến chung vui cùng hai gia đình trong ngày chúng mình thành hôn.')}</p>
      <p>${c.names.firstFull} &amp; ${c.names.secondFull}</p>${renderFamilies(c,'ss')}`},
    day:{id:'ngay',label:'Ngày cưới',provides:['countdown'],when:c=>!!c.main?.date,render:c=>html`${mark()}<h2>Ngày chung đôi</h2>${calendar(c,{date:c.main.date})}${c.has('countdown')?countdown(c):''}`},
    events:{id:'su-kien',label:'Địa điểm',provides:['when','where','map'],render:c=>html`${mark()}<h2>Lịch cưới</h2>${renderEvents(c,'ss')}`},
    details:{id:'luu-y',label:'Lưu ý',when:hasGuestDetails,render:guestDetails},
    story:{id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:c=>html`${mark()}<h2>Chuyện đôi mình</h2>${c.story.map(s=>html`<article><time>${s.date}</time><h3>${s.title}</h3><p>${br(s.text)}</p></article>`)}`},
    album:{id:'album',label:'Ảnh cưới',provides:['album'],when:c=>pictures(c).album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div data-album-layout="editorial">${photoStrip(pictures(c).album)}</div>`,mount:mountPhotoStrip},
    note:{id:'loi-nhan',label:'Lời nhắn',when:c=>!!c.data.privateNote,render:c=>html`<h2>Gửi riêng bạn</h2><p>${br(c.data.privateNote)}</p>`},
    reply:{id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`${mark()}<h2>Xác nhận tham dự</h2>${c.data.deadline?html`<p>${c.data.deadline}</p>`: ''}${renderRsvpBlock(c,'ss')}`},
    gift:{id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'ss')}`},
    book:{id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<h2>Lời chúc</h2>${renderGuestbookBlock(c,'ss')}`},
    end:{id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`${pictures(c).thanks?html`<img class="ss-end" src="${pictures(c).thanks}" loading="lazy" alt="${c.names.pair}">`:''}${mark()}<h2>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>`},
  };
}

export function openScene(el,c,ms){
  let timer;
  function finish(){
    clearTimeout(timer);
    el.hidden=true;
    if(!c.opened)c.open();
  }
  el.querySelector('[data-skip]').onclick=finish;
  c.on('open',()=>{clearTimeout(timer);el.hidden=true});
  return ()=>{
    if(c.reduced)return finish();
    if(timer||c.opened)return;
    el.classList.add('ss-opening');
    timer=setTimeout(finish,ms);
  };
}

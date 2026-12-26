import {html,br,calendar,countdown,parts,defineTheme,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu,renderCouplePortraits,renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,guestDetails,hasGuestDetails} from './helpers.js';
import {photoStrip,mountPhotoStrip} from './photo-strip.js';

import {editorialGrid,photographs as pictures} from './paper-invitation.js';
export {pictures};

export function printAlbum(scene,title,layout){
  return {...scene,mount:undefined,render:c=>html`<h2>${title}</h2>${editorialGrid(pictures(c).album,layout)}`};
}

// Optional photos are independent of the album. Never use img()'s cyclic fallback.
export function storyPhotos(c){
  const {hero,thanks}=pictures(c);
  const used=new Set([hero,thanks,...c.album]);
  for(const key of ['bride','groom','venue'])if(c.data.images?.[key])used.add(c.img(key));
  return c.story.map((_,i)=>{
    const slot=i?'storyPhoto'+(i+1):'storyPhoto';
    const src=c.data.images?.[slot]&&c.img(slot);
    if(!src||used.has(src))return '';
    used.add(src);
    return html`<img loading="lazy" src="${src}" alt="">`;
  });
}

export function portraits(c,seam,cls){
  const {hero,thanks}=pictures(c);
  const seen=new Set([hero,thanks,...c.album]);
  const people={};
  for(const role of ['groom','bride']){
    const src=c.data.images?.[role]?c.img(role):'';
    if(src&&!seen.has(src)){people[role]=src;seen.add(src);}
  }
  return html`${seam()}<h2>Đôi uyên ương</h2>${renderCouplePortraits(c,people,cls)}`;
}
export function scenes(mark,{hourInTitle=false}={}){
  return {
    invite:{id:'loi-moi',label:'Lời mời',render:c=>html`${mark()}<h2>${c.invitation?.greeting||'Trân trọng kính mời'}<br>${c.guest()}</h2>
      <p>${br(c.invitation?.ending||c.texts.letter||'Mời bạn đến chung vui cùng hai gia đình trong ngày chúng mình thành hôn.')}</p>
      <p>${c.names.firstFull} &amp; ${c.names.secondFull}</p>${renderFamilies(c,'ss')}`},
    day:{id:'ngay',label:'Ngày cưới',provides:['countdown'],when:c=>!!c.main?.date,render:c=>html`${mark()}<h2>Ngày chung đôi</h2>${calendar(c,{date:c.main.date})}${c.has('countdown')?countdown(c):''}`},
    events:{id:'su-kien',label:'Địa điểm',provides:['when','where','map'],render:c=>html`${mark()}<h2>Lịch cưới</h2>${renderEvents(c,'ss',undefined,{hourInTitle})}`},
    details:{id:'luu-y',label:'Lưu ý',when:hasGuestDetails,render:guestDetails},
    story:{id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:c=>html`${mark()}<h2>Chuyện đôi mình</h2>${c.story.map(s=>html`<article><time>${s.date}</time><h3>${s.title}</h3><p>${br(s.text)}</p></article>`)}`},
    album:{id:'album',label:'Ảnh cưới',provides:['album'],when:c=>pictures(c).album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div data-album-layout="editorial">${photoStrip(pictures(c).album)}</div>`,mount:mountPhotoStrip},
    note:{id:'loi-nhan',label:'Lời nhắn',when:c=>!!c.data.privateNote,render:c=>html`<h2>Gửi riêng bạn</h2><p>${br(c.data.privateNote)}</p>`},
    reply:{id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`${mark()}<h2>Xác nhận tham dự</h2>${c.data.deadline?html`<p>${c.data.deadline}</p>`: ''}${renderRsvpBlock(c,'ss')}`},
    gift:{id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'ss')}`},
    book:{id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<h2>Lời chúc</h2>${renderGuestbookBlock(c,'ss')}`},
    end:{id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`${pictures(c).thanks?html`<img class="ss-end" src="${pictures(c).thanks}" loading="lazy" alt="${c.names.pair}">`:''}${mark()}<h2>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>`},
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
    if(c.reduced||c.effectsOff||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return finish();
    if(timer||c.opened)return;
    el.classList.add('ss-opening');
    timer=setTimeout(finish,ms);
  };
}

// The theme supplies the artwork, opening and reading order. Keep the data contract here.
export function seasonTheme({id,name,tagline,colors,fonts,hero,gate,sections,mark,step=90,autoReveal=true,hourInTitle=false}){
  const [paper,accent,ink]=colors;
  return defineTheme({
    id,name,tagline,fonts,version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',
    voice:'trang-trong',gateMs:0,decorations:[],touch:false,...CARD_VARIANTS,
    features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
    topics:[{id:'paper',name,themeColor:paper,swatch:[paper,accent,ink]}],
    ...(gate?{moment:{id:gate.id,verbLabel:'Mở thiệp',durationMs:gate.duration}}:{}),
    scenes:[
      ...(gate?[{id:'bia',kind:'gate',render:gate.render,mount(el,c){
        const start=openScene(el,c,gate.duration);
        const button=el.querySelector('[data-open]');
        if(gate.bind)gate.bind(button,c,start);
        else button.onclick=start;
      }}]:[]),
      {id:'doi-uyen-uong',label:'Ngày cưới',render:hero,
        motion:{standard(el,c){if(autoReveal)reveal(c,'#chuyen article,.ss-end,#cam-on h2',{step})}}},
      ...sections(scenes(mark,{hourInTitle})),
    ],
  });
}

export function weddingDate(c){
  return c.main?.date?ngayDu(parts(c.main.date)):'';
}

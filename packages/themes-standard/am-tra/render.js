// Dynamic presentation for the approved remake. Interaction remains in engine.
import {html,br,fmt,parts,mapUrl} from '@sayhello/engine';

export function invitationNames(ctx,cls='couple-names'){
  return html`<h2 class="${cls} serif">${ctx.names.firstFull}<span>&amp;</span>${ctx.names.secondFull}</h2>`;
}

export function familyNotes(ctx){
  const brideFirst=ctx.data.order==='bride-first';
  const rank=f=>/gái|bride/i.test(f.side||'')?(brideFirst?0:1):/trai|groom/i.test(f.side||'')?(brideFirst?1:0):2;
  const list=[...ctx.families].sort((a,b)=>rank(a)-rank(b));
  return html`<div class="family-notes">${list.map(f=>html`<div>${f.side?html`<span>${f.side}</span>`:''}${f.father?html`<b>Ông ${f.father}</b>`:''}${f.mother?html`<b>Bà ${f.mother}</b>`:''}${f.address?html`<p>${br(f.address)}</p>`:''}</div>`)}</div>`;
}

export function eventList(ctx){
  return html`<div class="ceremony-list">${ctx.events.map((event,i)=>{
    const date=parts(event.date),time=date?`${date.h}:${date.mi}`:'';
    const url=mapUrl({address:event.address||event.venue});
    return html`<article class="ceremony-event reveal" data-ev="${i}"><span class="event-time serif">${time}</span><div><h3 class="serif">${event.title}</h3><p>${fmt.long(event.date)}</p>${event.lunar?html`<p class="event-note">${event.lunar}</p>`:''}${event.venue?html`<p>${event.venue}</p>`:''}${event.address?html`<address>${br(event.address)}</address>`:''}<div class="actions">${url?html`<a href="${url}" target="_blank" rel="noopener" class="text-link">Xem đường đi</a>`:''}<a href="${event.ics}" data-sh="ics" class="text-link">Lưu vào lịch</a></div></div></article>`;
  })}</div>`;
}

// Reserve a photo once in server-rendered scenes. The standard engine album
// and viewer subsequently collect all photos without duplicating source files.
export function allocatePhotos(ctx){
  const used=new Set();
  const unique=[...new Set([ctx.data.images?.hero,ctx.data.images?.groom,ctx.data.images?.bride,ctx.data.images?.thanks,...(ctx.data.images?.album||[])].filter(Boolean))];
  const claim=(slot)=>{
    const src=ctx.data.images?.[slot];
    if(src&&!used.has(src)){used.add(src);return ctx.img(slot);}
    const next=unique.find(s=>!used.has(s));if(!next)return '';
    used.add(next);
    const albumIndex=(ctx.data.images?.album||[]).indexOf(next);
    if(albumIndex>=0)return ctx.album[albumIndex]||'';
    const other=['hero','groom','bride','thanks'].find(key=>ctx.data.images?.[key]===next);
    return other?ctx.img(other):'';
  };
  const hero=claim('hero'),groom=claim('groom'),bride=claim('bride'),thanks=claim('thanks');
  const remaining=[];
  (ctx.data.images?.album||[]).forEach((src,i)=>{if(src&&!used.has(src)){used.add(src);if(ctx.album[i])remaining.push(ctx.album[i]);}});
  // Leave one photo for the album seed; the engine viewer still includes all.
  const pauseOne=remaining.length>1?remaining.shift():'';
  const pauseTwo=remaining.length>1?remaining.shift():'';
  return {hero,groom,bride,thanks,pauseOne,pauseTwo,album:remaining};
}

export function photoPause(ctx,second=false){
  const photos=allocatePhotos(ctx),src=second?photos.pauseTwo:photos.pauseOne;
  if(!src)return '';
  return html`<div class="photo-pause ${second?'photo-pause-dark':'photo-pause-light'}"><header class="photo-pause-heading reveal"><p class="eyebrow">${ctx.names.pair}</p><h2 class="section-title">${second?'Ngày chung đôi':'Cùng nhau'}</h2><p>${fmt.short(ctx.date)}</p></header><figure class="photo-pause-frame photo-button reveal"><img src="${src}" alt="Ảnh cưới của ${ctx.names.pair}" loading="lazy"></figure></div>`;
}

export function invitation(ctx){
  if(ctx.announce)return html`<div class="intro-invitation"><p class="eyebrow">Trân trọng báo tin</p>${invitationNames(ctx)}<p>${fmt.long(ctx.date)}</p></div>`;

  const photo=allocatePhotos(ctx).hero,date=parts(ctx.main?.date||ctx.date);
  return html`<div class="tea-intro"><div class="intro-table">${photo?html`<figure class="photo-button intro-couple">${pairedPhoto(ctx,'hero',photo,ctx.names.pair)}</figure>`:''}</div><div class="intro-invitation"><span class="small-sprig" aria-hidden="true">❧</span><p class="eyebrow">${ctx.texts.ceremony||ctx.main?.title||'Lễ thành hôn'}</p>${invitationNames(ctx)}<p class="intro-copy">${ctx.texts.inviteLine||(ctx.kind==='an-hoi'?'Hai gia đình trân trọng kính mời quý khách đến chung vui lễ ăn hỏi.':'Hai gia đình trân trọng kính mời quý khách đến chung vui trong ngày thành hôn.')}</p>${date?html`<div class="date-seal"><span>${date.weekday}</span><strong class="serif">${date.d}</strong><span>Tháng ${date.mo}<br>${date.y}</span></div>`:''}${ctx.events.map((e,i)=>html`<p class="time-and-place" data-ev="${i}"><b>${e.title}${/T\d{2}:/.test(e.date||'')?` · ${fmt.time(e.date)}`:''}</b>${e.venue?html`<br>${e.venue}`:''}${e.lunar?html`<br><span class="lunar">${e.lunar}</span>`:''}</p>`)}${!ctx.kind?html`<a class="button button-jade" href="#xac-nhan">Xác nhận tham dự</a>`:''}</div></div>`;
}

const art=name=>`/_e/themes/am-tra/art/${name}-tra-sen.webp`;
export function pairedPhoto(ctx,slot,src,alt){
  const pair=ctx.imgPair(slot);
  if(!pair.fg||pair.bg!==src)return html`<img src="${src}" alt="${alt}">`;
  return html`<div class="photo-pair"><img class="photo-pair-bg" src="${src}" alt="${alt}"><img class="photo-pair-fg" src="${pair.fg}" alt="" aria-hidden="true" data-no-zoom></div>`;
}
export function cover(ctx){
  const date=ctx.main?.date||ctx.date;
  return html`<div class="cover tea-cover"><div class="cover-leaf" aria-hidden="true"></div><div class="cover-paper"><p class="eyebrow">${ctx.texts.moiCuoi||'Thiệp mời cưới'}</p><h1 class="cover-names serif">${ctx.names.firstFull}<span>&amp;</span>${ctx.names.secondFull}</h1><div class="cover-date"><span>${parts(date)?.weekday||''}</span><strong class="serif">${fmt.short(date)}</strong><span>${ctx.city}</span></div></div><div class="cover-tea" aria-hidden="true"><div class="tea-halo"></div><img class="tray" data-tea-art="khay" src="${art('khay')}" alt=""><img class="pot" data-tea-art="am" src="${art('am')}" alt=""><span class="tea-stream"></span><img class="cup cup-one" data-tea-art="chen" src="${art('chen')}" alt=""><img class="cup cup-two" data-tea-art="chen" src="${art('chen')}" alt=""><img class="tea-flowers" data-tea-art="sen" src="${art('sen')}" alt=""></div><div class="cover-footer"><p>${ctx.kind==='cam-on'?'Trân trọng cảm ơn':ctx.announce?'Trân trọng báo tin':'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p><button class="button button-gold" type="button" data-open>Mở thiệp</button><button class="text-link" type="button" data-skip>Xem thiệp ngay</button></div></div>`;
}

export function people(ctx){
  const photos=allocatePhotos(ctx);
  const order=ctx.data.order==='bride-first'?['bride','groom']:['groom','bride'];
  return html`<div class="people-section">${order.map((role,i)=>{
    const person=ctx.data[role],src=photos[role];
    const family=ctx.families.find(f=>role==='bride'?/gái|bride/i.test(f.side||''):/trai|groom/i.test(f.side||''));
    return html`<article class="section-wrap ${i?'bride-section':'welcome-section'}"><div class="reveal"><p class="eyebrow">${role==='bride'?'Cô dâu':'Chú rể'}</p><h2 class="section-title">${person.full||person.short}</h2>${family?html`<div class="family-notes"><div>${family.father?html`<b>Ông ${family.father}</b>`:''}${family.mother?html`<b>Bà ${family.mother}</b>`:''}${family.address?html`<p>${br(family.address)}</p>`:''}</div></div>`:''}</div>${src?html`<figure class="${i?'bride-portrait':'welcome-portrait'} photo-button reveal"><img src="${src}" alt="${role==='bride'?'Cô dâu':'Chú rể'} ${person.full||person.short}" loading="lazy"></figure>`:''}</article>`;
  })}</div>`;
}

export function thanks(ctx){
  const src=allocatePhotos(ctx).thanks;
  return html`<div class="tea-finale"><p class="eyebrow">Trân trọng cảm ơn</p><h2 class="serif">${ctx.texts.thanksCustom||'Cảm ơn quý khách đã dành thời gian chung vui cùng hai gia đình.'}</h2>${src?html`<figure class="thanks-portrait photo-button reveal"><img src="${src}" alt="${ctx.names.pair}" loading="lazy"></figure>`:''}<p class="finale-sign serif">${ctx.names.pair}</p><p>${fmt.short(ctx.date)}</p><button type="button" class="clink-button" data-clink aria-pressed="false"><span class="clink-cups" aria-hidden="true"><img data-tea-art="chen" src="${art('chen')}" alt=""><img data-tea-art="chen" src="${art('chen')}" alt=""></span><span data-clink-label>Chạm chén chúc mừng</span></button></div>`;
}

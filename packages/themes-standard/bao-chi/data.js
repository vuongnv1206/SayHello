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

export function pairedPhoto(ctx,slot,src,alt){
  const pair=ctx.imgPair(slot);
  if(!pair.fg||pair.bg!==src)return html`<img src="${src}" alt="${alt}">`;
  return html`<div class="photo-pair"><img class="photo-pair-bg" src="${src}" alt="${alt}"><img class="photo-pair-fg" src="${pair.fg}" alt="" aria-hidden="true" data-no-zoom></div>`;
}

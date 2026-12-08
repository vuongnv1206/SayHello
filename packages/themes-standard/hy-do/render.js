import {html,fmt} from '@sayhello/engine';
import {invitationNames,familyNotes,allocatePhotos,pairedPhoto} from './data.js';
export {eventList,allocatePhotos,photoPause,familyNotes,pairedPhoto} from './data.js';

export function cover(ctx){
 return html`<div class="cover red-cover"><div class="cover-border" aria-hidden="true"></div><p class="eyebrow">${ctx.texts.moiCuoi||'Thiệp mời cưới'}</p><span class="double-happiness" aria-hidden="true">囍</span><h1 class="serif">${ctx.names.firstFull}<span>&amp;</span>${ctx.names.secondFull}</h1><p class="cover-date">${fmt.short(ctx.date)}</p><p>${ctx.city}</p><p class="cover-guest">${ctx.announce?'Trân trọng báo tin':ctx.kind==='cam-on'?'Trân trọng cảm ơn':'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p><div class="cover-actions"><button class="button" data-open type="button">Mở thiệp</button><button class="text-link" data-skip type="button">Xem thiệp ngay</button></div></div>`;
}

export function invitation(ctx){
 const photo=allocatePhotos(ctx).hero;
 return html`<div class="invitation-hero"><div class="hero-copy"><p class="eyebrow">${ctx.announce?'Trân trọng báo tin':ctx.texts.ceremony||ctx.main?.title||'Lễ thành hôn'}</p><span class="small-hy" aria-hidden="true">囍</span>${invitationNames(ctx,'names')}<p>${ctx.announce?'Hai gia đình trân trọng báo tin vui đến quý khách.':ctx.texts.inviteLine||(ctx.kind==='an-hoi'?'Hai gia đình trân trọng kính mời quý khách đến chung vui lễ ăn hỏi.':'Hai gia đình trân trọng kính mời quý khách đến chung vui trong ngày thành hôn.')}</p><div class="hero-date"><strong class="serif">${fmt.short(ctx.date)}</strong>${ctx.events.map((e,i)=>html`<span data-ev="${i}">${e.title}${/T\d{2}:/.test(e.date||'')?` · ${fmt.time(e.date)}`:''}${e.venue?html`<br>${e.venue}`:''}${e.lunar?html`<br>${e.lunar}`:''}</span>`)}</div>${!ctx.kind?html`<a class="button" href="#xac-nhan">Xác nhận tham dự</a>`:''}</div>${photo?html`<figure class="hero-portrait photo-button"><div class="depth-stage">${pairedPhoto(ctx,'hero',photo,ctx.names.pair)}</div></figure>`:''}</div>`;
}

export function people(ctx){
 const photos=allocatePhotos(ctx),order=ctx.data.order==='bride-first'?['bride','groom']:['groom','bride'];
 return html`<div class="family-section section-wrap"><header class="reveal"><span class="small-hy" aria-hidden="true">囍</span><h2 class="section-title">Lời mời từ hai gia đình</h2></header>${familyNotes(ctx)}</div><div class="people-section">${order.map((role,i)=>{const person=ctx.data[role],src=photos[role];return html`<article class="bride-section section-wrap ${i?'person-second':''}">${src?html`<figure class="photo-button reveal"><img src="${src}" alt="${role==='bride'?'Cô dâu':'Chú rể'} ${person.full||person.short}" loading="lazy"></figure>`:''}<div class="bride-copy reveal"><p class="eyebrow">${role==='bride'?'Cô dâu':'Chú rể'}</p><h2 class="section-title">${person.full||person.short}</h2></div></article>`;})}</div>`;
}

export function thanks(ctx){
 const src=allocatePhotos(ctx).thanks;
 return html`<div class="red-finale"><span class="small-hy" aria-hidden="true">囍</span><p class="eyebrow">Trân trọng cảm ơn</p><h2 class="serif">${ctx.texts.thanksCustom||'Cảm ơn quý khách đã chung vui cùng hai gia đình.'}</h2>${src?html`<figure class="thanks-portrait photo-button reveal"><img src="${src}" alt="${ctx.names.pair}" loading="lazy"></figure>`:''}<p class="finale-sign serif">${ctx.names.pair}</p><p>${fmt.short(ctx.date)}</p></div>`;
}

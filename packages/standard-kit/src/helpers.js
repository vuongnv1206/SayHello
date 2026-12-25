import {
  html,
  br,
  rsvpForm,
  wishForm,
  wishList,
  calendar,
  countdown,
  mapUrl,
  qrUrl,
  parts,
} from '@sayhello/engine';

export const pad2 = (n) => String(n).padStart(2, '0');

export function guestDetails(c) {
  const {program, tips, dressColors = [], dressCode} = c.data;
  const colors = dressColors.filter(hex => /^#[a-f\d]{6}$/i.test(hex));
  const list = (title, text) => {
    const lines = (text || '').split('\n').map(line => line.split('|').map(s => s.trim()).filter(Boolean)).filter(row => row.length);
    if (!lines.length) return '';
    return html`<h3>${title}</h3><dl>${lines.map(([key, ...detail]) =>
      html`<div><dt>${key}</dt><dd>${detail.join(' · ')}</dd></div>`)}</dl>`;
  };
  return html`<div class="guest-details">
    ${list('Lịch trình buổi tiệc', program)}
    ${list('Gửi khách mời', tips)}
    ${dressCode || colors.length ? html`<h3>Gợi ý trang phục</h3><p>${dressCode || ''}</p>
      ${colors.map(hex => html`<i role="img" aria-label="${hex}" style="background-color:${hex}"></i>`)}` : ''}
  </div>`;
}

export const hasGuestDetails = c => Boolean(c.data.program || c.data.tips || c.data.dressCode || c.data.dressColors?.length);
export const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
export const ngayDu = (p) => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
export const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};

export function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 0) thanks = kho.pop();
  const album = kho;
  return { hero, groom, bride, thanks, album };
}

export function giaDinh(ctx, vai) {
  const ben = (x) => String(x?.side || '').normalize('NFC');
  if (ctx.families.some((x) => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find((x) => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  const thuTu = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return ctx.families[thuTu.indexOf(vai)] || null;
}

export const CARD_VARIANTS = {
  announce: {
    drop: ['rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Báo hỷ', inviteKicker: 'Trân trọng báo tin tới' },
  },
  engagement: {
    drop: ['rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Lễ ăn hỏi' },
  },
  thankyou: {
    drop: ['su-kien', 'rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Lời cảm ơn', inviteKicker: 'Gửi tới' },
  },
};

export function renderFamilies(ctx, cls) {
  const fams = ctx.families || [];
  if (!fams.length) return '';
  return html`
    <div class="${cls}-fams">
      ${fams.slice(0, 2).map((f, i) => html`
        <article class="${cls}-card ${cls}-r">
          <p class="${cls}-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
          ${f.father ? html`<p class="${cls}-parent">Ông <strong>${f.father}</strong></p>` : ''}
          ${f.mother ? html`<p class="${cls}-parent">Bà <strong>${f.mother}</strong></p>` : ''}
          ${f.address ? html`<p class="${cls}-addr">${br(f.address)}</p>` : ''}
        </article>
      `)}
    </div>
  `;
}

export function renderCouplePortraits(ctx, anh, cls) {
  const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return html`
    <div class="${cls}-couple-grid">
      ${ds.map((role) => {
        const isGroom = role === 'groom';
        const src = isGroom ? anh.groom : anh.bride;
        const person = (isGroom ? ctx.data?.groom : ctx.data?.bride) || {};
        const displayName = person.full || person.short || (isGroom ? ctx.names.groom : ctx.names.bride) || '';
        const fam = cls === 'sk-fl' ? giaDinh(ctx, role) : null;
        return html`
          <figure class="${cls}-card ${cls}-portrait ${cls}-r">
            ${src ? html`<div class="${cls}-portrait-img"><img src="${src}" alt="${displayName}" loading="lazy" /></div>` : ''}
            <figcaption>
              <p class="${cls}-kicker">${isGroom ? 'Chú rể' : 'Cô dâu'}</p>
              <h3 class="${cls}-portrait-name">${displayName}</h3>
              ${fam?.father || fam?.mother ? html`
                <p class="${cls}-addr"> ${[fam.father && 'Ông ' + fam.father, fam.mother && 'Bà ' + fam.mother].filter(Boolean).join(' & ')}</p>
              ` : ''}
            ${fam?.address ? html`<p class="${cls}-addr">${br(fam.address)}</p>` : ''}
            </figcaption>
          </figure>
        `;
      })}
    </div>
  `;
}

export function renderEvents(ctx, cls, marker) {
  const list = ctx.events || [];
  return html`
    <div class="${cls}-events">
      ${list.map((e, index) => {
        const p = parts(e.date);
        const gio = ctx.announce || ctx.kind === 'cam-on' ? '' : gioCua(e.date);
        const addr = motDong(e.address);
        const href = addr || e.venue || e.coords ? mapUrl({ ...e, label: e.venue }) : '';
        return html`
          <article class="${cls}-card ${cls}-ev ${cls}-r" data-ev="${index}">
            ${marker?.(e,index) || ''}
            <p class="${cls}-kicker">${e.title || 'Lễ cưới'}</p>
            ${p ? html`<p class="${cls}-ev-time">${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}${gio && cls === 'ed' ? html`<strong class="ed-hour">${gio}</strong>` : gio ? ` · ${gio}` : ''}</p>` : ''}
            ${e.lunar ? html`<p class="${cls}-ev-lunar">${e.lunar}</p>` : ''}
            ${e.venue ? html`<p class="${cls}-ev-venue">${e.venue}</p>` : ''}
            ${addr ? html`<p class="${cls}-addr">${addr}</p>` : ''}
            ${href ? html`<a class="${cls}-link" href="${href}" target="_blank" rel="noopener">Xem bản đồ →</a>` : ''}
            ${e.ics && !ctx.announce ? html`<a class="${cls}-link" href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>` : ''}
          </article>
        `;
      })}
    </div>
  `;
}

export function renderCountdownAndCal(ctx, cls) {
  if (!ctx.has('countdown')) return "";
  return html`
    <div class="${cls}-cal-grid ${cls}-r">
      <div class="${cls}-card">${countdown(ctx, { date: ctx.main?.date || ctx.date })}</div>
      <div class="${cls}-card">${calendar(ctx, { date: ctx.main?.date || ctx.date })}</div>
    </div>
  `;
}

export function renderRsvpBlock(ctx, cls) {
  return html`
    <div class="${cls}-card ${cls}-form-box ${cls}-r">
      <p class="${cls}-lead">${ctx.texts?.rsvpLead || 'Sự hiện diện của bạn là niềm vinh hạnh lớn của hai gia đình.'}</p>
      ${rsvpForm(ctx)}
    </div>
  `;
}

export function renderGuestbookBlock(ctx, cls) {
  return html`
    <div class="${cls}-card ${cls}-form-box ${cls}-r">
      ${wishForm(ctx)}
      <div class="${cls}-wishes">${wishList(ctx)}</div>
    </div>
  `;
}

export function renderGiftBlock(ctx, cls) {
  const accounts = ctx.accounts || [];
  if (!accounts.length) return '';
  return html`
    <div class="${cls}-gifts">
      ${accounts.map((a) => {
        const qr = qrUrl(a);
        return html`
          <article class="${cls}-card ${cls}-gift ${cls}-r">
            <p class="${cls}-kicker">${a.who || 'Mừng cưới'}</p>
            <p class="${cls}-bank">${a.bank || a.bankCode || ''}</p>
            <p class="${cls}-acc">${a.number || ''}</p>
            <p class="${cls}-addr">${a.name || ''}</p>
            ${a.number ? html`<button type="button" class="${cls}-copy" data-sh="copy" data-copy="${a.number}">Sao chép số tài khoản</button>` : ''}
            ${qr ? html`<details class="sk-transfer">
              <summary>Xem mã QR${a.who ? ' · ' + a.who : ''}</summary>
              <div data-qr-panel>
                <img data-sh="qr" class="${cls}-qr" src="${qr}" alt="Mã QR ${a.who || ''}" width="176" height="176" loading="lazy" />
                <p role="status" hidden>Chưa tải được mã QR. Bạn có thể sao chép số tài khoản ở trên.</p>
              </div>
            </details>` : ''}
          </article>
        `;
      })}
    </div>
  `;
}

// Keep validation, entered values and submission on the one original form.
export function bindReplyDialog(el,c,choices) {
  const form=c.scene('rsvp')?.querySelector('form[data-sh="rsvp"]');
  if (!form) return;
  const dialog=el.querySelector('dialog');
  const home=form.parentNode, next=form.nextSibling;
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>home.insertBefore(form,next));
  choices.addEventListener('click',event=>{
    const answer=event.target.closest('[data-answer]');
    if (!answer || dialog.open) return;
    const radio=form.elements.attend;
    if (radio && !form.classList.contains('is-closed')) {
      radio.value=answer.dataset.answer;
      form.querySelector('[name=attend]:checked')?.dispatchEvent(new Event('change',{bubbles:true}));
    }
    dialog.append(form);
    dialog.showModal();
  });
}

// Keep the shared form and its delivery contract. Reserve space in the existing note.
export function mountPaperChoice(el) {
  const template=el.querySelector('[data-paper-choice]');
  const form=el.querySelector('form[data-sh=rsvp]');
  if(!template || !form || form.classList.contains('is-closed')) return;
  form.querySelector('.sh-choice').after(template.content);
  if(form.elements.note) form.elements.note.maxLength=140;
  form.addEventListener('formdata',({formData})=>{
    const choice=formData.get('paper');
    if(choice) formData.set('note',('Thiệp giấy: '+choice+'. '+(formData.get('note')||'')).trim());
  });
}

export function contacts(c,cls='ex') {
  const links=String(c.data.contacts||'').split('\n').map(row=>{
    const [name,value]=row.split('|').map(x=>x.trim());
    if(!value || !name) return '';
    const number=value.replace(/[ ().-]/g,'');
    if(/^\+?\d{8,15}$/.test(number)) return html`<a href="tel:${number}">${name} · ${value}</a>`;
    try {
      const u=new URL(value);
      if(u.protocol==='https:' && !u.username && !u.password && ['facebook.com','instagram.com','zalo.me'].includes(u.hostname.replace(/^www\./,''))) {
        return html`<a href="${u.href}" rel="noopener noreferrer" target="_blank">${name} ↗</a>`;
      }
    } catch { /* Invalid links have no destination. */ }
    return '';
  }).filter(Boolean);
  return links.length?html`<nav class="${cls}-contacts" aria-label="Liên hệ">${links}</nav>`:'';
}

export function paperChoice(c,cls='ex') {
  return c.data.paperInvite?html`<template data-paper-choice>
      <fieldset class="sh-choice ${cls}-paper-choice">
        <legend>Bạn muốn nhận thiệp giấy không?</legend>
        <label><input type="radio" name="paper" value="Có"><span>Có, gửi mình nhé</span></label>
        <label><input type="radio" name="paper" value="Không"><span>Không cần</span></label>
      </fieldset>
    </template>`:'';
}

// A single decorative sheet, without form controls or IDs. Sample a continuous
// curve so neighbouring strips meet at the same point throughout the turn.
// The bend is theme-specific. Track the drag until release, including a cancelled gesture.
export function bindCoverPull(sheet,ctx,update,commit){
  let start, frame, curl=0, goal=0, last=0;
  function ease(now){
    curl+=(goal-curl)*(1-Math.exp(-Math.max(0,now-last)/45));
    last=now;
    if(Math.abs(goal-curl)<.002) curl=goal;
    update(curl);
    frame=goal===curl?0:requestAnimationFrame(ease);
  }
  function follow(n){
    goal=n;
    if(!frame && !ctx.reduced && !ctx.effectsOff){
      last=performance.now();
      frame=requestAnimationFrame(ease);
    }
  }
  sheet.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    sheet.setPointerCapture(e.pointerId);
  };
  const amount=e=>1-Math.pow(1-Math.max(0,Math.min(1,(start.y-e.clientY)/(innerHeight*.28))),1.5);
  sheet.onpointermove=e=>{if(e.pointerId===start?.id)follow(amount(e));};
  sheet.onpointerup=e=>{
    if(e.pointerId!==start?.id)return;
    const open=Math.hypot(start.x-e.clientX,start.y-e.clientY)<=8||amount(e)>.35;
    start=null;
    if(open)commit();else follow(0);
  };
  sheet.onpointercancel=sheet.onlostpointercapture=e=>{
    if(start?.id===e.pointerId){start=null;follow(0);}
  };
  sheet.onclick=e=>{if(e.detail===0)commit();};
  ctx.on('open',()=>cancelAnimationFrame(frame));
}

export function turnPaper(sheet,ctx,{duration=820,count=10}={}){
  const host=sheet.parentElement;
  if(ctx.reduced||ctx.effectsOff||!sheet.animate||host.hidden)return;
  const width=host.clientWidth,step=width/count;
  if(!width)return;
  const layer=document.createElement('div');
  layer.setAttribute('aria-hidden','true');
  layer.inert=true;
  layer.style.cssText='position:absolute;inset:0;overflow:hidden;perspective:'+Math.max(width*1.6,950)+'px;perspective-origin:0 50%';
  const frames=Array.from({length:count},()=>[]);
  for(let f=0;f<=32;f++){
    const t=f/32,progress=1-Math.pow(1-t,1.58);
    let x=0,z=0;
    frames.forEach((track,i)=>{
      const u=(i+.5)/count;
      const angle=Math.PI*(.68*progress+.19*(u-.5)*Math.sin(Math.PI*t));
      track.push({
        transform:'translate3d('+x+'px,0,'+z+'px) rotateY('+(-angle)+'rad)'
      });
      x+=step*Math.cos(angle);
      z+=step*Math.sin(angle);
    });
  }
  frames.forEach((track,i)=>{
    const strip=document.createElement('div');
    strip.style.cssText='position:absolute;inset:0 auto 0 0;overflow:hidden;transform-origin:left center;width:'+(step+1)+'px;backface-visibility:hidden';
    const face=sheet.cloneNode(true);
    face.style.cssText='transition:none;transform:none;box-shadow:none;width:'+width+'px;left:'+(-step*i)+'px';
    strip.append(face);
    layer.append(strip);
    strip.animate(track,{duration,fill:'both'});
  });
  host.append(layer);
  sheet.style.visibility='hidden';
  layer.animate([{opacity:1,filter:'brightness(1)'},{opacity:1,filter:'brightness(.78)',offset:.7},{opacity:0,filter:'brightness(.75)'}],{duration,fill:'both'}).onfinish=()=>layer.remove();
}

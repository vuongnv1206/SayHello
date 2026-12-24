import {html,br,calendar,bindScratch} from '@sayhello/engine';
import {renderEvents,renderFamilies} from '../../../standard-kit/src/helpers.js';

function rows(text) {
  return String(text||'').split('\n').filter(Boolean).map(row=>{
    const [first,...rest]=row.split('|').map(s=>s.trim());
    return html`<div class="ex-row">${rest.length?html`<strong>${first}</strong>`:''}<span>${rest.length?rest.join(' · '):first}</span></div>`;
  });
}

function calendars(c) {
  // Share a calendar only for the same ceremony date; group filtering still applies.
  const dates=new Map();
  c.events.forEach((e,i)=>{
    const key=String(e.date).slice(0,10);
    if (!dates.has(key)) dates.set(key,{event:e,indices:[]});
    dates.get(key).indices.push(i);
  });
  return [...dates.values()].map(({event,indices})=>html`<div class="ex-calendar" data-evs="${indices.join(' ')}">${calendar(c,{date:event.date})}</div>`);
}

export function schedule(c) {
  return html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>
    ${calendars(c)}${renderEvents(c,'ex')}${rows(c.data.program)}${renderFamilies(c,'ex')}`;
}

export function tips(c) {
  return html`<h2>Trước khi đến</h2>${rows(c.data.tips)}`;
}

export function note(c) {
  return html`<h2>Đôi lời gửi bạn</h2>
    <div class="ex-note ex-frame">
      <p>${c.guest()},<br><br>${br(c.data.privateNote)}</p>
      <canvas width="560" height="700" hidden aria-hidden="true"></canvas>
    </div>
    <button class="ex-unseal" type="button" hidden>Mở ngay</button>`;
}

export function mountNote(el,c) {
  const canvas=el.querySelector('canvas'), open=el.querySelector('button');
  const g=canvas.getContext('2d');
  if (!g || c.reduced || c.effectsOff) return;
  const show=()=>{canvas.hidden=open.hidden=true;};
  const wash=g.createLinearGradient(0,0,560,110);
  for(let i=0;i<=10;i++) wash.addColorStop(i/10,i%2?'#ddd2bb':'#eee6d6');
  g.fillStyle=wash;
  g.fillRect(0,0,560,700);
  for(let i=0;i<26000;i++){
    g.fillStyle=i%2?'#452f1812':'#fff4';
    g.fillRect(Math.random()*560,Math.random()*700,1,2);
  }
  g.fillStyle='#41372b';
  g.textAlign='center';
  g.font='30px Georgia';
  g.fillText('Chà nhẹ để đọc thư',280,356);
  bindScratch(canvas,g,show,{threshold:16});
  open.addEventListener('click',show);
  c.on('effects',({on})=>{if(!on)show();});
  c.on('motion',({motion})=>{if(motion==='lite')show();});
  canvas.hidden=open.hidden=false;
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

export function contacts(c) {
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
  return links.length?html`<nav class="ex-contacts" aria-label="Liên hệ">${links}</nav>`:'';
}

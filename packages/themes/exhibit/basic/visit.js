import {html,br,parts,calendar,mapUrl,bindScratch} from '@sayhello/engine';
import {ngayDu,gioCua,renderFamilies} from '../../../standard-kit/src/helpers.js';

function rows(text) {
  return String(text||'').split('\n').filter(Boolean).map(row=>{
    const [first,...rest]=row.split('|').map(s=>s.trim());
    return html`<div class="ex-row">${rest.length?html`<strong>${first}</strong>`:''}<span>${rest.length?rest.join(' · '):first}</span></div>`;
  });
}

export function schedule(c) {
  const days=new Map();
  c.events.forEach((e,i)=>{
    const key=String(e.date).slice(0,10);
    if (!days.has(key)) days.set(key,[]);
    days.get(key).push({e,i});
  });
  return html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>
    ${[...days.values()].map(group=>{
      const first=group[0].e;
      const date=parts(first.date);
      return html`<div class="ex-day" data-evs="${group.map(x=>x.i).join(' ')}">
        <header>${date?ngayDu(date):''}${first.lunar?html`<p>${first.lunar}</p>`:''}</header>
        <div class="ex-calendar">${date?calendar(c,{date:first.date}):''}${date&&c.has('countdown')?html`<p data-days="${first.date}"></p>`:''}</div>
        <div class="ex-program">${group.map(({e,i})=>html`
          <article data-ev="${i}">
            <div class="ex-row"><strong>${!c.announce&&c.kind!=='cam-on'?gioCua(e.date):''}</strong>
              <span>${e.title||'Lễ cưới'}<small>${e.venue}</small></span></div>
            ${!c.announce&&c.kind!=='cam-on'?html`<div class="ex-actions">
              ${e.gcal?html`<a href="${e.gcal}" target="_blank" rel="noopener">Google Calendar</a>`:''}
              ${e.ics?html`<a href="${e.ics}" download="lich-cuoi.ics">Apple / Outlook</a>`:''}
            </div>`:''}
          </article>`)}</div>
      </div>`;
    })}
    ${rows(c.data.program)}${renderFamilies(c,'ex')}`;
}

export function venues(c) {
  const places=new Map();
  c.events.forEach((e,i)=>{
    const q=e.coords||[e.venue,e.address].filter(Boolean).join(', ');
    if (!q) return;
    if (!places.has(q)) places.set(q,{e,indices:[]});
    places.get(q).indices.push(i);
  });
  return html`${[...places].map(([query,{e,indices}])=>html`
    <article class="ex-venue" data-evs="${indices.join(' ')}">
      <header><h2>${e.venue||'Địa điểm'}</h2><p>${e.address}</p></header>
      <div class="ex-map ex-frame">
        <button type="button" data-map="${query}">Xem bản đồ tại đây</button>
      </div>
      <a class="ex-route" href="${mapUrl({address:query})}" target="_blank" rel="noopener noreferrer">Mở chỉ đường ↗</a>
    </article>`)}`;
}

export function mountMaps(el,c) {
  for(const button of el.querySelectorAll('[data-map]')) {
    if(button.closest('[hidden]')) continue;
    const open=()=>{
      const frame=document.createElement('iframe');
      frame.title='Bản đồ '+button.dataset.map;
      frame.loading='lazy';
      frame.referrerPolicy='no-referrer';
      frame.src='https://www.google.com/maps?output=embed&q='+encodeURIComponent(button.dataset.map);
      button.replaceWith(frame);
    };
    // Only the public sample has permission to load the map before a click.
    if(c.data.slug==='demo-exhibit' && !c.data.apiUrl && !c.data.sheetUrl) open();
    else button.addEventListener('click',open,{once:true});
  }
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

export function mountSchedule(el) {
  const today=new Date();
  const localDay=+today+7*3600000; // Wedding dates are local to Vietnam.
  for(const counter of el.querySelectorAll('[data-days]')){
    const p=parts(counter.dataset.days);
    const n=(Date.UTC(p.y,p.mo-1,p.d)/86400000)-Math.floor(localDay/86400000);
    if(n>=0) counter.textContent=n?'Còn '+n+' ngày':'Hôm nay là ngày hẹn';
  }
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

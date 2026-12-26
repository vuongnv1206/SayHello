import { br, html,parts} from '@sayhello/engine';
import {study} from './study.js';
import {cacLe,buoiMoi} from './premium/theme.js';

const pair=c=>html`<span class="pair"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></span>`;
const date=e=>{
  const p=parts(e.date);
  return p ? p.weekday+' · '+p.dd+'.'+p.mm+'.'+p.y : '';
};
const rows=(c,render)=>cacLe(c).map(m=>html`<div class="choice" data-ev="${m.i}" ${m.chinh?html`data-chinh`:''}>${render(m)}</div>`);
function select(el){
  const list=[...el.querySelectorAll('.choice:not([hidden])')];
  const active=buoiMoi(null,list);
  list.forEach(x=>x.hidden=x!==active);
}
function landscape(c){
  return html`<svg class="river" viewBox="0 0 400 138" aria-hidden="true">
    <g stroke="#a9674e" stroke-width=".65" fill="none" opacity=".65">
      <path d="M22 18h68m-45 4h68M185 29h65m-13 -4h32M122 28q6 -4 10 1q4 -6 11 -4m9 -8q3 -2 6 1q2 -4 7 -3"/>
    </g>
    <circle cx="295" cy="66" r="32" fill="#f2b36e"/>
    <path fill="#ce9674" d="M0 43Q56 11 143 63T310 77Q355 36 400 45V102H0Z"/>
    <path fill="#9c6154" d="M0 90Q66 40 166 83T400 66V104H0Z"/>
    <path fill="#643e41" d="M0 70Q92 113 212 100T400 83V108H0Z"/>
    <g fill="none" stroke="#fff0c9" stroke-width=".65" opacity=".68">
      <path d="M0 48Q56 16 143 68T310 82Q355 41 400 50M0 94Q66 44 166 87T400 70M0 76Q92 119 212 106T400 89"/>
    </g>
    <path stroke="currentColor" fill="none" d="M0 109H400M230 115h116m-81 7h51m-33 7h31"/>
    ${cacLe(c).map(({i,e})=>{
      const p=parts(e.date);
      return p?html`<circle data-ev="${i}" cx="${18+364*(+p.h*60 + +p.mi)/1440}" cy="109" r="4" fill="currentColor" stroke="#fff5e1"/>`:'';
    })}
  </svg>`;
}
export function proof(base){
  const basic=base.tier==='basic',vip=base.tier==='signature';
  const draft=study(base);
  const scenes=Object.fromEntries(draft.scenes.map(s=>[s.id,s]));
  const gate=scenes.bia;
  scenes.bia={...gate,render:c=>{
    const hero=c.data.images?.hero?c.img('hero'):c.album[0];
    const image=hero?html`<img class="hero" src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:'';
    return html`<div class="paper">
      <small>${c.texts.coverTitle}</small>
      ${basic?image:''}
      <h1>${pair(c)}</h1>
      ${rows(c,({e})=>html`<div class="${basic?'day':vip?'printdate':'double'}">${date(e)}</div>`)}
      ${vip?landscape(c):basic?'':image}
      ${basic?html`<ul class="slots">${cacLe(c).map(({i,gio,le})=>html`<li data-ev="${i}"><button type="button" data-slot="${i}"><b>${gio}</b>${le}</button></li>`)}</ul>`:html`<p>${c.texts.kinhMoi}<strong>${c.guest('Quý khách')}</strong></p>`}
      <button data-open type="button">${c.texts.open}</button>
      <button data-skip type="button">Xem giờ và địa điểm</button>
    </div>`;
  },mount(el,c){
    gate.mount(el,c);
    const img=el.querySelector('.hero');
    if(img){
      const fit=()=>img.classList.toggle('wide',img.naturalWidth>img.naturalHeight*1.1);
      img.onload=fit;fit();
    }
    for(const b of el.querySelectorAll('[data-slot]'))b.onclick=()=>{
      el.querySelector('[data-skip]').click();
      requestAnimationFrame(()=>document.querySelector('.gl-chon [data-ev="'+b.dataset.slot+'"]:not([hidden])')?.click());
    };
  }};
  if(vip){
    scenes['thoi-gian']=study({...base,tier:'basic'}).scenes.find(s=>s.id==='thoi-gian');
    const time=scenes['thoi-gian'];
    scenes['thoi-gian']={...time,render:c=>html`${landscape(c)}${time.render(c)}`,mount(el,c){
      time.mount(el,c);
      const sync=()=>{
        const current=el.querySelector('.gl-buoi:not([hidden])');
        for(const dot of el.querySelectorAll('.river circle[data-ev]')){
          dot.classList.toggle('dawn',dot.dataset.ev===current?.dataset.ev);
        }
      };
      el.querySelector('.gl-chon')?.addEventListener('click',sync);
      sync();
    }};
    const intro=scenes['mo-dau'];
    scenes['mo-dau']={...intro,render:c=>html`<div class="opening">${intro.render(c)}</div>`};
  }
  scenes['cam-on']={...scenes['cam-on'],render:c=>html`<div class="farewell">
    ${c.data.images?.thanks && c.img('thanks')!==c.img('hero')?html`<img src="${c.img('thanks')}" alt="${c.names.pair}" loading="lazy">`:''}
    <h2>${c.texts.thanksTitle}</h2>
    <p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : c.texts.thanks||html`Cảm ơn ${c.guest('quý khách')} đã dành thời gian chung vui cùng chúng tôi.`}</p>
    ${pair(c)}
    ${vip?landscape(c):''}
    ${rows(c,({e,gio,le})=>html`<p>${date(e)}</p>${vip?html`<strong>${le} · ${gio}</strong>`:''}`)}
    <a href="#thoi-gian">Xem lại lịch cưới</a></div>`,mount:select};
  const order=basic?'bia mo-dau thoi-gian hai-nguoi lich-cuoi':vip?'bia mo-dau hai-nguoi thoi-gian lich-cuoi':'bia mo-dau hai-nguoi lich-cuoi thoi-gian';
  return {...draft,gateMs:360,scenes:(order+' album-cuoi xac-nhan mung-cuoi loi-chuc cam-on').split(' ').map(k=>scenes[k])};
}

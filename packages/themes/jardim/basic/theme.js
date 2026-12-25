import {html} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

import {gioCua} from '../../../standard-kit/src/helpers.js';

function sprig(){
  return html`<svg class="jd-sprig" viewBox="0 0 190 170" aria-hidden="true" fill="none">
    <path d="M4 164Q10 25 183 6M30 82Q38 28 77 10" stroke="#7c8151"/>
    ${Array.from({length:16},(_,i)=>{
      const t=i/16,u=1-t;
      return html`<g transform="translate(${4*u*u+20*u*t+183*t*t} ${164*u*u+50*t*u+6*t*t}) rotate(${t*84+(i%2?-38:42)})">
        <path fill="${['#96a58d','#617e67','#81937c'][i%3]}" d="M0 0C-14-11-8-30 1-32C9-26 10-8 0 0Z"/>
        <path d="M0 0V-25" stroke="#f6f3df" opacity=".55"/>
      </g>`;
    })}
    ${[[34,70],[78,24],[108,42]].map(([x,y])=>html`<g transform="translate(${x} ${y})">
      ${[0,72,144,216,288].map(a=>html`<ellipse rx="5" ry="9" cy="-7" transform="rotate(${a})" fill="#fffdf4" stroke="#e4dac3"/>`)}
      <circle r="4" fill="#c69a58"/></g>`)}
  </svg>`;
}
function initials(c){
  return [c.names.first,c.names.second].map(n=>Array.from(n.trim())[0]).join(' & ');
}
function cover(c){
  return html`<button type="button" data-open data-ritual aria-label="Mở thiệp">
    <span class="jd-garden" aria-hidden="true">
      ${['back','mid','front'].map(layer=>html`<span class="jd-${layer}">${sprig()}${sprig()}</span>`)}
    </span>
    <span class="jd-medal">${initials(c)}</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  const hour=!c.announce&&c.main&&c.kind!=='cam-on'?gioCua(c.main.date):'';
  return html`<div class="jd-heading"><span>${initials(c)}</span>Thiệp mời dành cho bạn</div>
    <div class="jd-card">
      ${sprig()}${sprig()}
      ${src?html`<img src="${src}" fetchpriority="high" alt="${c.names.pair}">`:''}
      <p>Thiệp mời thành hôn</p>
      <div class="jd-names">${c.names.pair}</div>
      <time>${weddingDate(c)}${hour?html`<strong>${hour}</strong>`:''}</time>
      ${c.main?.venue?html`<small>${c.main.venue}</small>`:''}
    </div>
    <div class="jd-note">
      <h1>${c.names.pair}</h1>
      <em>Trân trọng mời ${c.guest()}</em>
      <time>${weddingDate(c)} ${hour}</time>
      ${c.main?html`<a href="#su-kien">${c.main.venue||'Lịch lễ và chỉ đường'} ↗</a>`:''}
      ${c.has('rsvp')?html`<a class="jd-answer" href="#rsvp">Xác nhận tham dự</a>`:''}
    </div>`;
}
export default seasonTheme({
  id:'jardim',name:'Jardim · Vườn Nhỏ',tagline:'Thiệp giấy màu ngà với ảnh cong hai góc, hoa trắng và lá xanh ô liu.',
  fonts:'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;1,400&family=Lora:ital@0;1&display=swap',
  colors:['#f9f6eb','#5b7354','#323e30'],hero,mark:sprig,
  gate:{id:'garden-medal',duration:3100,render:cover,bind(button,c,start){
    const gate=button.closest('.sh-gate');
    c.on('open',()=>gate.classList.remove('ss-opening'));
    button.onclick=()=>c.open();
    queueMicrotask(()=>{if(!c.opened)start()});
  }},
  sections:s=>[s.events,s.reply,s.invite,s.day,s.details,s.note,s.album,s.story,s.gift,s.book,s.end],
});

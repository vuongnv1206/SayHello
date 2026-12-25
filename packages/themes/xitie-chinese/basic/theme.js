import {defineTheme,html,parts,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function lotus(){
  return html`<g stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
    ${[-1,1].map(side=>html`<g transform="scale(${side} 1)">
      <path fill="#bc5240" d="M0 0Q-40 6-62-23Q-29-27 0 0Z"/>
      <path fill="#dd8261" d="M0 0Q-33-4-42-44Q-9-36 0 0Z"/>
      <path fill="#f2ba81" d="M0 0Q-24-15-21-56Q8-39 0 0Z"/>
    </g>`)}
    <path fill="#ffe3a9" d="M0 0Q-25-28 0-65Q25-28 0 0Z"/>
  </g>`;
}
function mark(){
  return html`<svg class="cn-mark" viewBox="-66 -68 132 72" aria-hidden="true">${lotus()}</svg>`;
}
const sections=scenes(mark);
function pond(){
  return html`<svg class="cn-pond" viewBox="0 0 400 310" fill="none" stroke="currentColor">
    <path d="M84 310Q112 220 72 103M98 310Q120 264 186 236M325 310Q303 227 355 48M312 310Q284 242 302 163"/>
    ${[[72,103,-14,1],[186,236,18,.58],[302,163,12,.83]].map(([x,y,a,k])=>html`
      <g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${lotus()}</g>`)}
    <path fill="#da9263" d="M355 48Q330 21 369 1Q376 44 355 48Z"/>
    ${[[33,232,-17],[412,196,-30],[260,303,8],[112,316,-8]].map(([x,y,a])=>html`
      <g transform="translate(${x} ${y}) rotate(${a})">
        <path fill="#75182a" d="M0 0Q-94-5-103-65Q-66-48-25-74Q7-90 37-69Q58-56 97-72Q76-9 0 0Z"/>
        ${Array.from({length:25},(_,i)=>html`<path opacity=".6" stroke-width=".6" d="M0 0Q${i*5-60} -18 ${i*8-96} ${-63-11*Math.cos(i*.48)}"/>`)}
      </g>`)}
  </svg>`;
}
function cover(c){
  return html`<div class="cn-paper" aria-hidden="true">
    <div class="cn-doors">${[-1,1].map(side=>html`<div class="cn-panel" style="--side:${side}">${pond()}</div>`)}</div>
  </div>
  <button data-open data-ritual type="button">
    <span class="cn-heading">Thiệp mời thành hôn</span>
    <strong class="${Math.max(c.names.first.length,c.names.second.length)>12?'cn-long':''}">${c.names.first}<em>&amp;</em>${c.names.second}</strong>
    ${c.main?html`<span>${ngayDu(parts(c.main.date))}</span>`:''}
    <span class="cn-guest">Trân trọng mời ${c.guest("bạn")}</span>
    <span class="cn-prompt">Mở thiệp</span>
  </button>
  <button type="button" data-skip>Bỏ qua</button>`;
}
function mount(el,c){
  el.querySelector('[data-open]').onclick=openScene(el,c,1100);
}
function thanks(c){
  return html`${sections.end.render(c)}
    <div class="cn-bloom">
      <button type="button" aria-expanded="false" aria-controls="cn-letter">
        ${mark()}<span>Chạm để sen nở</span>
      </button>
      <p id="cn-letter" aria-live="polite" hidden>
        Gửi ${c.guest('bạn')},<br>
        Mai này khi giở lại album cưới, mong chúng mình sẽ thấy cả nụ cười của bạn trong đó.
      </p>
    </div>`;
}
function bloom(el,c){
  const button=el.querySelector('.cn-bloom button');
  const letter=el.querySelector('#cn-letter');
  function unfold(){
    button.setAttribute('aria-expanded','true');
    button.disabled=true;
    letter.hidden=false;
  }
  button.onclick=()=>{
    unfold();
    letter.scrollIntoView({block:'nearest',behavior:c.reduced?'instant':'smooth'});
  };
  if(c.reduced)unfold();
  c.on('motion',()=>{if(c.reduced)unfold()});
}
function hall(c){
  const {hero}=pictures(c);
  return html`<div class="cn-hall">
    ${hero?html`<figure class="cn-scroll"><img src="${hero}" alt="${c.names.pair}"></figure>`:''}
    <p>Hỷ sự</p><h1>${c.names.first} <i>&amp;</i> ${c.names.second}</h1>
    ${c.main?html`<p>${ngayDu(parts(c.main.date))}</p>`:''}
  </div>`;
}
export default defineTheme({
  id:'xitie-chinese',name:'Song Hỷ · Sen Son',tagline:'Hai nếp giấy son mở ra ảnh cưới, đóa sen nở bên lời cảm ơn.',
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',gateMs:0,
  decorations:[],touch:false,...CARD_VARIANTS,
  features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
  moment:{id:'double-doors',verbLabel:'Mở thiệp',durationMs:1100},
  topics:[{id:'vermilion',name:'Son thếp vàng',themeColor:'#711812',swatch:['#711812','#efc884','#fff5dd']}],
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount},
    {id:'sanh',label:'Sảnh cưới',render:hall,
      motion:{standard(el,c){reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:90})}}},
    sections.invite,sections.story,sections.album,sections.day,sections.details,sections.events,
    sections.note,sections.reply,sections.gift,sections.book,
    {...sections.end,render:thanks,mount:bloom},
  ],
});

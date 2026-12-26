import {defineTheme,html,parts,reveal,strokeDraw} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {printAlbum,pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function mark(){
  return html`<svg class="cn-mark" viewBox="0 0 160 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M4 14Q60 14 70 11C84 6 85 2 80 2S74 13 88 13Q101 14 156 14"/>
    <path d="M49 18Q75 19 79 12T95 8"/>
  </svg>`;
}
const sections=scenes(mark);
function cover(c){
  return html`<div class="cn-paper" aria-hidden="true">
    <div class="cn-doors">${[-1,1].map(side=>html`<div class="cn-panel" style="--side:${side}"><i class="cn-pond"></i></div>`)}</div>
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
        <i class="cn-flower" aria-hidden="true"></i>
        <span>Chạm để sen nở</span>
      </button>
      <p id="cn-letter" aria-live="polite" hidden>
        Gửi ${c.guest('bạn')},<br>
        ${c.invitation?html`Mong album cưới sẽ lưu lại cả nụ cười của ${c.guest()}.`:'Mai này khi giở lại album cưới, mong chúng mình sẽ thấy cả nụ cười của bạn trong đó.'}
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
      motion:{standard(el,c){strokeDraw(c,".cn-mark",{duration:1400});reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:90})}}},
    sections.invite,sections.story,printAlbum(sections.album,'Ảnh song hỷ','cn-diptych'),sections.day,sections.details,sections.events,
    sections.note,sections.reply,sections.gift,sections.book,
    {...sections.end,render:thanks,mount:bloom},
  ],
});

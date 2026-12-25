import {defineTheme,html,parts,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

const sections=scenes(()=>html`<span aria-hidden="true">囍</span>`);
function cover(c){return html`<button type="button" data-open data-ritual class="cn-cover"><span class="cn-card"><span>Thiệp mời lễ thành hôn</span><span class="cn-seal" aria-hidden="true">囍</span><strong>${c.names.first} &amp; ${c.names.second}</strong><span>${c.main?ngayDu(parts(c.main.date)):""}</span><span>Trân trọng mời ${c.guest("bạn")}</span><span class="cn-cta">Mở thiệp</span></span></button><button type="button" data-skip>Bỏ qua</button>`;}
function mount(el,c){el.querySelector('[data-open]').onclick=openScene(el,c,700)}
function hall(c){
  const {hero}=pictures(c);
  return html`<div class="cn-hall">
    ${hero?html`<figure class="cn-scroll"><img src="${hero}" alt="${c.names.pair}"></figure>`:''}
    <p>Hỷ sự</p><h1>${c.names.first} <i>囍</i> ${c.names.second}</h1>
    ${c.main?html`<p>${ngayDu(parts(c.main.date))}</p>`:''}
  </div>`;
}
export default defineTheme({
  id:'xitie-chinese',name:'Song Hỷ · Đèn Hoa',tagline:'Giấy đỏ son, dấu Song Hỷ và lời cảm ơn dưới ánh đèn.',
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',gateMs:0,
  decorations:[],touch:false,...CARD_VARIANTS,
  features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
  moment:{id:'double-doors',verbLabel:'Mở thiệp',durationMs:700},
  topics:[{id:'vermilion',name:'Son thếp vàng',themeColor:'#711812',swatch:['#711812','#efc884','#fff5dd']}],
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount},
    {id:'sanh',label:'Sảnh cưới',render:hall,
      motion:{standard(el,c){reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:90})}}},
    sections.invite,sections.story,sections.album,sections.day,sections.details,sections.events,
    sections.note,sections.reply,sections.gift,sections.book,
    {...sections.end,render:c=>html`<div class="cn-lanterns" aria-hidden="true"><i></i><i></i><i></i></div>${sections.end.render(c)}`},
  ],
});

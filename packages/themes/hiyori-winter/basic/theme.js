import {defineTheme,html,parts,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function flake(){
  return html`<svg class="hw-flake" viewBox="-46 -46 92 92" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle r="41" opacity=".25"/>
    ${[0,60,120,180,240,300].map(a=>html`<path transform="rotate(${a})" d="M0 0V-29M-7-16L0-22L7-16"/>`)}
  </svg>`;
}
function winter(c){
  const {hero}=pictures(c);
  return html`<p class="hw-title">Hẹn nhau mùa tuyết</p>
    ${c.main?html`<time>${ngayDu(parts(c.main.date))}</time>`:''}
    ${hero?html`<figure class="hw-portrait"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></figure>`:flake()}
    <h1>${c.names.first}${flake()}${c.names.second}</h1>`;
}
const s=scenes(flake);
export default defineTheme({
  id:'hiyori-winter',name:'Hiyori · Mùa Đông',tagline:'Một lời mời mùa đông trên nền giấy xanh sương.',
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',gateMs:0,
  decorations:[],touch:false,...CARD_VARIANTS,
  features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
  moment:{id:'winter-mist',verbLabel:'Vén sương',durationMs:1600},
  topics:[{id:'snow',name:'Tuyết xanh',themeColor:'#e6eef5',swatch:['#f7fafc','#809db8','#334150']}],
  scenes:[
    {id:'bia',kind:'gate',render:c=>html`
      <button type="button" data-open data-ritual><em>Một đám cưới mùa đông</em>${flake()}<span>Gửi ${c.guest()}</span><span>Chạm để vén sương</span></button>
      <button type="button" data-skip>Bỏ qua</button>`,
      mount(el,c){el.querySelector('[data-open]').onclick=openScene(el,c,1600)}},
    {id:'mua-dong',label:'Mùa đông',render:winter,
      motion:{standard(el,c){reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:120})}}},
    s.invite,s.day,s.story,{...s.album,mount:undefined,render:c=>html`<h2>Ảnh cưới</h2><div class="hw-album" data-album-layout="editorial">${pictures(c).album.map(({src,caption},i)=>html`<figure><img src="${src}" alt="${caption||"Ảnh cưới "+(i+1)}" loading="lazy">${caption?html`<figcaption>${caption}</figcaption>`:""}</figure>`)}</div>`},s.details,s.events,s.note,s.reply,s.gift,s.book,
    s.end,
  ],
});

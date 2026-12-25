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
  return html`<div class="hw-side" aria-hidden="true">${ornaments()}${ornaments()}</div><p class="hw-title">Hẹn nhau mùa tuyết</p>
    ${c.main?html`<time>${ngayDu(parts(c.main.date))}</time>`:''}
    <div class="hw-land">
      <svg viewBox="0 0 400 420" aria-hidden="true">
        <circle cx="300" cy="76" r="36" fill="#fffbef"/>
        <path d="M0 270L60 207L122 251L211 155L317 245L353 225L400 270V420H0Z" fill="#cadde9"/>
        <path d="M0 333Q120 247 270 329Q342 293 400 315V420H0Z" fill="#eef5fa"/>
        ${[0,1].map(i=>html`<g><g transform="translate(${i*400} 0) scale(${i?-1:1} 1)">
          <path d="M0 8Q65 59 154 11" stroke="#748c9c" fill="none"/>
          ${['#a7585b','#6ba994','#ddaf65','#738bad','#c98674','#94b3a2'].map((color,j)=>html`<circle class="hw-bulb" style="--tw:${-.33*j}s" cx="${10+j*23}" cy="${14+Math.sin(j*.57)*18}" r="6" fill="${color}"/>`)}
          ${[0,1,2].map(k=>html`<g transform="translate(${30+k*41} ${376+k*7}) scale(${1-k*.25})">
            <path d="M0-107L-24-66H-14L-32-34H-18L-39 0H39L18-34H32L14-66H24Z" fill="#689087"/>
            <path d="M0-107L-13-85L1-89L13-85ZM-25-66L0-76L25-66Z" fill="white"/>
            <circle cy="-52" r="4" fill="#f1c474"/><circle cx="13" cy="-18" r="5" fill="#d19085"/>
          </g>`)}
        </g></g>`)}
        ${[[70,226,9],[342,262,7],[118,160,5],[250,140,6]].map(([x,y,r],i)=>html`
          <g transform="translate(${x} ${y})" style="--lag:${1200+i*100}ms" stroke="#52799a">
            ${[0,60,120].map(a=>html`<path transform="rotate(${a})" d="M0 -${r}V${r}"/>`)}
          </g>`)}
        <path d="M0 394Q190 343 400 392V420H0Z" fill="#fff"/>
      </svg>
      ${hero?html`<img src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:html`<div class="hw-monogram">${flake()}</div>`}
    </div>
    <h1>${c.names.first}${flake()}${c.names.second}</h1>`;
}
function ornaments(){
  return html`<div class="hw-ornaments" aria-hidden="true">
    ${[58,38,72,44,62].map((h,i)=>html`<i style="--thread:${h}px;--offset:${-i*730}ms">
      ${i%2?html`<b></b>`:flake()}
    </i>`)}
  </div>`;
}
const s=scenes(flake);
export default defineTheme({
  id:'hiyori-winter',name:'Hiyori · Mùa Đông',tagline:'Chạm bông tuyết để vén sương trên đồi thông.',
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
    s.invite,s.day,s.story,s.album,s.details,s.events,s.note,s.reply,s.gift,s.book,
    {...s.end,render:c=>html`${ornaments()}${s.end.render(c)}`},
  ],
});

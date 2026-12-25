import {defineTheme,html,parts,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function flake(){
  return html`<svg class="hw-flake" viewBox="-46 -46 92 92" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle r="41" opacity=".25"/>
    ${[0,60,120,180,240,300].map(a=>html`<path transform="rotate(${a})" d="M0 0V-30M-6-18L0-24L6-18M-5-10L0-15L5-10"/>`)}
  </svg>`;
}
function winter(c){
  const {hero}=pictures(c);
  return html`<div class="hw-side" aria-hidden="true">${ornaments()}${ornaments()}</div>
    <p class="hw-title">Hẹn nhau mùa tuyết</p>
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
function vignette(scene,art){
  return {...scene,render:c=>html`<svg class="hw-mini" viewBox="0 0 140 72" aria-hidden="true">
    <ellipse cx="70" cy="62" rx="59" ry="6" fill="#dceaf4"/>
    ${art}
    <path d="M16 22h10m-5-5v10m92 5h10m-5-5v10M94 8h6m-3-3v6" stroke="#7999ba"/>
  </svg>${scene.render(c)}`};
}
const s=scenes(flake);
const venue=vignette(s.events,html`
  <path fill="#94aabc" d="M40 62V38L70 16L100 38V62Z"/>
  <path d="M34 39L70 12L106 39" fill="none" stroke="#537596" stroke-width="5"/>
  <path fill="#fff6d7" d="M62 62V49A8 8 0 0 1 78 49V62Z"/>
  <circle cx="70" cy="30" r="5" fill="#fff6d7"/>
  ${[34,106].map(x=>html`<path transform="translate(${x} 62)" fill="#729d91" d="M0-32L-9-12H-6L-13 0H13L6-12H9Z"/>`)}`);
const letter=vignette(s.reply,html`
  <rect x="35" y="21" width="70" height="41" rx="3" fill="#fff" stroke="#90a9bd"/>
  <path d="M35 22L70 47L105 22M35 62L60 40M105 62L80 40" stroke="#90a9bd" fill="none"/>
  <path d="M70 51C46 34 68 32 70 40C73 32 94 34 70 51Z" fill="#bc7475"/>`);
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
      mount(el,c){
        const open=openScene(el,c,1600);
        el.querySelector('[data-open]').onclick=()=>{
          if(!c.reduced)el.classList.add('hw-opening');
          open();
        };
      }},
    {id:'mua-dong',label:'Mùa đông',render:winter,
      motion:{standard(el,c){reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:120})}}},
    s.invite,s.day,s.story,s.album,s.details,venue,s.note,letter,s.gift,s.book,
    {...s.end,render:c=>html`${ornaments()}${s.end.render(c)}`},
  ],
});

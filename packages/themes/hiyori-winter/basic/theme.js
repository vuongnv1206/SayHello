import {defineTheme,html,parts,reveal,strokeDraw} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function flake(){
  return html`<svg class="hw-flake" viewBox="-46 -46 92 92" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
    <circle r="42" opacity=".35" stroke-width=".65"/>
    ${[0,60,120,180,240,300].map(a=>html`<path transform="rotate(${a})" d="M0 0V-30M-6-18L0-24L6-18M-5-10L0-15L5-10"/>`)}
  </svg>`;
}
// Ink needles grow along a curved stem. Shorten the tips towards the end.
function pine(){
  const needles=Array.from({length:20},(_,i)=>{
    const t=i/21,u=1-t,x=28*t*u+5*t*t,y=-66*t*u-64*t*t;
    const dx=(i%2?1:-1)*(14+6*Math.cos(i*2.6))*(1-.65*t);
    return 'M'+[x,y].map(n=>n.toFixed(1)).join(' ')+'q'+
      [dx*.8,-9,dx,-25+5*Math.sin(i)].map(n=>n.toFixed(1)).join(' ');
  }).join('');
  return html`<svg class="hw-pine" viewBox="0 0 180 220" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">
    <path d="M4 219Q70 150 90 60" stroke-width="1.5"/>
    ${[[22,200,-29,1],[37,179,25,1],[55,151,-17,.94],[65,132,38,.96],[73,107,7,.91],[85,82,43,.68],[87,72,12,.78]].map(([x,y,a,k])=>html`
      <g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">
        <path d="M0 0Q14-33 5-64"/>
        <path stroke-width=".82" d="${needles}"/>
      </g>`)}
  </svg>`;
}
function winter(c){
  const {hero}=pictures(c);
  return html`<div class="hw-side">${pine()}${pine()}</div>
    <p class="hw-title">Lễ thành hôn</p>
    <h1>${c.names.first}<i>&amp;</i>${c.names.second}</h1>
    <div class="hw-land">
      ${hero?html`<img src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:flake()}
      ${pine()}
    </div>
    ${c.main?html`<time>${ngayDu(parts(c.main.date))}</time>`:''}`;
}
const s=scenes(flake);
export default defineTheme({
  id:'hiyori-winter',name:'Hiyori · Mùa Đông',tagline:'Chạm bông tuyết để vén sương bên nhành thông.',
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',gateMs:0,
  decorations:[],touch:false,...CARD_VARIANTS,
  features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
  moment:{id:'winter-mist',verbLabel:'Vén sương',durationMs:1600},
  topics:[{id:'snow',name:'Tuyết xanh',themeColor:'#e6eef5',swatch:['#f7fafc','#809db8','#334150']}],
  scenes:[
    {id:'bia',kind:'gate',render:c=>html`
      <div class="hw-frost" aria-hidden="true">${pine()}${pine()}</div>
      <button type="button" data-open data-ritual><em>Hẹn nhau mùa đông</em>${flake()}<span>Gửi ${c.guest()}</span><span>Chạm để vén sương</span></button>
      <button type="button" data-skip>Bỏ qua</button>`,
      mount(el,c){
        const open=openScene(el,c,1600);
        el.querySelector('[data-open]').onclick=()=>{
          if(!c.reduced)el.classList.add('hw-opening');
          open();
        };
      }},
    {id:'mua-dong',label:'Mùa đông',render:winter,
      motion:{standard(el,c){strokeDraw(c,"#cam-on .hw-pine",{duration:1600});reveal(c, "section:not(.sh-gate) > h2, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:120})}}},
    s.invite,s.day,s.story,s.album,s.details,s.events,s.note,s.reply,s.gift,s.book,
    {...s.end,render:c=>html`${pine()}${s.end.render(c)}`},
  ],
});

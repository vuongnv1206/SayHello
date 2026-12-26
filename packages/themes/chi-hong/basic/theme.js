import {html,br} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {redPaperSections} from '../../../standard-kit/src/red-paper.js';

const seam=()=>html`<span class="gs-seam" aria-hidden="true">◇</span>`;
const names=c=>html`<span class="ch-pair">${c.names.first}<i>và</i>${c.names.second}</span>`;
function knot(c){
  const letters=[c.names.first,c.names.second].map(n=>Array.from(n.trim()).at(0)).filter(Boolean).join('·');
  return html`<svg class="ch-knot" viewBox="0 0 110 120" aria-hidden="true">
    <g>
      <path d="M55 65C55 93 8 84 19 49C30 15 80 15 91 49C102 84 55 93 55 65M55 70Q56 54 45 52M55 70Q54 54 65 52M46 88Q52 104 50 116M64 88Q58 104 60 116" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="55" cy="63" r="3" fill="currentColor"/>
      <text x="55" y="51" text-anchor="middle">${letters}</text>
    </g>
  </svg>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="gs-rise">
      <span class="gs-label">Tơ hồng se duyên</span>
      ${knot(c)}
      <span class="ch-verse">Một sợi chỉ hồng<br>Buộc đôi bàn tay trọn một kiếp</span>
      <span class="ch-motto">Dù xa nghìn dặm, tơ hồng vẫn se</span>
      ${names(c)}
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
      <span class="ch-button">Mở thiệp</span><em>Chạm để se duyên</em>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  button.onclick=start;
  const canvas=document.querySelector('.ch-dust'),ctx=canvas?.getContext('2d');
  if(!ctx)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const rand=Math.random;
  function speck(first){
    return {x:rand()*canvas.width,y:first?rand()*canvas.height:canvas.height+8,
      rise:.03+rand()*.08,dx:(rand()-.5)*.1,r:.7+rand()*1.5,a:.05+rand()*.1,phase:rand()*Math.PI*2};
  }
  let dust=[],frame,last;
  function resize(){
    canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
    dust=Array.from({length:12},()=>speck(true));
  }
  function draw(t){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(c.reduced||c.effectsOff||media.matches||document.hidden)return;
    const step=Math.min(3,(t-last)*.06)||1;
    last=t;
    ctx.fillStyle='#ac4131';
    for(const d of dust){
      ctx.globalAlpha=d.a*(.55+Math.sin(d.phase)*.45);
      ctx.beginPath();ctx.arc(d.x+Math.sin(d.phase)*5,d.y,d.r,0,2*Math.PI);ctx.fill();
      d.x+=d.dx*step;d.y-=d.rise*step;d.phase+=.011*step;
      if(d.y<-8||d.x<-12||d.x>canvas.width+12)Object.assign(d,speck(false));
    }
    frame=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(frame);last=0;draw(0);}
  resize();refresh();
  c.on('open',()=>{resize();refresh();});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',refresh);
  media.addEventListener?.('change',refresh);
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-fx','data-motion']});
}
function hero(c){
  const {hero}=pictures(c);
  return html`<canvas class="ch-dust" aria-hidden="true"></canvas>
    <p class="gs-label">Kết tóc se tơ</p>
    <p class="gs-script">Se duyên chỉ thắm</p>${seam()}
    <h1>${names(c)}</h1>
    ${c.main?.date?html`<div class="gs-date"><small>Ngày lành tháng tốt</small>${weddingDate(c)}</div>`:''}
    ${hero?html`<figure class="ch-frame"><img src="${hero}" fetchpriority="high" alt="${c.names.pair}"></figure>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function closing(c){
  const {thanks}=pictures(c);
  return html`${knot(c)}<h2>Trọn một đời</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}
    <p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã đến chung vui cùng chúng mình và hai gia đình.')}</p>
    ${names(c)}`;
}
export default seasonTheme({
  id:'chi-hong',name:'Chỉ Hồng Se Duyên',tagline:'Một nút chỉ mang tên hai người, sợi tơ nối hai nhà trên nền giấy ngà.',
  fonts:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Spectral:wght@400;500;600&family=Great+Vibes&display=swap',
  colors:['#f7f2e9','#b23a2e','#372b28'],hero,mark:seam,
  gate:{id:'red-knot',render:cover,duration:1000,bind},
  sections:s=>redPaperSections(s,seam,closing)
});

import {html,mapUrl} from '@sayhello/engine';
import {printAlbum,seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

import {gioCua} from '../../../standard-kit/src/helpers.js';

function sprig(){
  return html`<svg class="jd-sprig" viewBox="0 0 190 170" aria-hidden="true" fill="none">
    <path d="M4 164Q10 25 183 6M30 82Q38 28 77 10" stroke="#7c8151"/>
    ${Array.from({length:16},(_,i)=>{
      const t=i/16,u=1-t;
      return html`<g style="--i:${i+1}" transform="translate(${4*u*u+20*u*t+183*t*t} ${164*u*u+50*t*u+6*t*t}) rotate(${t*84+(i%2?-38:42)})">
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
  return [c.monogram.first,c.monogram.second].join(' & ');
}
// The six curtains are generated at the actual viewport size, not stretched from a mobile bitmap.
function garden(host){
  const w=innerWidth,h=innerHeight,scale=Math.min(w/390,1.55);
  const svg=(tag,attrs,parent)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
    parent.append(node);
    return node;
  };
  const specs=[
    ['back',9,['olive','round','olive'],16,22,11,['#afbea1','#95ad99']],
    ['mid',9,['round','fern','round','olive'],17,24,23,['#79936e','#55764f']],
    ['front',6,['round','olive','round'],24,32,37,['#28462c','#52724a']],
  ];
  const group=document.createDocumentFragment();
  for(const [level,count,shapes,min,max,seed,colors] of specs){
    for(const right of [false,true]){
      let state=seed+(right?2:1);
      function pick(lo,hi){
        state=(Math.imul(state,1664525)+1013904223)>>>0;
        return lo+(hi-lo)*state/4294967296;
      }
      const sheet=svg('svg',{class:`jd-sheet jd-${level}${right?' jd-right':''}`,viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'none'},group);
      const defs=svg('defs',{},sheet);
      const id=`jd-${level}-${Number(right)}`;
      for(let k=0;k<2;k++){
        const grad=svg('linearGradient',{id:id+k,x2:'25%',y2:'100%'},defs);
        svg('stop',{offset:0,'stop-color':colors[k]},grad);
        svg('stop',{offset:1,'stop-color':colors[1-k]},grad);
      }
      for(let row=0;row<count;row++){
        const y=-40+row*(h+80)/(count-1)+pick(-25,25);
        const len=w*.62*pick(.75,1.08),dy=h*pick(-.105,.105),bend=dy*.2+pick(-60,60);
        const shape=shapes[Math.floor(pick(0,shapes.length))];
        const fill=`url(#${id}${Math.floor(pick(0,2))})`;
        const size=scale*pick(min,max),leaves=Math.floor(len/(1.35*size))+3;
        const stem=svg('g',{transform:`translate(0 ${y})`},sheet);
        const twig=svg('g',{class:'jd-twig'},stem);
        twig.style.animationDelay=[.9,.95,1,.92][row%4]+'s';
        svg('path',{d:`M-20 0Q${len/2} ${bend} ${len} ${dy}`,stroke:'#3c5236','stroke-width':Math.max(1.2,size*.12),fill:'none'},twig);
        const point=t=>[len*t-20*(1-t)**2,2*(1-t)*t*bend+t*t*dy];
        for(let j=1;j<=leaves;j++){
          const t=j/(leaves+.6),[x,z]=point(t),[qx,qz]=point(t+.01);
          const theta=Math.atan2(qz-z,qx-x),r=size*(1.05-.45*t),side=j%2?1:-1;
          const leaf=(a,k)=>{
            const radius=k*r,round=shape==='round';
            const blade=svg('g',{transform:`translate(${x.toFixed(1)} ${z.toFixed(1)}) rotate(${((theta+a)*180/Math.PI).toFixed(1)})`},twig);
            svg('ellipse',{cx:radius*.86,cy:0,rx:radius,ry:radius*(round ? .69:shape==='fern' ? .23:.31),fill},blade);
            svg('path',{d:`M0 0L${radius*1.52} 0`,stroke:'#dae4c9','stroke-width':.7,opacity:.54},blade);
          };
          if(shape==='fern'){leaf(-1.05,.9);leaf(1.05,.9)}
          else if(shape==='round'){leaf(1.25*side,1);if(j%3===0)leaf(-1.2*side,.8)}
          else leaf(.7*side,1);
        }
        if(level!=='back'&&pick(0,1)<.55){
          const [x,z]=point(pick(.55,.9));
          for(const k of [0,1]){
            const bloom=svg('g',{transform:`translate(${x+k*12*scale} ${z+k*10*scale}) scale(${scale*(k ? .65:1)})`},twig);
            for(let i=0;i<5;i++)svg('ellipse',{rx:3.2,ry:5,cy:-4,transform:`rotate(${i*72})`,fill:'#fffdf3'},bloom);
            svg('circle',{r:2.3,fill:'#e4d9b4'},bloom);
          }
        }
      }
    }
  }
  host.replaceChildren(group);
}

function wreath(){
  return html`<svg class="jd-wreath" viewBox="-134 -134 268 268" aria-hidden="true">
    ${[-1,1].map(side=>html`<g>
      <path pathLength="1" fill="none" stroke="#4a6343" stroke-width="1.6" d="${side===1?'M0 104A104 104 0 0 0 49 -92':'M0 104A104 104 0 0 1 -49 -92'}"/>
      ${Array.from({length:14},(_,j)=>{
        const t=(j+1)/14,a=Math.PI/2-side*152*t*Math.PI/180;
        const angle=a-side*Math.PI/2+(j%2?-1:1)*.75;
        const r=15-5*t,d=240+(j*61+side*17+200)%200;
        const x=104*Math.cos(a)+r*.85*Math.cos(angle),y=104*Math.sin(a)+r*.85*Math.sin(angle);
        return html`<g class="jd-bud" style="--t:${.38+.75*t+(j%2)*.02}s;--x:${d*Math.cos(a)}px;--y:${d*Math.sin(a)}px;--spin:${side*(90+j*13)}deg">
          <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.42}" transform="rotate(${angle*180/Math.PI} ${x} ${y})" fill="${j%3?'#365438':'#68815e'}"/>
        </g>`;
      })}
    </g>`)}
    <g class="jd-floret">${[-1,0,1].map(i=>html`<g transform="translate(${i*14} ${105-6*Math.abs(i)})">
      ${[0,72,144,216,288].map(a=>html`<ellipse rx="3" ry="5" cy="-4" transform="rotate(${a})" fill="#fffef4"/>`)}
      <circle r="2" fill="#ddcb90"/></g>`)}</g>
  </svg>`;
}
function effects(){
  return html`<div class="jd-air" aria-hidden="true">
    ${[1,2].map(i=>html`<svg class="jd-butterfly jd-fly${i}" viewBox="0 0 44 34">
      <path d="M22 19C-6-23-4 23 9 19Q2 39 22 22Z"/><path d="M22 19C50-23 48 23 35 19Q42 39 22 22Z"/>
    </svg>`)}
    ${Array.from({length:14},(_,i)=>html`<i style="left:${(37*i+9)%100}%;top:-${20+i*7}px;--dx:${(i*53%181)-90}px;--spin:${(i%2?1:-1)*(220+i*22)}deg;animation-delay:${1.6+i*.13}s;animation-duration:${3.4+(i%5)*.57}s"></i>`)}
  </div>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual aria-label="Mở thiệp">
    <span class="jd-garden" aria-hidden="true"></span><span class="jd-rays"></span>
    <span class="jd-center"><span class="jd-medal">
      <small>Gửi</small><b>${c.guest('bạn')}</b><i></i><em>${c.names.pair}</em>
    </span>${wreath()}</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function icon(kind){
  const path={
    date:'M4 6H20V21H4ZM4 10H20M8 3V8M16 3V8',
    place:'M12 22C10 19 4 13 4 9A8 8 0 1 1 20 9C20 13 14 19 12 22ZM15 9A3 3 0 1 0 9 9A3 3 0 1 0 15 9',
    clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
  };
  return html`<span class="jd-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path[kind]}"/></svg></span>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  const event=c.main;
  const hour=!c.announce&&event&&c.kind!=='cam-on'?gioCua(event.date):'';
  const location=event?.address||event?.venue||event?.coords;
  const deadline=c.data.deadline||'';
  const compact=c.names.pair.length>22;
  return html`${effects()}<div class="jd-deco" aria-hidden="true">${sprig()}${sprig()}</div>
    <div class="jd-heading"><span>${initials(c)}</span>Thiệp mời dành cho ${c.invitation?.guest||'bạn'}</div>
    <div class="jd-card${compact?' jd-long':''}">
      ${sprig()}${sprig()}
      ${src?html`<img src="${src}" fetchpriority="high" alt="${c.names.pair}">`:''}
      <p>Thiệp mời thành hôn</p>
      <div class="jd-names">${c.names.pair}</div>
      <span class="jd-orn" aria-hidden="true">⌁ ❧ ⌁</span>
      <time>${weddingDate(c)}${hour?html`<strong> · ${hour}</strong>`:''}</time>
      ${event?.venue?html`<small>${event.venue}</small>`:''}
    </div>
    <div class="jd-note">
      <p class="jd-kicker">Thiệp mời dành cho ${c.invitation?.guest||'bạn'}</p>
      <h1>${c.names.pair}</h1>
      <em>Trân trọng mời ${c.guest()} đến chung vui.</em>
      <div class="jd-details">
        ${event?.date?html`<div class="jd-row">${icon('date')}
          <div><b>${weddingDate(c)}</b><small>${hour}</small></div>
          ${event.ics&&!c.announce?html`<a href="${event.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}
        </div>`:''}
        ${location?html`<div class="jd-row">${icon('place')}
          <div><b>${event.venue||'Địa điểm'}</b><small>${event.address||''}</small></div>
          <a href="${mapUrl({...event,label:event.venue})}" target="_blank" rel="noopener">Chỉ đường</a>
        </div>`:''}
        ${event?.date&&c.has('countdown')?html`<div class="jd-row">${icon('clock')}
          <div><b data-jd-days="${event.date}">Ngày chung đôi</b><small>${deadline}</small></div>
        </div>`:''}
      </div>
      ${c.has('rsvp')?html`<div class="jd-cta"><a class="jd-answer" href="#rsvp">Xác nhận tham dự</a>
        ${deadline?html`<small>${deadline}</small>`:''}</div>`:''}
      <div class="jd-actions"><button type="button" class="jd-more" aria-expanded="false">Xem thêm ↓</button>
        ${pictures(c).album.length?html`<a href="#album">Ảnh cưới</a>`:''}
        ${c.events.length>1?html`<a href="#su-kien">Lịch các lễ</a>`:''}
      </div>
    </div>
    <button type="button" class="jd-again" aria-label="Xem lại màn mở thiệp">▷ <span>Xem lại</span></button>`;
}
function bind(button,c){
  const gate=button.closest('.sh-gate'),root=document.documentElement;
  const guest=gate.querySelector('.jd-medal b');
  if(guest.textContent.trim().length>13)guest.style.fontSize='16px';
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    quick.setAttribute('aria-label',quick.textContent);
    quick.title=quick.textContent;
    quick.textContent='ⓘ';
  }
  const more=document.querySelector('.jd-more'),again=document.querySelector('.jd-again');
  const days=document.querySelector('[data-jd-days]');
  if(days){
    const refresh=()=>{
      const n=Math.ceil((Date.parse(days.dataset.jdDays)-Date.now())/86400000);
      days.textContent=n>0?`Còn ${n} ngày`:'Ngày chung đôi';
    };
    refresh();document.addEventListener('visibilitychange',refresh);
  }
  const extra=[...document.querySelectorAll('.sh-scene:not(#doi-uyen-uong)')];
  function expand(value){
    root.classList.toggle('jd-short',!value);
    more.setAttribute('aria-expanded',String(value));
    more.textContent=value?'Thu gọn ↑':'Xem thêm ↓';
  }
  const target=()=>extra.find(el=>'#'+el.id===location.hash);
  function navigate(){
    const chosen=target();
    if(!chosen)return;
    expand(true);
    requestAnimationFrame(()=>{chosen.scrollIntoView({behavior:'instant'});chosen.focus({preventScroll:true})});
  }
  expand(!!target());
  addEventListener('hashchange',navigate);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(!link||!extra.some(node=>'#'+node.id===link.hash))return;
    expand(true);
    if(link.hash===location.hash)navigate();
  });
  more.onclick=()=>{
    const show=root.classList.contains('jd-short');
    expand(show);
    if(show)extra[0]?.scrollIntoView({behavior:c.reduced||c.effectsOff?'instant':'smooth'});
    else if(target())history.replaceState(null,'',location.pathname+location.search);
  };
  let unlock,finish;
  function release(){
    clearTimeout(unlock);
    gate.hidden=true;
    gate.querySelector('.jd-garden').replaceChildren();
    root.classList.remove('jd-lock');
    if(!c.opened)c.open();
    navigate();
  }
  function stop(){
    clearTimeout(finish);
    root.classList.remove('jd-playing');
    release();
  }
  function play(){
    clearTimeout(finish);
    if(c.effectsOff||c.reduced)return stop();
    root.classList.remove('jd-playing');
    gate.hidden=false;
    gate.removeAttribute('aria-hidden');
    gate.classList.remove('is-open');
    root.classList.add('jd-lock');
    garden(button.querySelector('.jd-garden'));
    void gate.offsetWidth;
    root.classList.add('jd-playing');
    unlock=setTimeout(release,innerWidth>=1024?3050:3100);
    finish=setTimeout(()=>root.classList.remove('jd-playing'),7400);
  }
  button.onclick=stop;
  gate.querySelector('[data-skip]').onclick=stop;
  again.onclick=()=>{
    if(target())history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo(0,0);
    play();
  };
  function sync(){
    again.hidden=!!(c.reduced||c.effectsOff);
    if(again.hidden&&root.classList.contains('jd-playing'))stop();
  }
  sync();
  c.on('motion',sync);c.on('effects',sync);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gate.hidden)stop()});
  queueMicrotask(()=>{if(!c.opened&&!target())play();else stop()});
}
export default seasonTheme({
  id:'jardim',name:'Jardim · Vườn Nhỏ',tagline:'Thiệp giấy màu ngà với ảnh cong hai góc, hoa trắng và lá xanh ô liu.',
  fonts:'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap',
  colors:['#f5f3ea','#5b7354','#2c3a2a'],hero,mark:sprig,autoReveal:false,
  gate:{id:'garden-medal',duration:3100,render:cover,bind},
  sections:s=>[s.events,s.invite,s.details,s.note,printAlbum(s.album,'Fotos · Ảnh cưới','jd-leaves'),s.story,s.reply,s.gift,s.book,s.end],
});

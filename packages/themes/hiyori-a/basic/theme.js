import {html} from '@sayhello/engine';
import {seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';

function flower(x,y,k,tone){
  return html`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="${tone}" d="M-9-10C-10-25 9-27 11-12C26-15 29 4 15 7C20 22 2 26-4 14C-17 26-29 9-16 1C-30-7-19-21-9-10Z"/>
    <circle r="6" fill="#fffcf2"/><path d="M-2-1l2 3 2-4"/>
  </g>`;
}
function bouquet(){
  return html`<svg class="ha-spray" viewBox="0 0 140 240" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <path d="M73 235Q22 123 105 12M67 219Q68 155 124 127M60 175Q15 132 18 92"/>
    ${[0,1,2,3,4,5].map(i=>html`<g transform="translate(${62+i*i*1.3} ${190-i*31}) rotate(${i*8})">
      <path fill="#ebe6be" d="M0 0Q-21-3-22-22Q-9-21 0 0Q6-23 24-21Q20-5 0 0Z"/>
    </g>`)}
    ${flower(48,176,.85,'#f5bea7')}${flower(84,138,.65,'#fffdf6')}
    ${flower(60,102,.94,'#f8ce75')}${flower(18,95,.55,'#fffdf6')}
    ${flower(82,53,.6,'#fff')}${flower(107,16,.52,'#f2ae94')}
  </svg>`;
}
function mark(){
  return html`<svg class="ha-flower" viewBox="0 0 60 60" stroke="currentColor" stroke-width="2" aria-hidden="true">${flower(30,30,1,'#f9ce75')}</svg>`;
}
function dateLine(c){
  return (c.main?.date||'').slice(0,10).split('-').join('.');
}
function cover(c){
  const {first,second,pair}=c.names;
  return html`<button data-open data-ritual type="button">
    <em>To. ${c.guest()}</em><span>Bạn có một tấm thiệp cưới</span>
    <span class="ha-mail">${bouquet()}${bouquet()}
      <svg viewBox="0 0 320 240" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
        <rect x="10" y="40" width="300" height="190" rx="12" fill="#fbeed2"/>
        <path class="ha-back" fill="#fbeed2" d="M12 48L160 150L308 48"/>
        <g class="ha-card"><rect x="32" y="58" width="256" height="160" rx="8" fill="white"/>
          <g text-anchor="middle" stroke="none" fill="currentColor"><text class="ha-script" x="160" y="96" font-size="22">Save the Date</text>
          <text x="160" y="134" font-weight="700" font-size="${Math.min(28,385/pair.length)}">${pair}</text>
          <text x="160" y="164" letter-spacing="3" font-size="15">${dateLine(c)}</text></g></g>
        <path fill="#f6bfb1" d="M10 52L160 160L310 52V218Q310 230 298 230H22Q10 230 10 218Z"/>
        <path d="M10 226L128 136M310 226L192 136" opacity=".45"/>
        <path class="ha-front" fill="#fbeed2" d="M10 52Q10 40 22 40H298Q310 40 310 52L160 160Z"/>
        <g class="ha-seal"><circle cx="160" cy="156" r="26" fill="#d99a35"/>
          <circle cx="160" cy="156" r="19" stroke="white" fill="none" stroke-dasharray="3 4"/>
          <text x="160" y="164" text-anchor="middle" font-family="Caveat,Season" stroke="none" font-size="21">${Array.from(first)[0]}&amp;${Array.from(second)[0]}</text></g>
      </svg>
    </span><span>Chạm để mở thư</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function crown(){
  return html`<svg class="ha-frame" viewBox="0 96 400 512" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <path pathLength="1" d="M64 596V264a136 136 0 0 1 272 0V596"/>
    <path pathLength="1" d="M78 596V266a122 122 0 0 1 244 0V596"/>
    <path pathLength="1" d="M25 596Q197 590 375 596"/>
    ${[1,-1].map(k=>html`<g transform="translate(${200-200*k} 0) scale(${k} 1)">
      <path d="M110 160Q130 115 200 128"/>
      ${[0,1,2,3,4].map(i=>html`<path fill="#b9c6a3" transform="translate(${119+i*13} ${148-i*9+i*i*.85}) rotate(${-25+i*9})" d="M0 0Q-14 0-14-9Q-6-10 0 0Q-3-12 2-16Q8-10 0 0Z"/>`)}
      ${flower(143,122,.45,'#fff')}${flower(166,133,.61,k===1?'#fff':'#f6bfb1')}
      ${flower(68,576,.92,k===1?'#f8ce75':'#f6bfb1')}${flower(93,588,.54,'#fff')}
      <path fill="#f9ce75" d="M36 340l3 6 4 2-4 2-3 6-2-6-5-2 5-2Z"/>
    </g>`)}
    ${flower(200,123,1.08,'#f8ce75')}
  </svg>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  const {first,second,pair}=c.names;
  let i=0;
  const letters=name=>Array.from(name.normalize('NFC')).map(ch=>html`<span style="--i:${i++}">${ch}</span>`);
  return html`<div class="ha-side">${bouquet()}${bouquet()}</div>
    <div class="ha-air" aria-hidden="true">
      ${[0,1].map(()=>html`<svg viewBox="0 0 86 44"><path d="M11 41C1 41 1 22 12 21C11 5 30-3 42 10Q55 1 66 17C85 14 89 41 76 41Z" fill="#fff" stroke="currentColor" stroke-width="1.6"/></svg>`)}
      ${Array.from({length:16},(_,n)=>html`<b style="--x:${(n*37+7)%100}%;--fall:${46+n*3}s;--phase:-${n*11+3}s"></b>`)}
    </div>
    <em>We're getting married!</em>
    <h1 aria-label="${pair}" style="--size:${Math.min(12,137/pair.length)}vw;--cap:${Math.min(52,661/pair.length)}px"><b>${letters(first)}</b> <i style="--i:${i++}">&amp;</i> <b>${letters(second)}</b></h1>
    <time>${dateLine(c)}</time>
    ${src?html`<figure class="ha-arch"><img src="${src}" fetchpriority="high" alt="${pair}">${bouquet()}${bouquet()}${crown()}</figure>`:mark()}`;
}
function bind(button,c,start){
  const root=button.ownerDocument.documentElement;
  const img=root.querySelector('.ha-arch img');
  if(img){
    const fit=()=>img.classList.toggle('ha-wide',img.naturalWidth>img.naturalHeight);
    img.addEventListener('load',fit);
    if(img.complete)fit();
  }
  let timer;
  button.onclick=()=>{
    start();
    if(!c.opened&&!timer)timer=setTimeout(()=>root.classList.add('ha-play'),1850);
  };
  c.on('open',()=>clearTimeout(timer));
}
export default seasonTheme({
  id:'hiyori-a',name:'Hiyori · Vòm Hoa',tagline:'Mở phong thư màu đào, gặp nhau dưới vòm hoa vẽ tay.',
  fonts:'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=LXGW+WenKai+TC:wght@400;700&display=swap',
  colors:['#fffdf8','#d99936','#362a27'],gate:{id:'peach-letter',render:cover,bind,duration:3000},hero,mark,
  sections:s=>[s.invite,s.day,s.story,s.album,s.events,s.details,s.note,s.reply,s.gift,s.book,s.end],
});

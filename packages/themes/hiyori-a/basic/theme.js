import {html} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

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
function cover(c){
  return html`<button data-open data-ritual type="button">
    <em>Gửi ${c.guest()}</em><span>Bạn có một tấm thiệp cưới</span>
    <span class="ha-mail">${bouquet()}${bouquet()}
      <svg viewBox="0 0 320 210" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
        <rect x="8" y="9" width="304" height="192" rx="12" fill="#d28773"/>
        <path class="ha-back" fill="#fbeacc" d="M8 9H312L160 125Z"/>
        <g class="ha-card"><rect x="22" y="18" width="276" height="168" rx="5" fill="#fffdf6"/>
          ${flower(160,65,1.2,'#ffd784')}</g>
        <path fill="#f5bfae" d="M8 14L160 122L312 14V190Q312 201 301 201H19Q8 201 8 190Z"/>
        <path d="M10 194L136 105M310 194L184 105" fill="none" stroke-opacity=".55"/>
        <path class="ha-front" fill="#fff0ce" d="M8 14Q8 9 19 9H301Q312 9 312 14L160 126Z"/>
        <g class="ha-seal"><circle cx="160" cy="123" r="27" fill="#ca892c"/><path fill="#fffdf1" d="M160 136C123 111 157 104 160 118C167 102 193 115 160 136Z"/></g>
      </svg>
    </span><span>Chạm để mở thư</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  return html`<div class="ha-side">${bouquet()}${bouquet()}</div>
    <em>Chúng mình cưới!</em><h1>${c.names.first} <i>&amp;</i> ${c.names.second}</h1>
    <time>${weddingDate(c)}</time>
    ${src?html`<figure class="ha-arch"><img src="${src}" fetchpriority="high" alt="${c.names.pair}">${bouquet()}${bouquet()}${mark()}</figure>`:mark()}`;
}
export default seasonTheme({
  id:'hiyori-a',name:'Hiyori · Vòm Hoa',tagline:'Mở phong thư màu đào, gặp nhau dưới vòm hoa vẽ tay.',
  colors:['#fffdf5','#d99936','#362a27'],gate:{id:'peach-letter',render:cover,duration:3000},hero,mark,
  sections:s=>[s.invite,s.day,s.story,s.album,s.events,s.details,s.note,s.reply,s.gift,s.book,s.end],
});

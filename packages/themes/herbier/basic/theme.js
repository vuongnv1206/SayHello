import {html} from '@sayhello/engine';
import {revealSectionsOnce} from '../../../standard-kit/src/scroll-entry.js';
import {printAlbum,seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function specimen(){
  const leaves=[[105,270,-62,64],[100,244,51,78],[98,222,-49,72],[116,178,79,77],
    [128,156,-36,74],[142,130,69,63],[148,104,-47,71],[154,74,39,56],[153,67,-12,61],
    [65,199,-56,58],[65,197,3,49],[136,222,52,48],[166,114,30,40]];
  return html`<svg class="hb-sprig" viewBox="0 0 220 340" aria-hidden="true">
    <defs>
      <linearGradient id="hb-leaf" gradientUnits="userSpaceOnUse" x1="-13" x2="13">
        <stop stop-color="#a6a475"/><stop offset=".48" stop-color="#586333"/>
        <stop offset=".53" stop-color="#384627"/><stop offset="1" stop-color="#838956"/>
      </linearGradient>
    </defs>
    <g stroke="#8c6c3e" fill="none" stroke-linecap="round">
      <path stroke-width="3" d="M125 330Q74 260 120 173T151 50"/>
      <path stroke-width="1.7" d="M98 236Q83 214 56 184M100 250Q137 209 162 207M142 127Q183 113 193 84M111 196Q110 173 86 155"/>
      <path stroke="#c9ab75" d="M124 329Q77 260 121 173T152 50"/>
    </g>
    ${leaves.map(([x,y,a,len])=>html`<g transform="translate(${x} ${y}) rotate(${a}) scale(${len/75})">
      <path d="M0 0Q-21-37 3-75Q24-34 0 0" fill="url(#hb-leaf)" stroke="#46532b" stroke-width=".5"/>
      <path d="M0 0Q-2-31 3-72M0-20L-9-37M0-29L10-45M1-42L-5-54" stroke="#c8bd89" fill="none" stroke-width=".8"/>
    </g>`)}
    ${[[167,204],[150,207],[184,93],[193,81],[86,154],[77,163],[91,173],[172,112]].map(([x,y])=>html`<g transform="translate(${x} ${y})">
      ${[0,72,144,216,288].map(angle=>html`<ellipse cy="-4" rx="2.8" ry="4.5" fill="#fffbe8" stroke="#af9461" stroke-width=".6" transform="rotate(${angle})"/>`)}
      <circle r="2.5" fill="#b78332"/>
    </g>`)}
  </svg>`;
}
const mark=()=>html`<div class="hb-divider" aria-hidden="true">✳</div>`;
function hero(c){

  const longest=Math.max(c.names.first.length,c.names.second.length+2,1);
  const size=Math.max(5.5,Math.min(10.7,138/longest));
  return html`<div class="hb-page">
    <div class="hb-edition"><span>Wedding invitation</span><span>With love</span></div>
    <div class="hb-rule"></div><p class="hb-title" lang="en">A day in bloom.</p>
    <figure class="hb-plate">
      <div class="hb-slip"></div>

      <div class="hb-mount"><div class="hb-portrait">
        ${specimen()}<i lang="en">Love,<br>in bloom.</i>
      </div></div>
      <span class="hb-note">With love</span><figcaption>Ngày mình chung đôi</figcaption>
    </figure>
    <div class="hb-dedication">
      <h1 style="--name-size:${size}cqw">${c.names.first}<span><i>&amp;</i> ${c.names.second}</span></h1>
      ${c.main?.date?html`<p>${weddingDate(c)}</p>`:''}
    </div>
    <div class="hb-rule"></div>
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>
  </div>`;
}
export default seasonTheme({
  id:'herbier',name:'Herbier',tagline:'Nhành lá ép trên giấy ngà, hai tên xếp như lời đề tặng.',
  fonts:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Spectral:wght@400;500&display=swap',
  colors:['#f7f4e9','#4c6045','#263c2c'],hero,mark,autoReveal:false,hourInTitle:true,
  sections:s=>[{...s.invite,mount:revealSectionsOnce,render(c){
    const {hero}=pictures(c);
    return html`${hero?html`<img class="hb-couple" src="${hero}" alt="${c.names.pair}">`:''}${s.invite.render(c)}`;
  }},s.story,printAlbum(s.album,'Những mùa hoa','hb-prints'),s.events,s.day,s.details,s.note,s.reply,s.gift,s.book,s.end]
});

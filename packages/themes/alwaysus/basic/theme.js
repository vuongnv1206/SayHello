import {html} from '@sayhello/engine';
import {seasonTheme,pictures,portraits,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function bouquet(){
  return html`<svg width="88" height="92" viewBox="0 0 88 92" aria-hidden="true" fill="none" stroke="currentColor">
    <path d="M36 88Q53 45 18 28M50 88Q36 64 65 33M45 88L44 19M44 61Q20 58 17 44Q38 46 44 61M45 70Q52 49 76 49Q65 65 45 70"/>
    ${[[18,26],[44,16],[66,29]].map(([x,y])=>html`<g transform="translate(${x} ${y})">
      ${[0,72,144,216,288].map(a=>html`<ellipse transform="rotate(${a})" cy="-7" rx="5" ry="7" fill="#fffaf5"/>`)}
      <circle r="3" fill="currentColor"/></g>`)}
    <path d="M44 72C21 49 18 84 44 72C67 49 70 84 44 72L29 88M44 72L59 88"/>
  </svg>`;
}
function cover(){
  return html`<button type="button" data-open data-ritual aria-label="Mở thiệp">
    <span class="au-film">
      <span class="au-heading">Wedding <span>Invitation</span></span>
      <span class="au-script">Our Forever</span>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  const film=button.querySelector('.au-film');
  const frames=[];
  for(const photo of document.querySelectorAll('#doi-uyen-uong img,#album [data-photo-index] img,#cam-on .ss-end')){
    if(frames.some(frame=>frame.src===photo.src))continue;
    const frame=new Image();
    frame.alt='';
    frame.src=photo.src;
    frames.push(frame);
    if(frames.length===2)break;
  }
  film.prepend(...frames);
  c.on('open',()=>frames.forEach(frame=>frame.remove()));
  button.onclick=start;
  const skip=()=>button.closest('.sh-gate').querySelector('[data-skip]').click();
  const quiet=()=>{if(c.reduced||c.effectsOff)skip()};
  c.on('motion',quiet);
  c.on('effects',quiet);
  // Wait until runtime has registered the gate before opening an empty invitation.
  queueMicrotask(()=>{
    if(button.querySelector('img'))start();
    else skip();
  });
}
function hero(c){
  const {hero}=pictures(c);
  return html`${hero?html`<img src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:bouquet()}
    <div class="au-date">Save the Date</div>
    <h1>${c.names.first} <i>&amp;</i> ${c.names.second}</h1>
    <p>${weddingDate(c)}</p>`;
}
export default seasonTheme({
  id:'alwaysus',name:'Always Us',tagline:'Hai khung hình mở đầu, nét mực nâu và bó hoa nhỏ trên giấy kem.',
  colors:['#f8f0e8','#805637','#2d1b0e'],hero,mark:bouquet,
  gate:{id:'forever-film',duration:3500,render:cover,bind},
  sections:s=>[s.invite,{id:'doi-minh',label:'Đôi uyên ương',render:c=>portraits(c,bouquet,'au')},
    s.story,s.day,s.events,s.details,s.note,s.reply,s.gift,s.book,s.album,s.end],
});

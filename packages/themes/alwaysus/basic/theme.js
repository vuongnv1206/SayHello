import {html,br,parts,countdown} from '@sayhello/engine';
import {seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';
import {invite,portraits,day,changeMonth,agenda,places,gallery,mount} from '../../../standard-kit/src/photo-invitation.js';

function bouquet(){
  return html`<svg viewBox="0 0 64 65" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M15 56Q39 41 44 13M12 53Q31 50 52 29M18 58Q32 40 27 24M22 46Q13 28 26 42M33 40Q50 30 44 39Q39 43 33 40"/>
    ${[[44,12],[27,21],[52,27]].map(([x,y])=>html`<g transform="translate(${x} ${y})">
      ${[0,72,144,216,288].map(a=>html`<ellipse transform="rotate(${a})" cy="-4" rx="3" ry="4"/>`)}
      <circle r="2" fill="currentColor"/></g>`)}
    <path d="M24 46C18 30 8 49 24 46C40 44 31 59 24 46L33 62M24 46L10 44"/>
  </svg>`;
}
function cover(){
  return html`<button type="button" data-open data-ritual aria-label="Mở thiệp">
    <span class="au-film">
      <span class="au-heading">Wedding <span>Invitation</span></span>
      <span class="au-script">Our <i>Forever</i></span>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}

function bind(button,c,start){
  const gate=button.closest('.sh-gate'),film=button.querySelector('.au-film');
  const frames=[];
  let pending,begun=false;
  const skip=()=>{if(!c.opened)gate.querySelector('[data-skip]').click()};
  const quiet=()=>{if(c.reduced||c.effectsOff)skip()};
  function play(){
    if(begun||c.opened)return;
    begun=true;
    clearTimeout(pending);
    for(const img of frames)if(!img.naturalWidth)img.remove();
    if(film.querySelector('img'))start();
    else skip();
  }
  function ready(){if(frames.every(img=>img.complete))play()}
  button.onclick=skip;
  c.on('motion',quiet);c.on('effects',quiet);
  c.on('open',()=>{
    clearTimeout(pending);
    for(const img of frames){
      img.onload=img.onerror=null;
      img.remove();
    }
  });
  // The guest can skip even while an image is pending. Start both timelines together.
  queueMicrotask(()=>{
    if(c.opened)return;
    if(c.reduced||c.effectsOff)return skip();
    for(const selector of ['.au-detail img','.au-main','#album img','#cam-on .ss-end']){
      for(const photo of document.querySelectorAll(selector)){
        if(frames.some(img=>img.src===photo.src))continue;
        const img=new Image();
        img.alt='';img.fetchPriority='high';
        img.onload=img.onerror=ready;
        img.src=photo.src;
        frames.push(img);
        if(frames.length===2)break;
      }
      if(frames.length===2)break;
    }
    film.prepend(...frames);
    pending=setTimeout(play,4000);
    ready();
  });
}

function hero(c){
  const {hero:src}=pictures(c),d=parts(c.main?.date);
  return html`<div class="ag-side" aria-hidden="true"></div>
    <div class="au-page">
      ${src?html`<img class="au-main ag-photo" src="${src}" alt="${c.names.pair}" fetchpriority="high">`:''}
      <div class="au-title">
        <div class="au-date">Save the Date</div>
        <h1 class="au-names"><span>${c.names.first}</span>${bouquet()}<span>${c.names.second}</span></h1>
        ${d?html`<time class="au-day" datetime="${c.main.date}">${d.dd}.${d.mm}.${d.y}</time>`:''}
      </div>
    </div>`;
}

function detail(c){
  const src=c.data.images?.storyPhoto&&c.img('storyPhoto');
  const {hero,thanks}=pictures(c);
  return src&&![hero,thanks,...c.album].includes(src)?src:'';
}
function ending(c){
  const {thanks}=pictures(c);
  return html`<div class="au-end">
    ${thanks?html`<img class="ss-end" src="${thanks}" loading="lazy" alt="${c.names.pair}">`:''}
    <blockquote>${br(c.texts.thanksCustom||'Cảm ơn bạn đã chung vui.')}</blockquote>
    <p>Forever Love</p>
  </div><div class="au-sign">
    <svg viewBox="0 0 64 64" width="60" height="60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <path d="M32 56C-20 26 13 -8 32 15C51 -8 84 26 32 56Z"/>
    </svg><p>${c.names.pair}</p></div>`;
}
export default seasonTheme({
  id:'alwaysus',name:'Always Us',tagline:'Hai khung hình mở đầu, nét mực nâu và bó hoa nhỏ trên giấy kem.',
  fonts:'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Judson:wght@400;700&display=swap',
  colors:['#f8f0e8','#805637','#2d1b0e'],hero,mark:()=>'',autoReveal:false,
  gate:{id:'forever-film',duration:3100,render:cover,bind},
  sections:s=>[
    {...s.invite,render:invite,mount},
    {id:'doi-minh',label:'Đôi mình',when:c=>!!(c.data.images?.bride||c.data.images?.groom),render:portraits},
    s.story,
    {id:'dem-nguoc',label:'Đếm ngược',provides:['countdown'],when:c=>!!c.main?.date&&c.has('countdown'),
      render:c=>html`<h2>Countdown to our Wedding</h2>${countdown(c)}`},
    {...s.day,provides:[],render:day,mount:changeMonth},
    {id:'khoanh-khac',label:'Khoảnh khắc',when:c=>!!detail(c),
      render:c=>html`<figure class="au-detail"><img loading="lazy" src="${detail(c)}" alt="${c.names.pair}"></figure>`},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    {...s.events,render:places},
    {...s.details,when:c=>!!(c.data.dressCode||c.data.dressColors?.length||c.data.tips),
      render:c=>s.details.render({...c,data:{...c.data,program:''}})},
    s.note,s.reply,s.gift,s.book,{...s.album,render:gallery,mount:undefined},{...s.end,render:ending}
  ],
});
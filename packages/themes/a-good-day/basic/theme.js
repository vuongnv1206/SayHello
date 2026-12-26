import {html,countdown} from '@sayhello/engine';
import {seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';
import {invite,portraits,day,changeMonth,agenda,places,gallery,mount} from '../../../standard-kit/src/photo-invitation.js';

function flower(){
  return html`<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M51 86Q43 54 60 20M53 79Q72 57 76 39M49 72Q26 51 25 35M40 82Q54 74 61 82"/>
    ${[[59,26,-20],[36,44,-36],[71,53,30],[49,62,-50],[59,68,25]].map(([x,y,r])=>html`<g transform="translate(${x} ${y}) rotate(${r})">
      <path d="M0 0Q-11-6-6-17Q3-13 0 0ZM0 0Q11-6 6-17Q-2-13 0 0Z"/></g>`)}
    <circle cx="28" cy="32" r="3"/><circle cx="77" cy="35" r="3"/>
  </svg>`;
}
function cover(){
  return html`<button type="button" data-open data-ritual aria-label="Chạm dấu sáp để mở thiệp">
    <span class="ag-stage"><span class="ag-hint">Tap the seal to open</span>
      <span class="ag-env">
        <span class="ag-letter">YOU’RE <em>Invited</em><i>✧</i></span>
        <span class="ag-pocket"></span>
        <span class="ag-flap"><span class="ag-wax">${flower()}</span></span>
      </span>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  const gate=button.closest('.sh-gate');
  button.onclick=()=>{if(!gate.classList.contains('ss-opening'))start()};
  function quiet(){
    if((c.effectsOff||c.reduced)&&gate.classList.contains('ss-opening'))gate.querySelector('[data-skip]').click();
  }
  c.on('motion',quiet);c.on('effects',quiet);
}
function hero(c){
  const {hero:src}=pictures(c);
  return html`<div class="ag-side" aria-hidden="true"></div>
    ${src?html`<img class="ag-photo" data-contrast-photo="${c.data.images?.personal?'personal':'demo'}" fetchpriority="high" src="${src}" alt="${c.names.pair}">`:''}
    <div class="ag-title" data-contrast-zone="top"><span>The</span>Wedding<small>OF</small></div>
    <h1 class="ag-names" data-contrast-zone="bottom"><span>${c.names.first}</span><b>✧</b><span>${c.names.second}</span></h1>`;
}
export default seasonTheme({
  id:'a-good-day',name:'A Good Day',tagline:'Chạm dấu sáp màu rượu vang để mở phong bì hồng và trang ảnh viết tay.',
  colors:['#f8f8f7','#833a49','#494541'],hero,mark:()=>'',autoReveal:false,
  fonts:'https://fonts.googleapis.com/css2?family=Italianno&family=Noto+Sans:wght@400;500;600&display=swap',
  gate:{id:'blush-seal',duration:4300,render:cover,bind},
  sections:s=>[
    {...s.invite,render:invite,mount},
    {id:'chan-dung',label:'Đôi mình',when:c=>!!(c.data.images?.bride||c.data.images?.groom),render:portraits},
    s.story,
    {id:'dem-nguoc',label:'Đếm ngược',provides:['countdown'],when:c=>!!c.main?.date&&c.has('countdown'),
      render:c=>html`<div class="ag-sprig">${flower()}</div><h2>Countdown to our Wedding</h2>${countdown(c)}`},
    {...s.day,provides:[],render:day,mount:changeMonth},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    {...s.events,render:places},
    {...s.details,when:c=>!!(c.data.dressCode||c.data.dressColors?.length||c.data.tips),
      render:c=>s.details.render({...c,data:{...c.data,program:''}})},
    s.note,s.reply,s.gift,s.book,{...s.album,render:gallery,mount:undefined},s.end
  ],
});
import {html,bindHoldAction,parts} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

import {bindCoverPull} from '../../../standard-kit/src/helpers.js';

function seal(c){
  const initial=name=>Array.from(name.trim())[0]||'';
  return html`<i class="kr-wax" aria-hidden="true">${initial(c.names.first)}·${initial(c.names.second)}</i>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="kr-mail">
      <span class="kr-paper"></span>
      <span class="kr-letter">${c.names.pair}</span>
      <span class="kr-pocket"></span>
      <span class="kr-flap"><i></i>${seal(c)}</span>
    </span>
    <span class="kr-guide">Chạm hoặc vuốt lên để mở thư</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  bindCoverPull(button,c,p=>button.style.setProperty('--angle',p*115+'deg'),start,
    {reset:()=>button.style.removeProperty('--angle')});
}
function hero(c){
  const {hero:src}=pictures(c);
  const date=parts(c.main?.date);
  return html`${src?html`<img src="${src}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <div class="kr-top">Gửi ${c.guest()}, trân trọng mời
      ${date?html`<div>${date.mm}<hr>${date.dd}</div>`:''}
    </div>
    <div class="kr-title"><h1><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></h1>
      <time>${weddingDate(c)}</time>
    </div>`;
}
function stamp(el,c){
  const button=el.querySelector('.kr-stamp');
  const done=el.querySelector('output');
  bindHoldAction(button,c,{duration:900,onComplete(){
    button.disabled=true;
    done.hidden=false;
  }});
}
export default seasonTheme({
  id:'korean',name:'Korean · Dấu Sáp',tagline:'Vén nắp thư màu ngà, đóng dấu kỷ niệm bên lời cảm ơn.',
  colors:['#ebe6dd','#ad7862','#3a302b'],hero,mark:()=>html`<hr class="kr-rule">`,
  gate:{id:'wax-letter',render:cover,duration:2800,bind},
  sections:s=>[s.invite,s.day,s.events,s.album,s.story,s.details,s.note,s.reply,s.gift,s.book,
    {...s.end,mount:stamp,render:c=>html`${s.end.render(c)}
      <button type="button" class="kr-stamp">${seal(c)}<span>Giữ để đóng dấu kỷ niệm</span></button>
      <output hidden>Thư đã có dấu của ${c.guest('bạn')}.</output>`},
  ],
});

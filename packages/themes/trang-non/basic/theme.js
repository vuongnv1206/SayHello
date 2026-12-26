import {html,br} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {redPaperSections} from '../../../standard-kit/src/red-paper.js';

const seam=()=>html`<span class="gs-seam" aria-hidden="true">◆</span>`;
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="tn-sky" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b>
      <span class="tn-moon"></span><span class="tn-comet"></span></span>
    <span class="tn-water" aria-hidden="true"></span>
    <span class="gs-rise">
      <span class="gs-label">Trăng non hẹn rằm</span>
      <span class="gs-script">Một đêm trăng non — hẹn một đêm rằm</span>
      <span class="tn-pair">${c.names.first}<i class="gs-script">và</i>${c.names.second}</span>
      ${c.main?.date?html`<span class="gs-date"><small>Ngày chung đôi</small>${weddingDate(c)}</span>`:''}
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
      <span class="tn-open">Mở thiệp</span><em>Chạm để mở — trăng sắp tròn</em>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  button.onclick=e=>{
    const r=button.getBoundingClientRect();
    if(e.detail){
      button.style.setProperty('--x',(e.clientX-r.left)+'px');
      button.style.setProperty('--y',(e.clientY-r.top)+'px');
    }
    start();
  };
}
function hero(c){
  const {hero}=pictures(c);
  return html`<p class="gs-label">Tin vui đêm rằm</p><p class="gs-script">${c.invitation?'Ngày trăng tròn':'Ngày trăng tròn của chúng mình'}</p>
    <h1 class="tn-pair">${c.names.first}
    ${hero?html`<span class="tn-frame"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></span>`:''}
    <i class="gs-script">và</i> ${c.names.second}</h1>
    ${weddingDate(c)}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function closing(c){
  const {thanks}=pictures(c);
  return html`<span class="tn-moon" aria-hidden="true"></span><h2>Trăng tròn, duyên vẹn</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" loading="lazy" alt="${c.names.pair}">`:''}
    <p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã cùng chúng mình đi từ đêm trăng non đến ngày trăng tròn.')}</p>
    <p class="gs-script">${c.names.pair}</p>`;
}
export default seasonTheme({
  id:'trang-non',name:'Trăng Non Hẹn Rằm',tagline:'Trăng khuyết dần đầy, soi một đường vàng trên mặt nước.',
  fonts:'https://fonts.googleapis.com/css2?family=Charm&family=Cormorant+Garamond:wght@500;600&family=Be+Vietnam+Pro:wght@400;600&display=swap',
  colors:['#0e1630','#e4c687','#f4eddc'],hero,mark:seam,
  gate:{id:'moonrise',render:cover,duration:1600,bind},
  sections:s=>redPaperSections({...s,day:{...s.day,render:c=>html`
    <div class="tn-phases" aria-hidden="true">${[22,45,70,100,70,45,22].map(x=>html`<i style="--phase:${x}%"></i>`)}</div>
    ${s.day.render(c)}`}},seam,closing)
});

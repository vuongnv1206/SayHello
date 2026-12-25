import {html,br} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {redPaperSections,doubleHappiness} from '../../../standard-kit/src/red-paper.js';

function birds(){
  return html`<svg class="mb-birds" viewBox="0 0 160 46" fill="currentColor" aria-hidden="true">
    ${[false,true].map(flip=>html`<g transform="${flip?'translate(160) scale(-1 1)':'translate(0)'}">
      <path d="M5 41L14 22 17 29 38 18Q55 3 62 23L72 27 59 29Q43 40 25 27Z"/>
      <path d="M45 24Q20 24 16 2Q24 10 32 6Q46 4 51 17L40 13 32 16Z"/>
      <path fill="#fff1d5" d="M23 24L37 21 47 28Q34 31 23 24"/><circle fill="#fff1d5" cx="55" cy="20" r="2"/>
    </g>`)}
    <circle cx="80" cy="25" r="4" fill="#b8341b"/>
  </svg>`;
}
const seam=()=>html`<span class="gs-seam" aria-hidden="true">▣</span>`;
const names=c=>html`<span class="mb-pair">${c.names.first}<i>và</i>${c.names.second}</span>`;
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="mb-rise">
      <span class="gs-label">Phường tranh Đông Hồ</span>
      <span class="mb-print" aria-hidden="true">
        <span class="mb-proof">${doubleHappiness()}</span>
        <span class="mb-block">${doubleHappiness()}</span>
      </span>
      <span class="mb-cut">Ván khắc trao duyên</span>
      <span class="mb-line">In riêng một bản · Mừng chuyện trăm năm</span>
      ${names(c)}
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
    </span>
    <span class="mb-action"><span>Mở<br>thiệp</span><em>Chạm để in bức tranh mừng</em></span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function hero(c){
  const {hero}=pictures(c);
  return html`<p class="gs-label">Tranh mừng đám cưới</p>
    <p class="gs-script">Mộc bản trao duyên</p>${birds()}<h1>${names(c)}</h1>
    ${c.main?.date?html`<p class="gs-date"><small>Ngày lành đã chọn</small>${weddingDate(c)}</p>`:''}
    ${hero?html`<figure class="mb-frame"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></figure>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function closing(c){
  const {thanks}=pictures(c);
  return html`${birds()}<h2>Đôi lứa nên duyên</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}
    <p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã chung vui cùng hai gia đình.')}</p>
    ${names(c)}<span class="mb-seal" aria-hidden="true">${doubleHappiness()}</span>`;
}
export default seasonTheme({
  id:'moc-ban',name:'Mộc Bản Trao Duyên',tagline:'Ván khắc nâu, dấu son và đôi chim xanh trên nền giấy điệp.',
  fonts:'https://fonts.googleapis.com/css2?family=Phudu:wght@600;700&family=Charm&family=Lora:wght@400;600&family=EB+Garamond&display=swap',
  colors:['#f5ead0','#9a2d17','#2c5271'],hero,mark:seam,
  gate:{id:'woodblock',render:cover,duration:1000},
  sections:s=>redPaperSections(s,seam,closing)
});

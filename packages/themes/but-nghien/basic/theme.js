import {html,br} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {redPaperSections} from '../../../standard-kit/src/red-paper.js';

function swash(){
  return html`<svg class="bn-stroke" viewBox="0 0 200 18" fill="currentColor" aria-hidden="true">
    <path d="M1 13Q94-7 199 11L194 12Q107 1 9 15L19 12 2 16Z"/>
    <path d="M20 15Q106 3 184 12Q91 5 20 16Z"/>
  </svg>`;
}
function stamp(){
  return html`<span class="bn-stamp" aria-hidden="true">
    <svg viewBox="0 0 82 72" fill="none" stroke="currentColor" stroke-width="3">
      ${[0,38].map(x=>html`<path transform="translate(${x})" d="M22 3V17M4 9H40M9 16H35M10 22H34V32H10ZM15 33L19 41M30 33L26 41M9 48H35V65H9Z"/>`)}
      <path d="M2 41H80"/>
    </svg>
  </span>`;
}
const seam=()=>html`<span class="gs-seam" aria-hidden="true">◆</span>`;
function names(c){
  return html`<span class="bn-pair">${c.names.first}<i>và</i>${c.names.second}${swash()}</span>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="gs-rise">
      <span class="gs-label bn-label">Mực tàu giấy đỏ</span>
      <span class="bn-scroll">
        <span class="bn-rod"></span><span class="bn-brush"></span><span class="bn-brush bn-right"></span>
        ${stamp()}
        <span class="bn-proverb">Mỗi nét bút lông<br>thảo nên lời ước trăm năm</span>
        <span class="bn-ink">Nghiên đã mài,<br>bút đã thấm son</span>
        ${names(c)}
      </span>
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
      <span class="bn-button">Mở thiệp</span><em>Chạm để nhấc bút đề duyên</em>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function hero(c){
  const {hero}=pictures(c);
  return html`<p class="gs-label bn-label">Thiệp hồng báo hỷ</p>
    <p class="gs-script">Nét son thảo lời trăm năm</p>
    <h1>${names(c)}</h1>
    ${c.main?.date?html`<div class="gs-date"><small>Ngày lành tháng tốt</small>${weddingDate(c)}</div>`:''}
    ${hero?html`<figure class="bn-photo"><img src="${hero}" fetchpriority="high" alt="${c.names.pair}"><i></i><i></i></figure>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function closing(c){
  const {thanks}=pictures(c);
  return html`${seam()}<h2>Trăm năm sắt son</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}
    <p>${br(c.texts.thanksCustom||'Sự hiện diện của bạn là niềm vinh hạnh của hai gia đình.')}</p>
    <em>Thay lời tri ân</em>${names(c)}${stamp()}<p class="gs-label">Bút Nghiên Thảo Ước</p>`;
}
export default seasonTheme({
  id:'but-nghien',name:'Bút Nghiên Thảo Ước',tagline:'Cuộn thư ngà, đôi bút lông và nét mực son dưới tên hai người.',
  fonts:'https://fonts.googleapis.com/css2?family=Charm:wght@400;700&family=EB+Garamond:wght@400;500;600&family=Fraunces:wght@500;600&display=swap',
  colors:['#a5201e','#e8ce8f','#f7ecd5'],hero,mark:seam,
  gate:{id:'ink-scroll',render:cover,duration:1000},
  sections:s=>redPaperSections(s,seam,closing)
});

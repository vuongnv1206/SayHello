import {html} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function mark(){
  return html`<svg class="ln-weave" viewBox="0 0 180 38" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M0 19H65L82 2L99 19L82 36L65 19M180 19H115L98 2L81 19L98 36L115 19"/>
    ${[46,60,90,120,134].map(x=>html`<rect x="${x-3}" y="16" width="6" height="6" transform="rotate(45 ${x} 19)" fill="currentColor"/>`)}
  </svg>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  return html`${src?html`<img class="ln-photo" src="${src}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <nav aria-label="Trong thiệp">
      <strong>${c.names.pair}</strong>
      <a href="#loi-moi">Lời mời</a>
      ${c.main?html`<a href="#su-kien">Lịch lễ</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>
    <div class="ln-copy">
      <p>Trân trọng mời ${c.guest()}</p>
      <h1>${c.names.first}<span><i>&amp;</i> ${c.names.second}</span></h1>
      <p class="ln-note">Hai trái tim · Một lời hẹn</p>
      <time>${weddingDate(c)}</time>
      ${c.main?.venue?html`<p>${c.main.venue}</p>`:''}
      <a class="ln-link" href="${c.has('rsvp')?'#rsvp':'#loi-moi'}">${c.has('rsvp')?'Xác nhận tham dự':'Đọc lời mời'} ↗</a>
    </div>`;
}
export default seasonTheme({
  id:'lanna',name:'Lanna · Nâu Trầm',tagline:'Ảnh đôi tràn trang, đường dệt vàng và những khoảng giấy màu kem.',
  fonts:'https://fonts.googleapis.com/css2?family=Lobster&family=Charmonman&family=Pridi&family=Sarabun:wght@400;500;700&family=Bai+Jamjuree&display=swap',
  colors:['#faf3e6','#9b663f','#3c271d'],hero,mark,
  sections:s=>[s.invite,s.day,s.story,{...s.album,render:c=>html`${s.album.render(c)}
    ${c.main?html`<a class="ln-link" href="#su-kien">Xem lịch lễ ↓</a>`:''}`},
    s.events,s.details,s.note,s.reply,s.gift,s.book,s.end],
});

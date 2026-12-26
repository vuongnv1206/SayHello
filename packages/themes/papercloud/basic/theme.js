import {html,parts} from '@sayhello/engine';
import {revealSectionsOnce} from '../../../standard-kit/src/scroll-entry.js';
import {seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';

function mark(){
  return html`<span class="pc-rule" aria-hidden="true"></span>`;
}
function hero(c){
  const {hero}=pictures(c),d=parts(c.main?.date);
  const longest=Math.max(1,c.names.first.length,c.names.second.length+2);
  const size=Math.min(hero?14:20,141/longest);
  return html`<div class="pc-sheet" data-photo="${hero?'true':'false'}">
    <div class="pc-fold" aria-hidden="true"></div>
    <div class="pc-overline"><span>Wedding invitation</span><span>With love</span></div>
    <h1 style="--pc-size:${size}cqw"><span>${c.names.first}</span><span><i>&amp;</i>${c.names.second}</span></h1>
    ${hero?html`<figure class="pc-stage">
      <div class="pc-photo"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></div>
      <figcaption>Chương mới của đôi mình</figcaption>
    </figure>`:''}
    ${d||c.main?.venue?html`<div class="pc-signature">
      ${d?html`<p>${d.dd} / ${d.mm}<span>${d.y}</span></p>`:''}
      <div>${d?html`${d.weekday}<br>${d.h}:${d.mi}`:''}<span>${c.main?.venue||''}</span></div>
    </div>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>
  </div>`;
}
export default seasonTheme({
  id:'papercloud',name:'Papercloud',tagline:'Nếp giấy xanh nhạt mở chéo sau tên đôi mình và tấm ảnh sát mép.',
  fonts:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Spectral:wght@400;500&display=swap',
  colors:['#f1f6f7','#294c55','#233e46'],hero,mark,autoReveal:false,hourInTitle:true,
  sections:s=>[{...s.invite,mount:revealSectionsOnce},s.events,s.details,s.day,s.album,s.story,s.note,s.reply,s.gift,s.book,s.end]
});

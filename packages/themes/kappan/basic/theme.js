import {html,parts} from '@sayhello/engine';
import {revealSectionsOnce} from '../../../standard-kit/src/scroll-entry.js';
import {printAlbum,seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';

const mark=()=>html`<span class="kp-divider" aria-hidden="true"></span>`;
function hero(c){
  const date=parts(c.main?.date);
  const size=Math.min(19.5,140/Math.max(1,c.names.first.length,c.names.second.length));
  return html`<div class="kp-heading">Thiệp mời lễ thành hôn</div>
    <h1 style="--name-size:${size}cqw"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></h1>
    <div class="kp-rule"></div>
    <div class="kp-details">
      ${date?html`<time>${date.dd}.${date.mm}.${date.y}<small>${date.weekday} · ${date.h}:${date.mi}</small></time>`:''}
      <em lang="en">Together,<br>with our love.</em>
    </div>
    ${c.main?.venue?html`<p class="kp-venue">${c.main.venue}</p>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
export default seasonTheme({
  id:'kappan',name:'Kappan',tagline:'Hai tên in so le trên nền giấy ngà, ngăn ngày cưới bằng một nét mực.',
  fonts:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,300;1,400&family=Spectral:wght@400;500&display=swap',
  colors:['#f5f0e8','#5c4a2e','#1a1814'],hero,mark,autoReveal:false,hourInTitle:true,
  sections:s=>[
    {...s.invite,mount:revealSectionsOnce,render(c){
      const {hero}=pictures(c);
      return html`${hero?html`<img class="kp-photo" alt="${c.names.pair}" src="${hero}">`:''}${s.invite.render(c)}`;
    }},
    s.events,s.day,s.details,s.story,printAlbum(s.album,'Bản in kỷ niệm','kp-proofs'),s.note,s.reply,s.gift,s.book,s.end
  ]
});

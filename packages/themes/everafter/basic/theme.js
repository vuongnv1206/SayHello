import {html,countdown} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function nav(c){
  const links=[
    ['doi-uyen-uong','⌂','Bìa'],
    c.story.length>0&&['chuyen','♡','Đôi mình'],
    c.main?.date&&['ngay','◷','Lịch'],
    pictures(c).album.length>0&&['album','▧','Ảnh'],
    c.has('rsvp')?['rsvp','✉','Hồi âm']:['su-kien','⌖','Địa chỉ']
  ].filter(Boolean);
  return html`<nav class="ea-nav" aria-label="Đi tới các phần thiệp">
    ${links.map(([id,icon,label])=>html`<a href="#${id}"><span aria-hidden="true">${icon}</span>${label}</a>`)}
  </nav>`;
}
function hero(c){
  const {hero}=pictures(c);
  return html`${hero?html`<img class="ea-photo" src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <div class="ea-shell">
      <div class="ea-panel">
        <h1>${c.names.first} <i>&amp;</i> ${c.names.second}</h1>
        <p>${weddingDate(c)}</p>
        ${c.main?.venue?html`<p>${c.main.venue}</p>`:''}
        ${c.main?.date&&c.has('countdown')?countdown(c):''}
        <a class="ea-button" href="#su-kien">Xem địa điểm ↓</a>
      </div>
    </div>${nav(c)}`;
}
function mark(){return html`<span class="ea-mark" aria-hidden="true">❦</span>`}
export default seasonTheme({
  id:'everafter',name:'eCard Demo',tagline:'Ảnh phủ màn hình, chữ trắng trên tấm kính mờ và thanh điều hướng nổi.',
  colors:['#f7f3eb','#3f5b47','#26352a'],hero,mark,
  sections:s=>[
    s.story,s.invite,{...s.day,render:c=>s.day.render({...c,has:key=>key!=='countdown'&&c.has(key)})},
    s.details,s.album,s.events,s.note,s.reply,s.book,s.gift,s.end
  ],
});

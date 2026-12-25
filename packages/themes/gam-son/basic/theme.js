import {html,br,reveal} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {renderCouplePortraits,renderFamilies} from '../../../standard-kit/src/helpers.js';

// Two embroidered halves share a single row of stitches across the middle.
function hoop(){
  return html`<span class="gs-hoop" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 3">
      ${[0,46].map(x=>html`<path transform="translate(${x} 0)" d="M27 9V25 M9 16H45 M13 25H41 M16 32H38V43H16Z M19 44L23 52 M36 44L32 52 M15 61H39V81H15Z"/>`)}
      <path d="M5 52H95"/>
    </svg>
  </span>`;
}
const seam=()=>html`<span class="gs-seam" aria-hidden="true">✕</span>`;
function pair(c,tag){
  const names=html`${c.names.first}<i>và</i>${c.names.second}`;
  return tag?html`<h1 class="gs-pair">${names}</h1>`:html`<span class="gs-pair">${names}</span>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <span class="gs-rise">
      <span class="gs-label gs-brand">Gấm Son Thêu Hỷ</span>
      ${hoop()}
      <span class="gs-motto">Mỗi đường kim mũi chỉ<br>thêu nên chuyện trăm năm</span>
      <span class="gs-label">Kim đã xe chỉ, gấm đã nên hoa</span>
      ${pair(c)}
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
      <span class="gs-clasp">Mở thiệp</span>
      <em>Chạm để mở khuy gấm</em>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function hero(c){
  const {hero}=pictures(c);
  return html`<p class="gs-label">Song hỷ lâm môn</p>
    <p class="gs-script">Gấm son dệt chữ đồng</p>
    ${seam()}${pair(c,true)}
    ${c.main?.date?html`<div class="gs-date"><small>Ngày lành tháng tốt</small>${weddingDate(c)}</div>`:''}
    ${hero?html`<figure class="gs-frame"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></figure>`:''}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Lịch lễ và địa điểm</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function portraits(c){
  const {hero,thanks}=pictures(c);
  const seen=new Set([hero,thanks,...c.album]);
  const people={};
  for(const role of ['groom','bride']){
    const src=c.data.images?.[role]?c.img(role):'';
    if(src&&!seen.has(src)){people[role]=src;seen.add(src);}
  }
  return html`${seam()}<h2>Đôi uyên ương</h2>${renderCouplePortraits(c,people,'gs')}`;
}
function lines(value){
  return (value||'').split('\n').map(row=>row.split('|').map(s=>s.trim()).filter(Boolean)).filter(row=>row.length);
}
function closing(c){
  const {thanks}=pictures(c);
  return html`${seam()}<h2>Trăm năm hảo hợp</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}
    <p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã cùng hai gia đình dệt nên ngày vui này.')}</p>
    ${pair(c)}${hoop()}<p class="gs-label">Gấm Son Thêu Hỷ</p>`;
}
export default seasonTheme({
  id:'gam-son',name:'Gấm Son Thêu Hỷ',tagline:'Chạm khuy vàng, mở lời mời trên gấm đỏ với dấu song hỷ thêu tay.',
  fonts:'https://fonts.googleapis.com/css2?family=Alegreya:wght@400;600;700&family=Dancing+Script:wght@600&family=Playfair+Display:wght@500;600;700&display=swap',
  colors:['#76151e','#efcb7d','#f9edd8'],mark:seam,hero,
  gate:{id:'brocade-clasp',render:cover,duration:1000},
  sections:s=>[
    {...s.invite,mount(el,c){
      reveal(c,'.gs-seam,.gs-portrait,.ss-fams article,#lich-trinh li,.sh-scene h2:not(#cam-on h2)',{step:75,classes:['gs-wait','gs-visible']});
    },render:c=>html`${seam()}<h2>Trân trọng kính mời</h2><p class="gs-script">${c.guest()}</p>
      <p>${br(c.texts.letter||'Đến chung vui cùng chúng mình và hai gia đình trong ngày thành hôn.')}</p>`},
    {id:'gia-dinh',label:'Hai gia đình',when:c=>!!c.families?.length,render:c=>html`${seam()}<h2>Hai gia đình</h2>${renderFamilies(c,'ss')}`},
    {id:'doi-minh',label:'Đôi uyên ương',render:portraits},
    s.story,s.day,{...s.events,when:c=>c.events.length>0},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!lines(c.data.program).length,render:c=>html`${seam()}<h2>Lịch trình</h2>
      <ol>${lines(c.data.program).map(([key,...detail])=>html`<li><strong>${key}</strong>${detail.join(' · ')}</li>`)}</ol>`},
    s.album,s.note,s.reply,s.gift,s.book,
    {id:'luu-y',label:'Điều cần biết',when:c=>!!lines(c.data.tips).length,render:c=>html`${seam()}<h2>Điều cần biết</h2>
      ${lines(c.data.tips).map(([key,...detail])=>detail.length?html`<details><summary>${key}</summary><p>${detail.join(' · ')}</p></details>`:html`<p>${key}</p>`)}`},
    {...s.end,render:closing}
  ]
});

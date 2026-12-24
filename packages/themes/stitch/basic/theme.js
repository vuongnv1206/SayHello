import {defineTheme,html,countdown,mapUrl,parts,lunarText} from '@sayhello/engine';
import {renderFamilies,ngayDu,gioCua,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock} from '../../../standard-kit/src/helpers.js';

function flower(){
  const rows=['  x',' xxx   x','xxxxx xxx',' xxx xxxxx','  x x xxx',' x  xx x','xxx   x',' x     x','        x'];
  return html`<svg aria-hidden="true" viewBox="0 0 54 54">${rows.map((row,y)=>[...row].map((v,x)=>v==='x'?html`<path d="M${6*x} ${6*y}l5 5m0 -5l-5 5"/>`:''))}</svg>`;
}
function cover(c){
  return html`<button class="seam" aria-label="Mở thiệp">
    <i>${flower()}${flower()}</i><i>${flower()}${flower()}</i>
    <small>${ngayDu(parts(c.main?.date||c.date))}</small>
    <span>${c.names.pair}</span><b>${c.names.first[0]} &amp; ${c.names.second[0]}</b>
    <svg viewBox="0 0 40 240" aria-hidden="true">${Array.from({length:17},(_,i)=>html`<path d="M10 ${i*10+3}l20 ${i%2?4:-3}"/>`)}
    <path d="M20 166c14 40 -15 45 0 68"/><circle cx="20" cy="234" r="3"/></svg>
    <span>Chạm hoặc kéo chỉ lên để mở</span></button>`;
}
function openSeam(el,c){
  const button=el.querySelector('.seam');
  let start;
  button.onpointerdown=e=>{start=e.clientY;button.setPointerCapture(e.pointerId)};
  button.onpointermove=e=>{if(start-e.clientY>48)button.click()};
  button.onpointercancel=button.onpointerup=()=>{start=undefined};
  button.onclick=()=>{start=undefined;c.open()};
}
function invite(c){
  const e=c.main||c.events[0];
  return html`<small>Trân trọng kính mời ${c.guest('bạn')}</small>
    <h1>${c.names.first} <em>&amp;</em> ${c.names.second}</h1>
    ${e?html`<p>${gioCua(e.date)} · ${ngayDu(parts(e.date))}<br>${e.lunar||lunarText(e.date)}</p><strong>${e.venue}</strong>`:''}
    ${c.has('rsvp')?html`<a href="#rsvp">Xác nhận tham dự</a>`:''}
    ${c.img('hero')?html`<figure><img src="${c.img('hero')}" alt="${c.names.pair}"></figure>`:''}
    ${c.has('countdown')?countdown(c):''}${renderFamilies(c,'st')}`;
}
export default defineTheme({
 id:'stitch',version:'1.0.0',name:'Stitch',layout:'scroll',category:'hien-dai',tier:'basic',decorations:[],gateMs:780,
 topics:[{id:'linen',name:'Chỉ son',themeColor:'#f6efe2',swatch:['#f6efe2','#973327','#42332a']}],
 features:{album:'optional',countdown:'optional',story:'optional',gift:'optional',guestbook:'optional',map:'optional'},
 scenes:[
 {id:'bia',kind:'gate',render:cover,mount:openSeam},
 {id:'loi-moi',label:'Lời mời',provides:['countdown'],render:invite},
 {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>!!c.story.length,render:c=>html`<h2>Chuyện đôi mình</h2>${c.story.map(s=>html`<article><time>${s.date}</time><h3>${s.title}</h3>${s.text}</article>`)}`},
 {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>c.album.length>0,render:c=>html`<h2>Ảnh cưới</h2>${c.album.map((src,i)=>html`<figure><img loading="lazy" src="${src}" alt="${c.captions[i]||"Ảnh cưới "+(i+1)}"></figure>`)}`},
 {id:'lich',label:'Lịch lễ',provides:['when','where','map'],render:c=>html`<h2>Lịch lễ</h2>${c.events.map((e,i)=>html`<article data-ev="${i}"><time>${gioCua(e.date)} · ${ngayDu(parts(e.date))}</time><h3>${e.title}</h3>${e.lunar||lunarText(e.date)}<p>${e.venue}<br>${e.address}</p>${e.address||e.venue?html`<a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a>`:''}${e.ics?html` <a href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}</article>`)}`},
 {id:'mau',label:'Trang phục',when:c=>!!c.data.dressCode,render:c=>html`<h2>Trang phục</h2>${c.data.dressCode}`},
 {id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Bạn sẽ đến chứ?</h2>${renderRsvpBlock(c,'st')}`},
 {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>renderGiftBlock(c,'st')},
 {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<details><summary>Gửi lời chúc</summary>${renderGuestbookBlock(c,'st')}</details>`},
 {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`<div class="hoop">${flower()}<h2>${c.guest('囍')}</h2></div><p>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui cùng hai gia đình.'}</p>${c.names.pair}`}
 ]});

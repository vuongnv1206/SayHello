import base from './theme.js';
import {defineTheme,wishForm,wishList,html,parts,mapUrl,rsvpForm,ambient,qrUrl} from '@sayhello/engine';

const lotus=()=>html`<svg class="flower" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
 <path d="M50 54Q24 32 50 4Q76 32 50 54M50 54Q16 53 15 15Q37 20 39 29M50 54Q84 53 85 15Q63 20 61 29M50 54Q16 64 2 31L19 34M50 54Q84 64 98 31L81 34"/>
</svg>`;

function calendarDay(date,lunar){
  const d=parts(date);
  if(!d)return '';
  const day=new Date(date.slice(0,10)+'T00:00:00Z');
  if(!Number.isFinite(day.getTime())) return '';
  const selected=(day.getUTCDay()+6)%7;
  const labels=['Hai','Ba','Tư','Năm','Sáu','Bảy','Chủ nhật'];
  return html`<div class="almanac">
    <div class="day"><span>${selected===6?'Chủ nhật':'Thứ '+labels[selected]}</span>
      <b>${d.dd}</b><span>${d.mm} · ${d.y}</span></div>
    <div class="week">${labels.map((label,i)=>{
      const cell=new Date(day);
      cell.setUTCDate(day.getUTCDate()+i-selected);
      return html`<div class="${i===selected?'chosen':''}"><small>${i===6?'CN':'T'+(i+2)}</small>
        <time datetime="${cell.toISOString().slice(0,10)}">${cell.getUTCDate()}</time></div>`;
    })}</div>
    ${lunar?html`<i>${lunar}</i>`:''}
  </div>`;
}

function giftsAtNight(c){
  return html`<div class="gifts">${lotus()}<h2>Mừng cưới</h2>
    <p>Sự hiện diện của quý khách là món quà quý nhất với hai gia đình.</p>
    <div class="lanterns">${c.accounts.map(a=>{
      const qr=qrUrl(a);
      const who=a.who||a.name||a.bank;
      return html`<details name="lotus-gift">
        <summary><span class="petals" aria-hidden="true">${[0,1,2,3,4].map(()=>html`<i></i>`)}</span>
          <span>${who}</span><small>Thông tin mừng cưới</small></summary>
        <div class="bank"><strong>${a.name}</strong>
          <p>${a.bank}</p><b>${a.number}</b>
          ${qr?html`<img src="${qr}" loading="lazy" width="180" height="180" alt="Mã QR của ${who}">`:''}
          ${a.number?html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>`:''}
        </div></details>`;
    })}</div></div>`;
}
function schedule(c){
  const d=parts(c.events[0].date);
  const same=d && c.events.every(e=>e.date?.slice(0,10)===c.events[0].date.slice(0,10) && e.lunar===c.events[0].lunar);
  return html`<div class="hours"><h2>Ngày chung đôi</h2>
    ${same?calendarDay(c.events[0].date,c.events[0].lunar):''}
    <div class="flow">${c.events.map((e,i)=>{
      const t=parts(e.date);
      const url=e.address||e.coords||e.venue?mapUrl({...e,label:e.venue}):'';
      return html`<article data-ev="${i}" class="${t && Number(t.h)>=16?'late':'early'}">
        <header>${!same && t?html`<small>${t.dd}/${t.mm}/${t.y}</small>`:''}
        ${t && e.date.includes('T') && !c.announce?html`<time>${t.h}:${t.mi}</time>`:''}</header>
        <div>${lotus()}<h3>${e.title}</h3><strong>${e.venue}</strong><p>${e.address}</p>
        ${!same?html`<i>${e.lunar}</i>`:''}
        ${url?html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường ↗</a>`:''}
        ${e.ics?html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>`:''}</div>
      </article>`;
    })}</div></div>`;
}

function open(el,c){
  const cover=el.querySelector('.dawn');

  const times=[...cover.querySelectorAll('time:not([hidden])')];
  const main=times.find(t=>t.dataset.main==='true')||times.at(-1);
  times.forEach(t=>t.hidden=t!==main);
  ambient(c,{shape:'canh',count:4,size:.7,colors:['#dda887','#f7cf91']});
  let timer,done=false;
  function finish(){
    if(done)return;
    done=true;
    clearTimeout(timer);
    c.open();
  }
  const button=cover.querySelector('button');
  button.onclick=()=>{
    if(c.reduced||timer)return finish();
    button.textContent='Xem ngay';
    cover.classList.add('opening');
    timer=setTimeout(finish,1100);
  };
}


function dates(c) {
  return (c.events.length?c.events:[{date:c.date}]).map((e,i)=>{
    const d=parts(e.date);
    return d?html`<time data-ev="${i}" data-main="${c.main===e}">${d.dd} · ${d.mm} · ${d.y}</time>`:'';
  });
}

function photos(c){
  return [...new Set([c.data.images?.hero && c.img('hero'),...c.album,
    c.data.images?.groom && c.img('groom'),c.data.images?.bride && c.img('bride'),
    c.data.images?.thanks && c.img('thanks')].filter(Boolean))];
}

function album(c){
  return html`<div class="album"><h2>${c.texts.albumTitle || 'Ảnh cưới'}</h2>
    <div class="prints" data-album-layout="editorial">${photos(c).map(src=>{
      const caption=c.captions[c.album.indexOf(src)];
      return html`<figure><img src="${src}" alt="${caption || c.names.pair}" loading="lazy">
        ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
    })}</div></div>`;
}

function family(c){
  return html`<div class="hai-nha"><h2>Hai gia đình</h2><div class="houses">
    ${c.families.map(f=>html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p><small>${f.address}</small></article>`)}
  </div></div>`;
}

export default defineTheme({
  ...base,id:'dam-sen-v2',baseTheme:base.id,name:'Đầm Sen · Bình minh',
  tagline:'Từ con thuyền đón bình minh đến đèn sen trên mặt hồ đêm.',
  moment:{...base.moment,id:'pond-ripple',verb:'tap',trigger:'tap',verbLabel:'Chạm mặt nước',durationMs:1100},
  fonts:'',topics:[],palettes:[],
  slots:{images:{...base.slots.images,hero:{label:'Ảnh mở đầu album',aspect:'1:1'},thanks:{label:'Ảnh cuối album',aspect:'3:4'}}},
  gateMs:360,touch:false,scenes:[
    {id:'bia',kind:'gate',mount:open,render:c=>html`<div class="dawn">
      <small>${c.texts.moiCuoi}</small>
      <h1>${c.names.first}<em>&amp;</em>${c.names.second}</h1>
      <div class="water" role="img" aria-label="Đôi uyên ương trên thuyền giữa đầm sen"><i></i><i></i></div>
      <footer>${dates(c)}<p>Kính mời · ${c.guest('Quý khách')}</p><button data-open type="button">Mở thiệp</button></footer>
    </div>`},
    {id:'loi-moi',kind:'content',render:c=>html`<div class="invite">${lotus()}<small>${c.texts.inviteKicker}</small>
      <h2>${c.guest('Quý khách')}</h2><p>${c.kind?c.texts.inviteLine:'đến dự lễ thành hôn của'}</p>
      <h3>${c.names.firstFull}<em>&amp;</em>${c.names.secondFull}</h3>
      ${!c.announce && c.kind!=='cam-on' && c.events.length?html`<a href="#thoi-gian">Giờ lễ và đường đi ↓</a>`:''}</div>`},
    {id:'hai-nha',kind:'content',render:family,when:c=>c.families.length},
    {id:'thoi-gian',kind:'content',render:schedule,provides:['when','where','map'],when:c=>c.events.length},
    {id:'album',kind:'content',render:album,provides:['album'],when:c=>photos(c).length},
    {id:'xac-nhan',kind:'content',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<div class="dusk" aria-hidden="true"><i></i></div><div class="reply">
      <h2>Hồi âm</h2>${rsvpForm(c,{eventLabel:e=>{
        const d=parts(e.date);
        return d && e.date.includes('T')?html`<time>${d.h}:${d.mi}</time> ${e.title}`:e.title;
      }})}</div>`},
    {id:'mung-cuoi',kind:'content',provides:['gift'],when:c=>c.has('gift'),render:giftsAtNight,mount(el,c){
      for(const card of el.querySelectorAll('.lanterns details')){
        card.addEventListener('toggle',()=>{
          if(card.open && card.getBoundingClientRect().bottom>innerHeight){
            card.scrollIntoView({block:'center',behavior:c.reduced?'instant':'smooth'});
          }
        });
      }
    }},
    {id:'loi-chuc',kind:'content',provides:['guestbook'],render:c=>html`<div class="book">
      <div class="ink">${lotus()}</div><i>Gửi ${c.names.pair}</i><h2>Sổ lời chúc</h2>
      ${wishForm(c)}${wishList(c)}</div>`,
      mount(el){
        const field=el.querySelector('textarea');
        if(!field)return;
        const update=()=>el.style.setProperty('--ink-length',String(Math.max(0,360-field.value.trim().length*9)));
        field.addEventListener('input',update);
        field.form?.addEventListener('reset',()=>setTimeout(update,0));
        update();
      }},
    {id:'cam-on',kind:'finale',render:c=>html`<div class="close"><h2>Cảm ơn</h2>
      <p>${c.texts.thanksCustom || html`Cảm ơn ${c.guest('quý khách')} ${c.texts.thanks}`}</p>
      <h3>${c.names.pair}</h3><div class="night"><i></i></div></div>`}
  ]});

import base from './theme.js';
import {defineTheme,html,parts,mapUrl,rsvpForm,qrUrl,wishForm,wishList} from '@sayhello/engine';

const fan=()=>html`<svg class="fan" aria-hidden="true" viewBox="0 0 180 56" fill="none" stroke="currentColor">
 <path d="M0 51H180M12 47H168M36 47L46 33H55L63 20H71L79 10H85L90 2L95 10H101L109 20H117L125 33H134L144 47M90 47V3M90 47L79 10M90 47L63 20M90 47L46 33M90 47L101 10M90 47L117 20M90 47L134 33"/>
</svg>`;

function gate(el,c){
  sizePortrait(el);
  const page=el.querySelector('.poster');
  queueMicrotask(()=>{
    const more=el.ownerDocument.querySelector('.sh-xem-het');
    const gallery=el.ownerDocument.querySelector('.album .prints');
    if(more && gallery)gallery.after(more);
  });

  const times=[...page.querySelectorAll('time:not([hidden])')];
  const main=times.find(t=>t.dataset.main==='true')||times.at(-1);
  times.forEach(t=>t.hidden=t!==main);
  const btn=page.querySelector('button');
  let timer,done=false;
  function finish(){
    if(done)return;
    done=true;
    clearTimeout(timer);
    c.open();
  }
  btn.onclick=()=>{
    if(c.reduced||timer)return finish();
    page.classList.add('waltz');
    btn.textContent='Xem ngay';
    timer=setTimeout(finish,960);
  };
}

function acts(c){
  return html`<div class="acts">${fan()}<h2>Ngày chung đôi</h2>
    ${c.events.map((e,i)=>{
      const d=parts(e.date);
      const href=e.venue||e.address||e.coords?mapUrl({...e,label:e.venue}):'';
      return html`<article data-ev="${i}">
        <header><b>${d && e.date.includes('T') && !c.announce?d.h+':'+d.mi:''}</b>
        ${d?html`<time>${d.dd} · ${d.mm} · ${d.y}</time>`:''}</header>
        <div><h3>${e.title}</h3><strong>${e.venue}</strong><p>${e.address}</p>
        ${href?html`<a href="${href}" target="_blank" rel="noopener">Chỉ đường ↗</a>`:''}
        ${e.ics?html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>`:''}</div>
        ${e.lunar?html`<i>${e.lunar}</i>`:''}</article>`;
    })}</div>`;
}

function initials(c){
  const initial=s=>s.trim().split(/\s+/).at(-1).slice(0,1);
  return html`<div class="cipher" aria-hidden="true"><b>${initial(c.names.first)}</b><i>&amp;</i><b>${initial(c.names.second)}</b></div>`;
}

// Keep the couple's order and captions. Reserve an explicit closing photo first.
function curate(c){
  const slot=name=>c.data.images?.[name] ? c.img(name) : '';
  const portraits=(c.data.order==='bride-first'?['bride','groom']:['groom','bride']).map(slot);
  const all=[...new Set([slot('hero'),...c.album,...portraits,slot('thanks')].filter(Boolean))];
  const cover=all.shift();
  const last=all.includes(slot('thanks'))?slot('thanks'):all.length>=3?all.at(-1):'';
  return {cover,last,album:all.filter(src=>src!==last)};
}

function album(c){
  const {album}=curate(c);
  return html`<div class="album">${fan()}<h2>${c.texts.albumTitle || 'Ảnh cưới'}</h2>
    <div class="prints" data-album-layout="editorial">${album.map(src=>{
      const caption=c.captions[c.album.indexOf(src)];
      return html`<figure><img src="${src}" alt="${caption||c.names.pair}" loading="lazy">
        ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
    })}</div></div>`;
}

function hangPhotos(el){
  const photos=[...el.querySelectorAll('.prints img')];
  for(const img of photos){
    function measure(){
      const ratio=img.naturalWidth/img.naturalHeight;
      img.parentElement.classList.toggle('wide',ratio>1.12);
    }
    if(img.complete)measure();
    else img.addEventListener('load',measure,{once:true});
  }
}

function chandelier(){
  return html`<svg viewBox="0 0 400 104" class="chandelier" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">
    <path d="M0 8Q116 93 200 0Q284 93 400 8M0 4Q111 75 200 0Q289 75 400 4M200 0V80"/>
    ${[16,43,72,104,135,164,184,200,216,236,265,296,328,357,384].map(x=>{
      const dx=Math.abs(200-x);
      const y=dx===0?78:dx<40?54-dx/2:Math.round(49-Math.pow(dx-100,2)*.0042);
      return html`<g><line x1="${x}" y1="0" x2="${x}" y2="${y}"/>
        <g transform="translate(${x} ${y})"><circle r="1.5" fill="currentColor"/><path d="M0 4L3 12L0 19L-3 12Z" fill="#fcd395"/></g></g>`;
    })}
  </svg>`;
}

function candles(){
  return html`<div class="candles" aria-hidden="true"><i></i><i></i><i></i></div>`;
}

function dates(c){
  return (c.events.length?c.events:[{date:c.date}]).map((e,i)=>{
    const d=parts(e.date);
    return d?html`<time data-ev="${i}" data-main="${e===c.main}">${d.dd} · ${d.mm} · ${d.y}</time>`:'';
  });
}

function family(c){
  return html`<div class="hai-nha"><h2>Hai gia đình</h2><div class="houses">
    ${c.families.map(f=>html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p><small>${f.address}</small></article>`)}
  </div></div>`;
}

function sizePortrait(el){
  const img=el.querySelector('.portrait img');
  if(!img)return;
  const update=()=>el.classList.toggle('tall',img.naturalWidth>0 && img.naturalHeight/img.naturalWidth>1.28);
  if(img.complete)update();
  else img.addEventListener('load',update,{once:true});
}

function placeCard(el){
  const input=el.querySelector('input[name=name]');
  const card=el.querySelector('.place-name');
  if(!input || !card)return;
  const guest=card.textContent;
  const update=()=>{card.textContent=input.value.trim()||guest;};
  input.addEventListener('input',update);
  input.form?.addEventListener('reset',()=>setTimeout(update,0));
  update();
}

const scene=(id,render,provides=[],when)=>({id,kind:'content',render,provides,when});
export default defineTheme({
  ...base,id:'da-yen',name:'Dạ Yến',baseTheme:base.id,fonts:'',topics:[],palettes:[],
  tagline:'Chân dung đôi dưới ánh đèn pha lê, thiệp mời ép kim và bàn tiệc thắp nến.',
  moment:{...base.moment,id:'evening',verb:'tap',trigger:'tap',durationMs:960,verbLabel:'Thắp sáng sảnh tiệc'},
  slots:{images:{...base.slots.images,hero:{label:'Ảnh bìa',aspect:'3:4'},thanks:{label:'Ảnh cuối thiệp',aspect:'3:4'}}},
  announce:{...base.announce,drop:['thoi-gian']},
  thankyou:{...base.thankyou,drop:['thoi-gian']},
  touch:false,gateMs:380,scenes:[
    {...scene('bia',c=>html`<div class="poster">
      ${chandelier()}<small>${c.announce?'Thiệp báo hỷ':c.texts.bia||'Thiệp mời thành hôn'}</small>
      <div class="portrait">${curate(c).cover?html`<img src="${curate(c).cover}" alt="${c.names.pair}" fetchpriority="high">`:initials(c)}</div>
      <div class="headline"><h1>${c.names.first} <em>&amp;</em> ${c.names.second}</h1>
      ${dates(c)}<p>${c.kind?c.texts.coverInvite:'Kính mời'} · ${c.guest('Quý khách')}</p></div>
      <button type="button" data-open>Mở thiệp</button>
    </div>`),kind:'gate',mount:gate},
    scene('loi-moi',c=>html`<div class="invitation">${initials(c)}
      <small>${c.texts.coverInvite}</small><h2>${c.guest('Quý khách')}</h2>
      <p>${c.kind?c.texts.coverLine:'đến dự lễ thành hôn của'}</p>
      <h3>${c.names.firstFull}<em>&amp;</em>${c.names.secondFull}</h3>
      ${!c.announce && c.kind!=='cam-on' && c.events.length?html`<a href="#thoi-gian">Lịch và địa điểm ↓</a>`:''}</div>`),
    scene('hai-nha',family,[],c=>c.families.length),
    scene('thoi-gian',acts,['when','where','map'],c=>c.events.length),
    {id:'album',kind:'content',provides:['album'],render:album,mount:hangPhotos,when:c=>curate(c).album.length},
    {...scene('xac-nhan',c=>html`<div class="supper">${candles()}<div class="place"><small>Kính mời</small><div class="place-name">${c.guest('Quý khách')}</div></div></div>
      <div class="reply"><h2>Hồi âm</h2>
      ${rsvpForm(c,{eventLabel:e=>{
        const d=parts(e.date);
        return d && e.date.includes('T')?html`<time>${d.h}:${d.mi}</time>${e.title}`:e.title;
      }})}</div>`,['rsvp'],c=>c.has('rsvp')),mount:placeCard},
    scene('mung-cuoi',c=>html`<div class="gifts">${fan()}<h2>Mừng cưới</h2>
      ${c.accounts.map(a=>html`<details name="gift"><summary><b>${(a.who==='Cô dâu'?c.names.bride:a.who==='Chú rể'?c.names.groom:a.name||a.who||a.bank||'').trim().split(/\s+/).at(-1).slice(0,1)}</b>${a.who||a.name||a.bank}</summary>
        <div><strong>${a.name}</strong><p>${a.bank} · ${a.number}</p>
        ${qrUrl(a)?html`<img loading="lazy" src="${qrUrl(a)}" alt="Mã QR mừng cưới" width="174" height="174">`:''}
        ${a.number?html`<button data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>`:''}</div></details>`)}
      </div>`,['gift'],c=>c.has('gift')),
    scene('loi-chuc',c=>html`<div class="book"><small>Gửi ${c.names.pair}</small>${fan()}
      <h2>Sổ lời chúc</h2>${wishForm(c)}${wishList(c)}</div>`,['guestbook']),
    {...scene('cam-on',c=>html`<div class="last">
      ${curate(c).last?html`<img class="farewell" src="${curate(c).last}" alt="${c.names.pair}" loading="lazy">`:initials(c)}
      <h2>Cảm ơn</h2><p>${c.texts.thanksCustom || c.texts.thanks.replace('{k}','quý khách')}</p>
      <h3>${c.names.pair}</h3>${fan()}</div>`),kind:'finale'}
  ]});

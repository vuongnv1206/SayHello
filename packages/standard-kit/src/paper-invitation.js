import {defineTheme,html,br,countdown,reveal,ambient,bindScratch,bindHoldAction,strokeDraw,depth25d} from '@sayhello/engine';
import {renderFamilies,renderEvents,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,guestDetails,hasGuestDetails,contacts,CARD_VARIANTS} from './helpers.js';
import {stationery,mountCover,travel} from './stationery.js';

export function photographs(c) {
  const seen=new Set();
  const take=src=>src&&!seen.has(src)?(seen.add(src),src):'';
  const hero=take(c.data.images?.hero?c.img('hero'):c.album[0]);
  // The editor keeps assigned photos in the library order. Reserve both roles first.
  const thanks=take(c.data.images?.thanks?c.img('thanks'):'');
  const album=c.album.map((src,i)=>({src:take(src),caption:c.captions[i]||''})).filter(p=>p.src);
  return {hero,album,thanks};
}
function albumSplit(c) {
  const {album}=photographs(c);
  if (album.length>=4) return {interlude:album.slice(0,2),gallery:album.slice(2)};
  return {interlude:[],gallery:album};
}
export function editorialGrid(items,cls='bf-gallery',depth=false) {
  const wideFirst=items.length%2===1 && items.length>1;
  return html`<div class="${cls}${wideFirst?' has-lead':''}" data-album-layout="editorial">${items.map(({src,caption},i)=>html`<figure class="bf-tile${wideFirst&&i===0?' is-lead':''}"${depth?' data-sh-depth="auto"':''}><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy" width="900" height="1125">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}</div>`;
}
const divider=art=>html`<div class="bf-divider" aria-hidden="true">${art()}</div>`;

function mountEffects(el,c,fx) {
  if (!fx) return;
  if (fx.ambient && !c.reduced) {
    let stop=null;
    const start=()=>{ if (!stop && !c.effectsOff && !c.reduced) stop=ambient(c,fx.ambient); };
    c.on('open',start);
    if (c.opened) start();
    c.on('effects',({on})=>{ if (!on){ stop?.(); stop=null; } else start(); });
  }
  if (fx.depth) {
    depth25d(document,c);
  }
  if (fx.strokeDraw) {
    strokeDraw(c,'#loi-nhan .bf-divider svg, #cam-on .bf-signoff svg',{duration:1100});
  }
  if (fx.photoReveal==='curtain' && !c.reduced && !c.effectsOff) {
    const startScroll=()=>{
      c.lib?.('scroll').then(({gsap,ScrollTrigger})=>{
        if (!gsap || !ScrollTrigger || c.reduced || c.effectsOff) return;
        const frames=[...document.querySelectorAll('#anh-doi figure, .bf-tile')];
        frames.forEach(fig=>{
          gsap.fromTo(fig,
            {clipPath:'inset(7% 5% 7% 5%)',opacity:.85},
            {clipPath:'inset(0% 0% 0% 0%)',opacity:1,duration:.95,ease:'power3.out',clearProps:'clipPath',
              scrollTrigger:{trigger:fig,start:'top 88%',once:true}});
          const img=fig.querySelector('img');
          if (img) {
            gsap.fromTo(img,{scale:1.05,yPercent:-2},{scale:1.02,yPercent:2,ease:'none',
              scrollTrigger:{trigger:fig,start:'top bottom',end:'bottom top',scrub:.6}});
          }
        });
      }).catch(()=>{});
    };
    c.on('open',startScroll);
    if (c.opened) startScroll();
  }
}

function mountScratchNote(el,c) {
  const box=el.querySelector('[data-bf-scratch]');
  const cv=el.querySelector('.bf-scratch-cv');
  const btn=el.querySelector('.bf-scratch-btn');
  const ui=el.querySelector('.bf-scratch-ui');
  if (!box || !cv) return;
  const open=()=>{ box.classList.add('is-open'); cv.hidden=true; if (ui) ui.hidden=true; if (btn) btn.hidden=true; };
  btn?.addEventListener('click',open);
  if (c.reduced || c.effectsOff) { open(); return; }
  const g=cv.getContext('2d');
  if (!g) { open(); return; }
  const w=cv.width,h=cv.height;
  const grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#eae5d8');
  grad.addColorStop(1,'#dcd7c8');
  g.fillStyle=grad;
  g.fillRect(0,0,w,h);
  g.fillStyle='rgba(102,116,92,.2)';
  for (let i=0;i<64;i++) {
    const x=(i*73)%w, y=(i*41)%h;
    g.beginPath(); g.arc(x,y,1.5+(i%3),0,Math.PI*2); g.fill();
  }
  bindScratch(cv,g,open,{brush:44,coverage:.55});
  c.on('effects',({on})=>{ if (!on) open(); });
}

function ritualBlock(ritual) {
  if (!ritual) return '';
  return html`<div class="bf-ritual bf-ritual-${ritual.kind}" data-bf-ritual>
    <button type="button" class="bf-hold-btn" data-bf-hold aria-label="${ritual.label}">
      <svg class="bf-hold-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="bf-hold-track" cx="50" cy="50" r="44"/>
        <circle class="bf-hold-prog" cx="50" cy="50" r="44" pathLength="1"/>
      </svg>
      <span class="bf-hold-icon" aria-hidden="true">${ritual.kind==='seal'?'❦':'❀'}</span>
    </button>
    <p class="bf-hold-hint">${ritual.hint}</p>
    <p class="bf-hold-done" hidden>${ritual.done}</p>
    <button type="button" class="bf-hold-now">${ritual.kind==='seal'?'Đóng dấu ngay':'Mở hoa ngay'}</button>
  </div>`;
}

function mountRitual(el,c,ritual) {
  const wrap=el.querySelector('[data-bf-ritual]');
  if (!wrap || !ritual) return;
  const btn=wrap.querySelector('[data-bf-hold]');
  const hint=wrap.querySelector('.bf-hold-hint');
  const done=wrap.querySelector('.bf-hold-done');
  const now=wrap.querySelector('.bf-hold-now');
  const finish=()=>{
    wrap.classList.add('is-done');
    btn?.classList.add('is-done');
    if (hint) hint.hidden=true;
    if (now) now.hidden=true;
    if (done) done.hidden=false;
  };
  bindHoldAction(btn,c,{duration:ritual.duration||650,onComplete:finish});
  now?.addEventListener('click',finish);
}

export function paperInvitation({art,liner,fx,...options}){
  const {cover,invitation,stays}=stationery(art,liner);
  return defineTheme({
  ...options,
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',
  gateMs:0,decorations:fx?.touch?['touch']:[],touch:fx?.touch||false,
  moment:{id:'paper-reveal',verbLabel:'Mở lời mời',durationMs:2450},
  features:{album:'optional',story:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
  ...CARD_VARIANTS,
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount:mountCover},
    {id:'loi-moi',label:'Lời mời',render:invitation,mount:(el,c)=>mountEffects(el,c,fx),motion:{standard(el,c){reveal(c,'.bf-memory, .bf-signoff, #anh-doi figure, .bf-intro>p, #di-lai article, #luu-tru h2, #su-kien h2, .bf-note-card, .bf-details-box, .bf-tile, .bf-stays article',{step:65});}}},
    {id:'anh-doi',label:'Ảnh đôi',when:c=>!!photographs(c).hero,render:c=>html`<figure class="bf-hero-wrap"${fx?.depth?' data-sh-depth="auto"':''}><img src="${photographs(c).hero}" alt="${c.names.pair}" width="900" height="1000" fetchpriority="high"></figure>`},
    {id:'su-kien',label:'Lịch cưới',provides:['when','where','map','countdown'],render:c=>html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>${c.has('countdown')?countdown(c):''}${renderEvents(c,'bf')}`},
    {id:'khoanh-khac',label:'Khoảnh khắc',when:c=>albumSplit(c).interlude.length>0,render:c=>editorialGrid(albumSplit(c).interlude,'bf-gallery bf-interlude',Boolean(fx?.depth))},
    {id:'chuong-trinh',label:'Chương trình',when:c=>hasGuestDetails(c),render:c=>html`<h2>Lịch trình &amp; lưu ý</h2><div class="bf-details-box">${guestDetails(c)}</div>`},
    {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:c=>html`<h2>Chuyện đôi mình</h2><div class="bf-story-list">${c.story.map((s,i)=>html`<article class="bf-memory"><span class="bf-mem-no">${String(i+1).padStart(2,'0')}</span><time>${s.date}</time><h3>${s.title}</h3><p>${br(s.text)}</p></article>`)}</div>`},
    {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>albumSplit(c).gallery.length>0,render:c=>html`<h2>Ảnh cưới</h2>${editorialGrid(albumSplit(c).gallery,'bf-gallery',Boolean(fx?.depth))}`},
    {id:'gia-dinh',label:'Hai gia đình',when:c=>c.families.length>0,render:c=>html`<h2>Hai gia đình</h2>${renderFamilies(c,'bf')}`},
    {id:'loi-nhan',label:'Lời nhắn',when:c=>!!c.data.privateNote,mount:fx?.scratchNote?mountScratchNote:undefined,render:c=>html`<div class="bf-note-card${fx?.scratchNote?' bf-scratch-box':''}"${fx?.scratchNote?' data-bf-scratch':''}>${divider(art)}<h2>Đôi lời gửi bạn</h2><p>${br(c.data.privateNote)}</p>${fx?.scratchNote?html`<canvas class="bf-scratch-cv" width="480" height="260" aria-hidden="true"></canvas><div class="bf-scratch-ui"><span class="bf-scratch-label">Chà nhẹ để mở lời nhắn</span><button type="button" class="bf-scratch-btn">Mở ngay</button></div>`:''}</div>`},
    {id:'luu-tru',label:'Nơi lưu trú',when:c=>!!c.data.stays,render:stays},
    {id:'di-lai',label:'Đi lại',when:c=>!!c.data.travel,render:travel},
    {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'bf')}`},
    {id:'rsvp',label:'Xác nhận tham dự',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Xác nhận tham dự</h2>${c.data.deadline?html`<p class="bf-deadline">${c.data.deadline}</p>`:''}${renderRsvpBlock(c,'bf')}`},
    {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<h2>Lời chúc</h2>${renderGuestbookBlock(c,'bf')}`},
    {id:'cam-on',kind:'finale',label:'Cảm ơn',mount:fx?.closingRitual?(el,c)=>mountRitual(el,c,fx.closingRitual):undefined,render:c=>html`${photographs(c).thanks?html`<figure class="bf-thanks-fig"><img src="${photographs(c).thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680"></figure>`:''}<div class="bf-signoff">${art()}<h2>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>${ritualBlock(fx?.closingRitual)}${contacts(c,'bf')}</div>`},
  ],
});
}

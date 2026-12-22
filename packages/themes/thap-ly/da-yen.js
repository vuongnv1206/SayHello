import base from './theme.js';
import {defineTheme,html,parts,mapUrl,rsvpForm,qrUrl,wishForm,wishList,countdown} from '@sayhello/engine';

function bindFilmstrip(stage, strip, onActiveChange, onAutoNext, onDragEnd, ctx) {
  let visible = false, paused = false, resumeTimer = 0, autoTimer = 0, suppressUntil = 0;
  const stopAuto = () => { if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; } };
  const startAuto = () => {
    stopAuto();
    if (ctx.reduced || !visible || paused || !onAutoNext) return;
    autoTimer = setInterval(() => {
      if (ctx.reduced || !visible || paused || document.hidden || document.querySelector('dialog.sh-xem[open]')) return;
      onAutoNext();
    }, 4200);
  };
  const pause = () => {
    paused = true;
    clearTimeout(resumeTimer);
    if (!ctx.reduced) resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 4200);
  };
  const dragEl = (el, isStage = false) => {
    if (!el) return;
    let drag = null;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      pause();
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startLeft: el.scrollLeft, moved: false };
    });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; el.setPointerCapture?.(e.pointerId); el.classList.add('dragging'); }
      if (drag.moved) el.scrollLeft = drag.startLeft - dx;
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved } = drag;
      drag = null;
      el.classList.remove('dragging');
      if (moved) {
        suppressUntil = performance.now() + 360;
        if (isStage) onDragEnd?.();
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('click', e => {
      if (e.detail && performance.now() < suppressUntil) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  };
  dragEl(stage, true);
  dragEl(strip, false);
  stage.addEventListener('mouseenter', () => { paused = true; clearTimeout(resumeTimer); });
  stage.addEventListener('mouseleave', () => {
    if (!ctx.reduced) { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 2200); }
  });
  if (globalThis.IntersectionObserver) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible) startAuto();
      else stopAuto();
    }, { threshold: 0.25 }).observe(stage);
  }
  let rafScroll = 0;
  stage.addEventListener('scroll', () => { if (!rafScroll) rafScroll = requestAnimationFrame(() => { rafScroll = 0; onActiveChange?.(); }); }, { passive: true });
  ctx.on?.('motion', ({ motion }) => { if (motion === 'lite') { paused = true; stopAuto(); } });
  return { pause };
}

const fan=()=>html`<svg class="fan" aria-hidden="true" viewBox="0 0 180 56" fill="none" stroke="currentColor">
 <path d="M0 51H180M12 47H168M36 47L46 33H55L63 20H71L79 10H85L90 2L95 10H101L109 20H117L125 33H134L144 47M90 47V3M90 47L79 10M90 47L63 20M90 47L46 33M90 47L101 10M90 47L117 20M90 47L134 33"/>
</svg>`;

function gate(el,c){
  sizePortrait(el);
  const page=el.querySelector('.poster');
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
    timer=setTimeout(finish,760);
  };
}

function acts(c){
  return html`<div class="acts">${fan()}<h2>Ngày chung đôi</h2>
    ${!c.announce && c.kind !== 'cam-on' ? html`<div class="dy-cd">${countdown(c)}</div>` : ''}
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
    <div class="dy-reel" data-album-layout="editorial" tabindex="0" aria-label="Album ảnh cưới">${album.map(src=>{
      const caption=c.captions[c.album.indexOf(src)];
      return html`<figure class="dy-slide"><img src="${src}" alt="${caption||c.names.pair}" loading="lazy">
        ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
    })}</div>
    ${album.length > 1 ? html`
      <div class="dy-thumbs" data-no-zoom aria-label="Chọn ảnh cưới">${album.map((src,i)=>html`<button type="button" aria-label="Xem ảnh ${i+1}"><img src="${src}" alt="" loading="lazy"></button>`)}</div>
      <div class="dy-nav" data-no-zoom>
        <button type="button" class="dy-prev" aria-label="Ảnh trước">‹</button>
        <output aria-live="polite">1 / ${album.length}</output>
        <button type="button" class="dy-next" aria-label="Ảnh sau">›</button>
      </div>
    ` : ''}</div>`;
}

function hangPhotos(el, ctx){
  const stage = el.querySelector('.dy-reel');
  const thumbsWrap = el.querySelector('.dy-thumbs');
  const slides = [...el.querySelectorAll('.dy-slide')];
  const thumbs = [...el.querySelectorAll('.dy-thumbs button')];
  const out = el.querySelector('.dy-nav output');
  if (!stage || slides.length < 2) return;

  let active = -1;
  const syncUI = idx => {
    const next = Math.max(0, Math.min(slides.length - 1, idx));
    slides[active]?.classList.remove('is-active');
    active = next;
    slides[active]?.classList.add('is-active');
    thumbs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === active)));
    const sel = thumbs[active];
    if (sel && thumbsWrap && !thumbsWrap.classList.contains('dragging')) {
      thumbsWrap.scrollTo({ left: sel.offsetLeft - (thumbsWrap.clientWidth - sel.offsetWidth) / 2, behavior: ctx.reduced ? 'instant' : 'smooth' });
    }
    if (out) out.textContent = `${active + 1} / ${slides.length}`;
  };

  const jumpTo = (idx, instant = false) => {
    const targetIdx = (idx + slides.length) % slides.length;
    const fig = slides[targetIdx];
    const left = fig.offsetLeft - (stage.clientWidth - fig.offsetWidth) / 2;
    stage.scrollTo({ left: Math.max(0, left), behavior: ctx.reduced || instant ? 'instant' : 'smooth' });
    syncUI(targetIdx);
  };

  const findNearest = () => {
    const center = stage.scrollLeft + stage.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    slides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };

  const ctrl = bindFilmstrip(
    stage,
    thumbsWrap,
    () => { const best = findNearest(); if (best !== active) syncUI(best); },
    () => jumpTo(active + 1),
    () => jumpTo(findNearest()),
    ctx,
  );
  thumbs.forEach((b, i) => b.addEventListener('click', () => { ctrl.pause(); jumpTo(i); }));
  el.querySelector('.dy-prev')?.addEventListener('click', () => { ctrl.pause(); jumpTo(active - 1); });
  el.querySelector('.dy-next')?.addEventListener('click', () => { ctrl.pause(); jumpTo(active + 1); });
  stage.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    ctrl.pause();
    jumpTo(active + (e.key === 'ArrowRight' ? 1 : -1));
  });
  jumpTo(0, true);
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
  tagline:'Chân dung đôi trên nền nhung rượu vang trầm, thiệp mời ép kim vàng mảnh và dải ảnh cưới.',
  moment:{...base.moment,id:'evening',verb:'tap',trigger:'tap',durationMs:760,verbLabel:'Mở thiệp dạ tiệc'},
  slots:{images:{...base.slots.images,hero:{label:'Ảnh bìa',aspect:'3:4'},thanks:{label:'Ảnh cuối thiệp',aspect:'3:4'}}},
  announce:{...base.announce,drop:['thoi-gian']},
  thankyou:{...base.thankyou,drop:['thoi-gian']},
  touch:false,gateMs:380,scenes:[
    {...scene('bia',c=>html`<div class="poster">
      <div class="cover-crest"><span>${c.names.first.trim().split(/\s+/).at(-1).slice(0,1)}</span><i>&amp;</i><span>${c.names.second.trim().split(/\s+/).at(-1).slice(0,1)}</span></div>
      <small>${c.announce?'Thiệp báo hỷ':c.texts.bia||'Thiệp mời thành hôn'}</small>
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
    scene('chuyen',c=>html`<div class="dy-story">${fan()}<h2>Chuyện đôi mình</h2><ol>${c.story.map(s=>html`<li>${s.date?html`<small>${s.date}</small>`:''}${s.title?html`<h3>${s.title}</h3>`:''}${s.text?html`<p>${s.text}</p>`:''}</li>`)}</ol></div>`,['story'],c=>c.story.length),
    scene('thoi-gian',acts,['when','where','map','countdown'],c=>c.events.length),
    {id:'album',kind:'content',provides:['album'],render:album,mount:hangPhotos,when:c=>curate(c).album.length},
    {...scene('xac-nhan',c=>html`<div class="rsvp-grid"><div class="place-wrap"><div class="place"><small>Kính mời</small><div class="place-name">${c.guest('Quý khách')}</div></div></div>
      <div class="reply"><h2>Hồi âm</h2>
      ${rsvpForm(c,{eventLabel:e=>{
        const d=parts(e.date);
        return d && e.date.includes('T')?html`<time>${d.h}:${d.mi}</time>${e.title}`:e.title;
      }})}</div></div>`,['rsvp'],c=>c.has('rsvp')),mount:placeCard},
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

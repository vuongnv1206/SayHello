import { html, br, parts, mapUrl, qrUrl, wishForm, wishList, reveal, ambient, calendar, countdown } from '@sayhello/engine';
import original from '../vip.js';
import { cacLe, buoiMoi, chiaAnh, gocCung, gioPhut } from '../theme.js';

function bindFilmstrip(stage, strip, ctx) {
  let visible = false, paused = false, resumeTimer = 0, raf = 0, last = 0, carry = 0, loopWidth = 0, suppressUntil = 0, activeDomIdx = -1;
  const originals = stage ? [...stage.children] : [];
  const n = originals.length;
  const loopable = !ctx.reduced && n >= 2;
  if (loopable) {
    const cloneItem = src => {
      const c = src.cloneNode(true);
      c.dataset.clone = '1';
      c.setAttribute('aria-hidden', 'true');
      return c;
    };
    stage.prepend(...originals.map(cloneItem));
    stage.append(...originals.map(cloneItem));
    stage.style.scrollBehavior = 'auto';
    stage.style.scrollSnapType = 'none';
  }
  const allSlides = stage ? [...stage.children] : [];
  const measureLoop = () => { loopWidth = loopable && originals[0] && allSlides[0] ? originals[0].offsetLeft - allSlides[0].offsetLeft : 0; };
  const wrapScroll = () => {
    if (!loopable || loopWidth <= 10 || stage.classList.contains('dragging')) return false;
    if (stage.scrollLeft >= loopWidth * 2) { stage.scrollLeft -= loopWidth; return true; }
    if (stage.scrollLeft < loopWidth * 0.4) { stage.scrollLeft += loopWidth; return true; }
    return false;
  };
  const stopAuto = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const tick = now => {
    raf = requestAnimationFrame(tick);
    if (!last) last = now;
    const dt = Math.min(2.2, (now - last) / 16.667 || 1);
    last = now;
    if (ctx.reduced || !visible || paused || document.hidden || document.querySelector('dialog.sh-xem[open]')) return;
    if (loopable && loopWidth > 10) {
      carry += 0.45 * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        stage.scrollLeft += step;
        wrapScroll();
      }
    }
  };
  const startAuto = () => {
    if (ctx.reduced || !visible || paused || n < 2 || raf || typeof requestAnimationFrame !== 'function') return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    paused = true;
    clearTimeout(resumeTimer);
    if (!ctx.reduced) resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 2600);
  };
  const dragEl = el => {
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
      if (drag.moved) {
        let nextLeft = drag.startLeft - dx;
        if (el === stage && loopable && loopWidth > 10) {
          if (nextLeft >= loopWidth * 2) { drag.startLeft -= loopWidth; nextLeft -= loopWidth; }
          else if (nextLeft < loopWidth * 0.4) { drag.startLeft += loopWidth; nextLeft += loopWidth; }
        }
        el.scrollLeft = nextLeft;
      }
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved } = drag;
      drag = null;
      el.classList.remove('dragging');
      if (moved) suppressUntil = performance.now() + 360;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('click', e => {
      if (e.detail && performance.now() < suppressUntil) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  };
  dragEl(stage);
  dragEl(strip);
  stage.addEventListener('mouseenter', () => { paused = true; clearTimeout(resumeTimer); });
  stage.addEventListener('mouseleave', () => {
    if (!ctx.reduced) { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 1200); }
  });
  ctx.on?.('motion', ({ motion }) => { if (motion === 'lite') { paused = true; stopAuto(); } });
  return {
    allSlides, n, loopable, pause, measureLoop, wrapScroll,
    setVisible(fn) {
      if (globalThis.IntersectionObserver) {
        new IntersectionObserver(es => {
          visible = es[0].isIntersecting;
          if (visible) { measureLoop(); startAuto(); }
          else stopAuto();
        }, { threshold: 0.25 }).observe(stage);
      }
      window.addEventListener('resize', measureLoop, { passive: true });
      let rafScroll = 0;
      stage.addEventListener('scroll', () => {
        if (rafScroll) return;
        rafScroll = requestAnimationFrame(() => { rafScroll = 0; wrapScroll(); fn(); });
      }, { passive: true });
    },
    syncClasses(domIdx) {
      if (domIdx === activeDomIdx) return;
      allSlides[activeDomIdx]?.classList.remove('is-active');
      allSlides[activeDomIdx - 1]?.classList.remove('is-prev');
      allSlides[activeDomIdx + 1]?.classList.remove('is-next');
      activeDomIdx = domIdx;
      allSlides[activeDomIdx]?.classList.add('is-active');
      allSlides[activeDomIdx - 1]?.classList.add('is-prev');
      allSlides[activeDomIdx + 1]?.classList.add('is-next');
    },
  };
}

const scenes = Object.fromEntries(original.scenes.map(scene => [scene.id, scene]));
const day = date => {
  const p = parts(date);
  return p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '';
};
const pair = ctx => html`<span>${ctx.names.first}</span> <i>&amp;</i> <span>${ctx.names.second}</span>`;
const photo = (src, alt) => src ? html`<img src="${src}" alt="${alt}" loading="lazy">` : '';
const phase = time => !time ? 'noon' : +time.split(':')[0] < 11 ? 'dawn' : +time.split(':')[0] < 15 ? 'noon' : +time.split(':')[0] < 19 ? 'dusk' : 'night';
const byTime = ctx => cacLe(ctx).sort((a,b)=>String(a.e.date).localeCompare(String(b.e.date)));
const photos = ctx => {
  const {xen,album,hero,bride,groom,thanks}=chiaAnh(ctx);
  return [...new Set([hero,...xen,...album,bride,groom,thanks].filter(Boolean))];
};

// Both the dial and the sky use the same event. Nothing here changes RSVP inputs.
function sky(ctx) {
  const venue = ctx.data.images?.venue && ctx.img('venue');
  return html`<div class="horizon" data-no-zoom aria-hidden="true">
    ${venue ? html`<img class="hills" src="${venue}" alt="">` : ''}
    <svg viewBox="0 0 360 204" fill="none" stroke="currentColor">
      <path d="M12 185a168 168 0 0 1 336 0M0 185H360" stroke-width=".75"/>
      ${Array.from({length:65},(_,i)=>html`<path transform="rotate(${180*i/64} 180 185)" d="M12 185h${i%4 ? 3 : 9}" stroke-width="${i%4 ? .55 : 1.3}"/>`)}
      <g class="sun-arm"><circle cx="348" cy="185" r="15" opacity=".45"/><circle cx="348" cy="185" r="10" fill="#fff2bf"/></g>
    </svg>
  </div>`;
}

function gate(ctx) {
  const {hero} = chiaAnh(ctx);
  const mainEvent = ctx.main || ctx.events[0];
  const hour = gioPhut(mainEvent?.date || ctx.date);
  return html`<div class="sun-cover">
    <div class="cover-head">
      <p class="label">${ctx.texts.coverTitle}</p>
      ${hour && !ctx.announce ? html`<p class="cover-hour">${hour}</p>` : ''}
    </div>
    <div class="portal">
      <svg class="astrolabe" viewBox="0 0 240 280" fill="none" aria-hidden="true">
        <path d="M22 272V120A98 98 0 0 1 218 120V272" stroke="currentColor" stroke-width=".9" stroke-opacity=".58"/>
        <path d="M32 272V120A88 88 0 0 1 208 120V272" stroke="currentColor" stroke-width=".5" stroke-opacity=".35"/>
        ${Array.from({length:13},(_,i)=>{
          const a = Math.PI + (i/12)*Math.PI;
          const x1 = (120 + 98*Math.cos(a)).toFixed(1), y1 = (120 + 98*Math.sin(a)).toFixed(1);
          const r2 = i%3===0 ? 108 : 103;
          const x2 = (120 + r2*Math.cos(a)).toFixed(1), y2 = (120 + r2*Math.sin(a)).toFixed(1);
          return html`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${i%3===0 ? 1.2 : .65}" stroke-opacity=".72"/>`;
        })}
        <circle class="sun-pin" cx="120" cy="22" r="5" fill="currentColor"/>
        <circle cx="120" cy="22" r="10" stroke="currentColor" stroke-width=".75" stroke-opacity=".42"/>
      </svg>
      ${hero ? html`<img src="${hero}" alt="${ctx.names.pair}" fetchpriority="high">` : sky(ctx)}
    </div>
    <h1>${pair(ctx)}</h1>
    ${cacLe(ctx).map(({e,i,chinh})=>html`<time data-ev="${i}"${chinh ? html` data-chinh` : ''}>${day(e.date)}</time>`)}
    <p class="cover-guest">${ctx.texts.kinhMoi} <b>${ctx.guest('Quý khách')}</b></p>
    <button data-open type="button">${ctx.texts.open}</button>
  </div>`;
}

function mountGate(el,ctx) {
  const dates = [...el.querySelectorAll('time')];
  const chosen = buoiMoi(ctx, dates);
  dates.forEach(date=>{date.hidden = date !== chosen || date.hidden;});
  el.querySelector('button').addEventListener('click', () => {
    const from = el.querySelector('.portal').getBoundingClientRect();
    const target = document.querySelector('.daylight .sun-arm circle');
    if (!ctx.reduced && target && from.width) {
      const to = target.getBoundingClientRect();
      el.style.setProperty('--disc-size',String(to.width/from.width));
      el.style.setProperty('--dx',(to.left + to.width/2 - from.left - from.width/2)+'px');
      el.style.setProperty('--dy',(to.top + to.height/2 - from.top - from.height/2)+'px');
    }
    ctx.open();
  },{once:true});
}

function timetable(ctx) {
  const list = byTime(ctx);
  return html`<div class="daylight">
    <p class="label">${ctx.texts.inviteTitle}</p>
    <h2>${pair(ctx)}</h2>
    <div class="dial">${sky(ctx)}<div class="readout" aria-live="polite"></div></div>
    <div class="hours" role="group" aria-label="Xem từng buổi lễ">
      ${list.map(({e,i,gio,le,chinh})=>html`<button data-ev="${i}"${chinh ? html` data-chinh` : ''} type="button" data-hour="${gio}" data-angle="${gocCung(e.date)}" data-title="${le}" data-venue="${e.venue || ''}" data-day="${day(e.date)}"><b>${ctx.announce ? '' : gio}</b>${le}</button>`)}
    </div>
    <div class="venues">
      ${list.map(({e,i})=>{
        const address = [e.venue,e.address].filter(Boolean).join(', ');
        const place = e.address && ctx.places.find(p=>p.address===e.address);
        const url = place?.url || (address && mapUrl({address}));
        return html`<article data-ev="${i}">
          <p>${day(e.date)}</p>${e.lunar ? html`<small>${e.lunar}</small>` : ''}
          ${!ctx.announce ? html`<h3>${e.venue || ''}</h3><p>${br(e.address || '')}</p>
          <nav>${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
            ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu lịch</a>` : ''}
            ${ctx.has('rsvp') ? html`<a href="#xac-nhan">Hồi âm</a>` : ''}</nav>` : ''}
        </article>`;
      })}
    </div>
  </div>`;
}

function mountTime(el,ctx) {
  const buttons = [...el.querySelectorAll('.hours button')].filter(b=>!b.hidden);

  const choose = button => {
    if (!button) return;
    const {hour:gio,title:le,angle,venue,day:date} = button.dataset;
    const phaseName = phase(gio);
    if(button.getAttribute('aria-pressed')==='true')return;
    document.body.dataset.light = phaseName;
    const dial = el.querySelector('.horizon');
    if (!ctx.reduced && dial.dataset.ready) {
      dial.animate([{opacity:.72},{opacity:1}], {duration:780});
    }
    dial.dataset.ready = 'true';
    document.body.style.setProperty('--sun-height',(90 - 82*Math.sin(Number(angle)*Math.PI/180))+'%');
    for(const stamp of document.querySelectorAll('[data-sundial]')) stamp.textContent = gio || '';

    document.body.style.setProperty('--sun-position', (50 + 43*Math.cos(Number(angle)*Math.PI/180))+'%');
    document.body.style.setProperty('--hour-angle', gio ? -Number(angle)+'deg' : '-90deg');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    for(const panel of el.querySelectorAll('.venues article')) {
      panel.hidden = panel.dataset.ev !== button.dataset.ev;
      if(!panel.hidden && !ctx.reduced) panel.animate([{opacity:.3,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:420});
    }
    for(const page of document.querySelectorAll('[data-solar-date]')){
      page.hidden=page.dataset.solarDate!==button.dataset.ev;
    }
    el.querySelector('.readout').textContent = ctx.announce ? le : gio || le;
    for(const spot of document.querySelectorAll('[data-rendezvous]')) {
      spot.textContent = [le,gio,date,venue].filter(Boolean).join(' · ');
    }
  };
  buttons.forEach(b=>b.onclick=()=>choose(b));
  choose(buoiMoi(ctx,buttons));
}

const lift = (el,ctx) => reveal(ctx,el.querySelectorAll('.rise,.gl-x'),{step:90});
function opening(ctx) {
  return html`<div class="dedication rise">
    <p class="label">${ctx.texts.kinhMoi}</p>
    <h2>${ctx.guest('Quý khách')}</h2>
    <p>${ctx.announce || ctx.kind==='cam-on' ? 'Cùng chia sẻ niềm vui của' : 'Đến chung vui cùng hai gia đình và'}</p>
    <h3>${pair(ctx)}</h3>
    ${ctx.announce ? html`<p>${day(ctx.date)}</p>` : ''}
  </div>`;
}
function album(ctx) {
  return html`<div class="gallery rise" data-album-layout="editorial">
    <h2>${ctx.texts.albumTitle}</h2>
    <div class="reel" tabindex="0" aria-label="Album ảnh cưới">
      ${photos(ctx).map((src,i)=>html`<figure>${photo(src,ctx.captions[ctx.album.indexOf(src)] || 'Ảnh cưới '+(i+1))}
        <figcaption>${ctx.captions[ctx.album.indexOf(src)] || ''}</figcaption></figure>`)}
    </div>
    <div class="exposure" aria-hidden="true"></div>
    <output class="photo-count" aria-live="polite"></output><div class="proofs" data-no-zoom>${photos(ctx).map((src,i)=>html`<button type="button" aria-label="Xem ảnh ${i+1}">${photo(src,'')}</button>`)}</div>
  </div>`;
}
function mountAlbum(el,ctx) {
  lift(el,ctx);
  const reel=el.querySelector('.reel'), thumbs=[...el.querySelectorAll('.proofs button')];
  if(thumbs.length<2){
    el.querySelector('.proofs').hidden=true;
    el.querySelector('.exposure').hidden=true;
    return;
  }
  const strip = el.querySelector('.proofs');
  const ctrl = bindFilmstrip(reel, strip, ctx);
  const { allSlides, n, loopable } = ctrl;
  let current=-1, currentDom=-1;
  const select = (index, domIdx = loopable ? n + index : index) => {
    if(index!==current){
      current=index;
      thumbs.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
      const active = thumbs[index];
      el.querySelector('output').textContent=(index+1)+' / '+thumbs.length;
      if(active && !strip.classList.contains('dragging')) strip.scrollTo({left:active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2,behavior:ctx.reduced?'instant':'smooth'});
      const fraction = thumbs.length > 1 ? index / (thumbs.length - 1) : 0;
      el.style.setProperty('--exposure', Math.max(0,Math.min(100,fraction*100))+'%');
    }
    currentDom = domIdx;
    ctrl.syncClasses(domIdx);
  };
  const findNearestDom = () => {
    const center = reel.scrollLeft + reel.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    allSlides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };
  const jump = (i, instant = false) => {
    const target = ((i % n) + n) % n;
    let domIdx = loopable ? n + target : target;
    if (loopable && !instant && currentDom >= 0) {
      const cands = [target, n + target, 2 * n + target];
      domIdx = cands.reduce((b, c) => Math.abs(c - currentDom) < Math.abs(b - currentDom) ? c : b, cands[1]);
    }
    const fig = allSlides[domIdx];
    const left = fig.offsetLeft - (reel.clientWidth - fig.offsetWidth) / 2;
    reel.scrollTo({left:Math.max(0, left),behavior:ctx.reduced || instant?'instant':'smooth'});
    select(target, domIdx);
  };
  ctrl.measureLoop();
  ctrl.setVisible(() => { const b = findNearestDom(); select(b % n, b); });
  thumbs.forEach((btn,i)=>btn.onclick=()=>{ ctrl.pause(); jump(i); });
  reel.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    ctrl.pause();
    const i=thumbs.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
    jump(i+(e.key==='ArrowRight'?1:-1));
  });
  jump(0, true);
}
function closing(ctx) {
  return html`<div class="evening">
    ${photo(chiaAnh(ctx).thanks,ctx.names.pair)}
    <div class="rise"><h2>${ctx.texts.thanksTitle}</h2>
    <p>${ctx.texts.thanksCustom || ctx.texts.thanks || 'Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi.'}</p>
    <div class="last-light" aria-hidden="true"><i></i></div>
    <h3>${pair(ctx)}</h3>
    ${!ctx.kind ? html`<p data-rendezvous></p>` : ''}</div>
  </div>`;
}

function gifts(ctx) {
  return html`<div class="gl-khoi rise">
    <h2>${ctx.texts.giftTitle}</h2>
    <div class="gift-fold">${ctx.accounts.map(a=>{
      const qr=qrUrl(a,'Mung cuoi');
      return html`<details class="sun-gift" name="sun-gift">
        <summary><span>${a.who || a.name || a.bank}</span><small>${a.bank || ''}</small></summary>
        <div class="bank-letter">
          ${qr ? html`<div data-qr-panel><img data-sh="qr" width="210" height="210" loading="lazy" src="${qr}" alt="Mã QR của ${a.name || a.who}"><p role="status" hidden>Chưa tải được mã QR.</p></div>` : ''}
          <div class="pay-bank"><p>${a.name}</p><strong>${a.number}</strong>
            ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
          </div>
        </div>
      </details>`;
    })}</div>
  </div>`;
}
function wishes(ctx) {
  return html`<div class="guest-leaf gl-khoi">
    <header class="rise"><span data-sundial aria-hidden="true"></span><h2>${ctx.texts.wishTitle}</h2></header>
    <div class="gl-so-chuc gl-x">${wishList(ctx)}</div>
    <div class="gl-to gl-x">${wishForm(ctx)}</div>
  </div>`;
}

const replace = (id,render,mount=lift) => ({...scenes[id],render,mount});
export default {
  ...original, id:'gio-lanh-nhat-quang', name:'Giờ Lành VIP · Nhật Quang',
  tagline:'Cung mặt trời theo từng buổi lễ, từ lời mời đến lời hẹn cuối.', fonts:'', gateMs:1120, moment:{...original.moment,id:'solar-arc',durationMs:1120},
  scenes:[
    replace('bia',gate,mountGate),
    replace('thoi-gian',timetable,mountTime),
    replace('mo-dau',opening,(el,ctx)=>{
      lift(el,ctx);
      ambient(ctx,{shape:'canh',colors:['#e3a068','#f0c189'],count:16,size:.95});
    }),
    scenes['hai-nguoi'],
    {id:'anh-chung',kind:'content',provides:[],label:'Ảnh đôi',
      when:ctx=>chiaAnh(ctx).album.length>=2,
      render:ctx=>{
        const [src]=chiaAnh(ctx).album;
        const caption=ctx.captions[ctx.album.indexOf(src)];
        return html`<figure class="day-portrait">${photo(src,caption || ctx.names.pair)}
          ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
      }},
    {...replace('album-cuoi',album,mountAlbum),when:ctx=>photos(ctx).length>0},
    replace('lich-cuoi',ctx=>html`<div class="almanac rise">
      ${byTime(ctx).map(({e,i,le,gio})=>html`<div data-solar-date="${i}" hidden>
        <h2>${le}</h2><p>${gio ? gio+" · " : ""}${day(e.date)}</p>
        ${calendar(ctx,{date:e.date})}${countdown({...ctx,date:e.date},{done:ctx.texts.cdDone})}
      </div>`)}
    </div>`),
    {...scenes['xac-nhan'],render:ctx=>html`<a class="appointment" href="#thoi-gian" data-rendezvous></a>${scenes['xac-nhan'].render(ctx)}`},
    replace('mung-cuoi',gifts),{...scenes['loi-chuc'],render:wishes},
    replace('cam-on',closing)
  ]
};

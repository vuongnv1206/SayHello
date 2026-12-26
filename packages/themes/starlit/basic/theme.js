import { familyDetails } from '@sayhello/engine';
import {
  defineTheme, html, br, parts, countdown, calendar, gcalUrl, icsUrl, mapUrl, reveal, bindScratch,
} from '@sayhello/engine';
import {
  bindCoverPull, contacts, mountPaperChoice, paperChoice,
  ngayDu, gioCua, renderRsvpBlock, renderGiftBlock, renderGuestbookBlock, CARD_VARIANTS,
} from '../../../standard-kit/src/helpers.js';
import {
  buildConstellation, drawPane, drawSky, drawDome, drawMoon, drawSpill, drawSwags,
} from './night.js';

import {photographs as photosOf} from '../../../standard-kit/src/paper-invitation.js';
export {photosOf};

function calendarEvent(c, ev) {
  return {
    title: c.names.pair + ' · ' + (ev.title || 'Lễ cưới'),
    date: ev.date,
    place: [ev.venue, ev.address].filter(Boolean).join(', '),
  };
}

function constellationSvg(first, second) {
  const model = buildConstellation(first, second);
  return html`<svg class="sl-cst-svg" viewBox="${model.viewBox}" style="--cst-ar:${model.ratio}" data-cst="${model.code}" aria-hidden="true">
    <defs>
      <radialGradient id="sl-cs-glow">
        <stop offset="0%" stop-color="currentColor" stop-opacity=".75"/>
        <stop offset="45%" stop-color="currentColor" stop-opacity=".18"/>
        <stop offset="100%" stop-color="currentColor" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g class="sl-cst-g">
      ${model.dust.map(d => html`<g class="sl-cs-star" style="--d:${d.d}s"><circle class="sl-cs-dust" cx="${d.x.toFixed(2)}" cy="${d.y.toFixed(2)}" r=".07"/></g>`)}
      ${model.segs.map(([u, v]) => html`<path class="sl-cs-l" pathLength="1" style="--d:${(Math.max(u.d, v.d) + 0.06).toFixed(2)}s" d="M${u.x.toFixed(2)} ${u.y.toFixed(2)} L${v.x.toFixed(2)} ${v.y.toFixed(2)}"/>`)}
      ${model.stars.map(s => {
        const r = s.sep ? 0.2 : (s.big ? 0.21 : 0.15) + s.h * 0.06;
        return html`<g class="sl-cs-star" style="--d:${s.d}s">
          <circle class="sl-cs-h" cx="${s.x.toFixed(2)}" cy="${s.y.toFixed(2)}" r="${(r * 4.4).toFixed(2)}"/>
          <circle class="sl-cs-c" cx="${s.x.toFixed(2)}" cy="${s.y.toFixed(2)}" r="${r.toFixed(2)}"/>
        </g>`;
      })}
    </g>
  </svg>`;
}

function cover(c) {
  return html`<div class="sl-intro">
    <i class="sl-intro-sky" aria-hidden="true"></i>
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs><filter id="sl-cloth" x="-5%" y="-5%" width="110%" height="115%" color-interpolation-filters="sRGB">
        <feTurbulence baseFrequency=".012 .0035" type="fractalNoise" seed="11" numOctaves="2" result="grain"/>
        <feFlood flood-color="white"/>
        <feDiffuseLighting surfaceScale="0"><fePointLight x="180" y="600" z="150"/></feDiffuseLighting>
        <feComponentTransfer result="falloff">
          <feFuncR type="gamma" exponent="5"/><feFuncG type="gamma" exponent="5"/>
        </feComponentTransfer>
        <feComposite operator="arithmetic" in="grain" in2="falloff" k1="1" k3="-.5" k4=".5" result="warp"/>
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="22" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs>
    </svg>
    <div class="sl-intro-veil" aria-hidden="true">
      <canvas class="sl-veil-cv" width="420" height="720"></canvas>
      <i class="sl-veil-fold"></i>
    </div>
    <div class="sl-intro-const" aria-hidden="true">
      <div class="sl-cst-body">
        <i class="sl-star-glow"></i>
        ${constellationSvg(c.names.first, c.names.second)}
      </div>
    </div>
    <p class="sl-intro-hint">một đêm đáng nhớ</p>
    <button type="button" class="sl-intro-open" data-open data-ritual aria-label="Kéo lên hoặc chạm để mở màn đêm">
      <span class="sl-intro-guide">Chạm hoặc kéo lên để mở màn đêm</span>
    </button>
    <button type="button" class="sl-intro-skip" data-skip>Bỏ qua</button>
    <div class="sl-intro-quick">
      <button type="button" data-go="su-kien">Lịch &amp; địa điểm</button>
      ${c.has('rsvp') ? html`<button type="button" data-go="rsvp">Hồi âm</button>` : ''}
    </div>
  </div>`;
}

function mountCover(el, c) {
  const intro = el.querySelector('.sl-intro');
  const veil = el.querySelector('.sl-intro-veil');
  const cstBody = el.querySelector('.sl-cst-body');
  const openBtn = el.querySelector('[data-open]');
  const veilCv = el.querySelector('.sl-veil-cv');
  const hostEl = document.documentElement;

  // Build fixed procedural star sky once on mount.
  let skyBox = document.querySelector('.sl-night');
  if (!skyBox && !c.reduced && !c.effectsOff) {
    skyBox = document.createElement('div');
    skyBox.className = 'sl-night';
    skyBox.setAttribute('aria-hidden', 'true');
    skyBox.innerHTML = '<canvas class="sl-sky-far"></canvas><canvas class="sl-sky-near"></canvas>';
    document.body.prepend(skyBox);
    const paintSky = () => {
      if (c.effectsOff || c.reduced || !skyBox.isConnected) return;
      try { drawSky(skyBox, hostEl); } catch {}
    };
    setTimeout(paintSky, 100);
    let resizeT = 0;
    const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(paintSky, 240); };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      skyBox.style.setProperty('--sky-p', (window.scrollY / max).toFixed(4));
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    c.on('effects', ({ on }) => { if (skyBox) skyBox.hidden = !on; if (on) paintSky(); });
  }

  if (veilCv && !c.reduced) {
    const paintVeil = () => {
      if (c.opened || c.effectsOff || c.reduced || !veilCv.clientWidth || !veilCv.clientHeight) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / Math.max(veilCv.clientWidth, veilCv.clientHeight));
      const width = Math.round(veilCv.clientWidth * scale);
      const height = Math.round(veilCv.clientHeight * scale);
      if (veilCv.width === width && veilCv.height === height && veilCv.dataset.painted) return;
      veilCv.width = width;
      veilCv.height = height;
      try {
        drawPane(veilCv, hostEl, { ang: -52, wid: 0.36, gain: 0.72, per: 340, seed: 13, big: 4, scale });
        veilCv.dataset.painted = '1';
      } catch {}
    };
    paintVeil();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(paintVeil) : null;
    observer?.observe(veilCv);
    c.on('effects', ({on}) => { if (on) paintVeil(); });
    c.on('open', () => observer?.disconnect());
  }

  // Keep the texture static on touch devices to avoid re-rasterizing the entire curtain.
  if (veil && openBtn && !(navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2)) {
    const light = el.querySelector('fePointLight');
    openBtn.addEventListener('pointerdown', e => {
      if (!light || c.reduced || c.effectsOff) return;
      light.setAttribute('x', Math.round(e.clientX - veil.getBoundingClientRect().left));
      light.setAttribute('y', veil.offsetHeight - 6);
      veil.classList.add('sl-cloth');
    });
    openBtn.addEventListener('pointercancel', () => veil.classList.remove('sl-cloth'));
  }

  const aimConstellation = () => {
    if (c.reduced || !cstBody) return null;
    const target = document.querySelector('.sl-hero-names');
    if (!target) return null;
    const b = target.getBoundingClientRect();
    const svg = cstBody.querySelector('.sl-cst-svg') || cstBody;
    const sr = svg.getBoundingClientRect();
    const br = cstBody.getBoundingClientRect();
    if (!b.width || !sr.width || b.bottom < 0 || b.top > window.innerHeight) return null;
    const sx = cstBody.offsetLeft + cstBody.offsetWidth / 2 + (sr.left + sr.width / 2 - br.left - br.width / 2);
    const sy = cstBody.offsetTop + cstBody.offsetHeight / 2 + (sr.top + sr.height / 2 - br.top - br.height / 2);
    const s = Math.max(0.18, Math.min(1.4, Math.min(b.height * 1.15 / sr.height, b.width * 1.05 / sr.width)));
    cstBody.style.setProperty('--fx', `${(b.left + b.width / 2 - sx).toFixed(1)}px`);
    cstBody.style.setProperty('--fy', `${(b.top + b.height / 2 - sy).toFixed(1)}px`);
    cstBody.style.setProperty('--fs', s.toFixed(3));
    cstBody.classList.add('is-aimed');
    return target;
  };

  let done = false;
  const finishOpen = instant => {
    if (done) return;
    done = true;
    const target = document.querySelector('.sl-hero-names');
    if (instant || c.reduced) {
      el.hidden = true;
      target?.classList.add('is-landed');
      c.open();
      return;
    }
    const aimed = aimConstellation();
    intro.classList.add('is-commit');
    intro.style.setProperty('--wk-open', '1');
    setTimeout(() => {
      aimed?.classList.add('is-landed');
      el.hidden = true;
      c.open();
    }, 940);
  };

  if (openBtn && intro) {
    bindCoverPull(
      openBtn,
      c,
      p => {
        intro.style.setProperty('--wk-open', p.toFixed(4));
        intro.classList.add('is-grab');
      },
      () => finishOpen(false),
      {
        reset: () => {
          veil?.classList.remove('sl-cloth');
          intro.classList.remove('is-grab');
          intro.style.setProperty('--wk-open', '0');
        },
      },
    );
  }

  el.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button === openBtn || c.opened) return;
    finishOpen(true);
    const target = button.dataset.go && c.scene(button.dataset.go);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant' });
    }
  });
  c.on('open', ({ instant }) => {
    if (instant) {
      el.hidden = true;
      document.querySelector('.sl-hero-names')?.classList.add('is-landed');
    }
  });
}

function introduction(c) {
  const { hero, album } = photosOf(c);
  const p = c.main ? parts(c.main.date) : null;
  const full1 = c.data.order === 'bride-first' ? (c.data.bride?.full || '') : (c.data.groom?.full || '');
  const full2 = c.data.order === 'bride-first' ? (c.data.groom?.full || '') : (c.data.bride?.full || '');
  const showFull = full1 || full2;
  return html`<div class="sl-hero">
    <canvas class="sl-hero-dome" aria-hidden="true"></canvas>
    <button type="button" class="sl-hero-moon" aria-label="Dấu ấn mặt trăng ngày cưới">
      <canvas class="sl-moon-cv" width="80" height="80" aria-hidden="true"></canvas>
      <span class="sl-moon-ring" aria-hidden="true">✦</span>
    </button>
    <p class="sl-hero-label">Wedding Invitation</p>
    <p class="sl-hero-greeting">${c.invitation?.greeting||'Thân mời'} <span class="sl-greet-name">${c.guest('bạn')}</span> đến chung vui dưới bầu trời đêm</p>
    <h1 class="sl-hero-names"><span>${c.names.first}</span><em class="sl-amp">&amp;</em><span>${c.names.second}</span></h1>
    ${showFull ? html`<p class="sl-hero-full">${[full1, full2].filter(Boolean).join(' · ')}</p>` : ''}
    ${p ? html`<p class="sl-hero-date">${ngayDu(p)}${c.main?.lunar ? html`<span class="sl-hero-lunar">${c.main.lunar}</span>` : ''}</p>` : ''}
    ${hero ? html`<figure class="sl-hero-frame" data-no-zoom>
      <img class="sl-hero-photo" src="${hero}" alt="${c.names.pair}" width="900" height="1200" fetchpriority="high">
    </figure>` : ''}
    ${c.has('countdown') && c.main ? html`<div class="sl-cd-wrap">${countdown(c, { date: c.main.date })}</div>` : ''}
    <nav class="sl-hero-nav" aria-label="Lối tắt">
      <button type="button" data-go="su-kien">Lịch &amp; địa điểm</button>
      ${c.has('album') && album.length ? html`<button type="button" data-go="album">Album</button>` : ''}
      ${c.has('rsvp') ? html`<button type="button" data-go="rsvp">Hồi âm</button>` : ''}
    </nav>
  </div>`;
}

function mountIntro(el, c) {
  const hostEl = document.documentElement;
  const domeCv = el.querySelector('.sl-hero-dome');
  const moonCv = el.querySelector('.sl-moon-cv');
  const heroImg = el.querySelector('.sl-hero-photo');
  if (domeCv && !c.reduced) requestAnimationFrame(() => { try { drawDome(domeCv, c.main?.date, hostEl); } catch {} });
  if (moonCv) { try { drawMoon(moonCv, c.main?.date, 42); } catch {} }
  if (heroImg && !c.reduced) drawSpill(heroImg.closest('.sl-hero-frame'), heroImg);

  el.addEventListener('click', e => {
    const btn = e.target.closest('button[data-go]');
    if (!btn) return;
    const target = c.scene(btn.dataset.go);
    target?.scrollIntoView({ behavior: c.reduced ? 'instant' : 'smooth' });
  });

  const moonBtn = el.querySelector('.sl-hero-moon');
  if (moonBtn) {
    moonBtn.addEventListener('click', () => {
      if (moonBtn.querySelector('.sl-moon-echo')) return;
      const chip = document.createElement('span');
      chip.className = 'sl-moon-echo';
      const who = el.querySelector('.sl-greet-name')?.textContent?.trim() || 'bạn';
      chip.textContent = `✦ cho ${who}`;
      moonBtn.append(chip);
    });
  }

  c.on('open', () => {
    if (c.reduced || c.effectsOff) return;
    c.lib('scroll').then(({ gsap, ScrollTrigger }) => {
      if (!gsap || c.reduced || c.effectsOff) return;
      const dome = el.querySelector('.sl-hero-dome');
      if (dome) gsap.fromTo(dome, { autoAlpha: 0, scale: 0.965 }, { autoAlpha: 0.58, scale: 1, duration: 2.2, ease: 'power2.out' });
      const tlEl = document.querySelector('.sl-timeline');
      if (tlEl && ScrollTrigger) {
        gsap.fromTo(tlEl, { '--trail': 0 }, {
          '--trail': 1,
          ease: 'none',
          scrollTrigger: { trigger: tlEl, start: 'top 72%', end: 'bottom 62%', scrub: 0.6 },
        });
      }
      const items = [...document.querySelectorAll('.sl-photo')];
      if (items.length && ScrollTrigger) {
        ScrollTrigger.batch(items, {
          start: 'top 90%',
          once: true,
          onEnter: els => els.forEach((item, i) => {
            gsap.fromTo(item,
              { autoAlpha: 0, y: 24, filter: 'brightness(.45)' },
              { autoAlpha: 1, y: 0, filter: 'brightness(1)', duration: 0.9, ease: 'power3.out', delay: i * 0.1, clearProps: 'filter,transform' });
          }),
        });
      }
    }).catch(() => {});
  });
}

function memories(c) {
  return html`<div class="sl-wrap">
    <button type="button" class="sl-eyebrow sl-story-egg">Câu chuyện dưới sao</button>
    <h2>Chuyện đôi mình</h2>
    <ol class="sl-timeline">
      ${c.story.map(s => html`<li class="sl-tl-item">
        ${s.date ? html`<span class="sl-tl-date">${s.date}</span>` : ''}
        <h3>${s.title}</h3>
        ${s.text ? html`<p>${br(s.text)}</p>` : ''}
      </li>`)}
    </ol>
    <p class="sl-story-echo" hidden></p>
  </div>`;
}

function mountStory(el, c) {
  const egg = el.querySelector('.sl-story-egg');
  if (!egg) return;
  egg.addEventListener('click', () => {
    const echo = el.querySelector('.sl-story-echo');
    if (!c.reduced && !c.effectsOff && !el.querySelector('.sl-meteor')) {
      const m = document.createElement('i');
      m.className = 'sl-meteor';
      m.setAttribute('aria-hidden', 'true');
      el.append(m);
    }
    if (echo) {
      echo.hidden = false;
      const who = document.querySelector('.sl-greet-name')?.textContent?.trim() || 'bạn';
      echo.textContent = `Cảm ơn ${who} đã đi cùng chúng mình đến khoảnh khắc này.`;
    }
  });
}

function gallery(c) {
  const { album } = photosOf(c);
  return html`<div class="sl-wrap sl-wrap-wide" data-album-layout="editorial">
    <p class="sl-eyebrow">Khoảnh khắc</p>
    <h2>Đèn sao ký ức</h2>
    <div class="sl-gallery-stage">
      <div class="sl-photo-grid">
        ${album.map((p, i) => html`<figure class="sl-photo">
          <div class="sl-photo-frame"><img src="${p.src}" alt="${p.caption || `Ảnh cưới ${i + 1}`}" loading="lazy" width="900" height="1125"></div>
          ${p.caption ? html`<figcaption>${p.caption}</figcaption>` : ''}
        </figure>`)}
      </div>
    </div>
  </div>`;
}

function mountGallery(el, c) {
  const grid = el.querySelector('.sl-photo-grid');
  if (!grid) return;
  grid.querySelectorAll('.sl-photo').forEach(fig => {
    const img = fig.querySelector('img');
    if (img && !c.reduced) drawSpill(fig, img);
  });
  requestAnimationFrame(() => drawSwags(grid));
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => drawSwags(grid));
    ro.observe(grid);
  }
}

function familiesMarkup(c) {
  const fams = c.families || [];
  if (!fams.length) return '';
  return html`<div class="sl-families">
    ${fams.slice(0, 2).map((f, i) => html`<div class="sl-fam-card">
      <p class="sl-fam-label">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
      ${f.father ? html`<p>Ông <strong>${f.father}</strong></p>` : ''}
      ${f.mother ? html`<p>Bà <strong>${f.mother}</strong></p>` : ''}
      ${familyDetails(f)}${f.address ? html`<p class="sl-fam-addr">${br(f.address)}</p>` : ''}
    </div>`)}
  </div>`;
}

function schedule(c) {
  const evs = c.events || [];
  const rows = String(c.data.program || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split('|').map(x => x.trim()));
  const tips = String(c.data.tips || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split('|').map(x => x.trim()));
  return html`<div class="sl-wrap">
    <p class="sl-eyebrow">Thời gian &amp; chương trình</p>
    <h2>Ngày chung đôi</h2>
    ${familiesMarkup(c)}
    ${c.has('calendar') && c.main ? html`<div class="sl-cal">${calendar(c, { date: c.main.date })}</div>` : ''}
    ${evs.length ? html`<div class="sl-events">
      ${evs.map((ev, i) => html`<article class="sl-event" data-ev="${i}">
        <h3>${ev.title || 'Lễ cưới'}</h3>
        <p class="sl-ev-time">${gioCua(ev.date)}${ev.date ? ` · ${ngayDu(parts(ev.date))}` : ''}</p>
        ${ev.lunar ? html`<p class="sl-ev-lunar">${ev.lunar}</p>` : ''}
        ${ev.venue ? html`<p class="sl-ev-venue">${ev.venue}</p>` : ''}
        ${ev.address ? html`<p class="sl-ev-addr">${ev.address}</p>` : ''}
        <div class="sl-ev-actions">
          ${ev.venue || ev.address ? html`<a class="sl-btn-ghost" href="${mapUrl(ev)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
          ${ev.date ? html`<a class="sl-btn-ghost" href="${gcalUrl(calendarEvent(c, ev))}" target="_blank" rel="noopener">Google Calendar</a>` : ''}
          ${ev.date ? html`<a class="sl-btn-ghost" href="${icsUrl(calendarEvent(c, ev))}" download="lich-cuoi.ics">Tải lịch .ics</a>` : ''}
        </div>
      </article>`)}
    </div>` : ''}
    ${rows.length ? html`<div class="sl-program">
      <h3>Lịch trình dự kiến</h3>
      <ol>${rows.map(([time, title, desc]) => html`<li>
        <span class="sl-prog-t">${time || ''}</span>
        <div><strong>${title || ''}</strong>${desc ? html`<p>${desc}</p>` : ''}</div>
      </li>`)}</ol>
    </div>` : ''}
    ${tips.length ? html`<dl class="sl-tips">
      ${tips.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
    </dl>` : ''}
  </div>`;
}

function note(c) {
  return html`<div class="sl-wrap">
    <p class="sl-eyebrow">Lời nhắn nhỏ</p>
    <h2>Gửi riêng bạn</h2>
    <div class="sl-scratch-card">
      <div class="sl-scratch-body"><p>${br(c.data.privateNote)}</p></div>
      <canvas class="sl-scratch-cover" width="480" height="240" aria-hidden="true"></canvas>
      <button type="button" class="sl-scratch-open">Mở ngay</button>
    </div>
  </div>`;
}

function mountNote(el, c) {
  const card = el.querySelector('.sl-scratch-card');
  const cv = el.querySelector('.sl-scratch-cover');
  const btn = el.querySelector('.sl-scratch-open');
  if (!card || !cv) return;
  const revealNote = () => {
    card.classList.add('is-revealed');
    btn.hidden = true;
    cv.hidden = true;
  };
  btn?.addEventListener('click', revealNote);
  if (c.reduced) {
    revealNote();
    return;
  }
  const g = cv.getContext('2d');
  if (!g) { revealNote(); return; }
  const cs = getComputedStyle(document.documentElement);
  drawPane(cv, document.documentElement, {
    base: [cs.getPropertyValue('--sl-sc-a').trim() || '#2e3b58', cs.getPropertyValue('--sl-sc-b').trim() || '#1b2740'],
    ang: -38, wid: 0.34, gain: 0.88, per: 220, seed: 23, big: 4,
  });
  bindScratch(cv, g, revealNote, { brush: 44, coverage: 0.6 });
}

function reply(c) {
  return html`<div class="sl-wrap">
    <p class="sl-eyebrow">Hồi âm</p>
    <h2>Xác nhận tham dự</h2>
    ${c.data.deadline ? html`<p class="sl-deadline">${c.data.deadline}</p>` : ''}
    ${paperChoice(c, 'sl')}
    ${renderRsvpBlock(c, 'sl')}
  </div>`;
}

function finale(c) {
  const { thanks } = photosOf(c);
  return html`<div class="sl-wrap sl-finale">
    <p class="sl-eyebrow">Thắp sao lưu niệm</p>
    <h2>Thắp sáng chòm sao của ${c.invitation?.guest||'bạn'}</h2>
    <div class="sl-blessing" data-sl-blessing>
      <canvas class="sl-bs-haze" width="640" height="420" aria-hidden="true"></canvas>
      <svg class="sl-bs-lines" viewBox="0 0 320 210" aria-hidden="true">
        <path pathLength="1" d="M52 134 L108 62 L160 105 L218 52 L268 122 L206 164 L112 162 Z"/>
        ${[[52,134],[108,62],[218,52],[268,122],[206,164]].map(([x,y],i)=>html`<circle cx="${x}" cy="${y}" r="4" style="--lag:${i*165}ms"/>`)}
      </svg>
      <button type="button" class="sl-bs-seal" aria-label="Nhấn giữ để thắp sáng chòm sao">
        <svg class="sl-bs-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="sl-bs-track" cx="50" cy="50" r="44"/>
          <circle class="sl-bs-prog" cx="50" cy="50" r="44" pathLength="1"/>
        </svg>
        <span class="sl-bs-dot" aria-hidden="true">✦</span>
      </button>
      <p class="sl-bs-name">${c.guest('✦')}</p>
      <p class="sl-bs-hint">Nhấn giữ để nối sao thành tên ${c.invitation?.guest||'bạn'}</p>
      <p class="sl-bs-done" data-formal="${c.invitation && c.voice==='trang-trong'?1:0}" hidden>${c.invitation?'Chòm sao đã sáng trên bầu trời đêm.':'Chòm sao của bạn đã sáng trên bầu trời đêm của chúng mình.'}</p>
      <button type="button" class="sl-bs-instant">Thắp sáng ngay</button>
    </div>
    ${thanks ? html`<figure class="sl-thanks-photo" data-no-zoom>
      <img src="${thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680">
    </figure>` : ''}
    <p class="sl-thanks-text">${br(c.texts.thanksCustom || 'Cảm ơn bạn đã đến chung vui và làm bầu trời đêm thêm rực rỡ.')}</p>
    <p class="sl-sign">${c.names.pair}</p>
    ${contacts(c, 'sl')}
    <svg class="sl-ridges" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#263450" d="M0 54 104 16 193 79 280 48 401 98 536 55 659 98 834 34 970 87 1075 22 1200 65V180H0Z"/>
      <path fill="#142037" d="M0 28 163 83 240 69 450 137 644 93 771 125 944 66 1010 84 1200 23V180H0Z"/>
      <path fill="#090f20" d="M0 84 156 113 296 97 497 151 715 126 815 142 940 104 1053 116 1200 63V180H0Z"/>
    </svg>
  </div><div class="sl-horizon" aria-hidden="true"></div>`;
}

function mountFinale(el, c) {
  const bless = el.querySelector('[data-sl-blessing]');
  if (!bless) return;
  const hz = bless.querySelector('.sl-bs-haze');
  if (hz && !c.reduced) { try { drawPane(hz, document.documentElement, { ang: -32, wid: 0.3, gain: 0.95, per: 330, scale: 2, seed: 41 }); } catch {} }
  const seal = bless.querySelector('.sl-bs-seal');
  const hint = bless.querySelector('.sl-bs-hint');
  const doneEl = bless.querySelector('.sl-bs-done');
  const instant = bless.querySelector('.sl-bs-instant');
  const ignite = () => {
    if (bless.classList.contains('is-sealed')) return;
    bless.classList.add('is-sealed');
    const anchor = bless.querySelector('.sl-bs-dot');
    const name = bless.querySelector('.sl-bs-name')?.textContent.trim();
    if (anchor && name) {
      const letters = Array.from(name.normalize('NFC'));
      anchor.textContent = letters.length <= 4 ? name : letters[0];
    }
    const who = bless.querySelector('.sl-bs-name')?.textContent?.trim();
    if (doneEl) {
      doneEl.textContent = doneEl.dataset.formal === '1'
        ? 'Chòm sao đã sáng trên bầu trời đêm. Xin trân trọng cảm ơn!'
        : who && who !== '✦'
        ? `${who}, chòm sao của bạn đã sáng trên bầu trời đêm của chúng mình.`
        : 'Trên bầu trời đêm này, luôn có một ngôi sao dành cho bạn.';
      doneEl.hidden = false;
    }
    if (hint) hint.hidden = true;
    if (instant) instant.hidden = true;
  };
  let timer = 0;
  const cancel = () => { clearTimeout(timer); bless.classList.remove('is-holding'); };
  if (seal) {
    seal.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || bless.classList.contains('is-sealed')) return;
      if (c.reduced) { ignite(); return; }
      bless.classList.add('is-holding');
      timer = setTimeout(ignite, 900);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) seal.addEventListener(ev, cancel);
    window.addEventListener('blur', cancel);
    seal.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ignite(); } });
  }
  instant?.addEventListener('click', ignite);
}

export default defineTheme({
  id: 'starlit',
  name: 'Starlit · Đêm Sao',
  version: '1.0.0',
  tier: 'basic',
  layout: 'scroll',
  category: 'hien-dai',
  voice: 'trang-trong',
  tagline: 'Màn đêm kéo lên lộ chòm sao tên đôi, đèn sao ký ức và thắp sao tên khách.',
  gateMs: 0,
  decorations: ['touch'],
  touch: { mode: 'dust', shape: 'tron', colors: ['#d4b483', '#ede8dd', '#b7c8bb'] },
  moment: { id: 'curtain-night', verbLabel: 'Mở màn đêm', durationMs: 940 },
  fonts: [
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500;600&display=swap',
  ],
  topics: [
    { id: 'midnight', name: 'Đêm sao', themeColor: '#101b30', swatch: ['#101b30', '#1a2740', '#d4b483'] },
    { id: 'wine-night', name: 'Rượu vang đêm', themeColor: '#221219', swatch: ['#221219', '#2e1a23', '#d69a8a'] },
    { id: 'pine-night', name: 'Rừng thông đêm', themeColor: '#0f1d18', swatch: ['#0f1d18', '#182a23', '#b7c8bb'] },
    { id: 'ember-night', name: 'Than ấm', themeColor: '#1b1713', swatch: ['#1b1713', '#27221c', '#d8a05f'] },
  ],
  features: { album: 'optional', story: 'optional', countdown: 'optional', gift: 'optional', guestbook: 'optional', map: 'optional' },
  ...CARD_VARIANTS,
  scenes: [
    { id: 'bia', kind: 'gate', render: cover, mount: mountCover },
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['countdown'], render: introduction, mount: mountIntro,
      motion: { standard(el, c) { reveal(c, '.sl-tl-item, .sl-event, .sl-fam-card, .sl-program li, .sl-tips div', { step: 70 }); } },
    },
    { id: 'chuyen', label: 'Chuyện đôi mình', provides: ['story'], when: c => c.story.length > 0, render: memories, mount: mountStory },
    { id: 'album', label: 'Ảnh cưới', provides: ['album'], when: c => photosOf(c).album.length > 0, render: gallery, mount: mountGallery },
    { id: 'su-kien', label: 'Lịch cưới', provides: ['when', 'where', 'map'], render: schedule },
    { id: 'loi-nhan', label: 'Lời nhắn', when: c => Boolean(c.data.privateNote), render: note, mount: mountNote },
    { id: 'rsvp', label: 'Xác nhận tham dự', provides: ['rsvp'], when: c => c.has('rsvp'), render: reply, mount: mountPaperChoice },
    { id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: c => c.has('gift'), render: c => html`<div class="sl-wrap"><p class="sl-eyebrow">Mừng cưới</p><h2>Gửi trao chúc phúc</h2>${renderGiftBlock(c, 'sl')}</div>` },
    { id: 'luu-but', label: 'Sổ lời chúc', provides: ['guestbook'], when: c => c.has('guestbook'), render: c => html`<div class="sl-wrap"><p class="sl-eyebrow">Lưu bút</p><h2>Lời chúc gửi đôi mình</h2>${renderGuestbookBlock(c, 'sl')}</div>` },
    { id: 'cam-on', kind: 'finale', label: 'Cảm ơn', render: finale, mount: mountFinale },
  ],
});

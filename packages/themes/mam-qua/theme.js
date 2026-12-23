// Mâm Quả: bìa diềm khăn điều ôm ảnh đôi, sớ kết thân đối xứng hai họ & album filmstrip.
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, mapUrl, qrUrl, parts } from '@sayhello/engine';
import { taoHat } from './hat.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : ''; };

const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh một chỗ: đầu trang, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = s => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  const groom = nhan(rieng('groom'));
  const bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  hero ||= kho.shift() || '';
  if (!thanks && kho.length) thanks = kho.pop();
  if (!thanks && !kho.length) return { hero, groom, bride, thanks: hero, album: [] };
  return { hero, groom, bride, thanks, album: hero ? [...kho, hero] : kho };
}

function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Họa tiết khắc chỉ vàng mảnh (SVG trung tính, không chèn sticker ảnh chụp) ---------- */
const diemKhan = () => html`<svg class="mq-veil" viewBox="0 0 280 56" fill="none" aria-hidden="true">
  <path d="M12 34Q76 4 140 4T268 34Q212 18 140 18T12 34Z" fill="var(--son)" stroke="var(--vang)" stroke-width="1"/>
  <path d="M36 28Q88 11 140 11T244 28" stroke="var(--vang-sang)" stroke-width=".65" stroke-dasharray="3 3" opacity=".75"/>
  <path d="M140 2v17M42 29v12M88 21v9M192 21v9M238 29v12" stroke="var(--vang)" stroke-width=".9" opacity=".82"/>
  <circle cx="140" cy="21" r="3" fill="var(--vang-sang)"/>
  <circle cx="42" cy="43" r="2.2" fill="var(--vang)"/>
  <circle cx="238" cy="43" r="2.2" fill="var(--vang)"/>
</svg>`;

const khanhKetDuyen = () => html`<div class="mq-offering" aria-hidden="true">
  <span class="mq-thread"></span>
  <div class="mq-crest">
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1">
      <path d="M32 3L59 32L32 61L5 32Z" stroke-opacity=".68"/>
      <path d="M32 9L53 32L32 55L11 32Z" stroke-opacity=".35"/>
      <path d="M14 45Q8 34 15 24Q21 34 14 45ZM50 45Q56 34 49 24Q43 34 50 45Z" stroke-opacity=".5" stroke-width=".85"/>
    </svg>
    <b>囍</b>
  </div>
  <span class="mq-thread"></span>
</div>`;

const dauMuc = (nho, to, kieu) => html`
  <header class="dau-muc">
    <p class="nho mq-r"${vao('gian-chu')}>${nho}</p>
    <div class="mq-r"${vao(kieu, 1)}><h2><span>${to}</span></h2></div>
    <div class="gach mq-r" aria-hidden="true"${vao('keo-gach', 2)}><i></i><b class="trien-hy">囍</b><i></i></div>
  </header>`;

const sau = k => html` data-sau="${k}"`;
const vao = (kieu, thu = 0) => html` data-vao="${kieu}" style="--thu:${thu}"`;
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="mq-tu">${w}</span>`);
const ten2 = ({ names: n }) => html`<span class="ten lon"><span>${tungTu(n.first)}</span> <i>&amp;</i> <span>${tungTu(n.second)}</span></span>`;
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(11, ...String(t).split(/\s+/).map(doDai)))));
const khungAnh = (src, alt, cls) => html`<figure class="khung ${cls}"><div class="long"><img src="${src}" alt="${alt}" loading="lazy"></div></figure>`;

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    thu: p?.weekday || '',
    cham: p ? `${p.d} . ${p.mo} . ${p.y}` : '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}, ${p.y}` : '',
    buoi: e?.title || 'Lễ thành hôn',
    am: e?.lunar || '',
    gio,
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);

function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

const NGHI_THUC = 620;

function bia(el, ctx) {
  const khung = el.querySelector('.mq-bia');
  const hat = taoHat(ctx);
  ctx.on('open', () => hat.nen(innerWidth > 900 ? 10 : 5));
  let timer;
  const vaoThiep = () => {
    clearTimeout(timer);
    if (!ctx.opened) ctx.open();
  };
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
  const mo = () => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (khung.classList.contains('mo')) return;
    khung.classList.add('mo');
    timer = setTimeout(vaoThiep, NGHI_THUC);
  };
  el.querySelectorAll('[data-open], .mq-portrait').forEach(nut => nut.addEventListener('click', mo));
}

function troi(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-mam-qua .sh-scene [data-sau]')].map(x => [x, +x.dataset.sau, x.closest('.khung, .mq-phan')]);
  let cho = false;
  const ve = () => {
    cho = false;
    for (const [x, k, cha] of ds) {
      if (ctx.reduced) { x.style.translate = ''; continue; }
      const r = cha.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      x.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * k).toFixed(1)}px`;
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', goi);
  ctx.on('motion', goi);
  goi();
}

function nghiNgoi(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ngoai', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.theme-mam-qua .mq-phan').forEach(x => io.observe(x));
}

/* ---------- Album Filmstrip đồng bộ hệ mẫu mới ---------- */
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
      if (carry >= 1) { const step = Math.floor(carry); carry -= step; stage.scrollLeft += step; wrapScroll(); }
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
      stage.addEventListener('scroll', () => { if (!rafScroll) rafScroll = requestAnimationFrame(() => { rafScroll = 0; wrapScroll(); fn(); }); }, { passive: true });
    },
    syncClasses(domIdx) {
      if (domIdx === activeDomIdx) return;
      allSlides[activeDomIdx]?.classList.remove('is-active');
      activeDomIdx = domIdx;
      allSlides[activeDomIdx]?.classList.add('is-active');
    },
  };
}

function mountAlbum(el, ctx) {
  const stage = el.querySelector('.mq-reel');
  const thumbsWrap = el.querySelector('.mq-thumbs');
  const slides = [...el.querySelectorAll('.mq-slide')];
  const out = el.querySelector('.mq-nav output');
  if (!stage || slides.length < 2) return;
  const thumbs = slides.map((fig, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Xem ảnh ' + (i + 1));
    const srcImg = fig.querySelector('img');
    const thumb = document.createElement('img');
    thumb.src = srcImg.getAttribute('src');
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.draggable = false;
    btn.append(thumb);
    thumbsWrap.append(btn);
    return btn;
  });
  const ctrl = bindFilmstrip(stage, thumbsWrap, ctx);
  const { allSlides, n, loopable } = ctrl;
  let active = -1, activeDom = -1;
  const syncUI = (idx, domIdx = loopable ? n + idx : idx) => {
    const next = Math.max(0, Math.min(n - 1, idx));
    if (next !== active) {
      active = next;
      thumbs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === active)));
      const sel = thumbs[active];
      if (sel && thumbsWrap && !thumbsWrap.classList.contains('dragging')) {
        thumbsWrap.scrollTo({ left: sel.offsetLeft - (thumbsWrap.clientWidth - sel.offsetWidth) / 2, behavior: ctx.reduced ? 'instant' : 'smooth' });
      }
      if (out) out.textContent = `${active + 1} / ${n}`;
    }
    activeDom = domIdx;
    ctrl.syncClasses(domIdx);
  };
  const findNearestDom = () => {
    const center = stage.scrollLeft + stage.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    allSlides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };
  const jumpTo = (idx, instant = false) => {
    const targetIdx = ((idx % n) + n) % n;
    let domIdx = loopable ? n + targetIdx : targetIdx;
    if (loopable && !instant && activeDom >= 0) {
      const cands = [targetIdx, n + targetIdx, 2 * n + targetIdx];
      domIdx = cands.reduce((b, c) => Math.abs(c - activeDom) < Math.abs(b - activeDom) ? c : b, cands[1]);
    }
    const fig = allSlides[domIdx];
    const left = fig.offsetLeft - (stage.clientWidth - fig.offsetWidth) / 2;
    stage.scrollTo({ left: Math.max(0, left), behavior: ctx.reduced || instant ? 'instant' : 'smooth' });
    syncUI(targetIdx, domIdx);
  };
  ctrl.measureLoop();
  ctrl.setVisible(() => { const best = findNearestDom(); syncUI(best % n, best); });
  thumbs.forEach((b, i) => b.addEventListener('click', () => { ctrl.pause(); jumpTo(i); }));
  el.querySelector('.mq-prev')?.addEventListener('click', () => { ctrl.pause(); jumpTo(active - 1); });
  el.querySelector('.mq-next')?.addEventListener('click', () => { ctrl.pause(); jumpTo(active + 1); });
  stage.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    ctrl.pause();
    jumpTo(active + (e.key === 'ArrowRight' ? 1 : -1));
  });
  jumpTo(0, true);
}

/* ---------- Màn đầu ---------- */
function manDau(ctx) {
  const { texts: t, main, events, date } = ctx;
  const chu = chuBuoi(ctx, main);
  const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
  const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
  return html`
  <div class="mq-phan dem mq-mo-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
    <div class="md khong-anh">
      <div class="md-chu">
        <p class="nho mq-r"${vao('gian-chu', 1)}>${t.ceremony}</p>
        <div class="mq-r"${vao('viet', 2)}><h1 style="--dai:${coTen(ctx)}">${ten2(ctx)}</h1></div>
        <p class="md-ngay mq-r"${vao('dong-dau', 3)}><span>${o(chu, 'thu')}</span>${o(chu, 'so', 'b')}<span>${o(chu, 'thang')}</span></p>
        <p data-o="am" class="md-am mq-r"${vao('noi-len', 4)}>${am}</p>
        <p class="md-moi mq-r"${vao('noi-len', 5)}>${t.inviteKicker} <b>${ctx.guest('quý khách')}</b> ${t.inviteLine}</p>
        ${!ctx.has('rsvp') ? '' : html`<p class="mq-r"${vao('noi-len', 6)}><a class="nut vang" href="#xac-nhan">Xác nhận tham dự</a></p>`}
      </div>
    </div>
  </div>`;
}

/* ---------- Hai họ ---------- */
function benNha(e) {
  const noi = String(e.venue || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  if (/^(?:tư gia |tại )?nhà trai$/.test(noi)) return 'groom';
  if (/^(?:tư gia |tại )?nhà gái$/.test(noi)) return 'bride';
  return '';
}

function loiTat(e, i) {
  const p = parts(e.date);
  return html`<a class="mq-hen" data-ev="${i}" href="#mq-le-${i}">
    <span>${e.title}<small>${e.venue}</small></span>
    <b>${gioCua(e.date)}<small>${p ? p.d + '/' + p.mo : ''}</small></b>
    <span aria-hidden="true">↓</span>
  </a>`;
}

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  return html`
  <article class="nguoi">
    ${f ? html`<p class="mq-ben">${f.side || (vai === 'groom' ? 'Nhà trai' : 'Nhà gái')}</p>` : ''}
    ${src ? html`
    <div class="nguoi-anh mq-r"${vao('chan-dung', i)}>
      ${khungAnh(src, `Ảnh ${nhan.toLowerCase()} ${ten}`, 'vom')}
    </div>` : ''}
    <p class="nho vai mq-r"${vao('gian-chu', i)}>${nhan}</p>
    <div class="mq-r"${vao('viet', i + 1)}><h3><span>${p.short}</span></h3></div>
    <div class="mq-r"${vao('noi-len', i + 2)}>
      <p class="ho">${ten}</p>
      ${f ? html`<div class="mq-cha-me">
        ${f.father ? html`<p>Ông <strong>${f.father}</strong></p>` : ''}
        ${f.mother ? html`<p>Bà <strong>${f.mother}</strong></p>` : ''}
        ${f.address ? html`<p class="mq-que">${br(f.address)}</p>` : ''}
      </div>` : ''}
      ${!ctx.announce && ctx.events.length > 1 ? ctx.events.map((e, j) => benNha(e) === vai ? loiTat(e, j) : '') : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ ---------- */
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  return html`
  <div class="buoi${chinh ? ' chinh' : ''}" data-ev="${i}" id="mq-le-${i}" tabindex="-1"><article class="mq-r"${vao('mo-nap', i)}><div class="the">
    ${benNha(e) ? html`<p class="mq-dau-nha">${benNha(e) === 'bride' ? 'Nhà gái' : 'Nhà trai'}</p>` : ''}
    <h3>${e.title}</h3>
    ${gioCua(e.date) ? html`<p class="gio">${gioCua(e.date)}</p>` : ''}
    ${p ? html`<p class="thu">${ngayDu(p)}</p>` : ''}
    ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
    ${e.venue ? html`<p class="noi">${e.venue}</p>` : ''}
    ${e.address ? html`<p>${br(e.address)}</p>` : ''}
    <p class="lk">
      ${duong ? html`<a class="nut vang" target="_blank" rel="noopener" href="${duong}">Chỉ đường</a>` : ''}
      ${e.gcal ? html`<a class="nut vien" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
    </p>
    ${ctx.has('rsvp') ? html`<a class="mq-tra-loi" href="#xac-nhan">Xác nhận tham dự ↓</a>` : ''}
  </div></article></div>`;
}

const bang = (id, name, m) => ({
  id, name, swatch: [m['ngoc'], m['son'], '#f0cd7a'], themeColor: m['ngoc-dem'],
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--mq-${k}`, v])),
});

export default defineTheme({
  touch: false,
  id: 'mam-qua',
  name: 'Mâm Quả',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#4a0f0d',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Gelasio:ital,wght@0,400..700;1,400..600&display=swap',
  tagline: 'Bìa khăn điều ôm ảnh đôi, sớ kết thân đối xứng hai họ và dải album ảnh cưới.',
  gateMs: 700,
  moment: {
    id: 'mo-chan-dung',
    verb: 'unveil',
    verbLabel: 'Mở thiệp mâm quả',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.2, .75, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '1:1', label: 'Ảnh bìa đôi cưới' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  palettes: [
    bang('ngoc-son', 'Đỏ thắm', { 'ngoc-dem': '#4a0f0d', ngoc: '#611512', 'ngoc-sang': '#74201a', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
    bang('lam-trieu', 'Lam triều', { 'ngoc-dem': '#0a0e2a', ngoc: '#151f52', 'ngoc-sang': '#2b3b80', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
    bang('luc-tram', 'Lục trầm', { 'ngoc-dem': '#0b1c14', ngoc: '#14352a', 'ngoc-sang': '#235a45', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui cùng hai gia đình',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui. Hẹn gặp nhau bên mâm trầu, chén rượu hồng.',
    },
  },
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng hai gia đình.',
    },
    drop: ['thoi-gian'],
  },
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng hai gia đình.',
    },
    drop: ['lich-moi', 'thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa khung khánh & diềm khăn điều ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const { hero } = chiaAnh(ctx);
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="mq-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="mq-bia-in">
            <header class="b-dau">
              <p class="nho">${t.moiCuoi}</p>
              <h2 style="--dai:${coTen(ctx)}">${ten2(ctx)}</h2>
              <p class="b-ngay"><span>${o(chu, 'thu')}</span>${o(chu, 'cham', 'b')}</p>
            </header>
            <div class="b-san">
              <div class="mq-stage">
                ${diemKhan()}
                ${hero ? html`<button type="button" class="mq-portrait" aria-label="Mở thiệp của ${ctx.names.first} và ${ctx.names.second}">
                  <img src="${hero}" alt="" fetchpriority="high">
                </button>` : html`<div class="mq-monogram" aria-hidden="true"><span>囍</span></div>`}
              </div>
            </div>
            <div class="b-chan">
              <p class="b-moi">${t.inviteKicker}</p>
              <p class="b-khach">${ctx.guest('Quý khách')}</p>
              ${ctx.kind === 'cam-on' ? '' : html`<p class="b-noi">${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')} ${o(chu, 'tp')}</p>`}
              <div class="b-nut">
                <button type="button" class="nut vang dai" data-open data-ritual>Mở thiệp</button>
                <button type="button" class="nut chu" data-skip>Xem thiệp ngay</button>
              </div>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        bia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: manDau,
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.closest('.theme-mam-qua').querySelectorAll('.mq-hen, a[href="#xac-nhan"]').forEach(link => link.addEventListener('click', e => {
          const dich = document.getElementById(link.hash.slice(1));
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        }));
        reveal(ctx, '.theme-mam-qua .sh-scene .mq-r', { step: 40 });
        troi(ctx);
        nghiNgoi(ctx);
      },
    },

    /* ===== 3. Lộ trình đón khách ===== */
    {
      id: 'lich-moi', label: 'Lịch đón khách', when: ctx => ctx.events.length > 1,
      render: ctx => html`<nav class="mq-lich-moi" aria-label="Lịch đón khách">
        <div class="mq-lich-in">
          <p class="nho">Lộ trình nghi lễ</p>
          <h2>Lịch đón khách</h2>
          <div class="mq-route-list">${ctx.events.map(loiTat)}</div>
        </div>
      </nav>`,
    },

    /* ===== 4. Sớ kết thân hai họ & Nhịp cầu trao duyên ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const [dau, sauVai] = thuTu(ctx);
        return html`
        <div class="mq-phan nga">
          ${dauMuc(ctx.families.length > 1 ? 'Hai họ nên duyên' : 'Đôi uyên ương', dau === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể', 'hoa-no')}
          <div class="doi">
            ${nguoi(ctx, dau, anh[dau], 0)}
            ${khanhKetDuyen()}
            ${nguoi(ctx, sauVai, anh[sauVai], 1)}
          </div>
        </div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm trên giấy dó sáng ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        return html`
        <div class="mq-phan nga mq-lich-le">
          ${dauMuc('Ngày lành tháng tốt', 'Thời gian và địa điểm', 'tha-xuong')}
          <div class="tg">
            <div class="tg-lich" data-ev="${chinh}">
              <div class="lich mq-r"${vao('lat-lich')}><div>${calendar(ctx)}</div></div>
              <div class="dem-nguoc mq-r"${vao('noi-len', 1)}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
            </div>
            <div class="cac-buoi">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</div>
          </div>
        </div>`;
      },
    },

    /* ===== 6. Album Filmstrip đồng bộ ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => {
        const ds = chiaAnh(ctx).album;
        return html`
        <div class="mq-phan son mq-album-sec">
          ${dauMuc('Kỷ niệm', 'Album ảnh cưới', 'viet')}
          <div class="mq-reel" data-album-layout="editorial" tabindex="0" aria-label="Album ảnh cưới">
            ${ds.map((src, i) => {
              const chu = ctx.captions[ctx.album.indexOf(src)];
              return html`<figure class="mq-slide"><img src="${src}" alt="${chu || `Ảnh cưới ${i + 1}`}" loading="lazy">${chu ? html`<figcaption>${chu}</figcaption>` : ''}</figure>`;
            })}
          </div>
          ${ds.length > 1 ? html`
            <div class="mq-thumbs" data-no-zoom aria-label="Chọn ảnh cưới"></div>
            <div class="mq-nav" data-no-zoom>
              <button type="button" class="mq-prev" aria-label="Ảnh trước">‹</button>
              <output aria-live="polite">1 / ${ds.length}</output>
              <button type="button" class="mq-next" aria-label="Ảnh sau">›</button>
            </div>` : ''}
        </div>`;
      },
      mount: mountAlbum,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="mq-phan nga mq-rsvp-sec">
        ${dauMuc('Hồi âm', 'Xác nhận tham dự', 'hoa-no')}
        <div class="ha">
          <div class="ha-to"><div class="phieu">
            <p class="phieu-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
            ${rsvpForm(ctx, { eventLabel: e => html`${e.title}${benNha(e) ? html` · ${e.venue}` : ''}`, yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div></div>
        </div>
      </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
      <div class="mq-phan son mq-gift-sec">
        ${dauMuc('Hai gia đình', 'Mừng cưới', 'viet')}
        <p class="loi mq-r"${vao('noi-len')}>${t.giftLead}</p>
        <div class="accounts">${accounts.map(a => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="family-gift">
            <details name="family-qr"><summary>${a.who || a.name || a.bank || 'Người nhận'}</summary>
              <div class="family-slip">${qr ? html`<div data-qr-panel><img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="224" height="224" loading="lazy"><p role="status" hidden>Chưa tải được mã QR.</p></div>` : ''}
                <div class="pay-bank">${a.bank ? html`<p>${a.bank}</p>` : ''}${a.number ? html`<strong>${a.number}</strong>` : ''}${a.name ? html`<p>${a.name}</p>` : ''}</div>
                ${a.number ? html`<button type="button" aria-label="Chép số tài khoản ${a.who || a.name || a.bank}" class="nut vang" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              </div>
            </details>
          </article>`;
        })}</div>
      </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="mq-phan nga">
        ${dauMuc('Gửi đôi uyên ương', 'Sổ lời chúc', 'hoa-no')}
        <div class="so-chuc">
          <div class="mq-r"${vao('noi-len')}><div class="phieu">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div></div>
          ${wishList(ctx)}
        </div>
      </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="mq-phan dem mq-cam-on">
          <div class="co${thanks ? '' : ' khong-anh'}">
            ${thanks ? html`<div class="co-anh mq-r"${vao('chan-dung')}>${khungAnh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 'vom')}</div>` : ''}
            <div class="co-chu">
              <div class="mq-r"${vao('viet', 1)}><h2><span>Lời cảm ơn</span></h2></div>
              <p class="mq-r"${vao('noi-len', 2)}>${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
              <p class="ky mq-r"${vao('noi-len', 3)}>${n.first} &amp; ${n.second}</p>
              <p data-ev="${ctx.events.indexOf(ctx.main)}" class="co-ngay mq-r"${vao('noi-len', 4)}>${ngayDu(parts(date))}</p>
            </div>
          </div>
        </div>`;
      },
    },
  ],
});

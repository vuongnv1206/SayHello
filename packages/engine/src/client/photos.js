// Chạm ảnh cưới để xem lớn, vuốt hoặc bấm mũi tên qua từng tấm. Trình xem gom mọi ảnh của thiệp,
// kể cả ảnh mẫu không xếp hết lên trang, nên cặp đôi nhiều ảnh vẫn xem đủ. Mỗi lúc chỉ một tấm.
// Mẫu muốn một vùng không mở trình xem thì gắn data-no-zoom.

import { createLightbox } from './lightbox.js';

const BO_QUA = 'a, button, label, input, textarea, select, [data-no-zoom], .sh-gate';
const full = url => { try { return new URL(url, location.href).href; } catch { return ''; } };

// Keep the real buttons in the keyboard order. Only add copies on overflow.
export function setupThumbs(ctx) {
  const strips = new WeakMap();
  ctx.centerThumb = (strip, button) => {
    let state = strips.get(strip);
    if (!state) {
      strip.dataset.photoStrip = '';
      const items = [...strip.children];
      const copies = () => items.map(item => {
        const copy = item.cloneNode(true);
        copy.dataset.clone = '1';
        copy.tabIndex = -1;
        copy.setAttribute('aria-hidden', 'true');
        copy.addEventListener('click', () => item.click());
        return copy;
      });
      const before = copies(), after = copies();
      state = {items, before, after, width: 0};
      strips.set(strip, state);
      strip.style.scrollSnapType = 'none';
      strip.style.scrollBehavior = 'auto';
      const measure = () => {
        const span = items.at(-1).offsetLeft + items.at(-1).offsetWidth - items[0].offsetLeft;
        if (span <= strip.clientWidth || items.length < 2) {
          [...before, ...after].forEach(el => el.remove());
          state.width = 0;
          return;
        }
        if (!before[0].parentNode) {
          strip.prepend(...before);
          strip.append(...after);
        }
        state.width = items[0].offsetLeft - before[0].offsetLeft;
        strip.scrollLeft = state.width;
      };
      measure();
      window.addEventListener('resize', measure);
      strip.addEventListener('scroll', () => {
        const w = state.width;
        if (!w || strip.classList.contains('dragging')) return;
        if (strip.scrollLeft > 1.6 * w) strip.scrollLeft -= w;
        else if (strip.scrollLeft < .4 * w) strip.scrollLeft += w;
      }, {passive:true});
    }
    const {items,before,after,width} = state;
    if (!width) return;
    const i = items.indexOf(button);
    if (i < 0) return;
    for (const copies of [before, after]) copies.forEach((el,j) => {
      for (const attr of ['aria-current','aria-pressed']) {
        if (items[j].hasAttribute(attr)) el.setAttribute(attr, items[j].getAttribute(attr));
        else el.removeAttribute(attr);
      }
    });
    const dx = button.getBoundingClientRect().left - strip.getBoundingClientRect().left
      - (strip.clientWidth - button.offsetWidth) / 2;
    strip.scrollBy({left: dx - Math.round(dx / width) * width,
      behavior: ctx.reduced || ctx.effectsOff ? 'instant' : 'smooth'});
  };
}

export function bindPhotos(data, ctx, doc = document) {
  const list = [...new Set((data.photos || []).map(full).filter(Boolean))];
  if (!list.length || !doc.body) return;
  const indexOf = el => (el?.tagName === 'IMG' && !el.closest(BO_QUA) ? list.indexOf(full(el.getAttribute('src'))) : -1);
  const lightbox = createLightbox(doc, ctx, list);
  const open = i => lightbox.open(i);

  // Ảnh hay nằm dưới khung viền, lớp phủ, hoặc không nhận chạm trực tiếp: chạm trong phạm vi ảnh thuộc
  // cùng khung (leo tối đa vài bậc, không quá cảnh) cũng tính là chạm ảnh. Ảnh đang ẩn thì bỏ qua.
  const seen = (img, x, y) => {
    const r = img.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && (img.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true);
  };
  const pick = e => {
    const direct = indexOf(e.target);
    if (direct >= 0) return direct;
    if (e.target.closest?.(BO_QUA)) return -1;
    for (let el = e.target, bac = 0; el?.querySelectorAll && bac < 5 && !el.matches('body, html'); el = el.parentElement, bac++) {
      const hit = [...el.querySelectorAll('img')].filter(img => indexOf(img) >= 0 && seen(img, e.clientX, e.clientY)).pop();
      if (hit) return indexOf(hit);
      if (el.matches('section')) break;
    }
    return -1;
  };
  let down = null;
  doc.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }, true);
  doc.addEventListener('click', e => {
    if (!ctx.opened || e.defaultPrevented || lightbox.isOpen) return;
    // kéo hoặc cuộn rồi nhả tay thì không phải chạm
    if (down && e.detail && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return;
    const i = pick(e);
    if (i >= 0) open(i);
  });
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const i = indexOf(e.target);
    if (i >= 0) { e.preventDefault(); open(i); }
  });

  ctx.syncAlbum = url => {
    for (const strip of doc.querySelectorAll('.sh-scene [data-photo-strip]')) {
      const match = [...strip.querySelectorAll('button:not([data-clone])')].find(b => b.querySelector('img')?.src === url);
      match?.click();
    }
  };
  const coAlbum = albumLon(doc, ctx, list, indexOf, open);

  for (const img of doc.querySelectorAll('.sh-scene img')) {
    const focus = data.focus?.[img.getAttribute('src')];
    if (Number.isFinite(focus)) img.style.objectPosition = '50% ' + focus + '%';
  }
  const shown = new Set();
  let last = null;
  for (const img of doc.querySelectorAll('.sh-scene img')) {
    const i = indexOf(img);
    if (img.closest('[data-clone], [hidden]')) continue;
    if (i < 0) {
      // A deliberately static photograph is already present in the invitation.
      if (img.closest('[data-no-zoom]')) shown.add(list.indexOf(full(img.getAttribute('src'))));
      continue;
    }
    shown.add(i);
    last = img;
    img.classList.add('sh-anh-xem');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Xem lớn: ${img.getAttribute('alt') || 'ảnh cưới'}`);
  }
  // Còn ảnh chưa xếp lên trang thì mở lối xem hết, đặt cuối cảnh có ảnh sau cùng
  const first = list.findIndex((_, i) => !shown.has(i));
  const scene = last?.closest('.sh-scene');
  if (!coAlbum && scene && first >= 0) {
    const more = doc.createElement('button');
    more.type = 'button';
    more.className = 'sh-xem-het';
    more.textContent = `Xem tất cả ${list.length} ảnh`;
    more.addEventListener('click', () => open(first));
    scene.append(more);
  }
}

// Album ảnh cưới: dây chuyền cuộn phim trôi ngang mượt mà, dải ảnh nhỏ bên dưới,
// kéo/vuốt 1:1 theo tay và chạm vào ảnh để xem toàn màn hình.
function albumLon(doc, ctx, list, indexOf, open) {
  const scene = doc.querySelector('.sh-scene[data-album]');
  // Editorial themes keep their large, individually placed photos. The same
  // engine viewer, keyboard controls and unseen-photo fallback still bind below.
  if (scene?.querySelector('[data-album-layout="editorial"]')) return false;
  const imgs = scene ? [...scene.querySelectorAll('img')].filter(img => indexOf(img) >= 0) : [];
  if (!imgs.length || list.length < 2) return false;
  // khối bọc riêng từng ảnh: leo lên tới khi chạm vùng chung với ảnh khác hoặc với tiêu đề
  const khoi = imgs.map(img => {
    let el = img;
    while (el.parentElement !== scene) {
      const cha = el.parentElement;
      if (imgs.some(x => x !== img && cha.contains(x)) || cha.querySelector('h1, h2, h3')) break;
      el = cha;
    }
    return el;
  });
  const box = doc.createElement('div');
  box.className = 'sh-album';
  box.setAttribute('data-no-zoom', '');
  box.innerHTML = `<div class="sh-album-track" role="region" aria-label="Album ảnh cưới"></div>
<div class="sh-album-dai" role="group" aria-label="Chọn ảnh"></div>
<div class="sh-album-nav">
  <button type="button" class="sh-album-btn sh-album-prev" aria-label="Ảnh trước">‹</button>
  <output class="sh-album-dem" aria-live="polite">1 / ${list.length}</output>
  <button type="button" class="sh-album-btn sh-album-next" aria-label="Ảnh sau">›</button>
</div>
<p class="sh-album-goi">Chạm vào ảnh để xem toàn màn hình</p>`;
  const track = box.querySelector('.sh-album-track');
  const dai = box.querySelector('.sh-album-dai');
  const dem = box.querySelector('.sh-album-dem');

  const makeSlide = (src, realIdx, isClone = false) => {
    const fig = doc.createElement('figure');
    fig.className = 'sh-album-slide';
    if (isClone) {
      fig.dataset.clone = '1';
      fig.setAttribute('aria-hidden', 'true');
    }
    const a = doc.createElement('img');
    a.src = src;
    a.alt = isClone ? '' : `Ảnh cưới ${realIdx + 1} trên ${list.length}`;
    a.loading = !isClone && realIdx < 3 ? 'eager' : 'lazy';
    a.draggable = false;
    fig.append(a);
    if (!isClone) {
      fig.tabIndex = 0;
      fig.setAttribute('role','button');
      fig.setAttribute('aria-label',a.alt);
      fig.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fig.click(); }
      });
    }
    fig.addEventListener('click', () => {
      if (Date.now() < suppressUntil) return;
      pauseTemp();
      open(realIdx);
    });
    track.append(fig);
    return fig;
  };

  const loopable = list.length >= 2;
  const prevClones = loopable ? list.map((src, i) => makeSlide(src, i, true)) : [];
  const mainSlides = list.map((src, i) => makeSlide(src, i, false));
  const nextClones = loopable ? list.map((src, i) => makeSlide(src, i, true)) : [];
  const allSlides = [...prevClones, ...mainSlides, ...nextClones];
  const n = list.length;

  const nho = list.map((src, i) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Ảnh ${i + 1}`);
    const a = doc.createElement('img');
    a.src = src; a.alt = ''; a.loading = 'lazy'; a.draggable = false;
    b.append(a);
    b.addEventListener('click', () => {
      if (Date.now() < suppressUntil) return;
      pauseTemp();
      jumpTo(i);
    });
    dai.append(b);
    return b;
  });

  let at = -1, activeDomIdx = -1, loopWidth = 0, visible = false, paused = false, glideRaf = 0, glideLast = 0, carry = 0, suppressUntil = 0;

  const measureLoop = () => {
    if (!loopable || !mainSlides[0] || !nextClones[0]) { loopWidth = 0; return; }
    loopWidth = nextClones[0].offsetLeft - mainSlides[0].offsetLeft;
  };

  const wrapScroll = () => {
    if (!loopable || loopWidth <= 10 || track.classList.contains('dragging')) return false;
    if (track.scrollLeft >= loopWidth * 2) {
      track.scrollLeft -= loopWidth;
      return true;
    }
    if (track.scrollLeft < loopWidth * 0.4) {
      track.scrollLeft += loopWidth;
      return true;
    }
    return false;
  };

  const syncUI = (realIdx, domIdx = loopable ? n + realIdx : realIdx) => {
    if (realIdx !== at) {
      nho[at]?.removeAttribute('aria-current');
      at = realIdx;
      nho[at]?.setAttribute('aria-current', 'true');
      if (dem) dem.textContent = `${at + 1} / ${n}`;
      const sel = nho[at];
      if (sel && !dai.classList.contains('dragging')) {
        ctx.centerThumb?.(dai, sel);
      }
    }
    if (domIdx !== activeDomIdx) {
      allSlides[activeDomIdx]?.classList.remove('is-active');
      allSlides[activeDomIdx - 1]?.classList.remove('is-prev');
      allSlides[activeDomIdx + 1]?.classList.remove('is-next');
      activeDomIdx = domIdx;
      allSlides[activeDomIdx]?.classList.add('is-active');
      allSlides[activeDomIdx - 1]?.classList.add('is-prev');
      allSlides[activeDomIdx + 1]?.classList.add('is-next');
    }
  };

  const findNearestDom = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    allSlides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };

  const jumpTo = (i, instant = false) => {
    const target = ((i % n) + n) % n;
    let domIdx = loopable ? n + target : target;
    if (loopable && !instant && activeDomIdx >= 0) {
      const candidates = [target, n + target, 2 * n + target];
      domIdx = candidates.reduce((best, c) =>
        Math.abs(c - activeDomIdx) < Math.abs(best - activeDomIdx) ? c : best, candidates[1]);
    }
    const fig = allSlides[domIdx];
    const left = fig.offsetLeft - (track.clientWidth - fig.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: ctx.reduced || instant ? 'auto' : 'smooth' });
    syncUI(target, domIdx);
  };

  const detectActive = () => {
    wrapScroll();
    const domIdx = findNearestDom();
    syncUI(domIdx % n, domIdx);
  };

  const stopAuto = () => { if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = 0; } };
  const tick = now => {
    glideRaf = requestAnimationFrame(tick);
    if (!glideLast) glideLast = now;
    const dt = Math.min(2.2, (now - glideLast) / 16.667 || 1);
    glideLast = now;
    if (ctx.reduced || ctx.effectsOff || !visible || paused || doc.hidden || doc.querySelector('dialog.sh-xem[open]')) return;
    if (loopable && loopWidth > 10) {
      carry += 0.48 * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        track.scrollLeft += step;
        wrapScroll();
      }
    }
  };
  const startAuto = () => {
    if (ctx.reduced || ctx.effectsOff || !visible || paused || n < 2 || glideRaf || typeof requestAnimationFrame !== 'function') return;
    glideLast = performance.now();
    glideRaf = requestAnimationFrame(tick);
  };

  const pauseTemp = () => { paused = true; };

  const bindDrag = (el, snapOnEnd = false) => {
    let drag = null;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      pauseTemp();
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startLeft: el.scrollLeft, moved: false };
    });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        el.setPointerCapture?.(e.pointerId);
        el.classList.add('dragging');
      }
      if (drag.moved) {
        let nextLeft = drag.startLeft - dx;
        if (el === track && loopable && loopWidth > 10) {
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
      if (moved) {
        suppressUntil = Date.now() + 360;
        if (snapOnEnd) {
          const domIdx = findNearestDom();
          const fig = allSlides[domIdx];
          const left = fig.offsetLeft - (track.clientWidth - fig.offsetWidth) / 2;
          track.scrollTo({ left: Math.max(0, left), behavior: ctx.reduced ? 'auto' : 'smooth' });
          syncUI(domIdx % n, domIdx);
        }
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('touchstart', pauseTemp, { passive: true });
    el.addEventListener('wheel', e => { if (e.deltaX) pauseTemp(); }, { passive: true });
  };

  ctx.syncAlbum = url => {
    pauseTemp();
    jumpTo(list.indexOf(url), true);
  };
  bindDrag(track, true);
  bindDrag(dai, false);

  let rafScroll = 0;
  track.addEventListener('scroll', () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => { rafScroll = 0; detectActive(); });
  }, { passive: true });

  box.querySelector('.sh-album-prev').addEventListener('click', () => { pauseTemp(); jumpTo(at - 1); });
  box.querySelector('.sh-album-next').addEventListener('click', () => { pauseTemp(); jumpTo(at + 1); });

  khoi[0].before(box);
  for (const el of khoi) { el.hidden = true; el.style.display = 'none'; }
  if (loopable) track.classList.add('is-looping');
  measureLoop();
  track.style.position = 'relative';
  const initIdx = Math.max(0, indexOf(imgs[0]));
  jumpTo(initIdx, true);
  window.addEventListener('resize', () => { measureLoop(); jumpTo(at, true); }, { passive: true });
  if (globalThis.IntersectionObserver) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (!visible && !document.querySelector('dialog.sh-xem[open]')) paused = false;
      if (visible) { measureLoop(); startAuto(); }
      else stopAuto();
    }, { threshold: 0 }).observe(track);
  }
  ctx.on?.('effects', () => { if (ctx.effectsOff) stopAuto(); else startAuto(); });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { paused = true; stopAuto();  } });
  return true;
}


// Chạm ảnh cưới để xem lớn, vuốt hoặc bấm mũi tên qua từng tấm. Trình xem gom mọi ảnh của thiệp,
// kể cả ảnh mẫu không xếp hết lên trang, nên cặp đôi nhiều ảnh vẫn xem đủ. Mỗi lúc chỉ một tấm.
// Mẫu muốn một vùng không mở trình xem thì gắn data-no-zoom.

const BO_QUA = 'a, button, label, input, textarea, select, [data-no-zoom], .sh-gate';
const full = url => { try { return new URL(url, location.href).href; } catch { return ''; } };

export function bindPhotos(data, ctx, doc = document) {
  const list = [...new Set((data.photos || []).map(full).filter(Boolean))];
  if (!list.length || !doc.body) return;
  const indexOf = el => (el?.tagName === 'IMG' && !el.closest(BO_QUA) ? list.indexOf(full(el.getAttribute('src'))) : -1);

  let box = null, anh = null, dem = null, at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    anh.src = list[at];
    anh.alt = `Ảnh cưới ${at + 1} trên ${list.length}`;
    dem.textContent = `${at + 1} / ${list.length}`;
  };
  const build = () => {
    box = doc.createElement('dialog');
    box.className = 'sh-xem';
    box.setAttribute('aria-label', 'Xem ảnh cưới');
    box.innerHTML = `<img alt=""><p class="sh-xem-dem" aria-live="polite"></p>
<button type="button" class="sh-xem-dong" aria-label="Đóng">×</button>
<button type="button" class="sh-xem-lui" aria-label="Ảnh trước">‹</button>
<button type="button" class="sh-xem-toi" aria-label="Ảnh sau">›</button>`;
    anh = box.querySelector('img');
    dem = box.querySelector('p');
    box.querySelector('.sh-xem-dong').addEventListener('click', () => box.close());
    box.querySelector('.sh-xem-lui').addEventListener('click', () => show(at - 1));
    box.querySelector('.sh-xem-toi').addEventListener('click', () => show(at + 1));
    if (list.length < 2) box.dataset.mot = '';
    let x0 = null, vuot = false;
    box.addEventListener('pointerdown', e => { x0 = e.clientX; vuot = false; });
    box.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40 && list.length > 1) { vuot = true; show(at + (dx < 0 ? 1 : -1)); }
    });
    // chạm nền tối thì đóng
    box.addEventListener('click', e => { if (e.target === box && !vuot) box.close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    box.addEventListener('close', () => doc.documentElement.classList.remove('sh-dang-xem'));
    doc.body.append(box);
  };
  const open = i => {
    if (!box) build();
    show(i);
    doc.documentElement.classList.add('sh-dang-xem');
    if (!box.open) box.showModal();
  };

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
    if (!ctx.opened || e.defaultPrevented || box?.open) return;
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

  const coAlbum = albumLon(doc, ctx, list, indexOf, open);

  const shown = new Set();
  let last = null;
  for (const img of doc.querySelectorAll('.sh-scene img')) {
    const i = indexOf(img);
    if (i < 0) continue;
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

  const slides = list.map((src, i) => {
    const fig = doc.createElement('figure');
    fig.className = 'sh-album-slide';
    const a = doc.createElement('img');
    a.src = src;
    a.alt = `Ảnh cưới ${i + 1} trên ${list.length}`;
    a.loading = i < 3 ? 'eager' : 'lazy';
    a.draggable = false;
    fig.append(a);
    fig.addEventListener('click', () => {
      if (Date.now() < suppressUntil) return;
      pauseTemp();
      open(i);
    });
    track.append(fig);
    return fig;
  });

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

  let at = -1, visible = false, paused = false, resumeTimer = 0, autoTimer = 0, suppressUntil = 0;

  const syncUI = moi => {
    if (moi === at) return;
    nho[at]?.removeAttribute('aria-current');
    slides[at]?.classList.remove('is-active');
    at = moi;
    nho[at]?.setAttribute('aria-current', 'true');
    slides[at]?.classList.add('is-active');
    if (dem) dem.textContent = `${at + 1} / ${list.length}`;
    const sel = nho[at];
    if (sel && !dai.classList.contains('dragging')) {
      dai.scrollTo({ left: sel.offsetLeft - (dai.clientWidth - sel.offsetWidth) / 2, behavior: ctx.reduced ? 'auto' : 'smooth' });
    }
  };

  const jumpTo = (i, instant = false) => {
    const target = (i + list.length) % list.length;
    const fig = slides[target];
    const left = fig.offsetLeft - (track.clientWidth - fig.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: ctx.reduced || instant ? 'auto' : 'smooth' });
    syncUI(target);
  };

  const findNearest = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    slides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };

  const detectActive = () => syncUI(findNearest());

  const stopAuto = () => { if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; } };
  const startAuto = () => {
    stopAuto();
    if (ctx.reduced || !visible || paused || list.length < 2) return;
    autoTimer = setInterval(() => {
      if (ctx.reduced || !visible || paused || doc.hidden || doc.querySelector('dialog.sh-xem[open]')) return;
      jumpTo(at + 1);
    }, 4200);
  };

  const pauseTemp = () => {
    paused = true;
    clearTimeout(resumeTimer);
    if (!ctx.reduced) {
      resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 4200);
    }
  };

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
      if (drag.moved) el.scrollLeft = drag.startLeft - dx;
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved } = drag;
      drag = null;
      el.classList.remove('dragging');
      if (moved) {
        suppressUntil = Date.now() + 360;
        if (snapOnEnd) jumpTo(findNearest());
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('touchstart', pauseTemp, { passive: true });
  };

  bindDrag(track, true);
  bindDrag(dai, false);
  track.addEventListener('mouseenter', () => { paused = true; clearTimeout(resumeTimer); });
  track.addEventListener('mouseleave', () => {
    if (!ctx.reduced) {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { paused = false; startAuto(); }, 2200);
    }
  });
  let rafScroll = 0;
  track.addEventListener('scroll', () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => { rafScroll = 0; detectActive(); });
  }, { passive: true });

  box.querySelector('.sh-album-prev').addEventListener('click', () => { pauseTemp(); jumpTo(at - 1); });
  box.querySelector('.sh-album-next').addEventListener('click', () => { pauseTemp(); jumpTo(at + 1); });

  khoi[0].before(box);
  for (const el of khoi) { el.hidden = true; el.style.display = 'none'; }
  const initIdx = Math.max(0, indexOf(imgs[0]));
  jumpTo(initIdx, true);
  if (globalThis.IntersectionObserver) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible) startAuto();
      else stopAuto();
    }, { threshold: 0.25 }).observe(track);
  }
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { paused = true; stopAuto(); } });
  return true;
}


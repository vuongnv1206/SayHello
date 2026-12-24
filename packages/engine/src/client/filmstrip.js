// Bộ máy cuộn vòng vô tận (3× clone) & kéo ngang cho album filmstrip và dải ảnh nhỏ.

export function enableDragScroll(el, onInteract) {
  if (!el) return;
  let drag = null;
  let suppressUntil = 0;
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    onInteract?.();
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
    if (moved) suppressUntil = performance.now() + 360;
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('touchstart', () => onInteract?.(), { passive: true });
  el.addEventListener('click', e => {
    if (e.detail && performance.now() < suppressUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
}

/**
 * Hỗ trợ cả 2 chữ ký:
 * - `bindFilmstrip(stage, strip, ctx)` (trả về `{ allSlides, n, loopable, pause, measureLoop, wrapScroll, setVisible, syncClasses }`)
 * - `bindFilmstrip(stage, strip, onActiveChange, ctx)` (tự gắn observer + scroll listener, trả về `{ pause }`)
 */
export function bindFilmstrip(stage, strip, onChangeOrCtx, maybeCtx) {
  const autoBind = typeof onChangeOrCtx === 'function' || maybeCtx !== undefined;
  const onActiveChange = typeof onChangeOrCtx === 'function' ? onChangeOrCtx : null;
  const ctx = (autoBind ? maybeCtx : onChangeOrCtx) || {};

  let visible = false;
  let paused = false;
  let raf = 0;
  let last = 0;
  let carry = 0;
  let loopWidth = 0;
  let activeDomIdx = -1;

  const originals = stage ? [...stage.children] : [];
  const n = originals.length;
  const loopable = n >= 2;
  if (stage && autoBind && getComputedStyle(stage).position === 'static') {
    stage.style.position = 'relative';
  }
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

  const measureLoop = () => {
    loopWidth = loopable && originals[0] && allSlides[0] ? originals[0].offsetLeft - allSlides[0].offsetLeft : 0;
  };

  const wrapScroll = () => {
    if (!loopable || loopWidth <= 10 || stage.classList.contains('dragging')) return false;
    if (stage.scrollLeft >= loopWidth * 2) { stage.scrollLeft -= loopWidth; return true; }
    if (stage.scrollLeft < loopWidth * 0.4) { stage.scrollLeft += loopWidth; return true; }
    return false;
  };

  const syncClasses = domIdx => {
    if (domIdx === activeDomIdx) return;
    allSlides[activeDomIdx]?.classList.remove('is-active');
    allSlides[activeDomIdx - 1]?.classList.remove('is-prev');
    allSlides[activeDomIdx + 1]?.classList.remove('is-next');
    activeDomIdx = domIdx;
    allSlides[activeDomIdx]?.classList.add('is-active');
    allSlides[activeDomIdx - 1]?.classList.add('is-prev');
    allSlides[activeDomIdx + 1]?.classList.add('is-next');
  };

  const syncCentered = () => {
    if (!allSlides.length) return;
    const center = stage.scrollLeft + stage.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    allSlides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    syncClasses(best);
  };

  const stopAuto = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  const tick = now => {
    raf = requestAnimationFrame(tick);
    if (!last) last = now;
    const dt = Math.min(2.2, (now - last) / 16.667 || 1);
    last = now;
    if (ctx.reduced || ctx.effectsOff || !visible || paused || document.hidden || document.querySelector('dialog.sh-xem[open]')) return;
    if (loopable && loopWidth > 10) {
      carry += 0.45 * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        stage.scrollLeft += step;
        wrapScroll();
      }
      return;
    }
    if (autoBind) {
      const max = stage.scrollWidth - stage.clientWidth;
      if (max <= 4) return;
      carry += 0.45 * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        stage.scrollLeft = stage.scrollLeft + step >= max - 1 ? 0 : stage.scrollLeft + step;
      }
    }
  };

  const startAuto = () => {
    if (ctx.reduced || ctx.effectsOff || !visible || paused || n < 2 || raf || typeof requestAnimationFrame !== 'function') return;
    measureLoop();
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const pause = () => { paused = true; };

  const dragWithLoop = el => {
    if (!el) return;
    if (el !== stage || !loopable) return enableDragScroll(el, pause);
    let drag = null;
    let suppressUntil = 0;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      pause();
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
        if (loopWidth > 10) {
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
      if (e.detail && performance.now() < suppressUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  };

  dragWithLoop(stage);
  dragWithLoop(strip);

  const setVisible = fn => {
    if (globalThis.IntersectionObserver && stage) {
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (!visible && !document.querySelector('dialog.sh-xem[open]')) paused = false;
        if (visible) { measureLoop(); startAuto(); }
        else stopAuto();
      }, { threshold: 0 }).observe(stage);
    }
    window.addEventListener('resize', measureLoop, { passive: true });
    let rafScroll = 0;
    stage?.addEventListener('scroll', () => {
      if (rafScroll) return;
      rafScroll = requestAnimationFrame(() => {
        rafScroll = 0;
        wrapScroll();
        fn?.();
      });
    }, { passive: true });
  };

  ctx.on?.('effects', () => {
    if (ctx.effectsOff) return stopAuto();
    if (autoBind && stage) {
      const bounds = stage.getBoundingClientRect();
      visible = bounds.bottom > 0 && bounds.top < innerHeight;
      paused = false;
    }
    startAuto();
  });
  ctx.on?.('motion', ({ motion }) => {
    if (motion === 'lite') {
      paused = true;
      stopAuto();
    }
  });

  if (autoBind) {
    measureLoop();
    if (loopable && loopWidth > 10) stage.scrollLeft = loopWidth;
    syncCentered();
    setVisible(() => {
      syncCentered();
      onActiveChange?.();
    });
    return { pause };
  }

  return { allSlides, n, loopable, pause, measureLoop, wrapScroll, setVisible, syncClasses };
}

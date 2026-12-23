// Silky continuous horizontal filmstrip: 1:1 mouse/touch drag on both main stage and thumbnail strip,
// plus gentle continuous requestAnimationFrame glide that pauses on hover/touch/lightbox.
export function enableDragScroll(track, onInteract) {
  if (!track) return;
  let drag = null;
  let suppressUntil = 0;

  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    onInteract?.();
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = {
      id: e.pointerId,
      startX: e.clientX,
      startLeft: track.scrollLeft,
      moved: false,
    };
  });

  track.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      track.setPointerCapture?.(e.pointerId);
      track.classList.add('dragging');
    }
    if (drag.moved) {
      track.scrollLeft = drag.startLeft - dx;
    }
  });

  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved } = drag;
    drag = null;
    track.classList.remove('dragging');
    if (moved) suppressUntil = performance.now() + 360;
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('touchstart', () => onInteract?.(), { passive: true });
  track.addEventListener('wheel', e => {
    onInteract?.();
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && track.scrollWidth > track.clientWidth + 2) {
      // Allow vertical wheel on thumbnail strip without hijacking main page scroll
      if (track.classList.contains('view-strip') || track.classList.contains('sh-album-dai') || track.classList.contains('dy-thumbs')) {
        e.preventDefault();
        track.scrollLeft += e.deltaY;
      }
    }
  }, { passive: false });

  track.addEventListener('click', e => {
    if (e.detail && performance.now() < suppressUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
}

export function bindFilmstrip(stage, strip, onActiveChange, ctx) {
  let visible = false;
  let paused = false;

  let raf = 0;
  let last = 0;
  let carry = 0;
  let loopWidth = 0;
  let activeDomIdx = -1;

  const originals = stage ? [...stage.children] : [];
  const loopable = originals.length >= 2;
  if (stage && getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
  if (loopable) {
    const cloneItem = src => {
      const c = src.cloneNode(true);
      c.dataset.clone = '1';
      c.setAttribute('aria-hidden', 'true');
      return c;
    };
    const prevClones = originals.map(cloneItem);
    const nextClones = originals.map(cloneItem);
    stage.prepend(...prevClones);
    stage.append(...nextClones);
    stage.style.scrollBehavior = 'auto';
    stage.style.scrollSnapType = 'none';
  }
  const allSlides = stage ? [...stage.children] : [];

  const measureLoop = () => {
    if (!loopable || !originals[0] || !allSlides[0]) { loopWidth = 0; return; }
    loopWidth = originals[0].offsetLeft - allSlides[0].offsetLeft;
  };

  const wrapScroll = () => {
    if (!loopable || loopWidth <= 10 || stage.classList.contains('dragging')) return false;
    if (stage.scrollLeft >= loopWidth * 2) {
      stage.scrollLeft -= loopWidth;
      return true;
    }
    if (stage.scrollLeft < loopWidth * 0.4) {
      stage.scrollLeft += loopWidth;
      return true;
    }
    return false;
  };

  const syncCoverClasses = () => {
    if (!allSlides.length) return;
    const center = stage.scrollLeft + stage.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    allSlides.forEach((fig, i) => {
      const d = Math.abs(fig.offsetLeft + fig.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best !== activeDomIdx) {
      allSlides[activeDomIdx]?.classList.remove('is-active');
      allSlides[activeDomIdx - 1]?.classList.remove('is-prev');
      allSlides[activeDomIdx + 1]?.classList.remove('is-next');
      activeDomIdx = best;
      allSlides[activeDomIdx]?.classList.add('is-active');
      allSlides[activeDomIdx - 1]?.classList.add('is-prev');
      allSlides[activeDomIdx + 1]?.classList.add('is-next');
    }
  };

  const pauseTemporarily = () => { paused = true; };

  enableDragScroll(stage, pauseTemporarily);
  enableDragScroll(strip, pauseTemporarily);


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
    const max = stage.scrollWidth - stage.clientWidth;
    if (max <= 4) return;
    carry += 0.45 * dt;
    if (carry >= 1) {
      const step = Math.floor(carry);
      carry -= step;
      stage.scrollLeft = stage.scrollLeft + step >= max - 1 ? 0 : stage.scrollLeft + step;
    }
  };

  measureLoop();
  if (loopable && loopWidth > 10) {
    stage.scrollLeft = loopWidth;
  }
  syncCoverClasses();
  window.addEventListener('resize', measureLoop, { passive: true });

  const startAuto = () => {
    if (!loopable || !visible || raf || ctx.reduced || ctx.effectsOff || typeof requestAnimationFrame !== 'function') return;
    measureLoop();
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const stopAuto = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  if (globalThis.IntersectionObserver) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (!visible && !document.querySelector('dialog.sh-xem[open]')) paused = false;
      if (visible) startAuto();
    }, { threshold: 0 }).observe(stage);
  }

  let rafScroll = 0;
  stage.addEventListener('scroll', () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => {
      rafScroll = 0;
      wrapScroll();
      syncCoverClasses();
      onActiveChange?.();
    });
  }, { passive: true });

  ctx.on?.('effects', () => {
    if (ctx.effectsOff) return stopAuto();
    const bounds = stage.getBoundingClientRect();
    visible = bounds.bottom > 0 && bounds.top < innerHeight;
    paused = false;
    startAuto();
  });
  ctx.on?.('motion', ({ motion }) => {
    if (motion === 'lite') {
      paused = true;
      stopAuto();
    }
  });

  return { pause: pauseTemporarily };
}

export function bindFoldDrag(stage, strip, move, reduced) {
  return bindFilmstrip(stage, strip, null, { reduced });
}

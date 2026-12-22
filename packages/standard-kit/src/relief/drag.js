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
  let resumeTimer = 0;
  let raf = 0;
  let last = 0;
  let carry = 0;

  const pauseTemporarily = () => {
    paused = true;
    clearTimeout(resumeTimer);
    if (!ctx.reduced) {
      resumeTimer = setTimeout(() => {
        paused = false;
        last = performance.now();
      }, 2800);
    }
  };

  enableDragScroll(stage, pauseTemporarily);
  enableDragScroll(strip, pauseTemporarily);
  stage.addEventListener('mouseenter', () => { paused = true; clearTimeout(resumeTimer); });
  stage.addEventListener('mouseleave', () => {
    if (!ctx.reduced) {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { paused = false; last = performance.now(); }, 1200);
    }
  });

  const tick = now => {
    raf = requestAnimationFrame(tick);
    if (!last) last = now;
    const dt = Math.min(2.2, (now - last) / 16.667 || 1);
    last = now;
    if (ctx.reduced || !visible || paused || document.hidden || document.querySelector('dialog.sh-xem[open]')) return;
    const max = stage.scrollWidth - stage.clientWidth;
    if (max <= 4) return;
    carry += 0.45 * dt;
    if (carry >= 1) {
      const step = Math.floor(carry);
      carry -= step;
      stage.scrollLeft = stage.scrollLeft + step >= max - 1 ? 0 : stage.scrollLeft + step;
    }
  };

  if (globalThis.IntersectionObserver) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible && !raf && !ctx.reduced && typeof requestAnimationFrame === 'function') {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }, { threshold: 0.25 }).observe(stage);
  }

  let rafScroll = 0;
  stage.addEventListener('scroll', () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => {
      rafScroll = 0;
      onActiveChange?.();
    });
  }, { passive: true });

  ctx.on?.('motion', ({ motion }) => {
    if (motion === 'lite') {
      paused = true;
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });

  return { pause: pauseTemporarily };
}

export function bindFoldDrag(stage, strip, move, reduced) {
  return bindFilmstrip(stage, strip, null, { reduced });
}

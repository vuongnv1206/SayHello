// Hiệu ứng ảnh chiều sâu 2.5D: dịch chuyển lớp tiền cảnh (.fg) và hậu cảnh (.bg)
// theo vị trí cuộn, con trỏ chuột và độ nghiêng điện thoại (Gyroscope).
// Tắt hoàn toàn khi ctx.reduced === true hoặc html[data-fx="off"].
export function depth25d(root = document, ctx) {
  const tier = ctx?.tier || ctx?.theme?.tier || root.documentElement?.dataset?.tier || 'basic';
  if (tier === 'premium' || tier === 'signature') {
    for (const img of root.querySelectorAll('.sh-gate img, .sh-scene:not([data-album]) figure img')) {
      if (img.closest('[data-no-zoom], .sh-album, .sh-xem, .sh-pair, [data-sh-depth]')) continue;
      const box = img.closest('figure, .cover-frame, .hero-frame, .portrait, .arch');
      if (!box || box.hasAttribute('data-sh-depth')) continue;
      const r = img.getBoundingClientRect();
      if (r.width > 0 && r.width < 110 && r.height < 110) continue;
      box.setAttribute('data-sh-depth', 'auto');
    }
  }
  const targets = [...root.querySelectorAll('.sh-pair:not(.no-fg), [data-sh-depth]')];
  if (!targets.length || ctx?.reduced) return () => {};

  const isOff = () => document.documentElement.dataset.fx === 'off';
  let tiltX = 0;
  let tiltY = 0;
  let raf = 0;

  const paint = () => {
    raf = 0;
    if (ctx?.reduced || isOff()) {
      for (const el of targets) {
        el.style.removeProperty('--sh-dx');
        el.style.removeProperty('--sh-dy');
        el.style.removeProperty('--sh-rx');
        el.style.removeProperty('--sh-ry');
        el.style.removeProperty('--sh-scroll-scale');
      }
      return;
    }
    const vh = window.innerHeight || 800;
    const amp = tier === 'signature' ? 10 : 7;
    for (const el of targets) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      // Chuẩn hoá vị trí phần tử trong khung nhìn [-1..1]
      const scrollNorm = Math.max(-1, Math.min(1, ((r.top + r.height * 0.5) - vh * 0.5) / (vh * 0.6)));
      const dx = Math.max(-amp, Math.min(amp, tiltX * amp));
      const dy = Math.max(-amp, Math.min(amp, tiltY * (amp * 0.8) + scrollNorm * (amp * 0.6)));
      el.style.setProperty('--sh-dx', `${dx.toFixed(1)}px`);
      el.style.setProperty('--sh-dy', `${dy.toFixed(1)}px`);
      if (tier === 'signature') {
        const rx = Math.max(-3.2, Math.min(3.2, tiltX * 3.2));
        const ry = Math.max(-3.2, Math.min(3.2, -tiltY * 2.6));
        const kb = 1.02 + Math.max(0, 1 - Math.abs(scrollNorm)) * 0.035;
        el.style.setProperty('--sh-rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--sh-ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--sh-scroll-scale', kb.toFixed(3));
      }
    }
  };

  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };

  const onPointer = e => {
    if (e.pointerType === 'touch') return;
    const w = window.innerWidth || 1200;
    const h = window.innerHeight || 800;
    tiltX = (e.clientX / w - 0.5) * 2;
    tiltY = (e.clientY / h - 0.5) * 2;
    schedule();
  };

  const onOrient = e => {
    if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
    tiltX = Math.max(-1, Math.min(1, e.gamma / 30));
    tiltY = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('deviceorientation', onOrient, { passive: true });
  ctx?.on?.('effects', schedule);
  schedule();

  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('deviceorientation', onOrient);
  };
}

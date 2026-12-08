// Hiệu ứng phản quang ánh kim / ép nhũ theo con trỏ chuột và góc nghiêng điện thoại.
// Cập nhật biến --sh-foil-x, --sh-foil-y trên phần tử [data-sh-foil] (tự gắn lên .sh-gate ở mẫu premium/signature).
export function foilFx(root = document, ctx) {
  if (ctx?.reduced) return () => {};
  const targets = [...root.querySelectorAll('[data-sh-foil]')];
  if (!targets.length) return () => {};

  const isOff = () => document.documentElement.dataset.fx === 'off';
  let fx = 50;
  let fy = 35;
  let raf = 0;

  const paint = () => {
    raf = 0;
    const x = isOff() ? 50 : fx;
    const y = isOff() ? 35 : fy;
    for (const el of targets) {
      el.style.setProperty('--sh-foil-x', `${x.toFixed(1)}%`);
      el.style.setProperty('--sh-foil-y', `${y.toFixed(1)}%`);
    }
  };

  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };

  const onPointer = e => {
    const w = window.innerWidth || 1200;
    const h = window.innerHeight || 800;
    fx = Math.max(5, Math.min(95, (e.clientX / w) * 100));
    fy = Math.max(5, Math.min(95, (e.clientY / h) * 100));
    schedule();
  };

  const onOrient = e => {
    if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
    fx = Math.max(5, Math.min(95, 50 + e.gamma * 1.4));
    fy = Math.max(5, Math.min(95, 50 + (e.beta - 45) * 1.1));
    schedule();
  };

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('deviceorientation', onOrient, { passive: true });
  ctx?.on?.('effects', schedule);
  schedule();

  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('deviceorientation', onOrient);
  };
}

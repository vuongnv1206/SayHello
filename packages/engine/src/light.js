// Lớp ánh sáng cho bìa và ảnh đôi: quầng sáng ấm bám con trỏ (hoặc đứng yên), hạt phim, viền tối.
// Chỉ là một phần tử phủ lên `el`; toàn bộ vẻ ngoài nằm trong base.css (`.sh-sang`).
// Bản lite và giảm chuyển động: quầng đứng yên ở giữa, không theo con trỏ, không zoom.

export const LIGHT_TONES = ['am', 'vang', 'lanh'];

export function anhSang(ctx, el, opts = {}) {
  if (!el || typeof document === 'undefined') return null;
  const tone = LIGHT_TONES.includes(opts.tone) ? opts.tone : 'am';
  const layer = document.createElement('div');
  layer.className = `sh-sang sh-sang-${tone}`;
  layer.setAttribute('aria-hidden', 'true');
  el.append(layer);
  if (ctx.reduced || typeof matchMedia !== 'function' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return layer;
  let raf = 0;
  el.addEventListener('pointermove', e => {
    if (raf || ctx.reduced) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      layer.style.setProperty('--sx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      layer.style.setProperty('--sy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }, { passive: true });
  el.addEventListener('pointerleave', () => { layer.style.removeProperty('--sx'); layer.style.removeProperty('--sy'); });
  return layer;
}

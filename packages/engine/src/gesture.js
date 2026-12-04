// Cử chỉ trên bìa: kéo tay để mở thiệp, và các lớp bìa nghiêng theo con trỏ.
// Nút "Mở thiệp" vẫn là cách mở chính; kéo chỉ là thêm một cách, nên bàn phím và bản nhẹ không đổi.

const SLOP = 8; // nhích dưới mức này vẫn tính là một cú chạm

// direction: 'up' | 'down' | 'side'. only: -1 hoặc 1 thì 'side' chỉ nhận kéo sang trái hoặc sang phải.
// Đặt trên bìa: --keo (0..1), --keo-x, --keo-y (px) và lớp .sh-dang-keo.
export function dragOpen(ctx, gate, { handle, direction = 'up', only = 0, distance = 110 } = {}) {
  const grip = typeof handle === 'string' ? gate.querySelector(handle) : handle;
  if (!grip || ctx.reduced) return;
  grip.style.touchAction = 'none';
  grip.classList.add('sh-keo-tay');
  const hint = document.createElement('i');
  hint.className = `sh-keo-goi ${direction}`;
  hint.setAttribute('aria-hidden', 'true');
  // Vật kéo là SVG thì mũi tên gắn vào khung HTML bọc ngoài
  (typeof SVGElement !== 'undefined' && grip instanceof SVGElement ? grip.parentElement : grip).append(hint);

  let start = null, moved = false, progress = 0;
  const paint = (p, x, y) => {
    progress = p;
    gate.style.setProperty('--keo', p.toFixed(3));
    gate.style.setProperty('--keo-x', `${x.toFixed(1)}px`);
    gate.style.setProperty('--keo-y', `${y.toFixed(1)}px`);
  };
  const move = e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    const along = direction === 'side' ? (only ? dx * only : Math.abs(dx)) : direction === 'down' ? dy : -dy;
    if (!moved && Math.hypot(dx, dy) < SLOP) return;
    moved = true;
    gate.classList.add('sh-dang-keo');
    const pull = Math.max(0, Math.min(along, distance * 1.25));
    paint(Math.min(1, pull / distance), direction === 'side' ? Math.sign(dx) * pull : 0, direction === 'side' ? 0 : direction === 'down' ? pull : -pull);
  };
  const end = e => {
    if (!start || e.pointerId !== start.id) return;
    start = null;
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', end);
    removeEventListener('pointercancel', end);
    const open = e.type === 'pointerup' && progress >= .6;
    gate.classList.remove('sh-dang-keo');
    paint(0, 0, 0);
    if (open) { hint.remove(); gate.querySelector('[data-open]')?.click(); }
  };
  grip.addEventListener('pointerdown', e => {
    if (ctx.opened || ctx.reduced || e.button > 0) return;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    moved = false;
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  });
  // Vừa kéo xong thì cú click trình duyệt tự phát ra không được tính; click do mã gọi vẫn đi qua
  grip.addEventListener('click', e => {
    if (!moved || !e.isTrusted) return;
    moved = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, { capture: true });
  grip.addEventListener('dragstart', e => e.preventDefault());
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { hint.remove(); grip.style.touchAction = ''; paint(0, 0, 0); } });
}

// Đặt --nx, --ny (-0.5..0.5) trên phần tử theo con trỏ; mẫu cho từng lớp dịch một quãng khác nhau.
export function parallax(ctx, el) {
  if (ctx.reduced || typeof matchMedia !== 'function' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let raf = 0;
  const set = (x, y) => { el.style.setProperty('--nx', x.toFixed(3)); el.style.setProperty('--ny', y.toFixed(3)); };
  el.addEventListener('pointermove', e => {
    if (raf || ctx.reduced) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.width && r.height) set((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
    });
  }, { passive: true });
  el.addEventListener('pointerleave', () => set(0, 0));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') set(0, 0); });
}

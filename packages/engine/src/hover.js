// Hiệu ứng rê chuột và chạm dùng chung cho mẫu. Chỉ chạy trong mount của mẫu (trình duyệt).
// Bản nhẹ hoặc khách bật giảm chuyển động: không làm gì, mọi thứ vẫn bấm được bình thường.

const fine = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

// Vật thể nghiêng nhẹ và sáng theo con trỏ. Đặt các biến CSS trên phần tử:
//   --rx, --ry (độ nghiêng, đơn vị deg), --mx, --my (vị trí con trỏ trong phần tử, đơn vị %), --hv (0 rồi 1 khi đang rê).
// Mẫu tự viết CSS dùng biến, ví dụ: transform: perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
export function hoverFx(ctx, targets, { tilt = 7 } = {}) {
  if (ctx.reduced || !fine()) return () => {};
  const els = [...(typeof targets === 'string' ? document.querySelectorAll(targets) : targets)];
  const off = [];
  for (const el of els) {
    let raf = 0;
    const set = (rx, ry, mx, my, hv) => {
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      el.style.setProperty('--my', `${my.toFixed(1)}%`);
      el.style.setProperty('--hv', String(hv));
    };
    const move = e => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        set((0.5 - y) * tilt * 2, (x - 0.5) * tilt * 2, x * 100, y * 100, 1);
      });
    };
    const leave = () => { if (raf) cancelAnimationFrame(raf); raf = 0; set(0, 0, 50, 50, 0); };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    off.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); leave(); });
  }
  const stop = () => off.forEach(f => f());
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  return stop;
}

// Chạm vào đâu thì hạt bung ra từ đúng điểm đó (cánh hoa, tia vàng...). Hạt là phần tử tạm trong body, tự xoá.
// style: { colors, count, size, spread } ; hình dáng do mẫu viết CSS cho .sh-hat (mặc định là chấm tròn).
export function burst(ctx, x, y, { colors = ['#f4d27a', '#fff2c4', '#e0a84a'], count = 14, size = 9, spread = 120 } = {}) {
  if (ctx.reduced || typeof document === 'undefined' || !document.body.animate) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'sh-hat';
    p.setAttribute('aria-hidden', 'true');
    const s = size * (0.6 + ((i * 37) % 10) / 12);
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;border-radius:50%;background:${colors[i % colors.length]};pointer-events:none;z-index:2147483000;`;
    document.body.append(p);
    const a = (i / count) * Math.PI * 2 + ((i * 53) % 7) / 10;
    const d = spread * (0.45 + ((i * 29) % 10) / 14);
    const anim = p.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${(Math.cos(a) * d).toFixed(0)}px,${(Math.sin(a) * d - 30).toFixed(0)}px) scale(.2)`, opacity: 0 },
    ], { duration: 650 + ((i * 41) % 300), easing: 'cubic-bezier(.2,.7,.3,1)' });
    anim.onfinish = () => p.remove();
  }
}

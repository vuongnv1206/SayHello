// Hiệu ứng theo con trỏ và ngón tay, có ở mọi thiệp: lướt qua thì rắc hạt thưa, hạt đang rơi né ra; chạm hay click ở đâu (cả trên bìa) cũng bung một nắm.
// Bộ máy tự gọi sau khi mount mọi cảnh. Cặp đôi tắt được (data.effects = false). Bản nhẹ hoặc giảm chuyển động: không làm gì.
// Mẫu chỉnh bằng `touch: { shape, colors }` trong defineTheme, hoặc `touch: false` khi mẫu tự làm hiệu ứng riêng.

export const TOUCH_SHAPES = {
  canh: 'M10 1C17 6 18 13 10 19C2 13 3 6 10 1Z',
  tim: 'M10 18C3 13 1 9 2 6C3 2 8 2 10 6C12 2 17 2 18 6C19 9 17 13 10 18Z',
  sao: 'M10 0Q11.5 8.5 20 10Q11.5 11.5 10 20Q8.5 11.5 0 10Q8.5 8.5 10 0Z',
  tron: 'M10 3a7 7 0 1 1 0 14a7 7 0 1 1 0-14Z',
  giay: 'M4 3L17 6L14 17L3 13Z',
};
const MAX_LIVE = 70;

export function touchFx(ctx, { shape = 'canh', colors } = {}) {
  if (ctx.reduced || ctx.data?.effects === false || typeof document === 'undefined' || !document.body?.animate) return () => {};
  const path = TOUCH_SHAPES[shape] || TOUCH_SHAPES.canh;
  const palette = colors?.length ? colors : ['#e9c474', '#f6a8b8', '#fff2c8'];
  const live = new Set(), dodged = new WeakMap();
  let off = false, last = { x: 0, y: 0, t: 0 }, n = 0;
  const rand = (a, b) => a + Math.random() * (b - a);

  const piece = (x, y, dx, dy, size, time) => {
    if (live.size >= MAX_LIVE) return;
    const el = document.createElement('i');
    el.className = 'sh-cham';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;pointer-events:none;z-index:2147483000;`;
    el.innerHTML = `<svg viewBox="0 0 20 20" width="100%" height="100%" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))"><path d="${path}"/></svg>`;
    el.querySelector?.('path')?.style.setProperty('fill', palette[n++ % palette.length]);
    document.body.append(el);
    live.add(el);
    const turn = rand(-260, 260);
    const anim = el.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
      { transform: `translate(${dx * .6}px,${dy * .45}px) rotate(${turn * .35}deg) scale(1.1)`, opacity: 1, offset: .22 },
      { transform: `translate(${dx * .92}px,${dy + 12}px) rotate(${turn * .75}deg) scale(1)`, opacity: .95, offset: .68 },
      { transform: `translate(${dx}px,${dy + 46}px) rotate(${turn}deg) scale(.7)`, opacity: 0 },
    ], { duration: time, easing: 'cubic-bezier(.2,.65,.35,1)' });
    anim.onfinish = () => { el.remove(); live.delete(el); };
  };

  // Vòng sáng loang ra đúng chỗ chạm
  const ring = (x, y) => {
    const el = document.createElement('i');
    el.className = 'sh-cham';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid ${palette[0]};box-shadow:0 0 18px ${palette[0]};pointer-events:none;z-index:2147483000;`;
    document.body.append(el);
    live.add(el);
    el.animate([{ transform: 'scale(.1)', opacity: .9 }, { transform: 'scale(1)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => { el.remove(); live.delete(el); };
  };

  // Hoa, giấy, bọt đang rơi (ambient) dạt ra khỏi con trỏ
  const dodge = (x, y) => {
    for (const el of document.querySelectorAll('.sh-roi i')) {
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, far = Math.hypot(dx, dy);
      if (far > 135 || performance.now() - (dodged.get(el) ?? -Infinity) < 650) continue;
      dodged.set(el, performance.now());
      // càng sát con trỏ càng văng xa, kèm xoay một vòng cho thấy rõ là vừa bị chạm
      const k = (70 + (1 - far / 135) * 80) / (far || 1);
      el.animate([{ translate: '0 0', scale: 1 }, { translate: `${(dx * k).toFixed(0)}px ${(dy * k - 28).toFixed(0)}px`, scale: 1.35, offset: .26 }, { translate: '0 0', scale: 1 }], { duration: 1500, easing: 'cubic-bezier(.2, .75, .3, 1)' });
    }
  };

  const quiet = e => off || ctx.reduced || ctx.root?.dataset?.fx === 'off' || e.target?.closest?.('input, textarea, select');
  // Trên bìa chỉ bung khi chạm, không rắc vệt theo tay kéo để không rối cử chỉ mở thiệp
  const move = (x, y, e) => {
    if (quiet(e) || !ctx.opened || e.target?.closest?.('.sh-gate')) return;
    const now = performance.now();
    if (now - last.t < 70) return;
    dodge(x, y);
    const far = Math.hypot(x - last.x, y - last.y);
    last = { x, y, t: now };
    if (far > 14) piece(x, y, rand(-30, 30), rand(-22, 12), rand(11, 17), rand(850, 1300));
  };
  const onMove = e => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY, e); };
  const onTouch = e => { const t = e.touches?.[0]; if (t) move(t.clientX, t.clientY, e); };
  const onDown = e => {
    if (quiet(e)) return;
    dodge(e.clientX, e.clientY);
    ring(e.clientX, e.clientY);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rand(-.2, .2), d = rand(55, 150);
      piece(e.clientX, e.clientY, Math.cos(a) * d, Math.sin(a) * d - 35, rand(14, 27), rand(1100, 1700));
    }
  };
  const events = [['pointermove', onMove], ['touchmove', onTouch], ['pointerdown', onDown]];
  for (const [name, fn] of events) addEventListener(name, fn, { passive: true });
  const stop = () => {
    off = true;
    for (const [name, fn] of events) removeEventListener(name, fn);
    live.forEach(el => el.remove()); live.clear();
  };
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  return stop;
}

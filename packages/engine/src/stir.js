// Vật trang trí khẽ đung đưa khi ngón tay hoặc con trỏ lướt trúng. Chỉ chạy trong mount (trình duyệt). Giữ tinh tế: biên độ nhỏ, nghỉ lâu.
// Dùng hình học thay cho sự kiện trên từng phần tử, nên hoạ tiết có pointer-events: none vẫn phản ứng và không chắn nút bấm.
// Chuyển động cộng thêm (composite: 'add') lên transform sẵn có của mẫu. Bản nhẹ hoặc giảm chuyển động: không làm gì.

// onTouch(x, y): gọi khi vừa chạm trúng vật, cách nhau ít nhất `gap` ms, để mẫu thêm một điểm nhấn nhỏ. Lướt vào chỗ trống thì không có gì.
export function stir(ctx, targets, { push = 4, turn = 2.5, reach = 6, gap = 1200, rest = 2400, onTouch } = {}) {
  if (ctx.reduced || typeof document === 'undefined' || !document.body?.animate) return () => {};
  const els = [...(typeof targets === 'string' ? document.querySelectorAll(targets) : targets)];
  const last = new WeakMap();
  let off = false, lastTouch = -Infinity;

  const shake = (el, dx, dy, deg, now) => {
    if (now - (last.get(el) ?? -Infinity) < rest) return false;
    last.set(el, now);
    const at = k => ({ transform: `translate(${(dx * k).toFixed(1)}px, ${(dy * k).toFixed(1)}px) rotate(${(deg * k).toFixed(1)}deg)` });
    el.animate([at(0), { ...at(1), offset: .3 }, { ...at(-.35), offset: .65 }, at(0)], { duration: 1400, easing: 'ease-in-out', composite: 'add' });
    return true;
  };
  const visible = r => r.width > 0 && r.bottom > 0 && r.top < innerHeight;

  const touch = (x, y) => {
    if (off || ctx.reduced) return;
    const now = performance.now();
    let hit = 0;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!visible(r) || x < r.left - reach || x > r.right + reach || y < r.top - reach || y > r.bottom + reach) continue;
      const side = x < r.left + r.width / 2 ? 1 : -1;
      if (shake(el, side * push, (y < r.top + r.height / 2 ? 1 : -1) * push * .5, side * turn, now)) hit++;
    }
    if (hit && onTouch && now - lastTouch >= gap) { lastTouch = now; onTouch(x, y); }
  };
  const pointer = e => { if (e.pointerType !== 'touch') touch(e.clientX, e.clientY); };
  // Điện thoại: khi trang đang cuộn thì pointermove bị huỷ, nên nghe thẳng sự kiện chạm
  const finger = e => { const t = e.touches?.[0]; if (t) touch(t.clientX, t.clientY); };
  const events = [['pointermove', pointer], ['pointerdown', pointer], ['touchstart', finger], ['touchmove', finger]];
  for (const [name, fn] of events) addEventListener(name, fn, { passive: true });
  const stop = () => { off = true; for (const [name, fn] of events) removeEventListener(name, fn); };
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  return stop;
}

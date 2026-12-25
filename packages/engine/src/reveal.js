// Khối trượt vào MỖI LẦN lướt tới, cả lướt xuống lẫn lướt ngược lên.
// Chỉ chạy trong mount của mẫu (trình duyệt). Bản nhẹ hoặc giảm chuyển động: không đụng gì, mọi thứ hiện sẵn.
// Lớp .sh-cho (đang chờ) và .sh-hien (đã vào); --tu = 1 là vào từ dưới, -1 là vào từ trên; --tre là độ trễ so le.
// Kiểu mặc định ở base.css; mẫu viết đè trong .theme-<id> để mỗi khối vào một kiểu.

// Chuyển động vào bắt đầu bằng clip-path che kín khối thì trình duyệt báo khối "đã đi khỏi màn hình" dù nó vẫn ở đó.
// Rút lúc ấy sẽ làm hiệu ứng chạy lại mãi và chữ không bao giờ hiện, nên xét thêm vị trí thật của khối.
const stillNear = (r, away) => r.height > 0 && r.bottom > -away && r.top < innerHeight + away && r.right > 0 && r.left < innerWidth;

export function reveal(ctx, targets, { step = 90, away = 80, classes: [WAIT, SHOW] = ['sh-cho', 'sh-hien'] } = {}) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const els = [...(typeof targets === 'string' ? document.querySelectorAll(targets) : targets)];
  if (!els.length) return;

  const show = list => {
    let n = 0;
    for (const el of list) {
      if (el.classList.contains(SHOW)) continue;
      el.style.setProperty('--tre', `${Math.min(n++, 5) * step}ms`);
      el.classList.add(SHOW);
    }
  };
  // Hai vùng khác nhau: vào khi đã ló lên màn hình, chỉ rút khi đã đi hẳn ra xa, nên mép màn hình không nhấp nháy
  const enter = new IntersectionObserver(
    entries => show(entries.filter(e => e.isIntersecting).map(e => e.target)),
    { rootMargin: '0px 0px -32px 0px' });
  const leave = new IntersectionObserver(entries => {
    for (const e of entries) {
      // đang gõ trong khối thì giữ nguyên
      if (e.isIntersecting || e.target.contains(document.activeElement) || stillNear(e.boundingClientRect, away)) continue;
      e.target.style.setProperty('--tu', e.boundingClientRect.top < 0 ? '-1' : '1');
      e.target.classList.remove(SHOW);
    }
  }, { rootMargin: `${away}px 0px` });

  // Cuộn kịch đáy thì khối cuối trang chắc chắn phải hiện
  const bottom = () => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 2) return;
    show(els.filter(el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight + away; }));
  };

  let started = false;
  const start = () => {
    if (ctx.reduced) return stop();
    if (started) return;
    started = true;
    for (const el of els) { enter.observe(el); leave.observe(el); }
    addEventListener('scroll', bottom, { passive: true });
  };
  const stop = () => {
    enter.disconnect();
    leave.disconnect();
    removeEventListener('scroll', bottom);
    for (const el of els) el.classList.remove(WAIT, SHOW);
  };

  for (const el of els) el.classList.add(WAIT);
  // Chờ bìa mở xong mới quan sát, để màn đầu cũng được trượt vào
  ctx.on('open', start);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  if (ctx.opened) start();
}

// Reusable scroll-triggered SVG stroke drawing (pathLength="1").
export function strokeDraw(ctx, targets, { duration = 950, rootMargin = '0px 0px -10% 0px' } = {}) {
  const roots = [...(typeof targets === 'string' ? document.querySelectorAll(targets) : targets)];
  const shapes = roots.flatMap(el => (el.matches?.('path,line,polyline,circle') ? [el] : [...el.querySelectorAll('path,line,polyline,circle')]));
  if (!shapes.length) return () => {};
  const showAll = () => {
    for (const s of shapes) {
      s.style.strokeDashoffset = '0';
      s.classList.add('is-drawn');
    }
  };
  if (ctx?.reduced || ctx?.effectsOff || typeof IntersectionObserver === 'undefined') {
    showAll();
    return () => {};
  }
  for (const s of shapes) {
    try { s.setAttribute('pathLength', '1'); } catch {}
    s.style.strokeDasharray = '1';
    s.style.strokeDashoffset = '1';
    s.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(.22,.68,.28,1)`;
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const s of e.target.querySelectorAll('path,line,polyline,circle')) {
        s.style.strokeDashoffset = '0';
        s.classList.add('is-drawn');
      }
      if (e.target.matches?.('path,line,polyline,circle')) e.target.style.strokeDashoffset = '0';
      io.unobserve(e.target);
    }
  }, { rootMargin });
  for (const r of roots) io.observe(r);
  ctx?.on?.('effects', ({ on }) => { if (!on) showAll(); });
  ctx?.on?.('motion', ({ motion }) => { if (motion === 'lite') showAll(); });
  return () => io.disconnect();
}

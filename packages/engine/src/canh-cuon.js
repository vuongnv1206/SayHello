// Cảnh điện ảnh theo cuộn: một khung ghim (sticky) cao hơn màn hình, tiến độ cuộn 0..1 ghi vào `--cuon`.
// Các lớp con (`.sh-lop`) tự trôi, phóng, mờ theo `--cuon` bằng CSS; bản lite và giảm chuyển động bỏ ghim,
// đặt `--cuon` cố định để cảnh vẫn trọn vẹn khi đứng yên.

export function canhCuon(ctx, el, opts = {}) {
  if (!el || typeof document === 'undefined') return () => {};
  const giu = Math.max(0, Number(opts.giu ?? 1.2)); // số "màn hình" cuộn được trong cảnh
  const dung = Math.max(0, Math.min(1, Number(opts.dung ?? 1)));
  const lite = () => ctx.reduced || document.documentElement?.dataset?.motion === 'lite';
  el.classList.add('sh-canh');
  el.style.setProperty('--giu', String(giu));
  if (lite()) { el.classList.add('sh-canh-tinh'); el.style.setProperty('--cuon', String(dung)); return () => {}; }
  let raf = 0;
  const ve = () => {
    raf = 0;
    if (lite()) { el.classList.add('sh-canh-tinh'); el.style.setProperty('--cuon', String(dung)); return; }
    el.classList.remove('sh-canh-tinh');
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const dai = Math.max(1, r.height - vh);
    const p = Math.max(0, Math.min(1, -r.top / dai));
    el.style.setProperty('--cuon', p.toFixed(4));
  };
  const hen = () => { if (!raf) raf = requestAnimationFrame(ve); };
  window.addEventListener('scroll', hen, { passive: true });
  window.addEventListener('resize', hen, { passive: true });
  ve();
  return () => { window.removeEventListener('scroll', hen); window.removeEventListener('resize', hen); if (raf) cancelAnimationFrame(raf); };
}

// Convert ordinary page scroll into a horizontal traversal without taking over
// wheel or touch events. The theme owns the sticky room and static layout.
export function pinGallery(c,el,track,query) {
  const wide=matchMedia(query);
  const frames=[...track.querySelectorAll('figure')];
  if(frames.length<2) return;
  let disposed=false;
  let stop;
  function layout() {
    if (disposed) return;
    stop?.();
    stop=null;
    el.classList.remove('sh-canh','sh-gallery-pinned');
    if (!wide.matches || c.effectsOff || c.reduced) return;
    el.classList.add('sh-gallery-pinned');
    const distance=track.offsetWidth-el.clientWidth;
    if (distance<=0) {
      el.classList.remove('sh-gallery-pinned');
      return;
    }
    el.style.setProperty('--travel',distance+'px');
    stop=canhCuon(c,el,{giu:distance/innerHeight});
  }
  c.on('effects',layout);
  c.on('motion',layout);
  window.addEventListener('resize',layout);
  function focusFrame(event) {
    if (!stop || !event.target.matches(':focus-visible')) return;
    const rect=event.target.getBoundingClientRect();
    const figure=event.target.closest('figure');
    if(figure && (rect.left<0 || rect.right>innerWidth)) {
      window.scrollTo({top:scrollY+el.getBoundingClientRect().top+
        Math.max(0,Math.min(track.offsetWidth-innerWidth,figure.offsetLeft+(figure.offsetWidth-innerWidth)/2)),behavior:'instant'});
    }
  }
  track.addEventListener('focusin',focusFrame);
  layout();
  return ()=>{
    disposed=true;
    stop?.();
    window.removeEventListener('resize',layout);
    track.removeEventListener('focusin',focusFrame);
    el.classList.remove('sh-canh','sh-gallery-pinned');
  };
}

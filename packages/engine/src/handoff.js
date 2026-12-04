/**
 * Nối cảnh mở thiệp: vật chính trên bìa bay vào đúng chỗ của nó ở màn đầu rồi bìa mới tan,
 * để khách thấy một tấm thiệp liền mạch chứ không phải hai trang khác nhau.
 * Dựng một bản sao của `dich` trên bìa, đặt trùng lên `nguon`, cho hiện dần rồi trượt về vị trí thật.
 * Trả về hàm huỷ (gọi khi khách bấm bỏ qua).
 */
export function noiCanh(vung, nguon, dich, { tre = 900, lau = 900, an = [] } = {}) {
  const rong = () => {};
  if (typeof window === 'undefined' || !vung || !nguon || !dich) return rong;
  let ban = null;
  const hen = setTimeout(() => {
    const a = nguon.getBoundingClientRect(), b = dich.getBoundingClientRect(), g = vung.getBoundingClientRect();
    if (!a.width || !a.height || !b.width || !b.height || typeof dich.animate !== 'function') return;
    ban = dich.cloneNode(true);
    ban.removeAttribute('id');
    ban.setAttribute('aria-hidden', 'true');
    ban.querySelectorAll('img').forEach(x => { x.loading = 'eager'; x.alt = ''; });
    Object.assign(ban.style, {
      position: 'absolute', left: `${b.left - g.left}px`, top: `${b.top - g.top}px`, width: `${b.width}px`, height: `${b.height}px`,
      maxWidth: 'none', margin: '0', zIndex: '8', pointerEvents: 'none', transformOrigin: '0 0', opacity: '0',
    });
    vung.append(ban);
    const dau = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
    ban.animate([
      { opacity: 0, transform: dau },
      { opacity: 1, transform: dau, offset: .35 },
      { opacity: 1, transform: 'none' },
    ], { duration: lau, easing: 'cubic-bezier(.45, .05, .25, 1)', fill: 'forwards' });
    setTimeout(() => { nguon.style.visibility = 'hidden'; }, lau * .36);
    an.forEach(x => x?.animate?.([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: lau * .5, fill: 'forwards' }));
  }, tre);
  return () => { clearTimeout(hen); ban?.remove(); nguon.style.visibility = ''; };
}

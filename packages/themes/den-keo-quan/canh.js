// Hành vi trong thân thiệp: bóng đoàn rước chạy khắp trang theo cuộn, vòng trạm lễ, mặt đèn album.
// Chỉ gọi trong mount (trình duyệt). Bản nhẹ: không gọi gì cả, mọi thứ là danh sách đứng yên.
import { kep } from './den.js';

const du = (x, m) => ((x % m) + m) % m;

/** Lớp bóng cố định sau nội dung: trôi chậm, và chạy nhanh theo đà cuộn. */
export function bongTrang(ctx) {
  if (typeof document === 'undefined' || document.querySelector('.dk-quang')) return;
  const lop = document.createElement('div');
  lop.className = 'dk-quang';
  lop.setAttribute('aria-hidden', 'true');
  lop.innerHTML = '<i class="xa"></i><i class="gan"></i>';
  document.body.prepend(lop);
  if (ctx.reduced) return;
  const [xa, gan] = lop.children;
  let khung = 0, truoc = 0, troi = 0, muot = scrollY;
  const nhip = now => {
    khung = 0;
    if (ctx.reduced || !ctx.opened) return;
    const dt = Math.min(.05, truoc ? (now - truoc) / 1000 : .016);
    truoc = now;
    troi += dt;
    muot += (scrollY - muot) * Math.min(1, dt * 6);
    for (const [el, cham, theo, tiLe] of [[gan, 22, .62, 1500 / 380], [xa, 7, .14, 1200 / 260]]) {
      const o = el.offsetHeight * tiLe;
      if (o) el.style.transform = `translate3d(${(du(troi * cham + muot * theo, o) - o).toFixed(1)}px,0,0)`;
    }
    khung = requestAnimationFrame(nhip);
  };
  const chay = () => { if (!khung && !ctx.reduced) { truoc = 0; khung = requestAnimationFrame(nhip); } };
  ctx.on('open', chay);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { cancelAnimationFrame(khung); xa.style.transform = gan.style.transform = ''; } });
  if (ctx.opened) chay();
}

/** Khung ảnh và mặt giấy nghiêng dần theo vị trí trên màn hình, như mặt đèn đang xoay tới. */
export function nghiengTheoCuon(ctx, ds) {
  if (ctx.reduced || !ds.length || typeof requestAnimationFrame !== 'function') return;
  let hen = false;
  const ve = () => {
    hen = false;
    if (ctx.reduced) return;
    for (const el of ds) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) continue;
      const p = kep((r.top + r.height / 2 - innerHeight / 2) / ((innerHeight + r.height) / 2), -1, 1);
      el.style.setProperty('--p', p.toFixed(3));
    }
  };
  const goi = () => { if (!hen) { hen = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi);
  ctx.on('open', goi);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') ds.forEach(el => el.style.removeProperty('--p')); });
  goi();
}

/** Vuốt ngang để đổi mặt. touch-action: pan-y nên cuộn dọc vẫn của trình duyệt. */
function vuotNgang(el, doi) {
  let x = null, y = 0, keo = false;
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; x = e.clientX; y = e.clientY; keo = false; });
  addEventListener('pointercancel', () => { x = null; });
  addEventListener('pointerup', e => {
    if (x === null) return;
    const dx = e.clientX - x, dy = e.clientY - y;
    x = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) { keo = true; doi(dx < 0 ? 1 : -1); }
  });
  // vừa vuốt xong thì không tính là bấm vào liên kết dưới ngón tay
  el.addEventListener('click', e => { if (keo) { keo = false; e.preventDefault(); e.stopPropagation(); } }, { capture: true });
  el.addEventListener('dragstart', e => e.preventDefault());
}

/**
 * Vòng xoay ngang dùng chung cho các trạm lễ và album.
 * root chứa: .dk-vong (vùng vuốt), [data-mat] (các mặt), [data-lui], [data-toi], [data-chon="i"], [data-so]
 */
export function vongXoay(ctx, root, { dau = 0, onDoi } = {}) {
  if (ctx.reduced || !root) return null;
  const san = root.querySelector('.dk-vong');
  const tat = [...root.querySelectorAll('[data-mat]')];
  // Buổi lễ khách không được mời (?n=) đã bị ẩn: không đưa vào vòng
  const mats = tat.filter(m => !m.hidden);
  if (!san || !mats.length) return null;
  let i = Math.max(0, mats.indexOf(tat[dau]));
  const ve = () => {
    mats.forEach((m, k) => {
      const lech = k - i;
      m.style.setProperty('--lech', String(lech));
      m.style.setProperty('--xa', String(Math.min(3, Math.abs(lech))));
      m.classList.toggle('la-truoc', !lech);
      m.classList.toggle('khuat', Math.abs(lech) > 1);
      m.inert = !!lech;
      if (lech) m.setAttribute('aria-hidden', 'true'); else m.removeAttribute('aria-hidden');
    });
    const that = tat.indexOf(mats[i]);
    root.querySelectorAll('[data-chon]').forEach(b => b.setAttribute('aria-current', String(+b.dataset.chon === that)));
    const lui = root.querySelector('[data-lui]'), toi = root.querySelector('[data-toi]');
    if (lui) lui.disabled = i === 0;
    if (toi) toi.disabled = i === mats.length - 1;
    const so = root.querySelector('[data-so]');
    if (so) so.textContent = `${i + 1} / ${mats.length}`;
    root.style.setProperty('--vi', String(i));
    onDoi?.(i);
  };
  const toi = k => { const moi = kep(k, 0, mats.length - 1); if (moi !== i) { i = moi; ve(); } };
  root.classList.add('is-vong');
  root.classList.toggle('mot-mat', mats.length < 2);
  root.querySelector('[data-lui]')?.addEventListener('click', () => toi(i - 1));
  root.querySelector('[data-toi]')?.addEventListener('click', () => toi(i + 1));
  root.querySelectorAll('[data-chon]').forEach(b => b.addEventListener('click', () => toi(mats.indexOf(tat[+b.dataset.chon]))));
  root.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    toi(i + (e.key === 'ArrowRight' ? 1 : -1));
  });
  vuotNgang(san, h => toi(i + h));
  // Chạm vào mặt bên cạnh để xoay nó ra trước
  san.addEventListener('click', e => {
    if (e.target !== san) return;
    const r = san.getBoundingClientRect();
    toi(i + (e.clientX > r.left + r.width / 2 ? 1 : -1));
  });
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    root.classList.remove('is-vong');
    tat.forEach(m => { m.inert = false; m.removeAttribute('aria-hidden'); m.classList.remove('khuat'); });
  });
  ve();
  return { toi, so: () => i };
}

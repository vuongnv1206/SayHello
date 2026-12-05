// Chất riêng của Ô Cửa Đông Dương: một ngày trôi qua ô cửa lá sách (lướt thiệp là nắng đi từ sớm mai,
// qua chiều vàng, tới lúc lên đèn), và ô cửa nhỏ khách tự mở để xem ngày cưới.
import { html, burst } from '@sayhello/engine';

// hai cánh lá sách khép trước tấm lịch
export const cuaLich = () => html`
  <div class="cdd-o" data-o-lich>
    <i class="cdd-o-canh trai" aria-hidden="true"></i><i class="cdd-o-canh phai" aria-hidden="true"></i>
    <button type="button" class="cdd-nut cdd-o-nut">Mở ô cửa xem ngày cưới</button>
  </div>`;

export function ganCuaLich(el, ctx, mau) {
  const o = el.querySelector('[data-o-lich]');
  if (!o) return;
  if (ctx.reduced) { o.remove(); return; }
  const nut = o.querySelector('button');
  const mo = () => {
    if (o.classList.contains('mo')) return;
    o.classList.add('mo');
    const r = o.getBoundingClientRect();
    setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .45, { colors: mau, count: 30, size: 10, spread: r.width * .65 }), 380);
    setTimeout(() => o.remove(), 1400);
  };
  o.addEventListener('click', mo);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') o.remove(); });
}

// lớp nắng phủ cả trang: --gio đi từ 0 (sớm mai) tới 1 (lên đèn) theo đà lướt
export function motNgay(ctx) {
  if (ctx.reduced || typeof document === 'undefined') return;
  const lop = document.createElement('div');
  lop.className = 'cdd-ngay sh-lop-hat';
  lop.setAttribute('aria-hidden', 'true');
  lop.innerHTML = '<i class="soc"></i><i class="chieu"></i><i class="den"></i><span class="gio"><b></b></span>';
  document.body.append(lop);
  let hen = 0;
  const ve = () => {
    hen = 0;
    const g = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    lop.style.setProperty('--gio', g.toFixed(3));
    lop.style.setProperty('--chieu', Math.max(0, 1 - Math.abs(g - .68) / .32).toFixed(3));
    lop.style.setProperty('--toi', Math.max(0, (g - .8) / .2).toFixed(3));
  };
  const goi = () => { hen ||= requestAnimationFrame(ve); };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi);
  ve();
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') lop.remove(); });
}

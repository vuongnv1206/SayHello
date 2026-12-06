// Mạch chuyện của Ấm Trà: lễ dâng trà của hai họ. Bộ ấm chén ở bìa đi theo khách suốt thiệp: tới mỗi mục,
// ấm nghiêng rót và chén đầy thêm một chút (mục đầu một phần ba, mục cuối đầy ắp). Lướt đi rồi lướt lại thì ấm rót lại.
// Tới lời cảm ơn, hai chén chạm nhau ("giao bôi") và hoa trà bung ra.
// Bản đứng yên (?tier=lite, giảm chuyển động): mọi chén hiện sẵn ở mức đầy của mục mình, không rót.
import { burst } from '@sayhello/engine';

const MUC = ['loi-moi', 'doi-lua', 'thoi-gian', 'lich-ngay', 'album', 'xac-nhan', 'mung-cuoi', 'loi-chuc', 'cam-on'];

const BO_TRA = `<div class="at-khay-wrap">
  <div class="at-am"></div><div class="at-tia"></div>
  <div class="at-chen-hang">
    <div class="at-chen-box at-chen-1"><div class="at-chen-hinh"></div><span class="at-chen-nuoc"></span><span class="at-khoi"></span></div>
    <div class="at-chen-box at-chen-2"><div class="at-chen-hinh"></div><span class="at-chen-nuoc"></span><span class="at-khoi"></span></div>
  </div>
  <div class="at-khay"></div>
</div>`;

export function rotTra(ctx, mau) {
  if (typeof document === 'undefined') return;
  const ds = MUC.map(id => ctx.scene(id)).filter(Boolean);
  if (!ds.length) return;
  const xem = typeof IntersectionObserver === 'function' && !ctx.reduced
    ? new IntersectionObserver(es => es.forEach(e => {
      const cum = e.target;
      const bat = e.isIntersecting;
      cum.classList.toggle('on', bat);
      if (bat && cum.dataset.giao && !cum.dataset.da) {
        cum.dataset.da = '1';
        // hai chén chạm nhau thì hoa trà bung ra
        setTimeout(() => {
          const r = cum.querySelector('.at-chen-hang')?.getBoundingClientRect();
          if (r && cum.classList.contains('on')) burst(ctx, r.left + r.width / 2, r.top + r.height * .3, { colors: mau(), count: 26, size: 1.1, spread: 90 });
        }, 1500);
      }
    }), { threshold: .55 })
    : null;

  ds.forEach((muc, i) => {
    const khung = muc.querySelector('.at-khung');
    if (!khung || khung.querySelector('.at-rot')) return;
    const cum = document.createElement('div');
    cum.className = 'at-rot';
    cum.setAttribute('aria-hidden', 'true');
    cum.setAttribute('data-no-zoom', '');
    cum.style.setProperty('--day', (ds.length > 1 ? .34 + .66 * i / (ds.length - 1) : 1).toFixed(2));
    if (i === ds.length - 1 && muc.id === 'cam-on') cum.dataset.giao = '1';
    cum.innerHTML = BO_TRA;
    khung.prepend(cum);
    xem?.observe(cum);
  });
}

// The tactile cover uses two aligned photographic states; no particle loop.
import { burst, dragOpen } from '@sayhello/engine';
const tam = el => {const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
export const NGHI_THUC = 650;
export function khoiTaoBia(el, ctx) {
  const cover = el.querySelector('.hn-bia');
  let timer;
  const open = () => { clearTimeout(timer); ctx.open(); };
  const unveil = () => {
    if (ctx.reduced || !cover) return open();
    if (cover.classList.contains('mo')) return;
    cover.classList.add('mo');
    timer = setTimeout(open, NGHI_THUC);
  };
  el.querySelector('[data-open]')?.addEventListener('click', unveil);
  el.querySelector('[data-skip]')?.addEventListener('click', open);
  dragOpen(ctx, el, { handle: '.hn-cover-picture', direction: 'up', distance: 100 });
}

export function khacLongNhan(el, ctx) {
  if (!el || typeof document === 'undefined') return;
  const chuEl = el.querySelector('.hn-khac-chu');
  const tenEl = el.querySelector('.hn-khac-ten');
  const khung = el.querySelector('.hn-long-nhan');
  const form = el.querySelector('form[data-sh="wish"]');
  const listEl = el.querySelector('[data-sh="wishes"]');
  if (!chuEl || !tenEl) return;

  const macDinh = chuEl.dataset.default || chuEl.textContent;
  const macDinhTen = tenEl.dataset.default || tenEl.textContent;

  const datChu = (loi, ten) => {
    const sach = String(loi || '').replace(/\s+/g, ' ').trim();
    const tacGia = String(ten || '').replace(/\s+/g, ' ').trim();
    chuEl.textContent = sach ? `“${sach}”` : macDinh;
    tenEl.textContent = tacGia ? `— ${tacGia} —` : macDinhTen;
  };

  if (form) {
    const msgInput = form.querySelector('textarea[name="message"]');
    const nameInput = form.querySelector('input[name="name"]');
    const sync = () => datChu(msgInput?.value, nameInput?.value);
    msgInput?.addEventListener('input', sync);
    nameInput?.addEventListener('input', sync);
  }

  const tiaKhac = () => {
    if (ctx.reduced || !khung) return;
    khung.classList.remove('vua-khac');
    void khung.offsetWidth;
    khung.classList.add('vua-khac');
    const [x, y] = tam(khung, 0.5, 0.5);
    burst(ctx, x, y, { colors: ['#fff6cc', '#e5c16c', '#ffd978'], count: 22, size: 8, spread: 145 });
  };

  ctx.on('wish', payload => {
    if (!payload) return;
    datChu(payload.message, payload.name);
    tiaKhac();
  });

  listEl?.addEventListener('click', e => {
    const item = e.target.closest('.sh-wish');
    if (!item) return;
    const ten = item.querySelector('b')?.textContent || '';
    const loi = item.querySelector('p')?.textContent || '';
    if (loi) {
      datChu(loi, ten);
      tiaKhac();
    }
  });
}

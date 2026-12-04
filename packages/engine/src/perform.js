// Dàn cảnh lớp thứ hai cho các khối dùng chung: tiêu đề, lịch, đếm ngược, phiếu hồi âm.
// Bộ máy chỉ gắn lớp và số thứ tự; mỗi mẫu tự viết chuyển động riêng trong theme.css:
//   .sh-san            khối đang chờ ngoài màn hình
//   .sh-san.sh-dien    khối đang diễn (gỡ khi lướt đi xa, lướt lại thì diễn lại)
//   --i                thứ tự của ô lịch, ô đếm ngược, từng hàng trong phiếu
//   form.sh-xong       vừa gửi hồi âm xong
import { reveal } from './reveal.js';
import { burst } from './hover.js';

const BLOCKS = 'h2, .sh-cal, .sh-cd, form.sh-form';
const PARTS = ['.sh-cal-grid > *', '.sh-cd > .u', 'form.sh-form > *'];

export function perform(ctx, root, { colors } = {}) {
  if (ctx.reduced || typeof document === 'undefined') return;
  const scope = `${root} .sh-scene`;
  const blocks = [...document.querySelectorAll(BLOCKS.split(', ').map(s => `${scope} ${s}`).join(', '))];
  for (const block of blocks) {
    for (const part of PARTS) {
      const index = new Map();
      for (const el of block.parentElement?.querySelectorAll(part) || []) {
        const n = index.get(el.parentElement) || 0;
        el.style.setProperty('--i', String(n));
        index.set(el.parentElement, n + 1);
      }
    }
  }
  reveal(ctx, blocks, { step: 0, classes: ['sh-san', 'sh-dien'] });
  ctx.on('rsvp', () => {
    if (ctx.reduced) return;
    for (const form of document.querySelectorAll(`${scope} form[data-sh="rsvp"]`)) {
      form.classList.remove('sh-xong');
      void form.offsetWidth; // để gửi lần nữa thì diễn lại
      form.classList.add('sh-xong');
      const r = form.querySelector('[type="submit"]')?.getBoundingClientRect();
      if (r?.width) burst(ctx, r.left + r.width / 2, r.top + r.height / 2, { colors, count: 26, size: 10, spread: 170 });
    }
  });
}

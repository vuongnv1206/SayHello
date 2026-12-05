// Mạch chuyện của Hiên Hoa Giấy: nhà đang trang hoàng cho ngày cưới. Mái hiên ở mép trên đi suốt thiệp,
// tới mỗi mục lại treo thêm một thứ: giàn hoa, đèn lồng, chữ hỷ, lụa đỏ, khóm hoa góc cột, dây đèn,
// thẻ lời chúc (mỗi lời chúc mới treo thêm một thẻ). Tới lời cảm ơn thì cả hiên lên đèn, hoa tung.
// Lướt ngược thì tháo dần. Bản đứng yên: không dựng mái hiên.
import { burst } from '@sayhello/engine';

const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const LUA = `<svg viewBox="0 0 400 60" preserveAspectRatio="none">
<path d="M0 0Q50 52 100 2Q150 52 200 2Q250 52 300 2Q350 52 400 0V12Q350 62 300 14Q250 62 200 14Q150 62 100 14Q50 62 0 12z" fill="#b3302c"/>
<path d="M0 6Q50 57 100 8Q150 57 200 8Q250 57 300 8Q350 57 400 6" fill="none" stroke="#f0c45e" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
// thứ tự treo, mỗi món gắn với một mục của thiệp
const VIEC = [['loi-moi', 'v-gian'], ['doi-lua', 'v-den'], ['thoi-gian', 'v-hy'], ['lich-ngay', 'v-lua'], ['album', 'v-goc'], ['xac-nhan', 'v-day'], ['loi-chuc', 'v-the'], ['cam-on', 'v-sang']];

export function trangHoang(ctx, mau) {
  if (ctx.reduced || typeof document === 'undefined' || typeof requestAnimationFrame !== 'function') return;
  const ds = VIEC.map(([id, lop]) => [ctx.scene(id), lop]).filter(([muc]) => muc);
  if (ds.length < 2) return;
  const body = document.body;
  const mai = document.createElement('div');
  mai.className = 'hg-mai';
  mai.setAttribute('aria-hidden', 'true');
  mai.setAttribute('data-no-zoom', '');
  mai.innerHTML = `<i class="m-ngoi"></i><span class="m-cua"><i></i><i></i></span>
<div class="m v-gian"><i class="g1"></i><i class="g2"></i></div>
<div class="m v-lua">${LUA}</div>
<div class="m v-day">${lap(15, i => `<i style="--i:${i};--v:${(Math.sin((i % 5) / 4 * Math.PI) * 16).toFixed(1)}px"></i>`)}</div>
<div class="m v-den">${lap(4, i => `<i class="d${i}"></i>`)}</div>
<div class="m v-hy"><i></i></div>
<div class="m v-goc"><i class="trai"></i><i class="phai"></i></div>
<div class="m v-the">${lap(4, i => `<i style="--i:${i}">囍</i>`)}</div>`;
  body.append(mai);
  body.classList.add('hg-co-mai');

  const the = mai.querySelector('.v-the');
  let cho = false, song = true, xong = false;
  const ve = () => {
    cho = false;
    if (!song) return;
    const H = innerHeight || 1;
    const day = scrollY + H >= document.documentElement.scrollHeight - 4;
    let so = 0;
    for (const [muc, lop] of ds) {
      const co = day || muc.getBoundingClientRect().top < H * .66;
      if (co) so++;
      if (lop === 'v-sang') {
        mai.classList.toggle('sang', co);
        if (co && !xong && ctx.opened) {
          const r = mai.getBoundingClientRect();
          setTimeout(() => burst(ctx, r.left + r.width / 2, r.bottom - 20, { colors: mau, count: 44, size: 12, spread: Math.min(420, r.width * .55) }), 350);
        }
        xong = co;
      } else mai.querySelector(`.${lop}`)?.classList.toggle('treo', co);
    }
    mai.classList.toggle('hien', ctx.opened && so > 0);
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  const tat = () => {
    if (!song) return;
    song = false;
    removeEventListener('scroll', goi);
    removeEventListener('resize', goi);
    mai.remove();
    body.classList.remove('hg-co-mai');
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => setTimeout(goi, 120));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  ctx.on('wish', () => {
    if (!song || the.children.length > 8) return;
    const moi = document.createElement('i');
    moi.textContent = '囍';
    moi.style.setProperty('--i', the.children.length);
    the.append(moi);
  });
  goi();
}

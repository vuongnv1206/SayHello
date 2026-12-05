// Mạch chuyện của Ô Cửa Đông Dương: khách đi qua từng ô cửa trong ngôi nhà ngày cưới, cô dâu chú rể
// dắt tay nhau đi trước dẫn đường. Giữa hai phần thiệp là một ô cửa: lướt tới thì hai cánh lá sách mở,
// rồi bước qua cửa vào gian kế. Trời đi dần từ sớm mai tới lúc lên đèn. Lướt ngược thì lùi ra, cửa khép.
// Bản đứng yên: không dựng ô cửa.

// đôi uyên ương nhìn từ sau lưng, áo dài và khăn vành
const DOI = `<svg viewBox="0 0 200 260" aria-hidden="true">
<ellipse cx="100" cy="250" rx="82" ry="8" fill="rgb(40 30 20 / .22)"/>
<g class="re"><path d="M52 206h14l-2 42h-11zM72 206h14l-1 42h-11z" fill="#f4efe4"/>
<path d="M50 78q19-12 38 0l12 40-8 4-8-22 12 110q-24 8-50 0l8-110-10 26-8-3z" fill="#2f5d7c"/>
<path d="M69 82v130" stroke="#244a64" stroke-width="2"/><circle cx="69" cy="52" r="17" fill="#e8bd9a"/>
<path d="M51 50q2-24 18-24t18 24q-18-9-36 0z" fill="#1f3f57"/><path d="M52 51q17-8 34 0v8q-17-7-34 0z" fill="#16120f"/></g>
<g class="dau"><path d="M120 214h10l-1 34h-8zM135 214h10l-2 34h-8z" fill="#f7e7dc"/>
<path d="M116 92q17-12 34 0l16 36-8 4-11-23 21 119q-32 12-70 0l19-119-14 22-7-5z" fill="#c4453f"/>
<path d="M112 196q22 8 48 0M108 214q27 9 56 0" stroke="#f2c766" stroke-width="2.5" fill="none" stroke-dasharray="3 6"/>
<circle cx="133" cy="66" r="16" fill="#eec3a2"/><path d="M117 66q0-19 16-19t16 19q0 15-16 16t-16-16z" fill="#1b1411"/>
<ellipse cx="133" cy="55" rx="23" ry="11" fill="none" stroke="#d9a441" stroke-width="7"/><circle cx="147" cy="73" r="4" fill="#fff7e8"/></g>
<path d="M99 118q8 14 14 6" stroke="#e8bd9a" stroke-width="7" fill="none" stroke-linecap="round"/>
</svg>`;

const h = (ten, cls) => `<span class="cdd-a a-${ten} ${cls}"></span>`;
const GIAN = [
  ['loi-moi', 'g-san', h('giay', 'q-giay trai') + h('giay', 'q-giay phai') + h('cau', 'q-cau trai') + h('cau', 'q-cau phai')],
  ['hai-nguoi', 'g-hien', h('day', 'q-day') + h('su', 'q-su trai') + h('su', 'q-su phai') + h('giay', 'q-giay phai')],
  ['thoi-gian', 'g-cong', h('vom', 'q-vom') + h('su', 'q-su trai') + h('su', 'q-su phai') + h('day', 'q-day')],
  ['xac-nhan', 'g-phong', h('day', 'q-day') + h('cau', 'q-cau trai') + h('bo', 'q-bo')],
  ['cam-on', 'g-toi', h('giay', 'q-giay trai') + h('giay', 'q-giay phai') + h('day', 'q-day') + h('cau', 'q-cau phai') + h('su', 'q-su trai')],
];

export function quaCua(ctx) {
  if (ctx.reduced || typeof document === 'undefined' || typeof requestAnimationFrame !== 'function') return;
  const cua = [];
  for (const [id, gian, do_] of GIAN) {
    const muc = ctx.scene(id);
    if (!muc) continue;
    const el = document.createElement('div');
    el.className = `cdd-nguong ${gian}`;
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('data-no-zoom', '');
    el.innerHTML = `<div class="q-khung-nhin">
<div class="q-gian"><i class="q-san"></i>${do_}<div class="q-doi">${DOI}</div></div>
<div class="q-tuong"><div class="q-cua"><i class="q-lo"></i><span class="cdd-canh trai q-canh"><i class="khep"></i></span><span class="cdd-canh phai q-canh"><i class="khep"></i></span>${h('khung', 'q-khung')}</div></div>
</div>`;
    muc.before(el);
    cua.push(el);
  }
  if (!cua.length) return;

  const kep = v => Math.min(1, Math.max(0, v));
  const em = t => t * t * (3 - 2 * t);
  let cho = false, song = true;
  const ve = () => {
    cho = false;
    if (!song) return;
    const H = innerHeight || 1, W = document.documentElement.clientWidth || 1;
    for (const el of cua) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > H + 50) continue;
      const p = kep((H * .45 - r.top) / Math.max(1, r.height - H + H * .45));
      const mo = em(kep(p / .5)), qua = em(kep((p - .38) / .62));
      const khung = el.querySelector('.q-cua');
      // phóng tới khi lòng cửa phủ kín màn hình
      const to = Math.max(W / (khung.offsetWidth * .6), H / (khung.offsetHeight * .56)) * 1.12;
      el.style.setProperty('--mo', mo.toFixed(3));
      el.style.setProperty('--qua', qua.toFixed(3));
      el.style.setProperty('--to', (1 + (to - 1) * qua * qua).toFixed(3));
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  const tat = () => {
    if (!song) return;
    song = false;
    removeEventListener('scroll', goi);
    removeEventListener('resize', goi);
    cua.forEach(el => el.remove());
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => setTimeout(goi, 150));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  goi();
}

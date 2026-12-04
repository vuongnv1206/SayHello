// Chiếc đèn kéo quân sáu mặt: markup tĩnh (dựng được trên máy chủ) và bộ quay có đà (chỉ trong trình duyệt).
// Góc quay tính bằng độ. Biến CSS trên phần tử .dk-den:
//   --goc  góc của thân đèn      --chay  vị trí đoàn rước trong giấy
//   --luc  độ văng của tua rua   --lua   độ sáng của ngọn nến (0..1)
import { html } from '@sayhello/engine';

export const GOC_DAU = -14;
const RAD = Math.PI / 180;
export const kep = (x, a, b) => Math.max(a, Math.min(b, x));
// Mặt càng quay nghiêng thì giấy càng tối
export const bongMat = (goc, k) => +kep((1 - Math.cos((goc + k * 60) * RAD)) * .74, 0, .8).toFixed(3);

const sau = f => Array.from({ length: 6 }, (_, k) => f(k));

export const denHTML = (cls = '') => html`
  <div class="dk-den ${cls}" style="--goc:${GOC_DAU}deg;--chay:0px;--luc:0deg">
    <i class="dk-hao"></i>
    <i class="dk-day"></i>
    <div class="dk-khoi">
      <div class="dk-than">
        ${sau(k => html`<div class="dk-mat" style="--k:${k};--s:${bongMat(GOC_DAU, k)}"><i class="giay"></i><i class="bong"></i><i class="khung"></i><i class="toi"></i></div>`)}
        ${sau(k => html`<i class="dk-mai" style="--k:${k};--s:${bongMat(GOC_DAU, k)}"></i>`)}
        ${sau(k => html`<i class="dk-vay" style="--k:${k};--s:${bongMat(GOC_DAU, k)}"></i>`)}
        <i class="dk-nap tren"></i><i class="dk-nap duoi"></i>
        ${sau(k => html`<i class="dk-goc" style="--k:${k}"></i>`)}
      </div>
    </div>
    <i class="dk-chop"></i>
    <i class="dk-tua-giua"></i>
  </div>`;

/**
 * Bộ quay: trôi chậm theo nhịp idle, vuốt hoặc bấm phím thì lấy đà rồi chậm dần.
 * onQuay(goc, v, t, quang) gọi mỗi khung hình; quang là số độ khách vừa tự quay thêm.
 */
export function taoQuay(ctx, den, { idle = 13, hamDa = 1.15, onQuay, song = () => true } = {}) {
  const mats = [...den.querySelectorAll('.dk-mat, .dk-mai, .dk-vay')];
  const s = { goc: GOC_DAU, v: idle, idle, giu: false, luc: 0, quang: 0 };
  let truoc = 0, t = 0, khung = 0, w = 0;
  const ve = () => {
    den.style.setProperty('--goc', `${s.goc.toFixed(2)}deg`);
    den.style.setProperty('--chay', `${(((s.goc * .85) / 60 + t * .2) * w).toFixed(1)}px`);
    den.style.setProperty('--luc', `${s.luc.toFixed(2)}deg`);
    for (const m of mats) m.style.setProperty('--s', bongMat(s.goc, +m.style.getPropertyValue('--k')));
  };
  const nhip = now => {
    khung = 0;
    if (ctx.reduced || !song()) return;
    const dt = Math.min(.05, truoc ? (now - truoc) / 1000 : .016);
    truoc = now;
    t += dt;
    w = den.querySelector('.dk-mat')?.offsetWidth || w;
    if (!s.giu) {
      s.goc += s.v * dt;
      const du = Math.abs(s.v - s.idle);
      if (du > 30) s.quang += Math.abs(s.v) * dt;
      s.v += (s.idle - s.v) * Math.min(1, dt * hamDa);
    }
    s.luc += (kep(s.v / 34, -24, 24) - s.luc) * Math.min(1, dt * 5);
    ve();
    onQuay?.(s, t);
    s.quang = 0;
    khung = requestAnimationFrame(nhip);
  };
  s.chay = () => { if (!khung && !ctx.reduced && typeof requestAnimationFrame === 'function') { truoc = 0; khung = requestAnimationFrame(nhip); } };
  s.dung = () => { if (khung) cancelAnimationFrame(khung); khung = 0; };
  s.day = them => { s.v = kep(s.v + them, -1100, 1100); };
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { s.dung(); s.goc = GOC_DAU; s.luc = 0; ve(); } });
  return s;
}

/** Vuốt ngang trên vùng `san` để quay đèn. */
export function vuotQuay(ctx, san, quay, { boQua = 'button, a, input' } = {}) {
  let tay = null;
  const di = e => {
    if (!tay || e.pointerId !== tay.id) return;
    const dx = e.clientX - tay.x, dt = Math.max(8, e.timeStamp - tay.t) / 1000;
    tay.x = e.clientX;
    tay.t = e.timeStamp;
    const do_ = dx * .62;
    quay.goc += do_;
    quay.quang += Math.abs(do_);
    tay.v = tay.v * .35 + (do_ / dt) * .65;
  };
  const het = e => {
    if (!tay || e.pointerId !== tay.id) return;
    quay.giu = false;
    // dừng tay rồi mới nhấc thì không còn đà
    quay.v = e.timeStamp - tay.t > 110 ? quay.idle : kep(tay.v * 1.15, -1100, 1100);
    tay = null;
    san.classList.remove('dang-vuot');
    removeEventListener('pointermove', di);
    removeEventListener('pointerup', het);
    removeEventListener('pointercancel', het);
  };
  san.addEventListener('pointerdown', e => {
    if (ctx.reduced || e.button > 0 || e.target.closest(boQua)) return;
    tay = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0 };
    quay.giu = true;
    san.classList.add('dang-vuot');
    quay.chay();
    addEventListener('pointermove', di, { passive: true });
    addEventListener('pointerup', het);
    addEventListener('pointercancel', het);
  });
}

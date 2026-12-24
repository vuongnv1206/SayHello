import { html, parts } from '@sayhello/engine';
import premium, { chiaAnh, cacLe, buoiMoi } from './premium/theme.js';

function cover(ctx) {
  const photo = chiaAnh(ctx).hero;
  return html`<div class="dusk">
    ${photo ? html`<img src="${photo}" alt="" fetchpriority="high">` : ''}
    <div class="dusk-invite">
      <p>${ctx.texts.coverTitle}</p>
      <h1>${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</h1>
      ${cacLe(ctx).map(({ e: event, i: index, chinh }) => {
        const date = parts(event.date);
        return date ? html`<time data-ev="${index}" datetime="${event.date}"${chinh ? html` data-chinh` : ''}>${date.dd} · ${date.mm} · ${date.y}</time>` : '';
      })}
      <p>${ctx.texts.kinhMoi} <strong>${ctx.guest('Quý khách')}</strong></p>
      <button type="button" data-open>${ctx.texts.open}</button>
    </div>
  </div>`;
}

function openCover(el, ctx) {
  const dates = [...el.querySelectorAll('time')];
  const main = buoiMoi(ctx, dates);
  dates.forEach(date => { date.hidden = date !== main; });
  el.querySelector('button').onclick = () => {
    if (ctx.reduced || el.classList.contains('dusk-opening')) return ctx.open();
    el.classList.add('dusk-opening');
    setTimeout(ctx.open, 620);
  };
}


function bindBook(el, ctx) {
  const list = el.querySelector('[data-sh="wishes"]');
  if (!list) return;
  const nav = document.createElement('nav');
  nav.className = 'gl-pages';
  nav.setAttribute('aria-label', 'Lật sổ lời chúc');
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const counter = document.createElement('span');
  previous.type = next.type = 'button';
  previous.textContent = '← Trước';
  next.textContent = 'Sau →';
  counter.setAttribute('aria-live', 'polite');
  nav.append(previous, counter, next);
  list.after(nav);
  let index = 0;
  let animation;
  function show(target) {
    const pages = [...list.querySelectorAll('.sh-wish')];
    const direction = Math.sign(target - index);
    index = Math.max(0, Math.min(target, pages.length - 1));
    pages.forEach((page, i) => { page.hidden = i !== index; });
    nav.hidden = pages.length < 2;
    previous.disabled = index === 0;
    next.disabled = index >= pages.length - 1;
    counter.textContent = pages.length ? (index + 1) + ' / ' + pages.length : '';
    animation?.cancel();
    if (direction && pages[index] && !ctx.reduced) {
      animation = pages[index].animate([
        { transform: 'perspective(850px) rotateY(' + direction * 45 + 'deg)', opacity: .4 },
        { transform: 'none', opacity: 1 }
      ], { duration: 440, easing: 'ease-out' });
    }
  }
  previous.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  show(0);
  new MutationObserver(() => show(0)).observe(list, { childList: true });
  let start;
  list.addEventListener('pointerdown', event => { start = event.clientX; });
  list.addEventListener('pointercancel', () => { start = null; });
  list.addEventListener('pointerup', event => {
    if (start != null && Math.abs(start - event.clientX) > 48) {
      show(index + Math.sign(start - event.clientX));
    }
    start = null;
  });
}

export default {
  ...premium,
  scenes: premium.scenes.map(scene => scene.kind === 'gate' ? {
    ...scene, render: cover, mount: openCover,
  } : scene.id === 'loi-chuc' ? {
    ...scene,
    mount(el, ctx) {
      scene.mount(el, ctx);
      bindBook(el, ctx);
    },
  } : scene),
  baseTheme: premium.id,
  id: 'gio-lanh-vip',
  name: 'Giờ Lành · VIP',
  tier: 'signature',
  tagline: 'Ánh chiều trên ảnh đôi, ánh sáng chuyển theo giờ lễ và đôi hạc khảm khép lại ngày cưới.',
  gateMs: 550,
  moment: { ...premium.moment, id: 'dusk-portrait', durationMs: 620 },
};

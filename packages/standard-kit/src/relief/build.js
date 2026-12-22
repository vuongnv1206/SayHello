import { html, parts } from '@sayhello/engine';
import { ngayDu } from '../helpers.js';
import { pictures } from '../layouts/edition.js';
import { buildCeremony } from '../layouts/ceremony.js';

function cover(ctx) {
  const { hero } = pictures(ctx);
  const { first, second, pair } = ctx.names;
  const label = ({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind]
    || ctx.texts.ceremony || 'Lễ thành hôn';
  const initials = [first, second].map(name => Array.from(name.trim().split(/\s+/).pop())[0]);
  return html`<div class="ed-cover">
    <div class="ed-front ${first.length + second.length > 28 ? 'long-pair' : ''}">
      <p class="ed-kicker">${label}</p>
      <div class="paper-stage">
        <div class="support" aria-hidden="true"></div>
        <div class="paper-print">
          ${hero ? html`<img src="${hero}" alt="${pair}" fetchpriority="high">` :
            html`<span class="emboss">${initials[0]} &amp; ${initials[1]}</span>`}
        </div>
        <div class="shutter left" aria-hidden="true"></div>
        <div class="shutter right" aria-hidden="true"></div>
      </div>
      <h1><span>${first}</span><i>&amp;</i><span>${second}</span></h1>
      <p class="ed-date">${ngayDu(parts(ctx.main?.date || ctx.date))}</p>
      <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
      <button type="button" data-open>Mở thiệp</button>
    </div>
  </div>`;
}

// The print arrives at the exact position of the real portrait, even with long names.
function mountCover(el, ctx) {
  const print = el.querySelector('.paper-print');
  const img = print.querySelector('img');
  if (img) {
    const fit = () => print.classList.toggle('landscape', img.naturalWidth > img.naturalHeight);
    if (img.complete) fit();
    else img.addEventListener('load', fit, { once:true });
  }
  el.querySelector('[data-open]').addEventListener('click', () => {
    const target = ctx.scene('mo-man')?.querySelector('.lead');
    if (!ctx.reduced && target && img) {
      const from = print.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (to.width && to.height) {
        print.style.setProperty('--travel', (to.top - from.top) + 'px');
      }
    }
    ctx.open();
  }, { once:true });
}

export function buildRelief() {
  const base = buildCeremony('relief');
  const durationMs = 1580;
  const gate = base.scenes.find(s => s.kind === 'gate');
  Object.assign(gate, { render:cover, mount:mountCover });
  const intro = base.scenes.find(s => s.id === 'mo-man');
  const mountIntro = intro.mount;
  intro.mount = (el, ctx) => {
    const img = el.querySelector('.lead img');
    if (img) {
      const fit = () => img.parentElement.classList.toggle('wide', img.naturalWidth > img.naturalHeight);
      img.addEventListener('load', fit, { once:true });
      if (img.complete) fit();
    }
    return mountIntro(el, ctx);
  };
  return { ...base, gateMs:durationMs + 40,
    moment:{...base.moment, verbLabel:'Dựng ảnh đôi', durationMs} };
}

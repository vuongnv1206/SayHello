import { familyDetails } from '@sayhello/engine';
import { html, br, parts, ambient, reveal } from '@sayhello/engine';
import {
  chiaAnh, giaDinh, ngayDu, gioCua, renderEvents, renderCountdownAndCal,
  renderGiftBlock, renderGuestbookBlock, renderRsvpBlock,
} from '../helpers.js';

// Draw the two halves together so the seal never depends on a CJK system font.
const seal = () => html`<svg class="pp-seal" viewBox="0 0 100 100" aria-hidden="true">
  ${[0, 48].map(x => html`<g transform="translate(${x} 0)" fill="none" stroke="currentColor" stroke-width="5">
    <path d="M4 15h44 M26 5v20 M8 25h36 M10 35h32v12H10z M16 48l4 11 M36 48l-4 11 M2 59h48 M9 70h34v18H9z"/>
  </g>`)}
</svg>`;
const photo = (src, alt, cls = '') => src ? html`<figure class="pp-photo ${cls}"><img src="${src}" alt="${alt}" loading="lazy"></figure>` : '';
const title = ctx => ctx.texts.ceremony || 'Lễ thành hôn';
const signature = n => html`<p class="pp-sign">${n.first} <i>&amp;</i> ${n.second}</p>`;
const dateText = ctx => ngayDu(parts(ctx.main?.date || ctx.date));
const roles = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];

function families(ctx) {
  return html`<div class="pp-families">${roles(ctx).map(role => {
    const f = giaDinh(ctx, role);
    if (!f) return '';
    return html`<div><p class="pp-label">${f.side || (role === 'bride' ? 'Nhà gái' : 'Nhà trai')}</p>
      ${f.father ? html`<p>Ông ${f.father}</p>` : ''}
      ${f.mother ? html`<p>Bà ${f.mother}</p>` : ''}
      ${familyDetails(f)}${f.address ? html`<small>${br(f.address)}</small>` : ''}</div>`;
  })}</div>`;
}

function cover(ctx, letter) {
  const n = ctx.names;
  const { hero } = chiaAnh(ctx);
  return html`<div class="pp-stage">
    <div class="pp-front">
      ${letter ? photo(hero, n.pair, 'pp-print') : seal()}
      <p class="pp-label">${ctx.kind ? title(ctx) : letter ? 'Thư mời cưới' : 'Hồng thiệp'}</p>
      <h1><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></h1>
      <p class="pp-date" data-ev="${ctx.events.indexOf(ctx.main)}">${dateText(ctx)}</p>
      <p class="pp-to">${letter ? 'Gửi' : ctx.texts.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest(letter && ctx.voice === 'than-mat' ? 'bạn' : 'Quý khách')}</strong></p>
      <button type="button" data-open>${letter ? 'Đọc thư' : 'Mở thiệp'}</button>
    </div>
  </div>`;
}

function greeting(ctx, letter) {
  const { names: n, texts: t, main } = ctx;
  const formal = ctx.voice === 'trang-trong';
  const { hero } = chiaAnh(ctx);
  const p = parts(main?.date || ctx.date);
  const time = ctx.kind && ctx.kind !== 'an-hoi' ? '' : gioCua(main?.date || ctx.date);
  const note = ctx.kind ? ({
    'bao-hy': 'Chúng tôi xin báo tin vui và gửi đến bạn những hình ảnh trong ngày cưới.',
    'cam-on': 'Cảm ơn bạn đã cùng chúng tôi làm nên một ngày đáng nhớ.',
    'an-hoi': 'Gia đình hai bên xin trân trọng báo tin lễ ăn hỏi của chúng tôi.',
  })[ctx.kind] : t.letter || (formal
    ? 'Chúng tôi trân trọng mời quý khách đến chung vui trong ngày cưới của hai chúng tôi.'
    : 'Chúng mình sắp về chung một nhà. Mong bạn sẽ đến, ngồi cùng bàn, chụp với chúng mình một tấm ảnh và ở lại kể cho nhau nghe những chuyện lâu rồi chưa kể.');
  return html`<div class="pp-page pp-intro">
    ${letter ? html`<div class="pp-letter pp-in">
      <p class="pp-label">${title(ctx)}</p>
      <h2>${ctx.invitation?.greeting||'Gửi'} ${ctx.guest(formal ? 'quý khách' : 'bạn')},</h2>
      ${note ? html`<p class="pp-message">${br(note)}</p>` : ''}
      ${signature(n)}
    </div>` : html`<div class="pp-in">
      ${ctx.families.length ? families(ctx) : seal()}
      <p class="pp-invite">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
      <p class="pp-label">${title(ctx)}</p>
      <h2 class="pp-couple">${n.firstFull}<i>&amp;</i>${n.secondFull}</h2>
    </div>`}
    <div class="pp-appointment" data-ev="${ctx.events.indexOf(main)}">
      ${p && !letter ? html`<div class="pp-day"><span>${p.weekday}</span><b>${p.d}</b><span>Tháng ${p.mo}<br>${p.y}</span></div>` : html`<p>${dateText(ctx)}</p>`}
      ${time ? html`<strong>${time} · ${main?.title || title(ctx)}</strong>` : ''}
      ${main?.lunar ? html`<small>${main.lunar}</small>` : ''}
      <p>${main?.venue || ctx.city}</p>
    </div>
    <nav>${ctx.kind !== 'cam-on' ? html`<a href="#su-kien">Xem địa điểm</a>` : ''}
    ${ctx.has('rsvp') ? html`<a href="#rsvp">Xác nhận tham dự</a>` : ''}</nav>
    ${!letter ? photo(hero, n.pair, 'pp-main pp-in') : ''}
  </div>`;
}

function pair(ctx, letter) {
  const images = chiaAnh(ctx);
  return html`<div class="pp-page pp-pair">
    ${letter ? photo(images.hero, ctx.names.pair, 'pp-main pp-in') : seal()}
    <div class="pp-duo">${roles(ctx).map(role => {
      const person = ctx.data[role];
      return html`<div class="pp-in">${photo(images[role], person.full || person.short)}
        <p class="pp-label">${role === 'bride' ? 'Cô dâu' : 'Chú rể'}</p>
        <h3>${letter ? person.full || person.short : person.short}</h3></div>`;
    })}</div>
    ${letter && ctx.families.length ? families(ctx) : ''}
  </div>`;
}

function section(id, label, render, props = {}) {
  return { id, kind: 'content', label, ...props, render: ctx => html`<div class="pp-page">
    <h2 class="pp-in">${label}</h2>${render(ctx)}
  </div>` };
}

export function buildPaperLayout(layout) {
  const letter = layout === 'letter';
  return {
    layout: 'scroll', gateMs: 740,
    moment: { id: layout, verb: 'open', verbLabel: letter ? 'Trải hai nếp thư' : 'Mở tờ hồng thiệp', trigger: 'click', durationMs: 740 },
    scenes: [
      { id: 'bia', kind: 'gate', label: 'Bìa thiệp', render: ctx => cover(ctx, letter),
        mount(el, ctx) { el.querySelector('[data-open]').addEventListener('click', () => ctx.open()); } },
      { id: 'mo-man', label: 'Lời mời', provides: ['when', 'where'], render: ctx => greeting(ctx, letter),
        mount(el, ctx) {
          ambient(ctx, { shape: 'canh', colors: letter ? ['#b6bfc7','#e9d8bf'] : ['#efbf98','#ca7666'], count: 8, size: 0.7 });
          reveal(ctx, '.pp-in', { step: 65 });
          el.querySelectorAll('nav a').forEach(a => a.addEventListener('click', e => {
            const target = ctx.scene(a.hash.slice(1));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
            target.focus({ preventScroll: true });
          }));
        } },
      { id: 'doi-lua', label: 'Đôi uyên ương', render: ctx => pair(ctx, letter) },
      section('su-kien', letter ? 'Hẹn gặp nhau' : 'Lịch lễ', ctx => html`
        ${letter ? renderEvents(ctx, 'pp') : ''}
        <div data-ev="${ctx.events.indexOf(ctx.main)}">${renderCountdownAndCal(ctx, 'pp')}</div>
        ${letter ? '' : renderEvents(ctx, 'pp')}`,
        { provides: ['when', 'where', 'map', 'countdown'] }),
      section('album', letter ? 'Ảnh gửi kèm' : 'Album ảnh cưới', ctx => html`
        <div class="pp-album">${chiaAnh(ctx).album.map((src,i) => photo(src, 'Ảnh cưới ' + (i+1)))}</div>`,
        { provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0 }),
      section('rsvp', 'Xác nhận tham dự', ctx => html`
        ${letter ? html`<p class="pp-reply">Gửi ${ctx.names.pair},</p>` : seal()}
        ${renderRsvpBlock(ctx, 'pp')}`, { provides: ['rsvp'] }),
      section('mung-cuoi', 'Mừng cưới', ctx => renderGiftBlock(ctx, 'pp'), { provides: ['gift'], when: ctx => ctx.accounts.length > 0 }),
      section('luu-but', 'Sổ lời chúc', ctx => renderGuestbookBlock(ctx, 'pp'), { provides: ['guestbook'] }),
      { id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn', render: ctx => html`<div class="pp-page pp-end">
        ${photo(chiaAnh(ctx).thanks, ctx.names.pair, 'pp-main pp-in')}
        ${letter ? '' : seal()}
        <h2>${ctx.texts.thankHeading || 'Lời cảm ơn'}</h2>
        <p>${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : (letter ? 'Cảm ơn bạn đã dành thời gian đọc lá thư này.' : 'Hai gia đình trân trọng cảm ơn quý khách đã dành thời gian chung vui.')}</p>
        ${signature(ctx.names)}</div>` },
    ],
  };
}

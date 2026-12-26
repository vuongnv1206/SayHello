import {spray,marker,bellGifts} from './bells.js';
import { br, html, reveal, perform, ambient, hoverFx, dragOpen, parts } from '@sayhello/engine';
import {
  chiaAnh,
  ngayDu,
  gioCua,
  pad2,
  renderCouplePortraits,
  renderEvents,
  renderCountdownAndCal,
  renderRsvpBlock,
  renderGuestbookBlock,

} from '../helpers.js';

export function buildFolioLayout(topic) {
  const cls = 'sk-fl';
  const colors = topic.ambientColors?.[topic.id] || ['#d4b27a', '#f3e5cc'];
  return {
    layout: 'folio',
    gateMs: 550,
    moment: { id: `${topic.id}-folio`, verb: 'open', verbLabel: 'Mở hai cánh thiệp', trigger: 'click', durationMs: 550 },
    scenes: [
      {
        id: 'bia',
        kind: 'gate',
        label: 'Bìa thiệp',
        render(ctx) {
          const { names: n, main, texts: t } = ctx;
          const dp = parts(main?.date || ctx.date);
          return html`
            <div class="${cls}-bia" data-sk-bia>
              <div class="${cls}-wing ${cls}-wing-l" aria-hidden="true"></div>
              <div class="${cls}-wing ${cls}-wing-r" aria-hidden="true"></div>
              <div class="${cls}-arch">
                ${topic.corner ? html`<span class="${cls}-corner ${cls}-c-tl">${topic.corner}</span><span class="${cls}-corner ${cls}-c-tr">${topic.corner}</span>` : ''}
                <div class="lan-portrait">
                  ${chiaAnh(ctx).hero?html`<img fetchpriority="high" src="${chiaAnh(ctx).hero}" alt="${n.pair}">`:''}
                  ${spray()}
                </div>
                <p class="${cls}-kicker">${t.ceremony || 'Lễ thành hôn'}</p>
                <h1 class="${cls}-bia-title"><span class="${cls}-np">${n.first}</span><span class="${cls}-amp"> &amp; </span><span class="${cls}-np">${n.second}</span></h1>
                ${dp ? html`<p class="${cls}-bia-date">${pad2(dp.d)} · ${pad2(dp.mo)} · ${dp.y}</p>` : ''}
                <p class="${cls}-bia-guest">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                <button type="button" class="${cls}-nut-mo" data-open>Mở thiệp</button>
              </div>
            </div>
          `;
        },
        mount(el, ctx) {
          const bia = el.querySelector('[data-sk-bia]');
          const btn = el.querySelector('[data-open]');
          dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 80 });
          btn?.addEventListener('click', () => {
            if (ctx.reduced) return ctx.open();
            bia?.classList.add('mo');
            setTimeout(() => ctx.open(), 500);
          });
        },
      },
      {
        id: 'mo-man',
        kind: 'content',
        label: 'Lời chào',
        provides: ['when', 'where'],
        render(ctx) {
          const { names: n, main, texts: t, city } = ctx;
          const dp = parts(main?.date || ctx.date);
          const gio = ['cam-on','bao-hy'].includes(ctx.kind) ? '' : gioCua(main?.date || ctx.date);
          const anh = chiaAnh(ctx);
          return html`
            <div class="${cls}-sec ${cls}-sheet-wrap">
              <div class="${cls}-sheet">
                <div class="${cls}-hero-copy">
                  <p class="${cls}-kicker ${cls}-r">${t.ceremony || 'Lễ thành hôn'}</p>
                  <h2 class="${cls}-hero-name ${cls}-r"><span class="${cls}-np">${n.first}</span> <em>&amp;</em> <span class="${cls}-np">${n.second}</span></h2>
                  ${dp ? html`<p class="${cls}-hero-when ${cls}-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="${cls}-ev-lunar ${cls}-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="${cls}-addr ${cls}-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                </div>
                ${anh.hero ? html`<figure class="${cls}-arch-photo ${cls}-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              </div>
            </div>
          `;
        },
        mount(_el, ctx) {
          ambient(ctx, { shape: 'canh', colors, count: 10, size: 0.8 });
          reveal(ctx, `.theme-${ctx.theme.id} .sh-scene .${cls}-r`, { step: 48 });
          perform(ctx, `.theme-${ctx.theme.id}`, { colors });
          hoverFx(ctx, `.theme-${ctx.theme.id} .sh-scene .${cls}-card`, { tilt: 3 });
        },
      },
      {
        id: 'hai-gia-dinh',
        kind: 'content',
        label: 'Hai gia đình',
        render(ctx) {
          const anh = chiaAnh(ctx);
          return html`
            <div class="${cls}-sec ${cls}-center">
              <p class="${cls}-kicker ${cls}-r">Gia đình hai bên</p>
              <h2 class="${cls}-h2 ${cls}-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.kind === 'cam-on' ? 'Hai gia đình' : ctx.invitation?.greeting || 'Trân trọng kính mời')}</h2>
              ${ctx.group?.note ? html`<p class="${cls}-lead ${cls}-r">${ctx.group.note}</p>` : ''}

              ${renderCouplePortraits(ctx, anh, cls)}
            </div>
          `;
        },
      },
      {
        id: 'su-kien',
        kind: 'content',
        label: 'Thời gian và địa điểm',
        provides: ['when', 'where', 'map', 'countdown'],
        render(ctx) {
          return html`
            <div class="${cls}-sec ${cls}-center">
              <p class="${cls}-kicker ${cls}-r">Lịch trình</p>
              <h2 class="${cls}-h2 ${cls}-r">Thời gian &amp; Địa điểm</h2>
              ${renderEvents(ctx, cls, marker)}
              ${renderCountdownAndCal(ctx, cls)}
            </div>
          `;
        },
      },
      {
        id: 'album',
        kind: 'content',
        label: 'Album ảnh cưới',
        provides: ['album'],
        when: (ctx) => chiaAnh(ctx).album.length > 0,
        render(ctx) {
          const { album } = chiaAnh(ctx);
          return html`
            <div class="${cls}-sec ${cls}-center">
              <p class="${cls}-kicker ${cls}-r">Kỷ niệm</p>
              <h2 class="${cls}-h2 ${cls}-r">Album ảnh cưới</h2>
              <div class="${cls}-album-stack">
                ${album.map((src, i) => html`
                  <figure class="${cls}-card ${cls}-album-card ${cls}-r">
                    <img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" />
                  </figure>
                `)}
              </div>
            </div>
          `;
        },
      },
      {
        id: 'rsvp',
        kind: 'content',
        label: 'Xác nhận tham dự',
        provides: ['rsvp'],
        render(ctx) {
          return html`
            <div class="${cls}-sec ${cls}-center">
              <p class="${cls}-kicker ${cls}-r">Phúc đáp</p>
              <h2 class="${cls}-h2 ${cls}-r">Xác nhận tham dự</h2>
              ${renderRsvpBlock(ctx, cls)}
            </div>
          `;
        },
      },
      {
        id: 'mung-cuoi',
        kind: 'content',
        label: 'Mừng cưới',
        provides: ['gift'],
        when: (ctx) => (ctx.accounts || []).length > 0,
        render(ctx) {
          return html`
            <div class="${cls}-sec ${cls}-center">

              <h2 class="${cls}-h2 ${cls}-r">Mừng cưới</h2>
              ${bellGifts(ctx)}
            </div>
          `;
        },
      },
      {
        id: 'luu-but',
        kind: 'content',
        label: 'Sổ lời chúc',
        provides: ['guestbook'],
        render(ctx) {
          return html`
            <div class="${cls}-sec ${cls}-center">
              <p class="${cls}-kicker ${cls}-r">Lời chúc</p>
              <h2 class="${cls}-h2 ${cls}-r">Sổ lời chúc</h2>
              ${renderGuestbookBlock(ctx, cls)}
            </div>
          `;
        },
      },
      {
        id: 'cam-on',
        kind: 'finale',
        label: 'Lời cảm ơn',
        render(ctx) {
          const anh = chiaAnh(ctx);
          const { names: n, texts: t } = ctx;
          return html`
            <div class="${cls}-sec ${cls}-center ${cls}-finale">
              <div class="${cls}-sheet">
                ${anh.thanks ? html`<figure class="${cls}-arch-photo ${cls}-r"><img src="${anh.thanks}" alt="Cảm ơn" loading="lazy" /></figure>` : ''}
                <h2 class="${cls}-h2 ${cls}-r">${t.thankHeading || 'Trân trọng cảm ơn'}</h2>
                <p class="${cls}-lead ${cls}-r">${t.thanksCustom ? br(t.thanksCustom) : t.thankBody || 'Sự hiện diện và lời chúc phúc của bạn là món quà quý giá nhất đối với chúng mình.'}</p>
                <div class="lan-signature">${spray()}<p class="${cls}-sign ${cls}-r">${n.first} &amp; ${n.second}</p></div>
              </div>
            </div>
          `;
        },
      },
    ],
  };
}

import { br, html, reveal, perform, ambient, hoverFx, dragOpen, parts } from '@sayhello/engine';
import {
  chiaAnh,
  ngayDu,
  gioCua,
  pad2,
  renderFamilies,
  renderCouplePortraits,
  renderEvents,
  renderCountdownAndCal,
  renderRsvpBlock,
  renderGuestbookBlock,
  renderGiftBlock,
} from '../helpers.js';

export function buildLookbookLayout(topic) {
  const cls = 'sk-lb';
  const colors = topic.ambientColors?.[topic.id] || ['#d4b27a', '#f3e5cc'];
  return {
    layout: 'lookbook',
    gateMs: 520,
    moment: { id: `${topic.id}-lookbook`, verb: 'open', verbLabel: 'Mở trang bìa', trigger: 'click', durationMs: 520 },
    scenes: [
      {
        id: 'bia',
        kind: 'gate',
        label: 'Bìa thiệp',
        render(ctx) {
          const { names: n, main, texts: t } = ctx;
          const dp = parts(main?.date || ctx.date);
          const anh = chiaAnh(ctx);
          return html`
            <div class="${cls}-bia" data-sk-bia>
              ${anh.hero ? html`<img class="${cls}-bia-bg" src="${anh.hero}" alt="" aria-hidden="true" />` : ''}
              <div class="issue-title" aria-hidden="true">${ctx.kind ? ctx.texts.ceremony : 'Ngày cưới'}</div>
              <div class="${cls}-bia-scrim" aria-hidden="true"></div>
              <div class="${cls}-bia-in">
                <p class="${cls}-kicker-light">${t.ceremony || 'Lễ thành hôn'}</p>
                <h1 class="${cls}-bia-title"><span class="${cls}-np">${n.first}</span> <em>&amp;</em> <span class="${cls}-np">${n.second}</span></h1>
                ${dp ? html`<p class="${cls}-bia-date">${pad2(dp.d)} · ${pad2(dp.mo)} · ${dp.y}</p>` : ''}
                <p class="${cls}-bia-guest">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                <button type="button" class="${cls}-nut-mo" data-open>Mở thiệp →</button>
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
            setTimeout(() => ctx.open(), 480);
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
            <div class="${cls}-sec ${cls}-hero">
              <div class="${cls}-hero-grid">
                <div class="${cls}-hero-copy">
                  <div class="${cls}-date-badge ${cls}-r">
                    ${dp ? html`<span class="${cls}-big-day">${pad2(dp.d)}</span><span class="${cls}-month-yr">Tháng ${dp.mo}<br/>${dp.y}</span>` : ''}
                  </div>
                  <p class="${cls}-kicker ${cls}-r">${t.ceremony || 'Lễ thành hôn'}</p>
                  <h2 class="${cls}-hero-name ${cls}-r"><span class="${cls}-np">${n.first}</span> <em>&amp;</em> <span class="${cls}-np">${n.second}</span></h2>
                  ${dp ? html`<p class="${cls}-hero-when ${cls}-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="${cls}-ev-lunar ${cls}-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="${cls}-addr ${cls}-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                  <div class="${cls}-ornament ${cls}-r">${anh.album.length ? html`<a href="#album">Xem bộ ảnh ↓</a>` : ''}</div>
                </div>
                ${anh.hero ? html`<figure class="${cls}-hero-frame ${cls}-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              </div>
            </div>
          `;
        },
        mount(_el, ctx) {
          const photos = document.querySelectorAll('.sk-lb-album-item img');
          for (const photo of photos) {
            const fit = () => {
              photo.parentElement.classList.toggle('landscape', photo.naturalWidth > photo.naturalHeight);
            };
            if (photo.complete) fit();
            else photo.addEventListener('load', fit, { once: true });
          }
          ambient(ctx, { shape: 'canh', colors, count: 12, size: 0.85 });
          reveal(ctx, `.theme-${ctx.theme.id} .sh-scene .${cls}-r`, { step: 70 });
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
            <div class="${cls}-band-alt">
              <div class="${cls}-sec">
                <p class="${cls}-kicker ${cls}-r">Hai gia đình</p>
                <h2 class="${cls}-h2 ${cls}-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.kind === 'cam-on' ? 'Hai gia đình' : ctx.invitation?.greeting || 'Trân trọng kính mời')}</h2>
                ${ctx.group?.note ? html`<p class="${cls}-lead ${cls}-r">${ctx.group.note}</p>` : ''}
                ${renderFamilies(ctx, cls)}
                ${renderCouplePortraits(ctx, anh, cls)}
              </div>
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
            <div class="${cls}-sec">
              <p class="${cls}-kicker ${cls}-r">Thời gian &amp; Địa điểm</p>
              <h2 class="${cls}-h2 ${cls}-r">${ctx.kind ? ctx.texts.ceremony : 'Chương trình ngày cưới'}</h2>
              ${renderEvents(ctx, cls)}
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
            <div class="${cls}-band-alt">
              <div class="${cls}-sec">
                <p class="${cls}-kicker ${cls}-r">Khoảnh khắc</p>
                <h2 class="${cls}-h2 ${cls}-r">Album ảnh cưới</h2>
                <div data-album-layout="editorial" class="${cls}-editorial-album">
                  ${album.map((src, i) => html`
                    <figure class="${cls}-album-item ${i % 2 === 0 ? `${cls}-wide` : `${cls}-tall`} ${cls}-r">
                      <img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" />
                      ${ctx.captions[ctx.album.indexOf(src)] ? html`<figcaption>${ctx.captions[ctx.album.indexOf(src)]}</figcaption>` : ''}
                    </figure>
                  `)}
                </div>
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
            <div class="${cls}-sec">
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
            <div class="${cls}-band-alt">
              <div class="${cls}-sec">
                <p class="${cls}-kicker ${cls}-r">Hộp quà</p>
                <h2 class="${cls}-h2 ${cls}-r">Mừng cưới</h2>
                ${renderGiftBlock(ctx, cls)}
              </div>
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
            <div class="${cls}-sec">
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
            <div class="${cls}-band-deep">
              <div class="${cls}-sec ${cls}-finale">
                ${anh.thanks ? html`<figure class="${cls}-finale-img ${cls}-r"><img src="${anh.thanks}" alt="Cảm ơn" loading="lazy" /></figure>` : ''}
                <h2 class="${cls}-h2-light ${cls}-r">${t.thankHeading || 'Trân trọng cảm ơn'}</h2>
                <p class="${cls}-finale-note ${cls}-r">${t.thanksCustom ? br(t.thanksCustom) : t.thankBody || 'Sự hiện diện và lời chúc phúc của bạn là món quà quý giá nhất đối với chúng mình.'}</p>
                <p class="${cls}-sign ${cls}-r">${n.first} &amp; ${n.second}</p>
              </div>
            </div>
          `;
        },
      },
    ],
  };
}

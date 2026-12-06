import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, dragOpen, burst, mapUrl, qrUrl, parts,
} from '@sayhello/engine';

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)}:${p.mi}` : `${Number(p.h)}:00`) : '';
};

function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  const hero = nhan(rieng('hero'));
  const groom = nhan(rieng('groom'));
  const bride = nhan(rieng('bride'));
  const thanks = nhan(rieng('thanks'));
  const pool = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  return { hero: hero || pool[0] || '', groom: groom || pool[1] || hero || '', bride: bride || pool[2] || hero || '', thanks: thanks || pool[3] || hero || '', album: pool.length ? pool : (ctx.album || []) };
}

const chuDe = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'hoang-hon',
  name: 'Hoàng Hôn Biển Tím',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'split' },
  voice: 'than-mat',
  themeColor: '#3b1d4a',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Mặt trời lặn xuống đường chân trời, nền gradient chuyển sắc hoàng hôn theo cuộn trang và khung kính bokeh.',
  gateMs: 620,
  moment: { id: 'hoang-hon-bien-tim', verb: 'eclipse', verbLabel: 'Chạm mặt trời hoàng hôn', trigger: 'click', durationMs: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#fb923c', '#f472b6', '#fde68a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa hoàng hôn' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('tim-hoang-hon', 'Hoàng Hôn Tím & Cam', 'Chuyển sắc từ cam rực sang tím thẫm chiều biển.', ['#3b1d4a', '#fb923c', '#fff3e6'], {
      '--sh-bg': '#241236', '--sh-surface': '#341b4b', '--sh-panel': '#341b4b', '--sh-ink': '#fff3e6',
      '--sh-accent': '#fb923c', '--sh-accent-ink': '#241236', '--sh-foil': '#fde68a', '--sh-soft': 'rgba(251,146,60,.25)',
      '--hh-top': '#7c2d4a', '--hh-mid': '#3b1d4a', '--hh-bot': '#17112e', '--hh-accent': '#fb923c', '--hh-ink': '#fff3e6', '--hh-muted': '#e2c8dc',
    }),
    chuDe('ho-phach', 'Chiều Vàng Hổ Phách', 'Nắng vàng hổ phách ấm áp, nâu đồng và kem sáng.', ['#4a2511', '#f59e0b', '#fffbeb'], {
      '--sh-bg': '#33190c', '--sh-surface': '#472312', '--sh-panel': '#472312', '--sh-ink': '#fffbeb',
      '--sh-accent': '#f59e0b', '--sh-accent-ink': '#33190c', '--sh-foil': '#fde68a', '--sh-soft': 'rgba(245,158,11,.25)',
      '--hh-top': '#92400e', '--hh-mid': '#4a2511', '--hh-bot': '#1f1109', '--hh-accent': '#f59e0b', '--hh-ink': '#fffbeb', '--hh-muted': '#ebd4bc',
    }),
    chuDe('chang-vang', 'Chạng Vạng Xanh Tím', 'Xanh chàm biển đêm giao thoa hồng phấn chân trời.', ['#1b234a', '#f472b6', '#f8fafc'], {
      '--sh-bg': '#151b3b', '--sh-surface': '#202854', '--sh-panel': '#202854', '--sh-ink': '#f8fafc',
      '--sh-accent': '#f472b6', '--sh-accent-ink': '#151b3b', '--sh-foil': '#fbcfe8', '--sh-soft': 'rgba(244,114,182,.25)',
      '--hh-top': '#6d285c', '--hh-mid': '#1b234a', '--hh-bot': '#0d122b', '--hh-accent': '#f472b6', '--hh-ink': '#f8fafc', '--hh-muted': '#cbd5e1',
    }),
  ],
  defaults: { texts: { moiCuoi: 'SUNSET BY THE SEA', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn dưới ánh hoàng hôn là món quà tuyệt vời nhất.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Chân trời hoàng hôn',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="hh-bia" data-hh-bia>
            <div class="hh-sun" aria-hidden="true"></div>
            <div class="hh-horizon" aria-hidden="true"></div>
            <div class="hh-bia-in">
              <p class="hh-kicker">${t.moiCuoi || 'SUNSET BY THE SEA'}</p>
              <h1 class="hh-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="hh-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="hh-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              <button type="button" class="hh-nut" data-open>Đón ánh hoàng hôn →</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-hh-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#fb923c', '#f472b6', '#fde68a'], count: 32, size: 8, spread: 210 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Ánh chiều tà',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="hh-sec hh-hero">
            <div class="hh-split">
              <div class="hh-hero-text">
                <p class="hh-kicker hh-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="hh-ten-lon hh-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="hh-ngay-lon hh-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="hh-am hh-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="hh-noi hh-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
              ${anh.hero ? html`<figure class="hh-arch-sun hh-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#fb923c', '#f472b6', '#fde68a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-hoang-hon .sh-scene .hh-r', { step: 80 });
        perform(ctx, '.theme-hoang-hon', { colors: ['#fb923c', '#f472b6', '#fde68a'] });
        hoverFx(ctx, '.theme-hoang-hon .sh-scene .hh-card', { tilt: 5 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">HAI GIA ĐÌNH</p>
            <h2 class="hh-h2 hh-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="hh-note hh-r">${ctx.group.note}</p>` : ''}
            <div class="hh-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="hh-card hh-r">
                  <p class="hh-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="hh-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="hh-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="hh-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'hai-nguoi',
      label: 'Chú rể & Cô dâu',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">NHÂN VẬT CHÍNH</p>
            <h2 class="hh-h2 hh-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="hh-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="hh-card hh-portrait hh-r">
                    ${src ? html`<div class="hh-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="hh-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
                  </figure>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'thoi-gian',
      label: 'Sự kiện',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">LỊCH TRÌNH</p>
            <h2 class="hh-h2 hh-r">Sự kiện cưới</h2>
            <div class="hh-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="hh-card hh-r" data-ev="${i}">
                    <p class="hh-kicker">${e.title}</p>
                    ${p ? html`<p class="hh-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="hh-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="hh-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="hh-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'lich-ngay',
      label: 'Lịch & Đếm ngược',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">COUNTDOWN</p>
            <h2 class="hh-h2 hh-r">Đếm ngược tới hoàng hôn</h2>
            <div class="hh-grid2">
              <div class="hh-card hh-r">${calendar(ctx)}</div>
              <div class="hh-card hh-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'album',
      label: 'Album ảnh',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">ALBUM</p>
            <h2 class="hh-h2 hh-r">Khoảnh khắc hoàng hôn</h2>
            <div class="hh-grid2">
              ${pics.map((src, i) => html`<figure class="hh-card hh-gal hh-r"><div class="hh-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render(ctx) {
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">RSVP</p>
            <h2 class="hh-h2 hh-r">Xác nhận tham dự</h2>
            <div class="hh-card hh-form hh-r">
              <p class="hh-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ tới đón hoàng hôn cùng nhé!'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'mung-cuoi',
      label: 'Mừng cưới',
      provides: ['gift'],
      when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) {
        const noiDung = 'Mung cuoi ' + plain(guest(''));
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">CHIA VUI</p>
            <h2 class="hh-h2 hh-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="hh-note hh-r">${t.giftLead}</p>` : ''}
            <div class="hh-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="hh-card hh-acc hh-r">
                    ${acc.who ? html`<p class="hh-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="hh-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="hh-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="hh-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'loi-chuc',
      label: 'Sổ lưu bút',
      provides: ['guestbook'],
      render(ctx) {
        return html`
          <div class="hh-sec">
            <p class="hh-kicker hh-r">GUESTBOOK</p>
            <h2 class="hh-h2 hh-r">Sổ lưu bút</h2>
            <div class="hh-card hh-form hh-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="hh-wishes">${wishList(ctx)}</div></div>
          </div>
        `;
      },
    },
    {
      id: 'cam-on',
      label: 'Cảm ơn',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="hh-sec hh-finale">
            ${src ? html`<figure class="hh-finale-img hh-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="hh-kicker hh-r">THANK YOU</p>
            <h2 class="hh-h2 hh-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã cùng đón hoàng hôn rực rỡ này.`}</h2>
            <p class="hh-sign hh-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

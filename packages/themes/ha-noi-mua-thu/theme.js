import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, dragOpen, burst, mapUrl, qrUrl, parts,
} from '@sayhello/engine';

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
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
  id: 'ha-noi-mua-thu',
  name: 'Hà Nội Mùa Thu',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'folio' },
  voice: 'trang-trong',
  themeColor: '#faf4e6',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Mùa thu Hồ Gươm: chạm làm tan làn sương sớm, hiện cầu Thê Húc đỏ son, lá vàng hoa sữa rơi nhẹ.',
  gateMs: 620,
  moment: { id: 'tan-suong-ha-noi', verb: 'clear', verbLabel: 'Tan sương thu mở thiệp', trigger: 'click', durationMs: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#d97706', '#b91c1c', '#fde68a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa mùa thu' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('thu-vang', 'Thu Vàng Hồ Gươm', 'Vàng thu ấm áp phối đỏ son cầu Thê Húc và nền kem ngà.', ['#faf4e6', '#b91c1c', '#d97706'], {
      '--sh-bg': '#faf4e6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e2318',
      '--sh-accent': '#b91c1c', '--sh-accent-ink': '#ffffff', '--sh-foil': '#d97706', '--sh-soft': 'rgba(185,28,28,.18)',
      '--hn-bg': '#faf4e6', '--hn-card': '#ffffff', '--hn-ink': '#2e2318', '--hn-accent': '#b91c1c', '--hn-gold': '#d97706', '--hn-muted': '#6b5842',
    }),
    chuDe('nau-pho-co', 'Nâu Phố Cổ', 'Nâu gỗ phố cổ trầm ấm, vàng cốm và trắng ngà.', ['#f5efe6', '#6b4226', '#b45309'], {
      '--sh-bg': '#f5efe6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#291c14',
      '--sh-accent': '#6b4226', '--sh-accent-ink': '#ffffff', '--sh-foil': '#b45309', '--sh-soft': 'rgba(107,66,38,.18)',
      '--hn-bg': '#f5efe6', '--hn-card': '#ffffff', '--hn-ink': '#291c14', '--hn-accent': '#6b4226', '--hn-gold': '#b45309', '--hn-muted': '#6b5444',
    }),
    chuDe('suong-trang', 'Sương Trắng Hoa Sữa', 'Trắng sương sớm thanh khiết phối xanh rêu và vàng nhạt.', ['#f4f7f4', '#2f5241', '#c49b46'], {
      '--sh-bg': '#f4f7f4', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#1a2b22',
      '--sh-accent': '#2f5241', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c49b46', '--sh-soft': 'rgba(47,82,65,.18)',
      '--hn-bg': '#f4f7f4', '--hn-card': '#ffffff', '--hn-ink': '#1a2b22', '--hn-accent': '#2f5241', '--hn-gold': '#c49b46', '--hn-muted': '#4d6658',
    }),
  ],
  defaults: { texts: { moiCuoi: 'HÀ NỘI MÙA THU', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của hai gia đình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Sương thu Hồ Gươm',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="hn-bia" data-hn-bia>
            <div class="hn-fog" aria-hidden="true"></div>
            <div class="hn-bia-in">
              <div class="hn-bridge" aria-hidden="true"></div>
              <p class="hn-kicker">${t.moiCuoi || 'HÀ NỘI MÙA THU'}</p>
              <h1 class="hn-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="hn-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="hn-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="hn-nut" data-open>Tan sương thu &amp; Mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-hn-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#d97706', '#b91c1c', '#fde68a'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Lời chào mùa thu',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="hn-sec hn-hero">
            <div class="hn-split">
              ${anh.hero ? html`<figure class="hn-mist-img hn-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="hn-hero-text">
                <p class="hn-kicker hn-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="hn-ten-lon hn-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="hn-ngay-lon hn-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="hn-am hn-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="hn-noi hn-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#d97706', '#f59e0b', '#fef3c7'], count: 16, size: 0.95 });
        reveal(ctx, '.theme-ha-noi-mua-thu .sh-scene .hn-r', { step: 80 });
        perform(ctx, '.theme-ha-noi-mua-thu', { colors: ['#d97706', '#b91c1c'] });
        hoverFx(ctx, '.theme-ha-noi-mua-thu .sh-scene .hn-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="hn-sec">
            <p class="hn-kicker hn-r">HAI GIA ĐÌNH</p>
            <h2 class="hn-h2 hn-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="hn-note hn-r">${ctx.group.note}</p>` : ''}
            <div class="hn-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="hn-card hn-r">
                  <p class="hn-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="hn-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="hn-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="hn-dc">${br(f.address)}</p>` : ''}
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">NHÂN VẬT CHÍNH</p>
            <h2 class="hn-h2 hn-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="hn-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="hn-card hn-portrait hn-r">
                    ${src ? html`<div class="hn-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="hn-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">NGÀY LÀNH</p>
            <h2 class="hn-h2 hn-r">Sự kiện cưới</h2>
            <div class="hn-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="hn-card hn-r" data-ev="${i}">
                    <p class="hn-kicker">${e.title}</p>
                    ${p ? html`<p class="hn-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="hn-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="hn-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="hn-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">ĐẾM NGƯỢC</p>
            <h2 class="hn-h2 hn-r">Lịch &amp; Đếm ngược</h2>
            <div class="hn-grid2">
              <div class="hn-card hn-r">${calendar(ctx)}</div>
              <div class="hn-card hn-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">ALBUM</p>
            <h2 class="hn-h2 hn-r">Kỷ niệm mùa thu</h2>
            <div class="hn-grid2">
              ${pics.map((src, i) => html`<figure class="hn-card hn-gal hn-r"><div class="hn-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">HỒI ÂM</p>
            <h2 class="hn-h2 hn-r">Xác nhận tham dự</h2>
            <div class="hn-card hn-form hn-r">
              <p class="hn-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">CHIA VUI</p>
            <h2 class="hn-h2 hn-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="hn-note hn-r">${t.giftLead}</p>` : ''}
            <div class="hn-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="hn-card hn-acc hn-r">
                    ${acc.who ? html`<p class="hn-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="hn-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="hn-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="hn-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="hn-sec">
            <p class="hn-kicker hn-r">LỜI CHÚC</p>
            <h2 class="hn-h2 hn-r">Sổ lưu bút</h2>
            <div class="hn-card hn-form hn-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="hn-wishes">${wishList(ctx)}</div></div>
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
          <div class="hn-sec hn-finale">
            ${src ? html`<figure class="hn-finale-img hn-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="hn-kicker hn-r">THANK YOU</p>
            <h2 class="hn-h2 hn-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã lưu giữ khoảnh khắc mùa thu cùng chúng mình.`}</h2>
            <p class="hn-sign hn-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

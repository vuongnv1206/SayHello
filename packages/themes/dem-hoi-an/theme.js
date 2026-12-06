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
  id: 'dem-hoi-an',
  name: 'Đêm Hội An',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#111b2e',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Phố cổ đêm rằm: chạm thả hoa đăng xuống sông Hoài phát sáng, mặt nước gợn sóng và khung cửa gỗ Hội An.',
  gateMs: 650,
  moment: { id: 'tha-hoa-dang-hoi-an', verb: 'float', verbLabel: 'Thả hoa đăng sông Hoài', trigger: 'click', durationMs: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#fbbf24', '#f97316', '#fde68a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa phố cổ' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('song-hoai', 'Đêm Sông Hoài', 'Chàm đêm sâu thẫm, ánh đèn lồng vàng cam ấm áp.', ['#111b2e', '#f59e0b', '#fef3c7'], {
      '--sh-bg': '#111b2e', '--sh-surface': '#192742', '--sh-panel': '#192742', '--sh-ink': '#fef3c7',
      '--sh-accent': '#f59e0b', '--sh-accent-ink': '#111b2e', '--sh-foil': '#fbbf24', '--sh-soft': 'rgba(245,158,11,.25)',
      '--ha-bg': '#111b2e', '--ha-card': '#192742', '--ha-ink': '#fef3c7', '--ha-accent': '#f59e0b', '--ha-muted': '#cbd5e1',
    }),
    chuDe('tuong-vang', 'Tường Vàng Phố Cổ', 'Vàng nghệ Hội An phối nâu gỗ lim và đỏ đèn lồng.', ['#f7ebd2', '#9a3412', '#3d2516'], {
      '--sh-bg': '#f7ebd2', '--sh-surface': '#fffaf0', '--sh-panel': '#fffaf0', '--sh-ink': '#3d2516',
      '--sh-accent': '#9a3412', '--sh-accent-ink': '#fffaf0', '--sh-foil': '#d97706', '--sh-soft': 'rgba(154,52,18,.2)',
      '--ha-bg': '#f7ebd2', '--ha-card': '#fffaf0', '--ha-ink': '#3d2516', '--ha-accent': '#9a3412', '--ha-muted': '#6b4c35',
    }),
    chuDe('den-do', 'Đèn Lồng Đỏ', 'Đỏ thẫm đèn lồng lụa phối kem ngà và vàng đồng.', ['#450a0a', '#fbbf24', '#fef2f2'], {
      '--sh-bg': '#3b0909', '--sh-surface': '#540e0e', '--sh-panel': '#540e0e', '--sh-ink': '#fef2f2',
      '--sh-accent': '#fbbf24', '--sh-accent-ink': '#3b0909', '--sh-foil': '#fbbf24', '--sh-soft': 'rgba(251,191,36,.24)',
      '--ha-bg': '#3b0909', '--ha-card': '#540e0e', '--ha-ink': '#fef2f2', '--ha-accent': '#fbbf24', '--ha-muted': '#fecaca',
    }),
  ],
  defaults: { texts: { moiCuoi: 'ĐÊM RẰM PHỐ CỔ', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là ánh đèn ấm áp nhất trong đêm Hội An.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Thả hoa đăng',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="ha-bia" data-ha-bia>
            <div class="ha-lanterns" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="ha-bia-in">
              <div class="ha-lotus-lamp" aria-hidden="true"><i></i></div>
              <p class="ha-kicker">${t.moiCuoi || 'ĐÊM RẰM PHỐ CỔ'}</p>
              <h1 class="ha-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="ha-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="ha-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="ha-nut" data-open>Thả hoa đăng &amp; Mở thiệp</button>
            </div>
            <div class="ha-river" aria-hidden="true"></div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-ha-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.55, { colors: ['#fbbf24', '#f97316', '#fde68a'], count: 32, size: 8, spread: 200 });
          setTimeout(() => ctx.open(), 620);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Phố cổ lên đèn',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="ha-sec ha-hero">
            <div class="ha-split">
              ${anh.hero ? html`<figure class="ha-wood-frame ha-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="ha-hero-text">
                <p class="ha-kicker ha-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="ha-ten-lon ha-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="ha-ngay-lon ha-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="ha-am ha-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="ha-noi ha-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#fbbf24', '#f97316', '#fde68a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-dem-hoi-an .sh-scene .ha-r', { step: 80 });
        perform(ctx, '.theme-dem-hoi-an', { colors: ['#fbbf24', '#f97316', '#fde68a'] });
        hoverFx(ctx, '.theme-dem-hoi-an .sh-scene .ha-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="ha-sec">
            <p class="ha-kicker ha-r">HAI GIA ĐÌNH</p>
            <h2 class="ha-h2 ha-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="ha-note ha-r">${ctx.group.note}</p>` : ''}
            <div class="ha-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="ha-card ha-r">
                  <p class="ha-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="ha-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="ha-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="ha-dc">${br(f.address)}</p>` : ''}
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">NHÂN VẬT CHÍNH</p>
            <h2 class="ha-h2 ha-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="ha-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="ha-card ha-portrait ha-r">
                    ${src ? html`<div class="ha-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="ha-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">GIỜ LÀNH</p>
            <h2 class="ha-h2 ha-r">Sự kiện cưới</h2>
            <div class="ha-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="ha-card ha-r" data-ev="${i}">
                    <p class="ha-kicker">${e.title}</p>
                    ${p ? html`<p class="ha-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="ha-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="ha-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="ha-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">COUNTDOWN</p>
            <h2 class="ha-h2 ha-r">Đếm ngược đêm rằm</h2>
            <div class="ha-grid2">
              <div class="ha-card ha-r">${calendar(ctx)}</div>
              <div class="ha-card ha-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">ALBUM</p>
            <h2 class="ha-h2 ha-r">Kỷ niệm phố cổ</h2>
            <div class="ha-grid2">
              ${pics.map((src, i) => html`<figure class="ha-card ha-gal ha-r"><div class="ha-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">HỒI ÂM</p>
            <h2 class="ha-h2 ha-r">Xác nhận tham dự</h2>
            <div class="ha-card ha-form ha-r">
              <p class="ha-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">CHIA VUI</p>
            <h2 class="ha-h2 ha-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="ha-note ha-r">${t.giftLead}</p>` : ''}
            <div class="ha-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="ha-card ha-acc ha-r">
                    ${acc.who ? html`<p class="ha-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="ha-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="ha-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="ha-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="ha-sec">
            <p class="ha-kicker ha-r">LỜI CHÚC</p>
            <h2 class="ha-h2 ha-r">Sổ lưu bút</h2>
            <div class="ha-card ha-form ha-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="ha-wishes">${wishList(ctx)}</div></div>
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
          <div class="ha-sec ha-finale">
            ${src ? html`<figure class="ha-finale-img ha-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="ha-kicker ha-r">THANK YOU</p>
            <h2 class="ha-h2 ha-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã thắp sáng đêm hoa đăng cùng chúng mình.`}</h2>
            <p class="ha-sign ha-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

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
  id: 'non-bai-tho',
  name: 'Nón Bài Thơ',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'split' },
  voice: 'trang-trong',
  themeColor: '#f7f1e8',
  fonts: 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:ital,wght@0,500;0,600;1,400&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Huế mộng mơ: nghiêng nón bài thơ dưới nắng để lộ câu thơ và tên hai người ẩn trong lớp lá cọ.',
  gateMs: 620,
  moment: { id: 'soi-nang-non-bai-tho', verb: 'tilt', verbLabel: 'Soi nắng nón bài thơ', trigger: 'click', durationMs: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#8b5cf6', '#f59e0b', '#fbcfe8'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa xứ Huế' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('tim-hue', 'Tím Huế & Vàng Rơm', 'Nền rơm ngà ấm, tím Huế thanh tao và nét lá cọ.', ['#f7f1e8', '#6b21a8', '#b45309'], {
      '--sh-bg': '#f7f1e8', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e1d36',
      '--sh-accent': '#6b21a8', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c28e3a', '--sh-soft': 'rgba(107,33,168,.18)',
      '--nb2-bg': '#f7f1e8', '--nb2-card': '#ffffff', '--nb2-ink': '#2e1d36', '--nb2-accent': '#6b21a8', '--nb2-muted': '#645270',
    }),
    chuDe('la-co', 'Trắng Ngà & Lá Cọ', 'Sắc lá cọ non dịu mát phối trắng ngà mộc mạc.', ['#f5f7f2', '#3f6212', '#a16207'], {
      '--sh-bg': '#f5f7f2', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#1e2918',
      '--sh-accent': '#3f6212', '--sh-accent-ink': '#ffffff', '--sh-foil': '#ca8a04', '--sh-soft': 'rgba(63,98,18,.18)',
      '--nb2-bg': '#f5f7f2', '--nb2-card': '#ffffff', '--nb2-ink': '#1e2918', '--nb2-accent': '#3f6212', '--nb2-muted': '#4d5c42',
    }),
    chuDe('sen-hue', 'Sen Hồng Cố Đô', 'Hồng sen đằm thắm, kem ấm và vàng đồng.', ['#fdf4f5', '#9d174d', '#b45309'], {
      '--sh-bg': '#fdf4f5', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#361824',
      '--sh-accent': '#9d174d', '--sh-accent-ink': '#ffffff', '--sh-foil': '#d97706', '--sh-soft': 'rgba(157,23,77,.18)',
      '--nb2-bg': '#fdf4f5', '--nb2-card': '#ffffff', '--nb2-ink': '#361824', '--nb2-accent': '#9d174d', '--nb2-muted': '#6e4957',
    }),
  ],
  defaults: { texts: { moiCuoi: 'NÓN BÀI THƠ XỨ HUẾ', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của hai gia đình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Nón bài thơ',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="nb2-bia" data-nb2-bia>
            <div class="nb2-non-wrap">
              <div class="nb2-non" aria-hidden="true">
                <p class="nb2-tho">“Trăm năm tình vững bền lâu<br>Nón nghiêng che nắng bạc đầu có nhau”</p>
              </div>
              <p class="nb2-kicker">${t.moiCuoi || 'NÓN BÀI THƠ'}</p>
              <h1 class="nb2-script nb2-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="nb2-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="nb2-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="nb2-nut" data-open>Soi nắng mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-nb2-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#8b5cf6', '#f59e0b', '#fbcfe8'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Lời chào',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="nb2-sec nb2-hero">
            <div class="nb2-split">
              <div class="nb2-hero-text">
                <p class="nb2-kicker nb2-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="nb2-script nb2-ten-lon nb2-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="nb2-ngay-lon nb2-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="nb2-am nb2-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="nb2-noi nb2-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
              ${anh.hero ? html`<figure class="nb2-arch nb2-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#8b5cf6', '#f59e0b', '#fbcfe8'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-non-bai-tho .sh-scene .nb2-r', { step: 80 });
        perform(ctx, '.theme-non-bai-tho', { colors: ['#8b5cf6', '#f59e0b', '#fbcfe8'] });
        hoverFx(ctx, '.theme-non-bai-tho .sh-scene .nb2-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">HAI GIA ĐÌNH</p>
            <h2 class="nb2-h2 nb2-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="nb2-note nb2-r">${ctx.group.note}</p>` : ''}
            <div class="nb2-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="nb2-card nb2-r">
                  <p class="nb2-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="nb2-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="nb2-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="nb2-dc">${br(f.address)}</p>` : ''}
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">NHÂN VẬT CHÍNH</p>
            <h2 class="nb2-h2 nb2-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="nb2-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="nb2-card nb2-portrait nb2-r">
                    ${src ? html`<div class="nb2-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="nb2-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">NGÀY LÀNH</p>
            <h2 class="nb2-h2 nb2-r">Sự kiện cưới</h2>
            <div class="nb2-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="nb2-card nb2-r" data-ev="${i}">
                    <p class="nb2-kicker">${e.title}</p>
                    ${p ? html`<p class="nb2-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="nb2-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="nb2-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="nb2-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">ĐẾM NGƯỢC</p>
            <h2 class="nb2-h2 nb2-r">Lịch &amp; Đếm ngược</h2>
            <div class="nb2-grid2">
              <div class="nb2-card nb2-r">${calendar(ctx)}</div>
              <div class="nb2-card nb2-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">ALBUM</p>
            <h2 class="nb2-h2 nb2-r">Kỷ niệm cố đô</h2>
            <div class="nb2-grid2">
              ${pics.map((src, i) => html`<figure class="nb2-card nb2-gal nb2-r"><div class="nb2-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">HỒI ÂM</p>
            <h2 class="nb2-h2 nb2-r">Xác nhận tham dự</h2>
            <div class="nb2-card nb2-form nb2-r">
              <p class="nb2-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">CHIA VUI</p>
            <h2 class="nb2-h2 nb2-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="nb2-note nb2-r">${t.giftLead}</p>` : ''}
            <div class="nb2-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="nb2-card nb2-acc nb2-r">
                    ${acc.who ? html`<p class="nb2-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="nb2-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="nb2-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="nb2-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="nb2-sec">
            <p class="nb2-kicker nb2-r">LỜI CHÚC</p>
            <h2 class="nb2-h2 nb2-r">Sổ lưu bút</h2>
            <div class="nb2-card nb2-form nb2-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="nb2-wishes">${wishList(ctx)}</div></div>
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
          <div class="nb2-sec nb2-finale">
            ${src ? html`<figure class="nb2-finale-img nb2-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="nb2-kicker nb2-r">THANK YOU</p>
            <h2 class="nb2-h2 nb2-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã gửi trọn tình cảm cho ngày vui của chúng mình.`}</h2>
            <p class="nb2-script nb2-sign nb2-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

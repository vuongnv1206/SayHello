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
  id: 'tranh-dong-ho',
  name: 'Tranh Đông Hồ',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'folio' },
  voice: 'trang-trong',
  themeColor: '#f5ecd7',
  fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Nền giấy điệp lấp lánh: đóng dấu mộc bản dân gian, hiệu ứng chồng lớp màu đỏ son - vàng hoa hòe.',
  gateMs: 600,
  moment: { id: 'dong-moc-ban-dong-ho', verb: 'stamp', verbLabel: 'Đóng mộc bản mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#b91c1c', '#d97706', '#1e3a8a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa tranh dân gian' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('giay-diep', 'Đỏ Son & Giấy Điệp', 'Nền giấy điệp vàng ngà, đỏ son và đen nét khắc gỗ.', ['#f5ecd7', '#b91c1c', '#1f1b16'], {
      '--sh-bg': '#f5ecd7', '--sh-surface': '#fdf9ee', '--sh-panel': '#fdf9ee', '--sh-ink': '#1f1b16',
      '--sh-accent': '#b91c1c', '--sh-accent-ink': '#fdf9ee', '--sh-foil': '#d97706', '--sh-soft': 'rgba(31,27,22,.18)',
      '--dh-bg': '#f5ecd7', '--dh-card': '#fdf9ee', '--dh-ink': '#1f1b16', '--dh-accent': '#b91c1c', '--dh-gold': '#d97706', '--dh-muted': '#5c5142',
    }),
    chuDe('hoa-hoe', 'Vàng Hoa Hòe', 'Vàng hoa hòe rực rỡ, nâu đất và đỏ son.', ['#faf2d6', '#b45309', '#7f1d1d'], {
      '--sh-bg': '#faf2d6', '--sh-surface': '#fffcf0', '--sh-panel': '#fffcf0', '--sh-ink': '#291d12',
      '--sh-accent': '#b45309', '--sh-accent-ink': '#ffffff', '--sh-foil': '#b91c1c', '--sh-soft': 'rgba(180,83,9,.2)',
      '--dh-bg': '#faf2d6', '--dh-card': '#fffcf0', '--dh-ink': '#291d12', '--dh-accent': '#b45309', '--dh-gold': '#b91c1c', '--dh-muted': '#6b533b',
    }),
    chuDe('cham-co', 'Chàm Cổ Kinh Bắc', 'Xanh chàm truyền thống phối giấy điệp và vàng đồng.', ['#eef2f5', '#1e3a8a', '#b45309'], {
      '--sh-bg': '#eef2f5', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#162033',
      '--sh-accent': '#1e3a8a', '--sh-accent-ink': '#ffffff', '--sh-foil': '#b45309', '--sh-soft': 'rgba(30,58,138,.18)',
      '--dh-bg': '#eef2f5', '--dh-card': '#ffffff', '--dh-ink': '#162033', '--dh-accent': '#1e3a8a', '--dh-gold': '#b45309', '--dh-muted': '#475569',
    }),
  ],
  defaults: { texts: { moiCuoi: 'TRĂM NĂM HẠNH PHÚC', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của hai gia đình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Mộc bản giấy điệp',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="dh-bia" data-dh-bia>
            <div class="dh-woodblock">
              <div class="dh-seal"><span>囍</span></div>
              <p class="dh-kicker">${t.moiCuoi || 'TRĂM NĂM HẠNH PHÚC'}</p>
              <h1 class="dh-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="dh-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="dh-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="dh-nut" data-open>Đóng dấu mộc bản →</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-dh-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#b91c1c', '#d97706', '#1f1b16'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 560);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Tranh hỷ sự',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="dh-sec dh-hero">
            <div class="dh-split">
              ${anh.hero ? html`<figure class="dh-print-frame dh-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="dh-hero-text">
                <p class="dh-kicker dh-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="dh-ten-lon dh-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="dh-ngay-lon dh-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="dh-am dh-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="dh-noi dh-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#b91c1c', '#d97706', '#fef3c7'], count: 12, size: 0.9 });
        reveal(ctx, '.theme-tranh-dong-ho .sh-scene .dh-r', { step: 80 });
        perform(ctx, '.theme-tranh-dong-ho', { colors: ['#b91c1c', '#d97706'] });
        hoverFx(ctx, '.theme-tranh-dong-ho .sh-scene .dh-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="dh-sec">
            <p class="dh-kicker dh-r">HAI GIA ĐÌNH</p>
            <h2 class="dh-h2 dh-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="dh-note dh-r">${ctx.group.note}</p>` : ''}
            <div class="dh-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="dh-card dh-r">
                  <p class="dh-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="dh-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="dh-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="dh-dc">${br(f.address)}</p>` : ''}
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">NHÂN VẬT CHÍNH</p>
            <h2 class="dh-h2 dh-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="dh-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="dh-card dh-portrait dh-r">
                    ${src ? html`<div class="dh-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="dh-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">NGÀY LÀNH</p>
            <h2 class="dh-h2 dh-r">Sự kiện cưới</h2>
            <div class="dh-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="dh-card dh-r" data-ev="${i}">
                    <p class="dh-kicker">${e.title}</p>
                    ${p ? html`<p class="dh-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="dh-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="dh-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="dh-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">ĐẾM NGƯỢC</p>
            <h2 class="dh-h2 dh-r">Lịch &amp; Đếm ngược</h2>
            <div class="dh-grid2">
              <div class="dh-card dh-r">${calendar(ctx)}</div>
              <div class="dh-card dh-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">ALBUM</p>
            <h2 class="dh-h2 dh-r">Bộ tranh kỷ niệm</h2>
            <div class="dh-grid2">
              ${pics.map((src, i) => html`<figure class="dh-card dh-gal dh-r"><div class="dh-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">HỒI ÂM</p>
            <h2 class="dh-h2 dh-r">Xác nhận tham dự</h2>
            <div class="dh-card dh-form dh-r">
              <p class="dh-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">CHIA VUI</p>
            <h2 class="dh-h2 dh-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="dh-note dh-r">${t.giftLead}</p>` : ''}
            <div class="dh-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="dh-card dh-acc dh-r">
                    ${acc.who ? html`<p class="dh-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="dh-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="dh-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="dh-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="dh-sec">
            <p class="dh-kicker dh-r">LỜI CHÚC</p>
            <h2 class="dh-h2 dh-r">Sổ lưu bút</h2>
            <div class="dh-card dh-form dh-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="dh-wishes">${wishList(ctx)}</div></div>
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
          <div class="dh-sec dh-finale">
            ${src ? html`<figure class="dh-finale-img dh-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="dh-kicker dh-r">THANK YOU</p>
            <h2 class="dh-h2 dh-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã chung vui cùng gia đình chúng tôi.`}</h2>
            <p class="dh-sign dh-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

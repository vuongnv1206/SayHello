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
  id: 'phin-ca-phe',
  name: 'Phin Cà Phê Sáng',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'split' },
  voice: 'than-mat',
  themeColor: '#f4ece1',
  fonts: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;0,700;1,400&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Quán quen buổi sáng: giọt cà phê rơi xuống ly mở câu chuyện hẹn hò, làn hơi ấm và ảnh sepia chuyển sắc.',
  gateMs: 600,
  moment: { id: 'nho-giot-phin-ca-phe', verb: 'drip', verbLabel: 'Nhỏ giọt cà phê mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#78350f', '#d97706', '#fef3c7'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa quán quen' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('rang-xay', 'Nâu Rang Xay & Sữa Đặc', 'Nâu cà phê rang đậm phối kem sữa đặc ấm áp.', ['#f4ece1', '#5c3317', '#b45309'], {
      '--sh-bg': '#f4ece1', '--sh-surface': '#fffcf7', '--sh-panel': '#fffcf7', '--sh-ink': '#2e1a0e',
      '--sh-accent': '#5c3317', '--sh-accent-ink': '#fffcf7', '--sh-foil': '#b45309', '--sh-soft': 'rgba(92,51,23,.2)',
      '--pc-bg': '#f4ece1', '--pc-card': '#fffcf7', '--pc-ink': '#2e1a0e', '--pc-accent': '#5c3317', '--pc-gold': '#b45309', '--pc-muted': '#6e4e3a',
    }),
    chuDe('giay-kraft', 'Kem Giấy Kraft', 'Nền giấy kraft mộc mạc phối nâu espresso.', ['#efe4d4', '#4a2c18', '#9a3412'], {
      '--sh-bg': '#efe4d4', '--sh-surface': '#fbf6ee', '--sh-panel': '#fbf6ee', '--sh-ink': '#26170d',
      '--sh-accent': '#4a2c18', '--sh-accent-ink': '#fbf6ee', '--sh-foil': '#9a3412', '--sh-soft': 'rgba(74,44,24,.2)',
      '--pc-bg': '#efe4d4', '--pc-card': '#fbf6ee', '--pc-ink': '#26170d', '--pc-accent': '#4a2c18', '--pc-gold': '#9a3412', '--pc-muted': '#664c3a',
    }),
    chuDe('bac-xiu', 'Xanh Bạc Xỉu', 'Xanh cổ vịt quán cũ phối kem sữa và nâu cà phê.', ['#edf4f2', '#134e4a', '#78350f'], {
      '--sh-bg': '#edf4f2', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#132a27',
      '--sh-accent': '#134e4a', '--sh-accent-ink': '#ffffff', '--sh-foil': '#78350f', '--sh-soft': 'rgba(19,78,74,.18)',
      '--pc-bg': '#edf4f2', '--pc-card': '#ffffff', '--pc-ink': '#132a27', '--pc-accent': '#134e4a', '--pc-gold': '#78350f', '--pc-muted': '#476661',
    }),
  ],
  defaults: { texts: { moiCuoi: 'CHUYỆN HẸN HÒ · PHIN SÁNG', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn là tách cà phê ấm áp nhất buổi sáng hôm ấy.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Phin cà phê sáng',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="pc-bia" data-pc-bia>
            <div class="pc-cup-wrap">
              <div class="pc-phin" aria-hidden="true"><i></i></div>
              <div class="pc-drop" aria-hidden="true"></div>
              <div class="pc-cup" aria-hidden="true"></div>
            </div>
            <div class="pc-bia-in">
              <p class="pc-kicker">${t.moiCuoi || 'CHUYỆN HẸN HÒ · PHIN SÁNG'}</p>
              <h1 class="pc-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="pc-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="pc-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              <button type="button" class="pc-nut" data-open>Nhâm nhi tách cà phê &amp; Mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-pc-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.42, { colors: ['#78350f', '#d97706', '#fef3c7'], count: 28, size: 8, spread: 180 });
          setTimeout(() => ctx.open(), 560);
        });
      },
    },
    {
      id: 'mo-man', label: 'Buổi sáng hẹn hò', provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx; const dp = parts(main?.date || ctx.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date); const anh = chiaAnh(ctx);
        return html`<div class="pc-sec pc-hero"><div class="pc-split">${anh.hero ? html`<figure class="pc-sepia-frame pc-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}<div class="pc-hero-text"><p class="pc-kicker pc-r">${t.ceremony || 'Lễ thành hôn'}</p><h2 class="pc-ten-lon pc-r">${n.first} <em>&amp;</em> ${n.second}</h2>${dp ? html`<p class="pc-ngay-lon pc-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}${main?.lunar ? html`<p class="pc-am pc-r">${main.lunar}</p>` : ''}${main?.venue || city ? html`<p class="pc-noi pc-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}</div></div></div>`;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#b45309', '#fde68a', '#ffffff'], count: 12, size: 0.85 });
        reveal(ctx, '.theme-phin-ca-phe .sh-scene .pc-r', { step: 80 });
        perform(ctx, '.theme-phin-ca-phe', { colors: ['#78350f', '#d97706'] });
        hoverFx(ctx, '.theme-phin-ca-phe .sh-scene .pc-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi', label: 'Hai gia đình',
      render(ctx) { const fams = ctx.families || []; return html`<div class="pc-sec"><p class="pc-kicker pc-r">HAI GIA ĐÌNH</p><h2 class="pc-h2 pc-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>${ctx.group?.note ? html`<p class="pc-note pc-r">${ctx.group.note}</p>` : ''}<div class="pc-grid2">${fams.slice(0, 2).map((f, i) => html`<article class="pc-card pc-r"><p class="pc-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>${f.father ? html`<p class="pc-ph">Ông <b>${f.father}</b></p>` : ''}${f.mother ? html`<p class="pc-ph">Bà <b>${f.mother}</b></p>` : ''}${f.address ? html`<p class="pc-dc">${br(f.address)}</p>` : ''}</article>`)}</div></div>`; },
    },
    {
      id: 'hai-nguoi', label: 'Chú rể & Cô dâu',
      render(ctx) { const anh = chiaAnh(ctx); const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']; return html`<div class="pc-sec"><p class="pc-kicker pc-r">NHÂN VẬT CHÍNH</p><h2 class="pc-h2 pc-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2><div class="pc-grid2">${ds.map((vai) => { const p = ctx.data[vai] || {}; const src = anh[vai]; return html`<figure class="pc-card pc-portrait pc-r">${src ? html`<div class="pc-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}<figcaption><span class="pc-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption></figure>`; })}</div></div>`; },
    },
    {
      id: 'thoi-gian', label: 'Thực đơn sự kiện', provides: ['when', 'where', 'map'],
      render(ctx) { const { events, places, date, city } = ctx; const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }]; const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : ''); return html`<div class="pc-sec"><p class="pc-kicker pc-r">THỰC ĐƠN NGÀY VUI</p><h2 class="pc-h2 pc-r">Sự kiện cưới</h2><div class="pc-grid2">${ds.map((e, i) => { const p = parts(e.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date); const url = events.length ? duong(e) : ''; return html`<article class="pc-card pc-r" data-ev="${i}"><p class="pc-kicker">${e.title}</p>${p ? html`<p class="pc-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}${e.lunar ? html`<p class="pc-am">${e.lunar}</p>` : ''}${e.venue ? html`<p>${e.venue}</p>` : ''}${e.address ? html`<p class="pc-dc">${br(e.address)}</p>` : ''}${url ? html`<a class="pc-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'lich-ngay', label: 'Lịch & Đếm ngược', provides: ['countdown'],
      render(ctx) { return html`<div class="pc-sec"><p class="pc-kicker pc-r">ĐẾM NGƯỢC</p><h2 class="pc-h2 pc-r">Lịch &amp; Đếm ngược</h2><div class="pc-grid2"><div class="pc-card pc-r">${calendar(ctx)}</div><div class="pc-card pc-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div></div></div>`; },
    },
    {
      id: 'album', label: 'Album ảnh', provides: ['album'], when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) { const pics = chiaAnh(ctx).album; return html`<div class="pc-sec"><p class="pc-kicker pc-r">ALBUM</p><h2 class="pc-h2 pc-r">Góc quán quen</h2><div class="pc-grid2">${pics.map((src, i) => html`<figure class="pc-card pc-gal pc-r"><div class="pc-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}</div></div>`; },
    },
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render(ctx) { return html`<div class="pc-sec"><p class="pc-kicker pc-r">HỒI ÂM</p><h2 class="pc-h2 pc-r">Xác nhận tham dự</h2><div class="pc-card pc-form pc-r"><p class="pc-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ ghé uống cà phê sáng cùng nhé!'}</p>${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div></div>`; },
    },
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) { const noiDung = 'Mung cuoi ' + plain(guest('')); return html`<div class="pc-sec"><p class="pc-kicker pc-r">CHIA VUI</p><h2 class="pc-h2 pc-r">Mừng cưới</h2>${t.giftLead ? html`<p class="pc-note pc-r">${t.giftLead}</p>` : ''}<div class="pc-grid2">${accounts.map((acc) => { const qr = qrUrl(acc, noiDung.trim()); return html`<article class="pc-card pc-acc pc-r">${acc.who ? html`<p class="pc-kicker">${acc.who}</p>` : ''}${qr ? html`<img class="pc-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}${acc.bank ? html`<p>${acc.bank}</p>` : ''}${acc.number ? html`<p class="pc-tk">${acc.number}</p>` : ''}${acc.name ? html`<p>${acc.name}</p>` : ''}${acc.number ? html`<button type="button" class="pc-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'loi-chuc', label: 'Sổ lưu bút', provides: ['guestbook'],
      render(ctx) { return html`<div class="pc-sec"><p class="pc-kicker pc-r">LỜI CHÚC</p><h2 class="pc-h2 pc-r">Sổ lưu bút</h2><div class="pc-card pc-form pc-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="pc-wishes">${wishList(ctx)}</div></div></div>`; },
    },
    {
      id: 'cam-on', label: 'Cảm ơn', kind: 'finale',
      render(ctx) { const anh = chiaAnh(ctx); const { names: n, texts: t } = ctx; const src = anh.thanks || anh.hero; return html`<div class="pc-sec pc-finale">${src ? html`<figure class="pc-finale-img pc-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}<p class="pc-kicker pc-r">THANK YOU</p><h2 class="pc-h2 pc-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã ngồi lại cùng tụi mình buổi sáng hôm ấy.`}</h2><p class="pc-sign pc-r">${n.first} &amp; ${n.second}</p></div>`; },
    },
  ],
});

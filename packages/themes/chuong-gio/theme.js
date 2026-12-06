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
  id: 'chuong-gio',
  name: 'Chuông Gió Tre',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'scroll' },
  voice: 'than-mat',
  themeColor: '#f3f5ec',
  fonts: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Làng quê thanh bình: chạm ống tre đung đưa phát vòng sóng âm mở khu vườn trúc an yên.',
  gateMs: 600,
  moment: { id: 'chuong-gio-tre', verb: 'chime', verbLabel: 'Chạm chuông gió mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#65a30d', '#a3e635', '#d97706'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa vườn trúc' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('tre-truc', 'Tre Vàng & Trúc Xanh', 'Giấy tre mộc mạc, xanh trúc non và ống tre vàng.', ['#f3f5ec', '#3f6212', '#a16207'], {
      '--sh-bg': '#f3f5ec', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#1e2918',
      '--sh-accent': '#3f6212', '--sh-accent-ink': '#ffffff', '--sh-foil': '#a16207', '--sh-soft': 'rgba(63,98,18,.18)',
      '--cg-bg': '#f3f5ec', '--cg-card': '#ffffff', '--cg-ink': '#1e2918', '--cg-accent': '#3f6212', '--cg-gold': '#a16207', '--cg-muted': '#516346',
    }),
    chuDe('nau-dat', 'Nâu Đất & Kem', 'Nâu đất ấm áp phối nền kem giấy dó.', ['#f6f0e6', '#78350f', '#4d7c0f'], {
      '--sh-bg': '#f6f0e6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e2014',
      '--sh-accent': '#78350f', '--sh-accent-ink': '#ffffff', '--sh-foil': '#4d7c0f', '--sh-soft': 'rgba(120,53,15,.18)',
      '--cg-bg': '#f6f0e6', '--cg-card': '#ffffff', '--cg-ink': '#2e2014', '--cg-accent': '#78350f', '--cg-gold': '#b45309', '--cg-muted': '#6b5542',
    }),
    chuDe('suong-som', 'Sương Sớm Vườn Tre', 'Xanh ngọc sương mai dịu nhẹ phối trúc đậm.', ['#eef5f2', '#115e59', '#ca8a04'], {
      '--sh-bg': '#eef5f2', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#132a27',
      '--sh-accent': '#115e59', '--sh-accent-ink': '#ffffff', '--sh-foil': '#ca8a04', '--sh-soft': 'rgba(17,94,89,.18)',
      '--cg-bg': '#eef5f2', '--cg-card': '#ffffff', '--cg-ink': '#132a27', '--cg-accent': '#115e59', '--cg-gold': '#ca8a04', '--cg-muted': '#476661',
    }),
  ],
  defaults: { texts: { moiCuoi: 'CHUÔNG GIÓ VƯỜN TRÚC', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn là thanh âm trong trẻo nhất trong ngày vui.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Chuông gió tre',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="cg-bia" data-cg-bia>
            <div class="cg-chimes" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
            <div class="cg-bia-in">
              <p class="cg-kicker">${t.moiCuoi || 'CHUÔNG GIÓ VƯỜN TRÚC'}</p>
              <h1 class="cg-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="cg-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="cg-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              <button type="button" class="cg-nut" data-open>Chạm chuông gió mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-cg-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.4, { colors: ['#65a30d', '#a3e635', '#d97706'], count: 28, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 560);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Vườn trúc an yên',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="cg-sec cg-hero">
            <div class="cg-split">
              ${anh.hero ? html`<figure class="cg-bamboo-frame cg-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="cg-hero-text">
                <p class="cg-kicker cg-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="cg-ten-lon cg-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="cg-ngay-lon cg-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="cg-am cg-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="cg-noi cg-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#65a30d', '#a3e635', '#fef08a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-chuong-gio .sh-scene .cg-r', { step: 80 });
        perform(ctx, '.theme-chuong-gio', { colors: ['#65a30d', '#a16207'] });
        hoverFx(ctx, '.theme-chuong-gio .sh-scene .cg-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi', label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="cg-sec"><p class="cg-kicker cg-r">HAI GIA ĐÌNH</p><h2 class="cg-h2 cg-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
          ${ctx.group?.note ? html`<p class="cg-note cg-r">${ctx.group.note}</p>` : ''}
          <div class="cg-grid2">${fams.slice(0, 2).map((f, i) => html`<article class="cg-card cg-r"><p class="cg-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>${f.father ? html`<p class="cg-ph">Ông <b>${f.father}</b></p>` : ''}${f.mother ? html`<p class="cg-ph">Bà <b>${f.mother}</b></p>` : ''}${f.address ? html`<p class="cg-dc">${br(f.address)}</p>` : ''}</article>`)}</div></div>`;
      },
    },
    {
      id: 'hai-nguoi', label: 'Chú rể & Cô dâu',
      render(ctx) {
        const anh = chiaAnh(ctx); const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`<div class="cg-sec"><p class="cg-kicker cg-r">NHÂN VẬT CHÍNH</p><h2 class="cg-h2 cg-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
          <div class="cg-grid2">${ds.map((vai) => { const p = ctx.data[vai] || {}; const src = anh[vai]; return html`<figure class="cg-card cg-portrait cg-r">${src ? html`<div class="cg-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}<figcaption><span class="cg-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption></figure>`; })}</div></div>`;
      },
    },
    {
      id: 'thoi-gian', label: 'Sự kiện', provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx; const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`<div class="cg-sec"><p class="cg-kicker cg-r">NGÀY LÀNH</p><h2 class="cg-h2 cg-r">Sự kiện cưới</h2>
          <div class="cg-grid2">${ds.map((e, i) => { const p = parts(e.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date); const url = events.length ? duong(e) : ''; return html`<article class="cg-card cg-r" data-ev="${i}"><p class="cg-kicker">${e.title}</p>${p ? html`<p class="cg-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}${e.lunar ? html`<p class="cg-am">${e.lunar}</p>` : ''}${e.venue ? html`<p>${e.venue}</p>` : ''}${e.address ? html`<p class="cg-dc">${br(e.address)}</p>` : ''}${url ? html`<a class="cg-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}</article>`; })}</div></div>`;
      },
    },
    {
      id: 'lich-ngay', label: 'Lịch & Đếm ngược', provides: ['countdown'],
      render(ctx) { return html`<div class="cg-sec"><p class="cg-kicker cg-r">ĐẾM NGƯỢC</p><h2 class="cg-h2 cg-r">Lịch &amp; Đếm ngược</h2><div class="cg-grid2"><div class="cg-card cg-r">${calendar(ctx)}</div><div class="cg-card cg-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div></div></div>`; },
    },
    {
      id: 'album', label: 'Album ảnh', provides: ['album'], when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) { const pics = chiaAnh(ctx).album; return html`<div class="cg-sec"><p class="cg-kicker cg-r">ALBUM</p><h2 class="cg-h2 cg-r">Kỷ niệm vườn trúc</h2><div class="cg-grid2">${pics.map((src, i) => html`<figure class="cg-card cg-gal cg-r"><div class="cg-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}</div></div>`; },
    },
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render(ctx) { return html`<div class="cg-sec"><p class="cg-kicker cg-r">HỒI ÂM</p><h2 class="cg-h2 cg-r">Xác nhận tham dự</h2><div class="cg-card cg-form cg-r"><p class="cg-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ tới chung vui nhé!'}</p>${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div></div>`; },
    },
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) {
        const noiDung = 'Mung cuoi ' + plain(guest(''));
        return html`<div class="cg-sec"><p class="cg-kicker cg-r">CHIA VUI</p><h2 class="cg-h2 cg-r">Mừng cưới</h2>${t.giftLead ? html`<p class="cg-note cg-r">${t.giftLead}</p>` : ''}<div class="cg-grid2">${accounts.map((acc) => { const qr = qrUrl(acc, noiDung.trim()); return html`<article class="cg-card cg-acc cg-r">${acc.who ? html`<p class="cg-kicker">${acc.who}</p>` : ''}${qr ? html`<img class="cg-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}${acc.bank ? html`<p>${acc.bank}</p>` : ''}${acc.number ? html`<p class="cg-tk">${acc.number}</p>` : ''}${acc.name ? html`<p>${acc.name}</p>` : ''}${acc.number ? html`<button type="button" class="cg-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}</article>`; })}</div></div>`;
      },
    },
    {
      id: 'loi-chuc', label: 'Sổ lưu bút', provides: ['guestbook'],
      render(ctx) { return html`<div class="cg-sec"><p class="cg-kicker cg-r">LỜI CHÚC</p><h2 class="cg-h2 cg-r">Sổ lưu bút</h2><div class="cg-card cg-form cg-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="cg-wishes">${wishList(ctx)}</div></div></div>`; },
    },
    {
      id: 'cam-on', label: 'Cảm ơn', kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx); const { names: n, texts: t } = ctx; const src = anh.thanks || anh.hero;
        return html`<div class="cg-sec cg-finale">${src ? html`<figure class="cg-finale-img cg-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}<p class="cg-kicker cg-r">THANK YOU</p><h2 class="cg-h2 cg-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã lắng nghe thanh âm ngày vui của tụi mình.`}</h2><p class="cg-sign cg-r">${n.first} &amp; ${n.second}</p></div>`;
      },
    },
  ],
});

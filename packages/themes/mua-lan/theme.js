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
  id: 'mua-lan',
  name: 'Lân Sư & Liễn Đỏ',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#7f1111',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Tưng bừng đại hỷ: kéo hai dải liễn đỏ "Bách Niên Giai Lão" mở màn trống hội và pháo hoa rực rỡ.',
  gateMs: 650,
  moment: { id: 'keo-lien-do-mua-lan', verb: 'unfurl', verbLabel: 'Kéo dải liễn đỏ mở hội', trigger: 'click', durationMs: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#fbbf24', '#ef4444', '#fffbeb'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa đại hỷ' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('do-hy', 'Đỏ Hỷ & Vàng Kim', 'Đỏ son đại hỷ, chữ vàng kim và nền kem ấm.', ['#7f1111', '#fbbf24', '#fff8eb'], {
      '--sh-bg': '#fff8eb', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#331111',
      '--sh-accent': '#991b1b', '--sh-accent-ink': '#fff8eb', '--sh-foil': '#d97706', '--sh-soft': 'rgba(153,27,27,.18)',
      '--ml-bg': '#fff8eb', '--ml-deep': '#7f1111', '--ml-gold': '#fbbf24', '--ml-ink': '#331111', '--ml-muted': '#6b4242',
    }),
    chuDe('cam-lan', 'Cam Lân & Kem', 'Sắc cam rực rỡ lễ hội phối vàng đồng và kem sáng.', ['#9a3412', '#f59e0b', '#fffaf0'], {
      '--sh-bg': '#fffaf0', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#361b0e',
      '--sh-accent': '#c2410c', '--sh-accent-ink': '#ffffff', '--sh-foil': '#f59e0b', '--sh-soft': 'rgba(194,65,12,.18)',
      '--ml-bg': '#fffaf0', '--ml-deep': '#9a3412', '--ml-gold': '#f59e0b', '--ml-ink': '#361b0e', '--ml-muted': '#6e4e3a',
    }),
    chuDe('luc-bao', 'Lục Bảo Hỷ Sự', 'Xanh lục bảo sang trọng phối đỏ lân và vàng kim.', ['#064e3b', '#fbbf24', '#f4faf7'], {
      '--sh-bg': '#f4faf7', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#0d2b22',
      '--sh-accent': '#064e3b', '--sh-accent-ink': '#ffffff', '--sh-foil': '#fbbf24', '--sh-soft': 'rgba(6,78,59,.18)',
      '--ml-bg': '#f4faf7', '--ml-deep': '#064e3b', '--ml-gold': '#fbbf24', '--ml-ink': '#0d2b22', '--ml-muted': '#3b6659',
    }),
  ],
  defaults: { texts: { moiCuoi: 'BÁCH NIÊN GIAI LÃO', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là niềm vui rộn ràng nhất của hai gia đình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Đôi liễn đỏ',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="ml-bia" data-ml-bia>
            <div class="ml-scroll ml-s-l" aria-hidden="true"><span>BÁCH NIÊN</span></div>
            <div class="ml-scroll ml-s-r" aria-hidden="true"><span>GIAI LÃO</span></div>
            <div class="ml-bia-in">
              <div class="ml-hy" aria-hidden="true">囍</div>
              <p class="ml-kicker">${t.moiCuoi || 'BÁCH NIÊN GIAI LÃO'}</p>
              <h1 class="ml-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="ml-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="ml-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="ml-nut" data-open>Kéo liễn đỏ &amp; Khai hội</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-ml-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.42, { colors: ['#fbbf24', '#ef4444', '#fffbeb'], count: 40, size: 9, spread: 230 });
          setTimeout(() => burst(ctx, innerWidth * 0.25, innerHeight * 0.35, { colors: ['#fbbf24', '#ef4444'], count: 22, size: 8, spread: 160 }), 180);
          setTimeout(() => burst(ctx, innerWidth * 0.75, innerHeight * 0.35, { colors: ['#fbbf24', '#ef4444'], count: 22, size: 8, spread: 160 }), 300);
          setTimeout(() => ctx.open(), 620);
        });
      },
    },
    {
      id: 'mo-man', label: 'Khai hội đại hỷ', provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx; const dp = parts(main?.date || ctx.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date); const anh = chiaAnh(ctx);
        return html`<div class="ml-sec ml-hero"><div class="ml-split">${anh.hero ? html`<figure class="ml-frame ml-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}<div class="ml-hero-text"><p class="ml-kicker ml-r">${t.ceremony || 'Lễ thành hôn'}</p><h2 class="ml-ten-lon ml-r">${n.first} <em>&amp;</em> ${n.second}</h2>${dp ? html`<p class="ml-ngay-lon ml-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}${main?.lunar ? html`<p class="ml-am ml-r">${main.lunar}</p>` : ''}${main?.venue || city ? html`<p class="ml-noi ml-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}</div></div></div>`;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#fbbf24', '#ef4444', '#fffbeb'], count: 16, size: 0.95 });
        reveal(ctx, '.theme-mua-lan .sh-scene .ml-r', { step: 80 });
        perform(ctx, '.theme-mua-lan', { colors: ['#fbbf24', '#ef4444'] });
        hoverFx(ctx, '.theme-mua-lan .sh-scene .ml-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi', label: 'Hai gia đình',
      render(ctx) { const fams = ctx.families || []; return html`<div class="ml-sec"><p class="ml-kicker ml-r">HAI GIA ĐÌNH</p><h2 class="ml-h2 ml-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>${ctx.group?.note ? html`<p class="ml-note ml-r">${ctx.group.note}</p>` : ''}<div class="ml-grid2">${fams.slice(0, 2).map((f, i) => html`<article class="ml-card ml-r"><p class="ml-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>${f.father ? html`<p class="ml-ph">Ông <b>${f.father}</b></p>` : ''}${f.mother ? html`<p class="ml-ph">Bà <b>${f.mother}</b></p>` : ''}${f.address ? html`<p class="ml-dc">${br(f.address)}</p>` : ''}</article>`)}</div></div>`; },
    },
    {
      id: 'hai-nguoi', label: 'Chú rể & Cô dâu',
      render(ctx) { const anh = chiaAnh(ctx); const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']; return html`<div class="ml-sec"><p class="ml-kicker ml-r">NHÂN VẬT CHÍNH</p><h2 class="ml-h2 ml-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2><div class="ml-grid2">${ds.map((vai) => { const p = ctx.data[vai] || {}; const src = anh[vai]; return html`<figure class="ml-card ml-portrait ml-r">${src ? html`<div class="ml-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}<figcaption><span class="ml-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption></figure>`; })}</div></div>`; },
    },
    {
      id: 'thoi-gian', label: 'Sự kiện', provides: ['when', 'where', 'map'],
      render(ctx) { const { events, places, date, city } = ctx; const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }]; const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : ''); return html`<div class="ml-sec"><p class="ml-kicker ml-r">NGÀY LÀNH</p><h2 class="ml-h2 ml-r">Sự kiện cưới</h2><div class="ml-grid2">${ds.map((e, i) => { const p = parts(e.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date); const url = events.length ? duong(e) : ''; return html`<article class="ml-card ml-r" data-ev="${i}"><p class="ml-kicker">${e.title}</p>${p ? html`<p class="ml-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}${e.lunar ? html`<p class="ml-am">${e.lunar}</p>` : ''}${e.venue ? html`<p>${e.venue}</p>` : ''}${e.address ? html`<p class="ml-dc">${br(e.address)}</p>` : ''}${url ? html`<a class="ml-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'lich-ngay', label: 'Lịch & Đếm ngược', provides: ['countdown'],
      render(ctx) { return html`<div class="ml-sec"><p class="ml-kicker ml-r">ĐẾM NGƯỢC</p><h2 class="ml-h2 ml-r">Lịch &amp; Đếm ngược</h2><div class="ml-grid2"><div class="ml-card ml-r">${calendar(ctx)}</div><div class="ml-card ml-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div></div></div>`; },
    },
    {
      id: 'album', label: 'Album ảnh', provides: ['album'], when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) { const pics = chiaAnh(ctx).album; return html`<div class="ml-sec"><p class="ml-kicker ml-r">ALBUM</p><h2 class="ml-h2 ml-r">Khoảnh khắc đại hỷ</h2><div class="ml-grid2">${pics.map((src, i) => html`<figure class="ml-card ml-gal ml-r"><div class="ml-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}</div></div>`; },
    },
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render(ctx) { return html`<div class="ml-sec"><p class="ml-kicker ml-r">HỒI ÂM</p><h2 class="ml-h2 ml-r">Xác nhận tham dự</h2><div class="ml-card ml-form ml-r"><p class="ml-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div></div>`; },
    },
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) { const noiDung = 'Mung cuoi ' + plain(guest('')); return html`<div class="ml-sec"><p class="ml-kicker ml-r">CHIA VUI</p><h2 class="ml-h2 ml-r">Mừng cưới</h2>${t.giftLead ? html`<p class="ml-note ml-r">${t.giftLead}</p>` : ''}<div class="ml-grid2">${accounts.map((acc) => { const qr = qrUrl(acc, noiDung.trim()); return html`<article class="ml-card ml-acc ml-r">${acc.who ? html`<p class="ml-kicker">${acc.who}</p>` : ''}${qr ? html`<img class="ml-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}${acc.bank ? html`<p>${acc.bank}</p>` : ''}${acc.number ? html`<p class="ml-tk">${acc.number}</p>` : ''}${acc.name ? html`<p>${acc.name}</p>` : ''}${acc.number ? html`<button type="button" class="ml-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'loi-chuc', label: 'Sổ lưu bút', provides: ['guestbook'],
      render(ctx) { return html`<div class="ml-sec"><p class="ml-kicker ml-r">LỜI CHÚC</p><h2 class="ml-h2 ml-r">Sổ lưu bút</h2><div class="ml-card ml-form ml-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="ml-wishes">${wishList(ctx)}</div></div></div>`; },
    },
    {
      id: 'cam-on', label: 'Cảm ơn', kind: 'finale',
      render(ctx) { const anh = chiaAnh(ctx); const { names: n, texts: t } = ctx; const src = anh.thanks || anh.hero; return html`<div class="ml-sec ml-finale">${src ? html`<figure class="ml-finale-img ml-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}<p class="ml-kicker ml-r">THANK YOU</p><h2 class="ml-h2 ml-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã đến chung vui cùng hai gia đình.`}</h2><p class="ml-sign ml-r">${n.first} &amp; ${n.second}</p></div>`; },
    },
  ],
});

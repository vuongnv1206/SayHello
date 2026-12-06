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
  id: 'dong-lua-chin',
  name: 'Đồng Lúa Chín',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'scroll' },
  voice: 'than-mat',
  themeColor: '#fbf5e4',
  fonts: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;0,700;1,400&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Mùa gặt vàng óng: rẽ hai hàng bông lúa chín trĩu hạt để mở thiệp, hạt nắng bay nhẹ và sắc vàng đồng quê.',
  gateMs: 600,
  moment: { id: 're-song-lua-chin', verb: 'part', verbLabel: 'Rẽ sóng lúa chín mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#eab308', '#d97706', '#fef08a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa đồng lúa' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('vang-mua-gat', 'Vàng Mùa Gặt', 'Nền rơm kem ấm, vàng lúa chín và nâu gỗ mộc.', ['#fbf5e4', '#b45309', '#3b2814'], {
      '--sh-bg': '#fbf5e4', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#3b2814',
      '--sh-accent': '#b45309', '--sh-accent-ink': '#ffffff', '--sh-foil': '#eab308', '--sh-soft': 'rgba(180,83,9,.2)',
      '--dl2-bg': '#fbf5e4', '--dl2-card': '#ffffff', '--dl2-ink': '#3b2814', '--dl2-accent': '#b45309', '--dl2-gold': '#eab308', '--dl2-muted': '#70583e',
    }),
    chuDe('com-non', 'Xanh Cốm Non', 'Sắc lúa thì con gái xanh dịu phối vàng nắng.', ['#f3f8ef', '#4d7c0f', '#ca8a04'], {
      '--sh-bg': '#f3f8ef', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#1e2e14',
      '--sh-accent': '#4d7c0f', '--sh-accent-ink': '#ffffff', '--sh-foil': '#ca8a04', '--sh-soft': 'rgba(77,124,15,.18)',
      '--dl2-bg': '#f3f8ef', '--dl2-card': '#ffffff', '--dl2-ink': '#1e2e14', '--dl2-accent': '#4d7c0f', '--dl2-gold': '#ca8a04', '--dl2-muted': '#516b3e',
    }),
    chuDe('go-moc', 'Nâu Gỗ Mộc', 'Nâu đất phù sa trầm ấm phối kem sáng.', ['#f4eee6', '#78350f', '#d97706'], {
      '--sh-bg': '#f4eee6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e1d10',
      '--sh-accent': '#78350f', '--sh-accent-ink': '#ffffff', '--sh-foil': '#d97706', '--sh-soft': 'rgba(120,53,15,.2)',
      '--dl2-bg': '#f4eee6', '--dl2-card': '#ffffff', '--dl2-ink': '#2e1d10', '--dl2-accent': '#78350f', '--dl2-gold': '#d97706', '--dl2-muted': '#6b523e',
    }),
  ],
  defaults: { texts: { moiCuoi: 'MÙA VÀNG HẠNH PHÚC', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn là mùa gặt ngọt ngào nhất của tụi mình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Sóng lúa chín',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="dl2-bia" data-dl2-bia>
            <div class="dl2-wheat dl2-w-l" aria-hidden="true"></div>
            <div class="dl2-wheat dl2-w-r" aria-hidden="true"></div>
            <div class="dl2-bia-in">
              <p class="dl2-kicker">${t.moiCuoi || 'MÙA VÀNG HẠNH PHÚC'}</p>
              <h1 class="dl2-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="dl2-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="dl2-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              <button type="button" class="dl2-nut" data-open>Rẽ sóng lúa mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-dl2-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#eab308', '#d97706', '#fef08a'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man', label: 'Nắng trên đồng', provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx; const dp = parts(main?.date || ctx.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date); const anh = chiaAnh(ctx);
        return html`<div class="dl2-sec dl2-hero"><div class="dl2-split">${anh.hero ? html`<figure class="dl2-frame dl2-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}<div class="dl2-hero-text"><p class="dl2-kicker dl2-r">${t.ceremony || 'Lễ thành hôn'}</p><h2 class="dl2-ten-lon dl2-r">${n.first} <em>&amp;</em> ${n.second}</h2>${dp ? html`<p class="dl2-ngay-lon dl2-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}${main?.lunar ? html`<p class="dl2-am dl2-r">${main.lunar}</p>` : ''}${main?.venue || city ? html`<p class="dl2-noi dl2-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}</div></div></div>`;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#eab308', '#d97706', '#fef08a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-dong-lua-chin .sh-scene .dl2-r', { step: 80 });
        perform(ctx, '.theme-dong-lua-chin', { colors: ['#eab308', '#b45309'] });
        hoverFx(ctx, '.theme-dong-lua-chin .sh-scene .dl2-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi', label: 'Hai gia đình',
      render(ctx) { const fams = ctx.families || []; return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">HAI GIA ĐÌNH</p><h2 class="dl2-h2 dl2-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>${ctx.group?.note ? html`<p class="dl2-note dl2-r">${ctx.group.note}</p>` : ''}<div class="dl2-grid2">${fams.slice(0, 2).map((f, i) => html`<article class="dl2-card dl2-r"><p class="dl2-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>${f.father ? html`<p class="dl2-ph">Ông <b>${f.father}</b></p>` : ''}${f.mother ? html`<p class="dl2-ph">Bà <b>${f.mother}</b></p>` : ''}${f.address ? html`<p class="dl2-dc">${br(f.address)}</p>` : ''}</article>`)}</div></div>`; },
    },
    {
      id: 'hai-nguoi', label: 'Chú rể & Cô dâu',
      render(ctx) { const anh = chiaAnh(ctx); const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']; return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">NHÂN VẬT CHÍNH</p><h2 class="dl2-h2 dl2-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2><div class="dl2-grid2">${ds.map((vai) => { const p = ctx.data[vai] || {}; const src = anh[vai]; return html`<figure class="dl2-card dl2-portrait dl2-r">${src ? html`<div class="dl2-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}<figcaption><span class="dl2-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption></figure>`; })}</div></div>`; },
    },
    {
      id: 'thoi-gian', label: 'Sự kiện', provides: ['when', 'where', 'map'],
      render(ctx) { const { events, places, date, city } = ctx; const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }]; const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : ''); return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">NGÀY LÀNH</p><h2 class="dl2-h2 dl2-r">Sự kiện cưới</h2><div class="dl2-grid2">${ds.map((e, i) => { const p = parts(e.date); const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date); const url = events.length ? duong(e) : ''; return html`<article class="dl2-card dl2-r" data-ev="${i}"><p class="dl2-kicker">${e.title}</p>${p ? html`<p class="dl2-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}${e.lunar ? html`<p class="dl2-am">${e.lunar}</p>` : ''}${e.venue ? html`<p>${e.venue}</p>` : ''}${e.address ? html`<p class="dl2-dc">${br(e.address)}</p>` : ''}${url ? html`<a class="dl2-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'lich-ngay', label: 'Lịch & Đếm ngược', provides: ['countdown'],
      render(ctx) { return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">ĐẾM NGƯỢC</p><h2 class="dl2-h2 dl2-r">Lịch &amp; Đếm ngược</h2><div class="dl2-grid2"><div class="dl2-card dl2-r">${calendar(ctx)}</div><div class="dl2-card dl2-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div></div></div>`; },
    },
    {
      id: 'album', label: 'Album ảnh', provides: ['album'], when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) { const pics = chiaAnh(ctx).album; return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">ALBUM</p><h2 class="dl2-h2 dl2-r">Kỷ niệm mùa vàng</h2><div class="dl2-grid2">${pics.map((src, i) => html`<figure class="dl2-card dl2-gal dl2-r"><div class="dl2-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}</div></div>`; },
    },
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render(ctx) { return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">HỒI ÂM</p><h2 class="dl2-h2 dl2-r">Xác nhận tham dự</h2><div class="dl2-card dl2-form dl2-r"><p class="dl2-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ tới chung vui nhé!'}</p>${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div></div>`; },
    },
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) { const noiDung = 'Mung cuoi ' + plain(guest('')); return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">CHIA VUI</p><h2 class="dl2-h2 dl2-r">Mừng cưới</h2>${t.giftLead ? html`<p class="dl2-note dl2-r">${t.giftLead}</p>` : ''}<div class="dl2-grid2">${accounts.map((acc) => { const qr = qrUrl(acc, noiDung.trim()); return html`<article class="dl2-card dl2-acc dl2-r">${acc.who ? html`<p class="dl2-kicker">${acc.who}</p>` : ''}${qr ? html`<img class="dl2-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}${acc.bank ? html`<p>${acc.bank}</p>` : ''}${acc.number ? html`<p class="dl2-tk">${acc.number}</p>` : ''}${acc.name ? html`<p>${acc.name}</p>` : ''}${acc.number ? html`<button type="button" class="dl2-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}</article>`; })}</div></div>`; },
    },
    {
      id: 'loi-chuc', label: 'Sổ lưu bút', provides: ['guestbook'],
      render(ctx) { return html`<div class="dl2-sec"><p class="dl2-kicker dl2-r">LỜI CHÚC</p><h2 class="dl2-h2 dl2-r">Sổ lưu bút</h2><div class="dl2-card dl2-form dl2-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="dl2-wishes">${wishList(ctx)}</div></div></div>`; },
    },
    {
      id: 'cam-on', label: 'Cảm ơn', kind: 'finale',
      render(ctx) { const anh = chiaAnh(ctx); const { names: n, texts: t } = ctx; const src = anh.thanks || anh.hero; return html`<div class="dl2-sec dl2-finale">${src ? html`<figure class="dl2-finale-img dl2-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}<p class="dl2-kicker dl2-r">THANK YOU</p><h2 class="dl2-h2 dl2-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã chung vui trong ngày mùa ngọt ngào này.`}</h2><p class="dl2-sign dl2-r">${n.first} &amp; ${n.second}</p></div>`; },
    },
  ],
});

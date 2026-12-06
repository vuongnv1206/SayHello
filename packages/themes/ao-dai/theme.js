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
  id: 'ao-dai',
  name: 'Tà Áo Dài Gấm',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'split' },
  voice: 'trang-trong',
  themeColor: '#6f111c',
  fonts: 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Lụa gấm Việt Nam: mở dải lụa thắt eo tách hai tà áo dài, hoạ tiết gấm chìm và ánh lụa lướt qua ảnh.',
  gateMs: 620,
  moment: { id: 'mo-dai-lua-ao-dai', verb: 'unribbon', verbLabel: 'Mở dải lụa áo dài', trigger: 'click', durationMs: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#e8c370', '#fff4dc', '#9f1239'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa áo dài' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('gam-do', 'Gấm Đỏ Đô', 'Gấm đỏ đô sang trọng phối chỉ vàng kim và lụa ngà.', ['#6f111c', '#e8c370', '#fbf5ea'], {
      '--sh-bg': '#fbf5ea', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e1115',
      '--sh-accent': '#6f111c', '--sh-accent-ink': '#fbf5ea', '--sh-foil': '#c4933f', '--sh-soft': 'rgba(111,17,28,.18)',
      '--ad-bg': '#fbf5ea', '--ad-deep': '#6f111c', '--ad-gold': '#e8c370', '--ad-ink': '#2e1115', '--ad-muted': '#6d4449',
    }),
    chuDe('lua-ngoc', 'Lụa Trắng Ngọc', 'Lụa tơ tằm trắng ngọc tinh khôi phối xanh ngọc lam.', ['#f5f8f7', '#0f5c5c', '#c9a35e'], {
      '--sh-bg': '#f5f8f7', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#162d2d',
      '--sh-accent': '#0f5c5c', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c9a35e', '--sh-soft': 'rgba(15,92,92,.18)',
      '--ad-bg': '#f5f8f7', '--ad-deep': '#0f5c5c', '--ad-gold': '#c9a35e', '--ad-ink': '#162d2d', '--ad-muted': '#476666',
    }),
    chuDe('xanh-com', 'Xanh Cốm Mùa Thu', 'Xanh cốm dịu mát phối lụa kem và đồng vàng.', ['#f3f7ef', '#4d6b2b', '#c49a45'], {
      '--sh-bg': '#f3f7ef', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#232e18',
      '--sh-accent': '#4d6b2b', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c49a45', '--sh-soft': 'rgba(77,107,43,.18)',
      '--ad-bg': '#f3f7ef', '--ad-deep': '#4d6b2b', '--ad-gold': '#c49a45', '--ad-ink': '#232e18', '--ad-muted': '#556642',
    }),
  ],
  defaults: { texts: { moiCuoi: 'NÉT DUYÊN ÁO DÀI', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của hai gia đình.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Tà lụa gấm',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="ad-bia" data-ad-bia>
            <div class="ad-flap ad-flap-l" aria-hidden="true"></div>
            <div class="ad-flap ad-flap-r" aria-hidden="true"></div>
            <div class="ad-bia-in">
              <div class="ad-ribbon" aria-hidden="true"><span>囍</span></div>
              <p class="ad-kicker">${t.moiCuoi || 'NÉT DUYÊN ÁO DÀI'}</p>
              <h1 class="ad-script ad-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="ad-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="ad-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="ad-nut" data-open>Mở dải lụa →</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-ad-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#e8c370', '#fff4dc', '#9f1239'], count: 30, size: 8, spread: 190 });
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
          <div class="ad-sec ad-hero">
            <div class="ad-split">
              ${anh.hero ? html`<figure class="ad-silk-frame ad-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="ad-hero-text">
                <p class="ad-kicker ad-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="ad-script ad-ten-lon ad-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="ad-ngay-lon ad-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="ad-am ad-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="ad-noi ad-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#e8c370', '#fff4dc', '#9f1239'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-ao-dai .sh-scene .ad-r', { step: 80 });
        perform(ctx, '.theme-ao-dai', { colors: ['#e8c370', '#9f1239'] });
        hoverFx(ctx, '.theme-ao-dai .sh-scene .ad-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="ad-sec">
            <p class="ad-kicker ad-r">HAI GIA ĐÌNH</p>
            <h2 class="ad-h2 ad-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="ad-note ad-r">${ctx.group.note}</p>` : ''}
            <div class="ad-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="ad-card ad-r">
                  <p class="ad-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="ad-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="ad-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="ad-dc">${br(f.address)}</p>` : ''}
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">NHÂN VẬT CHÍNH</p>
            <h2 class="ad-h2 ad-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="ad-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="ad-card ad-portrait ad-r">
                    ${src ? html`<div class="ad-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="ad-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">NGÀY LÀNH</p>
            <h2 class="ad-h2 ad-r">Sự kiện cưới</h2>
            <div class="ad-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="ad-card ad-r" data-ev="${i}">
                    <p class="ad-kicker">${e.title}</p>
                    ${p ? html`<p class="ad-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="ad-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="ad-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="ad-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">ĐẾM NGƯỢC</p>
            <h2 class="ad-h2 ad-r">Lịch &amp; Đếm ngược</h2>
            <div class="ad-grid2">
              <div class="ad-card ad-r">${calendar(ctx)}</div>
              <div class="ad-card ad-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">ALBUM</p>
            <h2 class="ad-h2 ad-r">Khoảnh khắc lụa gấm</h2>
            <div class="ad-grid2">
              ${pics.map((src, i) => html`<figure class="ad-card ad-gal ad-r"><div class="ad-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">HỒI ÂM</p>
            <h2 class="ad-h2 ad-r">Xác nhận tham dự</h2>
            <div class="ad-card ad-form ad-r">
              <p class="ad-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để gia đình đón tiếp chu đáo.'}</p>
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">CHIA VUI</p>
            <h2 class="ad-h2 ad-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="ad-note ad-r">${t.giftLead}</p>` : ''}
            <div class="ad-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="ad-card ad-acc ad-r">
                    ${acc.who ? html`<p class="ad-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="ad-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="ad-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="ad-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="ad-sec">
            <p class="ad-kicker ad-r">LỜI CHÚC</p>
            <h2 class="ad-h2 ad-r">Sổ lưu bút</h2>
            <div class="ad-card ad-form ad-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="ad-wishes">${wishList(ctx)}</div></div>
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
          <div class="ad-sec ad-finale">
            ${src ? html`<figure class="ad-finale-img ad-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="ad-kicker ad-r">THANK YOU</p>
            <h2 class="ad-h2 ad-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã đến chung vui cùng hai gia đình.`}</h2>
            <p class="ad-script ad-sign ad-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

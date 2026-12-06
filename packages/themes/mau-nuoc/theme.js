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
  id: 'mau-nuoc',
  name: 'Màu Nước Hoa Cỏ',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'folio' },
  voice: 'than-mat',
  themeColor: '#fdf8f5',
  fonts: 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Lora:ital,wght@0,500;0,600;1,400&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Giấy cotton màu nước: giọt màu loang thành vòng hoa, ảnh nở tròn mềm mại khi cuộn và sắc pastel dịu nhẹ.',
  gateMs: 600,
  moment: { id: 'loang-mau-nuoc', verb: 'bloom', verbLabel: 'Loang màu nước mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#f4a2b8', '#a3c4bc', '#fde68a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa màu nước' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('hong-xo-thom', 'Hồng Phấn & Lá Xô Thơm', 'Giấy cotton ngà, loang hồng phấn và xanh lá xô thơm.', ['#fdf8f5', '#c86d84', '#5b7c70'], {
      '--sh-bg': '#fdf8f5', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#332528',
      '--sh-accent': '#b85c74', '--sh-accent-ink': '#ffffff', '--sh-foil': '#789689', '--sh-soft': 'rgba(184,92,116,.2)',
      '--mn-bg': '#fdf8f5', '--mn-blob1': 'rgba(244,162,184,.36)', '--mn-blob2': 'rgba(163,196,188,.36)', '--mn-ink': '#332528', '--mn-accent': '#b85c74', '--mn-muted': '#70585e',
    }),
    chuDe('oai-huong', 'Tím Oải Hương', 'Sắc tím oải hương mơ màng phối kem sữa.', ['#f9f7fd', '#7c5fa8', '#6b8e78'], {
      '--sh-bg': '#f9f7fd', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2a2238',
      '--sh-accent': '#7c5fa8', '--sh-accent-ink': '#ffffff', '--sh-foil': '#8bb39b', '--sh-soft': 'rgba(124,95,168,.2)',
      '--mn-bg': '#f9f7fd', '--mn-blob1': 'rgba(196,181,253,.42)', '--mn-blob2': 'rgba(167,243,208,.3)', '--mn-ink': '#2a2238', '--mn-accent': '#7c5fa8', '--mn-muted': '#645878',
    }),
    chuDe('cuc-hoa-mi', 'Vàng Cúc Hoạ Mi', 'Nắng vàng dịu, xanh lá non và nền giấy trắng sữa.', ['#fefcf5', '#c78b2a', '#4d7c5d'], {
      '--sh-bg': '#fefcf5', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e291d',
      '--sh-accent': '#b87b1e', '--sh-accent-ink': '#ffffff', '--sh-foil': '#4d7c5d', '--sh-soft': 'rgba(184,123,30,.2)',
      '--mn-bg': '#fefcf5', '--mn-blob1': 'rgba(253,230,138,.45)', '--mn-blob2': 'rgba(167,243,208,.32)', '--mn-ink': '#2e291d', '--mn-accent': '#b87b1e', '--mn-muted': '#6e644f',
    }),
  ],
  defaults: { texts: { moiCuoi: 'Thiệp mời cưới', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn là nét màu tươi đẹp nhất trong bức tranh ngày cưới.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Giọt màu nước',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="mn-bia" data-mn-bia>
            <div class="mn-blob mn-b1" aria-hidden="true"></div>
            <div class="mn-blob mn-b2" aria-hidden="true"></div>
            <div class="mn-bia-in">
              <p class="mn-kicker">${t.moiCuoi || 'Thiệp mời cưới'}</p>
              <h1 class="mn-script mn-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="mn-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="mn-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              <button type="button" class="mn-nut" data-open>Mở thiệp màu nước</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-mn-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.48, { colors: ['#f4a2b8', '#a3c4bc', '#fde68a'], count: 30, size: 8, spread: 190 });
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
          <div class="mn-sec mn-hero">
            <div class="mn-hero-grid">
              ${anh.hero ? html`<figure class="mn-bloom-img mn-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="mn-hero-text">
                <p class="mn-kicker mn-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="mn-script mn-ten-lon mn-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="mn-ngay-lon mn-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="mn-am mn-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="mn-noi mn-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#f4a2b8', '#a3c4bc', '#fde68a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-mau-nuoc .sh-scene .mn-r', { step: 80 });
        perform(ctx, '.theme-mau-nuoc', { colors: ['#f4a2b8', '#a3c4bc', '#fde68a'] });
        hoverFx(ctx, '.theme-mau-nuoc .sh-scene .mn-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="mn-sec">
            <p class="mn-kicker mn-r">HAI GIA ĐÌNH</p>
            <h2 class="mn-h2 mn-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="mn-note mn-r">${ctx.group.note}</p>` : ''}
            <div class="mn-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="mn-card mn-r">
                  <p class="mn-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="mn-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="mn-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="mn-dc">${br(f.address)}</p>` : ''}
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">NHÂN VẬT CHÍNH</p>
            <h2 class="mn-h2 mn-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="mn-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="mn-card mn-portrait mn-r">
                    ${src ? html`<div class="mn-bloom-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="mn-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">LỊCH TRÌNH</p>
            <h2 class="mn-h2 mn-r">Sự kiện cưới</h2>
            <div class="mn-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="mn-card mn-r" data-ev="${i}">
                    <p class="mn-kicker">${e.title}</p>
                    ${p ? html`<p class="mn-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="mn-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="mn-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="mn-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">ĐẾM NGƯỢC</p>
            <h2 class="mn-h2 mn-r">Lịch &amp; Đếm ngược</h2>
            <div class="mn-grid2">
              <div class="mn-card mn-r">${calendar(ctx)}</div>
              <div class="mn-card mn-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">ALBUM</p>
            <h2 class="mn-h2 mn-r">Bức tranh kỷ niệm</h2>
            <div class="mn-grid2">
              ${pics.map((src, i) => html`<figure class="mn-card mn-gal mn-r"><div class="mn-bloom-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">RSVP</p>
            <h2 class="mn-h2 mn-r">Xác nhận tham dự</h2>
            <div class="mn-card mn-form mn-r">
              <p class="mn-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ tới chung vui nhé!'}</p>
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">CHIA VUI</p>
            <h2 class="mn-h2 mn-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="mn-note mn-r">${t.giftLead}</p>` : ''}
            <div class="mn-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="mn-card mn-acc mn-r">
                    ${acc.who ? html`<p class="mn-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="mn-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="mn-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="mn-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="mn-sec">
            <p class="mn-kicker mn-r">LỜI CHÚC</p>
            <h2 class="mn-h2 mn-r">Sổ lưu bút</h2>
            <div class="mn-card mn-form mn-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="mn-wishes">${wishList(ctx)}</div></div>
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
          <div class="mn-sec mn-finale">
            ${src ? html`<figure class="mn-finale-img mn-bloom-img mn-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="mn-kicker mn-r">THANK YOU</p>
            <h2 class="mn-h2 mn-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã tô thêm sắc màu cho ngày vui của tụi mình.`}</h2>
            <p class="mn-script mn-sign mn-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

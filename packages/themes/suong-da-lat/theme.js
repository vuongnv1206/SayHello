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
  id: 'suong-da-lat',
  name: 'Sương Mù Đà Lạt',
  version: '1.0.0',
  tier: 'premium',
  category: 'doc-ban',
  layout: { id: 'stage' },
  voice: 'than-mat',
  themeColor: '#1b302b',
  fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Ô cửa kính đọng hơi sương: vuốt nhẹ để lau tan lớp sương Canvas, lộ rừng thông và thiệp cưới Đà Lạt.',
  gateMs: 580,
  moment: { id: 'lau-suong-da-lat', verb: 'wipe', verbLabel: 'Lau hơi sương mở cửa kính', trigger: 'click', durationMs: 580, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'canh', colors: ['#a7f3d0', '#c4b5fd', '#fde68a'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa rừng thông' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('thong-suong', 'Xanh Thông & Sương', 'Xanh rừng thông trầm, sương bạc và kem ấm.', ['#1b302b', '#a7c4b5', '#f4f7f5'], {
      '--sh-bg': '#1b302b', '--sh-surface': '#243d37', '--sh-panel': '#243d37', '--sh-ink': '#eef5f2',
      '--sh-accent': '#a7c4b5', '--sh-accent-ink': '#1b302b', '--sh-foil': '#e0c078', '--sh-soft': 'rgba(167,196,181,.24)',
      '--dl-bg': '#1b302b', '--dl-card': '#243d37', '--dl-ink': '#eef5f2', '--dl-accent': '#a7c4b5', '--dl-muted': '#b2cbc0',
    }),
    chuDe('cam-tu-cau', 'Tím Cẩm Tú Cầu', 'Sắc tím xanh cẩm tú cầu dịu mát trên nền sương trắng.', ['#f2f4f9', '#5b6ba8', '#232b42'], {
      '--sh-bg': '#f2f4f9', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#232b42',
      '--sh-accent': '#5b6ba8', '--sh-accent-ink': '#ffffff', '--sh-foil': '#8da2e0', '--sh-soft': 'rgba(91,107,168,.18)',
      '--dl-bg': '#f2f4f9', '--dl-card': '#ffffff', '--dl-ink': '#232b42', '--dl-accent': '#5b6ba8', '--dl-muted': '#5b6687',
    }),
    chuDe('da-quy', 'Vàng Dã Quỳ', 'Vàng hoa dã quỳ rực nắng cao nguyên phối xanh rêu.', ['#fbf7ed', '#c2781a', '#2d3a24'], {
      '--sh-bg': '#fbf7ed', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2d3a24',
      '--sh-accent': '#c2781a', '--sh-accent-ink': '#ffffff', '--sh-foil': '#eab308', '--sh-soft': 'rgba(194,120,26,.2)',
      '--dl-bg': '#fbf7ed', '--dl-card': '#ffffff', '--dl-ink': '#2d3a24', '--dl-accent': '#c2781a', '--dl-muted': '#5c6b50',
    }),
  ],
  defaults: { texts: { moiCuoi: 'SƯƠNG SỚM ĐÀ LẠT', inviteKicker: 'Thân mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của bạn giữa phố núi là món quà ấm áp nhất.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Cửa kính đọng sương',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="dl-bia" data-dl-bia>
            <div class="dl-window">
              <div class="dl-behind">
                <p class="dl-kicker">${t.moiCuoi || 'SƯƠNG SỚM ĐÀ LẠT'}</p>
                <h1 class="dl-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
                ${dp ? html`<p class="dl-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
                <p class="dl-khach">${t.inviteKicker || 'Thân mời'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
              </div>
              <canvas class="dl-mist" width="340" height="220" aria-label="Lau hơi sương trên kính"></canvas>
            </div>
            <p class="dl-tip" data-dl-tip>Vuốt nhẹ lên ô cửa kính để lau tan hơi sương</p>
            <button type="button" class="dl-nut" data-open>Bước vào rừng thông →</button>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-dl-bia]');
        const btn = el.querySelector('[data-open]');
        const cv = el.querySelector('.dl-mist');
        const tip = el.querySelector('[data-dl-tip]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });

        if (cv && !ctx.reduced) {
          const c = cv.getContext('2d');
          if (c) {
            c.fillStyle = 'rgba(226, 236, 232, 0.92)';
            c.fillRect(0, 0, cv.width, cv.height);
            c.fillStyle = 'rgba(27, 48, 43, 0.72)';
            c.font = 'bold 13px sans-serif';
            c.textAlign = 'center';
            c.fillText('☁ LAU NHẸ LỚP SƯƠNG MỜ ☁', cv.width / 2, cv.height / 2 + 4);
            let down = false; let strokes = 0; let done = false;
            const wipe = (x, y) => {
              const r = cv.getBoundingClientRect();
              const cx = ((x - r.left) / r.width) * cv.width;
              const cy = ((y - r.top) / r.height) * cv.height;
              c.globalCompositeOperation = 'destination-out';
              c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.fill();
              if (!done && ++strokes > 16) {
                done = true; cv.style.transition = 'opacity .45s ease'; cv.style.opacity = '0'; cv.style.pointerEvents = 'none';
                if (tip) tip.textContent = 'Lớp sương đã tan! Chạm nút bên dưới để vào thiệp.';
              }
            };
            cv.addEventListener('pointerdown', (e) => { down = true; wipe(e.clientX, e.clientY); });
            cv.addEventListener('pointermove', (e) => { if (down) wipe(e.clientX, e.clientY); });
            addEventListener('pointerup', () => { down = false; });
          }
        } else if (cv) { cv.hidden = true; }

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.48, { colors: ['#a7f3d0', '#c4b5fd', '#fde68a'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 540);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Đồi thông buổi sáng',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="dl-sec dl-hero">
            <div class="dl-split">
              ${anh.hero ? html`<figure class="dl-pine-frame dl-r"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="dl-hero-text">
                <p class="dl-kicker dl-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="dl-ten-lon dl-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="dl-ngay-lon dl-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="dl-am dl-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="dl-noi dl-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#a7f3d0', '#c4b5fd', '#fde68a'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-suong-da-lat .sh-scene .dl-r', { step: 80 });
        perform(ctx, '.theme-suong-da-lat', { colors: ['#a7f3d0', '#c4b5fd'] });
        hoverFx(ctx, '.theme-suong-da-lat .sh-scene .dl-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="dl-sec">
            <p class="dl-kicker dl-r">HAI GIA ĐÌNH</p>
            <h2 class="dl-h2 dl-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="dl-note dl-r">${ctx.group.note}</p>` : ''}
            <div class="dl-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="dl-card dl-r">
                  <p class="dl-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="dl-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="dl-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="dl-dc">${br(f.address)}</p>` : ''}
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">NHÂN VẬT CHÍNH</p>
            <h2 class="dl-h2 dl-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="dl-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="dl-card dl-portrait dl-r">
                    ${src ? html`<div class="dl-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="dl-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">LỊCH TRÌNH</p>
            <h2 class="dl-h2 dl-r">Sự kiện cưới</h2>
            <div class="dl-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="dl-card dl-r" data-ev="${i}">
                    <p class="dl-kicker">${e.title}</p>
                    ${p ? html`<p class="dl-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="dl-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="dl-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="dl-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">ĐẾM NGƯỢC</p>
            <h2 class="dl-h2 dl-r">Lịch &amp; Đếm ngược</h2>
            <div class="dl-grid2">
              <div class="dl-card dl-r">${calendar(ctx)}</div>
              <div class="dl-card dl-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">ALBUM</p>
            <h2 class="dl-h2 dl-r">Kỷ niệm phố núi</h2>
            <div class="dl-grid2">
              ${pics.map((src, i) => html`<figure class="dl-card dl-gal dl-r"><div class="dl-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">HỒI ÂM</p>
            <h2 class="dl-h2 dl-r">Xác nhận tham dự</h2>
            <div class="dl-card dl-form dl-r">
              <p class="dl-note">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ lên Đà Lạt chung vui nhé!'}</p>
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">CHIA VUI</p>
            <h2 class="dl-h2 dl-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="dl-note dl-r">${t.giftLead}</p>` : ''}
            <div class="dl-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="dl-card dl-acc dl-r">
                    ${acc.who ? html`<p class="dl-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="dl-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="dl-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="dl-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="dl-sec">
            <p class="dl-kicker dl-r">LỜI CHÚC</p>
            <h2 class="dl-h2 dl-r">Sổ lưu bút</h2>
            <div class="dl-card dl-form dl-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="dl-wishes">${wishList(ctx)}</div></div>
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
          <div class="dl-sec dl-finale">
            ${src ? html`<figure class="dl-finale-img dl-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="dl-kicker dl-r">THANK YOU</p>
            <h2 class="dl-h2 dl-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã sưởi ấm ngày vui giữa cao nguyên.`}</h2>
            <p class="dl-sign dl-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, dragOpen, burst, mapUrl, qrUrl, parts,
} from '@sayhello/engine';

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)}:${p.mi}` : `${Number(p.h)}:00`) : '';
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
  return {
    hero: hero || pool[0] || '',
    groom: groom || pool[1] || hero || '',
    bride: bride || pool[2] || hero || '',
    thanks: thanks || pool[3] || hero || '',
    album: pool.length ? pool : (ctx.album || []),
  };
}

const chuDe = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'dia-than',
  name: 'Đĩa Than Tình Ca',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'stage' },
  voice: 'trang-trong',
  themeColor: '#191412',
  fonts:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  tagline: 'Máy quay đĩa vinyl 3D: chạm hạ cần kim để đĩa xoay & phát nhạc, bìa album trượt đĩa và sóng âm equalizer.',
  gateMs: 650,
  moment: {
    id: 'ha-kim-dia-than',
    verb: 'play',
    verbLabel: 'Đặt kim đĩa than & phát nhạc',
    trigger: 'click',
    durationMs: 650,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'sao', colors: ['#e6b86a', '#fff1d0', '#c94c4c'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '1:1', label: 'Ảnh bìa đĩa than' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 12 },
    },
  },
  topics: [
    chuDe('vinyl-vang', 'Vinyl Đen & Vàng Đồng', 'Nền gỗ tối sang trọng, đĩa vinyl đen bóng và kim đồng ấm.', ['#191412', '#e6b86a', '#f7efe2'], {
      '--sh-bg': '#191412', '--sh-surface': '#241d1a', '--sh-panel': '#241d1a', '--sh-ink': '#f7efe2',
      '--sh-accent': '#e6b86a', '--sh-accent-ink': '#191412', '--sh-foil': '#e6b86a', '--sh-soft': 'rgba(230,184,106,.24)',
      '--dt-bg': '#191412', '--dt-card': '#241d1a', '--dt-ink': '#f7efe2', '--dt-accent': '#e6b86a', '--dt-muted': '#b8a99a',
    }),
    chuDe('nhung-do', 'Đỏ Nhung Jazz', 'Sân khấu jazz cổ điển: đỏ rượu vang trầm và ánh đèn vàng ấm.', ['#2a0b10', '#f3c677', '#fff4e6'], {
      '--sh-bg': '#2a0b10', '--sh-surface': '#3b1118', '--sh-panel': '#3b1118', '--sh-ink': '#fff4e6',
      '--sh-accent': '#f3c677', '--sh-accent-ink': '#2a0b10', '--sh-foil': '#f3c677', '--sh-soft': 'rgba(243,198,119,.24)',
      '--dt-bg': '#2a0b10', '--dt-card': '#3b1118', '--dt-ink': '#fff4e6', '--dt-accent': '#f3c677', '--dt-muted': '#d6b4b0',
    }),
    chuDe('kem-acoustic', 'Kem Sáng Acoustic', 'Phòng trà ban mai: nền kem ấm áp, nâu gỗ và chữ vàng đồng.', ['#f6efe6', '#6b4226', '#2b1e16'], {
      '--sh-bg': '#f6efe6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2b1e16',
      '--sh-accent': '#8c5327', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c49144', '--sh-soft': 'rgba(107,66,38,.18)',
      '--dt-bg': '#f6efe6', '--dt-card': '#ffffff', '--dt-ink': '#2b1e16', '--dt-accent': '#8c5327', '--dt-muted': '#6c584c',
    }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'SIDE A · LOVE RECORD',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là nốt nhạc đẹp nhất trong bản tình ca của chúng tôi.',
    },
  },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Máy quay đĩa than',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="dt-bia" data-dt-bia>
            <div class="dt-turntable">
              <div class="dt-platter">
                <div class="dt-vinyl">
                  <div class="dt-label">
                    ${anh.hero ? html`<img src="${anh.hero}" alt="${n.first} và ${n.second}" />` : ''}
                    <span class="dt-spindle" aria-hidden="true"></span>
                  </div>
                </div>
                <div class="dt-arm" aria-hidden="true"><i></i></div>
              </div>
              <div class="dt-bia-info">
                <p class="dt-kicker">${t.moiCuoi || 'SIDE A · LOVE RECORD'}</p>
                <h1 class="dt-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
                ${dp ? html`<p class="dt-ngay-bia">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
                <p class="dt-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                <button type="button" class="dt-nut" data-open>▶ Đặt kim đĩa &amp; Mở thiệp</button>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-dt-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.42, { colors: ['#e6b86a', '#fff1d0', '#c94c4c'], count: 28, size: 8, spread: 180 });
          setTimeout(() => ctx.open(), 620);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Bìa Album & Bản nhạc',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="dt-hero">
            <div class="dt-album-stage">
              <div class="dt-sleeve-wrap dt-r">
                <div class="dt-disc-peek" aria-hidden="true"><span>${n.first[0]}${n.second[0]}</span></div>
                <figure class="dt-sleeve">
                  ${anh.hero ? html`<img src="${anh.hero}" alt="${n.first} và ${n.second}" />` : ''}
                </figure>
              </div>
              <div class="dt-hero-info">
                <div class="dt-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
                <p class="dt-kicker dt-r">NOW PLAYING · ${t.ceremony || 'LỄ THÀNH HÔN'}</p>
                <h2 class="dt-ten-lon dt-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="dt-ngay dt-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="dt-am dt-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="dt-noi dt-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'sao', colors: ['#e6b86a', '#fff1d0'], count: 12, size: 0.85 });
        reveal(ctx, '.theme-dia-than .sh-scene .dt-r', { step: 80 });
        perform(ctx, '.theme-dia-than', { colors: ['#e6b86a', '#fff1d0'] });
        hoverFx(ctx, '.theme-dia-than .sh-scene .dt-card', { tilt: 4 });
      },
    },

    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="dt-sec">
            <p class="dt-kicker dt-r">TRACK 01 · HAI GIA ĐÌNH</p>
            <h2 class="dt-h2 dt-r">${ctx.group?.greeting || 'Trân trọng báo tin'}</h2>
            ${ctx.group?.note ? html`<p class="dt-note dt-r">${ctx.group.note}</p>` : ''}
            <div class="dt-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="dt-card dt-r">
                  <p class="dt-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="dt-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="dt-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="dt-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'hai-nguoi',
      label: 'Ca sĩ chính',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="dt-sec dt-alt">
            <p class="dt-kicker dt-r">TRACK 02 · NHÂN VẬT CHÍNH</p>
            <h2 class="dt-h2 dt-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="dt-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="dt-card dt-portrait dt-r">
                    ${src ? html`<div class="dt-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption>
                      <span class="dt-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span>
                      <h3>${p.full || p.short}</h3>
                    </figcaption>
                  </figure>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'thoi-gian',
      label: 'Lịch diễn sự kiện',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="dt-sec">
            <p class="dt-kicker dt-r">TRACK 03 · SHOWTIME</p>
            <h2 class="dt-h2 dt-r">Sự kiện cưới</h2>
            <div class="dt-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="dt-card dt-r" data-ev="${i}">
                    <p class="dt-kicker">0${i + 1} · ${e.title}</p>
                    ${p ? html`<p class="dt-ngay">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="dt-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="dt-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="dt-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="dt-sec dt-alt">
            <p class="dt-kicker dt-r">TRACK 04 · COUNTDOWN</p>
            <h2 class="dt-h2 dt-r">Lịch &amp; Đếm ngược</h2>
            <div class="dt-grid2">
              <div class="dt-card dt-r">${calendar(ctx)}</div>
              <div class="dt-card dt-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Bản tình ca đã vang lên!' })}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'album',
      label: 'Danh sách Track Ảnh',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="dt-sec">
            <p class="dt-kicker dt-r">TRACKLIST · ALBUM</p>
            <h2 class="dt-h2 dt-r">Các bản thu kỷ niệm</h2>
            <div class="dt-playlist dt-r" data-dt-playlist>
              <div class="dt-player-photo">
                ${pics.map((src, i) => html`<img src="${src}" alt="Ảnh kỷ niệm ${i + 1}" class="${i === 0 ? 'on' : ''}" loading="lazy" />`)}
              </div>
              <div class="dt-tracks">
                ${pics.map((_, i) => html`
                  <button type="button" class="dt-track${i === 0 ? ' on' : ''}" data-track="${i}">
                    <span>0${i + 1}</span>
                    <b>Khoảnh khắc tình ca #${i + 1}</b>
                    <i>♪</i>
                  </button>`)}
              </div>
            </div>
          </div>
        `;
      },
      mount(el) {
        const box = el.querySelector('[data-dt-playlist]');
        if (!box) return;
        const imgs = [...box.querySelectorAll('.dt-player-photo img')];
        const btns = [...box.querySelectorAll('.dt-track')];
        btns.forEach((b, i) => b.addEventListener('click', () => {
          imgs.forEach((im, k) => im.classList.toggle('on', k === i));
          btns.forEach((t, k) => t.classList.toggle('on', k === i));
        }));
      },
    },

    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render(ctx) {
        return html`
          <div class="dt-sec dt-alt">
            <p class="dt-kicker dt-r">RSVP</p>
            <h2 class="dt-h2 dt-r">Xác nhận tham dự</h2>
            <div class="dt-card dt-form dt-r">
              <p class="dt-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để chúng tôi đón tiếp chu đáo.'}</p>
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
          <div class="dt-sec">
            <p class="dt-kicker dt-r">CHIA VUI</p>
            <h2 class="dt-h2 dt-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="dt-note dt-r">${t.giftLead}</p>` : ''}
            <div class="dt-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="dt-card dt-acc dt-r">
                    ${acc.who ? html`<p class="dt-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="dt-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="dt-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="dt-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="dt-sec dt-alt">
            <p class="dt-kicker dt-r">GUESTBOOK</p>
            <h2 class="dt-h2 dt-r">Sổ lưu bút</h2>
            <div class="dt-card dt-form dt-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="dt-wishes">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'cam-on',
      label: 'Outro',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="dt-sec dt-finale">
            ${src ? html`<figure class="dt-finale-img dt-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="dt-kicker dt-r">OUTRO · THANK YOU</p>
            <h2 class="dt-h2 dt-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã lắng nghe bản tình ca của chúng mình.`}</h2>
            <p class="dt-sign dt-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

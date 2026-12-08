import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown, ambient,
  reveal, perform, hoverFx, dragOpen, burst, mapUrl, qrUrl, parts,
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
  const pool = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  const layTiep = () => pool.shift() || '';
  const hero = nhan(rieng('hero')) || layTiep();
  const groom = nhan(rieng('groom')) || layTiep();
  const bride = nhan(rieng('bride')) || layTiep();
  const thanks = nhan(rieng('thanks')) || layTiep();
  const khoanhKhacMot = layTiep();
  const khoanhKhacHai = layTiep();
  return {
    hero,
    groom,
    bride,
    thanks,
    khoanhKhacMot,
    khoanhKhacHai,
    album: pool,
  };
}

const chuDe = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'cuon-phim',
  name: 'Cuộn Phim',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'pager' },
  voice: 'than-mat',
  themeColor: '#161412',
  fonts:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap',
  tagline: 'Thiệp cưới mang sắc ảnh phim ấm, khung ảnh nối liền mạch và album có trình xem ảnh riêng.',
  gateMs: 620,
  moment: {
    id: 'keo-cuon-phim-35mm',
    verb: 'pull',
    verbLabel: 'Kéo cuộn phim 35mm',
    trigger: 'click',
    durationMs: 620,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'canh', colors: ['#e8bc73', '#f7e5c5', '#879878'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'required', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh cưới bìa' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh cảm ơn' },
      album: { min: 3, ideal: 5, max: 16 },
    },
  },
  topics: [
    chuDe('ho-phach', 'Hổ Phách', 'Ánh vàng ấm trên nền xanh thẫm, khung phim màu than.', ['#161412', '#f59e0b', '#fef3c7'], {
      '--sh-bg': '#161412', '--sh-surface': '#211d1a', '--sh-panel': '#211d1a', '--sh-ink': '#f7efe2',
      '--sh-accent': '#f59e0b', '--sh-accent-ink': '#161412', '--sh-foil': '#f59e0b', '--sh-soft': 'rgba(245,158,11,.24)',
      '--cp-bg': '#161412', '--cp-card': '#211d1a', '--cp-ink': '#f7efe2', '--cp-accent': '#f59e0b', '--cp-muted': '#b9ab99',
    }),
    chuDe('re-oliu', 'Rêu Ô Liu', 'Nền rêu sâu, ánh đèn vàng dịu và sắc kem trang nhã.', ['#101b17', '#6ee7b7', '#ecfdf5'], {
      '--sh-bg': '#101b17', '--sh-surface': '#182721', '--sh-panel': '#182721', '--sh-ink': '#ecfdf5',
      '--sh-accent': '#34d399', '--sh-accent-ink': '#0d1814', '--sh-foil': '#fbbf24', '--sh-soft': 'rgba(52,211,153,.24)',
      '--cp-bg': '#101b17', '--cp-card': '#182721', '--cp-ink': '#ecfdf5', '--cp-accent': '#34d399', '--cp-muted': '#9bc4b3',
    }),
    chuDe('den-trang', 'Đen Trắng', 'Độ tương phản mềm, điểm nhấn màu đồng trên nền than.', ['#121212', '#e5e5e5', '#fb923c'], {
      '--sh-bg': '#121212', '--sh-surface': '#1c1c1c', '--sh-panel': '#1c1c1c', '--sh-ink': '#f5f5f5',
      '--sh-accent': '#fb923c', '--sh-accent-ink': '#121212', '--sh-foil': '#fb923c', '--sh-soft': 'rgba(255,255,255,.18)',
      '--cp-bg': '#121212', '--cp-card': '#1c1c1c', '--cp-ink': '#f5f5f5', '--cp-accent': '#fb923c', '--cp-muted': '#a3a3a3',
    }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'THIỆP CƯỚI',
      inviteKicker: 'Thân mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Trân trọng sự hiện diện và lời chúc của bạn dành cho hai gia đình.',
      photoCaptionOne: 'Ngày vui của chúng mình',
      photoCaptionTwo: 'Cùng nhau, thật gần',
    },
  },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Vỏ cuộn phim',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        const stamp = dp ? `'${String(dp.y).slice(-2)} ${dp.mo} ${dp.d}` : '';
        return html`
        <div class="cp-bia" data-cp-bia>
            <div class="cp-canister">
              <div class="cp-can-body">
                <span class="cp-iso">LỄ VU QUY</span>
                <p class="cp-can-brand">NGÀY<br>VUI</p>
                <span class="cp-exp">${stamp.replace(/^'/, '')}</span>
              </div>
              <div class="cp-film-tongue" data-cp-tongue>
                <div class="cp-sprockets" aria-hidden="true"></div>
                <div class="cp-tongue-in">
                  <p class="cp-kicker">${t.moiCuoi || 'CUỘN PHIM HỶ SỰ'}</p>
                  <h1 class="cp-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
                  <p class="cp-stamp">${stamp}</p>
                  <p class="cp-khach">${t.inviteKicker || 'Thân mời'}: <strong>${ctx.guest('Bạn thân mến')}</strong></p>
                  <button type="button" class="cp-nut" data-open>Kéo nhẹ để mở thiệp →</button>
                </div>
                <div class="cp-sprockets" aria-hidden="true"></div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-cp-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'left', distance: 80 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth * 0.6, innerHeight * 0.5, { colors: ['#f59e0b', '#fb7185', '#fef3c7'], count: 30, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Khung ngắm 01',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        const stamp = dp ? `'${String(dp.y).slice(-2)} ${dp.mo} ${dp.d}` : '';
        return html`
          <div class="cp-hero">
            <div class="cp-topbar">
              <span class="cp-rec">LỄ THÀNH HÔN</span>
              <button type="button" class="cp-darkroom-btn" data-cp-glow aria-pressed="true">Ánh phim · Bật</button>
            </div>
            <div class="cp-opening-frame">
              <div class="cp-hero-grid">
                ${anh.hero ? html`
                  <figure class="cp-frame cp-lightleak" data-cp-leak>
                    <div class="cp-sprockets" aria-hidden="true"></div>
                    <div class="cp-frame-img">
                      <img src="${anh.hero}" alt="${n.first} và ${n.second}" />
                      ${stamp ? html`<span class="cp-date-stamp">${stamp}</span>` : ''}
                    </div>
                    <div class="cp-sprockets" aria-hidden="true"></div>
                  </figure>` : ''}
                <div class="cp-hero-text">
            <p class="cp-kicker cp-r">LỜI MỜI · ${t.ceremony || 'LỄ THÀNH HÔN'}</p>
                  <h2 class="cp-ten-lon cp-r"><span>${n.first}</span> <em>&amp;</em> <span>${n.second}</span></h2>
                  ${dp ? html`<p class="cp-ngay-lon cp-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="cp-am cp-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="cp-noi cp-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
          reveal(ctx, '.theme-cuon-phim .sh-scene .cp-r', { step: 80 });
          ambient(ctx, { shape: 'canh', colors: ['#e8bc73', '#f7e5c5', '#879878'], count: 12, size: 1.05 });
          perform(ctx, '.theme-cuon-phim', { colors: ['#e8bc73', '#f7e5c5', '#879878'] });
        hoverFx(ctx, '.theme-cuon-phim .sh-scene .cp-card', { tilt: 4 });

        const btn = el.querySelector('[data-cp-glow]');
        const root = document.querySelector('.theme-cuon-phim');
        btn?.addEventListener('click', () => {
          const on = !root?.classList.toggle('cp-glow-off');
          btn.setAttribute('aria-pressed', String(on));
          btn.textContent = on ? 'Ánh phim · Bật' : 'Ánh phim · Tắt';
        });
      },
    },

    {
      id: 'loi-moi',
      label: 'Khung 02 · Hai họ',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="cp-sec">
            <p class="cp-kicker cp-r">HAI GIA ĐÌNH</p>
            <h2 class="cp-h2 cp-r">${ctx.group?.greeting || 'Trân trọng báo tin'}</h2>
            ${ctx.group?.note ? html`<p class="cp-note cp-r">${ctx.group.note}</p>` : ''}
            <div class="cp-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="cp-card cp-r">
                  <p class="cp-card-tag">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="cp-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="cp-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="cp-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'hai-nguoi',
      label: 'Khung 03 · Cặp đôi',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="cp-sec cp-alt">
            <p class="cp-kicker cp-r">CÔ DÂU & CHÚ RỂ</p>
            <h2 class="cp-h2 cp-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="cp-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="cp-card cp-portrait cp-r">
                    ${src ? html`<div class="cp-frame-mini"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption>
                      <span class="cp-card-tag">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span>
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
      label: 'Khung 04 · Lịch chiếu',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="cp-sec">
            <p class="cp-kicker cp-r">NGÀY VUI</p>
            <h2 class="cp-h2 cp-r">Sự kiện cưới</h2>
            <div class="cp-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="cp-card cp-r" data-ev="${i}">
                    <p class="cp-card-tag">BUỔI 0${i + 1}</p>
                    <h3>${e.title}</h3>
                    ${p ? html`<p class="cp-time">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="cp-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p class="cp-venue">${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="cp-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="cp-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'lich-ngay',
      label: 'Khung 05 · Đếm ngược',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="cp-sec cp-alt">
            <p class="cp-kicker cp-r">CÙNG ĐẾM NGƯỢC</p>
            <h2 class="cp-h2 cp-r">Ngày chung đôi</h2>
            <div class="cp-grid2">
              <div class="cp-card cp-r">${calendar(ctx)}</div>
              <div class="cp-card cp-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Cuộn phim đã lên khung hoàn tất' })}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'khoanh-khac-mot',
      label: 'Ảnh cưới · Khoảnh khắc đầu',
      when: (ctx) => Boolean(chiaAnh(ctx).khoanhKhacMot),
      render(ctx) {
        const { khoanhKhacMot: src } = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        return html`
          <div class="cp-sec cp-sec-photo">
            <figure class="cp-paused-photo cp-r">
              <div class="cp-sprockets" aria-hidden="true"></div>
              <div class="cp-photo-window"><img src="${src}" alt="${n.first} và ${n.second} trong ngày cưới" loading="lazy" /></div>
              <div class="cp-sprockets" aria-hidden="true"></div>
              <figcaption><span class="cp-card-tag">KHOẢNH KHẮC 01</span><h2>${t.photoCaptionOne || 'Ngày vui của chúng mình'}</h2></figcaption>
            </figure>
          </div>
        `;
      },
    },
    {
      id: 'khoanh-khac-hai',
      label: 'Ảnh cưới · Khoảnh khắc tiếp theo',
      when: (ctx) => Boolean(chiaAnh(ctx).khoanhKhacHai),
      render(ctx) {
        const { khoanhKhacHai: src } = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        return html`
          <div class="cp-sec cp-sec-photo cp-alt">
            <figure class="cp-paused-photo cp-r">
              <div class="cp-sprockets" aria-hidden="true"></div>
              <div class="cp-photo-window"><img src="${src}" alt="${n.first} và ${n.second} bên nhau trong lễ cưới" loading="lazy" /></div>
              <div class="cp-sprockets" aria-hidden="true"></div>
              <figcaption><span class="cp-card-tag">KHOẢNH KHẮC 02</span><h2>${t.photoCaptionTwo || 'Cùng nhau, thật gần'}</h2></figcaption>
            </figure>
          </div>
        `;
      },
    },
    {
      id: 'album',
      label: 'Album ảnh cưới',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="cp-sec">
            <p class="cp-kicker cp-r">ALBUM ẢNH CƯỚI</p>
            <h2 class="cp-h2 cp-r">Những khoảnh khắc thương mến</h2>
            <div class="cp-strip-wrap cp-r" data-cp-strip>
              <div class="cp-sprockets" aria-hidden="true"></div>
              <div class="cp-strip">
                ${pics.map((src, i) => html`
                  <figure class="cp-strip-item">
                    <img src="${src}" alt="Khung phim ${i + 1}" loading="lazy" />
                    <figcaption>ẢNH 0${i + 1}</figcaption>
                  </figure>`)}
              </div>
              <div class="cp-sprockets" aria-hidden="true"></div>
            </div>
            <p class="cp-hint cp-r">Kéo dải ảnh hoặc chạm một tấm để xem trọn bộ</p>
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
          <div class="cp-sec cp-alt">
            <p class="cp-kicker cp-r">HỒI ÂM</p>
            <h2 class="cp-h2 cp-r">Xác nhận tham dự</h2>
            <div class="cp-card cp-form cp-r">
              <p class="cp-form-lead">${ctx.texts.rsvpLead || 'Xác nhận để chúng mình giữ chỗ đẹp nhất cho bạn nhé!'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ có mặt', no: 'Tiếc quá, vắng mặt', submit: 'Gửi xác nhận', wish: false })}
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
          <div class="cp-sec">
            <p class="cp-kicker cp-r">LỜI CHÚC</p>
            <h2 class="cp-h2 cp-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="cp-form-lead cp-r">${t.giftLead}</p>` : ''}
            <div class="cp-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="cp-card cp-acc cp-r">
                    ${acc.who ? html`<p class="cp-card-tag">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="cp-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="cp-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="cp-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="cp-sec cp-alt">
            <p class="cp-kicker cp-r">SỔ LƯU NIỆM</p>
            <h2 class="cp-h2 cp-r">Sổ lưu bút</h2>
            <div class="cp-card cp-form cp-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="cp-wishes">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'cam-on',
      label: 'Cuối cuộn phim',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="cp-sec cp-finale">
            ${src ? html`<figure class="cp-finale-img cp-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="cp-kicker cp-r">LỜI CẢM ƠN</p>
            <h2 class="cp-h2 cp-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã đến chung vui cùng hai gia đình.`}</h2>
            <p class="cp-sign cp-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

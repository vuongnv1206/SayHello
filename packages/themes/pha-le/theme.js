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
  return { hero: hero || pool[0] || '', groom: groom || pool[1] || hero || '', bride: bride || pool[2] || hero || '', thanks: thanks || pool[3] || hero || '', album: pool.length ? pool : (ctx.album || []) };
}

const chuDe = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'pha-le',
  name: 'Lăng Kính Pha Lê',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'lookbook' },
  voice: 'trang-trong',
  themeColor: '#0e1116',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
  tagline: 'Quét tia sáng lăng kính làm tan lớp kính mờ, sticky clip-path khe pha lê và ánh tán sắc cầu vồng theo con trỏ.',
  gateMs: 600,
  moment: { id: 'tan-sac-pha-le', verb: 'refract', verbLabel: 'Quét tia lăng kính mở thiệp', trigger: 'click', durationMs: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'sao', colors: ['#ffffff', '#a5f3fc', '#f0abfc'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh bìa pha lê' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('bach-kim', 'Bạch Kim & Đen Tuyền', 'Đen tuyền sâu thẳm, viền bạch kim và ánh tán sắc cầu vồng.', ['#0e1116', '#e2e8f0', '#a5f3fc'], {
      '--sh-bg': '#0e1116', '--sh-surface': '#161b22', '--sh-panel': '#161b22', '--sh-ink': '#f8fafc',
      '--sh-accent': '#e2e8f0', '--sh-accent-ink': '#0e1116', '--sh-foil': '#a5f3fc', '--sh-soft': 'rgba(226,232,240,.2)',
      '--pl-bg': '#0e1116', '--pl-card': 'rgba(255,255,255,.05)', '--pl-ink': '#f8fafc', '--pl-accent': '#e2e8f0', '--pl-muted': '#94a3b8',
    }),
    chuDe('ngoc-trai', 'Ngọc Trai & Bạc', 'Trắng ngọc trai sáng trong, kính mờ và chữ xám bạc.', ['#f4f7fa', '#334155', '#38bdf8'], {
      '--sh-bg': '#f4f7fa', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#0f172a',
      '--sh-accent': '#334155', '--sh-accent-ink': '#ffffff', '--sh-foil': '#38bdf8', '--sh-soft': 'rgba(51,65,85,.16)',
      '--pl-bg': '#f4f7fa', '--pl-card': 'rgba(255,255,255,.78)', '--pl-ink': '#0f172a', '--pl-accent': '#334155', '--pl-muted': '#475569',
    }),
    chuDe('xanh-bang', 'Xanh Băng Pha Lê', 'Xanh băng mát lạnh, ánh lăng kính tím lam.', ['#0b192c', '#7dd3fc', '#f0f9ff'], {
      '--sh-bg': '#0b192c', '--sh-surface': '#132743', '--sh-panel': '#132743', '--sh-ink': '#f0f9ff',
      '--sh-accent': '#7dd3fc', '--sh-accent-ink': '#0b192c', '--sh-foil': '#c4b5fd', '--sh-soft': 'rgba(125,211,252,.22)',
      '--pl-bg': '#0b192c', '--pl-card': 'rgba(19,39,67,.72)', '--pl-ink': '#f0f9ff', '--pl-accent': '#7dd3fc', '--pl-muted': '#93c5fd',
    }),
  ],
  defaults: { texts: { moiCuoi: 'CRYSTAL PRISM INVITATION', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là món quà quý giá nhất.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Kính pha lê',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="px-bia" data-px-bia>
            <div class="px-beam" aria-hidden="true"></div>
            <div class="px-glass-card">
              <p class="px-kicker">${t.moiCuoi || 'CRYSTAL PRISM'}</p>
              <h1 class="px-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="px-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="px-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="px-nut" data-open>Quét tia sáng &amp; Mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-px-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.48, { colors: ['#ffffff', '#a5f3fc', '#f0abfc'], count: 32, size: 8, spread: 210 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Khe pha lê',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="px-aperture-wrap" data-px-ap style="--px-p:0">
            <div class="px-aperture-sticky">
              <div class="px-hero-grid">
                ${anh.hero ? html`<figure class="px-prism-frame"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
                <div class="px-hero-text">
                  <p class="px-kicker px-r">${t.ceremony || 'Lễ thành hôn'}</p>
                  <h2 class="px-ten-lon px-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                  ${dp ? html`<p class="px-ngay-lon px-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="px-am px-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="px-noi px-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        ambient(ctx, { shape: 'sao', colors: ['#ffffff', '#a5f3fc', '#f0abfc'], count: 14, size: 0.85 });
        reveal(ctx, '.theme-pha-le .sh-scene .px-r', { step: 80 });
        perform(ctx, '.theme-pha-le', { colors: ['#ffffff', '#a5f3fc', '#f0abfc'] });
        hoverFx(ctx, '.theme-pha-le .sh-scene .px-card', { tilt: 6 });

        const wrap = el.querySelector('[data-px-ap]');
        if (!wrap || ctx.reduced) { wrap?.style.setProperty('--px-p', '1'); return; }
        let raf = 0;
        const tick = () => {
          raf = 0;
          const r = wrap.getBoundingClientRect();
          const max = Math.max(1, wrap.offsetHeight - innerHeight);
          wrap.style.setProperty('--px-p', Math.max(0, Math.min(1, -r.top / max)).toFixed(3));
        };
        addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
        tick();
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="px-sec">
            <p class="px-kicker px-r">HAI GIA ĐÌNH</p>
            <h2 class="px-h2 px-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng kính mời')}</h2>
            ${ctx.group?.note ? html`<p class="px-note px-r">${ctx.group.note}</p>` : ''}
            <div class="px-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="px-card px-r">
                  <p class="px-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="px-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="px-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="px-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'hai-nguoi',
      label: 'Nhân vật chính',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="px-sec">
            <p class="px-kicker px-r">NHÂN VẬT CHÍNH</p>
            <h2 class="px-h2 px-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="px-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="px-card px-portrait px-r">
                    ${src ? html`<div class="px-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="px-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="px-sec">
            <p class="px-kicker px-r">LỊCH TRÌNH</p>
            <h2 class="px-h2 px-r">Sự kiện cưới</h2>
            <div class="px-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="px-card px-r" data-ev="${i}">
                    <p class="px-kicker">0${i + 1} · ${e.title}</p>
                    ${p ? html`<p class="px-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="px-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="px-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="px-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="px-sec">
            <p class="px-kicker px-r">COUNTDOWN</p>
            <h2 class="px-h2 px-r">Lịch &amp; Đếm ngược</h2>
            <div class="px-grid2">
              <div class="px-card px-r">${calendar(ctx)}</div>
              <div class="px-card px-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'album',
      label: 'Triển lãm ảnh',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="px-sec">
            <p class="px-kicker px-r">LOOKBOOK GALLERY</p>
            <h2 class="px-h2 px-r">Khoảnh khắc pha lê</h2>
            <div class="px-grid2">
              ${pics.map((src, i) => html`<figure class="px-card px-gal px-r"><div class="px-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="px-sec">
            <p class="px-kicker px-r">RSVP</p>
            <h2 class="px-h2 px-r">Xác nhận tham dự</h2>
            <div class="px-card px-form px-r">
              <p class="px-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để chúng tôi đón tiếp chu đáo.'}</p>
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
          <div class="px-sec">
            <p class="px-kicker px-r">CHIA VUI</p>
            <h2 class="px-h2 px-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="px-note px-r">${t.giftLead}</p>` : ''}
            <div class="px-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="px-card px-acc px-r">
                    ${acc.who ? html`<p class="px-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="px-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="px-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="px-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="px-sec">
            <p class="px-kicker px-r">GUESTBOOK</p>
            <h2 class="px-h2 px-r">Sổ lưu bút</h2>
            <div class="px-card px-form px-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="px-wishes">${wishList(ctx)}</div></div>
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
          <div class="px-sec px-finale">
            ${src ? html`<figure class="px-finale-img px-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="px-kicker px-r">THANK YOU</p>
            <h2 class="px-h2 px-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã toả sáng cùng ngày vui của chúng mình.`}</h2>
            <p class="px-sign px-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

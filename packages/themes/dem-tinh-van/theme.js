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
  id: 'dem-tinh-van',
  name: 'Đêm Tinh Vân',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#0b1026',
  fonts: 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Bản đồ sao Canvas theo ngày cưới, nối chòm sao tên hai người và khung tròn thiên văn xoay nhẹ.',
  gateMs: 620,
  moment: { id: 'noi-chom-sao-tinh-van', verb: 'constellate', verbLabel: 'Nối chòm sao mở thiệp', trigger: 'click', durationMs: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'sao', colors: ['#fde68a', '#ffffff', '#93c5fd'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '1:1', label: 'Ảnh bìa tinh vân' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('dem-xanh', 'Xanh Đêm & Vàng Sao', 'Bầu trời đêm xanh thẫm và ánh sao vàng lấp lánh.', ['#0b1026', '#fde68a', '#e0e7ff'], {
      '--sh-bg': '#0b1026', '--sh-surface': '#131c3d', '--sh-panel': '#131c3d', '--sh-ink': '#eef2ff',
      '--sh-accent': '#fde68a', '--sh-accent-ink': '#0b1026', '--sh-foil': '#fde68a', '--sh-soft': 'rgba(253,230,138,.22)',
      '--tv-bg': '#0b1026', '--tv-card': 'rgba(19,28,61,.8)', '--tv-ink': '#eef2ff', '--tv-accent': '#fde68a', '--tv-muted': '#a5b4fc',
    }),
    chuDe('tim-tinh-van', 'Tím Tinh Vân', 'Dải ngân hà tím thẫm, ánh hồng sao và bạc trắng.', ['#1a1033', '#f9a8d4', '#f5f3ff'], {
      '--sh-bg': '#1a1033', '--sh-surface': '#28184d', '--sh-panel': '#28184d', '--sh-ink': '#f5f3ff',
      '--sh-accent': '#f9a8d4', '--sh-accent-ink': '#1a1033', '--sh-foil': '#fbcfe8', '--sh-soft': 'rgba(249,168,212,.22)',
      '--tv-bg': '#1a1033', '--tv-card': 'rgba(40,24,77,.8)', '--tv-ink': '#f5f3ff', '--tv-accent': '#f9a8d4', '--tv-muted': '#c4b5fd',
    }),
    chuDe('den-vu-tru', 'Đen Vũ Trụ & Bạc', 'Đen sâu vũ trụ, vệt sao băng bạc và trắng tinh khôi.', ['#090a0f', '#cbd5e1', '#ffffff'], {
      '--sh-bg': '#090a0f', '--sh-surface': '#131620', '--sh-panel': '#131620', '--sh-ink': '#f8fafc',
      '--sh-accent': '#e2e8f0', '--sh-accent-ink': '#090a0f', '--sh-foil': '#e2e8f0', '--sh-soft': 'rgba(226,232,240,.2)',
      '--tv-bg': '#090a0f', '--tv-card': 'rgba(19,22,32,.8)', '--tv-ink': '#f8fafc', '--tv-accent': '#e2e8f0', '--tv-muted': '#94a3b8',
    }),
  ],
  defaults: { texts: { moiCuoi: 'WRITTEN IN THE STARS', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ thành hôn', giftLead: 'Sự hiện diện của quý khách là ngôi sao sáng nhất trong đêm tiệc.' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Bản đồ sao',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="tv-bia" data-tv-bia>
            <canvas class="tv-sky" width="600" height="600" aria-hidden="true"></canvas>
            <div class="tv-bia-in">
              <div class="tv-compass"><span>✦</span></div>
              <p class="tv-kicker">${t.moiCuoi || 'WRITTEN IN THE STARS'}</p>
              <h1 class="tv-script tv-ten-bia">${n.first} <em>&amp;</em> ${n.second}</h1>
              ${dp ? html`<p class="tv-ngay">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="tv-khach">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
              <button type="button" class="tv-nut" data-open>Nối chòm sao &amp; Mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-tv-bia]');
        const btn = el.querySelector('[data-open]');
        const cv = el.querySelector('.tv-sky');
        if (cv && !ctx.reduced) {
          const c = cv.getContext('2d');
          if (c) {
            const pts = Array.from({ length: 48 }, (_, i) => ({
              x: ((i * 137) % 560) + 20,
              y: ((i * 223) % 560) + 20,
              r: (i % 3) + 1,
            }));
            c.fillStyle = 'rgba(253, 230, 138, 0.85)';
            c.strokeStyle = 'rgba(253, 230, 138, 0.25)';
            c.lineWidth = 1;
            pts.forEach((p, i) => {
              c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
              if (i > 0 && i % 4 === 0) { c.beginPath(); c.moveTo(pts[i - 1].x, pts[i - 1].y); c.lineTo(p.x, p.y); c.stroke(); }
            });
          }
        }
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#fde68a', '#ffffff', '#93c5fd'], count: 34, size: 8, spread: 210 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Chòm sao định mệnh',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="tv-sec tv-hero">
            <div class="tv-hero-grid">
              ${anh.hero ? html`
                <div class="tv-orbit tv-r">
                  <span class="tv-ring" aria-hidden="true"></span>
                  <figure class="tv-round"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>
                </div>` : ''}
              <div class="tv-hero-text">
                <p class="tv-kicker tv-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="tv-script tv-ten-lon tv-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="tv-ngay-lon tv-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="tv-am tv-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="tv-noi tv-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'sao', colors: ['#fde68a', '#ffffff', '#93c5fd'], count: 16, size: 0.9 });
        reveal(ctx, '.theme-dem-tinh-van .sh-scene .tv-r', { step: 80 });
        perform(ctx, '.theme-dem-tinh-van', { colors: ['#fde68a', '#ffffff', '#93c5fd'] });
        hoverFx(ctx, '.theme-dem-tinh-van .sh-scene .tv-card', { tilt: 5 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="tv-sec">
            <p class="tv-kicker tv-r">HAI GIA ĐÌNH</p>
            <h2 class="tv-h2 tv-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="tv-note tv-r">${ctx.group.note}</p>` : ''}
            <div class="tv-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="tv-card tv-r">
                  <p class="tv-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="tv-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="tv-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="tv-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'hai-nguoi',
      label: 'Hai ngôi sao',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="tv-sec">
            <p class="tv-kicker tv-r">NHÂN VẬT CHÍNH</p>
            <h2 class="tv-h2 tv-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="tv-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="tv-card tv-portrait tv-r">
                    ${src ? html`<div class="tv-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="tv-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">GIỜ HOÀNG ĐẠO</p>
            <h2 class="tv-h2 tv-r">Sự kiện cưới</h2>
            <div class="tv-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="tv-card tv-r" data-ev="${i}">
                    <p class="tv-kicker">${e.title}</p>
                    ${p ? html`<p class="tv-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="tv-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="tv-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="tv-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">COUNTDOWN</p>
            <h2 class="tv-h2 tv-r">Đếm ngược tới đêm sao</h2>
            <div class="tv-grid2">
              <div class="tv-card tv-r">${calendar(ctx)}</div>
              <div class="tv-card tv-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Hai ngôi sao đã về chung quỹ đạo' })}</div>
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">ALBUM</p>
            <h2 class="tv-h2 tv-r">Dải ngân hà kỷ niệm</h2>
            <div class="tv-grid2">
              ${pics.map((src, i) => html`<figure class="tv-card tv-gal tv-r"><div class="tv-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">RSVP</p>
            <h2 class="tv-h2 tv-r">Xác nhận tham dự</h2>
            <div class="tv-card tv-form tv-r">
              <p class="tv-note">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để chúng tôi đón tiếp chu đáo.'}</p>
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">CHIA VUI</p>
            <h2 class="tv-h2 tv-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="tv-note tv-r">${t.giftLead}</p>` : ''}
            <div class="tv-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="tv-card tv-acc tv-r">
                    ${acc.who ? html`<p class="tv-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="tv-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="tv-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="tv-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="tv-sec">
            <p class="tv-kicker tv-r">GUESTBOOK</p>
            <h2 class="tv-h2 tv-r">Sổ lưu bút</h2>
            <div class="tv-card tv-form tv-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="tv-wishes">${wishList(ctx)}</div></div>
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
          <div class="tv-sec tv-finale">
            ${src ? html`<figure class="tv-finale-img tv-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="tv-kicker tv-r">THANK YOU</p>
            <h2 class="tv-h2 tv-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã toả sáng dưới bầu trời đêm nay.`}</h2>
            <p class="tv-script tv-sign tv-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

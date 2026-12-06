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
  id: 've-cao',
  name: 'Thiệp Cào Nhũ Vàng',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'custom' },
  voice: 'than-mat',
  themeColor: '#171311',
  fonts:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap',
  tagline: 'Tấm vé mời ép kim tương tác: cào lớp nhũ vàng trên Canvas để lộ ngày cưới bí mật (có nút mở nhanh cho bản nhẹ).',
  gateMs: 550,
  moment: {
    id: 'cao-nhu-vang-ve-cao',
    verb: 'scratch',
    verbLabel: 'Cào lớp nhũ vàng mở thiệp',
    trigger: 'click',
    durationMs: 550,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'sao', colors: ['#f5d076', '#fff2c2', '#e09f3e'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh bìa vé mời' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 12 },
    },
  },
  topics: [
    chuDe('nhu-vang', 'Nhũ Vàng & Đen Tuyền', 'Đen tuyền sang trọng, nhũ vàng ép kim rực rỡ.', ['#171311', '#f5d076', '#fff6df'], {
      '--sh-bg': '#171311', '--sh-surface': '#221c18', '--sh-panel': '#221c18', '--sh-ink': '#fff6df',
      '--sh-accent': '#f5d076', '--sh-accent-ink': '#171311', '--sh-foil': '#f5d076', '--sh-soft': 'rgba(245,208,118,.26)',
      '--vc-bg': '#171311', '--vc-card': '#221c18', '--vc-ink': '#fff6df', '--vc-accent': '#f5d076', '--vc-muted': '#c4b59b',
    }),
    chuDe('bac-ngoc-trai', 'Bạc Ánh Trai', 'Xanh than đêm sâu phối nhũ bạc lấp lánh.', ['#101826', '#e2e8f0', '#f8fafc'], {
      '--sh-bg': '#101826', '--sh-surface': '#192438', '--sh-panel': '#192438', '--sh-ink': '#f8fafc',
      '--sh-accent': '#cbd5e1', '--sh-accent-ink': '#101826', '--sh-foil': '#e2e8f0', '--sh-soft': 'rgba(226,232,240,.22)',
      '--vc-bg': '#101826', '--vc-card': '#192438', '--vc-ink': '#f8fafc', '--vc-accent': '#e2e8f0', '--vc-muted': '#94a3b8',
    }),
    chuDe('hong-champagne', 'Hồng Champagne', 'Kem hồng champagne thanh nhã, ép kim vàng hồng.', ['#fbf2ef', '#b4534d', '#3b1f1e'], {
      '--sh-bg': '#fbf2ef', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#3b1f1e',
      '--sh-accent': '#b4534d', '--sh-accent-ink': '#ffffff', '--sh-foil': '#d49a6a', '--sh-soft': 'rgba(180,83,77,.2)',
      '--vc-bg': '#fbf2ef', '--vc-card': '#ffffff', '--vc-ink': '#3b1f1e', '--vc-accent': '#b4534d', '--vc-muted': '#7a5452',
    }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'SAVE THE DATE · GOLDEN TICKET',
      inviteKicker: 'Vé mời đặc biệt dành cho',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của bạn là món quà quý giá nhất với chúng mình.',
    },
  },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Tin vui dành cho' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Vé mời đặc biệt dành cho', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Vé cào nhũ vàng',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="vc-bia" data-vc-bia>
            <div class="vc-ticket-cover">
              <p class="vc-kicker">${t.moiCuoi || 'SAVE THE DATE'}</p>
              <h1 class="vc-ten-bia vc-shine">${n.first} <em>&amp;</em> ${n.second}</h1>
              <p class="vc-khach">${t.inviteKicker || 'Vé mời đặc biệt dành cho'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>

              <div class="vc-scratch-box" data-vc-scratch>
                <div class="vc-secret">
                  <span class="vc-secret-lbl">NGÀY CHUNG ĐÔI</span>
                  <strong>${dp ? `${dp.d} · ${dp.mo} · ${dp.y}` : '24 · 10 · 2027'}</strong>
                  <small>${main?.venue || ctx.city || t.inviteKicker || 'Trân trọng kính mời'}</small>
                </div>
                <canvas class="vc-canvas" width="280" height="120" aria-label="Cào nhẹ để mở ngày cưới"></canvas>
              </div>

              <p class="vc-tip" data-vc-tip>Dùng ngón tay / chuột cào lớp nhũ vàng ở trên</p>
              <button type="button" class="vc-nut" data-open>Mở tấm vé mời →</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-vc-bia]');
        const btn = el.querySelector('[data-open]');
        const box = el.querySelector('[data-vc-scratch]');
        const canvas = box?.querySelector('canvas');
        const tip = el.querySelector('[data-vc-tip]');

        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });

        if (canvas && !ctx.reduced) {
          const c = canvas.getContext('2d');
          if (c) {
            const g = c.createLinearGradient(0, 0, canvas.width, canvas.height);
            g.addColorStop(0, '#c79a3b');
            g.addColorStop(0.5, '#ffe79b');
            g.addColorStop(1, '#b88328');
            c.fillStyle = g;
            c.fillRect(0, 0, canvas.width, canvas.height);
            c.fillStyle = 'rgba(23, 19, 17, 0.72)';
            c.font = 'bold 14px sans-serif';
            c.textAlign = 'center';
            c.fillText('✦ CÀO NHẸ ĐỂ XEM NGÀY ✦', canvas.width / 2, canvas.height / 2 + 5);

            let down = false;
            let strokes = 0;
            let cleared = false;
            const scratch = (x, y) => {
              const r = canvas.getBoundingClientRect();
              const cx = ((x - r.left) / r.width) * canvas.width;
              const cy = ((y - r.top) / r.height) * canvas.height;
              c.globalCompositeOperation = 'destination-out';
              c.beginPath();
              c.arc(cx, cy, 20, 0, Math.PI * 2);
              c.fill();
              strokes++;
              if (!cleared && strokes > 18) {
                cleared = true;
                canvas.style.transition = 'opacity .4s ease';
                canvas.style.opacity = '0';
                canvas.style.pointerEvents = 'none';
                if (tip) tip.textContent = 'Đã mở khoá ngày vui! Chạm nút bên dưới để vào thiệp.';
                const br = box.getBoundingClientRect();
                burst(ctx, br.left + br.width / 2, br.top + br.height / 2, { colors: ['#f5d076', '#fff2c2', '#e09f3e'], count: 26, size: 8, spread: 160 });
              }
            };
            canvas.addEventListener('pointerdown', (e) => { down = true; scratch(e.clientX, e.clientY); });
            canvas.addEventListener('pointermove', (e) => { if (down) scratch(e.clientX, e.clientY); });
            addEventListener('pointerup', () => { down = false; });
          }
        } else if (canvas) {
          canvas.hidden = true;
        }

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#f5d076', '#fff2c2', '#e09f3e'], count: 32, size: 9, spread: 200 });
          setTimeout(() => ctx.open(), 500);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Tấm vé chính',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="vc-hero">
            <div class="vc-ticket vc-tilt vc-r">
              <div class="vc-ticket-main">
                <p class="vc-kicker">ADMIT ONE · ${t.ceremony || 'LỄ THÀNH HÔN'}</p>
                <h2 class="vc-ten-lon vc-shine">${n.first} <em>&amp;</em> ${n.second}</h2>
                ${dp ? html`<p class="vc-ngay">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="vc-am">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="vc-noi">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
              ${anh.hero ? html`<figure class="vc-ticket-photo"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'sao', colors: ['#f5d076', '#fff2c2'], count: 14, size: 0.9 });
        reveal(ctx, '.theme-ve-cao .sh-scene .vc-r', { step: 80 });
        perform(ctx, '.theme-ve-cao', { colors: ['#f5d076', '#fff2c2'] });
        hoverFx(ctx, '.theme-ve-cao .sh-scene .vc-tilt', { tilt: 5 });
      },
    },

    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="vc-sec">
            <p class="vc-kicker vc-r">HAI GIA ĐÌNH</p>
            <h2 class="vc-h2 vc-r">${ctx.announce ? 'Hai gia đình xin báo tin vui' : (ctx.group?.greeting || 'Trân trọng kính mời')}</h2>
            ${ctx.group?.note ? html`<p class="vc-note vc-r">${ctx.group.note}</p>` : ''}
            <div class="vc-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="vc-card vc-tilt vc-r">
                  <p class="vc-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="vc-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="vc-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="vc-dc">${br(f.address)}</p>` : ''}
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
          <div class="vc-sec vc-alt">
            <p class="vc-kicker vc-r">NHÂN VẬT CHÍNH</p>
            <h2 class="vc-h2 vc-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="vc-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="vc-card vc-tilt vc-portrait vc-r">
                    ${src ? html`<div class="vc-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption>
                      <span class="vc-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span>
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
      label: 'Sự kiện',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="vc-sec">
            <p class="vc-kicker vc-r">LỊCH TRÌNH SỰ KIỆN</p>
            <h2 class="vc-h2 vc-r">Thời gian &amp; Địa điểm</h2>
            <div class="vc-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="vc-card vc-tilt vc-r" data-ev="${i}">
                    <p class="vc-kicker">PASS 0${i + 1}</p>
                    <h3>${e.title}</h3>
                    ${p ? html`<p class="vc-ngay">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="vc-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="vc-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="vc-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="vc-sec vc-alt">
            <p class="vc-kicker vc-r">COUNTDOWN</p>
            <h2 class="vc-h2 vc-r">Đếm ngược giờ G</h2>
            <div class="vc-grid2">
              <div class="vc-card vc-r">${calendar(ctx)}</div>
              <div class="vc-card vc-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Tấm vé đã đến ngày khai tiệc!' })}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'album',
      label: 'Bộ sưu tập ảnh',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="vc-sec">
            <p class="vc-kicker vc-r">ALBUM ÉP KIM</p>
            <h2 class="vc-h2 vc-r">Khoảnh khắc kỷ niệm</h2>
            <div class="vc-grid2">
              ${pics.map((src, i) => html`
                <figure class="vc-card vc-tilt vc-gal vc-r">
                  <div class="vc-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div>
                </figure>`)}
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
          <div class="vc-sec vc-alt">
            <p class="vc-kicker vc-r">CHECK-IN RSVP</p>
            <h2 class="vc-h2 vc-r">Xác nhận tham dự</h2>
            <div class="vc-card vc-form vc-r">
              <p class="vc-note">${ctx.texts.rsvpLead || 'Xác nhận vé tham dự để chúng mình đón tiếp chu đáo nhé!'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Xác nhận vé', wish: false })}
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
          <div class="vc-sec">
            <p class="vc-kicker vc-r">CHIA VUI</p>
            <h2 class="vc-h2 vc-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="vc-note vc-r">${t.giftLead}</p>` : ''}
            <div class="vc-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="vc-card vc-acc vc-r">
                    ${acc.who ? html`<p class="vc-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="vc-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="vc-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="vc-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="vc-sec vc-alt">
            <p class="vc-kicker vc-r">GUESTBOOK</p>
            <h2 class="vc-h2 vc-r">Sổ lưu bút</h2>
            <div class="vc-card vc-form vc-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="vc-wishes">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'cam-on',
      label: 'Lời cảm ơn',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="vc-sec vc-finale">
            ${src ? html`<figure class="vc-finale-img vc-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="vc-kicker vc-r">THANK YOU</p>
            <h2 class="vc-h2 vc-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã giữ tấm vé đặc biệt này.`}</h2>
            <p class="vc-sign vc-shine vc-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

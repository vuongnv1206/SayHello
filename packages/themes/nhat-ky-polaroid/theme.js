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
  id: 'nhat-ky-polaroid',
  name: 'Xấp Ảnh Polaroid',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'deck' },
  voice: 'than-mat',
  themeColor: '#f5efe6',
  fonts:
    'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Xấp ảnh Polaroid buộc dây gai: chạm tháo nút thắt, xáo xấp bài 3D, lật mặt sau đọc ghi chú viết tay.',
  gateMs: 600,
  moment: {
    id: 'thao-day-polaroid',
    verb: 'untie',
    verbLabel: 'Tháo dây gai mở xấp ảnh',
    trigger: 'click',
    durationMs: 600,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'tim', colors: ['#b45309', '#e11d48', '#f59e0b'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Tấm Polaroid đầu tiên' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Tấm ảnh cảm ơn' },
      album: { min: 0, ideal: 4, max: 12 },
    },
  },
  topics: [
    chuDe('go-soi', 'Gỗ Sồi & Kem', 'Bàn gỗ sồi ấm, giấy Polaroid kem ngà và dây gai mộc.', ['#f5efe6', '#8b5a2b', '#b91c1c'], {
      '--sh-bg': '#f5efe6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#2e2219',
      '--sh-accent': '#8b5a2b', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c89b46', '--sh-soft': 'rgba(139,90,43,.2)',
      '--pl-bg': '#f5efe6', '--pl-bg2': '#eadfce', '--pl-ink': '#2e2219', '--pl-accent': '#8b5a2b', '--pl-muted': '#6c5848',
    }),
    chuDe('linen-xam', 'Vải Linen Xám', 'Nền vải linen xám nhạt thanh lịch, điểm nhấn xanh rêu.', ['#eef0ed', '#2f4f4f', '#c29b61'], {
      '--sh-bg': '#eef0ed', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#1e2826',
      '--sh-accent': '#2f4f4f', '--sh-accent-ink': '#ffffff', '--sh-foil': '#c29b61', '--sh-soft': 'rgba(47,79,79,.2)',
      '--pl-bg': '#eef0ed', '--pl-bg2': '#dfe3dd', '--pl-ink': '#1e2826', '--pl-accent': '#2f4f4f', '--pl-muted': '#51635f',
    }),
    chuDe('hong-phan', 'Hồng Phấn Cổ', 'Giấy hồng phấn dịu nhẹ, mực nâu trầm và băng keo vàng.', ['#fbf2f2', '#9d4452', '#d4a373'], {
      '--sh-bg': '#fbf2f2', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#361f23',
      '--sh-accent': '#9d4452', '--sh-accent-ink': '#ffffff', '--sh-foil': '#d4a373', '--sh-soft': 'rgba(157,68,82,.2)',
      '--pl-bg': '#fbf2f2', '--pl-bg2': '#f3e1e1', '--pl-ink': '#361f23', '--pl-accent': '#9d4452', '--pl-muted': '#704b51',
    }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Xấp ảnh kỷ niệm',
      inviteKicker: 'Thân gửi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của bạn là kỷ niệm đáng nhớ nhất trong cuốn nhật ký này.',
    },
  },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Thân gửi', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Xấp ảnh buộc dây',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="pl-bia" data-pl-bia>
            <div class="pl-stack">
              <div class="pl-under pl-u1" aria-hidden="true"></div>
              <div class="pl-under pl-u2" aria-hidden="true"></div>
              <div class="pl-top-card">
                <div class="pl-twine" aria-hidden="true"><span></span></div>
                ${anh.hero ? html`<div class="pl-cover-img"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></div>` : ''}
                <p class="pl-kicker">${t.moiCuoi || 'Xấp ảnh kỷ niệm'}</p>
                <h1 class="pl-script">${n.first} &amp; ${n.second}</h1>
                ${dp ? html`<p class="pl-date">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
                <p class="pl-guest">${t.inviteKicker || 'Thân gửi'} <strong>${ctx.guest('Bạn thân mến')}</strong></p>
                <button type="button" class="pl-nut" data-open>Tháo dây gai &amp; xem ảnh</button>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-pl-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.48, { colors: ['#c89b46', '#8b5a2b', '#ffffff'], count: 28, size: 8, spread: 180 });
          setTimeout(() => ctx.open(), 560);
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
          <div class="pl-sec">
            <div class="pl-hero-grid">
              ${anh.hero ? html`
                <figure class="pl-polaroid pl-tilt pl-r">
                  <span class="pl-tape" aria-hidden="true"></span>
                  <div class="pl-p-img"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></div>
                  <figcaption class="pl-script">${n.first} &amp; ${n.second} · ${dp ? `${dp.d}.${dp.mo}.${dp.y}` : ''}</figcaption>
                </figure>` : ''}
              <div class="pl-hero-info">
                <p class="pl-kicker pl-r">${t.ceremony || 'Lễ thành hôn'}</p>
                <h2 class="pl-h2 pl-r">${n.first} <em>&amp;</em> ${n.second}</h2>
                <p class="pl-lead pl-r">Chúng mình gom lại những tấm ảnh nhỏ nhất, ghi vài dòng tay gửi đến <strong>${ctx.guest('bạn')}</strong>.</p>
                ${dp ? html`<p class="pl-ngay pl-r">${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                ${main?.lunar ? html`<p class="pl-am pl-r">${main.lunar}</p>` : ''}
                ${main?.venue || city ? html`<p class="pl-noi pl-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#d4a373', '#ffffff', '#e9c46a'], count: 12, size: 0.9 });
        reveal(ctx, '.theme-nhat-ky-polaroid .sh-scene .pl-r', { step: 80 });
        perform(ctx, '.theme-nhat-ky-polaroid', { colors: ['#8b5a2b', '#c89b46', '#ffffff'] });
        hoverFx(ctx, '.theme-nhat-ky-polaroid .sh-scene .pl-tilt', { tilt: 6 });
      },
    },

    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="pl-sec pl-alt">
            <p class="pl-kicker pl-r">HAI GIA ĐÌNH</p>
            <h2 class="pl-h2 pl-r">${ctx.group?.greeting || 'Trân trọng báo tin'}</h2>
            ${ctx.group?.note ? html`<p class="pl-note pl-r">${ctx.group.note}</p>` : ''}
            <div class="pl-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="pl-card pl-tilt pl-r">
                  <span class="pl-tape" aria-hidden="true"></span>
                  <p class="pl-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="pl-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="pl-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="pl-dc">${br(f.address)}</p>` : ''}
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
          <div class="pl-sec">
            <p class="pl-kicker pl-r">NHÂN VẬT CHÍNH</p>
            <h2 class="pl-h2 pl-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="pl-grid2">
              ${ds.map((vai, i) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="pl-polaroid pl-tilt pl-r ${i === 0 ? 'pl-rot-l' : 'pl-rot-r'}">
                    <span class="pl-tape" aria-hidden="true"></span>
                    ${src ? html`<div class="pl-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption>
                      <span class="pl-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span>
                      <strong class="pl-script">${p.full || p.short}</strong>
                    </figcaption>
                  </figure>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'album',
      label: 'Xấp ảnh 3D tương tác',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        const notes = [
          'Ngày đầu tiên hẹn nhau dưới tán cây.',
          'Chuyến đi xa cùng chiếc máy ảnh cũ.',
          'Khoảnh khắc cười rạng rỡ nhất.',
          'Và hôm nay, chúng mình về chung một nhà!',
        ];
        return html`
          <div class="pl-sec pl-alt">
            <p class="pl-kicker pl-r">XẤP ẢNH TƯƠNG TÁC · 3D DECK</p>
            <h2 class="pl-h2 pl-r">Lật từng tấm Polaroid</h2>
            <div class="pl-deck-wrap pl-r" data-pl-deck>
              <div class="pl-deck">
                ${pics.map((src, i) => html`
                  <div class="pl-deck-card${i === 0 ? ' top' : ''}" data-card="${i}" style="--idx:${i}">
                    <div class="pl-deck-inner">
                      <div class="pl-deck-face pl-front">
                        <div class="pl-p-img"><img src="${src}" alt="Ảnh kỷ niệm ${i + 1}" loading="lazy" /></div>
                        <p class="pl-script">Kỷ niệm #0${i + 1}</p>
                      </div>
                      <div class="pl-deck-face pl-back">
                        <p class="pl-kicker">GHI CHÚ VIẾT TAY</p>
                        <p class="pl-hand-note">${notes[i % notes.length]}</p>
                        <p class="pl-script">${ctx.names.first} &amp; ${ctx.names.second}</p>
                      </div>
                    </div>
                  </div>`)}
              </div>
              <div class="pl-deck-ctrl">
                <button type="button" class="pl-btn-sm" data-pl-flip>Lật mặt sau ↻</button>
                <button type="button" class="pl-btn-sm primary" data-pl-next>Tấm tiếp theo →</button>
              </div>
            </div>
          </div>
        `;
      },
      mount(el) {
        const wrap = el.querySelector('[data-pl-deck]');
        if (!wrap) return;
        const cards = [...wrap.querySelectorAll('.pl-deck-card')];
        if (!cards.length) return;
        let order = cards.map((_, i) => i);

        const sync = () => {
          order.forEach((cardIdx, pos) => {
            const c = cards[cardIdx];
            c.style.zIndex = String(cards.length - pos);
            c.style.setProperty('--pos', String(pos));
            c.classList.toggle('top', pos === 0);
            if (pos !== 0) c.classList.remove('flipped');
          });
        };
        sync();

        wrap.querySelector('[data-pl-flip]')?.addEventListener('click', () => {
          cards[order[0]]?.classList.toggle('flipped');
        });
        wrap.querySelector('[data-pl-next]')?.addEventListener('click', () => {
          if (order.length < 2) return;
          const top = cards[order[0]];
          top.classList.add('toss');
          setTimeout(() => {
            top.classList.remove('toss', 'flipped');
            order.push(order.shift());
            sync();
          }, 320);
        });
      },
    },

    {
      id: 'thoi-gian',
      label: 'Thời gian & Địa điểm',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="pl-sec">
            <p class="pl-kicker pl-r">HẸN GẶP NHAU</p>
            <h2 class="pl-h2 pl-r">Sự kiện cưới</h2>
            <div class="pl-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="pl-card pl-tilt pl-r" data-ev="${i}">
                    <p class="pl-kicker">SỰ KIỆN 0${i + 1}</p>
                    <h3>${e.title}</h3>
                    ${p ? html`<p class="pl-ngay">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="pl-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="pl-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="pl-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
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
          <div class="pl-sec pl-alt">
            <p class="pl-kicker pl-r">GHI NHỚ NGÀY VUI</p>
            <h2 class="pl-h2 pl-r">Lịch &amp; Đếm ngược</h2>
            <div class="pl-grid2">
              <div class="pl-card pl-r">${calendar(ctx)}</div>
              <div class="pl-card pl-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Tụi mình đã về chung một nhà!' })}</div>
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
          <div class="pl-sec">
            <p class="pl-kicker pl-r">HỒI ÂM</p>
            <h2 class="pl-h2 pl-r">Xác nhận tham dự</h2>
            <div class="pl-card pl-form pl-r">
              <p class="pl-lead">${ctx.texts.rsvpLead || 'Cho tụi mình biết bạn sẽ đến nhé!'}</p>
              ${rsvpForm(ctx, { yes: 'Chắc chắn tới', no: 'Tiếc quá, bận mất rồi', submit: 'Gửi xác nhận', wish: false })}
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
          <div class="pl-sec pl-alt">
            <p class="pl-kicker pl-r">CHIA VUI</p>
            <h2 class="pl-h2 pl-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="pl-lead pl-r">${t.giftLead}</p>` : ''}
            <div class="pl-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="pl-card pl-acc pl-r">
                    ${acc.who ? html`<p class="pl-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="pl-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="pl-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="pl-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="pl-sec">
            <p class="pl-kicker pl-r">GỬI LỜI CHÚC</p>
            <h2 class="pl-h2 pl-r">Sổ lưu bút</h2>
            <div class="pl-card pl-form pl-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="pl-wishes">${wishList(ctx)}</div>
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
          <div class="pl-sec pl-alt pl-finale">
            ${src ? html`
              <figure class="pl-polaroid pl-finale-card pl-r">
                <span class="pl-tape" aria-hidden="true"></span>
                <div class="pl-p-img"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></div>
                <figcaption class="pl-script">${n.first} &amp; ${n.second}</figcaption>
              </figure>` : ''}
            <h2 class="pl-h2 pl-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã có mặt trong xấp ảnh thanh xuân này.`}</h2>
          </div>
        `;
      },
    },
  ],
});

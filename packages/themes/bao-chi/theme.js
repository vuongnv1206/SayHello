import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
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
  id: 'bao-chi',
  name: 'Nhật Báo Hỷ Sự',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'folio' },
  voice: 'trang-trong',
  themeColor: '#f3ede0',
  fonts:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,900;1,500;1,700&family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap',
  tagline: 'Số báo đặc biệt ngày cưới: lật trang nhất 3D, ảnh đen trắng tự nhuốm màu khi cuộn (sticky aperture) và cột báo editorial.',
  gateMs: 620,
  moment: {
    id: 'mo-trang-nhat-bao-chi',
    verb: 'unfold',
    verbLabel: 'Mở trang nhất nhật báo',
    trigger: 'click',
    durationMs: 620,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'tim', colors: ['#1a1816', '#9e1c20', '#c89b46'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'optional',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trang nhất' },
      groom: { aspect: '3:4', label: 'Ảnh chân dung chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh chân dung cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh trang kết' },
      album: { min: 0, ideal: 4, max: 12 },
    },
  },
  topics: [
    chuDe('giay-bao', 'Giấy Báo Ngà & Mực Than', 'Nền giấy báo cổ điển, mực đen sắc nét và điểm nhấn đỏ son.', ['#f3ede0', '#1a1816', '#9e1c20'], {
      '--sh-bg': '#f3ede0', '--sh-surface': '#faf6ec', '--sh-panel': '#faf6ec', '--sh-ink': '#1a1816',
      '--sh-accent': '#9e1c20', '--sh-accent-ink': '#faf6ec', '--sh-foil': '#9e1c20', '--sh-soft': 'rgba(26,24,22,.18)',
      '--bc-bg': '#f3ede0', '--bc-paper': '#faf6ec', '--bc-ink': '#1a1816', '--bc-accent': '#9e1c20', '--bc-muted': '#5c554c',
    }),
    chuDe('vogue-do', 'Tạp Chí Đỏ Son', 'Tạp chí thời trang tương phản cao: trắng sứ, đen tuyền và đỏ nhung.', ['#ffffff', '#111111', '#b51822'], {
      '--sh-bg': '#f8f8f6', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#111111',
      '--sh-accent': '#b51822', '--sh-accent-ink': '#ffffff', '--sh-foil': '#b51822', '--sh-soft': 'rgba(17,17,17,.16)',
      '--bc-bg': '#f8f8f6', '--bc-paper': '#ffffff', '--bc-ink': '#111111', '--bc-accent': '#b51822', '--bc-muted': '#555555',
    }),
    chuDe('monochrome', 'Đen Trắng Tối Giản', 'Báo ảnh tối giản thuần đen trắng, đường kẻ sắc và thanh lịch.', ['#ecece8', '#141414', '#404040'], {
      '--sh-bg': '#ecece8', '--sh-surface': '#f7f7f4', '--sh-panel': '#f7f7f4', '--sh-ink': '#141414',
      '--sh-accent': '#141414', '--sh-accent-ink': '#ffffff', '--sh-foil': '#555555', '--sh-soft': 'rgba(20,20,20,.18)',
      '--bc-bg': '#ecece8', '--bc-paper': '#f7f7f4', '--bc-ink': '#141414', '--bc-accent': '#141414', '--bc-muted': '#555555',
    }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'NHẬT BÁO HỶ SỰ',
      inviteKicker: 'Ấn bản đặc biệt trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý độc giả thân thiết là món quà quý giá nhất đối với chúng tôi.',
    },
  },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Trang bìa báo',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const maSo = dp ? `${dp.y}.${dp.mo}.${dp.d}` : '2027.10.24';
        return html`
          <div class="bc-bia" data-bc-bia>
            <div class="bc-cua bc-cua-trai" aria-hidden="true"></div>
            <div class="bc-cua bc-cua-phai" aria-hidden="true"></div>
            <article class="bc-trang-nhat">
              <header class="bc-masthead">
                <div class="bc-meta-bar">
                  <span>SỐ ĐẶC BIỆT · VOL. 01</span>
                  <span>${city ? city.toUpperCase() : 'VIỆT NAM'}</span>
                  <span>${dp ? `${dp.d}.${dp.mo}.${dp.y}` : ''}</span>
                </div>
                <h1 class="bc-logo-bao">${t.moiCuoi || 'NHẬT BÁO HỶ SỰ'}</h1>
                <div class="bc-sub-bar">
                  <span>TIN ĐỘC QUYỀN</span>
                  <span>•</span>
                  <span>${t.ceremony || 'LỄ THÀNH HÔN'}</span>
                  <span>•</span>
                  <span>CHỈ PHÁT HÀNH MỘT LẦN</span>
                </div>
              </header>
              <div class="bc-headline-box">
                <p class="bc-kicker">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                <h2 class="bc-ten-bao"><span>${n.first}</span> <em>&amp;</em> <span>${n.second}</span></h2>
                <p class="bc-lead-bao">Chính thức về chung một nhà — câu chuyện tình yêu được mong chờ nhất năm nay.</p>
              </div>
              <div class="bc-barcode-row">
                <div class="bc-barcode" aria-hidden="true"></div>
                <span class="bc-code">NO. ${maSo}</span>
              </div>
              <button type="button" class="bc-nut-mo" data-open>Mở trang nhất →</button>
            </article>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-bc-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.45, { colors: ['#9e1c20', '#1a1816', '#c89b46'], count: 28, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 580);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Trang nhất & Ảnh bìa',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="bc-marquee" aria-hidden="true">
            <div class="bc-marquee-track">
              <span>TIN HỶ ĐẶC BIỆT: ${n.first.toUpperCase()} &amp; ${n.second.toUpperCase()}</span>
              <span>★</span>
              <span>${dp ? `${dp.d}/${dp.mo}/${dp.y}` : ''}</span>
              <span>★</span>
              <span>${main?.venue || city || ctx.texts.inviteKicker || 'Trân trọng kính mời'}</span>
              <span>★</span>
              <span>TIN HỶ ĐẶC BIỆT: ${n.first.toUpperCase()} &amp; ${n.second.toUpperCase()}</span>
              <span>★</span>
            </div>
          </div>

          <div class="bc-aperture-wrap" data-bc-aperture style="--bc-p: 0">
            <div class="bc-aperture-sticky">
              <div class="bc-aperture-grid">
                <div class="bc-aperture-info">
                  <p class="bc-tag">TRANG NHẤT · ${dp ? `${dp.d}.${dp.mo}.${dp.y}` : ''}</p>
                  <h2 class="bc-title-hero">${n.first}<br><em>&amp;</em> ${n.second}</h2>
                  <p class="bc-dek">
                    ${dp ? `${dp.weekday}, ngày ${dp.d} tháng ${dp.mo} năm ${dp.y}` : ''}
                    ${gio ? ` · Lúc ${gio}` : ''}
                  </p>
                  ${main?.lunar ? html`<p class="bc-am">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="bc-noi">${[main?.venue, city].filter(Boolean).join(' — ')}</p>` : ''}
                  <p class="bc-scroll-cue">Cuộn để ảnh mở rộng &amp; chuyển sắc ↓</p>
                </div>
                ${anh.hero ? html`
                  <figure class="bc-aperture-frame">
                    <img src="${anh.hero}" alt="${n.first} và ${n.second}" />
                    <figcaption>Ảnh bìa ấn bản đặc biệt · Cuộn xuống để xem trọn khung</figcaption>
                  </figure>` : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        reveal(ctx, '.theme-bao-chi .sh-scene .bc-r', { step: 80 });
        perform(ctx, '.theme-bao-chi', { colors: ['#9e1c20', '#1a1816', '#c89b46'] });
        hoverFx(ctx, '.theme-bao-chi .sh-scene .bc-card', { tilt: 4 });

        const wrap = el.querySelector('[data-bc-aperture]');
        if (!wrap || ctx.reduced) {
          wrap?.style.setProperty('--bc-p', '1');
          return;
        }
        let raf = 0;
        const update = () => {
          raf = 0;
          const r = wrap.getBoundingClientRect();
          const max = Math.max(1, wrap.offsetHeight - innerHeight);
          const p = Math.max(0, Math.min(1, -r.top / max));
          wrap.style.setProperty('--bc-p', p.toFixed(3));
        };
        addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
        update();
      },
    },

    {
      id: 'loi-moi',
      label: 'Bài viết & Hai họ',
      render(ctx) {
        const fams = ctx.families || [];
        const { names: n } = ctx;
        const greeting = ctx.group?.greeting || 'Hai gia đình trân trọng báo tin';
        return html`
          <div class="bc-page">
            <header class="bc-sec-head bc-r">
              <span>CHUYÊN MỤC GIA ĐÌNH</span>
              <h2>${greeting}</h2>
            </header>
            ${ctx.group?.note ? html`<p class="bc-note bc-r">${ctx.group.note}</p>` : ''}
            <div class="bc-columns bc-r">
              <p class="bc-dropcap">
                Từ những cuộc trò chuyện đầu tiên cho đến khoảnh khắc quyết định gắn bó trọn đời, hành trình của
                <strong>${n.first}</strong> và <strong>${n.second}</strong> luôn có sự chở che của hai bên gia đình cùng lời chúc phúc từ bạn bè thân thiết.
              </p>
              <p>
                ${ctx.announce
                  ? html`Hai gia đình trân trọng chia sẻ tin vui này cùng <strong>${ctx.guest('quý khách')}</strong>.`
                  : html`Sự hiện diện của <strong>${ctx.guest('quý khách')}</strong> trong ngày trọng đại này là niềm vinh hạnh lớn lao, góp phần viết nên chương đẹp nhất trong ấn bản đặc biệt của chúng tôi.`}
              </p>
            </div>
            <div class="bc-fams">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="bc-card bc-r">
                  <p class="bc-card-tag">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="bc-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="bc-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="bc-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'hai-nguoi',
      label: 'Phỏng vấn cặp đôi',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="bc-page bc-alt">
            <header class="bc-sec-head bc-r">
              <span>CHÂN DUNG NHÂN VẬT</span>
              <h2>${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            </header>
            <div class="bc-duo">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="bc-card bc-portrait bc-r">
                    ${src ? html`<div class="bc-img-ink"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption>
                      <span class="bc-card-tag">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span>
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
      label: 'Lịch phát hành sự kiện',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="bc-page">
            <header class="bc-sec-head bc-r">
              <span>LỊCH TRÌNH TRONG NGÀY</span>
              <h2>Sự kiện trọng đại</h2>
            </header>
            <div class="bc-events">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="bc-card bc-ev bc-r" data-ev="${i}">
                    <div class="bc-ev-num">0${i + 1}</div>
                    <div class="bc-ev-body">
                      <h3>${e.title}</h3>
                      ${p ? html`<p class="bc-ev-time">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                      ${e.lunar ? html`<p class="bc-ev-lunar">${e.lunar}</p>` : ''}
                      ${e.venue ? html`<p class="bc-ev-venue">${e.venue}</p>` : ''}
                      ${e.address ? html`<p class="bc-dc">${br(e.address)}</p>` : ''}
                      ${url ? html`<a class="bc-link" target="_blank" rel="noopener" href="${url}">Xem bản đồ chỉ đường ↗</a>` : ''}
                    </div>
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'lich-ngay',
      label: 'Lịch tháng & Đếm ngược',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="bc-page bc-alt">
            <header class="bc-sec-head bc-r">
              <span>ĐÁNH DẤU NGÀY VUI</span>
              <h2>Lịch &amp; Đếm ngược</h2>
            </header>
            <div class="bc-cal-wrap">
              <div class="bc-card bc-r">${calendar(ctx)}</div>
              <div class="bc-card bc-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Ấn bản đã phát hành trọn vẹn' })}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'album',
      label: 'Phóng sự ảnh',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="bc-page">
            <header class="bc-sec-head bc-r">
              <span>PHÓNG SỰ ẢNH</span>
              <h2>Khoảnh khắc trang báo</h2>
            </header>
            <div class="bc-gallery">
              ${pics.map((src, i) => html`
                <figure class="bc-card bc-gal-item bc-r">
                  <div class="bc-img-ink"><img src="${src}" alt="Ảnh phóng sự ${i + 1}" loading="lazy" /></div>
                  <figcaption>FIG. 0${i + 1}</figcaption>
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
          <div class="bc-page bc-alt">
            <header class="bc-sec-head bc-r">
              <span>PHIẾU PHẢN HỒI ĐỘC GIẢ</span>
              <h2>Xác nhận tham dự</h2>
            </header>
            <div class="bc-card bc-form bc-r">
              <p class="bc-form-lead">${ctx.texts.rsvpLead || 'Quý khách vui lòng điền phiếu xác nhận để ban biên tập đón tiếp chu đáo.'}</p>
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
          <div class="bc-page">
            <header class="bc-sec-head bc-r">
              <span>GỬI QUÀ CHÚC MỪNG</span>
              <h2>Hộp quà mừng</h2>
            </header>
            ${t.giftLead ? html`<p class="bc-form-lead bc-r">${t.giftLead}</p>` : ''}
            <div class="bc-fams">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="bc-card bc-acc bc-r">
                    ${acc.who ? html`<p class="bc-card-tag">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="bc-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="bc-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="bc-link-btn" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'loi-chuc',
      label: 'Thư bạn đọc',
      provides: ['guestbook'],
      render(ctx) {
        return html`
          <div class="bc-page bc-alt">
            <header class="bc-sec-head bc-r">
              <span>CHUYÊN MỤC THƯ BẠN ĐỌC</span>
              <h2>Sổ lưu bút</h2>
            </header>
            <div class="bc-card bc-form bc-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="bc-wishes">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'cam-on',
      label: 'Trang kết',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="bc-page bc-finale">
            ${src ? html`<figure class="bc-finale-img bc-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="bc-card-tag bc-r">LỜI KẾT TỪ BAN BIÊN TẬP</p>
            <h2 class="bc-finale-title bc-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã trở thành một phần trong ngày hạnh phúc của chúng tôi.`}</h2>
            <p class="bc-sign bc-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});

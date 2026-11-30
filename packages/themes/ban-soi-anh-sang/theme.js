import {
  defineTheme,
  html,
  br,
  plain,
  splitText,
  qrUrl,
  rsvpForm,
  wishForm,
  wishList,
  countdown,
  fmt,
} from '@sayhello/engine';

const DEFAULT_SWATCHES = [
  { name: 'Nâu trầm', hex: '#2C221E' },
  { name: 'Mận chín', hex: '#7B2D3B' },
  { name: 'Lanh cát', hex: '#B89A78' },
  { name: 'Trắng kem', hex: '#EFECE4' },
];

export default defineTheme({
  id: 'ban-soi-anh-sang',
  name: 'Bàn Soi Ánh Sáng',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'hub', archetype: 'light-table-5000k', tiles: 4 },
  voice: 'than-mat',
  themeColor: '#E9ECEF',
  tagline: 'Bàn soi 5000K: thiệp dập chữ nổi bên trái, 4 ô vật mẫu trực giao bên phải',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Space+Mono:wght@400;700&display=swap',
  gateMs: 280,
  moment: {
    id: 'backlight-focus',
    verb: 'illuminate',
    verbLabel: 'Rọi sáng bàn soi mẫu',
    trigger: 'click',
    durationMs: 240,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-highlight',
  },
  features: {
    when: 'required',
    where: 'required',
    rsvp: 'required',
    map: 'optional',
    album: 'optional',
    story: 'optional',
    gift: 'optional',
    guestbook: 'optional',
    countdown: 'optional',
  },
  slots: {
    images: {
      hero: { required: true, aspect: '3:4', label: 'Ảnh phim mẫu 01' },
      groom: { aspect: '3:4' },
      bride: { aspect: '3:4' },
      album: { min: 2, ideal: 6, max: 12 },
    },
    story: { optional: true, maxItems: 6 },
  },
  topics: [
    {
      id: 'ban-soi-5000k',
      name: 'Bàn Soi Film 5000K',
      desc: 'Mặt kính xám chuẩn sáng, thiệp trắng dập nổi và khay soi mẫu có lỗ khóa phim.',
      swatch: ['#E9ECEF', '#8A540C'],
      themeColor: '#E9ECEF',
      vars: {
        '--sh-bg': '#E9ECEF',
        '--sh-surface': '#FFFFFF',
        '--sh-panel': '#FFFFFF',
        '--sh-ink': '#16181A',
        '--sh-accent': '#8A540C',
        '--sh-accent-ink': '#FFFFFF',
        '--sh-foil': '#D99B43',
        '--sh-soft': 'rgba(22, 24, 26, 0.18)',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'xuong-kien-truc-sang',
      name: 'Bàn Vẽ Sáng Kiến Trúc',
      desc: 'Giấy can xanh nhạt kẻ ô kỹ thuật 24px, góc vát bản vẽ và chữ Space Mono.',
      swatch: ['#EBF0F2', '#A14B32'],
      themeColor: '#EBF0F2',
      vars: {
        '--sh-bg': '#EBF0F2',
        '--sh-surface': '#F7FAFB',
        '--sh-panel': '#F7FAFB',
        '--sh-ink': '#1B2329',
        '--sh-accent': '#A14B32',
        '--sh-accent-ink': '#FFFFFF',
        '--sh-foil': '#A14B32',
        '--sh-soft': 'rgba(27, 35, 41, 0.2)',
        '--sh-font-display': "'Space Mono', 'Be Vietnam Pro', monospace",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'bang-mau-vai-atelier',
      name: 'Bảng Mẫu Vải Thiết Kế',
      desc: 'Mặt vải lanh ấm, dải 4 mẫu màu trang phục và lưới ô vật mẫu bất đối xứng.',
      swatch: ['#EFECE4', '#7B2D3B'],
      themeColor: '#EFECE4',
      vars: {
        '--sh-bg': '#EFECE4',
        '--sh-surface': '#F9F6F0',
        '--sh-panel': '#F9F6F0',
        '--sh-ink': '#2C221E',
        '--sh-accent': '#7B2D3B',
        '--sh-accent-ink': '#FDF9F4',
        '--sh-foil': '#9E6248',
        '--sh-soft': 'rgba(44, 34, 30, 0.18)',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'goc-ban-tra-gom',
      name: 'Bàn Trà Ánh Sáng & Gốm Men',
      desc: 'Gỗ tần bì sáng, men ngọc nhạt và khay trà ngang 4 ô trên mặt bàn thư thái.',
      swatch: ['#F2EDE3', '#285238'],
      themeColor: '#F2EDE3',
      vars: {
        '--sh-bg': '#F2EDE3',
        '--sh-surface': '#DCE3DC',
        '--sh-panel': '#F7F4EC',
        '--sh-ink': '#1E2B22',
        '--sh-accent': '#285238',
        '--sh-accent-ink': '#F7F4EC',
        '--sh-foil': '#5F7160',
        '--sh-soft': 'rgba(30, 43, 34, 0.2)',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
  ],
  defaults: {
    texts: {
      gateKicker: 'Bàn soi chuẩn sáng 5000K · Kính mời',
      gateBtn: 'Bật đèn bàn soi',
      cardKicker: 'Thiệp mời lễ thành hôn',
      albumTitle: '01 · Cuộn ảnh film dương bản',
      familyTitle: '02 · Hai gia đình & Giờ nghi lễ',
      mapTitle: '03 · Sơ đồ & Mốc địa điểm',
      storyTitle: 'Ghi chép bàn soi kỷ niệm',
      rsvpTitle: '04 · Hồi âm tham dự',
      wishTitle: 'Lời chúc trên bàn soi',
      giftTitle: 'Mừng hỷ cùng đôi bạn',
      dressTitle: 'Bảng màu trang phục dự tiệc',
    },
  },
  scenes: [
    {
      id: 'cong-den',
      kind: 'gate',
      render: ({ names: n, date, main, city, guest, texts: t }) => html`
        <div class="lt-gate-stage">
          <div class="lt-gate-bar">
            <span class="lt-gate-spec">5000K · BÀN SOI MẪU</span>
            <span class="lt-gate-state">Chế độ chờ</span>
          </div>
          <div class="lt-gate-card">
            <p class="lt-gate-kicker">${t.gateKicker} ${guest()}</p>
            <h1 class="lt-gate-title">${splitText(n.pair)}</h1>
            <p class="lt-gate-date">${fmt.long(date)} · ${fmt.time(date)}</p>
            ${main?.lunar ? html`<p class="lt-gate-lunar">${main.lunar}</p>` : ''}
            <p class="lt-gate-venue">${main?.venue || city}</p>
            <button type="button" class="sh-btn lt-power-btn" data-open>${t.gateBtn}</button>
          </div>
        </div>`,
      mount(el, ctx) {
        const stage = el.querySelector('.lt-gate-stage');
        const btn = el.querySelector('[data-open]');
        const openNow = () => {
          stage?.classList.add('is-illuminating');
          ctx.open();
        };
        btn?.addEventListener('click', openNow);
      },
    },
    {
      id: 'ban-soi',
      label: 'Bàn soi thiệp chính & 4 vật mẫu',
      provides: ['when', 'where', 'map', 'countdown', 'album'],
      render: ctx => {
        const { names: n, date, main, city, guest, families, events, places, album, captions, img, texts: t, data } = ctx;
        const swatches = Array.isArray(data.dressCode) && data.dressCode.length
          ? data.dressCode.map((c, idx) => typeof c === 'string' ? { name: `Mẫu ${idx + 1}`, hex: c } : c)
          : DEFAULT_SWATCHES;
        const heroSrc = img('hero', 0);
        const placeFor = ev => places.find(p => ev.venue && p.label && ev.venue.toLowerCase().includes(p.label.toLowerCase().split(' ')[0])) || places[0];

        return html`
          <div class="lt-hub" data-active-tile="01">
            <article class="lt-card">
              <div class="lt-card-head">
                <span class="lt-card-kicker">${t.cardKicker}</span>
                <span class="lt-card-code">5000K</span>
              </div>
              <p class="lt-guest-line">Kính mời ${guest()}</p>
              <h2 class="lt-names">${n.firstFull} <em>&amp;</em> ${n.secondFull}</h2>
              <dl class="lt-meta-list">
                <div class="lt-meta-row">
                  <dt>Ngày dương lịch</dt>
                  <dd class="lt-tabular">${fmt.long(date)} · ${fmt.time(date)}</dd>
                </div>
                ${main?.lunar ? html`
                  <div class="lt-meta-row">
                    <dt>Ngày âm lịch</dt>
                    <dd>${main.lunar}</dd>
                  </div>` : ''}
                <div class="lt-meta-row">
                  <dt>Địa điểm đón khách</dt>
                  <dd>${main?.venue || city}${main?.address ? html` — ${main.address}` : ''}</dd>
                </div>
              </dl>

              ${countdown(ctx)}

              <div class="lt-dress-strip" aria-label="${t.dressTitle}">
                <p class="lt-dress-label">${t.dressTitle}</p>
                <ul class="lt-dress-list">
                  ${swatches.slice(0, 4).map(sw => html`
                    <li class="lt-dress-chip">
                      <span class="lt-swatch-dot" style="background-color: ${sw.hex};" aria-hidden="true"></span>
                      <span class="lt-swatch-name">${sw.name}</span>
                    </li>`)}
                </ul>
              </div>

              <div class="lt-card-actions">
                <a class="sh-btn" href="#hoi-am">Xác nhận tham dự</a>
              </div>
            </article>

            <div class="lt-right">
              <div class="lt-grid" role="group" aria-label="Bốn ô vật mẫu bàn soi">
                <button type="button" class="lt-tile is-active" data-tile="01" aria-pressed="true">
                  <span class="lt-tile-num">01</span>
                  <span class="lt-tile-title">Ảnh Film</span>
                  <span class="lt-tile-thumb">${heroSrc ? html`<img src="${heroSrc}" alt="Ảnh mẫu 01">` : ''}</span>
                  <span class="lt-tile-sub">${album.length ? `${album.length} khung phim` : 'Khung chân dung'}</span>
                </button>
                <button type="button" class="lt-tile" data-tile="02" aria-pressed="false">
                  <span class="lt-tile-num">02</span>
                  <span class="lt-tile-title">Hai Nhà</span>
                  <span class="lt-tile-sub">${families.length ? 'Song gia & Nghi lễ' : `${events.length} nghi thức`}</span>
                </button>
                <button type="button" class="lt-tile" data-tile="03" aria-pressed="false">
                  <span class="lt-tile-num">03</span>
                  <span class="lt-tile-title">Bản Đồ</span>
                  <span class="lt-tile-sub">${main?.venue || city}</span>
                </button>
                <button type="button" class="lt-tile" data-tile="04" aria-pressed="false">
                  <span class="lt-tile-num">04</span>
                  <span class="lt-tile-title">Hồi Âm</span>
                  <span class="lt-tile-sub">Xác nhận &amp; Lưu bút</span>
                </button>
              </div>

              <section class="lt-tray" aria-live="polite" aria-label="Khay soi vật mẫu đang chọn">
                <div class="lt-tray-item is-active" data-tray="01">
                  <div class="lt-tray-copy">
                    <span class="lt-tray-tag">Vật mẫu 01 · Cuộn phim 120mm</span>
                    <h3>${captions[0] || 'Khung hình thử ánh sáng 5000K'}</h3>
                    <p>Phim dương bản đặt trực giao trên mặt kính, giữ nguyên sắc độ giấy ảnh thật.</p>
                    <a class="lt-tray-link" href="#mau-01">Xem trọn ${album.length} ảnh bên dưới</a>
                  </div>
                </div>
                <div class="lt-tray-item" data-tray="02" hidden>
                  <div class="lt-tray-copy">
                    <span class="lt-tray-tag">Vật mẫu 02 · Nghi lễ song gia</span>
                    <h3>${main?.title || 'Lễ Thành Hôn'}</h3>
                    <p>${fmt.full(main?.date || date)}${main?.lunar ? ` · ${main.lunar}` : ''}</p>
                    <a class="lt-tray-link" href="#mau-02">Xem thông tin hai gia đình &amp; lịch lễ</a>
                  </div>
                </div>
                <div class="lt-tray-item" data-tray="03" hidden>
                  <div class="lt-tray-copy">
                    <span class="lt-tray-tag">Vật mẫu 03 · Tọa độ &amp; Đường đi</span>
                    <h3>${places[0]?.label || main?.venue || city}</h3>
                    <p>${places[0]?.address || main?.address || city}${places[0]?.coords ? ` (${places[0].coords})` : ''}</p>
                    ${places[0]?.url ? html`<a class="lt-tray-link" href="${places[0].url}" target="_blank" rel="noopener">Mở chỉ đường Google Maps</a>` : ''}
                  </div>
                </div>
                <div class="lt-tray-item" data-tray="04" hidden>
                  <div class="lt-tray-copy">
                    <span class="lt-tray-tag">Vật mẫu 04 · Phiếu hồi âm</span>
                    <h3>Gửi xác nhận tham dự &amp; lời chúc</h3>
                    <p>Điền nhanh tên khách, số người đi cùng và lời chúc lưu giữ trên mặt bàn soi.</p>
                    <a class="lt-tray-link" href="#hoi-am">Đi tới khung xác nhận tham dự</a>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div class="lt-panels">
            ${album.length ? html`
              <section class="lt-panel" data-panel="01" id="mau-01">
                <header class="lt-panel-head">
                  <h3>${t.albumTitle}</h3>
                  <span class="lt-tabular">${album.length} ảnh</span>
                </header>
                <div class="lt-album-grid">
                  ${album.map((src, i) => html`
                    <figure class="lt-frame">
                      <img src="${src}" alt="${captions[i] || `Ảnh cưới ${i + 1}`}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
                      <figcaption>
                        <span class="lt-frame-idx lt-tabular">0${i + 1}</span>
                        <span>${captions[i] || `Khung hình ${i + 1}`}</span>
                      </figcaption>
                    </figure>`)}
                </div>
              </section>` : ''}

            <section class="lt-panel" data-panel="02" id="mau-02">
              <header class="lt-panel-head">
                <h3>${t.familyTitle}</h3>
                <span class="lt-tabular">${events.length} nghi lễ</span>
              </header>
              ${families.length ? html`
                <div class="lt-families">
                  ${families.map(fam => html`
                    <article class="lt-fam-card">
                      <h4>${fam.side}</h4>
                      ${fam.father ? html`<p>Ông ${fam.father}</p>` : ''}
                      ${fam.mother ? html`<p>Bà ${fam.mother}</p>` : ''}
                      ${fam.address ? html`<p class="lt-fam-addr">${br(fam.address)}</p>` : ''}
                    </article>`)}
                </div>` : ''}

              <div class="lt-events">
                ${events.map((ev, i) => {
                  const p = placeFor(ev);
                  return html`
                    <article class="lt-ev-card ${ev.main ? 'is-main' : ''}" data-ev="${i}">
                      <div class="lt-ev-top">
                        <h4>${ev.title}</h4>
                        <span class="lt-tabular">${fmt.time(ev.date)} · ${fmt.short(ev.date)}</span>
                      </div>
                      ${ev.lunar ? html`<p class="lt-ev-lunar">${ev.lunar}</p>` : ''}
                      ${ev.venue ? html`<p class="lt-ev-venue">${ev.venue}</p>` : ''}
                      ${ev.address ? html`<p class="lt-ev-addr">${br(ev.address)}</p>` : ''}
                      <div class="lt-ev-links">
                        ${p ? html`<a class="sh-btn lt-ghost-btn" href="${p.url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                        ${ev.gcal ? html`<a class="sh-btn lt-ghost-btn" href="${ev.gcal}" target="_blank" rel="noopener">Lưu lịch</a>` : ''}
                      </div>
                    </article>`;
                })}
              </div>
            </section>

            ${places.length ? html`
              <section class="lt-panel" data-panel="03" id="mau-03">
                <header class="lt-panel-head">
                  <h3>${t.mapTitle}</h3>
                  <span class="lt-tabular">${places.length} điểm</span>
                </header>
                <div class="lt-places">
                  ${places.map((p, i) => html`
                    <article class="lt-place-card">
                      <span class="lt-place-code lt-tabular">ĐIỂM 0${i + 1}</span>
                      <h4>${p.label}</h4>
                      ${p.address ? html`<p>${br(p.address)}</p>` : ''}
                      ${p.coords ? html`<p class="lt-coords lt-tabular">Tọa độ: ${p.coords}</p>` : ''}
                      <a class="sh-btn lt-ghost-btn" href="${p.url}" target="_blank" rel="noopener">Mở bản đồ</a>
                    </article>`)}
                </div>
              </section>` : ''}
          </div>`;
      },
      mount(el) {
        const hub = el.querySelector('.lt-hub');
        const tiles = [...el.querySelectorAll('.lt-tile[data-tile]')];
        const trays = [...el.querySelectorAll('.lt-tray-item[data-tray]')];
        const panels = [...el.querySelectorAll('.lt-panel[data-panel]')];

        const activate = id => {
          if (hub) hub.dataset.activeTile = id;
          tiles.forEach(t => {
            const on = t.dataset.tile === id;
            t.classList.toggle('is-active', on);
            t.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          trays.forEach(tr => {
            const on = tr.dataset.tray === id;
            tr.classList.toggle('is-active', on);
            tr.hidden = !on;
          });
          panels.forEach(pn => {
            pn.classList.toggle('is-lit', pn.dataset.panel === id);
          });
        };

        tiles.forEach(tile => {
          tile.addEventListener('click', () => {
            const id = tile.dataset.tile || '01';
            activate(id);
          });
        });
      },
    },
    {
      id: 'cau-chuyen',
      label: 'Ghi chép kỷ niệm',
      provides: ['story'],
      when: ctx => ctx.has('story'),
      render: ({ story, texts: t }) => html`
        <div class="lt-story-wrap">
          <header class="lt-panel-head">
            <h3>${t.storyTitle}</h3>
            <span class="lt-tabular">${story.length} ghi chú</span>
          </header>
          <div class="lt-story-grid">
            ${story.map((s, i) => html`
              <article class="lt-story-card">
                <span class="lt-story-year lt-tabular">${s.year || `0${i + 1}`}</span>
                <h4>${s.title}</h4>
                ${s.text ? html`<p>${s.text}</p>` : ''}
              </article>`)}
          </div>
        </div>`,
    },
    {
      id: 'hoi-am',
      kind: 'finale',
      label: 'Xác nhận & Lưu bút',
      provides: ['rsvp', 'guestbook', 'gift'],
      render: ctx => {
        const { texts: t, accounts, names } = ctx;
        return html`
          <div class="lt-finale">
            <div class="lt-finale-grid">
              <section class="lt-finale-box">
                <header class="lt-panel-head">
                  <h3>${t.rsvpTitle}</h3>
                  <span>3 bước gọn</span>
                </header>
                ${rsvpForm(ctx, {
                  wish: false,
                  yes: 'Mình sẽ tham dự',
                  no: 'Tiếc quá, mình bận',
                  submit: 'Xác nhận tham dự',
                  noteLabel: 'Ghi chú chỗ ngồi',
                  notePlaceholder: 'Đi cùng em bé, ăn chay, cần đón…',
                })}
              </section>

              <section class="lt-finale-box">
                <header class="lt-panel-head">
                  <h3>${t.wishTitle}</h3>
                  <span>Sổ lưu bút</span>
                </header>
                ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
                ${wishList(ctx)}
              </section>
            </div>

            ${ctx.has('gift') ? html`
              <section class="lt-gift-box">
                <header class="lt-panel-head">
                  <h3>${t.giftTitle}</h3>
                  <span>VietQR</span>
                </header>
                <div class="accounts">
                  ${accounts.map(a => {
                    const note = plain(`Mung cuoi ${names.first} ${names.second}`).slice(0, 50);
                    const qr = qrUrl(a, note);
                    return html`
                      <article class="lt-acc">
                        ${qr ? html`<img class="qr" src="${qr}" alt="Mã QR mừng cưới ${a.who}" width="144" height="144" loading="lazy">` : ''}
                        <div class="lt-acc-meta">
                          <b>${a.who}</b>
                          <span>${a.bank}</span>
                          <span class="lt-acc-num lt-tabular">${a.number}</span>
                          <span>${a.name}</span>
                          <button type="button" class="sh-btn lt-ghost-btn" data-copy="${a.number}">Chép số tài khoản</button>
                        </div>
                      </article>`;
                  })}
                </div>
              </section>` : ''}
          </div>`;
      },
      mount(el, ctx) {
        if (ctx.guest) {
          const note = encodeURIComponent(`Mung cuoi ${plain(ctx.guest)}`.slice(0, 50));
          el.querySelectorAll('img.qr').forEach(img => {
            if (/vietqr\.io/.test(img.src)) {
              img.src = img.src.replace(/addInfo=[^&]*/, `addInfo=${note}`);
            }
          });
        }
        el.querySelectorAll('[data-copy]').forEach(btn => {
          btn.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(btn.dataset.copy || '');
              btn.textContent = 'Đã chép';
            } catch {
              btn.textContent = btn.dataset.copy || 'Đã chép';
            }
            setTimeout(() => {
              btn.textContent = 'Chép số tài khoản';
            }, 2000);
          });
        });
      },
    },
  ],
});

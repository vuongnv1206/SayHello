import { defineTheme, html, br, plain, qrUrl, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const TOPIC_META = {
  'bao-tang-my-thuat': {
    room: 'PHÒNG TRƯNG BÀY · BẢO TÀNG MỸ THUẬT',
    platePrefix: 'Hiện vật số',
    deskLabel: 'Bàn Ghi Danh Tham Dự',
  },
  'phong-tranh-duong-dai': {
    room: 'PHÒNG TRƯNG BÀY ĐƯƠNG ĐẠI · WHITE CUBE',
    platePrefix: 'Tác phẩm №',
    deskLabel: 'Danh Sách Tham Dự',
  },
  'gac-xep-go-am': {
    room: 'GÁC XÉP GỖ ẤM · ÁNH ĐÈN CHIẾU',
    platePrefix: 'Khung ấm',
    deskLabel: 'Bàn Đón Khách Buổi Tối',
  },
  'nha-kinh-thuc-vat': {
    room: 'NHÀ KÍNH THỰC VẬT · KHU VƯỜN',
    platePrefix: 'Mẫu lưu trữ',
    deskLabel: 'Bàn Ghi Danh Giữa Vườn',
  },
};

const STATION_LABELS = [
  '01 Thiệp mời',
  '02 Hai nhà & Lễ',
  '03 Phòng tranh',
  '04 Lưu bút & Quà',
  '05 Xác nhận',
];

const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Space+Mono:wght@400;700&display=swap';

export default defineTheme({
  id: 'hanh-lang-trien-lam-ngang',
  name: 'Hành Lang Phẳng',
  version: '1.0.0',
  tier: 'cinematic',
  layout: { id: 'pager', stations: 5, horizontalDesktop: true, verticalMobile: true },
  voice: 'than-mat',
  themeColor: '#F2EFE9',
  tagline: '5 trạm tường tranh trượt ngang phẳng trên máy tính · Cuộn dọc mượt trên điện thoại',
  fonts: FONTS_URL,
  gateMs: 320,
  moment: {
    id: 'wall-track',
    verb: 'track',
    verbLabel: 'Lướt ngang dọc tường tranh',
    trigger: 'click-or-wheel',
    durationMs: 320,
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    reducedFallback: 'instant-swap',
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
      hero: { required: true, aspect: '3:4', label: 'Tác phẩm trung tâm trạm 01' },
      groom: { aspect: '3:4' },
      bride: { aspect: '3:4' },
      album: { min: 2, ideal: 6, max: 12 },
    },
    story: { optional: true, maxItems: 6 },
  },
  topics: [
    {
      id: 'bao-tang-my-thuat',
      name: 'Bảo Tàng Mỹ Thuật',
      desc: 'Tường vôi ấm, khung bo kép archival và bảng danh mục đồng thau.',
      swatch: ['#F2EFE9', '#755628'],
      themeColor: '#F2EFE9',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#F2EFE9',
        '--sh-surface': '#FAF8F4',
        '--sh-ink': '#241D18',
        '--sh-accent': '#755628',
        '--sh-accent-ink': '#FAF8F4',
        '--sh-foil': '#9B7843',
        '--sh-soft': 'rgba(36, 29, 24, 0.18)',
        '--sh-panel': '#FAF8F4',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'phong-tranh-duong-dai',
      name: 'Phòng Tranh Đương Đại',
      desc: 'Không gian White Cube tối giản, ảnh tràn biên nhịp bất đối xứng và điểm nhấn son.',
      swatch: ['#F9F9F7', '#B82925'],
      themeColor: '#F9F9F7',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#F9F9F7',
        '--sh-surface': '#FFFFFF',
        '--sh-ink': '#141414',
        '--sh-accent': '#B82925',
        '--sh-accent-ink': '#FFFFFF',
        '--sh-foil': '#B82925',
        '--sh-soft': 'rgba(20, 20, 20, 0.16)',
        '--sh-panel': '#FFFFFF',
        '--sh-font-display': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'gac-xep-go-am',
      name: 'Gác Xép Gỗ Ấm',
      desc: 'Tường gỗ trầm ấm buổi tối, ánh đèn chiếu nhẹ phía trên và khung vòm gỗ.',
      swatch: ['#2A221D', '#D8A25E'],
      themeColor: '#2A221D',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#2A221D',
        '--sh-surface': '#352B25',
        '--sh-ink': '#F5EFE6',
        '--sh-accent': '#D8A25E',
        '--sh-accent-ink': '#211914',
        '--sh-foil': '#D8A25E',
        '--sh-soft': 'rgba(245, 239, 230, 0.20)',
        '--sh-panel': '#352B25',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'nha-kinh-thuc-vat',
      name: 'Nhà Kính Thực Vật',
      desc: 'Lưới khung kính song sắt mảnh, góc vát bát giác và nhãn tiêu bản dựng dọc.',
      swatch: ['#EBF0EC', '#3A5846'],
      themeColor: '#EBF0EC',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#EBF0EC',
        '--sh-surface': '#F6F9F7',
        '--sh-ink': '#1B231E',
        '--sh-accent': '#3A5846',
        '--sh-accent-ink': '#F6F9F7',
        '--sh-foil': '#446250',
        '--sh-soft': 'rgba(27, 35, 30, 0.18)',
        '--sh-panel': '#F6F9F7',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
  ],
  defaults: {
    texts: {
      coverTitle: 'Triển Lãm Mừng Hỷ · 05 Trạm Kỷ Niệm',
      coverHint: 'Chạm nút bên dưới để bước vào hành lang trưng bày',
      cardKicker: 'Trân trọng kính mời',
      eventsTitle: 'Nghi Lễ & Giờ Đón Khách',
      albumTitle: 'Phòng Trưng Bày Tác Phẩm',
      storyTitle: 'Chú Giải Hành Lang',
      rsvpTitle: 'Xác Nhận Tham Dự',
      rsvpLead: 'Quý khách vui lòng điền thông tin tham dự để gia đình chuẩn bị đón tiếp chu đáo.',
      giftTitle: 'Mừng Hỷ',
      wishTitle: 'Sổ Lưu Bút Triển Lãm',
      thanksText: 'Cảm ơn quý khách đã ghé thăm và chung vui cùng hai gia đình trong ngày trọng đại.',
    },
  },
  scenes: [
    {
      id: 'cong-trien-lam',
      kind: 'gate',
      render: ({ names: n, date, city, main, guest, img, texts: t }) => {
        const heroSrc = img('hero', 0);
        return html`
          <div class="hl-gate-wrap">
            <article class="hl-gate-plaque">
              <div class="hl-gate-top">
                <span class="hl-mono">${t.coverTitle}</span>
                <span class="hl-mono">${fmt.dots(date)}</span>
              </div>
              <div class="hl-gate-grid">
                ${heroSrc ? html`
                  <figure class="hl-gate-media">
                    <img src="${heroSrc}" alt="${n.pair}" fetchpriority="high" decoding="async">
                  </figure>` : ''}
                <div class="hl-gate-copy">
                  <p class="hl-gate-guest">Kính mời ${guest()}</p>
                  <h1 class="hl-gate-names"><span>${n.firstFull}</span> <em>&amp;</em> <span>${n.secondFull}</span></h1>
                  <p class="hl-gate-date">${fmt.long(date)}</p>
                  ${main?.lunar ? html`<p class="hl-gate-lunar">${main.lunar}</p>` : ''}
                  ${(main?.venue || city) ? html`<p class="hl-gate-venue">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                  <div class="hl-gate-actions">
                    <button type="button" class="sh-btn hl-open-btn" data-open>Bước vào phòng tranh</button>
                  </div>
                  <p class="hl-gate-hint">${t.coverHint}</p>
                </div>
              </div>
            </article>
          </div>`;
      },
      mount(el, ctx) {
        const btn = el.querySelector('[data-open]');
        const plaque = el.querySelector('.hl-gate-plaque');
        let timer = 0;
        const enterGallery = () => {
          if (ctx.opened) return;
          el.classList.add('is-entering');
          clearTimeout(timer);
          timer = setTimeout(() => ctx.open(), ctx.reduced ? 40 : 180);
        };
        btn?.addEventListener('click', enterGallery);
        plaque?.addEventListener('click', e => {
          if (!e.target.closest('button, a')) enterGallery();
        });
      },
    },
    {
      id: 'hanh-lang',
      kind: 'finale',
      label: 'Hành lang 5 trạm',
      provides: ['when', 'where', 'map', 'countdown', 'album', 'story', 'rsvp', 'guestbook', 'gift'],
      render: ctx => {
        const { names: n, date, city, main, events, places, families, album, captions, story, texts: t, img, guest } = ctx;
        const placeFor = ev => places.find(p => p.address && ev.address && p.address === ev.address) || places[0];
        const heroSrc = img('hero', 0);
        const thanksSrc = img('thanks', album.length ? album.length - 1 : 0);

        return html`
          <header class="hl-topbar" aria-label="Thanh điều hướng hành lang triển lãm">
            <div class="hl-brand">
              <strong class="hl-brand-pair">${n.pair} · ${fmt.dots(date)}</strong>
              <span class="hl-room-tag" data-room-label>${TOPIC_META['bao-tang-my-thuat'].room}</span>
            </div>
            <nav class="hl-station-nav" aria-label="Các trạm trưng bày">
              ${STATION_LABELS.map((lbl, idx) => html`
                <button type="button" class="hl-nav-btn ${idx === 0 ? 'is-active' : ''}" data-station="${idx}" aria-current="${idx === 0 ? 'true' : 'false'}">${lbl}</button>`)}
            </nav>
            <div class="hl-topbar-actions">
              <button type="button" class="hl-arrow-btn" data-station-prev aria-label="Trạm trước">Trước</button>
              <button type="button" class="hl-arrow-btn" data-station-next aria-label="Trạm tiếp theo">Tiếp</button>
              <a class="sh-btn hl-rail-rsvp" href="#hoi-am" data-station-jump="4">Xác nhận</a>
            </div>
          </header>

          <div class="hl-viewport" data-hl-viewport>
            <div class="hl-track" data-hl-track>

              <!-- TRẠM 01: THIỆP MỜI TRUNG TÂM -->
              <article class="hl-station" id="tram-01" data-station-panel="0" aria-label="Trạm 01 Thiệp mời chính">
                <div class="hl-station-inner hl-s1-spread">
                  <div class="hl-s1-card">
                    <div class="hl-placard-head">
                      <span class="hl-station-num">TRẠM 01</span>
                      <span class="hl-kicker">${t.cardKicker} ${guest()}</span>
                    </div>
                    <h2 class="hl-s1-names">
                      <span>${n.firstFull}</span>
                      <em>&amp;</em>
                      <span>${n.secondFull}</span>
                    </h2>
                    <div class="hl-rule" aria-hidden="true"></div>
                    <div class="hl-s1-meta">
                      <div>
                        <span class="hl-meta-label">Thời gian cử hành</span>
                        <p class="hl-meta-strong">${fmt.long(date)}</p>
                        <p class="hl-meta-sub">${fmt.dots(date)} · ${fmt.time(date)}</p>
                        ${main?.lunar ? html`<p class="hl-lunar">${main.lunar}</p>` : ''}
                      </div>
                      <div>
                        <span class="hl-meta-label">Địa điểm</span>
                        ${main?.venue ? html`<p class="hl-meta-strong">${main.venue}</p>` : ''}
                        ${main?.address ? html`<p class="hl-meta-sub">${br(main.address)}</p>` : city ? html`<p class="hl-meta-sub">${city}</p>` : ''}
                      </div>
                    </div>
                    ${countdown(ctx)}
                    <div class="hl-s1-actions">
                      <a class="sh-btn" href="#hoi-am" data-station-jump="4">Xác nhận tham dự</a>
                      <button type="button" class="sh-btn hl-ghost-btn" data-station-jump="1">Xem hai nhà &amp; lịch lễ</button>
                    </div>
                  </div>
                  ${heroSrc ? html`
                    <figure class="hl-artwork hl-s1-media">
                      <div class="hl-img-wrap">
                        <img src="${heroSrc}" alt="${n.pair}" fetchpriority="high" decoding="async">
                      </div>
                      <figcaption>
                        <span class="hl-plate-code" data-plate-code="0">Hiện vật số 01</span>
                        <span class="hl-plate-title">${n.first} &amp; ${n.second} · ${fmt.dots(date)}</span>
                      </figcaption>
                    </figure>` : ''}
                </div>
              </article>

              <!-- TRẠM 02: HAI GIA ĐÌNH & LỊCH LỄ -->
              <article class="hl-station" id="tram-02" data-station-panel="1" aria-label="Trạm 02 Hai gia đình và lịch lễ">
                <div class="hl-station-inner hl-s2-spread">
                  <header class="hl-station-head">
                    <span class="hl-station-num">TRẠM 02</span>
                    <h2 class="hl-station-title">${t.eventsTitle}</h2>
                  </header>
                  ${families.length ? html`
                    <div class="hl-fam-grid">
                      ${families.map(f => html`
                        <section class="hl-fam-card">
                          <h3>${f.side}</h3>
                          ${f.father ? html`<p>Ông ${f.father}</p>` : ''}
                          ${f.mother ? html`<p>Bà ${f.mother}</p>` : ''}
                          ${f.address ? html`<p class="hl-meta-sub">${br(f.address)}</p>` : ''}
                        </section>`)}
                    </div>` : ''}
                  <div class="hl-ev-grid">
                    ${events.map((ev, i) => {
                      const p = placeFor(ev);
                      return html`
                        <section class="hl-ev-card ${ev.main ? 'is-main' : ''}" data-ev="${i}">
                          <div class="hl-ev-head">
                            <h3>${ev.title}</h3>
                            <span class="hl-ev-time">${fmt.time(ev.date)} · ${fmt.short(ev.date)}</span>
                          </div>
                          ${ev.lunar ? html`<p class="hl-lunar">${ev.lunar}</p>` : ''}
                          ${ev.venue ? html`<p class="hl-meta-strong">${ev.venue}</p>` : ''}
                          ${ev.address ? html`<p class="hl-meta-sub">${br(ev.address)}</p>` : ''}
                          <div class="hl-ev-links">
                            ${p ? html`<a class="sh-btn hl-ghost-btn" href="${p.url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                            ${ev.gcal ? html`<a class="sh-btn hl-ghost-btn" href="${ev.gcal}" target="_blank" rel="noopener">Lưu lịch</a>` : ''}
                          </div>
                        </section>`;
                    })}
                  </div>
                </div>
              </article>

              <!-- TRẠM 03: PHÒNG TRƯNG BÀY ẢNH & CHÚ GIẢI -->
              <article class="hl-station" id="tram-03" data-station-panel="2" aria-label="Trạm 03 Phòng trưng bày ảnh">
                <div class="hl-station-inner hl-s3-spread">
                  <header class="hl-station-head">
                    <span class="hl-station-num">TRẠM 03</span>
                    <h2 class="hl-station-title">${t.albumTitle}</h2>
                  </header>
                  ${album.length ? html`
                    <div class="hl-wall-grid">
                      ${album.map((src, i) => html`
                        <figure class="hl-artwork hl-wall-frame">
                          <div class="hl-img-wrap">
                            <img src="${src}" alt="${captions[i] || `Tác phẩm ${i + 1}`}" decoding="async">
                          </div>
                          <figcaption>
                            <span class="hl-plate-code" data-plate-code="${i + 1}">Hiện vật số ${String(i + 2).padStart(2, '0')}</span>
                            <span class="hl-plate-title">${captions[i] || `Khung hình kỷ niệm ${i + 1}`}</span>
                          </figcaption>
                        </figure>`)}
                    </div>` : html`<p class="hl-meta-sub">Bộ ảnh kỷ niệm đang được cập nhật trên hành lang trưng bày.</p>`}
                  ${story.length ? html`
                    <div class="hl-story-wall" aria-label="${t.storyTitle}">
                      <p class="hl-kicker">${t.storyTitle}</p>
                      <ol class="hl-story-list">
                        ${story.map((item, idx) => html`
                          <li class="hl-story-item">
                            <span class="hl-story-year">${item.year || `0${idx + 1}`}</span>
                            <div>
                              <h3>${item.title}</h3>
                              ${item.text ? html`<p>${item.text}</p>` : ''}
                            </div>
                          </li>`)}
                      </ol>
                    </div>` : ''}
                </div>
              </article>

              <!-- TRẠM 04: SỔ LƯU BÚT & MỪNG HỶ -->
              <article class="hl-station" id="tram-04" data-station-panel="3" aria-label="Trạm 04 Lưu bút và mừng hỷ">
                <div class="hl-station-inner hl-s4-spread">
                  <header class="hl-station-head">
                    <span class="hl-station-num">TRẠM 04</span>
                    <h2 class="hl-station-title">${t.wishTitle}</h2>
                  </header>
                  <div class="hl-s4-grid">
                    <section class="hl-wish-panel" aria-label="${t.wishTitle}">
                      <p class="hl-kicker">Gửi lời chúc đến cô dâu chú rể</p>
                      ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
                      ${wishList(ctx)}
                    </section>
                    ${ctx.has('gift') ? html`
                      <section class="hl-gift-panel" aria-label="${t.giftTitle}">
                        <p class="hl-kicker">${t.giftTitle}</p>
                        <div class="accounts hl-accounts">
                          ${ctx.accounts.map(a => {
                            const note = plain(`Mung cuoi ${n.first} ${n.second}`).slice(0, 50);
                            const qr = qrUrl(a, note);
                            return html`
                              <article class="hl-acc-card">
                                ${qr ? html`<img class="qr" src="${qr}" alt="Mã QR mừng cưới ${a.who}" width="144" height="144">` : ''}
                                <div class="hl-acc-meta">
                                  <b>${a.who}</b>
                                  <span>${a.bank}</span>
                                  <span class="hl-acc-num">${a.number}</span>
                                  <span>${a.name}</span>
                                  <button type="button" class="sh-btn hl-ghost-btn" data-copy="${a.number}">Chép số tài khoản</button>
                                </div>
                              </article>`;
                          })}
                        </div>
                      </section>` : ''}
                  </div>
                </div>
              </article>

              <!-- TRẠM 05: BÀN GHI DANH & XÁC NHẬN -->
              <article class="hl-station" id="tram-05" data-station-panel="4" aria-label="Trạm 05 Xác nhận tham dự">
                <div class="hl-station-inner hl-s5-spread">
                  <header class="hl-station-head">
                    <span class="hl-station-num">TRẠM 05</span>
                    <h2 class="hl-station-title" data-desk-label>${TOPIC_META['bao-tang-my-thuat'].deskLabel}</h2>
                  </header>
                  <div class="hl-s5-grid">
                    <section class="hl-rsvp-desk" id="hoi-am" aria-label="${t.rsvpTitle}">
                      <p class="hl-kicker">${t.rsvpTitle}</p>
                      <p class="hl-lead">${t.rsvpLead}</p>
                      ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận' })}
                    </section>
                    <section class="hl-closing-plaque" aria-label="Lời cảm ơn">
                      ${thanksSrc ? html`
                        <figure class="hl-artwork hl-thanks-frame">
                          <div class="hl-img-wrap">
                            <img src="${thanksSrc}" alt="${n.pair}" decoding="async">
                          </div>
                        </figure>` : ''}
                      <div class="hl-closing-copy">
                        <p class="hl-kicker">Lời cảm ơn</p>
                        <p class="hl-thanks-text">${t.thanksText}</p>
                        <p class="hl-closing-sign">${n.firstFull} &amp; ${n.secondFull}</p>
                      </div>
                    </section>
                  </div>
                </div>
              </article>

            </div>
          </div>`;
      },
      mount(el, ctx) {
        const viewport = el.querySelector('[data-hl-viewport]');
        const navButtons = [...el.querySelectorAll('[data-station]')];
        const prevBtn = el.querySelector('[data-station-prev]');
        const nextBtn = el.querySelector('[data-station-next]');
        const roomLabelEl = el.querySelector('[data-room-label]');
        const deskLabelEl = el.querySelector('[data-desk-label]');
        const plateCodes = [...el.querySelectorAll('[data-plate-code]')];
        const artworks = [...el.querySelectorAll('.hl-artwork')];
        const stations = [...el.querySelectorAll('[data-station-panel]')];

        const getTopicId = () =>
          (typeof ctx.topic === 'string' ? ctx.topic : ctx.topic?.id) ||
          document.documentElement.dataset.topic ||
          ctx.theme.defaultTopic ||
          'bao-tang-my-thuat';

        const applyTopicUI = () => {
          const meta = TOPIC_META[getTopicId()] || TOPIC_META['bao-tang-my-thuat'];
          if (roomLabelEl) roomLabelEl.textContent = meta.room;
          if (deskLabelEl) deskLabelEl.textContent = meta.deskLabel;
          plateCodes.forEach((node, idx) => {
            node.textContent = `${meta.platePrefix} ${String(idx + 1).padStart(2, '0')}`;
          });
        };

        let activeIndex = 0;
        let rafId = 0;
        let wheelLock = 0;
        let settleTimer = 0;

        const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;

        const setActiveButton = idx => {
          activeIndex = Math.max(0, Math.min(stations.length - 1, idx));
          navButtons.forEach((btn, i) => {
            const on = i === activeIndex;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-current', on ? 'true' : 'false');
          });
        };

        const updateDolly = () => {
          if (!viewport || ctx.reduced || !isDesktop()) {
            artworks.forEach(a => a.style.setProperty('--dolly', '0px'));
            return;
          }
          const vw = Math.max(1, viewport.clientWidth);
          const pos = viewport.scrollLeft / vw;
          const idx = Math.round(pos);
          const delta = pos - idx;
          const shift = Math.max(-10, Math.min(10, Math.round(delta * -18)));
          artworks.forEach(a => a.style.setProperty('--dolly', `${shift}px`));
        };

        const goToStation = idx => {
          const targetIdx = Math.max(0, Math.min(stations.length - 1, idx));
          setActiveButton(targetIdx);
          if (!viewport) return;

          if (!isDesktop()) {
            const targetStation = stations[targetIdx];
            targetStation?.scrollIntoView({ behavior: ctx.reduced ? 'instant' : 'smooth', block: 'start' });
            return;
          }

          const startLeft = viewport.scrollLeft;
          const targetLeft = targetIdx * viewport.clientWidth;
          cancelAnimationFrame(rafId);

          if (ctx.reduced || Math.abs(targetLeft - startLeft) < 2) {
            viewport.scrollLeft = targetLeft;
            updateDolly();
            return;
          }

          const duration = 320;
          const start = performance.now();
          viewport.style.scrollSnapType = 'none';
          const easeOutExpo = t => 1 - Math.pow(1 - t, 3.2);

          const step = now => {
            const p = Math.min(1, (now - start) / duration);
            viewport.scrollLeft = startLeft + (targetLeft - startLeft) * easeOutExpo(p);
            updateDolly();
            if (p < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              viewport.style.scrollSnapType = '';
              artworks.forEach(a => a.style.setProperty('--dolly', '0px'));
            }
          };
          rafId = requestAnimationFrame(step);
        };

        navButtons.forEach((btn, idx) => {
          btn.addEventListener('click', () => goToStation(idx));
        });

        prevBtn?.addEventListener('click', () => goToStation(activeIndex - 1));
        nextBtn?.addEventListener('click', () => goToStation(activeIndex + 1));

        el.querySelectorAll('[data-station-jump]').forEach(link => {
          link.addEventListener('click', e => {
            const idx = Number(link.getAttribute('data-station-jump'));
            if (Number.isInteger(idx)) {
              if (isDesktop()) e.preventDefault();
              goToStation(idx);
            }
          });
        });

        // Also handle #sh-quick RSVP jump when user clicks Xác nhận tham dự inside quickInfo
        document.addEventListener('click', e => {
          const link = e.target.closest?.('a[href="#hoi-am"]');
          if (!link || link.closest('#hanh-lang')) return;
          if (isDesktop()) {
            e.preventDefault();
            goToStation(4);
          }
        });

        viewport?.addEventListener('scroll', () => {
          if (!isDesktop()) return;
          const vw = Math.max(1, viewport.clientWidth);
          const idx = Math.round(viewport.scrollLeft / vw);
          if (idx !== activeIndex) setActiveButton(idx);
          updateDolly();
        }, { passive: true });

        viewport?.addEventListener('wheel', e => {
          if (!isDesktop() || ctx.reduced) return;
          const absX = Math.abs(e.deltaX);
          const absY = Math.abs(e.deltaY);
          if (absX > absY && absX > 12) {
            // Vuốt ngang xong thì đưa tường tranh về đúng trạm gần nhất
            cancelAnimationFrame(rafId);
            viewport.style.scrollSnapType = '';
            clearTimeout(settleTimer);
            settleTimer = setTimeout(() => goToStation(Math.round(viewport.scrollLeft / Math.max(1, viewport.clientWidth))), 180);
            return;
          }
          if (absY > 24 && e.shiftKey) {
            e.preventDefault();
            const now = Date.now();
            if (now - wheelLock < 280) return;
            wheelLock = now;
            goToStation(activeIndex + (e.deltaY > 0 ? 1 : -1));
          }
        }, { passive: false });

        document.addEventListener('keydown', e => {
          if (!ctx.opened || !isDesktop()) return;
          if (e.target.closest('input, textarea, select, [contenteditable]')) return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            goToStation(activeIndex + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToStation(activeIndex - 1);
          }
        });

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
            setTimeout(() => { btn.textContent = 'Chép số tài khoản'; }, 2000);
          });
        });

        ctx.on('topic', applyTopicUI);
        applyTopicUI();
      },
    },
  ],
});

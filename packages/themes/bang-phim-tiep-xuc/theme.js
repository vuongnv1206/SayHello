import { defineTheme, html, raw, br, plain, qrUrl, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const TOPIC_META = {
  'buong-toi-bac': {
    badge: 'BUỒNG TỐI BẠC · GIẤY ẢNH ILFORD',
    sheetTitle: 'BẢNG PHIM TIẾP XÚC · 01A–08A',
    spec: 'Khay bạc 20°C · Khẩu f/2.8 · 1/125s',
    filterAll: 'Tất cả ảnh',
    filterPrefix: 'Ảnh đã khoanh',
    markAdd: 'Khoanh bút chì sáp',
    markRemove: 'Bỏ khoanh ảnh này',
    codes: ['01A', '02A', '03A', '04A', '05A', '06A', '07A', '08A'],
    marker: 'wax',
  },
  'nang-chieu-kodak': {
    badge: 'PHIM MÀU HỔ PHÁCH · 35MM',
    sheetTitle: 'DẢI PHIM LƯU TRỮ · 35A–42A',
    spec: 'Mã phim 35A–42A · Cân bằng 5200K',
    filterAll: 'Tất cả khung',
    filterPrefix: 'Khung đã đánh dấu',
    markAdd: 'Đánh dấu khung phim',
    markRemove: 'Bỏ đánh dấu khung',
    codes: ['35A', '36A', '37A', '38A', '39A', '40A', '41A', '42A'],
    marker: 'crop',
  },
  'xuong-in-riso': {
    badge: 'XƯỞNG IN RISO · CHÀM & SON',
    sheetTitle: 'BẢN IN THỬ HAI MỰC · R01–R08',
    spec: 'Bản in thử 2 màu · Chàm #1E356B / Son #B53827',
    filterAll: 'Tất cả bản in',
    filterPrefix: 'Bản in đã chọn',
    markAdd: 'Chọn bản in thử',
    markRemove: 'Bỏ chọn bản in',
    codes: ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08'],
    marker: 'riso',
  },
  'ho-so-kien-truc': {
    badge: 'HỒ SƠ BẢN VẼ · TỶ LỆ 1:1',
    sheetTitle: 'BẢNG CHỈ MỤC HỒ SƠ · BV-01–08',
    spec: 'Mặt bằng lưu trữ · Tọa độ & kích thước chuẩn',
    filterAll: 'Tất cả hồ sơ',
    filterPrefix: 'Hồ sơ đã ghim',
    markAdd: 'Ghim hồ sơ này',
    markRemove: 'Bỏ ghim hồ sơ',
    codes: ['BV-01', 'BV-02', 'BV-03', 'BV-04', 'BV-05', 'BV-06', 'BV-07', 'BV-08'],
    marker: 'caliper',
  },
};

const MARKER_SVG = {
  wax: '<ellipse cx="60" cy="60" rx="46" ry="42" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="285" transform="rotate(-6 60 60)"/>',
  crop: '<path d="M18 38V18H38M82 18H102V38M102 82V102H82M38 102H18V82" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/>',
  riso: '<path d="M60 22V98M22 60H98M33 33L87 87M87 33L33 87" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  caliper: '<path d="M20 20H100V100H20Z M45 20V34M75 20V34M20 60H34M86 60H100" fill="none" stroke="currentColor" stroke-width="2.4"/>',
};

const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Space+Mono:wght@400;700&display=swap';

export default defineTheme({
  id: 'bang-phim-tiep-xuc',
  name: 'Bảng Phim Tiếp Xúc',
  version: '1.0.0',
  tier: 'cinematic',
  layout: { id: 'hub', archetype: 'contact-sheet-colophon', stickyColophon: true },
  voice: 'than-mat',
  themeColor: '#17181A',
  tagline: 'Thẻ mời Colophon ghim cố định · Bảng phim lưu trữ 01A–08A & kính lúp soi nét',
  fonts: FONTS_URL,
  gateMs: 320,
  moment: {
    id: 'loupe-rack-focus',
    verb: 'focus',
    verbLabel: 'Soi kính lúp & chuyển nét',
    trigger: 'click',
    durationMs: 240,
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
      hero: { required: true, aspect: '3:4', label: 'Ảnh bìa tờ tiếp xúc' },
      groom: { aspect: '3:4' },
      bride: { aspect: '3:4' },
      album: { min: 2, ideal: 8, max: 12 },
    },
    story: { optional: true, maxItems: 6 },
  },
  topics: [
    {
      id: 'buong-toi-bac',
      name: 'Buồng Tối Giấy Bạc',
      desc: 'Khay rửa ảnh than đậm, giấy ảnh trắng bạc và dấu khoanh bút chì sáp son.',
      swatch: ['#17181A', '#F27B6B'],
      themeColor: '#17181A',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#17181A',
        '--sh-surface': '#202226',
        '--sh-ink': '#F3F2EE',
        '--sh-accent': '#F27B6B',
        '--sh-accent-ink': '#141517',
        '--sh-foil': '#C93B2B',
        '--sh-soft': 'rgba(243, 242, 238, 0.22)',
        '--sh-panel': '#202226',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'nang-chieu-kodak',
      name: 'Phim Màu Hổ Phách',
      desc: 'Giấy lưu trữ ấm, dải đục lỗ phim 35mm và kính lúp soi sáng phía trên.',
      swatch: ['#F6F1E6', '#945014'],
      themeColor: '#F6F1E6',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#F6F1E6',
        '--sh-surface': '#FBF8F1',
        '--sh-ink': '#252A22',
        '--sh-accent': '#945014',
        '--sh-accent-ink': '#FAF7F0',
        '--sh-foil': '#B66A24',
        '--sh-soft': 'rgba(37, 42, 34, 0.18)',
        '--sh-panel': '#FBF8F1',
        '--sh-font-display': "'Newsreader', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'xuong-in-riso',
      name: 'Xưởng In Riso Hai Mực',
      desc: 'Giấy không tráng kem ngà, hai màu mực chàm son và thẻ ghi chú xưởng in.',
      swatch: ['#F8F4EA', '#B53827'],
      themeColor: '#F8F4EA',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#F8F4EA',
        '--sh-surface': '#FFFDF8',
        '--sh-ink': '#1E2A44',
        '--sh-accent': '#B53827',
        '--sh-accent-ink': '#FFFDF8',
        '--sh-foil': '#1E356B',
        '--sh-soft': 'rgba(30, 42, 68, 0.20)',
        '--sh-panel': '#FFFDF8',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
    {
      id: 'ho-so-kien-truc',
      name: 'Hồ Sơ Bản Vẽ Kiến Trúc',
      desc: 'Giấy can xanh xám, thước chia milimét bên lề và bản vẽ kỹ thuật tọa độ lễ.',
      swatch: ['#ECEFF1', '#24547A'],
      themeColor: '#ECEFF1',
      fonts: FONTS_URL,
      vars: {
        '--sh-bg': '#ECEFF1',
        '--sh-surface': '#F7F9FA',
        '--sh-ink': '#1D232A',
        '--sh-accent': '#24547A',
        '--sh-accent-ink': '#F7F9FA',
        '--sh-foil': '#467299',
        '--sh-soft': 'rgba(29, 35, 42, 0.20)',
        '--sh-panel': '#F7F9FA',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sh-font-mono': "'Space Mono', ui-monospace, monospace",
      },
    },
  ],
  defaults: {
    texts: {
      coverTitle: 'Hồ Sơ Ảnh Lưu Trữ · Thiệp Báo Hỷ',
      coverHint: 'Chạm nút bên dưới để soi bảng phim và mở thiệp',
      cardKicker: 'Trân trọng kính mời',
      eventsTitle: 'Lịch Nghi Lễ & Tiếp Khách',
      storyTitle: 'Ghi Chú Cuộn Phim',
      rsvpTitle: 'Phiếu Xác Nhận Tham Dự',
      rsvpLead: 'Hai gia đình trân trọng ghi nhận sự hiện diện của quý khách để chuẩn bị đón tiếp chu đáo.',
      giftTitle: 'Hộp Mừng Hỷ',
      wishTitle: 'Sổ Lưu Bút',
    },
  },
  scenes: [
    {
      id: 'bia-phim',
      kind: 'gate',
      render: ({ names: n, date, city, main, guest, img, texts: t }) => {
        const heroSrc = img('hero', 0);
        return html`
          <div class="bp-gate-ambient" aria-hidden="true"></div>
          <div class="bp-gate-shell">
            <article class="bp-gate-card">
              <header class="bp-gate-meta">
                <span class="bp-mono-tag">${t.coverTitle}</span>
                <span class="bp-mono-tag">${fmt.dots(date)}</span>
              </header>
              <div class="bp-gate-body">
                ${heroSrc ? html`
                  <figure class="bp-gate-plate">
                    <img src="${heroSrc}" alt="${n.pair}" fetchpriority="high" decoding="async">
                  </figure>` : ''}
                <div class="bp-gate-copy">
                  <p class="bp-gate-guest">Kính mời ${guest()}</p>
                  <h1 class="bp-gate-names"><span>${n.firstFull}</span> <em>&amp;</em> <span>${n.secondFull}</span></h1>
                  <p class="bp-gate-date">${fmt.long(date)}</p>
                  ${main?.lunar ? html`<p class="bp-gate-lunar">${main.lunar}</p>` : ''}
                  ${(main?.venue || city) ? html`<p class="bp-gate-venue">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                  <div class="bp-gate-actions">
                    <button type="button" class="sh-btn bp-open-btn" data-open>Soi bảng phim &amp; mở thiệp</button>
                  </div>
                  <p class="bp-gate-hint">${t.coverHint}</p>
                </div>
              </div>
            </article>
          </div>`;
      },
      mount(el, ctx) {
        const btn = el.querySelector('[data-open]');
        const card = el.querySelector('.bp-gate-card');
        let timer = 0;
        const openNow = () => {
          if (ctx.opened) return;
          el.classList.add('is-opening');
          clearTimeout(timer);
          timer = setTimeout(() => ctx.open(), ctx.reduced ? 40 : 180);
        };
        btn?.addEventListener('click', openNow);
        card?.addEventListener('click', e => {
          if (!e.target.closest('button, a')) openNow();
        });
      },
    },
    {
      id: 'ban-tiep-xuc',
      label: 'Bảng phim & Thiệp mời',
      provides: ['when', 'where', 'map', 'countdown', 'album'],
      render: ctx => {
        const { names: n, date, city, main, events, places, families, album, captions, texts: t, guest } = ctx;
        const placeFor = ev => places.find(p => p.address && ev.address && p.address === ev.address) || places[0];
        const frames = album.slice(0, 8).map((src, i) => ({
          index: i,
          code: `${String(i + 1).padStart(2, '0')}A`,
          src,
          caption: captions[i] || `Khung hình kỷ niệm ${String(i + 1).padStart(2, '0')}`,
        }));
        const firstFrame = frames[0] || null;
        return html`
          <div class="cs-workbench">
            <aside class="cs-colophon" aria-label="Thẻ mời Colophon">
              <div class="cs-colophon-top">
                <p class="cs-badge" data-colophon-badge>${TOPIC_META['buong-toi-bac'].badge}</p>
                <p class="cs-guest">${t.cardKicker} ${guest()}</p>
              </div>
              <h2 class="cs-names">
                <span>${n.firstFull}</span>
                <em>&amp;</em>
                <span>${n.secondFull}</span>
              </h2>
              <div class="cs-colophon-rule" aria-hidden="true"></div>
              <div class="cs-colophon-meta">
                <div class="cs-meta-group">
                  <span class="cs-meta-label">Thời gian</span>
                  <p class="cs-date-main">${fmt.long(date)}</p>
                  <p class="cs-date-sub">${fmt.dots(date)} · ${fmt.time(date)}</p>
                  ${main?.lunar ? html`<p class="cs-lunar">${main.lunar}</p>` : ''}
                </div>
                <div class="cs-meta-group">
                  <span class="cs-meta-label">Địa điểm</span>
                  ${main?.venue ? html`<p class="cs-venue">${main.venue}</p>` : ''}
                  ${main?.address ? html`<p class="cs-addr">${br(main.address)}</p>` : city ? html`<p class="cs-addr">${city}</p>` : ''}
                </div>
              </div>
              ${countdown(ctx)}
              <div class="cs-colophon-actions">
                <a class="sh-btn cs-cta-rsvp" href="#hoi-am">Xác nhận tham dự</a>
              </div>
            </aside>

            <div class="cs-sheet-area">
              <header class="cs-toolbar">
                <span class="cs-sheet-title" data-sheet-title>${TOPIC_META['buong-toi-bac'].sheetTitle}</span>
                ${frames.length ? html`
                  <div class="cs-filter-group" role="group" aria-label="Bộ lọc ảnh tiếp xúc">
                    <button type="button" class="cs-filter-btn is-active" data-filter-all aria-pressed="true">${TOPIC_META['buong-toi-bac'].filterAll}</button>
                    <button type="button" class="cs-filter-btn" data-filter-marked aria-pressed="false">${TOPIC_META['buong-toi-bac'].filterPrefix} (1)</button>
                  </div>` : ''}
              </header>

              ${frames.length ? html`
                <div class="cs-grid" data-cs-grid>
                  ${frames.map((f, i) => html`
                    <figure class="cs-frame-item" data-frame-wrap="${i}">
                      <button type="button" class="cs-thumb ${i === 0 ? 'is-selected is-marked' : ''}" data-frame="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
                        <span class="cs-frame-head">
                          <span class="cs-frame-code" data-frame-code="${i}">${f.code}</span>
                          <span class="cs-frame-status" data-frame-status="${i}">${i === 0 ? 'Đang soi' : 'Xem nét'}</span>
                        </span>
                        <span class="cs-frame-box">
                          <img src="${f.src}" alt="${f.caption}" ${i < 4 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
                          <svg class="cs-wax-svg" data-mark-svg viewBox="0 0 120 120" aria-hidden="true">${raw(MARKER_SVG.wax)}</svg>
                        </span>
                        <span class="cs-frame-cap">${f.caption}</span>
                      </button>
                    </figure>`)}
                </div>
                <div class="cs-empty-filter" data-empty-filter hidden>
                  <p>Chưa có khung ảnh nào được đánh dấu trong phiên xem này.</p>
                  <button type="button" class="sh-btn cs-reset-filter" data-filter-reset>Xem tất cả ảnh</button>
                </div>` : ''}

              ${firstFrame ? html`
                <section class="bp-loupe-stage" data-loupe aria-label="Khung kính lúp soi nét">
                  <header class="bp-loupe-bar">
                    <div class="bp-loupe-info">
                      <span class="bp-loupe-code" data-loupe-code>${firstFrame.code} / 08A</span>
                      <span class="bp-loupe-spec" data-loupe-spec>${TOPIC_META['buong-toi-bac'].spec}</span>
                    </div>
                    <div class="bp-loupe-controls">
                      <button type="button" class="bp-loupe-btn" data-loupe-prev aria-label="Xem ảnh trước">Trước</button>
                      <button type="button" class="bp-loupe-btn" data-loupe-next aria-label="Xem ảnh sau">Sau</button>
                      <button type="button" class="bp-loupe-btn bp-loupe-mark is-marked" data-loupe-mark aria-pressed="true">${TOPIC_META['buong-toi-bac'].markRemove}</button>
                    </div>
                  </header>
                  <figure class="bp-loupe-figure">
                    <div class="bp-loupe-frame">
                      <img data-loupe-img src="${firstFrame.src}" alt="${firstFrame.caption}" decoding="async">
                    </div>
                    <figcaption class="bp-loupe-caption" data-loupe-caption>${firstFrame.caption}</figcaption>
                  </figure>
                </section>` : ''}

              <section class="cs-sheet-notes" aria-label="Thông số bảng in và trang phục">
                <div class="cs-notes-head">
                  <span class="cs-meta-label">Ghi chú ấn bản &amp; tiếp đón</span>
                  <div class="cs-swatches" aria-hidden="true">
                    <span class="cs-swatch cs-swatch-a"></span>
                    <span class="cs-swatch cs-swatch-b"></span>
                  </div>
                </div>
                <dl class="cs-spec-list">
                  <div class="cs-spec-row">
                    <dt>Thời khắc chính</dt>
                    <dd>${fmt.dots(date)} · ${fmt.time(date)}</dd>
                  </div>
                  <div class="cs-spec-row">
                    <dt>Địa điểm</dt>
                    <dd>${main?.venue || city || 'Đón khách tại sảnh chính'}</dd>
                  </div>
                  <div class="cs-spec-row">
                    <dt>Trang phục gợi ý</dt>
                    <dd>Trang nhã, tông trầm ấm hoặc trung tính</dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>

          <section class="cs-details-band" aria-label="Thông tin hai gia đình và lịch lễ">
            ${families.length ? html`
              <div class="cs-families-block">
                <p class="cs-section-kicker">Song gia</p>
                <div class="cs-fam-grid">
                  ${families.map(f => html`
                    <article class="cs-fam-card">
                      <h3>${f.side}</h3>
                      ${f.father ? html`<p>Ông ${f.father}</p>` : ''}
                      ${f.mother ? html`<p>Bà ${f.mother}</p>` : ''}
                      ${f.address ? html`<p class="cs-dim">${br(f.address)}</p>` : ''}
                    </article>`)}
                </div>
              </div>` : ''}

            <div class="cs-events-block">
              <p class="cs-section-kicker">${t.eventsTitle}</p>
              <div class="cs-ev-grid">
                ${events.map((ev, i) => {
                  const p = placeFor(ev);
                  return html`
                    <article class="cs-ev-card ${ev.main ? 'is-main' : ''}" data-ev="${i}">
                      <div class="cs-ev-head">
                        <h3>${ev.title}</h3>
                        <span class="cs-ev-time">${fmt.time(ev.date)} · ${fmt.short(ev.date)}</span>
                      </div>
                      ${ev.lunar ? html`<p class="cs-ev-lunar">${ev.lunar}</p>` : ''}
                      ${ev.venue ? html`<p class="cs-ev-venue">${ev.venue}</p>` : ''}
                      ${ev.address ? html`<p class="cs-dim">${br(ev.address)}</p>` : ''}
                      <div class="cs-ev-links">
                        ${p ? html`<a class="sh-btn cs-ghost-btn" href="${p.url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                        ${ev.gcal ? html`<a class="sh-btn cs-ghost-btn" href="${ev.gcal}" target="_blank" rel="noopener">Lưu lịch</a>` : ''}
                      </div>
                    </article>`;
                })}
              </div>
            </div>
          </section>`;
      },
      mount(el, ctx) {
        const frameButtons = [...el.querySelectorAll('[data-frame]')];
        const frameWraps = [...el.querySelectorAll('[data-frame-wrap]')];
        const frames = frameButtons.map((btn, i) => ({
          index: i,
          src: btn.querySelector('img')?.getAttribute('src') || '',
          caption: btn.querySelector('.cs-frame-cap')?.textContent?.trim() || `Khung hình kỷ niệm ${String(i + 1).padStart(2, '0')}`,
        }));
        if (!frames.length) return;

        const storageKey = `sayhello:bp-marks:${ctx.data.slug || 'demo'}`;
        const readMarks = () => {
          try {
            const rawVal = sessionStorage.getItem(storageKey) || localStorage.getItem(storageKey);
            const arr = rawVal ? JSON.parse(rawVal) : [0];
            return new Set(Array.isArray(arr) ? arr.filter(n => Number.isInteger(n) && n >= 0 && n < frames.length) : [0]);
          } catch {
            return new Set([0]);
          }
        };
        const writeMarks = set => {
          try {
            const serialized = JSON.stringify([...set]);
            sessionStorage.setItem(storageKey, serialized);
            localStorage.setItem(storageKey, serialized);
          } catch {}
        };

        const marks = readMarks();
        let activeIdx = 0;
        let filterMode = 'all';
        let rackTimer = 0;

        const getTopicId = () =>
          (typeof ctx.topic === 'string' ? ctx.topic : ctx.topic?.id) ||
          document.documentElement.dataset.topic ||
          ctx.theme.defaultTopic ||
          'buong-toi-bac';

        const getMeta = () => TOPIC_META[getTopicId()] || TOPIC_META['buong-toi-bac'];

        const badgeEl = el.querySelector('[data-colophon-badge]');
        const sheetTitleEl = el.querySelector('[data-sheet-title]');
        const filterAllBtn = el.querySelector('[data-filter-all]');
        const filterMarkedBtn = el.querySelector('[data-filter-marked]');
        const resetFilterBtn = el.querySelector('[data-filter-reset]');
        const emptyFilterEl = el.querySelector('[data-empty-filter]');
        const loupeStage = el.querySelector('[data-loupe]');
        const loupeImg = el.querySelector('[data-loupe-img]');
        const loupeCode = el.querySelector('[data-loupe-code]');
        const loupeSpec = el.querySelector('[data-loupe-spec]');
        const loupeCap = el.querySelector('[data-loupe-caption]');
        const loupeMarkBtn = el.querySelector('[data-loupe-mark]');
        const prevBtn = el.querySelector('[data-loupe-prev]');
        const nextBtn = el.querySelector('[data-loupe-next]');

        const syncUI = ({ animateLoupe = false } = {}) => {
          const meta = getMeta();
          const codes = meta.codes;
          const svgMarkup = MARKER_SVG[meta.marker] || MARKER_SVG.wax;
          const totalCode = codes[frames.length - 1] || `${String(frames.length).padStart(2, '0')}A`;

          if (badgeEl) badgeEl.textContent = meta.badge;
          if (sheetTitleEl) sheetTitleEl.textContent = meta.sheetTitle;
          if (filterAllBtn) filterAllBtn.textContent = meta.filterAll;
          if (filterMarkedBtn) filterMarkedBtn.textContent = `${meta.filterPrefix} (${marks.size})`;
          if (loupeSpec) loupeSpec.textContent = meta.spec;

          frameButtons.forEach((btn, idx) => {
            const isSelected = idx === activeIdx;
            const isMarked = marks.has(idx);
            btn.classList.toggle('is-selected', isSelected);
            btn.classList.toggle('is-marked', isMarked);
            btn.setAttribute('aria-pressed', String(isSelected));
            const codeEl = btn.querySelector('[data-frame-code]');
            if (codeEl) codeEl.textContent = codes[idx] || `${String(idx + 1).padStart(2, '0')}A`;
            const statusEl = btn.querySelector('[data-frame-status]');
            if (statusEl) {
              statusEl.textContent = isSelected ? 'Đang soi' : isMarked ? 'Đã chọn' : 'Xem nét';
            }
            const svgEl = btn.querySelector('[data-mark-svg]');
            if (svgEl && svgEl.dataset.markerKind !== meta.marker) {
              svgEl.dataset.markerKind = meta.marker;
              svgEl.innerHTML = svgMarkup;
            }
          });

          let visibleCount = 0;
          frameWraps.forEach((wrap, idx) => {
            const show = filterMode === 'all' || marks.has(idx);
            wrap.hidden = !show;
            if (show) visibleCount++;
          });
          if (emptyFilterEl) emptyFilterEl.hidden = visibleCount > 0;

          if (filterAllBtn && filterMarkedBtn) {
            filterAllBtn.classList.toggle('is-active', filterMode === 'all');
            filterAllBtn.setAttribute('aria-pressed', String(filterMode === 'all'));
            filterMarkedBtn.classList.toggle('is-active', filterMode === 'marked');
            filterMarkedBtn.setAttribute('aria-pressed', String(filterMode === 'marked'));
          }

          const current = frames[activeIdx];
          if (current) {
            if (loupeCode) loupeCode.textContent = `${codes[activeIdx] || '01A'} / ${totalCode}`;
            if (loupeCap) loupeCap.textContent = current.caption;
            if (loupeImg && loupeImg.getAttribute('src') !== current.src) {
              loupeImg.setAttribute('src', current.src);
              loupeImg.setAttribute('alt', current.caption);
            }
            if (loupeMarkBtn) {
              const marked = marks.has(activeIdx);
              loupeMarkBtn.classList.toggle('is-marked', marked);
              loupeMarkBtn.setAttribute('aria-pressed', String(marked));
              loupeMarkBtn.textContent = marked ? meta.markRemove : meta.markAdd;
            }
          }

          if (animateLoupe && loupeStage && !ctx.reduced) {
            loupeStage.classList.remove('is-racking');
            void loupeStage.offsetWidth;
            loupeStage.classList.add('is-racking');
            clearTimeout(rackTimer);
            rackTimer = setTimeout(() => loupeStage.classList.remove('is-racking'), 240);
          }
        };

        frameButtons.forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            activeIdx = idx;
            syncUI({ animateLoupe: true });
          });
        });

        prevBtn?.addEventListener('click', () => {
          activeIdx = (activeIdx - 1 + frames.length) % frames.length;
          syncUI({ animateLoupe: true });
        });

        nextBtn?.addEventListener('click', () => {
          activeIdx = (activeIdx + 1) % frames.length;
          syncUI({ animateLoupe: true });
        });

        loupeMarkBtn?.addEventListener('click', () => {
          if (marks.has(activeIdx)) marks.delete(activeIdx);
          else marks.add(activeIdx);
          writeMarks(marks);
          syncUI();
        });

        filterAllBtn?.addEventListener('click', () => {
          filterMode = 'all';
          syncUI();
        });
        filterMarkedBtn?.addEventListener('click', () => {
          filterMode = 'marked';
          syncUI();
        });
        resetFilterBtn?.addEventListener('click', () => {
          filterMode = 'all';
          syncUI();
        });

        ctx.on('topic', () => syncUI());
        syncUI();
      },
    },
    {
      id: 'chuyen-anh',
      label: 'Ghi chú cuộn phim',
      provides: ['story'],
      when: ctx => ctx.has('story'),
      render: ({ story, texts: t }) => html`
        <div class="cs-story-band">
          <p class="cs-section-kicker">${t.storyTitle}</p>
          <ol class="cs-story-list">
            ${story.map((item, i) => html`
              <li class="cs-story-item">
                <span class="cs-story-year">${item.year || `0${i + 1}`}</span>
                <div>
                  <h3>${item.title}</h3>
                  ${item.text ? html`<p>${item.text}</p>` : ''}
                </div>
              </li>`)}
          </ol>
        </div>`,
    },
    {
      id: 'hoi-am',
      kind: 'finale',
      label: 'Xác nhận & Lưu bút',
      provides: ['rsvp', 'guestbook', 'gift'],
      render: ctx => html`
        <div class="cs-finale">
          <div class="cs-reply-grid">
            <section class="cs-reply-card" aria-label="${ctx.texts.rsvpTitle}">
              <p class="cs-section-kicker">${ctx.texts.rsvpTitle}</p>
              <p class="cs-lead">${ctx.texts.rsvpLead}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận' })}
            </section>
            <section class="cs-wish-card" aria-label="${ctx.texts.wishTitle}">
              <p class="cs-section-kicker">${ctx.texts.wishTitle}</p>
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              ${wishList(ctx)}
            </section>
          </div>

          ${ctx.has('gift') ? html`
            <section class="cs-gift-band" aria-label="${ctx.texts.giftTitle}">
              <p class="cs-section-kicker">${ctx.texts.giftTitle}</p>
              <div class="accounts cs-accounts">
                ${ctx.accounts.map(a => {
                  const note = plain(`Mung cuoi ${ctx.names.first} ${ctx.names.second}`).slice(0, 50);
                  const qr = qrUrl(a, note);
                  return html`
                    <article class="cs-acc-card">
                      ${qr ? html`<img class="qr" src="${qr}" alt="Mã QR mừng cưới ${a.who}" width="144" height="144" loading="lazy">` : ''}
                      <div class="cs-acc-meta">
                        <b>${a.who}</b>
                        <span>${a.bank}</span>
                        <span class="cs-acc-num">${a.number}</span>
                        <span>${a.name}</span>
                        <button type="button" class="sh-btn cs-ghost-btn" data-copy="${a.number}">Chép số tài khoản</button>
                      </div>
                    </article>`;
                })}
              </div>
            </section>` : ''}
        </div>`,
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
            setTimeout(() => { btn.textContent = 'Chép số tài khoản'; }, 2000);
          });
        });
      },
    },
  ],
});

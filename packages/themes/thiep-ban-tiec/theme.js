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

const DEFAULT_MENU = [
  { course: 'Phần 01 · Đón khách', dish: 'Trà hoa cúc mật ong và ký tên bàn tiệc' },
  { course: 'Phần 02 · Nghi lễ', dish: 'Trao nhẫn thành hôn và lời chúc gia đình' },
  { course: 'Phần 03 · Dùng tiệc', dish: 'Tiệc tối thân mật bên ánh nến và lưu bút' },
];

export default defineTheme({
  id: 'thiep-ban-tiec',
  name: 'Thiệp Bàn Tiệc & Sổ Lưu Bút',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'split', ratio: '50-50', placeCard: true, liveGuestbook: true },
  voice: 'than-mat',
  themeColor: '#EAE7DF',
  tagline: 'Thẻ tên đặt bàn cá nhân hoá theo ?k= kèm hồi âm 3 trường và tường lưu bút trực tiếp',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap',
  gateMs: 280,
  moment: {
    id: 'place-card-seat',
    verb: 'seat',
    verbLabel: 'Đặt thẻ tên vào bàn tiệc',
    trigger: 'click',
    durationMs: 280,
    easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    reducedFallback: 'instant-settle',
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
      hero: { required: true, aspect: '3:4', label: 'Ảnh bàn tiệc chính' },
      groom: { aspect: '3:4' },
      bride: { aspect: '3:4' },
      album: { min: 2, ideal: 6, max: 12 },
    },
    story: { optional: true, maxItems: 6 },
  },
  topics: [
    {
      id: 'tiec-toi-duoi-tan-cay',
      name: 'Tiệc Tối Dưới Tán Cây',
      desc: 'Vải lanh đá xám ấm, thẻ tên đỉnh vòm mềm và thực đơn nghi lễ 3 phần căn giữa.',
      swatch: ['#EAE7DF', '#2B422D'],
      themeColor: '#EAE7DF',
      vars: {
        '--sh-bg': '#EAE7DF',
        '--sh-surface': '#F7F5EF',
        '--sh-panel': '#F7F5EF',
        '--sh-ink': '#1F2B20',
        '--sh-accent': '#2B422D',
        '--sh-accent-ink': '#F7F5EF',
        '--sh-foil': '#9C7232',
        '--sh-soft': 'rgba(31, 43, 32, 0.18)',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'phong-tra-chieu',
      name: 'Phòng Trà Chiều Thanh Nhã',
      desc: 'Giấy sứ vỏ trứng, thẻ dáng lều 2 nếp gấp ngang đường chỉ vàng và tường lưu bút 2 cột.',
      swatch: ['#F2EDE3', '#745721'],
      themeColor: '#F2EDE3',
      vars: {
        '--sh-bg': '#F2EDE3',
        '--sh-surface': '#FBF9F4',
        '--sh-panel': '#FBF9F4',
        '--sh-ink': '#38281E',
        '--sh-accent': '#745721',
        '--sh-accent-ink': '#FBF9F4',
        '--sh-foil': '#B89456',
        '--sh-soft': 'rgba(56, 40, 30, 0.18)',
        '--sh-font-display': "'Playfair Display', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'bistro-sai-gon',
      name: 'Tiệc Tối Thành Thị',
      desc: 'Giấy kem ngà, khung viền kép cổ điển, giờ lễ căn cột thẳng hàng và ghi chú chế độ ăn.',
      swatch: ['#EFE8DA', '#6E1B26'],
      themeColor: '#EFE8DA',
      vars: {
        '--sh-bg': '#EFE8DA',
        '--sh-surface': '#F7F2E8',
        '--sh-panel': '#F7F2E8',
        '--sh-ink': '#1B1918',
        '--sh-accent': '#6E1B26',
        '--sh-accent-ink': '#FDF8F2',
        '--sh-foil': '#9C6B43',
        '--sh-soft': 'rgba(27, 25, 24, 0.2)',
        '--sh-font-display': "'Playfair Display', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
    {
      id: 'mam-com-gia-dinh',
      name: 'Tiệc Ấm Cúng Gia Đình',
      desc: 'Giấy bông mộc ấm, đưa thông tin Hai Gia Đình lên ngay dưới thẻ tên với cỡ chữ lớn dễ đọc.',
      swatch: ['#F4EFE6', '#A24936'],
      themeColor: '#F4EFE6',
      vars: {
        '--sh-bg': '#F4EFE6',
        '--sh-surface': '#FAF6EE',
        '--sh-panel': '#FAF6EE',
        '--sh-ink': '#29211C',
        '--sh-accent': '#A24936',
        '--sh-accent-ink': '#FFF9F4',
        '--sh-foil': '#A24936',
        '--sh-soft': 'rgba(41, 33, 28, 0.2)',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
  ],
  defaults: {
    texts: {
      gateKicker: 'Thẻ tên dành riêng trên bàn tiệc',
      gateBtn: 'Ngồi vào bàn tiệc',
      ceremonyTitle: 'Lịch nghi lễ & Thực đơn 3 phần',
      familiesTitle: 'Trân trọng báo hỷ hai gia đình',
      rsvpTitle: 'Xác nhận chỗ ngồi',
      guestbookTitle: 'Tường lưu bút trực tiếp',
      albumTitle: 'Không gian & Khoảnh khắc bàn tiệc',
      giftTitle: 'Mừng hỷ cùng cô dâu chú rể',
      storyTitle: 'Chuyện bên bàn ăn',
    },
  },
  scenes: [
    {
      id: 'dat-the',
      kind: 'gate',
      render: ({ names: n, date, main, city, guest, texts: t }) => html`
        <div class="pc-gate-stage">
          <div class="pc-gate-card">
            <p class="pc-gate-kicker">${t.gateKicker}</p>
            <p class="pc-gate-guest"><span>KÍNH MỜI:</span> ${guest()}</p>
            <div class="pc-gate-rule" aria-hidden="true"></div>
            <h1 class="pc-gate-title">${splitText(n.pair)}</h1>
            <p class="pc-gate-date">${fmt.long(date)} · ${fmt.time(date)}</p>
            ${main?.lunar ? html`<p class="pc-gate-lunar">${main.lunar}</p>` : ''}
            <p class="pc-gate-venue">${main?.venue || city}</p>
            <button type="button" class="sh-btn pc-seat-btn" data-open>${t.gateBtn}</button>
          </div>
          <div class="pc-gate-stand" aria-hidden="true"></div>
        </div>`,
      mount(el, ctx) {
        const stage = el.querySelector('.pc-gate-stage');
        const btn = el.querySelector('[data-open]');
        btn?.addEventListener('click', () => {
          stage?.classList.add('is-seating');
          ctx.open();
        });
      },
    },
    {
      id: 'ban-tiec',
      label: 'Thẻ bàn tiệc & sổ lưu bút',
      provides: ['when', 'where', 'map', 'countdown', 'rsvp', 'guestbook', 'album', 'gift'],
      render: ctx => {
        const { names: n, date, main, city, guest, families, events, places, album, captions, accounts, texts: t } = ctx;
        const menuItems = Array.isArray(t.menu) && t.menu.length ? t.menu : DEFAULT_MENU;
        const placeFor = ev => places.find(p => ev.venue && p.label && ev.venue.toLowerCase().includes(p.label.toLowerCase().split(' ')[0])) || places[0];

        return html`
          <div class="pc-split">
            <div class="pc-left">
              <div class="pc-card-wrap">
                <article class="pc-card">
                  <div class="pc-guest-banner">
                    <span class="pc-guest-label">Kính mời:</span>
                    <strong class="pc-guest-name">${guest()}</strong>
                  </div>

                  <div class="pc-tent-fold" aria-hidden="true">
                    <span>NẾP GẤP THẺ ĐẶT BÀN</span>
                  </div>

                  <div class="pc-card-core">
                    <h2 class="pc-names">${n.firstFull} <em>&amp;</em> ${n.secondFull}</h2>
                    <p class="pc-date pc-tabular">${fmt.long(date)} · ${fmt.time(date)}</p>
                    ${main?.lunar ? html`<p class="pc-lunar">${main.lunar}</p>` : ''}
                    <p class="pc-venue">${main?.venue || city}${main?.address ? html` — ${main.address}` : ''}</p>
                    ${countdown(ctx)}
                  </div>

                  ${families.length ? html`
                    <section class="pc-families" aria-label="${t.familiesTitle}">
                      <h3 class="pc-subhead">${t.familiesTitle}</h3>
                      <div class="pc-fam-grid">
                        ${families.map(fam => html`
                          <article class="pc-fam-item">
                            <h4>${fam.side}</h4>
                            ${fam.father ? html`<p>Ông ${fam.father}</p>` : ''}
                            ${fam.mother ? html`<p>Bà ${fam.mother}</p>` : ''}
                            ${fam.address ? html`<p class="pc-fam-addr">${br(fam.address)}</p>` : ''}
                          </article>`)}
                      </div>
                    </section>` : ''}

                  <section class="pc-ceremony" aria-label="${t.ceremonyTitle}">
                    <h3 class="pc-subhead">${t.ceremonyTitle}</h3>

                    <div class="pc-events">
                      ${events.map((ev, i) => {
                        const p = placeFor(ev);
                        return html`
                          <article class="pc-ev-item ${ev.main ? 'is-main' : ''}" data-ev="${i}">
                            <div class="pc-ev-head">
                              <h4>${ev.title}</h4>
                              <span class="pc-tabular">${fmt.time(ev.date)} · ${fmt.short(ev.date)}</span>
                            </div>
                            ${ev.lunar ? html`<p class="pc-ev-lunar">${ev.lunar}</p>` : ''}
                            ${ev.venue ? html`<p class="pc-ev-venue">${ev.venue}</p>` : ''}
                            ${ev.address ? html`<p class="pc-ev-addr">${br(ev.address)}</p>` : ''}
                            <div class="pc-ev-links">
                              ${p ? html`<a class="sh-btn pc-ghost-btn" href="${p.url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                              ${ev.gcal ? html`<a class="sh-btn pc-ghost-btn" href="${ev.gcal}" target="_blank" rel="noopener">Lưu lịch</a>` : ''}
                            </div>
                          </article>`;
                      })}
                    </div>

                    <ol class="pc-menu" aria-label="Thực đơn nghi lễ 3 phần">
                      ${menuItems.slice(0, 3).map(item => html`
                        <li class="pc-menu-item">
                          <span class="pc-menu-course">${item.course}</span>
                          <span class="pc-menu-dish">${item.dish}</span>
                        </li>`)}
                    </ol>
                  </section>
                </article>
                <div class="pc-stand" aria-hidden="true"></div>
              </div>
            </div>

            <div class="pc-right">
              <button type="button" class="pc-drawer-toggle" data-drawer-toggle aria-expanded="true" aria-controls="pc-drawer-body">
                <span>Xác nhận chỗ ngồi &amp; Lưu bút</span>
                <span class="pc-drawer-state">Thu gọn</span>
              </button>

              <div class="pc-drawer is-open" id="pc-drawer-body">
                <div class="pc-drawer-inner">
                  <section class="pc-box pc-rsvp-box">
                    <header class="pc-box-head">
                      <h3>${t.rsvpTitle}</h3>
                      <span>3 bước ngắn</span>
                    </header>
                    ${rsvpForm(ctx, {
                      wish: false,
                      yes: 'Mình sẽ tham dự',
                      no: 'Tiếc quá, mình bận',
                      submit: 'Xác nhận chỗ ngồi',
                      noteLabel: 'Ghi chú chỗ ngồi',
                      notePlaceholder: 'Đi cùng em bé, ngồi gần bạn học…',
                    })}
                  </section>

                  <section class="pc-box pc-guestbook-box">
                    <header class="pc-box-head">
                      <h3>${t.guestbookTitle}</h3>
                      <span>Gắn ngay lên tường</span>
                    </header>
                    ${wishForm(ctx, { submit: 'Gửi lời chúc lên tường' })}
                    ${wishList(ctx)}
                  </section>
                </div>
              </div>

              ${album.length ? html`
                <section class="pc-box pc-album-box">
                  <header class="pc-box-head">
                    <h3>${t.albumTitle}</h3>
                    <span class="pc-tabular">${album.length} ảnh</span>
                  </header>
                  <div class="pc-album-grid">
                    ${album.map((src, i) => html`
                      <figure class="pc-photo">
                        <img src="${src}" alt="${captions[i] || `Ảnh bàn tiệc ${i + 1}`}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
                        ${captions[i] ? html`<figcaption>${captions[i]}</figcaption>` : ''}
                      </figure>`)}
                  </div>
                </section>` : ''}

              ${ctx.has('gift') ? html`
                <section class="pc-box pc-gift-box">
                  <header class="pc-box-head">
                    <h3>${t.giftTitle}</h3>
                    <span>VietQR</span>
                  </header>
                  <div class="accounts">
                    ${accounts.map(a => {
                      const note = plain(`Mung cuoi ${n.first} ${n.second}`).slice(0, 50);
                      const qr = qrUrl(a, note);
                      return html`
                        <article class="pc-acc">
                          ${qr ? html`<img class="qr" src="${qr}" alt="Mã QR mừng cưới ${a.who}" width="144" height="144" loading="lazy">` : ''}
                          <div class="pc-acc-meta">
                            <b>${a.who}</b>
                            <span>${a.bank}</span>
                            <span class="pc-acc-num pc-tabular">${a.number}</span>
                            <span>${a.name}</span>
                            <button type="button" class="sh-btn pc-ghost-btn" data-copy="${a.number}">Chép số tài khoản</button>
                          </div>
                        </article>`;
                    })}
                  </div>
                </section>` : ''}
            </div>
          </div>`;
      },
      mount(el, ctx) {
        const card = el.querySelector('.pc-card');
        const toggle = el.querySelector('[data-drawer-toggle]');
        const drawer = el.querySelector('.pc-drawer');
        const stateLabel = toggle?.querySelector('.pc-drawer-state');

        toggle?.addEventListener('click', () => {
          const next = !drawer?.classList.contains('is-open');
          drawer?.classList.toggle('is-open', next);
          toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
          if (stateLabel) stateLabel.textContent = next ? 'Thu gọn' : 'Mở ngăn xác nhận';
        });

        const applyTopicCopy = topicId => {
          const noteField = el.querySelector('form[data-sh="rsvp"] input[name="note"]');
          const noteSpan = noteField?.closest('.sh-field')?.querySelector('span');
          if (!noteField || !noteSpan) return;
          if (topicId === 'bistro-sai-gon') {
            noteSpan.textContent = 'Chế độ ăn / Dị ứng món';
            noteField.placeholder = 'Ăn chay, dị ứng hải sản, kiêng rượu…';
          } else {
            noteSpan.textContent = 'Ghi chú chỗ ngồi';
            noteField.placeholder = 'Đi cùng em bé, ngồi gần bạn học…';
          }
        };

        applyTopicCopy(ctx.topic || el.ownerDocument.documentElement.dataset.topic);
        ctx.on('topic', entry => applyTopicCopy(entry?.id));

        ctx.on('rsvp', payload => {
          if (payload?.attend !== 'Không') {
            card?.classList.add('is-seated');
          }
        });

        ctx.on('wishes', () => {
          const newest = el.querySelector('.sh-wish');
          if (!newest) return;
          newest.classList.add('is-fresh');
          setTimeout(() => newest.classList.remove('is-fresh'), 450);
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
            setTimeout(() => {
              btn.textContent = 'Chép số tài khoản';
            }, 2000);
          });
        });
      },
    },
    {
      id: 'ky-niem',
      label: 'Câu chuyện bàn tiệc',
      provides: ['story'],
      when: ctx => ctx.has('story'),
      render: ({ story, texts: t }) => html`
        <div class="pc-story-wrap">
          <header class="pc-box-head">
            <h3>${t.storyTitle}</h3>
            <span class="pc-tabular">${story.length} kỷ niệm</span>
          </header>
          <div class="pc-story-grid">
            ${story.map((s, i) => html`
              <article class="pc-story-card">
                <span class="pc-story-year pc-tabular">${s.year || `0${i + 1}`}</span>
                <h4>${s.title}</h4>
                ${s.text ? html`<p>${s.text}</p>` : ''}
              </article>`)}
          </div>
        </div>`,
    },
  ],
});

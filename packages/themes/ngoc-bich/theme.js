import {
  defineTheme,
  html,
  raw,
  br,
  plain,
  rsvpForm,
  wishForm,
  wishList,
  calendar,
  countdown,
  reveal,
  perform,
  ambient,
  hoverFx,
  dragOpen,
  parallax,
  burst,
  noiCanh,
  mapUrl,
  qrUrl,
  parts,
} from '@sayhello/engine';

const HOA_GOC = raw(`<svg class="nb-hoa" viewBox="0 0 180 180" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity=".68">
    <path d="M18 112c10-26 30-42 54-48-8 22-22 38-54 48Z"/>
    <path d="M46 138c14-18 32-28 54-30-12 18-30 28-54 30Z"/>
    <path d="M68 68c-12-18-8-38 10-46 18 8 22 28 10 46"/>
    <path d="M88 80c18-10 38-4 44 14-10 16-30 20-44 6"/>
    <circle cx="82" cy="76" r="14"/>
    <path d="M74 74c5-6 11-6 16 0M76 81c4 4 8 4 12 0"/>
    <path d="M12 152c26-18 52-24 84-20M22 86c16-4 30-14 40-26"/>
  </g>
</svg>`);

const MAU_TRAC = ['#ffffff', '#e6c989', '#9de2df'];

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = (p) => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};

function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 0) thanks = kho.pop();
  const album = [...new Set(ctx.album || [])].filter((s) => s !== hero && s !== groom && s !== bride && s !== thanks);
  return { hero, groom, bride, thanks, album: album.length ? album : (ctx.album || []).slice(0, 6) };
}

function giaDinh(ctx, vai) {
  const ben = (x) => String(x?.side || '').normalize('NFC');
  if (ctx.families.some((x) => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find((x) => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  const thuTu = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return ctx.families[thuTu.indexOf(vai)] || null;
}

function setupCheers(ctx, signature) {
  ctx.on('wish', (payload) => {
    if (typeof document === 'undefined') return;
    document.querySelector('.nb-cheers')?.remove();
    const el = document.createElement('div');
    el.className = 'nb-cheers';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Lời cảm ơn');

    const card = document.createElement('div');
    card.className = 'nb-cheers-card';

    const glasses = document.createElement('div');
    glasses.className = 'nb-glasses';
    glasses.setAttribute('aria-hidden', 'true');
    for (const side of ['l', 'r']) {
      const g = document.createElement('i');
      g.className = `nb-glass ${side}`;
      g.append(document.createElement('b'), document.createElement('s'));
      glasses.append(g);
    }
    const spark = document.createElement('span');
    spark.className = 'nb-clink';
    spark.textContent = '✨';
    glasses.append(spark);

    const h = document.createElement('h3');
    h.textContent = `Cảm ơn ${payload?.name || 'quý khách'}!`;
    const p = document.createElement('p');
    p.textContent = 'Lời chúc của quý khách là món quà quý giá với chúng tôi. Xin mời cùng nâng ly chúc mừng!';
    const sign = document.createElement('p');
    sign.className = 'nb-cheers-sign';
    sign.textContent = signature;
    const btn = document.createElement('button');
    btn.className = 'nb-nut-trang';
    btn.type = 'button';
    btn.textContent = 'Đóng';

    card.append(glasses, h, p, sign, btn);
    el.append(card);

    const close = () => {
      clearTimeout(timer);
      el.classList.add('out');
      setTimeout(() => el.remove(), 380);
    };
    const timer = setTimeout(close, 8500);
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target === btn) close();
    });
    document.body.append(el);

    if (!ctx.reduced) {
      setTimeout(() => {
        if (!el.isConnected) return;
        const r = glasses.getBoundingClientRect();
        burst(ctx, r.left + r.width / 2, r.top + r.height * 0.35, { colors: MAU_TRAC, count: 34, size: 9, spread: 170 });
      }, 750);
    }
  });
}

const chuDe = (id, name, desc, c) => ({
  id,
  name,
  desc,
  swatch: [c.deep, c.light],
  themeColor: c.deep,
  vars: {
    '--sh-bg': c.light,
    '--sh-surface': '#ffffff',
    '--sh-panel': '#ffffff',
    '--sh-ink': c.ink,
    '--sh-accent': c.deep,
    '--sh-accent-ink': '#ffffff',
    '--sh-foil': c.gold,
    '--sh-soft': c.soft,
    '--sh-font-display': "'Great Vibes', 'Cormorant Garamond', Georgia, serif",
    '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--nb-deep': c.deep,
    '--nb-deep-2': c.deep2,
    '--nb-light': c.light,
    '--nb-ink': c.ink,
    '--nb-muted': c.muted,
    '--nb-gold': c.gold,
  },
});

export default defineTheme({
  id: 'ngoc-bich',
  name: 'Thanh Lịch Ngọc Bích',
  version: '1.1.0',
  tier: 'premium',
  category: 'hien-dai',
  layout: { id: 'split' },
  voice: 'trang-trong',
  themeColor: '#0E6E72',
  fonts:
    'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Bố cục chia đôi hiện đại: bìa cửa đôi ngọc bích, hoa nét vẽ tay, ảnh Ken Burns nghiêng 3D và album trình chiếu.',
  gateMs: 650,
  moment: {
    id: 'mo-khung-ngoc-bich',
    verb: 'unveil',
    verbLabel: 'Mở khung đôi thanh lịch',
    trigger: 'click',
    durationMs: 650,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'canh', colors: ['#ffffff', '#e6c989', '#9de2df'] },
  features: {
    when: 'required',
    where: 'required',
    rsvp: 'required',
    map: 'optional',
    album: 'optional',
    gift: 'optional',
    guestbook: 'optional',
    countdown: 'optional',
    story: 'optional',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh bìa & lời chào' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh lời cảm ơn' },
      album: { aspect: '3:4', max: 8, label: 'Album ảnh cưới' },
    },
  },
  topics: [
    chuDe('ngoc-bich', 'Ngọc Bích & Trắng Sứ', 'Xanh ngọc bích thanh nhã phối trắng sứ và nét hoa mảnh.', {
      deep: '#0E6E72',
      deep2: '#094E52',
      light: '#FAF8F4',
      ink: '#172E2F',
      muted: '#3B5658',
      gold: '#D8B36A',
      soft: 'rgba(14, 110, 114, .22)',
    }),
    chuDe('xanh-than', 'Xanh Than & Kem Ngà', 'Xanh than cổ điển, viền kem ngà sang trọng.', {
      deep: '#173753',
      deep2: '#0F253A',
      light: '#FBF8F1',
      ink: '#18283A',
      muted: '#3D5066',
      gold: '#D7B56D',
      soft: 'rgba(23, 55, 83, .22)',
    }),
    chuDe('hong-tram', 'Hồng Trầm & Trắng Ngà', 'Hồng đất trầm ấm áp, nét hoa mảnh trắng ngà.', {
      deep: '#7A3846',
      deep2: '#5A2530',
      light: '#FDF8F8',
      ink: '#2E1A1E',
      muted: '#5E3E45',
      gold: '#DFBD78',
      soft: 'rgba(122, 56, 70, .22)',
    }),
  ],

  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý giá nhất đối với gia đình chúng tôi.',
    },
  },
  announce: {
    texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Trân trọng báo tin tới' },
    drop: ['thoi-gian', 'lich-ngay'],
  },
  engagement: {
    texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Trân trọng kính mời', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' },
    drop: [],
  },
  thankyou: {
    texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' },
    drop: ['loi-moi', 'thoi-gian', 'lich-ngay'],
  },

  scenes: [
    {
      id: 'bia',
      label: 'Bìa thiệp',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="nb-bia" data-nb-bia>
            <div class="nb-cua nb-cua-trai" aria-hidden="true"></div>
            <div class="nb-cua nb-cua-phai" aria-hidden="true"></div>
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-bia-luoi">
                <div class="nb-bia-chu">
                  <p class="nb-kicker">${t.moiCuoi || 'Thiệp mời cưới'}</p>
                  <h1 class="nb-ten-bia nb-shine">
                    <span>${n.first}</span>
                    <i class="nb-va">&amp;</i>
                    <span>${n.second}</span>
                  </h1>
                  ${dp ? html`<p class="nb-ngay-bia">${dp.weekday} · ${dp.d}.${dp.mo}.${dp.y}</p>` : ''}
                  ${main?.lunar ? html`<p class="nb-am-bia">${main.lunar}</p>` : ''}
                  <p class="nb-khach-bia">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                  ${main?.venue || city ? html`<p class="nb-noi-bia">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                  <div class="nb-hanh-dong">
                    <button type="button" class="nb-nut-trang nb-nut-quet" data-open>Mở thiệp</button>
                  </div>
                </div>
                ${anh.hero
                  ? html`<figure class="nb-bia-anh nb-anh-vom"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>`
                  : ''}
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-nb-bia]');
        const btn = el.querySelector('[data-open]');
        parallax(ctx, bia);
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });

        // Thanh tiến độ đọc
        if (!document.querySelector('.nb-progress')) {
          const prog = document.createElement('div');
          prog.className = 'nb-progress';
          prog.setAttribute('aria-hidden', 'true');
          prog.innerHTML = '<i></i>';
          document.body.append(prog);
          const bar = prog.firstElementChild;
          let ticking = false;
          addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              const max = document.documentElement.scrollHeight - innerHeight;
              bar.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
              ticking = false;
            });
          }, { passive: true });
        }

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.42, { colors: MAU_TRAC, count: 40, size: 9, spread: 230 });
          const dich = document.querySelector('.theme-ngoc-bich #mo-man .nb-anh-mo-man');
          const nguon = bia.querySelector('.nb-bia-anh');
          const anList = [bia.querySelector('.nb-bia-chu')].filter(Boolean);
          if (dich && nguon) {
            noiCanh(bia, nguon, dich, { tre: 80, lau: 480, an: anList });
          }
          setTimeout(() => ctx.open(), 620);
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
          <div class="nb-mang-dam">
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-chia-doi">
                <div class="nb-cot-anh">
                  ${anh.hero
                    ? html`<figure class="nb-anh-mo-man nb-anh-ken"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>`
                    : ''}
                </div>
                <div class="nb-cot-chu" data-cheers-sign="${n.pair}">
                  <p class="nb-nhan-dam nb-r">${t.ceremony || 'Lễ thành hôn'}</p>
                  <h2 class="nb-script nb-viet nb-shine nb-r">Lời chào</h2>
                  <p class="nb-doan-dam nb-r">
                    Chúng con xin gửi lời chào và lời cảm ơn chân thành đến gia đình cùng những người thân yêu đã luôn đồng hành trong ngày vui của <strong>${n.first} &amp; ${n.second}</strong>.
                  </p>
                  ${dp ? html`<p class="nb-ngay-dam nb-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="nb-am-dam nb-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="nb-noi-dam nb-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                </div>
              </div>
            </div>
            <div class="nb-cuon-nhac" aria-hidden="true"><i></i></div>
          </div>
        `;
      },
      mount(el, ctx) {
        ambient(ctx, { shape: 'canh', colors: MAU_TRAC, count: 16, size: 0.95 });
        reveal(ctx, '.theme-ngoc-bich .sh-scene .nb-r', { step: 85 });
        perform(ctx, '.theme-ngoc-bich', { colors: ['#0E6E72', '#D8B36A', '#ffffff'] });
        hoverFx(ctx, '.theme-ngoc-bich .sh-scene .nb-the, .theme-ngoc-bich .sh-scene .nb-show', { tilt: 5 });
        setupCheers(ctx, el.querySelector('[data-cheers-sign]')?.dataset.cheersSign || '');

        const root = document.querySelector('.theme-ngoc-bich');
        ctx.on('open', () => root?.classList.add('nb-da-mo'));
        if (ctx.opened) root?.classList.add('nb-da-mo');
      },
    },

    {
      id: 'loi-moi',
      label: 'Câu chuyện & Hai họ',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const fams = ctx.families || [];
        const greeting = ctx.group?.greeting || 'Câu chuyện';
        const note = ctx.group?.note ? html`<p class="nb-ghi-chu nb-r">${ctx.group.note}</p>` : '';
        const anhPhai = anh.album[0] || anh.bride || anh.hero;
        return html`
          <div class="nb-mang-dam nb-dao">
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-chia-doi">
                <div class="nb-cot-chu">
                  <h2 class="nb-script nb-shine nb-r">${greeting}</h2>
                  <p class="nb-doan-dam nb-r">
                    Chúng mình đã từng là hai người xa lạ, đi trên hai hành trình khác nhau. Cho đến một ngày, chúng mình gặp nhau và từ đó, câu chuyện mang tên “Chúng ta” bắt đầu.
                  </p>
                  ${note}
                </div>
                <div class="nb-cot-anh">
                  ${anhPhai
                    ? html`<figure class="nb-anh-khung nb-anh-ken nb-r nb-rv-flip"><img src="${anhPhai}" alt="Câu chuyện tình yêu" loading="lazy" /></figure>`
                    : ''}
                </div>
              </div>
            </div>
          </div>
          ${fams.length
            ? html`
              <div class="nb-mang-sang">
                <div class="nb-noi-dung">
                  <p class="nb-nhan-sang nb-r">HAI GIA ĐÌNH</p>
                  <h2 class="nb-tieu-de-sang nb-r">Trân trọng báo tin</h2>
                  <div class="nb-hai-ho">
                    ${fams.map((f, i) => html`
                      <article class="nb-the nb-nha nb-r ${i === 0 ? 'nb-rv-left' : 'nb-rv-right'}">
                        <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
                        ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                        ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                        ${f.address ? html`<p class="nb-dia-chi">${br(f.address)}</p>` : ''}
                      </article>
                    `)}
                  </div>
                </div>
              </div>`
            : ''}
        `;
      },
    },

    {
      id: 'hai-nguoi',
      label: 'Chú rể & Cô dâu',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const order = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="nb-mang-sang">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">NHÂN VẬT CHÍNH</p>
              <h2 class="nb-tieu-de-sang nb-r">Chú rể &amp; Cô dâu</h2>
              <div class="nb-doi-luoi">
                ${order.map((vai, i) => {
                  const p = ctx.data[vai] || {};
                  const src = vai === 'groom' ? anh.groom : anh.bride;
                  const f = giaDinh(ctx, vai);
                  const chaMe = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
                  return html`
                    <article class="nb-the nb-nguoi nb-r ${i === 0 ? 'nb-rv-left' : 'nb-rv-right'}">
                      ${src ? html`<figure class="nb-anh-nguoi nb-anh-vom"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></figure>` : ''}
                      <p class="nb-vai">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</p>
                      <h3 class="nb-ten-nho">${p.full || p.short}</h3>
                      ${chaMe ? html`<p class="nb-con-ong-ba">Con ${chaMe}</p>` : ''}
                    </article>
                  `;
                })}
              </div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'thoi-gian',
      label: 'Thời gian & Địa điểm',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const events = ctx.events || [];
        return html`
          <div class="nb-mang-sang nb-nen-nhe">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">THỜI GIAN &amp; ĐỊA ĐIỂM</p>
              <h2 class="nb-tieu-de-sang nb-r">Các buổi lễ trọng đại</h2>
              <div class="nb-su-kien-luoi">
                ${events.map((e, i) => {
                  const p = parts(e.date || ctx.date);
                  const gio = gioCua(e.date || ctx.date);
                  const addr = motDong(e.address || '');
                  const map = addr ? mapUrl(addr) : '';
                  return html`
                    <article class="nb-the nb-su-kien nb-r ${i % 2 === 0 ? 'nb-rv-left' : 'nb-rv-right'}">
                      <p class="nb-buoi-nhan">${e.title || 'Lễ thành hôn'}</p>
                      ${p ? html`<p class="nb-buoi-ngay"><strong>${p.d}</strong> tháng ${p.mo}, ${p.y}</p>` : ''}
                      ${gio ? html`<p class="nb-buoi-gio">${p?.weekday ? `${p.weekday} · ` : ''}${gio}</p>` : ''}
                      ${e.lunar ? html`<p class="nb-buoi-am">${e.lunar}</p>` : ''}
                      ${e.venue ? html`<p class="nb-buoi-noi">${e.venue}</p>` : ''}
                      ${addr ? html`<p class="nb-buoi-dc">${addr}</p>` : ''}
                      ${map ? html`<a class="nb-nut-vien" href="${map}" target="_blank" rel="noopener noreferrer">Chỉ đường</a>` : ''}
                    </article>
                  `;
                })}
              </div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'lich-ngay',
      label: 'Lịch ngày cưới',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="nb-mang-sang">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">ĐẾM NGƯỢC</p>
              <h2 class="nb-tieu-de-sang nb-r">Ghi nhớ ngày chung đôi</h2>
              <div class="nb-lich-luoi">
                <div class="nb-the nb-r nb-rv-zoom">${calendar(ctx)}</div>
                <div class="nb-the nb-r nb-rv-zoom">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
              </div>
            </div>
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
          <div class="nb-mang-sang nb-nen-nhe">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">KHOẢNH KHẮC</p>
              <h2 class="nb-tieu-de-sang nb-r">Album ảnh cưới</h2>
              <div class="nb-show nb-the nb-r nb-rv-zoom" data-nb-show>
                ${pics.map((src, idx) => html`<img src="${src}" alt="Ảnh kỷ niệm ${idx + 1}" class="${idx === 0 ? 'on' : ''}" loading="lazy" />`)}
              </div>
              ${pics.length > 1 ? html`
                <div class="nb-thumbs nb-r" data-nb-thumbs>
                  ${pics.map((src, idx) => html`
                    <button type="button" class="nb-thumb${idx === 0 ? ' on' : ''}" data-idx="${idx}" aria-label="Xem ảnh ${idx + 1}">
                      <img src="${src}" alt="" loading="lazy" />
                    </button>`)}
                </div>` : ''}
              <p class="nb-hint nb-r">Chạm vào ảnh để xem toàn màn hình</p>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const show = el.querySelector('[data-nb-show]');
        const thumbs = el.querySelector('[data-nb-thumbs]');
        if (!show) return;
        const imgs = [...show.querySelectorAll('img')];
        const btns = [...(thumbs?.querySelectorAll('.nb-thumb') || [])];
        if (imgs.length < 2) return;

        let cur = 0;
        let auto = null;
        const go = (i) => {
          cur = (i + imgs.length) % imgs.length;
          imgs.forEach((im, k) => im.classList.toggle('on', k === cur));
          btns.forEach((b, k) => b.classList.toggle('on', k === cur));
        };
        const restart = () => {
          clearInterval(auto);
          if (!ctx.reduced) auto = setInterval(() => go(cur + 1), 4500);
        };
        btns.forEach((b, i) => b.addEventListener('click', (e) => {
          e.stopPropagation();
          go(i);
          restart();
        }));
        restart();
        ctx.on('motion', ({ motion }) => {
          if (motion === 'lite') clearInterval(auto);
          else restart();
        });
      },
    },

    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render(ctx) {
        return html`
          <div class="nb-mang-sang">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">HỒI ÂM</p>
              <h2 class="nb-tieu-de-sang nb-r">Xác nhận tham dự</h2>
              <div class="nb-the nb-form-hop nb-r nb-rv-zoom">
                <p class="nb-form-dan">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.'}</p>
                ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
              </div>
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
          <div class="nb-mang-sang nb-nen-nhe">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">CHIA VUI</p>
              <h2 class="nb-tieu-de-sang nb-r">Mừng cưới</h2>
              ${t.giftLead ? html`<p class="nb-doan-sang nb-r">${t.giftLead}</p>` : ''}
              <button type="button" class="nb-hop-qua" data-nb-gift-btn aria-label="Mở hộp quà mừng" aria-expanded="false">
                <i class="nb-hop-nap"></i>
                <i class="nb-hop-than"></i>
              </button>
              <p class="nb-hint" data-nb-gift-hint>Chạm vào hộp quà để mở</p>
              <div class="nb-mung-luoi" data-nb-accs hidden>
                ${accounts.map((acc) => {
                  const qr = qrUrl(acc, noiDung.trim());
                  return html`
                    <article class="nb-the nb-tai-khoan">
                      ${acc.who ? html`<p class="nb-vai">${acc.who}</p>` : ''}
                      ${qr ? html`<img class="nb-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                      ${acc.bank ? html`<p class="nb-ngan-hang">${acc.bank}</p>` : ''}
                      ${acc.number ? html`<p class="nb-so-tk">${acc.number}</p>` : ''}
                      ${acc.name ? html`<p class="nb-chu-tk">${acc.name}</p>` : ''}
                      ${acc.number ? html`<button type="button" class="nb-nut-vien" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                    </article>
                  `;
                })}
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const btn = el.querySelector('[data-nb-gift-btn]');
        const hint = el.querySelector('[data-nb-gift-hint]');
        const accs = el.querySelector('[data-nb-accs]');
        if (!btn || !accs) return;
        btn.addEventListener('click', () => {
          if (btn.classList.contains('open')) return;
          btn.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          if (hint) hint.hidden = true;
          const r = btn.getBoundingClientRect();
          burst(ctx, r.left + r.width / 2, r.top + 30, { colors: MAU_TRAC, count: 32, size: 9, spread: 170 });
          setTimeout(() => { accs.hidden = false; accs.classList.add('on'); }, ctx.reduced ? 0 : 420);
        });
      },
    },

    {
      id: 'loi-chuc',
      label: 'Sổ lời chúc',
      provides: ['guestbook'],
      render(ctx) {
        return html`
          <div class="nb-mang-sang">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">LỜI CHÚC PHÚC</p>
              <h2 class="nb-tieu-de-sang nb-r">Sổ lời chúc</h2>
              <div class="nb-the nb-form-hop nb-r">
                ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
                <div class="nb-ds-chuc">${wishList(ctx)}</div>
              </div>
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
        const thanks = anh.thanks || anh.hero || '';
        const { names: n, texts: t } = ctx;
        const loi = t.thanksCustom || 'Trân trọng cảm ơn quý khách đã dành thời gian chung vui và gửi lời chúc phúc tới chúng mình.';
        return html`
          <div class="nb-mang-dam nb-ket" data-nb-finale>
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-chia-doi">
                <div class="nb-cot-anh">
                  ${thanks ? html`<figure class="nb-anh-khung nb-anh-ken nb-r nb-rv-zoom"><img src="${thanks}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
                </div>
                <div class="nb-cot-chu">
                  <p class="nb-nhan-dam nb-r">TRÂN TRỌNG CẢM ƠN</p>
                  <h2 class="nb-script nb-shine nb-r">Cảm ơn</h2>
                  <p class="nb-doan-dam nb-r">${loi}</p>
                  <p class="nb-ky-ten nb-shine nb-r">${n.first} &amp; ${n.second}</p>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const wrap = el.querySelector('[data-nb-finale]');
        if (!wrap || ctx.reduced) return;
        let fwTimer = null;
        const fire = () => {
          if (document.hidden) return;
          const r = wrap.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const x = r.left + r.width * (0.2 + Math.random() * 0.6);
          const y = Math.max(40, r.top + 40) + Math.random() * Math.min(200, Math.max(80, r.height * 0.45));
          burst(ctx, x, y, { colors: MAU_TRAC, count: 20, size: 7, spread: 130 });
        };
        if (typeof IntersectionObserver === 'function') {
          new IntersectionObserver((es) => {
            clearInterval(fwTimer);
            if (es[0].isIntersecting && !ctx.reduced) {
              fire();
              fwTimer = setInterval(fire, 1500);
            }
          }, { threshold: 0.25 }).observe(wrap);
        }
        wrap.addEventListener('click', (e) => {
          burst(ctx, e.clientX, e.clientY, { colors: MAU_TRAC, count: 26, size: 8, spread: 150 });
        });
      },
    },
  ],
});

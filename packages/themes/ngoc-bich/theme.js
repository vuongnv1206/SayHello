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
  noiCanh,
  mapUrl,
  qrUrl,
  parts,
} from '@sayhello/engine';

const HOA_GOC = raw(`<svg class="nb-hoa" viewBox="0 0 180 180" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity=".62">
    <path d="M18 112c10-26 30-42 54-48-8 22-22 38-54 48Z"/>
    <path d="M46 138c14-18 32-28 54-30-12 18-30 28-54 30Z"/>
    <path d="M68 68c-12-18-8-38 10-46 18 8 22 28 10 46"/>
    <path d="M88 80c18-10 38-4 44 14-10 16-30 20-44 6"/>
    <circle cx="82" cy="76" r="14"/>
    <path d="M74 74c5-6 11-6 16 0M76 81c4 4 8 4 12 0"/>
    <path d="M12 152c26-18 52-24 84-20M22 86c16-4 30-14 40-26"/>
  </g>
</svg>`);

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
  return { hero, groom, bride, thanks, album: album.length ? album : (ctx.album || []).slice(0, 4) };
}

function giaDinh(ctx, vai) {
  const ben = (x) => String(x?.side || '').normalize('NFC');
  if (ctx.families.some((x) => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find((x) => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  const thuTu = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return ctx.families[thuTu.indexOf(vai)] || null;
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
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'split' },
  voice: 'trang-trong',
  themeColor: '#0E6E72',
  fonts:
    'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Bố cục chia đôi hiện đại, khung viền mảnh vát góc, hoa nét trắng và tiêu đề viết tay mềm mại.',
  gateMs: 450,
  moment: {
    id: 'mo-khung-ngoc-bich',
    verb: 'unveil',
    verbLabel: 'Mở khung đôi thanh lịch',
    trigger: 'click',
    durationMs: 450,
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
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-bia-luoi">
                <div class="nb-bia-chu">
                  <p class="nb-kicker">${t.moiCuoi || 'Thiệp mời cưới'}</p>
                  <h1 class="nb-ten-bia">
                    <span>${n.first}</span>
                    <i class="nb-va">&amp;</i>
                    <span>${n.second}</span>
                  </h1>
                  ${dp ? html`<p class="nb-ngay-bia">${dp.weekday} · ${dp.d}.${dp.mo}.${dp.y}</p>` : ''}
                  ${main?.lunar ? html`<p class="nb-am-bia">${main.lunar}</p>` : ''}
                  <p class="nb-khach-bia">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                  ${main?.venue || city ? html`<p class="nb-noi-bia">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                  <div class="nb-hanh-dong">
                    <button type="button" class="nb-nut-trang" data-open>Mở thiệp</button>
                  </div>
                </div>
                ${anh.hero
                  ? html`<figure class="nb-bia-anh"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>`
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

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          const dich = document.querySelector('.theme-ngoc-bich #mo-man .nb-anh-mo-man');
          const nguon = bia.querySelector('.nb-bia-anh');
          const anList = [bia.querySelector('.nb-bia-chu')].filter(Boolean);
          if (dich && nguon) {
            noiCanh(bia, nguon, dich, { tre: 60, lau: 380, an: anList });
          }
          setTimeout(() => ctx.open(), 440);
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
                    ? html`<figure class="nb-anh-mo-man"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>`
                    : ''}
                </div>
                <div class="nb-cot-chu">
                  <p class="nb-nhan-dam cl-r">${t.ceremony || 'Lễ thành hôn'}</p>
                  <h2 class="nb-script nb-r">Lời chào</h2>
                  <p class="nb-doan-dam nb-r">
                    Chúng con xin gửi lời chào và lời cảm ơn chân thành đến gia đình cùng những người thân yêu đã luôn đồng hành trong ngày vui của <strong>${n.first} &amp; ${n.second}</strong>.
                  </p>
                  ${dp ? html`<p class="nb-ngay-dam nb-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
                  ${main?.lunar ? html`<p class="nb-am-dam nb-r">${main.lunar}</p>` : ''}
                  ${main?.venue || city ? html`<p class="nb-noi-dam nb-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#ffffff', '#e6c989', '#9de2df'], count: 14, size: 0.95 });
        reveal(ctx, '.theme-ngoc-bich .sh-scene .nb-r', { step: 90 });
        perform(ctx, '.theme-ngoc-bich', { colors: ['#0E6E72', '#D8B36A', '#ffffff'] });
        hoverFx(ctx, '.theme-ngoc-bich .sh-scene .nb-the', { tilt: 4 });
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
                  <h2 class="nb-script nb-r">${greeting}</h2>
                  <p class="nb-doan-dam nb-r">
                    Chúng mình đã từng là hai người xa lạ, đi trên hai hành trình khác nhau. Cho đến một ngày, chúng mình gặp nhau và từ đó, câu chuyện mang tên “Chúng ta” bắt đầu.
                  </p>
                  ${note}
                </div>
                <div class="nb-cot-anh">
                  ${anhPhai
                    ? html`<figure class="nb-anh-khung nb-r"><img src="${anhPhai}" alt="Câu chuyện tình yêu" loading="lazy" /></figure>`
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
                      <article class="nb-the nb-nha nb-r">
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
                ${order.map((vai) => {
                  const p = ctx.data[vai] || {};
                  const src = vai === 'groom' ? anh.groom : anh.bride;
                  const f = giaDinh(ctx, vai);
                  const chaMe = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
                  return html`
                    <article class="nb-the nb-nguoi nb-r">
                      ${src ? html`<figure class="nb-anh-nguoi"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></figure>` : ''}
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
                ${events.map((e) => {
                  const p = parts(e.date || ctx.date);
                  const gio = gioCua(e.date || ctx.date);
                  const addr = motDong(e.address || '');
                  const map = addr ? mapUrl(addr) : '';
                  return html`
                    <article class="nb-the nb-su-kien nb-r">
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
                <div class="nb-the nb-r">${calendar(ctx)}</div>
                <div class="nb-the nb-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
              <div class="nb-album-luoi">
                ${pics.map((src, idx) => html`
                  <figure class="nb-the nb-album-o nb-r">
                    <img src="${src}" alt="Ảnh kỷ niệm ${idx + 1}" loading="lazy" />
                  </figure>
                `)}
              </div>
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
          <div class="nb-mang-sang">
            <div class="nb-noi-dung">
              <p class="nb-nhan-sang nb-r">HỒI ÂM</p>
              <h2 class="nb-tieu-de-sang nb-r">Xác nhận tham dự</h2>
              <div class="nb-the nb-form-hop nb-r">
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
              <div class="nb-mung-luoi">
                ${accounts.map((acc) => {
                  const qr = qrUrl(acc, noiDung.trim());
                  return html`
                    <article class="nb-the nb-tai-khoan nb-r">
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
          <div class="nb-mang-dam">
            <div class="nb-khung-vat">
              ${HOA_GOC}
              <div class="nb-chia-doi">
                <div class="nb-cot-anh">
                  ${thanks ? html`<figure class="nb-anh-khung nb-r"><img src="${thanks}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
                </div>
                <div class="nb-cot-chu">
                  <p class="nb-nhan-dam nb-r">TRÂN TRỌNG CẢM ƠN</p>
                  <h2 class="nb-script nb-r">Cảm ơn</h2>
                  <p class="nb-doan-dam nb-r">${loi}</p>
                  <p class="nb-ky-ten nb-r">${n.first} &amp; ${n.second}</p>
                </div>
              </div>
            </div>
          </div>
        `;
      },
    },
  ],
});

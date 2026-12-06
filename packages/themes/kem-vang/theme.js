import {
  defineTheme,
  html,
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
  swatch: [c.bg, c.accent],
  themeColor: c.bg,
  vars: {
    '--sh-bg': c.bg,
    '--sh-surface': '#ffffff',
    '--sh-panel': '#ffffff',
    '--sh-ink': c.ink,
    '--sh-accent': c.accent,
    '--sh-accent-ink': '#ffffff',
    '--sh-foil': c.gold,
    '--sh-soft': c.soft,
    '--sh-font-display': "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
    '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--kv-bg': c.bg,
    '--kv-ink': c.ink,
    '--kv-muted': c.muted,
    '--kv-accent': c.accent,
    '--kv-gold': c.gold,
    '--kv-deep': c.deep,
  },
});

export default defineTheme({
  id: 'kem-vang',
  name: 'Kem Vàng Cổ Điển',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'folio' },
  voice: 'trang-trong',
  themeColor: '#FAF4E8',
  fonts:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Khung vòm vàng cổ điển trên nền kem ngà ấm, trục thời gian dọc và typography tạp chí.',
  gateMs: 450,
  moment: {
    id: 'mo-vom-kem-vang',
    verb: 'unfold',
    verbLabel: 'Mở thiệp khung vòm',
    trigger: 'click',
    durationMs: 450,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'canh', colors: ['#d8b36a', '#fff6df', '#9e7428'] },
  features: {
    when: 'required',
    where: 'required',
    rsvp: 'required',
    map: 'optional',
    album: 'optional',
    gift: 'optional',
    guestbook: 'optional',
    countdown: 'optional',
    story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh bìa khung vòm' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh lời cảm ơn' },
      album: { aspect: '3:4', max: 8, label: 'Album ảnh cưới' },
    },
  },
  topics: [
    chuDe('kem-vang', 'Kem Vàng Cổ Điển', 'Nền kem ngà ấm, viền vàng đồng và chữ nâu sẫm.', {
      bg: '#FAF4E8',
      ink: '#2D2212',
      muted: '#5D482A',
      accent: '#7A5619',
      gold: '#C49A45',
      deep: '#4A3413',
      soft: 'rgba(122, 86, 25, .22)',
    }),
    chuDe('vang-sam', 'Sâm-panh & Ô-liu', 'Nền sâm-panh nhạt, điểm nhấn xanh ô-liu trầm.', {
      bg: '#F7F5EE',
      ink: '#1F2B1D',
      muted: '#475743',
      accent: '#465F3B',
      gold: '#BDA05A',
      deep: '#2F4028',
      soft: 'rgba(70, 95, 59, .22)',
    }),
    chuDe('hong-phan', 'Hồng Phấn & Vàng Nhạt', 'Nền phấn hồng dịu, nét vàng thanh lịch.', {
      bg: '#FBF2F3',
      ink: '#351D22',
      muted: '#663E46',
      accent: '#8C4452',
      gold: '#C9A159',
      deep: '#5C2933',
      soft: 'rgba(140, 68, 82, .22)',
    }),
  ],

  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn nhất đối với hai gia đình.',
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
          <div class="kv-bia" data-kv-bia>
            <div class="kv-bia-khung">
              <div class="kv-bia-noi">
                <p class="kv-kicker">${t.moiCuoi || 'Thiệp mời cưới'}</p>
                <h1 class="kv-ten-bia">${n.first} <span>&amp;</span> ${n.second}</h1>
                ${anh.hero ? html`<figure class="kv-vom-bia"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
                ${dp ? html`<p class="kv-ngay-bia">${dp.weekday} · ${dp.d} tháng ${dp.mo}, ${dp.y}</p>` : ''}
                ${main?.lunar ? html`<p class="kv-am-bia">${main.lunar}</p>` : ''}
                <p class="kv-khach-bia">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                ${main?.venue || city ? html`<p class="kv-noi-bia">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                <div class="kv-hanh-dong">
                  <button type="button" class="kv-nut" data-open>Mở thiệp</button>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-kv-bia]');
        const btn = el.querySelector('[data-open]');
        parallax(ctx, bia);
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          const dich = document.querySelector('.theme-kem-vang #mo-man .kv-vom-lon');
          const nguon = bia.querySelector('.kv-vom-bia');
          if (dich && nguon) {
            noiCanh(bia, nguon, dich, { tre: 60, lau: 380, an: [bia.querySelector('.kv-hanh-dong')].filter(Boolean) });
          }
          setTimeout(() => ctx.open(), 440);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Mở màn',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="kv-mang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">${t.ceremony || 'Lễ thành hôn'}</p>
              <h1 class="kv-ten-chinh kv-r">${n.first} <span>&amp;</span> ${n.second}</h1>
              ${dp ? html`<p class="kv-ngay-lon kv-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
              ${main?.lunar ? html`<p class="kv-am-mo kv-r">${main.lunar}</p>` : ''}
              ${main?.venue || city ? html`<p class="kv-noi-mo kv-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              ${anh.hero ? html`<figure class="kv-vom-lon"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'canh', colors: ['#d8b36a', '#fff6df', '#9e7428'], count: 14, size: 0.95 });
        reveal(ctx, '.theme-kem-vang .sh-scene .kv-r', { step: 90 });
        perform(ctx, '.theme-kem-vang', { colors: ['#7A5619', '#C49A45', '#ffffff'] });
        hoverFx(ctx, '.theme-kem-vang .sh-scene .kv-the', { tilt: 4 });
      },
    },

    {
      id: 'loi-moi',
      label: 'Lời mời',
      render(ctx) {
        const fams = ctx.families || [];
        const greeting = ctx.group?.greeting || (ctx.kind === 'bao-hy' ? 'Trân trọng báo tin hỷ' : 'Trân trọng báo tin & kính mời');
        const note = ctx.group?.note ? html`<p class="kv-ghi-chu kv-r">${ctx.group.note}</p>` : '';
        return html`
          <div class="kv-mang kv-trang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">HAI GIA ĐÌNH</p>
              <h2 class="kv-tieu-de kv-r">${greeting}</h2>
              ${note}
              ${fams.length
                ? html`<div class="kv-hai-ho">
                  ${fams.map((f, i) => html`
                    <article class="kv-the kv-nha kv-r">
                      <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
                      ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                      ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                      ${f.address ? html`<p class="kv-dia-chi">${br(f.address)}</p>` : ''}
                    </article>
                  `)}
                </div>`
                : ''}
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
        const order = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="kv-mang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">NHÂN VẬT CHÍNH</p>
              <h2 class="kv-tieu-de kv-r">Chú rể &amp; Cô dâu</h2>
              <div class="kv-doi-luoi">
                ${order.map((vai) => {
                  const p = ctx.data[vai] || {};
                  const src = vai === 'groom' ? anh.groom : anh.bride;
                  const f = giaDinh(ctx, vai);
                  const chaMe = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
                  return html`
                    <article class="kv-the kv-nguoi kv-r">
                      ${src ? html`<figure class="kv-vom-nho"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></figure>` : ''}
                      <p class="kv-vai">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</p>
                      <h3 class="kv-ten-nho">${p.full || p.short}</h3>
                      ${chaMe ? html`<p class="kv-con-ong-ba">Con ${chaMe}</p>` : ''}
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
          <div class="kv-mang kv-dam">
            <div class="kv-khung">
              <p class="kv-kicker kv-kicker-sang kv-r">CHƯƠNG TRÌNH HÔN LỄ</p>
              <h2 class="kv-tieu-de kv-tieu-de-sang kv-r">Thời gian &amp; Địa điểm</h2>
              <div class="kv-truc-le">
                ${events.map((e) => {
                  const p = parts(e.date || ctx.date);
                  const gio = gioCua(e.date || ctx.date);
                  const addr = motDong(e.address || '');
                  const map = addr ? mapUrl(addr) : '';
                  return html`
                    <article class="kv-buoi-dong kv-r">
                      <span class="kv-cham" aria-hidden="true"></span>
                      <div class="kv-the-dam">
                        <p class="kv-buoi-nhan">${e.title || 'Lễ thành hôn'}</p>
                        ${p ? html`<p class="kv-buoi-ngay">${p.weekday ? `${p.weekday}, ` : ''}${p.d} tháng ${p.mo}, ${p.y}${gio ? ` · ${gio}` : ''}</p>` : ''}
                        ${e.lunar ? html`<p class="kv-buoi-am">${e.lunar}</p>` : ''}
                        ${e.venue ? html`<p class="kv-buoi-noi">${e.venue}</p>` : ''}
                        ${addr ? html`<p class="kv-buoi-dc">${addr}</p>` : ''}
                        ${map ? html`<a class="kv-nut-vang" href="${map}" target="_blank" rel="noopener noreferrer">Chỉ đường</a>` : ''}
                      </div>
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
          <div class="kv-mang kv-trang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">ĐẾM NGƯỢC</p>
              <h2 class="kv-tieu-de kv-r">Ghi nhớ ngày chung đôi</h2>
              <div class="kv-lich-luoi">
                <div class="kv-the kv-r">${calendar(ctx)}</div>
                <div class="kv-the kv-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="kv-mang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">KHOẢNH KHẮC</p>
              <h2 class="kv-tieu-de kv-r">Album ảnh cưới</h2>
              <div class="kv-album-luoi">
                ${pics.map((src, idx) => html`
                  <figure class="kv-the kv-album-o kv-r">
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
          <div class="kv-mang kv-trang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">HỒI ÂM</p>
              <h2 class="kv-tieu-de kv-r">Xác nhận tham dự</h2>
              <div class="kv-the kv-form-hop kv-r">
                <p class="kv-form-dan">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.'}</p>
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
          <div class="kv-mang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">CHIA VUI</p>
              <h2 class="kv-tieu-de kv-r">Mừng cưới</h2>
              ${t.giftLead ? html`<p class="kv-doan kv-r">${t.giftLead}</p>` : ''}
              <div class="kv-mung-luoi">
                ${accounts.map((acc) => {
                  const qr = qrUrl(acc, noiDung.trim());
                  return html`
                    <article class="kv-the kv-tai-khoan kv-r">
                      ${acc.who ? html`<p class="kv-vai">${acc.who}</p>` : ''}
                      ${qr ? html`<img class="kv-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                      ${acc.bank ? html`<p class="kv-ngan-hang">${acc.bank}</p>` : ''}
                      ${acc.number ? html`<p class="kv-so-tk">${acc.number}</p>` : ''}
                      ${acc.name ? html`<p class="kv-chu-tk">${acc.name}</p>` : ''}
                      ${acc.number ? html`<button type="button" class="kv-nut-phu" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="kv-mang kv-trang">
            <div class="kv-khung">
              <p class="kv-kicker kv-r">LỜI CHÚC PHÚC</p>
              <h2 class="kv-tieu-de kv-r">Sổ lời chúc</h2>
              <div class="kv-the kv-form-hop kv-r">
                ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
                <div class="kv-ds-chuc">${wishList(ctx)}</div>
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
        const loi = t.thanksCustom || 'Trân trọng cảm ơn quý khách đã đến chung vui và chúc phúc cho ngày trọng đại của chúng mình.';
        return html`
          <div class="kv-mang kv-dam">
            <div class="kv-khung kv-cam-on">
              ${thanks ? html`<figure class="kv-vom-nho kv-cam-on-anh kv-r"><img src="${thanks}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
              <p class="kv-kicker kv-kicker-sang kv-r">TRÂN TRỌNG CẢM ƠN</p>
              <h2 class="kv-tieu-de kv-tieu-de-sang kv-r">${loi}</h2>
              <p class="kv-ky-ten kv-r">${n.first} &amp; ${n.second}</p>
            </div>
          </div>
        `;
      },
    },
  ],
});

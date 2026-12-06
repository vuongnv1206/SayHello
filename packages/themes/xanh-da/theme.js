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
  swatch: ['#FFFFFF', c.accent],
  themeColor: '#FFFFFF',
  vars: {
    '--sh-bg': c.tint,
    '--sh-surface': '#ffffff',
    '--sh-panel': '#ffffff',
    '--sh-ink': c.ink,
    '--sh-accent': c.accent,
    '--sh-accent-ink': '#ffffff',
    '--sh-foil': c.accent,
    '--sh-soft': c.soft,
    '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
    '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--xd-tint': c.tint,
    '--xd-ink': c.ink,
    '--xd-muted': c.muted,
    '--xd-accent': c.accent,
    '--xd-deep': c.deep,
  },
});

export default defineTheme({
  id: 'xanh-da',
  name: 'Trắng & Xanh Đá',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'lookbook' },
  voice: 'than-mat',
  themeColor: '#FFFFFF',
  fonts:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Phong cách studio tối giản: nền trắng sứ phối xanh đá, đường nét mảnh và ảnh chữ nhật sắc nét.',
  gateMs: 450,
  moment: {
    id: 'mo-trang-xanh-da',
    verb: 'slide',
    verbLabel: 'Mở thiệp tối giản',
    trigger: 'click',
    durationMs: 450,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'sao', colors: ['#375063', '#8ca4b5', '#d9e3ea'] },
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
      hero: { aspect: '3:4', label: 'Ảnh bìa studio' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh lời cảm ơn' },
      album: { aspect: '3:4', max: 8, label: 'Album ảnh cưới' },
    },
  },
  topics: [
    chuDe('xanh-da', 'Trắng & Xanh Đá', 'Trắng sứ tinh khôi phối xanh đá thanh lịch.', {
      tint: '#F2F5F7',
      ink: '#17232C',
      muted: '#425666',
      accent: '#355066',
      deep: '#213545',
      soft: 'rgba(53, 80, 102, .2)',
    }),
    chuDe('xam-bac', 'Trắng & Xám Than', 'Đơn sắc tối giản chuẩn tạp chí studio.', {
      tint: '#F4F4F5',
      ink: '#18181B',
      muted: '#484850',
      accent: '#30343B',
      deep: '#1F2227',
      soft: 'rgba(48, 52, 59, .2)',
    }),
    chuDe('reu-nhat', 'Trắng & Rêu Nhạt', 'Trắng kem dịu phối xanh rêu nhạt nhẹ nhàng.', {
      tint: '#F2F5F2',
      ink: '#1B2820',
      muted: '#425649',
      accent: '#3B5C47',
      deep: '#263D2E',
      soft: 'rgba(59, 92, 71, .2)',
    }),
  ],

  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của bạn là món quà trân quý nhất trong ngày vui của chúng mình.',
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
          <div class="xd-bia" data-xd-bia>
            <div class="xd-bia-hop">
              <div class="xd-bia-dau">
                <p class="xd-kicker">${t.moiCuoi || 'Thiệp mời cưới'}</p>
                <h1 class="xd-ten-bia">${n.first} <span>&amp;</span> ${n.second}</h1>
                <div class="xd-ke" aria-hidden="true"></div>
              </div>
              ${anh.hero ? html`<figure class="xd-bia-anh"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
              <div class="xd-bia-chan">
                ${dp ? html`<p class="xd-ngay-bia">${dp.weekday} · ${dp.d}.${dp.mo}.${dp.y}</p>` : ''}
                ${main?.lunar ? html`<p class="xd-am-bia">${main.lunar}</p>` : ''}
                <p class="xd-khach-bia">${t.inviteKicker || 'Trân trọng kính mời'} <strong>${ctx.guest('Quý khách')}</strong></p>
                ${main?.venue || city ? html`<p class="xd-noi-bia">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
                <div class="xd-hanh-dong">
                  <button type="button" class="xd-nut" data-open>Mở thiệp</button>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-xd-bia]');
        const btn = el.querySelector('[data-open]');
        parallax(ctx, bia);
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });

        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          const dich = document.querySelector('.theme-xanh-da #mo-man .xd-anh-mo-man');
          const nguon = bia.querySelector('.xd-bia-anh');
          if (dich && nguon) {
            noiCanh(bia, nguon, dich, { tre: 60, lau: 380, an: [bia.querySelector('.xd-bia-chan')].filter(Boolean) });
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
          <div class="xd-mang">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">${t.ceremony || 'Lễ thành hôn'}</p>
              <h1 class="xd-ten-chinh xd-r">${n.first} <span>&amp;</span> ${n.second}</h1>
              ${dp ? html`<p class="xd-ngay-lon xd-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
              ${main?.lunar ? html`<p class="xd-am-mo xd-r">${main.lunar}</p>` : ''}
              ${main?.venue || city ? html`<p class="xd-noi-mo xd-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              ${anh.hero ? html`<figure class="xd-anh-mo-man"><img src="${anh.hero}" alt="${n.first} và ${n.second}" /></figure>` : ''}
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'bot', colors: ['#8ca4b5', '#d9e3ea', '#355066'], count: 12, size: 0.9 });
        reveal(ctx, '.theme-xanh-da .sh-scene .xd-r', { step: 90 });
        perform(ctx, '.theme-xanh-da', { colors: ['#355066', '#8ca4b5', '#ffffff'] });
        hoverFx(ctx, '.theme-xanh-da .sh-scene .xd-the', { tilt: 4 });
      },
    },

    {
      id: 'loi-moi',
      label: 'Lời mời',
      render(ctx) {
        const fams = ctx.families || [];
        const greeting = ctx.group?.greeting || (ctx.kind === 'bao-hy' ? 'Trân trọng báo tin hỷ' : 'Trân trọng báo tin & kính mời');
        const note = ctx.group?.note ? html`<p class="xd-ghi-chu xd-r">${ctx.group.note}</p>` : '';
        return html`
          <div class="xd-mang xd-xam">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">HAI GIA ĐÌNH</p>
              <h2 class="xd-tieu-de xd-r">${greeting}</h2>
              ${note}
              ${fams.length
                ? html`<div class="xd-hai-ho">
                  ${fams.map((f, i) => html`
                    <article class="xd-the xd-nha xd-r">
                      <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
                      ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                      ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                      ${f.address ? html`<p class="xd-dia-chi">${br(f.address)}</p>` : ''}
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
          <div class="xd-mang">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">NHÂN VẬT CHÍNH</p>
              <h2 class="xd-tieu-de xd-r">Chú rể &amp; Cô dâu</h2>
              <div class="xd-doi-luoi">
                ${order.map((vai) => {
                  const p = ctx.data[vai] || {};
                  const src = vai === 'groom' ? anh.groom : anh.bride;
                  const f = giaDinh(ctx, vai);
                  const chaMe = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
                  return html`
                    <article class="xd-the xd-nguoi xd-r">
                      ${src ? html`<figure class="xd-anh-nho"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></figure>` : ''}
                      <p class="xd-vai">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</p>
                      <h3 class="xd-ten-nho">${p.full || p.short}</h3>
                      ${chaMe ? html`<p class="xd-con-ong-ba">Con ${chaMe}</p>` : ''}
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
          <div class="xd-mang xd-dam">
            <div class="xd-khung">
              <p class="xd-kicker xd-kicker-sang xd-r">CHƯƠNG TRÌNH HÔN LỄ</p>
              <h2 class="xd-tieu-de xd-tieu-de-sang xd-r">Thời gian &amp; Địa điểm</h2>
              <div class="xd-su-kien-luoi">
                ${events.map((e) => {
                  const p = parts(e.date || ctx.date);
                  const gio = gioCua(e.date || ctx.date);
                  const addr = motDong(e.address || '');
                  const map = addr ? mapUrl(addr) : '';
                  return html`
                    <article class="xd-the-dam xd-r">
                      <p class="xd-buoi-nhan">${e.title || 'Lễ thành hôn'}</p>
                      ${p ? html`<p class="xd-buoi-ngay"><strong>${p.d}</strong> tháng ${p.mo}, ${p.y}</p>` : ''}
                      ${gio ? html`<p class="xd-buoi-gio">${p?.weekday ? `${p.weekday} · ` : ''}${gio}</p>` : ''}
                      ${e.lunar ? html`<p class="xd-buoi-am">${e.lunar}</p>` : ''}
                      ${e.venue ? html`<p class="xd-buoi-noi">${e.venue}</p>` : ''}
                      ${addr ? html`<p class="xd-buoi-dc">${addr}</p>` : ''}
                      ${map ? html`<a class="xd-nut-sang" href="${map}" target="_blank" rel="noopener noreferrer">Chỉ đường</a>` : ''}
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
          <div class="xd-mang xd-xam">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">ĐẾM NGƯỢC</p>
              <h2 class="xd-tieu-de xd-r">Ghi nhớ ngày chung đôi</h2>
              <div class="xd-lich-luoi">
                <div class="xd-the xd-r">${calendar(ctx)}</div>
                <div class="xd-the xd-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="xd-mang">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">KHOẢNH KHẮC</p>
              <h2 class="xd-tieu-de xd-r">Album ảnh cưới</h2>
              <div class="xd-album-luoi">
                ${pics.map((src, idx) => html`
                  <figure class="xd-the xd-album-o xd-r">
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
          <div class="xd-mang xd-xam">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">HỒI ÂM</p>
              <h2 class="xd-tieu-de xd-r">Xác nhận tham dự</h2>
              <div class="xd-the xd-form-hop xd-r">
                <p class="xd-form-dan">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.'}</p>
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
          <div class="xd-mang">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">CHIA VUI</p>
              <h2 class="xd-tieu-de xd-r">Mừng cưới</h2>
              ${t.giftLead ? html`<p class="xd-doan xd-r">${t.giftLead}</p>` : ''}
              <div class="xd-mung-luoi">
                ${accounts.map((acc) => {
                  const qr = qrUrl(acc, noiDung.trim());
                  return html`
                    <article class="xd-the xd-tai-khoan xd-r">
                      ${acc.who ? html`<p class="xd-vai">${acc.who}</p>` : ''}
                      ${qr ? html`<img class="xd-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                      ${acc.bank ? html`<p class="xd-ngan-hang">${acc.bank}</p>` : ''}
                      ${acc.number ? html`<p class="xd-so-tk">${acc.number}</p>` : ''}
                      ${acc.name ? html`<p class="xd-chu-tk">${acc.name}</p>` : ''}
                      ${acc.number ? html`<button type="button" class="xd-nut-vien" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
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
          <div class="xd-mang xd-xam">
            <div class="xd-khung">
              <p class="xd-kicker xd-r">LỜI CHÚC PHÚC</p>
              <h2 class="xd-tieu-de xd-r">Sổ lời chúc</h2>
              <div class="xd-the xd-form-hop xd-r">
                ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
                <div class="xd-ds-chuc">${wishList(ctx)}</div>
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
          <div class="xd-mang xd-dam">
            <div class="xd-khung xd-cam-on">
              ${thanks ? html`<figure class="xd-anh-nho xd-cam-on-anh xd-r"><img src="${thanks}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
              <p class="xd-kicker xd-kicker-sang xd-r">TRÂN TRỌNG CẢM ƠN</p>
              <h2 class="xd-tieu-de xd-tieu-de-sang xd-r">${loi}</h2>
              <p class="xd-ky-ten xd-r">${n.first} &amp; ${n.second}</p>
            </div>
          </div>
        `;
      },
    },
  ],
});

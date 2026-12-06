import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, dragOpen, parallax, mapUrl, qrUrl, parts,
} from '@sayhello/engine';

const MAU_TRAC = {
  'do-tham': ['#f3d27a', '#fff1c4', '#e8a33d'],
  'kem-vang': ['#d7a94a', '#fff3d6', '#e9c77f'],
  'xanh-ngoc': ['#f0d58a', '#cfeee9', '#ffffff'],
};

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = (p) => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};

// đèn lồng treo, dây dài hơn thân để đung đưa như treo trên mái
const DEN = (cls) => html`<span class="hd-den ${cls}" aria-hidden="true"><i class="hd-den-day"></i><i class="hd-den-than"></i><i class="hd-den-tua"></i></span>`;

function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  const thanks = nhan(rieng('thanks'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  const hero = nhan(rieng('hero')) || '';
  const pool = (ctx.album || []).filter((s) => !dung.has(s));
  if (!groom) groom = pool.shift() || '';
  if (!bride) bride = pool.shift() || '';
  const album = (ctx.album || []).filter((s) => s !== groom && s !== bride && s !== thanks && s !== hero);
  return { hero: hero || groom, cutout: rieng('cutout'), groom, bride, thanks, album };
}

const topic = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'hy-do',
  name: 'Hỷ Đỏ Truyền Thống',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#7d0f17',
  fonts:
    'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Thiệp cuộn dọc quen thuộc: bìa đỏ thẫm chữ Song Hỷ, đèn lồng đung đưa, đủ mục từ lời mời tới hộp quà mừng.',
  gateMs: 450,
  moment: {
    id: 'mo-thiep-hy-do',
    verb: 'unveil',
    verbLabel: 'Mở thiệp đỏ',
    trigger: 'click',
    durationMs: 450,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'canh', colors: ['#f3d27a', '#fff1c4', '#e8a33d'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh đôi ở đầu thiệp' },
      cutout: { aspect: '3:4', label: 'Ảnh đôi đã tách nền (PNG trong suốt) để người nhô ra khỏi khung' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 16 },
    },
  },
  topics: [
    topic('do-tham', 'Đỏ Thẫm & Vàng', 'Đỏ thẫm truyền thống, vàng đồng, hoạ tiết chấm.', ['#7d0f17', '#fbf3e4', '#e8c068'],
      { '--sh-bg': '#fbf3e4', '--sh-surface': '#fffaf0', '--sh-panel': '#fffaf0', '--sh-ink': '#2b1612', '--sh-accent': '#9b1b24', '--sh-accent-ink': '#ffffff' }),
    topic('kem-vang', 'Nâu Đồng & Kem', 'Bìa nâu đồng ấm, thân thiệp kem ngà và vàng.', ['#5a3a1c', '#fbf5e8', '#c9983f'],
      { '--sh-bg': '#fbf5e8', '--sh-surface': '#fffdf6', '--sh-panel': '#fffdf6', '--sh-ink': '#2a1d10', '--sh-accent': '#8a5a1f', '--sh-accent-ink': '#ffffff' }),
    topic('xanh-ngoc', 'Xanh Ngọc & Kem', 'Xanh ngọc sâu, kem ngà và vàng nhạt.', ['#0f4f50', '#f7f4ec', '#e0c27a'],
      { '--sh-bg': '#f7f4ec', '--sh-surface': '#fffdf8', '--sh-panel': '#fffdf8', '--sh-ink': '#16302f', '--sh-accent': '#0f5a5b', '--sh-accent-ink': '#ffffff' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của chúng tôi. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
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
        return html`
          <div class="hd-bia" data-hd-bia>
            ${DEN('hd-den-trai')}${DEN('hd-den-phai')}
            <div class="hd-bia-giua">
              <span class="hd-hy" aria-hidden="true">囍</span>
              <p class="hd-nhan">${t.moiCuoi || 'Thiệp mời cưới'}</p>
              <h1 class="hd-ten-bia"><span>${n.first}</span><i class="hd-va">&amp;</i><span>${n.second}</span></h1>
              ${dp ? html`<p class="hd-ngay-bia">${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
              <p class="hd-khach-bia">${t.inviteKicker || 'Trân trọng kính mời'}</p>
              <p class="hd-ten-khach">${ctx.guest('Quý khách')}</p>
              ${ctx.kind !== 'cam-on' && (main?.venue || city) ? html`<p class="hd-noi-bia">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
              <button type="button" class="hd-nut" data-open>Mở thiệp</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-hd-bia]');
        const btn = el.querySelector('[data-open]');
        parallax(ctx, bia);
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          setTimeout(() => ctx.open(), 420);
        });
      },
    },

    {
      id: 'mo-man',
      label: 'Lễ thành hôn',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="hd-tran ${anh.hero ? 'co-anh' : ''}">
            ${anh.hero ? html`<div class="hd-pop" data-hd-pop>
              <span class="hd-pop-khung" aria-hidden="true"></span>
              <img class="hd-pop-trong" src="${anh.hero}" alt="${n.first} và ${n.second}" />
              <img class="hd-pop-ngoai${anh.cutout ? ' cat-nen' : ''}" src="${anh.cutout || anh.hero}" alt="" aria-hidden="true" />
            </div>` : ''}
            <div class="hd-tran-chu">
              <span class="hd-hy hd-hy-nho" aria-hidden="true">囍</span>
              <p class="hd-nhan hd-r">${t.ceremony || 'Lễ thành hôn'}</p>
              <h2 class="hd-ten-lon hd-r"><span>${n.first}</span><i class="hd-va">&amp;</i><span>${n.second}</span></h2>
              ${dp ? html`<p class="hd-ngay-lon hd-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
              ${main?.lunar ? html`<p class="hd-am-lich hd-r">${main.lunar}</p>` : ''}
              ${ctx.kind !== 'cam-on' && (main?.venue || city) ? html`<p class="hd-noi hd-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const mau = MAU_TRAC[ctx.topic] || MAU_TRAC['do-tham'];
        ambient(ctx, { shape: 'canh', colors: mau, direction: 'down', count: 12, size: 1.0 });
        reveal(ctx, '.theme-hy-do .sh-scene .hd-r', { step: 90 });
        perform(ctx, '.theme-hy-do', { colors: mau });
        hoverFx(ctx, '.theme-hy-do .sh-scene .hd-the', { tilt: 4 });
        // người trong ảnh nhô ra khỏi khung khi cuộn tới, nghiêng theo ngón tay hoặc chuột như hình nền có chiều sâu
        const pop = el.querySelector('[data-hd-pop]');
        if (pop && !ctx.reduced) {
          if (typeof IntersectionObserver === 'function') {
            new IntersectionObserver((es) => es.forEach((e) => pop.classList.toggle('on', e.isIntersecting)), { threshold: 0.4 }).observe(pop);
          } else pop.classList.add('on');
          const nghieng = (e) => {
            const r = pop.getBoundingClientRect();
            const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
            pop.style.setProperty('--nx', x.toFixed(3));
          };
          const tha = () => pop.style.setProperty('--nx', '0');
          pop.addEventListener('pointermove', nghieng);
          pop.addEventListener('pointerleave', tha);
        } else pop?.classList.add('on');
      },
    },

    {
      id: 'loi-moi',
      label: 'Lời mời',
      render(ctx) {
        const fams = ctx.families || [];
        const greeting = ctx.group?.greeting || (ctx.announce ? 'Hai gia đình xin báo tin vui' : 'Trân trọng báo tin & kính mời');
        return html`
          <div class="hd-khung">
            <p class="hd-nhan hd-r">${ctx.announce ? 'Trân trọng báo tin' : 'Trân trọng kính mời'}</p>
            <h2 class="hd-tieu-de hd-r">${greeting}</h2>
            ${ctx.group?.note ? html`<p class="hd-ghi-chu hd-r">${ctx.group.note}</p>` : ''}
            <p class="hd-r hd-dan">
              ${ctx.announce
                ? html`Xin được chia sẻ niềm vui cùng <b>${ctx.guest('quý khách')}</b>.`
                : html`Sự hiện diện của <b>${ctx.guest('quý khách')}</b> là niềm vinh hạnh của hai gia đình.`}
            </p>
            <div class="hd-mam-moi hd-r">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="hd-the hd-gia-dinh">
                  <p class="hd-ben">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="hd-ph">Ông ${f.father}</p>` : ''}
                  ${f.mother ? html`<p class="hd-ph">Bà ${f.mother}</p>` : ''}
                  ${f.address ? html`<p class="hd-dia-chi">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'doi-lua',
      label: 'Cô dâu & chú rể',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Hai chúng mình</p>
            <h2 class="hd-tieu-de hd-r">${ds[0] === 'groom' ? 'Chú rể & cô dâu' : 'Cô dâu & chú rể'}</h2>
            <div class="hd-hai-nguoi">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const ten = p.full || p.short || '';
                const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
                const src = anh[vai];
                return html`
                  <figure class="hd-the hd-chan-dung hd-r">
                    ${src ? html`<div class="hd-khung-anh"><img src="${src}" alt="Ảnh ${nhan.toLowerCase()} ${ten}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="hd-vai">${nhan}</span><strong>${ten}</strong></figcaption>
                  </figure>`;
              })}
            </div>
            ${ctx.texts.quote ? html`<blockquote class="hd-trich hd-r">${ctx.texts.quote}</blockquote>` : ''}
          </div>
        `;
      },
    },

    {
      id: 'thoi-gian',
      label: 'Sự kiện cưới',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city, main } = ctx;
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        return html`
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Ngày lành tháng tốt</p>
            <h2 class="hd-tieu-de hd-r">Sự kiện cưới</h2>
            <div class="hd-su-kien-luoi">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="hd-the hd-su-kien hd-r${i === chinh ? ' chinh' : ''}" data-ev="${i}">
                    ${p ? html`<div class="hd-lich-nho"><b>${p.d}</b><span>THÁNG ${p.mo}</span></div>` : ''}
                    <h3>${e.title}</h3>
                    ${gio || p ? html`<p>${[gio, p ? `${p.weekday}, ${p.d}/${p.mo}/${p.y}` : ''].filter(Boolean).join(' · ')}</p>` : ''}
                    ${e.lunar ? html`<p class="hd-am-lich">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p class="hd-noi">${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="hd-dia-chi">${br(e.address)}</p>` : ''}
                    ${url ? html`<p class="hd-chi-duong"><a class="hd-nut hd-nut-nho" target="_blank" rel="noopener" href="${url}">Chỉ đường</a></p>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'lich-ngay',
      label: 'Lịch và đếm ngược',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Cùng đếm ngược</p>
            <h2 class="hd-tieu-de hd-r">Lịch và đếm ngược</h2>
            <div class="hd-the hd-lich hd-r">${calendar(ctx)}</div>
            <div class="hd-r hd-dem">${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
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
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Khoảnh khắc</p>
            <h2 class="hd-tieu-de hd-r">Album ảnh cưới</h2>
            <div class="hd-album">
              ${pics.map((src, i) => html`<figure class="hd-the hd-album-o hd-r"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></figure>`)}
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
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Hồi âm</p>
            <h2 class="hd-tieu-de hd-r">Xác nhận tham dự</h2>
            <div class="hd-the hd-form hd-r">
              <p class="hd-dan">${ctx.texts.rsvpLead || 'Quý khách sẽ đến chung vui cùng chúng tôi chứ?'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Rất tiếc, không thể', submit: 'Gửi xác nhận', wish: false })}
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
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Lời chúc phúc</p>
            <h2 class="hd-tieu-de hd-r">Sổ lưu bút</h2>
            <div class="hd-the hd-form hd-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div class="hd-ds-chuc">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
    },

    {
      id: 'mung-cuoi',
      label: 'Hộp quà mừng',
      provides: ['gift'],
      when: (ctx) => ctx.has('gift'),
      render({ accounts, names, texts: t }) {
        const noiDung = 'Mung cuoi ' + plain(names.pair);
        return html`
          <div class="hd-khung">
            <p class="hd-nhan hd-r">Chia vui</p>
            <h2 class="hd-tieu-de hd-r">Hộp quà mừng</h2>
            ${t.giftLead ? html`<p class="hd-r hd-dan">${t.giftLead}</p>` : ''}
            <div class="hd-mung-luoi">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung);
                return html`
                  <article class="hd-the hd-tai-khoan hd-r">
                    ${acc.who ? html`<p class="hd-ben">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="hd-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p class="hd-ngan-hang">${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="hd-so-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p class="hd-chu-tk">${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="hd-nut hd-nut-nho" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'cam-on',
      label: 'Cảm ơn',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n } = ctx;
        const src = anh.thanks || '';
        return html`
          <div class="hd-khung hd-cam-on">
            <span class="hd-hy hd-r" aria-hidden="true">囍</span>
            ${src ? html`<img class="hd-anh-cam-on hd-r" src="${src}" alt="Cảm ơn quý khách" loading="lazy" />` : ''}
            <p class="hd-nhan hd-r">Thank you</p>
            <h2 class="hd-tieu-de hd-r">${ctx.texts.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã dành tình cảm cho ngày vui của chúng mình.`}</h2>
            <p class="hd-ky-ten hd-r"><span>${n.first}</span><i class="hd-va">&amp;</i><span>${n.second}</span></p>
          </div>
        `;
      },
    },
  ],
});

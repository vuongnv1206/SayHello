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
  noiCanh,
  burst,
  mapUrl,
  qrUrl,
  parts,
} from '@sayhello/engine';
import { rotTra } from './rot-tra.js';

const NGHI_THUC = 1650;

const TRAC_HOA = {
  'tra-sen': ['#f3d27a', '#f6b8c1', '#9ed9c5'],
  'bach-tra': ['#ebd088', '#d5e4f5', '#ffffff'],
  'hong-tra': ['#efc879', '#f2a68d', '#f7e5c6'],
};

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = (p) => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};

function tungTu(text) {
  return html`${String(text || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => html`<span class="at-tu" style="--tu:${i}">${w}</span> `)}`;
}

function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  const thanks = nhan(rieng('thanks'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  const hero = nhan(rieng('hero'));
  const pool = (ctx.album || []).filter((s) => !dung.has(s));
  if (!groom) groom = hero || pool.shift() || '';
  if (!bride) bride = pool.shift() || '';
  const album = (ctx.album || []).filter((s) => s !== groom && s !== bride && s !== thanks);
  return { hero: groom, groom, bride, thanks, album };
}

function capNhatTuanTra(root) {
  const canh = root.querySelector('.at-canh-tra-moc');
  if (!canh) return () => {};
  const onScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0.12, Math.min(1, window.scrollY / max));
    canh.style.setProperty('--moc', p.toFixed(3));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  return () => window.removeEventListener('scroll', onScroll);
}

export default defineTheme({
  id: 'am-tra',
  name: 'Ấm Trà Tân Hôn',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#11372d',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Lễ dâng trà của hai họ: ấm trà nghiêng rót theo suốt thiệp, chén đầy dần qua từng mục, cuối thiệp hai chén chạm nhau.',
  gateMs: 600,
  moment: {
    id: 'rot-tra-tan-hon',
    verb: 'pour',
    verbLabel: 'Rót trà mở thiệp',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.22, .8, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'canh', colors: ['#f3d27a', '#f6b8c1', '#9ed9c5'] },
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
      hero: { aspect: '3:4', label: 'Ảnh bìa đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:3', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  topics: [
    {
      id: 'tra-sen',
      name: 'Trà Sen',
      desc: 'Xanh ngọc lục bảo phối kem lụa ấm và vàng trà.',
      swatch: ['#11372d', '#f9f4ea', '#f3d27a'],
      themeColor: '#11372d',
      vars: {
        '--sh-bg': '#faf5ea',
        '--sh-surface': '#fffdf8',
        '--sh-panel': '#fffdf8',
        '--sh-ink': '#1e2c25',
        '--sh-accent': '#9e2626',
        '--sh-accent-ink': '#ffffff',
      },
    },
    {
      id: 'bach-tra',
      name: 'Bạch Trà',
      desc: 'Lam sương sâu phối giấy sứ trắng và vàng champagne.',
      swatch: ['#162a42', '#f4f7fb', '#ebd088'],
      themeColor: '#162a42',
      vars: {
        '--sh-bg': '#f4f7fb',
        '--sh-surface': '#ffffff',
        '--sh-panel': '#ffffff',
        '--sh-ink': '#162230',
        '--sh-accent': '#24466d',
        '--sh-accent-ink': '#ffffff',
      },
    },
    {
      id: 'hong-tra',
      name: 'Hồng Trà',
      desc: 'Nâu gỗ gụ ấm phối kem hạnh nhân và vàng đồng.',
      swatch: ['#2a1811', '#faf4eb', '#efc879'],
      themeColor: '#2a1811',
      vars: {
        '--sh-bg': '#faf4eb',
        '--sh-surface': '#fffcf7',
        '--sh-panel': '#fffcf7',
        '--sh-ink': '#241610',
        '--sh-accent': '#8e3322',
        '--sh-accent-ink': '#ffffff',
      },
    },
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
    },
  },
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
    },
    drop: ['thoi-gian', 'lich-ngay'],
  },
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
    },
    drop: [],
  },
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      inviteKicker: 'Trân trọng cảm ơn',
    },
    drop: ['loi-moi', 'thoi-gian', 'lich-ngay'],
  },

  scenes: [
    {
      id: 'bia',
      label: 'Bìa thiệp',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, events, names: n, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const order = html`<span class="at-ten-nguoi">${n.first}</span> <span class="at-va">&amp;</span> <span class="at-ten-nguoi">${n.second}</span>`;

        return html`
          <div class="at-bia" data-at-bia data-chinh="${events.indexOf(main)}">
            <div class="at-bia-nen" aria-hidden="true"></div>
            <div class="at-nhanh at-nhanh-tl" aria-hidden="true"></div>
            <div class="at-nhanh at-nhanh-tr" aria-hidden="true"></div>
            <div class="at-bia-luoi">
              <div class="at-canh">
                <p class="at-nhan-nho">${t.moiCuoi || 'THIỆP MỜI CƯỚI'}</p>
                <h1 class="at-ten-bia">${order}</h1>
              </div>

              <div class="at-ban-tra">
                <div class="at-khay-wrap">
                  <div class="at-am" aria-hidden="true"></div>
                  <div class="at-tia" aria-hidden="true"></div>
                  <div class="at-chen-hang">
                    <div class="at-chen-box at-chen-1">
                      <div class="at-chen-hinh" aria-hidden="true"></div>
                      <span class="at-chen-nuoc" aria-hidden="true"></span>
                      <span class="at-khoi" aria-hidden="true"></span>
                    </div>
                    <div class="at-chen-box at-chen-2">
                      <div class="at-chen-hinh" aria-hidden="true"></div>
                      <span class="at-chen-nuoc" aria-hidden="true"></span>
                      <span class="at-khoi" aria-hidden="true"></span>
                    </div>
                  </div>
                  <div class="at-khay" aria-hidden="true"></div>
                </div>
                <div class="at-keo" role="button" tabindex="0" aria-label="Kéo nghiêng ấm rót trà để mở thiệp">
                  <span>‹ Kéo nghiêng ấm rót trà ›</span>
                </div>
              </div>

              <div class="at-the at-the-bia">
                ${dp ? html`<p class="at-ngay-duong">${dp.weekday} · ${dp.d} · ${dp.mo} · ${dp.y}</p>` : ''}
                ${main?.lunar ? html`<p class="at-am-lich">${main.lunar}</p>` : ''}
                <p class="at-kinh-moi">${t.inviteKicker || 'Trân trọng kính mời'}</p>
                <p class="at-ten-khach">${ctx.guest('Quý khách')}</p>
                ${ctx.kind === 'cam-on' ? '' : html`<p class="at-dia-diem">${[gio, main?.venue, city].filter(Boolean).join(' · ')}</p>`}
                <div class="at-hanh-dong">
                  <button type="button" class="at-nut at-mo" data-open data-ritual>Mở thiệp</button>
                  <button type="button" class="at-nut-phu at-bo-qua" data-skip>Xem thiệp ngay</button>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-at-bia]');
        const moBtn = el.querySelector('.at-mo');
        const skipBtn = el.querySelector('.at-bo-qua');
        const keo = el.querySelector('.at-keo');
        let opened = false;

        const openNow = (fast = false) => {
          if (opened) return;
          opened = true;
          const colors = TRAC_HOA[ctx.topic] || TRAC_HOA['tra-sen'];
          if (fast || ctx.reducedMotion) {
            ctx.open?.();
            return;
          }
          bia.classList.add('at-mo-cua');
          const rect = bia.querySelector('.at-chen-1')?.getBoundingClientRect();
          if (rect) {
            burst(ctx, rect.left + rect.width / 2, rect.top + rect.height / 2, {
              colors,
              count: 20,
              size: 1.0,
              spread: 65,
            });
          }
          const dich = document.querySelector('.theme-am-tra #mo-man .at-khay-wrap');
          const nguon = bia.querySelector('.at-khay-wrap');
          if (dich && nguon) {
            noiCanh(bia, nguon, dich, {
              tre: NGHI_THUC - 950,
              lau: 900,
              an: [...bia.querySelectorAll('.at-canh, .at-the-bia, .at-keo, .at-nhanh')],
            });
          }
          setTimeout(() => ctx.open?.(), NGHI_THUC);
        };

        moBtn?.addEventListener('click', () => openNow(false));
        skipBtn?.addEventListener('click', () => openNow(true));
        if (keo) {
          dragOpen(ctx, bia, {
            handle: keo,
            direction: 'right',
            distance: 90,
            onOpen: () => openNow(false),
          });
          keo.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openNow(false);
            }
          });
        }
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
        return html`
          <div class="at-canh-tra" aria-hidden="true">
            <div class="at-canh-tra-moc"></div>
          </div>
          <div class="at-khung at-mo-man-wrap">
            <div class="at-chieu-nen" aria-hidden="true"></div>
            <div class="at-khay-wrap at-mo-san" aria-hidden="true">
              <div class="at-am"></div>
              <div class="at-tia"></div>
              <div class="at-chen-hang">
                <div class="at-chen-box at-chen-1"><div class="at-chen-hinh"></div><span class="at-chen-nuoc"></span><span class="at-khoi"></span></div>
                <div class="at-chen-box at-chen-2"><div class="at-chen-hinh"></div><span class="at-chen-nuoc"></span><span class="at-khoi"></span></div>
              </div>
              <div class="at-khay"></div>
            </div>
            <p class="at-nhan at-r">${t.ceremony || 'LỄ THÀNH HÔN'}</p>
            <h1 class="at-ten-chinh"><span class="at-ten-nguoi">${tungTu(n.first)}</span> <span class="at-va">&amp;</span> <span class="at-ten-nguoi">${tungTu(n.second)}</span></h1>
            ${dp ? html`<p class="at-ngay-lon at-r">${ngayDu(dp)}${gio ? ` · ${gio}` : ''}</p>` : ''}
            ${ctx.kind !== 'cam-on' && (main?.venue || city) ? html`<p class="at-noi-lon at-r">${[main?.venue, city].filter(Boolean).join(' · ')}</p>` : ''}
            <div class="at-sen-chia at-r" aria-hidden="true"></div>
            <p class="at-loi-dan at-r">Chén trà đầu xuân dâng lên hai họ, mở đầu câu chuyện trăm năm.</p>
          </div>
        `;
      },
      mount(el, ctx) {
        const colors = TRAC_HOA[ctx.topic] || TRAC_HOA['tra-sen'];
        ambient(ctx, { shape: 'canh', colors, direction: 'down', count: 14, size: 1.0 });
        reveal(ctx, '.theme-am-tra .sh-scene .at-r', { step: 90 });
        rotTra(ctx, () => TRAC_HOA[ctx.topic] || TRAC_HOA['tra-sen']);
        perform(ctx, '.theme-am-tra', { colors });
        hoverFx(ctx, '.theme-am-tra .sh-scene .at-the', { tilt: 5 });
        const root = el.closest('.theme-am-tra') || document;
        const stopScroll = capNhatTuanTra(root);
        return () => stopScroll();
      },
    },

    {
      id: 'loi-moi',
      label: 'Lời mời',
      render(ctx) {
        const fams = ctx.families || [];
        const greeting = ctx.group?.greeting || (ctx.announce ? 'Hai gia đình xin báo tin vui' : 'Trân trọng báo tin & kính mời');
        const note = ctx.group?.note ? html`<p class="at-ghi-chu-khach">${ctx.group.note}</p>` : '';
        return html`
          <div class="at-khung">
            <p class="at-nhan at-r">${ctx.announce ? 'TRÂN TRỌNG BÁO TIN' : 'TRÂN TRỌNG KÍNH MỜI'}</p>
            <h2 class="at-tieu-de at-r">${greeting}</h2>
            ${note}
            <p class="at-r" style="margin:0 auto 20px;max-width:540px">
              ${ctx.announce
                ? html`Xin được chia sẻ niềm vui cùng <b>${ctx.guest('quý khách')}</b>.`
                : html`Sự hiện diện của <b>${ctx.guest('quý khách')}</b> là niềm vinh hạnh của hai gia đình.`}
            </p>
            <div class="at-mam-moi at-r">
              ${fams.slice(0, 2).map(
                (f, i) => html`
                  <article class="at-the at-gia-dinh">
                    <p class="at-ben">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                    ${f.father ? html`<p class="at-phu-huynh">Ông ${f.father}</p>` : ''}
                    ${f.mother ? html`<p class="at-phu-huynh">Bà ${f.mother}</p>` : ''}
                    ${f.address ? html`<p class="at-dia-chi">${br(f.address)}</p>` : ''}
                  </article>
                `,
              )}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'doi-lua',
      label: 'Đôi lứa',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        const tieuDe = ds[0] === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể';
        return html`
          <div class="at-khung">
            <p class="at-nhan at-r">HAI CHÚNG MÌNH</p>
            <h2 class="at-tieu-de at-r">${tieuDe}</h2>
            <div class="at-hai-nguoi">
              ${ds.map((vai, i) => {
                const p = ctx.data[vai] || {};
                const ten = p.full || p.short || '';
                const nhan = vai === 'groom' ? 'CHÚ RỂ' : 'CÔ DÂU';
                const src = anh[vai];
                return html`
                  <figure class="at-the at-chan-dung ${i === 1 ? 'at-chan-dung-2' : ''} at-r">
                    ${src
                      ? html`<div class="at-khung-anh"><img src="${src}" alt="Ảnh ${nhan.toLowerCase()} ${ten}" loading="lazy" /></div>`
                      : ''}
                    <figcaption>
                      <span class="at-vai-ve">${nhan}</span>
                      <strong>${ten}</strong>
                    </figcaption>
                  </figure>
                `;
              })}
            </div>
          </div>
        `;
      },
    },

    {
      id: 'thoi-gian',
      label: 'Thời gian và địa điểm',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city, main } = ctx;
        const duong = (e) =>
          places.find((p) => p.address && p.address === e.address)?.url ||
          (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;

        return html`
          <div class="at-khung">
            <p class="at-nhan at-r">NGÀY LÀNH THÁNG TỐT</p>
            <h2 class="at-tieu-de at-r">Thời gian và địa điểm</h2>
            <div class="at-su-kien-luoi">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="at-the at-su-kien at-r${i === chinh ? ' chinh' : ''}" data-ev="${i}">
                    <span class="at-the-nhan">${i === chinh ? 'Tiệc chính' : 'Nghi lễ'}</span>
                    <h3>${e.title}</h3>
                    ${gio ? html`<p class="at-gio">${gio}</p>` : ''}
                    ${p ? html`<p>${ngayDu(p)}</p>` : ''}
                    ${e.lunar ? html`<p class="at-am-lich">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p class="at-noi">${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="at-dia-chi">${br(e.address)}</p>` : ''}
                    ${url ? html`<p style="margin-top:12px"><a class="at-nut" target="_blank" rel="noopener" href="${url}">Chỉ đường</a></p>` : ''}
                  </article>
                `;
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
          <div class="at-khung">
            <p class="at-nhan at-r">ĐÁNH DẤU NGÀY VUI</p>
            <h2 class="at-tieu-de at-r">Lịch và đếm ngược</h2>
            <div class="at-the at-lich-hop at-r">${calendar(ctx)}</div>
            <div class="at-r" style="margin-top:24px">
              ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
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
          <div class="at-khung">
            <p class="at-nhan at-r">KHOẢNH KHẮC</p>
            <h2 class="at-tieu-de at-r">Album ảnh cưới</h2>
            <div class="at-album-luoi">
              ${pics.map(
                (src, idx) => html`
                  <figure class="at-the at-album-o ${idx === 0 ? 'at-album-lon' : ''} at-r">
                    <img src="${src}" alt="Ảnh kỷ niệm ${idx + 1}" loading="lazy" />
                  </figure>
                `,
              )}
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
          <div class="at-khung">
            <p class="at-nhan at-r">HỒI ÂM</p>
            <h2 class="at-tieu-de at-r">Xác nhận tham dự</h2>
            <div class="at-the at-form-hop at-r">
              <p style="margin:0 0 14px">${ctx.texts.rsvpLead || 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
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
      render({ accounts, names, texts: t }) {
        const noiDung = 'Mung cuoi ' + plain(names.pair);
        return html`
          <div class="at-khung">
            <p class="at-nhan at-r">CHIA VUI</p>
            <h2 class="at-tieu-de at-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="at-r" style="max-width:560px;margin:0 auto 22px">${t.giftLead}</p>` : ''}
            <div class="at-mung-luoi">
              ${accounts.map((acc, i) => {
                const qr = qrUrl(acc, noiDung);
                return html`
                  <article class="at-the at-tai-khoan at-r">
                    ${acc.who ? html`<p class="at-ben">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="at-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p class="at-ngan-hang">${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="at-so-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p class="at-chu-tk">${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="at-nut-phu at-sao-chep" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                  </article>
                `;
              })}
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
          <div class="at-khung">
            <p class="at-nhan at-r">LỜI CHÚC PHÚC</p>
            <h2 class="at-tieu-de at-r">Sổ lời chúc</h2>
            <div class="at-the at-rot-tra-khach at-r">
              <div class="at-chen-khach">
                <div class="at-chen-khach-hinh" aria-hidden="true"></div>
                <div>
                  <p class="at-rot-mo-ta">Mời quý khách tự tay rót một chén trà ấm chúc phúc đôi uyên ương.</p>
                  <p class="at-rot-dem">Đã rót <strong data-at-dem>0</strong> chén trà mừng</p>
                </div>
              </div>
              <button type="button" class="at-nut at-nut-rot">Rót chén trà chúc phúc</button>
            </div>
            <div class="at-the at-form-hop at-r">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              <div style="margin-top:18px">${wishList(ctx)}</div>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const btn = el.querySelector('.at-nut-rot');
        const demEl = el.querySelector('[data-at-dem]');
        const box = el.querySelector('.at-rot-tra-khach');
        let count = 0;
        btn?.addEventListener('click', () => {
          count += 1;
          if (demEl) demEl.textContent = String(count);
          box?.classList.add('at-da-rot');
          const r = btn.getBoundingClientRect();
          const colors = TRAC_HOA[ctx.topic] || TRAC_HOA['tra-sen'];
          burst(ctx, r.left + r.width / 2, r.top, {
            colors,
            count: 18,
            size: 1.05,
            spread: 70,
          });
        });
      },
    },

    {
      id: 'cam-on',
      label: 'Cảm ơn',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const thanks = anh.thanks || anh.groom || '';
        const { names: n } = ctx;
        return html`
          <div class="at-khung at-cam-on">
            <div class="at-bong-cuoi at-r" aria-hidden="true"></div>
            <div class="at-the at-cam-on-the at-r">
              ${thanks ? html`<img class="at-anh-cam-on" src="${thanks}" alt="Cảm ơn quý khách" loading="lazy" />` : ''}
              <div class="at-cam-on-chu">
                <p class="at-nhan">TRÂN TRỌNG CẢM ƠN</p>
                <h2>${ctx.texts.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} đã dành tình cảm cho ngày vui của chúng mình.`}</h2>
                <p class="at-ky-ten"><span class="at-ten-nguoi">${n.first}</span> <span class="at-va">&amp;</span> <span class="at-ten-nguoi">${n.second}</span></p>
              </div>
            </div>
          </div>
        `;
      },
    },
  ],
});

// Mẫu "Đèn Kéo Quân": đêm rằm chàm, nến hổ phách, giấy dầu trắng ngà.
//   Bìa: đèn kéo quân sáu mặt treo trước vầng trăng. Vuốt ngang cho đèn quay: bóng đoàn rước dâu chạy quanh giấy,
//   vệt sáng mang bóng lớn quét khắp trang; quay đủ đà thì nến bùng và thiệp mở. "Mở thiệp" tự quay đèn,
//   "Xem thiệp ngay" bỏ qua nghi thức.
//   Thiệp: mỗi phần là một mặt đèn. Máy tính có chiếc đèn lớn đứng bên trái, quay theo đà cuộn.
//   Các buổi lễ nằm trên vòng xoay ngang (vuốt, nút, phím mũi tên); album là một mặt đèn đổi ảnh.
// Tranh trong art/ vẽ bằng tools/ve.mjs. Bản nhẹ (?tier=lite, giảm chuyển động): đứng yên, mọi vòng xoay thành danh sách.
// Ảnh dùng: images.hero, groom, bride, thanks, album[] (mỗi ảnh một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, countdown, calendar, ambient, reveal, perform, parallax, hoverFx, burst, qrUrl, mapUrl, plain, parts } from '@sayhello/engine';
import { denHTML, taoQuay, vuotQuay, kep } from './den.js';
import { bongTrang, nghiengTheoCuon, vongXoay } from './canh.js';

/* ---------- Bảng màu ---------- */
const bang = (id, name, desc, themeColor, m) => ({
  id, name, desc, themeColor, swatch: [m.bg, m.nen, m.giay],
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.giay, '--sh-ink': m.chu, '--sh-accent': m.nhan, '--sh-accent-ink': m.nhanChu,
    '--sh-foil': m.nen, '--sh-soft': m.vien, '--sh-panel': m.tam,
    '--sh-font-display': "'Alegreya', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--dk-troi1': m.troi1, '--dk-troi2': m.troi2, '--dk-vang': m.vang, '--dk-giay': m.giay, '--dk-muc': m.muc, '--dk-son': m.son, '--dk-nen': m.nen,
  },
});
export const BANG = [
  bang('dem-ram', 'Đêm rằm', 'Trời chàm, khung gỗ gụ, nến hổ phách.', '#0c1433',
    { bg: '#0f1940', troi1: '#070d28', troi2: '#233576', chu: '#fbf1da', vang: '#ffd48c', nen: '#f4ac46', nhan: '#f8bc5a', nhanChu: '#2c1503', vien: 'rgba(255,224,170,.34)', tam: '#17234f', giay: '#fbf2de', muc: '#33200f', son: '#8e2b12' }),
  bang('son-then', 'Sơn son', 'Đêm đỏ thẫm, khung sơn son thếp vàng.', '#23060a',
    { bg: '#2e090e', troi1: '#190306', troi2: '#5c1519', chu: '#fdf0da', vang: '#ffd58a', nen: '#f2a63e', nhan: '#fac566', nhanChu: '#33080a', vien: 'rgba(255,220,160,.36)', tam: '#431015', giay: '#fcf0da', muc: '#3a140e', son: '#8f1a14' }),
  bang('giay-nga', 'Trăng ngà', 'Chiều ngà, khung tre, bóng mực chàm trên giấy.', '#f2e3c4',
    { bg: '#f3e6ca', troi1: '#e8d1a8', troi2: '#fbf3e0', chu: '#2b2142', vang: '#8c3511', nen: '#d8892a', nhan: '#8c3511', nhanChu: '#fff6e4', vien: 'rgba(74,46,18,.34)', tam: '#fbf3e1', giay: '#fffaee', muc: '#2f2118', son: '#8c3511' }),
];

/* ---------- Mảnh dùng chung ---------- */
const doDai = s => [...String(s || '').normalize('NFC')].length;
const coTen = (...ds) => `--n:${Math.max(7, ...ds.map(doDai))}`;
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}/.test(iso || '') ? `${p.h}:${p.mi}` : ''; };
const ngayDu = iso => { const p = parts(iso); return p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : ''; };
const ngayCham = iso => { const p = parts(iso); return p ? `${p.dd}.${p.mm}.${p.y}` : ''; };
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);
const cungNgay = (a, b) => String(a || '').slice(0, 10) === String(b || '').slice(0, 10);
const amLich = ctx => (ctx.main?.lunar && cungNgay(ctx.main.date, ctx.date) ? ctx.main : ctx.events.find(e => e.lunar && cungNgay(e.date, ctx.date)))?.lunar || '';

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
export function chiaAnh(ctx) {
  const daDung = new Set();
  const lay = s => (s && !daDung.has(s) ? (daDung.add(s), s) : '');
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  let hero = lay(rieng('hero')), groom = lay(rieng('groom')), bride = lay(rieng('bride')), thanks = lay(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !daDung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { hero, groom, bride, thanks, album: kho.slice(0, 16) };
}

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
export function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

const tua = (cls = '') => html`<i class="dk-tua ${cls}" aria-hidden="true"></i>`;
const dauPhan = ten => html`
  <header class="dk-dau-phan">
    <i class="dk-xa" aria-hidden="true">${tua('trai')}${tua('phai')}</i>
    <h2>${ten}</h2>
    <i class="dk-gach" aria-hidden="true"></i>
  </header>`;
const khungAnh = (src, alt, cls = '', eager = false) => html`
  <figure class="dk-khung ${cls}">
    <span class="dk-o">${src ? html`<img src="${src}" alt="${alt}"${eager ? '' : html` loading="lazy"`}>` : html`<span class="dk-trong" aria-hidden="true"></span>`}</span>
    <i class="dk-vien" aria-hidden="true"></i>
  </figure>`;
const tenDoi = ctx => html`<span class="t1">${ctx.names.first}</span> <i class="va">&amp;</i> <span class="t2">${ctx.names.second}</span>`;

/* ---------- Gia đình và chân dung ---------- */
function nguoi(ctx, vai, anh, viTri) {
  const d = ctx.data[vai], nha = giaDinh(ctx, vai);
  const chuRe = vai === 'groom';
  const tieuDe = chuRe ? ctx.texts.groomTitle : ctx.texts.brideTitle;
  const cha = String(nha?.father || '').replace(/^ông\s+/i, ''), me = String(nha?.mother || '').replace(/^bà\s+/i, '');
  return html`
  <article class="dk-nguoi ${viTri ? 'phai' : 'trai'}${anh ? '' : ' khong-anh'}">
    ${anh ? html`<div class="dk-treo"><div class="dk-nghieng">${khungAnh(anh, `${tieuDe} ${d.short}`)}</div></div>` : ''}
    <div class="dk-giay dk-the dk-vao">
      <p class="dk-vai">${tieuDe}</p>
      <h3 class="dk-ten-rieng" style="${coTen(d.short)}">${d.short}</h3>
      ${d.full && d.full !== d.short ? html`<p class="dk-ho-ten">${d.full}</p>` : ''}
      ${nha && (cha || me || nha.address) ? html`
      <div class="dk-nha">
        <p class="dk-ben">${nha.side || (chuRe ? 'Nhà trai' : 'Nhà gái')}</p>
        ${cha ? html`<p>Ông <b>${cha}</b></p>` : ''}
        ${me ? html`<p>Bà <b>${me}</b></p>` : ''}
        ${nha.address ? html`<p class="dk-dia-chi">${br(nha.address)}</p>` : ''}
      </div>` : ''}
    </div>
  </article>`;
}

/* ---------- Bìa: quay đèn thắp nến ---------- */
const DU_SANG = 560; // số độ khách phải tự quay để nến bùng
const SANG_DAU = .34;

function bia(el, ctx) {
  const san = el.querySelector('.dk-bia'), den = el.querySelector('.dk-den'), vet = el.querySelector('.dk-bia-vet i');
  const nut = el.querySelector('[data-open]'), boQua = el.querySelector('[data-skip]');
  const loiGoi = el.querySelector('.dk-goi-chu');
  let nang = 0, dangMo = false, hen = 0;

  const thapSang = p => {
    el.style.setProperty('--lua', (SANG_DAU + (1 - SANG_DAU) * p).toFixed(3));
    el.style.setProperty('--nang', p.toFixed(3));
  };
  const quay = taoQuay(ctx, den, {
    idle: 15,
    song: () => !el.hidden,
    onQuay(s, t) {
      if (vet) {
        const o = vet.offsetHeight * (1500 / 380);
        if (o) vet.style.transform = `translate3d(${((((s.goc * 3.1 + t * 14) % o) + o) % o - o).toFixed(1)}px,0,0)`;
      }
      if (dangMo || ctx.opened) return;
      if (s.quang) nang = Math.min(DU_SANG, nang + s.quang);
      else nang = Math.max(0, nang - (s.giu ? 0 : .35));
      thapSang(nang / DU_SANG);
      if (nang >= DU_SANG) mo(false);
    },
  });

  const xong = () => {
    clearTimeout(hen);
    if (ctx.opened) return;
    ctx.open();
  };
  // Nến bùng: sáng lan từ đèn ra khắp màn hình rồi tan vào thiệp
  function mo(tuNut) {
    if (ctx.opened || dangMo) return;
    if (ctx.reduced) return xong();
    dangMo = true;
    el.classList.add('dang-mo');
    if (loiGoi) loiGoi.textContent = loiGoi.dataset.sang;
    quay.giu = false;
    quay.idle = 520;
    if (tuNut) quay.v = Math.max(quay.v, 160);
    thapSang(1);
    quay.chay();
    hen = setTimeout(() => {
      el.classList.add('bung');
      const r = den.querySelector('.dk-khoi').getBoundingClientRect();
      burst(ctx, r.left + r.width / 2, r.top + r.height / 2, { colors: ['#ffe9ad', '#ffbf52', '#fff7e0'], count: 34, size: 11, spread: 230 });
      hen = setTimeout(xong, 620);
    }, tuNut ? 950 : 380);
  }

  nut?.addEventListener('click', () => mo(true));
  // chạm vào đèn (hoặc trình đọc màn hình bấm) cũng mở; cú click sinh ra sau khi vuốt thì bỏ qua
  const gia = el.querySelector('.dk-gia');
  let xuongX = null;
  gia.addEventListener('pointerdown', e => { xuongX = e.clientX; });
  gia.addEventListener('click', e => { if (xuongX === null || Math.abs(e.clientX - xuongX) < 10) mo(true); xuongX = null; });
  boQua?.addEventListener('click', xong);
  el.querySelector('.dk-gia').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); quay.day(e.key === 'ArrowRight' ? 330 : -330); quay.chay(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(true); }
  });
  if (ctx.reduced) { el.classList.add('tinh'); return; }
  vuotQuay(ctx, san, quay, { boQua: 'button, a, input' });
  parallax(ctx, san);
  quay.chay();
  ctx.on('open', () => { clearTimeout(hen); });
}

/* ---------- Đèn lớn đứng bên trái trên máy tính ---------- */
function denBen(ctx, ben) {
  if (!ben) return;
  document.body.append(ben);
  const den = ben.querySelector('.dk-den');
  const rong = () => typeof matchMedia === 'function' && matchMedia('(min-width: 1000px)').matches;
  if (ctx.reduced) return;
  const quay = taoQuay(ctx, den, { idle: 11, song: () => ctx.opened && rong() });
  let cu = scrollY;
  addEventListener('scroll', () => { const d = scrollY - cu; cu = scrollY; if (rong()) quay.day(kep(d * .55, -90, 90)); }, { passive: true });
  addEventListener('resize', () => quay.chay());
  vuotQuay(ctx, ben, quay);
  ctx.on('open', quay.chay);
  if (ctx.opened) quay.chay();
}

/* ---------- Các buổi lễ ---------- */
function noiDen(ctx, e) {
  const p = ctx.places.find(x => x.address && x.address === e.address) || ctx.places.find(x => x.label === e.title);
  return p?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');
}
const tram = (ctx, e, i) => {
  const p = parts(e.date), url = noiDen(ctx, e);
  return html`
  <article class="dk-giay dk-tram${e === ctx.main ? ' la-chinh' : ''}" data-mat data-ev="${i}">
    <h3>${e.title}</h3>
    ${gioCua(e.date) ? html`<p class="dk-gio">${gioCua(e.date)}</p>` : ''}
    ${p ? html`<p class="dk-thu">${p.weekday}</p><p class="dk-ngay">${ngayCham(e.date)}</p>` : ''}
    ${e.lunar ? html`<p class="dk-am">${e.lunar}</p>` : ''}
    <i class="dk-gach" aria-hidden="true"></i>
    ${e.venue ? html`<p class="dk-noi">${e.venue}</p>` : ''}
    ${e.address ? html`<p class="dk-dia-chi">${br(e.address)}</p>` : ''}
    <p class="dk-viec">
      ${url ? html`<a class="sh-btn" href="${url}" target="_blank" rel="noopener">${ctx.say('openMap')}</a>` : ''}
      ${e.gcal ? html`<a class="dk-lien" href="${e.gcal}" target="_blank" rel="noopener">${ctx.say('addCalendar')}</a>` : ''}
    </p>
  </article>`;
};
const nutXoay = (nhanLui, nhanToi, giua) => html`
  <div class="dk-dieu">
    <button type="button" class="dk-mui" data-lui aria-label="${nhanLui}"><span aria-hidden="true">‹</span></button>
    ${giua}
    <button type="button" class="dk-mui" data-toi aria-label="${nhanToi}"><span aria-hidden="true">›</span></button>
  </div>`;

export default defineTheme({
  id: 'den-keo-quan',
  name: 'Đèn Kéo Quân',
  version: '1.0.0',
  tier: 'premium',
  layout: 'split',
  voice: 'trang-trong',
  themeColor: '#0c1433',
  fonts: 'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&family=Alex+Brush&display=swap',
  tagline: 'Đêm rằm, vuốt cho đèn kéo quân quay: bóng đoàn rước dâu chạy quanh giấy và thắp sáng tấm thiệp.',
  gateMs: 450,
  moment: {
    id: 'quay-den',
    verb: 'spin',
    verbLabel: 'Vuốt xoay đèn kéo quân thắp nến',
    trigger: 'drag',
    durationMs: 1750,
    easing: 'cubic-bezier(.16, .8, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'sao', colors: ['#ffd27a', '#ff9d48', '#fff1c8'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong mặt đèn đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '1:1', label: 'Ảnh trong vầng trăng ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 16 },
    },
  },
  topics: BANG,
  defaults: {
    texts: {
      tuaBia: 'Thiệp mời cưới',
      kinhMoi: 'Trân trọng kính mời',
      loiMoi: 'đến dự tiệc chung vui trong ngày thành hôn của chúng tôi',
      open: 'Mở thiệp',
      skip: 'Xem thiệp ngay',
      goiY: 'Vuốt ngang cho đèn quay',
      dangMo: 'Nến đã sáng',
      inviteTitle: 'Lễ thành hôn',
      familyTitle: 'Hai bên gia đình',
      groomTitle: 'Chú rể',
      brideTitle: 'Cô dâu',
      eventsTitle: 'Thời gian và địa điểm',
      dateTitle: 'Ngày cưới',
      albumTitle: 'Album ảnh cưới',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpSubmit: 'Gửi xác nhận',
      giftTitle: 'Mừng cưới',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      wishTitle: 'Sổ lời chúc',
      thanksTitle: 'Lời cảm ơn',
      thanks: 'đã dành tình cảm cho chúng tôi. Hẹn gặp quý khách trong ngày vui.',
    },
  },

  // Thiệp báo hỷ: cùng đèn và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      tuaBia: 'Thiệp báo hỷ',
      kinhMoi: 'Trân trọng báo tin tới',
      loiMoi: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng chúng tôi.',
    },
    drop: ['thoi-gian', 'lich-cuoi'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      tuaBia: 'Thiệp ăn hỏi',
      loiMoi: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      inviteTitle: 'Lễ ăn hỏi',
      dateTitle: 'Ngày ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành tình cảm cho hai gia đình chúng tôi.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      tuaBia: 'Thiệp cảm ơn',
      dauTrang: 'Cảm ơn đã chung vui',
      kinhMoi: 'Trân trọng cảm ơn',
      loiMoi: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và dành tình cảm cho chúng tôi.',
    },
    drop: ['thoi-gian', 'lich-cuoi'],
  },

  scenes: [
    /* ===== 1. Bìa: đèn kéo quân trước trăng rằm ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, date } = ctx;
        const p = parts(date), am = amLich(ctx);
        return html`
        <div class="dk-bia">
          <div class="dk-canh-dem" aria-hidden="true">
            <i class="sao"></i><i class="may"></i>
            <i class="xom"></i>
            <div class="dk-bia-vet"><i></i></div>
          </div>
          <header class="dk-bia-dau">
            <p class="dk-tua-bia">${t.tuaBia}</p>
            <h2 class="dk-ten" style="${coTen(ctx.names.first, ctx.names.second)}">${tenDoi(ctx)}</h2>
            <p class="dk-bia-ngay">${p ? `${p.weekday} · ${ngayCham(date)}` : ''}</p>
            ${am ? html`<p class="dk-bia-am">${am}</p>` : ''}
          </header>
          <div class="dk-bia-giua">
            <i class="dk-trang" aria-hidden="true"></i>
            <div class="dk-gia" role="button" tabindex="0" aria-label="Đèn kéo quân: vuốt ngang hoặc bấm phím mũi tên để quay, bấm Enter để mở thiệp">
              ${denHTML('o-bia')}
            </div>
          </div>
          <footer class="dk-bia-chan">
            <p class="dk-goi"><i aria-hidden="true">‹</i><span class="dk-goi-chu" data-sang="${t.dangMo}">${t.goiY}</span><i aria-hidden="true">›</i></p>
            <span class="dk-muc-sang" aria-hidden="true"><i></i></span>
            <p class="dk-khach"><span>${t.kinhMoi}</span> <b>${ctx.guest('Quý khách')}</b></p>
            <button type="button" class="dk-nut dk-mo" data-open data-ritual>${t.open}</button>
            <button type="button" class="dk-bo" data-skip>${t.skip}</button>
          </footer>
          <i class="dk-loe" aria-hidden="true"></i>
        </div>`;
      },
      mount(el, ctx) {
        bia(el, ctx);
      },
    },

    /* ===== 2. Mặt đèn đầu: lời mời ===== */
    {
      id: 'mo-dau', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, events, date } = ctx;
        const p = parts(date), am = amLich(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="dk-ben" aria-hidden="true">
          <i class="dk-trang"></i>
          ${denHTML('o-ben')}
          <p class="dk-ben-ten">${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</p>
          <p class="dk-ben-ngay">${ngayCham(date)}</p>
        </div>
        <div class="dk-dau">
          <header class="dk-dau-ten">
            <i class="dk-trang" aria-hidden="true"></i>
            <p class="dk-nhan">${ctx.announce ? t.tuaBia : t.dauTrang || t.inviteTitle}</p>
            <h1 class="dk-ten" style="${coTen(ctx.names.first, ctx.names.second)}">${tenDoi(ctx)}</h1>
            ${p ? html`<p class="dk-dau-ngay">${p.weekday} · ${ngayCham(date)}</p>` : ''}
          </header>
          <div class="dk-dau-anh"><div class="dk-nghieng">${khungAnh(hero, ctx.names.pair, 'lon', true)}${tua('goc-t')}${tua('goc-p')}</div></div>
          <div class="dk-giay dk-thu-moi">
            <p class="dk-kinh">${t.kinhMoi}</p>
            <p class="dk-khach-moi">${ctx.guest('Quý khách')}</p>
            <p class="dk-loi">${t.loiMoi}</p>
            ${p ? html`
            <div class="dk-ngay-lon">
              <span class="thu">${p.weekday}</span>
              <b>${p.dd}</b>
              <span class="thang">Tháng ${p.mo}<br>năm ${p.y}</span>
              <span class="sh-sr">${ngayDu(date)}</span>
            </div>` : ''}
            ${am ? html`<p class="dk-am">${am}</p>` : ''}
            <ul class="dk-hen">
              ${events.map((e, i) => html`<li data-ev="${i}"><b>${gioCua(e.date)}</b><span><strong>${e.title}</strong>${!cungNgay(e.date, date) ? html` · ${ngayCham(e.date)}` : ''}${e.venue ? html`<br>${e.venue}` : ''}${ctx.announce && e.address ? html`<br>${motDong(e.address)}` : ''}</span></li>`)}
            </ul>
            ${!events.length && ctx.city ? html`<p class="dk-loi">${ctx.city}</p>` : ''}
            ${!ctx.has('rsvp') ? '' : html`<a class="dk-nut" href="#xac-nhan">${t.rsvpTitle}</a>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        denBen(ctx, el.querySelector('.dk-ben'));
        bongTrang(ctx);
        reveal(ctx, '.theme-den-keo-quan .sh-scene .dk-vao');
        perform(ctx, '.theme-den-keo-quan', { colors: ['#ffd27a', '#ff9d48', '#fff1c8'] });
        ambient(ctx, { shape: 'bot', direction: 'up', colors: ['#ffc35e'], count: 11 });
        nghiengTheoCuon(ctx, [...document.querySelectorAll('.theme-den-keo-quan .dk-nghieng')]);
        hoverFx(ctx, '.theme-den-keo-quan .sh-scene .dk-nghieng', { tilt: 6 });
      },
    },

    /* ===== 3. Hai bên gia đình ===== */
    {
      id: 'gia-dinh', label: 'Hai bên gia đình',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`
        ${dauPhan(ctx.texts.familyTitle)}
        <div class="dk-hai-nha">
          ${thuTu(ctx).map((vai, i) => nguoi(ctx, vai, anh[vai], i))}
        </div>`;
      },
    },

    /* ===== 4. Vòng trạm lễ ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      when: ctx => ctx.events.length > 0,
      render: ctx => html`
        ${dauPhan(ctx.texts.eventsTitle)}
        <div class="dk-tram-lang">
          ${ctx.events.length > 1 ? html`
          <div class="dk-moc" role="group" aria-label="Chọn buổi lễ">
            ${ctx.events.map((e, i) => html`<button type="button" data-chon="${i}" data-ev="${i}" aria-current="false"><b>${gioCua(e.date) || i + 1}</b><span>${e.title}</span></button>`)}
          </div>` : ''}
          <div class="dk-vong" tabindex="0" aria-label="Các buổi lễ, dùng phím mũi tên trái phải để chuyển">
            <div class="dk-truc">${ctx.events.map((e, i) => tram(ctx, e, i))}</div>
          </div>
          ${nutXoay('Buổi trước', 'Buổi sau', html`<span class="dk-so" data-so aria-live="polite"></span>`)}
          <div class="dk-duong" aria-hidden="true"><i></i></div>
        </div>`,
      mount(el, ctx) {
        vongXoay(ctx, el.querySelector('.dk-tram-lang'), { dau: mocChinh(el) });
      },
    },

    /* ===== 5. Ngày cưới ===== */
    {
      id: 'lich-cuoi', label: 'Ngày cưới', provides: ['countdown'],
      render: ctx => html`
        ${dauPhan(ctx.texts.dateTitle)}
        <div class="dk-giay dk-lich dk-vao">
          ${calendar(ctx)}
          <p class="dk-ngay-du">${ngayDu(ctx.date)}</p>
          ${countdown(ctx, { done: ctx.texts.cdDone })}
        </div>`,
    },

    /* ===== 6. Album: một mặt đèn đổi ảnh ===== */
    {
      id: 'album-cuoi', label: 'Album ảnh cưới', provides: ['album'],
      when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => {
        const ds = chiaAnh(ctx).album;
        return html`
        ${dauPhan(ctx.texts.albumTitle)}
        <div class="dk-album">
          <div class="dk-vong"${ds.length > 1 ? html` tabindex="0" aria-label="Album, dùng phím mũi tên trái phải để lật ảnh"` : ''}>
            <div class="dk-truc">
              ${ds.map((src, i) => html`<div class="dk-tam-anh" data-mat>${khungAnh(src, ctx.captions[ctx.album.indexOf(src)] || `Ảnh cưới ${i + 1}`, 'lon')}${ctx.captions[ctx.album.indexOf(src)] ? html`<p class="dk-chu-thich">${ctx.captions[ctx.album.indexOf(src)]}</p>` : ''}</div>`)}
            </div>
          </div>
          ${ds.length > 1 ? nutXoay('Ảnh trước', 'Ảnh sau', html`<span class="dk-so" data-so aria-live="polite"></span>`) : ''}
        </div>`;
      },
      mount(el, ctx) {
        vongXoay(ctx, el.querySelector('.dk-album'));
      },
    },

    /* ===== 7. Xác nhận ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${dauPhan(ctx.texts.rsvpTitle)}
        <div class="dk-giay dk-hoi dk-vao">
          <p class="dk-loi">${ctx.texts.rsvpLead || 'Xin quý khách vui lòng hồi âm để chúng tôi đón tiếp chu đáo.'}</p>
          ${rsvpForm(ctx, { submit: ctx.texts.rsvpSubmit })}
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'],
      when: ctx => ctx.accounts.length > 0,
      render: ctx => html`
        ${dauPhan(ctx.texts.giftTitle)}
        <p class="dk-dan">${ctx.texts.giftLead}</p>
        <div class="accounts">
          ${ctx.accounts.map(a => {
            const qr = qrUrl(a, 'Mung cuoi ' + plain(ctx.say('guest')));
            return html`
            <div class="dk-giay dk-tk dk-vao">
              <h3>${a.who}</h3>
              ${qr ? html`<span class="dk-qr"><img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản ${a.who}" width="180" height="180" loading="lazy"></span>` : ''}
              <p>${a.bank}</p>
              <p class="dk-so-tk">${a.number}</p>
              <p class="dk-chu-tk">${a.name}</p>
              <button type="button" class="dk-nut nho" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>
            </div>`;
          })}
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${dauPhan(ctx.texts.wishTitle)}
        <div class="dk-so-chuc">
          <div class="dk-giay dk-viet dk-vao">${wishForm(ctx)}</div>
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn dưới trăng ===== */
    {
      id: 'cam-on', label: 'Lời cảm ơn', kind: 'finale',
      render: ctx => {
        const { thanks } = chiaAnh(ctx);
        return html`
        ${dauPhan(ctx.texts.thanksTitle)}
        <div class="dk-ram${thanks ? '' : ' khong-anh'}">
          <i class="dk-trang" aria-hidden="true"></i>
          ${thanks ? html`<figure class="dk-tron dk-vao"><img src="${thanks}" alt="${ctx.names.pair}" loading="lazy"></figure>` : ''}
        </div>
        <div class="dk-cam dk-vao">
          <p>${ctx.texts.thanksCustom || html`${ctx.guest('Quý khách')} ${ctx.texts.thanks}`}</p>
          <p class="dk-ten-ky">${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</p>
          <p class="dk-ngay-ky">${ngayCham(ctx.date)}</p>
        </div>
        <div class="dk-chan-lang" aria-hidden="true"><i></i></div>`;
      },
    },
  ],
});

// Buổi lễ chính đứng trước mặt khi mở vòng
function mocChinh(el) {
  const ds = [...el.querySelectorAll('[data-mat]')];
  const i = ds.findIndex(m => m.classList.contains('la-chinh'));
  return i < 0 ? 0 : i;
}

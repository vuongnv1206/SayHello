// Mẫu "Tháp Ly": nền xanh coban, chữ mảnh và cao, ở giữa là tháp ly champagne mừng cưới.
//   Bìa: tên cô dâu chú rể, tháp ly còn trống. Bấm "Mở thiệp": rượu rót đầy từ ly trên cùng xuống trong lúc bìa mờ dần.
//   Màn đầu: đúng bố cục bìa, tháp đã đầy, bọt sủi trong ly; sau đó là lời mời và lịch, chú rể, cô dâu,
//   thời gian và địa điểm, album, xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn (hai ly chạm nhau).
// Chuyển động: chỉ CSS, SVG và bọt bay (ambient), không nạp thư viện. Bản nhẹ: đứng yên, tháp đầy sẵn.
// Ảnh dùng: images.groom, images.bride, images.thanks, album[]. Mỗi ảnh chỉ xuất hiện ở một chỗ.
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, ambient, parts, mapUrl, qrUrl } from '@sayhello/engine';

/* ---------- Tháp ly (SVG dựng sẵn trên máy chủ) ---------- */
const THAN = 'M-31 0C-30 17-17 25 0 25S30 17 31 0Z';
const RUOU = 'M-28.5 3C-27 17-15 23 0 23S27 17 28.5 3Z';
const CHAN = 'M0 25V65M-15 68Q0 62 15 68Q0 71-15 68Z';
// Bọt sủi trong lòng ly: [x, y, bán kính, độ lệch nhịp]
const BOT = [[-13, 18, 1.5, 0], [2, 20, 1.1, .9], [12, 16, 1.3, 1.7]];

// Một chiếc ly: rượu, vành bọt, thân thuỷ tinh, chân và vệt sáng
const ly = (fill, k) => html`
  <path class="day" fill="${fill}" d="${RUOU}"/><path class="vanh" d="M-27 3.5Q0 8 27 3.5"/>
  <g class="sui">${BOT.map(([x, y, r, lech]) => html`<circle cx="${x}" cy="${y}" r="${r}" style="--lech:-${(lech + k * .37).toFixed(2)}s"/>`)}</g>
  <path class="than" d="${THAN}"/><ellipse class="mieng" rx="31" ry="3.6"/>
  <path class="chan" d="${CHAN}"/><path class="soi" d="M-23 7Q-20 16-11 20" style="--lech:-${(k * .53).toFixed(2)}s"/>`;

const chuyenMau = id => html`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop class="mau-tren" offset="0"/><stop class="mau-duoi" offset="1"/></linearGradient></defs>`;

// Bốn tầng 1, 2, 3, 4 ly. --tre là lúc rượu tới từng tầng (cả đợt rót gói trong gateMs).
function thap(uid) {
  const khoi = [];
  let k = 0;
  for (let tang = 0; tang < 4; tang++) {
    for (let i = 0; i <= tang; i++, k++) {
      const x = 170 + (i - tang / 2) * 76, y = 35 + tang * 72;
      khoi.push(html`<g class="ly" transform="translate(${x} ${y})" style="--tre:${(tang * .13 + .06).toFixed(2)}s">${ly(`url(#${uid})`, k)}</g>`);
      if (tang < 3) {
        for (const s of [-1, 1]) khoi.push(html`<path class="dong nho" pathLength="1" style="--tre:${(tang * .13 + .12).toFixed(2)}s" d="M${x + s * 29} ${y + 2}Q${x + s * 40} ${y + 26} ${x + s * 38} ${y + 70}"/>`);
      }
    }
  }
  return html`
  <svg viewBox="0 -14 340 336" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Tháp ly champagne mừng cưới">
    ${chuyenMau(uid)}
    <defs><linearGradient id="${uid}-dong" gradientUnits="userSpaceOnUse" x1="0" y1="-34" x2="0" y2="14"><stop class="mau-dong dau" offset="0"/><stop class="mau-dong" offset="1"/></linearGradient></defs>
    <path class="ban" d="M-60 319H400"/>
    ${khoi}
    <path class="dong goc" style="stroke:url(#${uid}-dong)" pathLength="1" d="M170-34V40"/>
    <path class="giot" d="M170 6C173 11 175 13.6 175 16.4A5 5 0 0 1 165 16.4C165 13.6 167 11 170 6Z"/>
  </svg>`;
}

// Hai ly chạm nhau ở lời cảm ơn
const cungLy = () => html`
  <svg class="cung-ly" viewBox="-90 -26 180 100" aria-hidden="true">
    ${chuyenMau('tl-vang-ket')}
    <g transform="translate(-37 0)"><g class="ly nghieng trai">${ly('url(#tl-vang-ket)', 1)}</g></g>
    <g transform="translate(37 0)"><g class="ly nghieng phai">${ly('url(#tl-vang-ket)', 4)}</g></g>
    <path class="tia" d="M0-9V-22M-7-7L-14-17M7-7L14-17"/>
  </svg>`;

/* ---------- Dữ liệu hiển thị ---------- */
const gio = p => (p.mi === '00' ? `${+p.h} giờ` : `${+p.h} giờ ${p.mi}`);
const ngayDu = p => `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}`;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ' ').trim();

// Ngày, giờ, nơi dưới tháp: mỗi buổi một khối, mặc định hiện buổi chính; nhóm khách không dự buổi chính thì đổi khối
function buoiDauThiep({ events, main, date, city }) {
  const chinh = Math.max(0, events.indexOf(main));
  const khoi = (e, cls, ev) => {
    const p = parts(e?.date || date);
    const dau = motDong(e?.venue || e?.address);
    const noi = [dau, city && !dau.includes(city) ? city : ''].filter(Boolean).join(', ');
    const dong = [p && e?.date ? gio(p) : '', noi].filter(Boolean).join(', ');
    return html`<div class="buoi-bia${cls}"${ev === undefined ? '' : html` data-ev="${ev}"`}>
      ${p ? html`<p class="ngay">${p.d} tháng ${p.mo}, ${p.y}</p>` : ''}
      ${dong ? html`<p class="noi">${dong}</p>` : ''}
    </div>`;
  };
  return events.length ? events.map((e, i) => khoi(e, i === chinh ? '' : ' phu', i)) : khoi(null, '');
}

function chonBuoi(el) {
  const ds = [...el.querySelectorAll('.buoi-bia')];
  if (!ds.some(b => !b.hidden && !b.classList.contains('phu'))) ds.find(b => !b.hidden)?.classList.remove('phu');
}

// Bìa và màn đầu dùng chung một khung, nên khi bìa mờ đi mọi thứ nằm yên đúng chỗ
function khungBia(ctx, uid, nut) {
  const { names: n, texts: t, guest } = ctx;
  const dai = Math.max(n.first.length, n.second.length);
  return html`
  <div class="canh-bia" style="--dai:${Math.max(10, dai)};--tong:${Math.max(23, n.first.length + n.second.length + 4)}">
    <p class="moi">${t.coverInvite} <b>${guest('Quý khách')}</b> ${t.coverLine}</p>
    <div class="ten"><h1><span>${n.first}</span> <i>và</i> <span>${n.second}</span></h1></div>
    <div class="thap">${thap(uid)}</div>
    <div class="chan-bia">${buoiDauThiep(ctx)}${nut}</div>
  </div>`;
}

// Mỗi ảnh một chỗ: chia ảnh cho chú rể, cô dâu, lời cảm ơn; album chỉ giữ những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = ['groom', 'bride', 'thanks'].map(k => (ctx.data.images?.[k] ? ctx.img(k) : ''));
  const kho = [...new Set(ctx.album)].filter(s => !rieng.includes(s));
  const lay = i => (kho.length ? kho.splice(Math.min(i, kho.length - 1), 1)[0] : '');
  let [groom, bride, thanks] = rieng;
  if (bride === groom) bride = '';
  if (thanks === groom || thanks === bride) thanks = '';
  groom ||= lay(1);
  bride ||= lay(1);
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { groom, bride, thanks, album: kho };
}

function haiNguoi(ctx) {
  const { data: d, families } = ctx;
  const nha = re => families.find(f => re.test(String(f?.side || '').normalize('NFC')));
  let trai = nha(/trai/i), gai = nha(/gái/i);
  if (!trai && !gai) [trai, gai] = families;
  const anh = chiaAnh(ctx);
  const ds = [
    { vai: 'Chú rể', cls: 'trai', ten: d.groom.full || d.groom.short, nha: trai, anh: anh.groom },
    { vai: 'Cô dâu', cls: 'gai', ten: d.bride.full || d.bride.short, nha: gai, anh: anh.bride },
  ];
  return d.order === 'bride-first' ? ds.reverse() : ds;
}

const conCua = f => {
  const cha = f?.father ? `ông ${f.father}` : '', me = f?.mother ? `bà ${f.mother}` : '';
  return cha || me ? `Con của ${[cha, me].filter(Boolean).join(' và ')}` : '';
};

const khungAnh = (src, alt, cls) => html`<figure class="anh ${cls}"><img src="${src}" alt="${alt}" loading="lazy"></figure>`;

// Chữ có chỗ {k} cho tên khách
const coTenKhach = (chu, ctx) => {
  const [truoc, sau] = String(chu || '').split('{k}');
  return html`${truoc}${sau === undefined ? '' : html`${ctx.guest('quý khách')}${sau}`}`;
};

/* ---------- Chuyển động trong trình duyệt ---------- */
// Ảnh được "rót đầy" từ dưới lên khi cuộn tới. Không có JavaScript hoặc ở bản nhẹ thì ảnh hiện sẵn.
function rotAnh(el, ctx) {
  if (ctx.reduced || !('IntersectionObserver' in window)) return;
  const ds = [...el.querySelectorAll('.anh')];
  const quanSat = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('cho');
    quanSat.unobserve(e.target);
  }), { threshold: .12 });
  ds.forEach(f => { f.classList.add('cho'); quanSat.observe(f); });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') ds.forEach(f => f.classList.remove('cho')); });
}

export default defineTheme({
  id: 'thap-ly',
  name: 'Tháp Ly',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#1b2c97',
  fonts: 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700&family=Noto+Serif+Display:ital,wdth,wght@0,75,200;0,75,300;0,75,500;1,75,300&display=swap',
  tagline: 'Tháp ly champagne trên nền xanh coban: bấm mở thiệp, rượu rót đầy từ đỉnh tháp xuống.',
  gateMs: 900,
  moment: {
    id: 'rot-ruou',
    verb: 'pour',
    verbLabel: 'Rót đầy tháp ly',
    trigger: 'click',
    durationMs: 900,
    easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'off', story: 'off' },
  slots: {
    images: {
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 24 },
    },
  },
  palettes: [
    {
      id: 'xanh-coban', name: 'Xanh coban', swatch: ['#1b2c97', '#ffc978'], themeColor: '#1b2c97',
      vars: { '--tl-nen': '#1b2c97', '--tl-sau': '#121e70', '--tl-sua': '#fff8ec', '--tl-ruou': '#ffc978', '--tl-bot': '#ffe4b5', '--tl-ruou-sang': '#ffd896', '--tl-ruou-dam': '#e99a3c', '--tl-anh': '#e7e2f0' },
    },
    {
      id: 'ngoc-luc-bao', name: 'Ngọc lục bảo', swatch: ['#0c4a3b', '#f4d083'], themeColor: '#0c4a3b',
      vars: { '--tl-nen': '#0c4a3b', '--tl-sau': '#06302a', '--tl-sua': '#fbf7ea', '--tl-ruou': '#f4d083', '--tl-bot': '#fbe9bd', '--tl-ruou-sang': '#fadf9c', '--tl-ruou-dam': '#d9a441', '--tl-anh': '#dfe8df' },
    },
    {
      id: 'man-chin', name: 'Mận chín', swatch: ['#68183f', '#ffc6ab'], themeColor: '#68183f',
      vars: { '--tl-nen': '#68183f', '--tl-sau': '#450d2a', '--tl-sua': '#fff5f0', '--tl-ruou': '#ffc6ab', '--tl-bot': '#ffe2d5', '--tl-ruou-sang': '#ffd3c0', '--tl-ruou-dam': '#e98a80', '--tl-anh': '#f0e0e4' },
    },
  ],
  defaults: {
    texts: {
      coverInvite: 'Trân trọng kính mời',
      coverLine: 'đến dự lễ thành hôn của',
      open: 'Mở thiệp',
      inviteLine: 'Sự hiện diện của {k} là niềm vinh hạnh của hai gia đình.',
      rsvpLead: 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'Cảm ơn {k} đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  scenes: [
    /* ===== 1. Bìa: tháp ly còn trống ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => khungBia(ctx, 'tl-vang-bia', html`<button type="button" class="nut" data-open>${ctx.texts.open}</button>`),
      mount(el, ctx) {
        chonBuoi(el);
        el.querySelector('[data-open]')?.addEventListener('click', () => {
          el.classList.add('da-rot');
          ctx.open();
        });
      },
    },

    /* ===== 2. Màn đầu: tháp đã đầy ===== */
    {
      id: 'mo-dau', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => khungBia(ctx, 'tl-vang-mo', html`<a class="nut" href="#hoi-am">Xác nhận tham dự</a>`),
      mount(el, ctx) {
        chonBuoi(el);
        el.querySelector('a.nut')?.addEventListener('click', e => {
          const dich = ctx.scene('hoi-am');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth', block: 'start' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'bot', direction: 'up', colors: ['var(--ruou)', 'var(--ruou)', 'var(--bot)'], count: 14 });
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['when'],
      render: ctx => {
        const { date, events, names: n, data: d } = ctx;
        const p = parts(date);
        const am = events.find(e => e.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10))?.lunar || d.lunar || '';
        return html`
        <div class="khoi">
          <div class="loi-chu">
            <h2>Lễ thành hôn</h2>
            <p class="cap">${n.first} và ${n.second}</p>
            ${p ? html`<p class="loi-ngay">${ngayDu(p)}</p>` : ''}
            ${am ? html`<p>${am}</p>` : ''}
            <p class="loi">${coTenKhach(ctx.texts.inviteLine, ctx)}</p>
          </div>
          ${calendar(ctx)}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'chu-re-co-dau', label: 'Chú rể và cô dâu',
      render: ctx => haiNguoi(ctx).map(x => html`
        <article class="nguoi ${x.cls}${x.anh ? '' : ' khong-anh'}">
          ${x.anh ? khungAnh(x.anh, `Ảnh ${x.vai.toLowerCase()} ${x.ten}`, 'vom') : ''}
          <div class="chu-giai">
            <h2>${x.vai}</h2>
            <p class="ten-nguoi">${x.ten}</p>
            ${conCua(x.nha) ? html`<p>${conCua(x.nha)}</p>` : ''}
            ${x.nha?.address ? html`<p>${br(x.nha.address)}</p>` : ''}
          </div>
        </article>`),
      mount: rotAnh,
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places }) => {
        const chiDuong = e => {
          const co = places.find(p => (p.address && p.address === e.address) || (p.label && p.label === e.title && !p.address));
          if (co) return co.url;
          const diaChi = [e.venue, motDong(e.address)].filter(Boolean).join(', ');
          return diaChi ? mapUrl({ address: diaChi }) : '';
        };
        return html`
        <div class="khoi">
          <h2>Thời gian và địa điểm</h2>
          <div class="cac-le">${events.map((e, i) => {
            const p = parts(e.date), url = chiDuong(e);
            return html`
            <article class="le" data-ev="${i}">
              ${p ? html`<p class="so">${p.h}:${p.mi}</p>` : ''}
              <div>
                <h3>${e.title}</h3>
                ${p ? html`<p class="le-ngay">${ngayDu(p)}</p>` : ''}
                ${e.lunar ? html`<p>${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="le-noi">${e.venue}</p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                <p class="lien-ket">
                  ${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </div>
            </article>`;
          })}</div>
        </div>`;
      },
    },

    /* ===== 6. Album ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2>Album ảnh cưới</h2>
        ${chiaAnh(ctx).album.map((src, i) => khungAnh(src, `Ảnh cưới ${i + 1}`, i % 2 ? 'ngang' : 'vom dung'))}`,
      mount: rotAnh,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'hoi-am', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="khoi">
          <div class="dau-muc">
            <h2>Xác nhận tham dự</h2>
            <p>${ctx.texts.rsvpLead}</p>
          </div>
          ${rsvpForm(ctx, { no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
        <div class="khoi">
          <h2>Mừng cưới</h2>
          <p class="dan">${t.giftLead}</p>
          <div class="accounts">${accounts.map(a => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="tk">
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="200" height="200">` : ''}
              ${a.bank ? html`<p>${a.bank}</p>` : ''}
              ${a.number ? html`<p class="so-tk">${a.number}</p>` : ''}
              ${a.name ? html`<p class="chu-tk">${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" class="chep" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
            </article>`;
          })}</div>
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="khoi">
          <h2>Sổ lời chúc</h2>
          ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date } = ctx;
        const anh = chiaAnh(ctx).thanks, p = parts(date);
        return html`
        ${anh ? khungAnh(anh, `Ảnh cưới của ${n.first} và ${n.second}`, 'vom') : ''}
        <h2>Lời cảm ơn</h2>
        <p class="loi">${coTenKhach(ctx.texts.thanks, ctx)}</p>
        ${cungLy()}
        <p class="ky">${n.first} và ${n.second}</p>
        ${p ? html`<p class="ngay-ky">${p.d} tháng ${p.mo}, ${p.y}</p>` : ''}`;
      },
      mount(el, ctx) {
        rotAnh(el, ctx);
        const hinh = el.querySelector('.cung-ly');
        if (!hinh || ctx.reduced || !('IntersectionObserver' in window)) return;
        hinh.classList.add('cho');
        const quanSat = new IntersectionObserver(es => {
          if (!es.some(e => e.isIntersecting)) return;
          hinh.classList.replace('cho', 'cham');
          quanSat.disconnect();
        }, { threshold: .6 });
        quanSat.observe(hinh);
      },
    },
  ],
});

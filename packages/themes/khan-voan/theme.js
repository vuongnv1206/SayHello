// Mẫu "Khăn Voan": tấm voan trắng viền ren phủ lên ảnh cưới.
//   Bìa: voan che ảnh, lời mời, tên và ngày nổi trên voan. Bấm "Mở thiệp": voan vén lên, tên hạ xuống
//   và đổi sang màu ngà trên ảnh, trong lúc bìa mờ dần.
//   Cảnh đầu giống hệt bìa đã mở. Các phần sau nối nhau bằng viền ren: lời mời và lịch, chú rể, cô dâu,
//   thời gian và địa điểm, album, xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn.
// Chuyển động chỉ bằng CSS và vài dòng JS (voan lay, ánh sáng, đốm sáng rơi, voan vén khỏi ảnh). Bản nhẹ đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, ambient, mapUrl, qrUrl, parts, fmt } from '@sayhello/engine';

/* ---------- Chữ ---------- */
const doDai = s => [...String(s).normalize('NFC')].length;
const ngayDu = p => p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '';
const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
const THANG = ['Một', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Mười Hai'];
const hoa = s => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);

// Ngày trong tháng viết bằng chữ, như trên thiệp in
export function ngayBangChu(d) {
  if (d <= 10) return `Mùng ${SO[d]}`;
  const chuc = Math.floor(d / 10), le = d % 10;
  const dau = chuc === 1 ? 'Mười' : `${hoa(SO[chuc])} mươi`;
  if (!le) return dau;
  return `${dau} ${le === 5 ? 'lăm' : le === 1 && chuc > 1 ? 'mốt' : SO[le]}`;
}

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
// Ô ghi riêng được ưu tiên; ô thiếu lấy ảnh chưa dùng trong album; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = ctx.data.images || {};
  const dung = new Set();
  const o = {};
  for (const ten of ['hero', 'groom', 'bride', 'thanks']) {
    const src = rieng[ten] ? ctx.img(ten, 0) : '';
    o[ten] = src && !dung.has(src) ? src : '';
    if (o[ten]) dung.add(o[ten]);
  }
  const con = [...new Set(ctx.album)].filter(src => !dung.has(src));
  if (!o.hero) o.hero = con.shift() || '';
  // Chú rể và cô dâu cùng có ảnh hoặc cùng không, để hai bên cân nhau
  const thieu = ['groom', 'bride'].filter(ten => !o[ten]);
  if (con.length >= thieu.length) for (const ten of thieu) o[ten] = con.shift() || '';
  if (!o.thanks && con.length > 1) o.thanks = con.pop();
  return { ...o, album: con };
}

/* ---------- Hai người và gia đình ---------- */
const thuTu = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];

// Gia đình theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = f => String(f.side || '').normalize('NFC');
  if (ctx.families.some(f => /trai|gái/i.test(ben(f)))) return ctx.families.find(f => (vai === 'groom' ? /trai/i : /gái/i).test(ben(f))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}
const boDanhXung = s => String(s || '').replace(/^(ông|bà)\s+/i, '').trim();

function nguoi(ctx, vai, src) {
  const chuRe = vai === 'groom';
  const d = ctx.data[vai] || {};
  const ten = d.full || d.short;
  const nha = giaDinh(ctx, vai);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const con = [cha ? `ông ${cha}` : '', me ? `bà ${me}` : ''].filter(Boolean);
  const nhan = chuRe ? ctx.texts.groomTitle : ctx.texts.brideTitle;
  return html`
  <article class="kv-nguoi ${chuRe ? 'kv-trai' : 'kv-gai'}${src ? '' : ' kv-khong-anh'}">
    ${src ? khungAnh(src, `${nhan} ${ten}`) : ''}
    <div class="kv-giai kv-troi">
      <h2>${nhan}</h2>
      <p class="kv-ho-ten">${ten}</p>
      ${con.length ? html`<p class="kv-con">${con.map((x, i) => html`<span>${i ? 'và' : 'Con của'} ${x}</span> `)}</p>` : ''}
      ${nha?.address ? html`<p>${br(nha.address)}</p>` : ''}
    </div>
  </article>`;
}

// Một khung ảnh. Lớp .kv-phu là tấm voan được vén khỏi ảnh khi cuộn tới (bản nhẹ không có)
const khungAnh = (src, alt) => html`
  <figure class="kv-anh"><img src="${src}" alt="${alt}" loading="lazy"><i class="kv-phu" aria-hidden="true"></i></figure>`;

/* ---------- Bìa và cảnh đầu ---------- */
// Ngày, giờ và nơi của một buổi lễ như ghi trên bìa
function chuBuoi(ctx, buoi) {
  const when = buoi?.date || ctx.date;
  const noi = String(buoi?.venue || '').trim();
  const tp = ctx.city.trim();
  const kemTp = tp && !noi.toLocaleLowerCase('vi').includes(tp.toLocaleLowerCase('vi'));
  const coGio = /T\d{2}/.test(buoi?.date || '');
  return {
    ngay: ngayDu(parts(when)),
    gio: coGio ? `${buoi.title || ctx.texts.ceremony} lúc ${fmt.time(buoi.date)}` : (buoi?.title || ''),
    noi: [noi, kemTp ? tp : ''].filter(Boolean).join(', '),
  };
}

const tamVoan = () => html`
  <div class="kv-voan" aria-hidden="true">
    <div class="kv-vai"><i class="kv-theu"></i></div>
    <div class="kv-vien"><i class="kv-ren"></i></div>
  </div>`;

// Bìa và cảnh đầu dùng chung một khung để hai lớp chồng khít khi bìa mờ đi
function trangVoan(ctx, { bia, nut }) {
  const { names: n, main, events, texts: t } = ctx;
  const { hero } = chiaAnh(ctx);
  const chu = chuBuoi(ctx, main);
  const a = doDai(n.first), b = doDai(n.second), dai = Math.max(a, b);
  // --dai: tên dài nhất (điện thoại, mỗi tên một dòng); --tong: cả hai tên (máy tính, một hàng)
  const co = `--dai:${dai > 18 ? 12 : Math.max(10, dai)};--tong:${Math.max(18, Math.min(a + b, 24))}`;
  const lop = `kv-ten${dai > 18 ? ' kv-dai' : ''}${a + b > 26 ? ' kv-doc' : ''}`;
  const ten = html`<span class="kv-ten-trong"><span class="kv-n">${n.first}</span> <i>và</i> <span class="kv-n">${n.second}</span></span>`;
  // Mọi buổi, để trình duyệt đổi chữ trên bìa theo nhóm khách
  const buoi = JSON.stringify(events.map(e => chuBuoi(ctx, e)));
  return html`
  <div class="kv-bia${bia ? '' : ' mo kv-tinh'}" style="${co}" data-chinh="${Math.max(0, events.indexOf(main))}" data-buoi="${buoi}">
    <div class="kv-nen"${bia ? html` aria-hidden="true"` : ''}>
      ${hero ? html`<img src="${hero}" alt="${bia ? '' : `${n.first} và ${n.second}`}" fetchpriority="high">` : ''}
      <i class="kv-bong" aria-hidden="true"></i><i class="kv-nang" aria-hidden="true"></i>
    </div>
    ${tamVoan()}
    <div class="kv-chu">
      ${bia ? html`<p class="kv-moi">${t.kinhMoi} <b>${ctx.guest('Quý khách')}</b></p>` : ''}
      ${bia ? html`<p class="${lop}">${ten}</p>` : html`<h1 class="${lop}">${ten}</h1>`}
      <div class="kv-chan">
        <p class="kv-ngay" data-o="ngay">${chu.ngay}</p>
        <p class="kv-buoi"><span data-o="gio">${chu.gio}</span> <span data-o="noi">${chu.noi}</span></p>
        ${nut}
      </div>
    </div>
  </div>`;
}

// Khách theo nhóm không được mời buổi chính: bìa ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  const bia = root.querySelector('.kv-bia');
  if (!bia || !moi.length || moi.includes(+bia.dataset.chinh)) return;
  const ds = JSON.parse(bia.dataset.buoi || '[]');
  const chu = ds[moi.find(i => ds[i])];
  if (!chu) return;
  for (const o of ['ngay', 'gio', 'noi']) {
    const el = bia.querySelector(`[data-o="${o}"]`);
    if (el) el.textContent = chu[o];
  }
}

// Đưa hai tên trên bìa tới đúng chỗ và cỡ của chúng ở cảnh đầu, trong lúc voan vén lên
function haTen(bia, canhDau) {
  const tu = bia.querySelector('.kv-ten-trong'), den = canhDau?.querySelector('.kv-ten-trong');
  if (!tu || !den) return;
  const a = tu.getBoundingClientRect(), b = den.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + b.height / 2 - a.top - a.height / 2;
  tu.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(b.width / a.width).toFixed(4)})`;
}

// Cuộn tới đâu, voan vén khỏi ảnh và chữ nâng lên tới đó (chữ luôn rõ, chỉ đổi vị trí)
function venDan() {
  if (!('IntersectionObserver' in window)) return;
  const xem = new IntersectionObserver(ds => ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add('kv-hien');
    xem.unobserve(d.target);
  }), { threshold: .12 });
  document.querySelectorAll('.theme-khan-voan .sh-scene :is(.kv-anh, .kv-troi, .kv-treo)').forEach(el => { el.classList.add('kv-cho'); xem.observe(el); });
}

export default defineTheme({
  id: 'khan-voan',
  name: 'Khăn Voan',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#10302a',
  fonts: 'https://fonts.googleapis.com/css2?family=Italianno&family=Mulish:wght@300;400;600;700&display=swap',
  tagline: 'Khăn voan viền ren phủ lên ảnh cưới, vén lên khi mở thiệp.',
  gateMs: 860,
  moment: {
    id: 'ven-voan',
    verb: 'lift',
    verbLabel: 'Vén khăn voan',
    trigger: 'click',
    durationMs: 820,
    easing: 'cubic-bezier(.65, 0, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'off', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh hai người dưới khăn voan' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 12 },
    },
  },
  palettes: [
    { id: 'reu-voan', name: 'Rêu và voan', swatch: ['#10302a', '#f7f1e6', '#eac9bf'], themeColor: '#10302a', vars: { '--kv-sam': '#10302a', '--kv-nga': '#f7f1e6', '--kv-phan': '#eac9bf', '--kv-hong': '#b98f86', '--kv-voan': 'rgba(250, 246, 238, .93)' } },
    { id: 'man-chin', name: 'Mận chín', swatch: ['#46132a', '#f9f0eb', '#f0c4c0'], themeColor: '#46132a', vars: { '--kv-sam': '#46132a', '--kv-nga': '#f9f0eb', '--kv-phan': '#f0c4c0', '--kv-hong': '#c4877f', '--kv-voan': 'rgba(252, 244, 241, .93)' } },
    { id: 'lam-dem', name: 'Lam đêm', swatch: ['#142642', '#f5f0e4', '#e8cf9f'], themeColor: '#142642', vars: { '--kv-sam': '#142642', '--kv-nga': '#f5f0e4', '--kv-phan': '#e8cf9f', '--kv-hong': '#a8918f', '--kv-voan': 'rgba(248, 245, 237, .93)' } },
  ],
  defaults: {
    texts: {
      kinhMoi: 'Trân trọng kính mời',
      open: 'Mở thiệp',
      ceremony: 'Lễ thành hôn',
      groomTitle: 'Chú rể',
      brideTitle: 'Cô dâu',
      eventsTitle: 'Thời gian và địa điểm',
      albumTitle: 'Album ảnh cưới',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpLead: 'Quý khách vui lòng xác nhận để chúng tôi đón tiếp được chu đáo.',
      rsvpSubmit: 'Gửi xác nhận',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      thanksTitle: 'Lời cảm ơn',
    },
  },

  scenes: [
    /* ===== 1. Bìa: voan còn phủ ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => trangVoan(ctx, { bia: true, nut: html`<button type="button" class="kv-nut" data-open>${ctx.texts.open}</button>` }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('[data-open]')?.addEventListener('click', () => {
          const bia = el.querySelector('.kv-bia');
          if (!ctx.reduced) haTen(bia, ctx.scene('thiep'));
          bia.classList.add('mo');
          ctx.open();
        });
      },
    },

    /* ===== 2. Thiệp đã mở ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => trangVoan(ctx, { bia: false, nut: html`<a class="kv-nut" href="#xac-nhan">${ctx.texts.rsvpTitle}</a>` }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.kv-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        ambient(ctx, { shape: 'bot', colors: ['#fff6e8', 'var(--kv-phan)', '#ffffff', '#e2c084'], direction: 'down', count: 20 });
        ctx.on('open', () => { if (!ctx.reduced) venDan(); });
      },
    },

    /* ===== 3. Lời mời, ngày viết bằng chữ và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['when'],
      render: ctx => {
        const { main, date, families } = ctx;
        const when = main?.date || date;
        const p = parts(when);
        const am = String(main?.lunar || ctx.events.find(e => e.lunar)?.lunar || '').trim();
        // "Nhằm ngày..." nối được vào sau năm; cách ghi khác thì đứng dòng riêng
        const noiNam = /^(Nhằm|Tức)\s/.test(am);
        return html`
        <div class="kv-hai-cot">
          <div class="kv-troi">
            <h2>${ctx.texts.ceremony}</h2>
            <p class="kv-loi">Sự hiện diện của ${ctx.guest('Quý khách')} là niềm vinh hạnh của ${families.length ? 'hai gia đình chúng tôi' : 'chúng tôi'}.</p>
            ${p ? html`
            <p class="kv-chu-ngay">
              <span class="kv-thu">${p.weekday}, ngày</span>
              <span class="kv-hoa">${ngayBangChu(p.d)}</span>
              <span class="kv-hoa">tháng ${THANG[p.mo - 1]}</span>
              <span class="kv-nam">Năm ${p.y}${noiNam ? `, ${am.charAt(0).toLocaleLowerCase('vi')}${am.slice(1)}` : ''}</span>
              ${am && !noiNam ? html`<span class="kv-nam">${am}</span>` : ''}
            </p>` : ''}
          </div>
          <div class="kv-troi">${calendar(ctx, { date: when })}</div>
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`${thuTu(ctx).map(vai => nguoi(ctx, vai, anh[vai]))}`;
      },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const duong = e => ctx.places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');
        return html`
        <h2>${ctx.texts.eventsTitle}</h2>
        ${ctx.events.length ? html`
        <div class="kv-cac-le">
          ${ctx.events.map((e, i) => {
            const p = parts(e.date);
            return html`
            <article class="kv-le kv-troi" data-ev="${i}">
              <p class="kv-gio">${fmt.time(e.date)}</p>
              <h3>${e.title}</h3>
              ${p ? html`<p class="kv-ngay-le"><span>${p.weekday},</span> <span>${p.d} tháng ${p.mo} năm ${p.y}</span></p>` : ''}
              ${e.lunar ? html`<p class="kv-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="kv-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="kv-lien">
                ${duong(e) ? html`<a href="${duong(e)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>`;
          })}
        </div>` : html`<p class="kv-loi">${ngayDu(parts(ctx.date))}${ctx.city ? ` tại ${ctx.city}` : ''}</p>`}`;
      },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2 class="kv-troi">${ctx.texts.albumTitle}</h2>
        <div class="kv-xep">${chiaAnh(ctx).album.map((src, i) => khungAnh(src, `Ảnh cưới ${i + 1}`))}</div>`,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="kv-khoi">
          <h2>${ctx.texts.rsvpTitle}</h2>
          <p class="kv-loi">${ctx.texts.rsvpLead}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: ctx.texts.rsvpSubmit, wish: false })}
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ctx => html`
        <h2>${ctx.texts.giftTitle}</h2>
        <div class="accounts kv-cac-tk">
          ${ctx.accounts.map(a => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="kv-tk kv-troi">
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${qr ? html`<img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="200" height="200" loading="lazy">` : ''}
              ${a.bank ? html`<p class="kv-nh">${a.bank}</p>` : ''}
              ${a.number ? html`<p class="kv-stk">${a.number}</p>` : ''}
              ${a.name ? html`<p>${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
            </article>`;
          })}
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <h2>${ctx.texts.wishTitle}</h2>
        <div class="kv-so">
          ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, main, date, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="kv-ket${thanks ? '' : ' kv-khong-anh'}">
          ${thanks ? html`<figure class="kv-nen"><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"><i class="kv-bong" aria-hidden="true"></i></figure>` : ''}
          <div class="kv-treo" aria-hidden="true">${tamVoan()}</div>
          <div class="kv-loi-cuoi kv-troi">
            <h2>${ctx.texts.thanksTitle}</h2>
            <p class="kv-loi">Cảm ơn ${ctx.guest('quý khách')} đã dành thời gian chung vui cùng ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.</p>
            <p class="kv-ky"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
            <p class="kv-ngay-cuoi">${ngayDu(parts(main?.date || date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

// Mẫu "Hỷ Khối": chữ Song Hỷ dựng bằng khối, ô khẩu rỗng chứa tên, ngày, giờ và nơi đãi tiệc.
//   Bìa: hai chữ Hỷ đứng lệch nhau. Bấm "Mở thiệp": hai nửa ghép lại thành 囍 trong lúc bìa mờ dần.
//   Cảnh đầu giống hệt bìa đã mở; trên máy tính là ba cột: nhà trai, chữ Hỷ, nhà gái.
//   Các trang sau là lưới ô khối son trên nền ngà: lời mời và lịch, chú rể, cô dâu, thời gian, album,
//   xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn.
// Chuyển động chỉ bằng CSS (dựng nét, ghép chữ, khối trượt vào, giấy đỏ rơi). Bản nhẹ đứng yên.
// Ảnh dùng: images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một lần).
import { defineTheme, raw, html, br, rsvpForm, wishForm, wishList, countdown, calendar, ambient, mapUrl, qrUrl, parts, fmt } from '@sayhello/engine';

const ngayDu = p => p ? `${p.d} tháng ${p.mo} năm ${p.y}` : '';
const doDai = s => [...s.normalize('NFC')].length;
// Tên quán dài hơn ngần này thì không nhét vào ô khẩu mà ghi ở dòng dưới chữ Hỷ
const NOI_TOI_DA = 28;

// Mỗi ảnh một chỗ: chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
function chonAnh(ctx) {
  const groom = ctx.img('groom', 1);
  let bride = ctx.img('bride', 2);
  if (bride === groom) bride = '';
  const dung = new Set([groom, bride].filter(Boolean));
  let thanks = ctx.data.images?.thanks ? ctx.img('thanks', 0) : '';
  if (dung.has(thanks)) thanks = '';
  if (thanks) dung.add(thanks);
  const album = [...new Set(ctx.album)].filter(src => !dung.has(src));
  if (!thanks && album.length > 1) thanks = album.pop();
  return { groom, bride, thanks, album };
}

/* ---------- Chữ Song Hỷ ---------- */
// Một chữ Hỷ: sĩ (hai nét ngang, một nét sổ), khẩu, hai chấm, nét ngang, khẩu
const chuHy = (tren, duoi) => html`
  <div class="hk-hy">
    <i class="hk-si1"></i><i class="hk-si2"></i>
    <div class="hk-khau hk-tren">${tren}</div>
    <i class="hk-cham"></i><i class="hk-ngang"></i>
    <div class="hk-khau hk-duoi">${duoi}</div>
  </div>`;

const hyNho = (cls = '') => html`<div class="hk-chu hk-nho ${cls}" aria-hidden="true">${chuHy('', '')}${chuHy('', '')}</div>`;

const oTen = name => {
  const tu = String(name).trim().split(/\s+/);
  return html`<p class="hk-trong hk-ten" style="--dai:${Math.max(...tu.map(doDai))};--dong:${tu.length}">${tu.map((w, i) => html`${i ? ' ' : ''}<span>${w}</span>`)}</p>`;
};

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Cột hai bên trên máy tính (cùng phía với tên): tên cha mẹ và một buổi lễ; thiếu buổi thì ghi ngày cưới
function cotNha(ctx, side) {
  const { events, main, date } = ctx;
  const f = giaDinh(ctx, thuTu(ctx)[side]);
  const chinh = events.indexOf(main);
  const i = side === 0 ? 0 : (chinh > 0 ? chinh : 1);
  const e = events[i];
  const p = parts(main?.date || date);
  return html`
  <div class="hk-nha ${side ? 'g' : 't'}">
    ${f ? html`
      ${f.side ? html`<p class="hk-ben">${f.side}</p>` : ''}
      ${f.father || f.mother ? html`<p class="hk-cha-me">${f.father ? html`<span>Ông ${f.father}</span>` : ''}${f.mother ? html`<span>Bà ${f.mother}</span>` : ''}</p>` : ''}` : ''}
    ${e ? html`
      <div data-ev="${i}">
        <p class="hk-gio">${fmt.time(e.date)}</p>
        <p><b>${e.title}</b></p>
        ${e.venue ? html`<p>${e.venue}</p>` : ''}
      </div>` : html`
      <div>
        <p class="hk-gio">${p ? `${p.dd}.${p.mm}` : ''}</p>
        <p><b>${p ? `${p.weekday}, năm ${p.y}` : ''}</b></p>
        ${main?.lunar ? html`<p>${main.lunar}</p>` : ''}
      </div>`}
  </div>`;
}

// Chữ trên bìa của một buổi lễ: ngày và giờ trong hai ô dưới, nơi tổ chức, dòng ngày ở chân
function chuBuoi(ctx, buoi) {
  const { city, date } = ctx;
  const when = buoi?.date || date;
  const p = parts(when);
  const venue = (buoi?.venue || '').trim();
  const ngan = venue && doDai(venue) <= NOI_TOI_DA;
  const kemTp = ngan && city && !venue.includes(city) && doDai(`${venue}, ${city}`) <= NOI_TOI_DA;
  return {
    so: p ? `${p.dd}.${p.mm}` : '',
    thu: p ? `${p.weekday}, ${p.y}` : '',
    gio: fmt.time(when),
    noi: ngan ? (kemTp ? `${venue}, ${city}` : venue) : city,
    ngay: ngayDu(p),
    tai: venue && !ngan ? venue : '',
  };
}

// Trang bìa và cảnh đầu dùng chung một khung để hai lớp chồng khít khi bìa mờ đi
function trangHy(ctx, { tach = false, nut }) {
  const { names: n, main, events, texts: t } = ctx;
  const chu = chuBuoi(ctx, main);
  // Mọi buổi, để trình duyệt đổi chữ trên bìa theo nhóm khách
  const buoi = JSON.stringify(events.map(e => chuBuoi(ctx, e)));
  return html`
  <div class="hk-bia" data-chinh="${Math.max(0, events.indexOf(main))}" data-buoi="${buoi}">
    <p class="hk-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
    ${cotNha(ctx, 0)}
    <div class="hk-khung">
      <div class="hk-chu${tach ? ' tach' : ''}">
        ${chuHy(oTen(n.first), html`<div class="hk-trong"><p class="hk-so" data-o="so">${chu.so}</p><p class="hk-phu" data-o="thu">${chu.thu}</p></div>`)}
        ${chuHy(oTen(n.second), html`<div class="hk-trong"><p class="hk-so" data-o="gio">${chu.gio}</p>${chu.noi ? html`<p class="hk-phu" data-o="noi">${chu.noi}</p>` : ''}</div>`)}
      </div>
    </div>
    ${cotNha(ctx, 1)}
    <div class="hk-chan">
      <p>${t.ceremony}, <span data-o="ngay">${chu.ngay}</span><span class="hk-tai" data-o="tai" ${chu.tai ? '' : raw('hidden')}>tại ${chu.tai}</span></p>
      ${nut}
    </div>
  </div>`;
}

// Khách theo nhóm không được mời buổi chính: bìa ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  const bia = root.querySelector('.hk-bia');
  if (!bia || !moi.length || moi.includes(+bia.dataset.chinh)) return;
  const chu = JSON.parse(bia.dataset.buoi || '[]')[moi[0]];
  if (!chu) return;
  for (const o of ['so', 'thu', 'gio', 'noi', 'ngay']) {
    const el = bia.querySelector(`[data-o="${o}"]`);
    if (el) el.textContent = chu[o];
  }
  const tai = bia.querySelector('[data-o="tai"]');
  if (tai) { tai.textContent = `tại ${chu.tai}`; tai.hidden = !chu.tai; }
}

// Thu nhỏ chữ trong ô khẩu khi tên hoặc nơi chốn dài hơn ô (mọi phông, mọi khổ màn hình)
function vuaO(root) {
  const o = [...root.querySelectorAll('.hk-khau')].filter(k => k.firstElementChild);
  const chinh = () => o.forEach(khau => {
    const trong = khau.firstElementChild;
    khau.style.removeProperty('--thu');
    if (!khau.clientWidth) return;
    const rong = khau.clientWidth - 4, cao = khau.clientHeight - 2;
    const tran = () => trong.offsetHeight > cao || [...trong.querySelectorAll('span, p')].some(x => x.scrollWidth > rong + 1);
    for (let thu = .94; thu > .4 && tran(); thu -= .06) khau.style.setProperty('--thu', thu.toFixed(2));
  });
  chinh();
  document.fonts?.ready.then(chinh);
  document.fonts?.addEventListener?.('loadingdone', chinh);
  addEventListener('resize', chinh, { passive: true });
}

// Các khối trượt vào khi cuộn tới (chỉ đổi vị trí, chữ luôn rõ)
function truotKhoi() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('hk-hien');
    io.unobserve(e.target);
  }), { threshold: .08 });
  document.querySelectorAll('.theme-hy-khoi .sh-scene .hk-khoi').forEach(el => { el.classList.add('hk-cho'); io.observe(el); });
}

function nguoi(ctx, vai, src) {
  const groom = vai === 'groom';
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const f = giaDinh(ctx, vai);
  const con = f ? [f.father ? `ông ${f.father}` : '', f.mother ? `bà ${f.mother}` : ''].filter(Boolean) : [];
  const nhan = groom ? 'Chú rể' : 'Cô dâu';
  return html`
  <article class="hk-nguoi ${groom ? 'trai' : 'gai'}${src ? '' : ' khong-anh'}">
    ${src ? html`<figure class="hk-anh hk-khoi"><img src="${src}" alt="${nhan} ${ten}" loading="lazy"></figure>` : ''}
    <div class="hk-ly-lich hk-khoi">
      <h2>${nhan}</h2>
      <p class="hk-ho-ten">${ten}</p>
      ${con.length ? html`<p class="hk-con">${con.map((x, i) => html`<span>${i ? 'và' : 'Con của'} ${x}</span>`)}</p>` : ''}
      ${f?.address ? html`<p>${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

export default defineTheme({
  id: 'hy-khoi',
  name: 'Hỷ Khối',
  version: '1.0.0',
  tier: 'premium',
  layout: 'custom',
  voice: 'trang-trong',
  themeColor: '#fff6f0',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,500;12..96,75..100,800&display=swap',
  tagline: 'Chữ Song Hỷ dựng bằng khối son, tên và ngày cưới nằm trong lòng chữ.',
  gateMs: 820,
  moment: {
    id: 'ghep-hy',
    verb: 'join',
    verbLabel: 'Ghép chữ Song Hỷ',
    trigger: 'click',
    durationMs: 800,
    easing: 'cubic-bezier(.7, 0, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '4:5', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 16 },
    },
  },
  palettes: [
    { id: 'son-nga', name: 'Son ngà', swatch: ['#c4210f', '#fff6f0'], themeColor: '#fff6f0', vars: { '--hk-son': '#c4210f', '--hk-son-nhat': '#e4604f', '--hk-nga': '#fff6f0', '--hk-phan': '#f6d3cb', '--hk-man': '#3a0b12', '--hk-kim': '#c7963a' } },
    { id: 'man-chin', name: 'Mận chín', swatch: ['#8e1740', '#fbf3ef'], themeColor: '#fbf3ef', vars: { '--hk-son': '#8e1740', '--hk-son-nhat': '#c25678', '--hk-nga': '#fbf3ef', '--hk-phan': '#eed3d8', '--hk-man': '#2e0a1c', '--hk-kim': '#b98d4a' } },
    { id: 'ngoc-bich', name: 'Ngọc bích', swatch: ['#0e5a48', '#f8f5ea'], themeColor: '#f8f5ea', vars: { '--hk-son': '#0e5a48', '--hk-son-nhat': '#4f9a84', '--hk-nga': '#f8f5ea', '--hk-phan': '#d3e4d6', '--hk-man': '#0a2a22', '--hk-kim': '#c29a45' } },
  ],
  defaults: {
    texts: {
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      rsvpLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
      thanks: 'đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  scenes: [
    /* ===== 1. Bìa: hai chữ Hỷ chờ ghép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => trangHy(ctx, { tach: true, nut: html`<button type="button" class="hk-nut" data-open>Mở thiệp</button>` }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        vuaO(el);
        el.querySelector('[data-open]')?.addEventListener('click', () => {
          el.querySelector('.hk-chu').classList.remove('tach');
          ctx.open();
        });
      },
    },

    /* ===== 2. Thiệp đã mở ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => html`
        <h1 class="sh-sr">Lễ thành hôn của ${ctx.names.first} và ${ctx.names.second}</h1>
        ${trangHy(ctx, { nut: html`<a class="hk-nut" href="#xac-nhan">Xác nhận tham dự</a>` })}`,
      mount(el, ctx) {
        theoNhom(el, ctx);
        vuaO(el);
        el.querySelector('a.hk-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        ambient(ctx, { shape: 'giay', colors: ['var(--son)', 'var(--son-nhat)', 'var(--son)', 'var(--kim)'], count: 18 });
        ctx.on('open', () => { if (!ctx.reduced) truotKhoi(); });
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['countdown'],
      render: ctx => {
        const { names: n, main, date, families } = ctx;
        const when = main?.date || date;
        const p = parts(when);
        return html`
        <div class="hk-luoi">
          <div class="hk-o son hk-rong hk-moi-o hk-khoi">
            <div>
              <h2>${ctx.texts.ceremony}</h2>
              <p class="hk-loi">${ctx.texts.inviteKicker} ${ctx.guest('Quý khách')} đến dự lễ thành hôn của</p>
              <p class="hk-doi"><span>${n.firstFull}</span> <i>và</i> <span>${n.secondFull}</span></p>
              <p class="hk-ngay">${p ? `${p.weekday}, ${ngayDu(p)}` : ''}</p>
              ${main?.lunar ? html`<p>${main.lunar}</p>` : ''}
              <p class="hk-mong">${families.length ? 'Hai gia đình' : 'Chúng tôi'} rất mong được đón tiếp.</p>
            </div>
            ${calendar(ctx, { date: when })}
          </div>
          <div class="hk-o phan hk-rong hk-con-lai hk-khoi">
            <p>Đếm ngược đến ngày cưới</p>
            ${countdown(ctx, { done: 'Chúng tôi đã về chung một nhà' })}
          </div>
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-ho', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chonAnh(ctx);
        return html`${thuTu(ctx).map(v => nguoi(ctx, v, anh[v]))}`;
      },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places }) => {
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');
        return html`
        <div class="hk-luoi">
          <h2 class="hk-muc hk-rong">Thời gian và địa điểm</h2>
          <div class="hk-cac-buoi hk-rong">
            ${events.map((e, i) => html`
              <article class="hk-o hk-buoi hk-khoi ${['phan', 'man', 'vien', 'son'][i % 4]}" data-ev="${i}">
                <p class="hk-gio">${fmt.time(e.date)}</p>
                <h3>${e.title}</h3>
                <p class="hk-ngay"><span>${parts(e.date)?.weekday}</span> <span>${fmt.short(e.date)}</span></p>
                ${e.lunar ? html`<p>${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="hk-noi">${e.venue}</p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                <p class="hk-lien-ket">
                  ${duong(e) ? html`<a href="${duong(e)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </article>`)}
          </div>
        </div>`;
      },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chonAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2 class="hk-muc">Album ảnh cưới</h2>
        <div class="hk-xep">${chonAnh(ctx).album.map((src, i) => html`
          <figure class="hk-anh hk-khoi"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`)}
        </div>`,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="hk-luoi">
          <div class="hk-o son hk-nua hk-hen hk-khoi">
            ${hyNho('tach')}
            <p class="hk-loi">${ctx.texts.rsvpLead}</p>
          </div>
          <div class="hk-o phan hk-nua hk-khoi">
            <h2>Xác nhận tham dự</h2>
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận' })}
          </div>
        </div>`,
      // Gửi xong: hai nửa chữ Hỷ nhỏ ghép lại
      mount(el, ctx) {
        ctx.on('rsvp', () => el.querySelector('.hk-nho')?.classList.remove('tach'));
      },
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts }) => html`
        <div class="hk-luoi accounts">
          <h2 class="hk-muc hk-rong">Mừng cưới</h2>
          <div class="hk-cac-tk hk-rong">
            ${accounts.map((a, i) => html`
              <article class="hk-o hk-tk hk-khoi ${i % 2 ? 'man' : 'phan'}">
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qrUrl(a, 'Mung cuoi') ? html`<img class="qr" data-sh="qr" src="${qrUrl(a, 'Mung cuoi')}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="200" height="200">` : ''}
                ${a.bank ? html`<p><b>${a.bank}</b></p>` : ''}
                ${a.number ? html`<p class="hk-stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" class="hk-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              </article>`)}
          </div>
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="hk-luoi">
          <div class="hk-o vien hk-nua hk-khoi">
            <h2>Sổ lời chúc</h2>
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
          </div>
          <div class="hk-nua hk-so-chuc">${wishList(ctx)}</div>
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, main, date, texts: t } = ctx;
        const { thanks } = chonAnh(ctx);
        return html`
        <div class="hk-ket${thanks ? '' : ' khong-anh'}">
          ${thanks ? html`<figure class="hk-anh hk-khoi"><img src="${thanks}" alt="${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <div class="hk-o son hk-khoi">
            ${hyNho()}
            <h2>Lời cảm ơn</h2>
            <p class="hk-loi">Cảm ơn ${ctx.guest('quý khách')} ${t.thanks}</p>
            <p class="hk-doi"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
            <p>${ngayDu(parts(main?.date || date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

// Mẫu "Song Hỷ Gốc": thiệp cưới đỏ vàng truyền thống, bản dựng lại từ tấm thiệp đầu tiên của dự án.
//   Bìa: tấm thiệp lụa đỏ viền vàng, đôi đèn lồng, huy hiệu Song Hỷ 囍 nằm đúng đường cắt giữa thiệp.
//   Bấm "Mở thiệp": thiệp tách làm hai theo đường cắt, nửa trên bay lên, nửa dưới hạ xuống, huy hiệu vỡ đôi,
//   ánh vàng ùa ra từ khe, cánh hoa và vụn vàng bung, rồi vào ảnh cưới.
//   Bên trong theo thứ tự thiệp gốc: lời mời, Cô dâu và Chú rể, sự kiện, đếm ngược và lịch, album, hồi âm, lời chúc, mừng cưới.
// Ảnh dùng: images.hero, images.invite, images.couple, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một lần).
import { defineTheme, raw, html, br, rsvpForm, wishForm, wishList, countdown, calendar, ambient, reveal, mapUrl, qrUrl, parts, fmt, hoverFx, burst, perform, dragOpen, parallax } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;

// Mỗi ảnh một chỗ: ô có ảnh riêng thì dùng ảnh đó, ô trống lấy ảnh chưa dùng trong album, album giữ phần còn lại
function chonAnh(ctx) {
  const dung = new Set();
  const rieng = ctx.data.images || {};
  const lay = slot => {
    const src = rieng[slot] ? ctx.img(slot) : ctx.album.find(x => !dung.has(x)) || '';
    if (!src || dung.has(src)) return '';
    dung.add(src);
    return src;
  };
  const hero = lay('hero'), invite = lay('invite'), couple = lay('couple');
  let thanks = rieng.thanks ? lay('thanks') : '';
  const album = [...new Set(ctx.album)].filter(src => !dung.has(src));
  if (!thanks && album.length > 1) thanks = album.pop();
  return { hero, invite, couple, thanks, album };
}

/* ---------- Hình vẽ tĩnh tự viết ---------- */
// Chữ Song Hỷ trong khung 200 x 200
const HY = 'M22 24h70v11h-70zM51 8h12v17h-12zM51 34h12v16h-12zM31 49h52v11h-52zM27 70h62v37h-62zM38 80v17h40v-17zM33 112H46L55 129H42zM70 112H83L74 129H61zM13 134h88v12h-88zM23 154h70v39h-70zM35 165v17h46v-17zM108 24h70v11h-70zM137 8h12v17h-12zM137 34h12v16h-12zM117 49h52v11h-52zM111 70h62v37h-62zM122 80v17h40v-17zM167 112H154L145 129H158zM130 112H117L126 129H139zM99 134h88v12h-88zM107 154h70v39h-70zM119 165v17h46v-17z';
const so = n => Math.round(n * 10) / 10;
const diem = (r, a) => `${so(200 + r * Math.cos(a * Math.PI / 180))} ${so(200 + r * Math.sin(a * Math.PI / 180))}`;
const VANH = Array.from({ length: 24 }, (_, i) => { const a = i * 15; return `M${diem(168, a - 7.2)}Q${diem(192, a - 6)} ${diem(196, a)}Q${diem(192, a + 6)} ${diem(168, a + 7.2)}Z`; }).join('');
const HAT = Array.from({ length: 40 }, (_, i) => { const [x, y] = diem(143, i * 9).split(' '); return `<circle cx="${x}" cy="${y}" r="2.6"/>`; }).join('');

// Huy hiệu vàng trọn vẹn; mỗi nửa thiệp vẽ một bản, đường cắt ngang qua tâm
const huyHieu = ma => raw(`<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="sy-v-${ma}" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="370" y2="380">
<stop offset="0" style="stop-color:#8f6420"/><stop offset=".2" style="stop-color:var(--kim)"/><stop offset=".34" style="stop-color:#fff1c4"/><stop offset=".5" style="stop-color:var(--kim)"/><stop offset=".66" style="stop-color:#9a6f26"/><stop offset=".82" style="stop-color:var(--kim-sang)"/><stop offset="1" style="stop-color:#82581a"/>
</linearGradient>
<radialGradient id="sy-n-${ma}" gradientUnits="userSpaceOnUse" cx="200" cy="140" r="240">
<stop offset="0" style="stop-color:var(--sang)"/><stop offset=".6" style="stop-color:var(--son)"/><stop offset="1" style="stop-color:var(--sau)"/>
</radialGradient>
</defs>
<path d="${VANH}" fill="url(#sy-v-${ma})"/>
<circle cx="200" cy="200" r="170" fill="url(#sy-v-${ma})"/>
<circle cx="200" cy="200" r="161" fill="none" stroke="#5a3a0a" stroke-width="2" opacity=".6"/>
<circle cx="200" cy="200" r="155" fill="url(#sy-n-${ma})"/>
<g fill="url(#sy-v-${ma})">${HAT}</g>
<circle cx="200" cy="200" r="122" fill="none" stroke="url(#sy-v-${ma})" stroke-width="1.6"/>
<g transform="translate(200 202) scale(1.02) translate(-100 -101)">
<path d="${HY}" fill="#2b0206" opacity=".5" transform="translate(2.5 5)"/>
<path d="${HY}" fill="url(#sy-v-${ma})" stroke="#fff1c2" stroke-width=".7"/>
</g>
</svg>`);

const denLong = ma => raw(`<svg viewBox="0 0 100 200" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="sy-den-${ma}" cx="44%" cy="46%" r="62%"><stop offset="0" stop-color="#ffdf9c"/><stop offset=".28" stop-color="#f4663a"/><stop offset=".68" stop-color="#bd121d"/><stop offset="1" stop-color="#4e0308"/></radialGradient>
<linearGradient id="sy-dai-${ma}" x1="0" x2="1"><stop offset="0" stop-color="#79500f"/><stop offset=".34" stop-color="#fff0ba"/><stop offset=".62" stop-color="#c5943c"/><stop offset="1" stop-color="#65420b"/></linearGradient>
</defs>
<path d="M50 0V14" stroke="#d3a64e" stroke-width="2"/>
<path d="M29 24C-6 36-6 104 29 116H71C106 104 106 36 71 24Z" fill="url(#sy-den-${ma})"/>
<g fill="none" stroke="#ffd58a" stroke-opacity=".5" stroke-width="1"><path d="M38 24C16 42 16 98 38 116M50 24V116M62 24C84 42 84 98 62 116M31 24C1 38 1 102 31 116M69 24C99 38 99 102 69 116"/></g>
<g fill="url(#sy-dai-${ma})"><rect x="40" y="10" width="20" height="7" rx="2"/><rect x="25" y="15" width="50" height="12" rx="4"/><rect x="25" y="113" width="50" height="12" rx="4"/><rect x="38" y="125" width="24" height="6" rx="2"/><circle cx="50" cy="140" r="7"/><rect x="43" y="146" width="14" height="8" rx="2"/></g>
<g stroke="#e4b552" stroke-width="1.3" stroke-linecap="round" fill="none"><path d="M45 154Q42 172 39 192M48 154Q47 175 45 196M50 154V194M52 154Q53 175 55 196M55 154Q58 172 61 192M43 154Q38 168 34 184M57 154Q62 168 66 184"/></g>
</svg>`);

/* ---------- Chữ theo buổi lễ ---------- */
// Bìa, màn đầu và lời mời ghi giờ của buổi chính; khách theo nhóm thấy giờ của buổi mình được mời
function chuBuoi(ctx, buoi) {
  const when = buoi?.date || ctx.date;
  const p = parts(when);
  const venue = (buoi?.venue || '').trim();
  return {
    gio: /T[0-9]{2}/.test(when || '') ? fmt.time(when) : '',
    thu: p?.weekday || '',
    ngay: p?.dd || '',
    thang: p ? `Tháng ${p.mo}` : '',
    nam: p ? String(p.y) : '',
    cham: p ? `${p.dd} · ${p.mm} · ${p.y}` : '',
    dai: p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '',
    noi: [venue, ctx.city && !venue.includes(ctx.city) ? ctx.city : ''].filter(Boolean).join(', '),
    am: buoi?.lunar || '',
  };
}
const chinhCua = ctx => Math.max(0, ctx.events.indexOf(ctx.main));
const theoBuoi = ctx => ({ chinh: chinhCua(ctx), chu: chuBuoi(ctx, ctx.main), tatCa: JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e))) });

// Khách theo nhóm không được mời buổi chính: đổi sang buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  root.querySelectorAll('[data-buoi]').forEach(khoi => {
    if (!moi.length || moi.includes(+khoi.dataset.chinh)) return;
    const chu = JSON.parse(khoi.dataset.buoi || '[]')[moi[0]];
    if (!chu) return;
    khoi.querySelectorAll('[data-o]').forEach(el => {
      el.textContent = chu[el.dataset.o] || '';
      el.hidden = !chu[el.dataset.o];
    });
  });
}
const o = (chu, ten, the = 'span') => the === 'b'
  ? html`<b data-o="${ten}" ${chu[ten] ? '' : raw('hidden')}>${chu[ten]}</b>`
  : html`<span data-o="${ten}" ${chu[ten] ? '' : raw('hidden')}>${chu[ten]}</span>`;

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

const tieuDe = (chu, cls = '') => html`<header class="sy-td sy-vao ${cls}"><h2>${chu}</h2><div class="sy-gach" aria-hidden="true"><i class="sy-hy"></i></div></header>`;
const hyVang = (cls = '') => html`<i class="sy-hy ${cls}" aria-hidden="true"></i>`;


/* ---------- Màn đầu (dùng cả cho bản xem trước ngay sau tấm bìa trên máy tính) ---------- */
// xem = true: bản trang trí đặt sau hai nửa thiệp, cùng bố cục với màn đầu để cảnh mở rơi đúng chỗ. Ảnh vẽ bằng nền, không thêm thẻ ảnh.
function manDau(ctx, xem) {
  const { names: n, texts: t } = ctx;
  const { chinh, chu, tatCa } = theoBuoi(ctx);
  const { hero } = chonAnh(ctx);
  const vao = (cls = '') => (xem ? '' : `sy-vao ${cls}`);
  return html`
  <div class="sy-dau${hero ? '' : ' khong-anh'}${xem ? ' sy-xem' : ''}" data-chinh="${chinh}" data-buoi="${tatCa}">
    <div class="sy-dau-chu">
      <div class="sy-an ${vao('x-xoay')}" aria-hidden="true">${hyVang()}</div>
      <p class="sy-nho ${vao('x-phong')}">${t.dauTrang || t.ceremony}</p>
      <h1 class="sy-dau-ten"><span class="${vao('x-trai')}">${n.first}</span> <i class="${vao('x-xoay')}">&amp;</i> <span class="${vao('x-phai')}">${n.second}</span></h1>
      <p class="sy-dau-ngay ${vao('x-phong')}">${o(chu, 'thu')} · ngày ${o(chu, 'ngay')} ${o(chu, 'thang')} năm ${o(chu, 'nam')}</p>
      <div class="sy-noi-dau ${vao()}">
        ${ctx.kind === 'cam-on' ? '' : html`<p>Vào lúc ${o(chu, 'gio', 'b')}</p>`}
        <p>${o(chu, 'noi')}</p>
      </div>
      ${!ctx.has('rsvp') ? '' : html`<div class="${vao('x-phong')}">${xem ? html`<span class="sy-nut vang">Xác nhận tham dự</span>` : html`<a class="sy-nut vang" href="#xac-nhan">Xác nhận tham dự</a>`}</div>`}
    </div>
    ${hero ? (xem
      ? html`<div class="sy-dau-anh" style="--anh: url('${hero}')"><div class="sy-xem-anh"></div></div>`
      : html`<figure class="sy-dau-anh sy-vao"><img src="${hero}" alt="${n.first} và ${n.second}" fetchpriority="high"></figure>`) : ''}
  </div>`;
}

/* ---------- Bìa: tấm thiệp đóng, thiệp tách hai theo đường cắt ---------- */
const trangTri = ma => html`
  <div class="sy-in">
    <i class="sy-khung"></i>
    <i class="sy-long t">${denLong(`${ma}t`)}</i>
    <i class="sy-long p">${denLong(`${ma}p`)}</i>
    <div class="sy-huy"><i class="sy-vang-quanh"></i>${huyHieu(ma)}</div>
  </div>`;

function bia(ctx) {
  const { names: n, texts: t } = ctx;
  const { chinh, chu, tatCa } = theoBuoi(ctx);
  const dai = Math.max(doDai(n.first), doDai(n.second), 6);
  return html`
  <div class="sy-bia" data-chinh="${chinh}" data-buoi="${tatCa}" style="--dai:${dai}">
    <div class="sy-sau" aria-hidden="true"><i class="sy-hy"></i>${manDau(ctx, true)}</div>
    <div class="sy-nua tren" aria-hidden="true">${trangTri('a')}</div>
    <div class="sy-nua duoi" aria-hidden="true">${trangTri('b')}</div>
    <i class="sy-khe" aria-hidden="true"></i>
    <div class="sy-huy-nut" role="button" tabindex="0" aria-label="Mở thiệp"><i class="sy-vang-quanh"></i>${huyHieu('c')}</div>
    <div class="sy-bia-chu">
      <p class="sy-kinh-tren">${t.cover}</p>
      <div class="sy-cho-huy" aria-hidden="true"></div>
      <h1 class="sy-bia-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></h1>
      <p class="sy-bia-ngay">${o(chu, 'gio')} ${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
      <div class="sy-bia-khach">
        <p class="sy-kinh">${t.inviteKicker}</p>
        <p class="sy-khach">${ctx.guest('Quý khách')}</p>
        <button type="button" class="sy-nut vang" data-open data-ritual>Mở thiệp</button>
        <button type="button" class="sy-bo" data-skip>Xem thiệp ngay</button>
      </div>
    </div>
    <div class="sy-phao" aria-hidden="true"></div>
  </div>`;
}

// Cánh hoa, giấy đỏ và vụn vàng bung ra từ khe giữa thiệp
function banPhao(lop) {
  if (!lop || lop.childElementCount) return;
  const le = (i, k) => ((i * k + 13) % 101) / 101;
  const rong = Math.max(innerWidth, 360), cao = innerHeight;
  const manh = document.createDocumentFragment();
  for (let i = 0; i < 56; i++) {
    const el = document.createElement('i');
    const goc = (i / 56) * Math.PI * 2 + le(i, 7), xa = .2 + le(i, 37) * .58;
    el.className = ['canh', 'vang', 'canh', 'tien'][i % 4];
    const dat = {
      '--x': `${Math.round(Math.cos(goc) * xa * rong)}px`,
      '--y': `${Math.round(Math.sin(goc) * xa * cao * .75)}px`,
      '--r': `${Math.round((le(i, 53) - .5) * 900)}deg`,
      '--s': `${Math.round(8 + le(i, 29) * 15)}px`,
      '--t': `${Math.round(950 + le(i, 61) * 550)}ms`,
    };
    for (const [k, v] of Object.entries(dat)) el.style.setProperty(k, v);
    manh.append(el);
  }
  lop.append(manh);
}

/* ---------- Chú rể, cô dâu ---------- */
function nguoi(ctx, vai) {
  const groom = vai === 'groom';
  const p = ctx.data[vai] || {};
  return html`
  <div class="sy-ben ${groom ? 'trai' : 'gai'} sy-vao ${groom ? 'x-trai' : 'x-phai'}">
    <small>${groom ? 'Chú rể' : 'Cô dâu'}</small>
    <b>${p.full || p.short}</b>
  </div>`;
}

// Một bên gia đình trong lời mời
const nhaMoi = (f, cls) => html`
  <div class="sy-nha sy-vao ${cls}">
    ${f.side ? html`<h3>${f.side}</h3>` : ''}
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<small>${br(f.address)}</small>` : ''}
  </div>`;

const vom = (src, alt, cls = '', loading = 'lazy') => src ? html`<figure class="sy-vom sy-vao x-vom ${cls}"><img src="${src}" alt="${alt}" loading="${loading}"></figure>` : '';

export default defineTheme({
  touch: { shape: 'giay', colors: ['#e6c27a', '#d8352c', '#fff2d6'] },
  id: 'song-hy',
  name: 'Song Hỷ Gốc',
  version: '1.0.0',
  tier: 'premium',
  layout: 'custom',
  voice: 'trang-trong',
  themeColor: '#7a0c12',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Dancing+Script:wght@500;700&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  tagline: 'Tấm thiệp lụa đỏ viền vàng mang chữ Song Hỷ, tách đôi để mở ra ánh sáng ấm và cánh hoa rơi.',
  gateMs: 520,
  moment: {
    id: 'tach-thiep',
    verb: 'open',
    verbLabel: 'Tách tấm thiệp đỏ làm đôi',
    trigger: 'click',
    durationMs: 1700,
    easing: 'cubic-bezier(.7, 0, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh mở đầu' },
      invite: { aspect: '3:4', label: 'Ảnh ở lời mời' },
      couple: { aspect: '3:4', label: 'Ảnh cô dâu chú rể' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 16 },
    },
  },
  palettes: [
    { id: 'do-vang', name: 'Đỏ vàng', swatch: ['#a4161a', '#e6c27a'], themeColor: '#7a0c12', vars: { '--sy-son': '#a4161a', '--sy-sau': '#4a0409', '--sy-sang': '#c7262b', '--sy-kim': '#e6c27a', '--sy-kim-sang': '#f8e3aa', '--sy-kim-dam': '#8a5a0e', '--sy-nga': '#fff8ef', '--sy-nga-dam': '#f7e7cf', '--sy-muc': '#4a2a22' } },
    { id: 'ruou-vang', name: 'Rượu vang', swatch: ['#7a1636', '#dcbc84'], themeColor: '#4d0b22', vars: { '--sy-son': '#7a1636', '--sy-sau': '#3a0818', '--sy-sang': '#9c2a4b', '--sy-kim': '#dcbc84', '--sy-kim-sang': '#f6e2bc', '--sy-kim-dam': '#7c5524', '--sy-nga': '#fdf4ef', '--sy-nga-dam': '#f3e1da', '--sy-muc': '#3f1220' } },
    { id: 'do-cam', name: 'Đỏ cam', swatch: ['#b3361a', '#e8bd6a'], themeColor: '#7a2410', vars: { '--sy-son': '#b3361a', '--sy-sau': '#4d160a', '--sy-sang': '#d25128', '--sy-kim': '#e8bd6a', '--sy-kim-sang': '#fbe3a6', '--sy-kim-dam': '#84560c', '--sy-nga': '#fff6e6', '--sy-nga-dam': '#f8e4c4', '--sy-muc': '#4a2412' } },
  ],
  defaults: {
    texts: {
      cover: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      rsvpLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
      thanks: 'đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      cover: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      thanks: 'đã chung niềm vui cùng gia đình chúng tôi.',
    },
    drop: ['thoi-gian', 'lich'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      cover: 'Thiệp ăn hỏi',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      cover: 'Thiệp cảm ơn',
      dauTrang: 'Cảm ơn đã chung vui',
      inviteKicker: 'Trân trọng cảm ơn',
      dongMoi: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng gia đình chúng tôi.',
    },
    drop: ['thoi-gian', 'lich'],
  },

  scenes: [
    /* ===== 1. Bìa: tấm thiệp đỏ đóng kín ===== */
    {
      id: 'bia', kind: 'gate',
      render: bia,
      mount(el, ctx) {
        theoNhom(el, ctx);
        const bia = el.querySelector('.sy-bia');
        const huy = el.querySelector('.sy-huy-nut');
        let hen = 0;
        // Bấm nút hoặc chính huy hiệu: hạt vàng bung từ điểm bấm, nút lún rồi loé, thiệp tách ngay
        const mo = (x, y) => {
          if (ctx.reduced) return ctx.open();
          if (hen) return;
          burst(ctx, x, y, { colors: ['#f8e3aa', '#e6c27a', '#ffd98a', '#e0525a', '#fff1c4'], count: 18, size: 9, spread: 150 });
          bia.classList.add('sy-mo');
          banPhao(el.querySelector('.sy-phao'));
          hen = setTimeout(() => ctx.open(), 1400);
        };
        const giua = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
        el.querySelector('[data-open]')?.addEventListener('click', e => mo(e.clientX || giua(e.currentTarget)[0], e.clientY || giua(e.currentTarget)[1]));
        huy?.addEventListener('click', e => mo(e.clientX || giua(huy)[0], e.clientY || giua(huy)[1]));
        huy?.addEventListener('keydown', e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          mo(...giua(huy));
        });
        if (huy) hoverFx(ctx, [huy], { tilt: 9 });
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.sy-huy-nut', direction: 'down', distance: 90 });
        el.querySelector('[data-skip]')?.addEventListener('click', () => { clearTimeout(hen); ctx.open(); });
      },
    },

    /* ===== 2. Màn đầu: tên to, ảnh cưới lớn ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => manDau(ctx, false),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.sy-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        reveal(ctx, '.theme-song-hy .sh-scene .sy-vao', { step: 70 });
        perform(ctx, '.theme-song-hy', { colors: ['#f8e3aa', '#e6c27a', '#d8352c', '#fff1c4'] });
        hoverFx(ctx, el.querySelectorAll('.sy-dau-anh'), { tilt: 3 });
        ambient(ctx, { shape: 'canh', colors: ['#e5383b', '#f4cf78', '#f7aca2', '#fff0cf'], count: 15, size: 1.7 });
      },
    },

    /* ===== 3. Lời mời: hai họ, tên đôi, ảnh vòm ===== */
    {
      id: 'loi-moi', label: 'Lời mời',
      render: ctx => {
        const { names: n, families, texts: t } = ctx;
        const { chinh, chu, tatCa } = theoBuoi(ctx);
        const { invite } = chonAnh(ctx);
        const [a, b] = thuTu(ctx).map(v => giaDinh(ctx, v));
        const hai = [a, b].filter(Boolean);
        return html`
        <div class="sy-moi" data-chinh="${chinh}" data-buoi="${tatCa}">
          <div class="sy-an sy-vao x-xoay son" aria-hidden="true">${hyVang('son')}</div>
          ${hai.length ? html`<div class="sy-hai-ho${hai.length > 1 ? '' : ' mot'}">${hai.map((f, i) => nhaMoi(f, i ? 'x-phai' : 'x-trai'))}</div>` : ''}
          <p class="sy-loi sy-vao">${t.inviteKicker} <b>${ctx.guest('quý khách')}</b><br>${t.dongMoi || html`${ctx.announce ? '' : 'đến dự '}${t.ceremony.toLocaleLowerCase('vi')} của ${families.length ? 'con chúng tôi' : 'chúng tôi'}`}</p>
          <p class="sy-doi">
            <span class="sy-vao x-trai">${n.firstFull}</span>
            <i class="sy-vao x-xoay" aria-hidden="true"></i>
            <span class="sy-vao x-phai">${n.secondFull}</span>
          </p>
          ${vom(invite, `${n.first} và ${n.second}`, 'moi')}
          <p class="sy-hon-le sy-vao">${o(chu, 'dai')}</p>
          <p class="sy-am sy-vao">${o(chu, 'am')}</p>
          <p class="sy-mong sy-vao">${ctx.announce ? 'Xin được chia sẻ niềm vui!' : ctx.kind === 'cam-on' ? 'Xin trân trọng cảm ơn!' : 'Rất hân hạnh được đón tiếp!'}</p>
        </div>`;
      },
      mount: theoNhom,
    },

    /* ===== 4. Cô dâu và chú rể ===== */
    {
      id: 'hai-ho', label: 'Cô dâu và chú rể',
      render: ctx => {
        const { couple } = chonAnh(ctx);
        const { names: n } = ctx;
        const [a, b] = thuTu(ctx);
        return html`
        ${tieuDe('Cô dâu và chú rể')}
        <div class="sy-cap${couple ? '' : ' khong-anh'}">
          ${vom(couple, `${n.first} và ${n.second}`, 'cap')}
          <div class="sy-ten-doi">
            ${nguoi(ctx, a)}
            <div class="sy-an sy-vao x-xoay" aria-hidden="true">${hyVang()}</div>
            ${nguoi(ctx, b)}
          </div>
          <p class="sy-dan sy-vao">“Hạnh phúc là khi đi cùng nhau thật lâu.”</p>
        </div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places }) => {
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        <div class="sy-cac-buoi">
          ${events.map((e, i) => {
            const p = parts(e.date);
            return html`
            <article class="sy-buoi sy-vao ${i % 2 ? 'x-phai' : 'x-trai'}" data-ev="${i}">
              <div class="sy-buoi-ngay" aria-hidden="${p ? 'false' : 'true'}">${p ? html`<b>${p.dd}</b><span>Tháng ${p.mo}</span>` : html`<i class="sy-hy"></i>`}</div>
              <div class="sy-buoi-tin">
                <h3>${e.title}</h3>
                <p class="sy-gio">${fmt.time(e.date)}${p ? html` · ${p.weekday}, ${p.dd}/${p.mm}/${p.y}` : ''}</p>
                ${e.lunar ? html`<p class="sy-am">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="sy-noi">${e.venue}</p>` : ''}
                ${e.address ? html`<p class="sy-dia">${br(e.address)}</p>` : ''}
                <p class="sy-lien-ket">
                  ${duong(e) ? html`<a class="sy-nut son" href="${duong(e)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a class="sy-nut vien" href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </div>
            </article>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Đếm ngược và lịch ===== */
    {
      id: 'lich', label: 'Đếm ngược đến ngày cưới', provides: ['countdown'],
      render: ctx => html`
        ${tieuDe(ctx.kind === 'an-hoi' ? 'Đếm ngược đến ngày ăn hỏi' : 'Đếm ngược đến ngày cưới')}
        <div class="sy-hai-cot">
          <div class="sy-dem sy-vao x-phong">
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
            <p>Hẹn gặp quý khách trong ngày vui của chúng tôi.</p>
          </div>
          <div class="sy-khung-lich sy-vao x-the">${calendar(ctx, { date: ctx.main?.date || ctx.date })}</div>
        </div>`,
    },

    /* ===== 7. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chonAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        <div class="sy-xep">${chonAnh(ctx).album.map((src, i) => html`
          <figure class="sy-khung-anh sy-vao ${i % 2 ? 'x-phai' : 'x-trai'}"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`)}
        </div>`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="sy-hai-cot">
          <div class="sy-hen">
            ${tieuDe('Xác nhận tham dự')}
            <p class="sy-vao">${ctx.texts.rsvpLead}</p>
          </div>
          <div class="sy-phieu sy-vao x-the">
            <div class="sy-dau-an" aria-hidden="true">${hyVang('son')}</div>
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
        </div>`,
      // Gửi xong: triện Song Hỷ đóng xuống phiếu
      mount(el, ctx) {
        ctx.on('rsvp', () => el.querySelector('.sy-phieu')?.classList.add('sy-da-gui'));
      },
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        <div class="sy-hai-cot">
          <div class="sy-viet sy-vao x-the">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          <div class="sy-so-chuc sy-vao">${wishList(ctx)}</div>
        </div>`,
    },

    /* ===== 10. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts }) => html`
        <div class="accounts">
          ${tieuDe('Mừng cưới')}
          <div class="sy-cac-bao">
            ${accounts.map((a, i) => html`
              <article class="sy-bao sy-vao ${i % 2 ? 'x-phai' : 'x-trai'}">
                <div class="sy-nap" aria-hidden="true"></div>
                <div class="sy-trien" aria-hidden="true">${hyVang()}</div>
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qrUrl(a, 'Mung cuoi') ? html`<img class="qr" data-sh="qr" src="${qrUrl(a, 'Mung cuoi')}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="200" height="200">` : ''}
                ${a.bank ? html`<p><b>${a.bank}</b></p>` : ''}
                ${a.number ? html`<p class="sy-stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" class="sy-nut son" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
              </article>`)}
          </div>
        </div>`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t } = ctx;
        const { chinh, chu, tatCa } = theoBuoi(ctx);
        const { thanks } = chonAnh(ctx);
        return html`
        <div class="sy-ket${thanks ? '' : ' khong-anh'}" data-chinh="${chinh}" data-buoi="${tatCa}">
          ${thanks ? html`<figure class="sy-ket-anh"><img src="${thanks}" alt="${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <div class="sy-ket-chu">
            <div class="sy-an sy-vao x-xoay" aria-hidden="true">${hyVang()}</div>
            <h2 class="sy-vao x-phong">Lời cảm ơn</h2>
            <p class="sy-vao">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks}`}</p>
            <p class="sy-ky sy-vao x-phong">${n.first} <i>&amp;</i> ${n.second}</p>
            <p class="sy-ngay-ket sy-vao">${o(chu, 'cham')}</p>
          </div>
        </div>`;
      },
      mount: theoNhom,
    },
  ],
});

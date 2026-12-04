// Mẫu "Hỷ Khối": lễ cưới truyền thống, sơn son thếp vàng.
//   Bìa: hai cánh cổng sơn son đóng kín, chữ Song Hỷ 囍 bằng vàng chia đôi trên hai cánh, bức hoành ghi tên, đôi đèn lồng.
//   Bấm "Mở thiệp": khe cửa loé sáng, hai cánh mở 3D ra ngoài, ánh vàng ùa ra, cánh hoa và giấy đỏ bung, rồi vào ảnh cưới.
//   Bên trong: các phần son và ngà xen kẽ, khối nào cũng diễn lại mỗi lần lướt tới (reveal của bộ máy), ảnh lớn trôi nhẹ.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một lần).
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
  const hero = lay('hero'), groom = lay('groom'), bride = lay('bride');
  let thanks = rieng.thanks ? lay('thanks') : '';
  const album = [...new Set(ctx.album)].filter(src => !dung.has(src));
  if (!thanks && album.length > 1) thanks = album.pop();
  return { hero, groom, bride, thanks, album };
}

/* ---------- Hình vẽ tĩnh tự viết ---------- */
// Chữ Song Hỷ trong khung 200 x 200
const HY = 'M22 24h70v11h-70zM51 8h12v17h-12zM51 34h12v16h-12zM31 49h52v11h-52zM27 70h62v37h-62zM38 80v17h40v-17zM33 112H46L55 129H42zM70 112H83L74 129H61zM13 134h88v12h-88zM23 154h70v39h-70zM35 165v17h46v-17zM108 24h70v11h-70zM137 8h12v17h-12zM137 34h12v16h-12zM117 49h52v11h-52zM111 70h62v37h-62zM122 80v17h40v-17zM167 112H154L145 129H158zM130 112H117L126 129H139zM99 134h88v12h-88zM107 154h70v39h-70zM119 165v17h46v-17z';
const so = n => Math.round(n * 10) / 10;
const diem = (r, a) => `${so(200 + r * Math.cos(a * Math.PI / 180))} ${so(200 + r * Math.sin(a * Math.PI / 180))}`;
// Vành cánh sen và vành hạt quanh huy hiệu
const CANH_SEN = Array.from({ length: 32 }, (_, i) => { const a = i * 11.25; return `M${diem(174, a - 5.6)}Q${diem(197, a - 5)} ${diem(199, a)}Q${diem(197, a + 5)} ${diem(174, a + 5.6)}Z`; }).join('');
const HAT = Array.from({ length: 52 }, (_, i) => { const [x, y] = diem(144, i * 360 / 52).split(' '); return `<circle cx="${x}" cy="${y}" r="2.7"/>`; }).join('');
const TIA = Array.from({ length: 64 }, (_, i) => { const a = i * 360 / 64; return `M${diem(128, a)}L${diem(i % 2 ? 132 : 137, a)}`; }).join('');

// Một nửa huy hiệu vàng: ben = 't' (cánh trái) hoặc 'p' (cánh phải). Hai nửa khép lại thành 囍 trọn vẹn.
const huyHieu = ben => {
  const id = `hk-${ben}`;
  return raw(`<svg viewBox="${ben === 'c' ? '0 0 400 400' : `${ben === 't' ? 0 : 200} 0 200 400`}" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${id}-v" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="380" y2="380">
<stop offset="0" style="stop-color:#8a5f1a"/><stop offset=".17" style="stop-color:var(--kim)"/><stop offset=".31" style="stop-color:#fff3c9"/><stop offset=".46" style="stop-color:var(--kim)"/><stop offset=".6" style="stop-color:#936a22"/><stop offset=".76" style="stop-color:var(--kim-sang)"/><stop offset=".88" style="stop-color:var(--kim)"/><stop offset="1" style="stop-color:#7a5214"/>
</linearGradient>
<radialGradient id="${id}-n" gradientUnits="userSpaceOnUse" cx="200" cy="150" r="230">
<stop offset="0" style="stop-color:var(--sang)"/><stop offset=".55" style="stop-color:var(--son)"/><stop offset="1" style="stop-color:var(--sau)"/>
</radialGradient>
</defs>
<path d="${CANH_SEN}" fill="url(#${id}-v)"/>
<circle cx="200" cy="200" r="176" fill="url(#${id}-v)"/>
<circle cx="200" cy="200" r="165" fill="none" stroke="#5a3a0a" stroke-width="2" opacity=".7"/>
<circle cx="200" cy="200" r="158" fill="url(#${id}-n)"/>
<circle cx="200" cy="200" r="153" fill="none" stroke="url(#${id}-v)" stroke-width="3"/>
<g fill="url(#${id}-v)">${HAT}</g>
<path d="${TIA}" stroke="url(#${id}-v)" stroke-width="1.6" opacity=".75"/>
<circle cx="200" cy="200" r="123" fill="none" stroke="url(#${id}-v)" stroke-width="1.5"/>
<g transform="translate(200 202) scale(1.06) translate(-100 -101)">
<path d="${HY}" fill="#2b0206" opacity=".55" transform="translate(2.5 5)"/>
<path d="${HY}" fill="url(#${id}-v)" stroke="#fff1c2" stroke-width=".7"/>
</g>
</svg>`);
};

const denLong = ben => raw(`<svg viewBox="0 0 100 196" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="hk-den-${ben}" cx="44%" cy="46%" r="62%"><stop offset="0" stop-color="#ffdf9c"/><stop offset=".28" stop-color="#f4663a"/><stop offset=".68" stop-color="#bd121d"/><stop offset="1" stop-color="#4e0308"/></radialGradient>
<linearGradient id="hk-dai-${ben}" x1="0" x2="1"><stop offset="0" stop-color="#79500f"/><stop offset=".34" stop-color="#fff0ba"/><stop offset=".62" stop-color="#c5943c"/><stop offset="1" stop-color="#65420b"/></linearGradient>
</defs>
<path d="M50 0V14" stroke="#d3a64e" stroke-width="2"/>
<path d="M29 24C-6 36-6 104 29 116H71C106 104 106 36 71 24Z" fill="url(#hk-den-${ben})"/>
<g fill="none" stroke="#ffd58a" stroke-opacity=".5" stroke-width="1"><path d="M38 24C16 42 16 98 38 116M50 24V116M62 24C84 42 84 98 62 116M31 24C1 38 1 102 31 116M69 24C99 38 99 102 69 116"/></g>
<g fill="url(#hk-dai-${ben})"><rect x="40" y="10" width="20" height="7" rx="2"/><rect x="25" y="15" width="50" height="12" rx="4"/><rect x="25" y="113" width="50" height="12" rx="4"/><rect x="38" y="125" width="24" height="6" rx="2"/><circle cx="50" cy="140" r="7"/><rect x="43" y="146" width="14" height="8" rx="2"/></g>
<g stroke="#e4b552" stroke-width="1.3" stroke-linecap="round" fill="none"><path d="M45 154Q42 172 39 190M48 154Q47 175 45 194M50 154V192M52 154Q53 175 55 194M55 154Q58 172 61 190M43 154Q38 168 34 182M57 154Q62 168 66 182"/></g>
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

const tieuDe = (chu, cls = '') => html`<header class="hk-td hk-vao ${cls}"><h2>${chu}</h2></header>`;
const hyVang = (cls = '') => html`<i class="hk-hy ${cls}" aria-hidden="true"></i>`;

/* ---------- Cổng son ---------- */
const canhCong = (ben, cau) => html`
  <div class="hk-canh ${ben}">
    <div class="hk-mat">
      <i class="hk-pano tren"></i><i class="hk-pano giua"></i><i class="hk-pano duoi"></i>
      <i class="hk-dinh"></i><i class="hk-ban-le a"></i><i class="hk-ban-le b"></i>
      <div class="hk-lien">${cau.split(' ').map(t => html`<span>${t}</span>`)}</div>
      <i class="hk-vong-sang"></i>
      <div class="hk-nua">${huyHieu(ben)}</div>
      <i class="hk-bong"></i><i class="hk-toi"></i>
    </div>
    <div class="hk-lung"></div>
    <i class="hk-day"></i>
  </div>`;

function bia(ctx) {
  const { names: n, texts: t } = ctx;
  const { chinh, chu, tatCa } = theoBuoi(ctx);
  const dai = Math.max(doDai(n.first), doDai(n.second), 7);
  return html`
  <div class="hk-cong" data-chinh="${chinh}" data-buoi="${tatCa}">
    <div class="hk-sang" aria-hidden="true"><i></i></div>
    <div class="hk-hai-canh" aria-hidden="true">
      ${canhCong('t', 'Trăm năm tình viên mãn')}
      ${canhCong('p', 'Bạc đầu nghĩa phu thê')}
      <i class="hk-khe"></i>
    </div>
    <div class="hk-bui" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => html`<i style="--i:${i}"></i>`)}</div>
    <div class="hk-long t" aria-hidden="true"><div>${denLong('t')}</div></div>
    <div class="hk-long p" aria-hidden="true"><div>${denLong('p')}</div></div>
    <div class="hk-tren-cong">
      <div class="hk-hoanh" style="--dai:${dai};--doi:${doDai(n.first) + doDai(n.second) + 3}">
        <p class="hk-nho-chu">${ctx.announce ? 'Thiệp báo hỷ' : t.bia || t.ceremony}</p>
        <p class="hk-bia-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
        <p class="hk-bia-ngay">${o(chu, 'gio')} ${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
      </div>
    </div>
    <div class="hk-duoi-cong">
      <div class="hk-the">
        <p class="hk-kinh">${t.inviteKicker}</p>
        <p class="hk-khach">${ctx.guest('Quý khách')}</p>
        <button type="button" class="hk-nut vang" data-open data-ritual>Mở thiệp</button>
        <button type="button" class="hk-bo" data-skip>Xem thiệp ngay</button>
      </div>
    </div>
    <div class="hk-huy-nut" role="button" tabindex="0" aria-label="Mở thiệp">${huyHieu('c')}</div>
    <div class="hk-phao" aria-hidden="true"></div>
  </div>`;
}

// Cánh hoa, giấy đỏ và vụn vàng bung ra từ khe cửa
function banPhao(lop) {
  if (!lop || lop.childElementCount) return;
  const le = (i, k) => ((i * k + 13) % 101) / 101;
  const rong = Math.max(innerWidth, 360), cao = innerHeight;
  const manh = document.createDocumentFragment();
  for (let i = 0; i < 54; i++) {
    const el = document.createElement('i');
    const goc = (i / 54) * Math.PI * 2 + le(i, 7), xa = .22 + le(i, 37) * .56;
    el.className = ['canh', 'giay', 'canh', 'vang'][i % 4];
    const dat = {
      '--x': `${Math.round(Math.cos(goc) * xa * rong)}px`,
      '--y': `${Math.round(Math.sin(goc) * xa * cao * .8)}px`,
      '--r': `${Math.round((le(i, 53) - .5) * 900)}deg`,
      '--s': `${Math.round(8 + le(i, 29) * 15)}px`,
      '--t': `${Math.round(950 + le(i, 61) * 550)}ms`,
    };
    for (const [k, v] of Object.entries(dat)) el.style.setProperty(k, v);
    manh.append(el);
  }
  lop.append(manh);
}

// Ảnh lớn trôi chậm hơn trang khi cuộn (chỉ dịch ảnh trong khung; bản nhẹ đứng yên)
function troiAnh(ctx) {
  if (ctx.reduced) return;
  const anh = [...document.querySelectorAll('.theme-hy-khoi [data-troi] img')];
  if (!anh.length) return;
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) return;
    for (const img of anh) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) continue;
      const lech = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      img.style.translate = `0 ${(-lech * r.height * .055).toFixed(1)}px`;
    }
  };
  const hen = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', hen, { passive: true });
  addEventListener('resize', hen, { passive: true });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') anh.forEach(img => { img.style.translate = ''; }); });
  ve();
}

/* ---------- Chú rể, cô dâu ---------- */
function nguoi(ctx, vai, src) {
  const groom = vai === 'groom';
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const f = giaDinh(ctx, vai);
  const nhan = groom ? 'Chú rể' : 'Cô dâu';
  return html`
  <article class="hk-nguoi ${groom ? 'trai' : 'gai'}${src ? '' : ' khong-anh'}">
    ${src ? html`<figure class="hk-vom hk-vao x-vom"><div data-troi><img src="${src}" alt="${nhan} ${ten}" loading="lazy"></div></figure>` : ''}
    <div class="hk-ly-lich">
      <p class="hk-vai hk-vao x-phong">${nhan}</p>
      <h2 class="hk-ho-ten hk-vao ${groom ? 'x-trai' : 'x-phai'}">${ten}</h2>
      ${f && (f.father || f.mother || f.address) ? html`
      <div class="hk-nha hk-vao">
        ${f.side ? html`<p class="hk-ben">${f.side}</p>` : ''}
        ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
        ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
        ${f.address ? html`<p class="hk-dia-chi">${br(f.address)}</p>` : ''}
      </div>` : ''}
    </div>
  </article>`;
}

export default defineTheme({
  touch: { shape: 'tim', colors: ['#e8c374', '#c9262f', '#fff0cf'] },
  id: 'hy-khoi',
  name: 'Hỷ Khối',
  version: '2.0.0',
  tier: 'premium',
  layout: 'custom',
  voice: 'trang-trong',
  themeColor: '#5a060d',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  tagline: 'Hai cánh cổng sơn son thếp vàng mang chữ Song Hỷ, mở ra ánh sáng ấm và hoa giấy đỏ.',
  gateMs: 520,
  moment: {
    id: 'mo-cong',
    verb: 'open',
    verbLabel: 'Mở cổng son thếp vàng',
    trigger: 'click',
    durationMs: 1800,
    easing: 'cubic-bezier(.6, .04, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh mở đầu' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 4, max: 16 },
    },
  },
  palettes: [
    { id: 'son-son', name: 'Sơn son', swatch: ['#8a0f18', '#e0b45a'], themeColor: '#5a060d', vars: { '--hk-son': '#8a0f18', '--hk-sau': '#4e050b', '--hk-sang': '#b3222a', '--hk-kim': '#dcae55', '--hk-kim-sang': '#f8dfa0', '--hk-kim-dam': '#7b5412', '--hk-nga': '#fbf3e3', '--hk-nga-dam': '#f3e3c6', '--hk-muc': '#42110f' } },
    { id: 'huyet-du', name: 'Huyết dụ', swatch: ['#66102f', '#dcbb82'], themeColor: '#3d0720', vars: { '--hk-son': '#66102f', '--hk-sau': '#36061b', '--hk-sang': '#8e2349', '--hk-kim': '#d6b074', '--hk-kim-sang': '#f5dfb4', '--hk-kim-dam': '#755124', '--hk-nga': '#fbf2ee', '--hk-nga-dam': '#f1ddd6', '--hk-muc': '#3b0d1f' } },
    { id: 'canh-gian', name: 'Cánh gián', swatch: ['#5e2814', '#e2b660'], themeColor: '#30140a', vars: { '--hk-son': '#5e2814', '--hk-sau': '#2e1208', '--hk-sang': '#87401f', '--hk-kim': '#dfb25c', '--hk-kim-sang': '#f8e2a4', '--hk-kim-dam': '#76500f', '--hk-nga': '#faf2e0', '--hk-nga-dam': '#eedfbd', '--hk-muc': '#351a0d' } },
  ],
  defaults: {
    texts: {
      inviteKicker: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      rsvpLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
      thanks: 'đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      inviteKicker: 'Trân trọng báo tin tới',
      thanks: 'đã chung niềm vui cùng gia đình chúng tôi.',
    },
    drop: ['thoi-gian', 'lich'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      bia: 'Thiệp ăn hỏi',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      bia: 'Thiệp cảm ơn',
      dauTrang: 'Cảm ơn đã chung vui',
      inviteKicker: 'Trân trọng cảm ơn',
      dongMoi: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng gia đình chúng tôi.',
    },
    drop: ['thoi-gian', 'lich'],
  },

  scenes: [
    /* ===== 1. Bìa: cổng son đóng kín ===== */
    {
      id: 'bia', kind: 'gate',
      render: bia,
      mount(el, ctx) {
        theoNhom(el, ctx);
        const cong = el.querySelector('.hk-cong');
        const huy = el.querySelector('.hk-huy-nut');
        let hen = 0;
        // Bấm nút hoặc chính huy hiệu: hạt vàng bung từ điểm bấm, cổng mở ngay
        const mo = (x, y) => {
          if (ctx.reduced) return ctx.open();
          if (hen) return;
          burst(ctx, x, y, { colors: ['#f8dfa0', '#dcae55', '#ffd98a', '#e0525a', '#fff3c9'], count: 18, size: 9, spread: 150 });
          cong.classList.add('hk-mo');
          banPhao(el.querySelector('.hk-phao'));
          hen = setTimeout(() => ctx.open(), 1450);
        };
        const giua = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
        const diem = (e, n) => { const [cx, cy] = giua(n); return [e.clientX || cx, e.clientY || cy]; };
        const nut = el.querySelector('[data-open]');
        nut?.addEventListener('click', e => mo(...diem(e, nut)));
        huy?.addEventListener('click', e => mo(...diem(e, huy)));
        huy?.addEventListener('keydown', e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          mo(...giua(huy));
        });
        if (huy) hoverFx(ctx, [huy], { tilt: 9 });
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.hk-huy-nut', direction: 'side', distance: 90 });
        el.querySelector('[data-skip]')?.addEventListener('click', () => { clearTimeout(hen); ctx.open(); });
      },
    },

    /* ===== 2. Màn đầu: ảnh cưới lớn ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { names: n, texts: t } = ctx;
        const { chinh, chu, tatCa } = theoBuoi(ctx);
        const { hero } = chonAnh(ctx);
        return html`
        <div class="hk-dau${hero ? '' : ' khong-anh'}" data-chinh="${chinh}" data-buoi="${tatCa}">
          ${hero ? html`<figure class="hk-dau-anh hk-vao" data-troi><img src="${hero}" alt="${n.first} và ${n.second}" fetchpriority="high"></figure>` : ''}
          <div class="hk-dau-chu">
            <div class="hk-an hk-vao x-xoay" aria-hidden="true">${hyVang()}</div>
            <p class="hk-nho-chu hk-vao x-phong">${t.dauTrang || t.ceremony}</p>
            <h1 class="hk-dau-ten"><span class="hk-vao x-trai">${n.first}</span> <i class="hk-vao x-xoay">&amp;</i> <span class="hk-vao x-phai">${n.second}</span></h1>
            <div class="hk-ngay-to hk-vao x-phong">
              ${o(chu, 'thu')}
              ${o(chu, 'ngay', 'b')}
              <span>${o(chu, 'thang')} ${o(chu, 'nam')}</span>
            </div>
            <div class="hk-noi-dau hk-vao">
              ${ctx.kind === 'cam-on' ? '' : html`<p>Vào lúc ${o(chu, 'gio', 'b')}</p>`}
              <p>${o(chu, 'noi')}</p>
            </div>
            ${!ctx.has('rsvp') ? '' : html`<div class="hk-vao x-phong"><a class="hk-nut vang" href="#xac-nhan">Xác nhận tham dự</a></div>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.hk-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        reveal(ctx, '.theme-hy-khoi .sh-scene .hk-vao', { step: 70 });
        perform(ctx, '.theme-hy-khoi', { colors: ['#f8dfa0', '#dcae55', '#ffd98a', '#e0525a'] });
        troiAnh(ctx);
        hoverFx(ctx, el.querySelectorAll('.hk-dau-anh'), { tilt: 3 });
        ambient(ctx, { shape: 'canh', colors: ['#e5383b', '#f4cf78', '#f7aca2', '#fff0cf'], count: 15, size: 1.7 });
      },
    },

    /* ===== 3. Lời mời ===== */
    {
      id: 'loi-moi', label: 'Lời mời',
      render: ctx => {
        const { names: n, families, texts: t } = ctx;
        const { chinh, chu, tatCa } = theoBuoi(ctx);
        return html`
        <div class="hk-to-moi" data-chinh="${chinh}" data-buoi="${tatCa}">
          <div class="hk-to hk-vao x-the">
            <div class="hk-an hk-vao x-xoay" aria-hidden="true">${hyVang('son')}</div>
            <h2 class="hk-vao">${t.inviteKicker}</h2>
            <p class="hk-khach hk-vao x-phong">${ctx.guest('Quý khách')}</p>
            <p class="hk-vao">${t.dongMoi || html`${ctx.announce ? '' : 'đến dự '}${t.ceremony.toLocaleLowerCase('vi')} của ${families.length ? 'con chúng tôi' : 'chúng tôi'}`}</p>
            <p class="hk-doi">
              <span class="hk-vao x-trai">${n.firstFull}</span>
              <i class="hk-vao x-phong">cùng</i>
              <span class="hk-vao x-phai">${n.secondFull}</span>
            </p>
            <p class="hk-hon-le hk-vao">${o(chu, 'dai')}</p>
            <p class="hk-am hk-vao">${o(chu, 'am')}</p>
            <p class="hk-mong hk-vao">${ctx.announce ? 'Xin được chia sẻ niềm vui!' : ctx.kind === 'cam-on' ? 'Xin trân trọng cảm ơn!' : 'Rất hân hạnh được đón tiếp!'}</p>
          </div>
        </div>`;
      },
      mount: theoNhom,
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-ho', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chonAnh(ctx);
        const [a, b] = thuTu(ctx);
        return html`
        ${nguoi(ctx, a, anh[a])}
        <div class="hk-noi-hai hk-vao x-xoay" aria-hidden="true">${hyVang()}</div>
        ${nguoi(ctx, b, anh[b])}`;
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
        <div class="hk-cac-buoi">
          ${events.map((e, i) => {
            const p = parts(e.date);
            return html`
            <article class="hk-buoi hk-vao ${i % 2 ? 'x-phai' : 'x-trai'}" data-ev="${i}">
              <h3>${e.title}</h3>
              <p class="hk-gio">${fmt.time(e.date)}</p>
              ${p ? html`<p class="hk-lich-to"><span>${p.weekday}</span> <b>${p.dd}</b> <span>Tháng ${p.mo}<br>${p.y}</span></p>` : ''}
              ${e.lunar ? html`<p class="hk-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="hk-noi">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="hk-lien-ket">
                ${duong(e) ? html`<a class="hk-nut son" href="${duong(e)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a class="hk-nut vien" href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch và đếm ngược ===== */
    {
      id: 'lich', label: 'Đếm ngược đến ngày cưới', provides: ['countdown'],
      render: ctx => html`
        ${tieuDe(ctx.kind === 'an-hoi' ? 'Đếm ngược đến ngày ăn hỏi' : 'Đếm ngược đến ngày cưới')}
        <div class="hk-hai-cot">
          <div class="hk-khung-lich hk-vao x-the">${calendar(ctx, { date: ctx.main?.date || ctx.date })}</div>
          <div class="hk-dem hk-vao x-phong">
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
            <p>Hẹn gặp quý khách trong ngày vui của chúng tôi.</p>
          </div>
        </div>`,
    },

    /* ===== 7. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chonAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        <div class="hk-xep">${chonAnh(ctx).album.map((src, i) => html`
          <figure class="hk-khung-anh hk-vao ${i % 2 ? 'vom x-phai' : 'x-trai'}"><div data-troi><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></div></figure>`)}
        </div>`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="hk-hai-cot">
          <div class="hk-hen">
            ${tieuDe('Xác nhận tham dự')}
            <p class="hk-vao">${ctx.texts.rsvpLead}</p>
          </div>
          <div class="hk-phieu hk-vao x-the">
            <div class="hk-dau-an" aria-hidden="true">${hyVang('son')}</div>
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
        </div>`,
      // Gửi xong: triện Song Hỷ đóng xuống phiếu
      mount(el, ctx) {
        ctx.on('rsvp', () => el.querySelector('.hk-phieu')?.classList.add('hk-da-gui'));
      },
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        <div class="hk-hai-cot">
          <div class="hk-viet hk-vao x-the">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          <div class="hk-so-chuc hk-vao">${wishList(ctx)}</div>
        </div>`,
    },

    /* ===== 10. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts }) => html`
        <div class="accounts">
          ${tieuDe('Mừng cưới')}
          <div class="hk-cac-bao">
            ${accounts.map((a, i) => html`
              <article class="hk-bao hk-vao ${i % 2 ? 'x-phai' : 'x-trai'}">
                <div class="hk-nap" aria-hidden="true"></div>
                <div class="hk-trien" aria-hidden="true">${hyVang()}</div>
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qrUrl(a, 'Mung cuoi') ? html`<img class="qr" data-sh="qr" src="${qrUrl(a, 'Mung cuoi')}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="200" height="200">` : ''}
                ${a.bank ? html`<p><b>${a.bank}</b></p>` : ''}
                ${a.number ? html`<p class="hk-stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" class="hk-nut son" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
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
        <div class="hk-ket${thanks ? '' : ' khong-anh'}" data-chinh="${chinh}" data-buoi="${tatCa}">
          ${thanks ? html`<figure class="hk-ket-anh" data-troi><img src="${thanks}" alt="${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <div class="hk-ket-chu">
            <div class="hk-an hk-vao x-xoay" aria-hidden="true">${hyVang()}</div>
            <h2 class="hk-vao x-phong">Lời cảm ơn</h2>
            <p class="hk-vao">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks}`}</p>
            <p class="hk-ky hk-vao x-phong">${n.first} <i>&amp;</i> ${n.second}</p>
            <p class="hk-ngay-ket hk-vao">${o(chu, 'cham')}</p>
          </div>
        </div>`;
      },
      mount: theoNhom,
    },
  ],
});

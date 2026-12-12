// Mẫu "Biển Sớm": cổng hoa sứ trên bãi cát lúc mặt trời lên.
//   Bìa: cổng cưới buông voan, tên hai người trên nền trời. Chạm để mở:
//   nắng dâng, voan vén hai bên, ảnh cưới hiện trong lòng cổng, rồi cổng trượt vào đúng chỗ ở màn đầu.
//   Thiệp: lời mời và hai họ trên cát, chú rể và cô dâu trong khung vòm, buổi lễ, lịch, album (mỗi khung một ảnh),
//   hồi âm, mừng cưới, sổ lời chúc, lời cảm ơn. Nền biển sâu xen nền cát.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';
import { loiDi, timChan, baiCat, ganBaiCat, thaChai, ganDauChan } from './bai-cat.js';
import { duongDi } from './duong-di.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const NANG = ['#8fbcf0', '#ffd45c', '#ffffff', '#4f93dc'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: khung đầu, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = s => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { hero, groom, bride, thanks, album: kho };
}

/* ---------- Hình biển ---------- */
const hinh = (ten, cls = '') => html`<span class="bs-a a-${ten} ${cls}" aria-hidden="true"></span>`;
const voan = () => html`<span class="bs-voan trai" aria-hidden="true"></span><span class="bs-voan phai" aria-hidden="true"></span>`;
// Khung: cổng hoa có voan vén (hoa = true) hoặc khung vòm viền vàng cho chân dung
const khung = (ruot, cls = '', hoa = true) => (hoa
  ? html`<div class="bs-khung bs-cong ${cls}"><div class="bs-long">${ruot}${voan()}</div>${hinh('cong', 'bs-hoa')}</div>`
  : html`<div class="bs-khung bs-vom ${cls}"><div class="bs-long">${ruot}</div></div>`);
const khungAnh = (src, alt, cls = '', hoa = true, ngay = false) => khung(html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">`, `co-anh ${cls}`, hoa);
// Cảnh bãi biển sớm: trời, biển, nắng lấp lánh, hải âu
const AU = html`<svg viewBox="0 0 40 14" aria-hidden="true" focusable="false"><path d="M1 10C8 1 15 2 20 9C25 2 32 1 39 10C31 6 25 7 20 12C15 7 9 6 1 10Z"/></svg>`;
const canh = () => html`<div class="bs-canh" aria-hidden="true"><i class="bs-troi"></i><span class="bs-nang"></span><i class="bs-bien"></i><i class="bs-lap"></i><span class="bs-au a1">${AU}</span><span class="bs-au a2">${AU}</span><span class="bs-au a3">${AU}</span></div>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="bs-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="bs-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="bs-ten">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(11, ...String(t).split(/\s+/).map(doDai)))));

function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    thu: p?.weekday || '',
    cham: p ? `${p.dd} · ${p.mm} · ${p.y}` : '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}` : '',
    nam: p ? String(p.y) : '',
    buoi: e?.title || ctx.texts.ceremony || 'Lễ thành hôn',
    gio: gio ? `lúc ${gio}` : '',
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);
const amCua = ctx => {
  const cung = e => e?.lunar && String(e.date).slice(0, 10) === String(ctx.date).slice(0, 10);
  return (cung(ctx.main) ? ctx.main : ctx.events.find(cung))?.lunar || '';
};
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="bs-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

// Khách theo nhóm không được mời buổi chính: bìa và màn đầu ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  if (!moi.length) return;
  root.querySelectorAll('[data-buoi]').forEach(k => {
    if (moi.includes(+k.dataset.chinh)) return;
    const ds = JSON.parse(k.dataset.buoi || '[]');
    const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
    if (chu) k.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
  });
}

/* ---------- Bìa: chạm là mở, nắng dâng, voan vén ---------- */
const NGHI_THUC = 2200;
function donNang(el, ctx) {
  const bia = el.querySelector('.bs-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('bs-mo')) return;
    bia.classList.add('bs-mo');
    const r = el.querySelector('.bs-khung')?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .34, { colors: NANG, count: 34, size: 10, spread: r.width * .7 }), 520));
    // cổng trượt về đúng chỗ ở màn đầu
    huyNoi = noiCanh(bia, el.querySelector('.bs-khung'), document.querySelector('.theme-bien-som #thiep .bs-dau-khung .bs-khung'), { tre: NGHI_THUC - 950, lau: 900, an: [...bia.querySelectorAll('.bs-bia-ten, .bs-chan, .bs-keo')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

// Phần ngoài màn hình thì tạm dừng khung đung đưa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('bs-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-bien-som .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
// Lằn sóng dưới tiêu đề: tự vẽ khi lướt tới
const DUONG_NANG = html`<svg viewBox="0 0 200 22" aria-hidden="true" focusable="false"><path pathLength="1" d="M4 11C16 1 28 1 40 11S64 21 76 11S88 4 100 11S124 21 136 11S148 1 160 11S184 21 196 11"/></svg>`;
const tieuDe = (chu, phu = '') => html`
  <header class="bs-tieu">
    <h2>${chu}</h2>
    <span class="bs-chi bs-r r-khau">${DUONG_NANG}</span>
    ${phu ? html`<p class="bs-r r-len">${phu}</p>` : ''}
  </header>`;

const bangNha = (f, i) => html`
  <article class="bs-nhan-vai bs-ho bs-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="bs-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="bs-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="bs-r r-xoay">${khungAnh(src, `${nhan} ${ten}`, 'nho', false)}${hinh('bong', 'bs-bong')}</div>` : ''}
    <div class="bs-nguoi-chu bs-r r-len">
      <p class="bs-kicker">${nhan}</p>
      <p class="bs-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="bs-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một buổi sớm ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.nuoc, m.accent], themeColor: m.nuoc,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.surface, '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fffaf0',
    '--sh-foil': '#c39a52', '--sh-soft': 'rgba(23, 46, 71, .16)', '--sh-panel': m.surface,
    '--sh-font-display': "'Playfair Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--bs-la': m.la, '--bs-vai2': m.vai2, '--bs-nhan': m.nhan,
    '--bs-dam': m.dam, '--bs-nuoc': m.nuoc, '--bs-muc': m.accent, '--bs-muc-chu': m.ink, '--bs-muc-la': m.la, '--bs-muc-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#8fbcf0', '#ffd45c', '#ffffff'] },
  id: 'bien-som',
  name: 'Biển Sớm',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#e2f1fd',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap',
  tagline: 'Biển xanh, cát trắng lúc mặt trời lên: chạm một cái, voan trên cổng hoa vén ra.',
  gateMs: 600,
  moment: {
    id: 'don-nang-ven-voan',
    verb: 'rise',
    verbLabel: 'Chạm để mở, nắng dâng và voan vén ra',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, .05, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('binh-minh', 'Biển xanh', 'Trời xanh sáng, biển ngọc lam, cát trắng tinh khôi và hoa sứ.', { dam: '#1368B4', nuoc: '#EDF6FC', bg: '#FDFCF9', surface: '#FFFFFF', ink: '#172E47', accent: '#0D4E8B', la: '#165E8A', vai2: '#F3F7FA', nhan: '#264D73' }),
    chuDe('ngoc-bich', 'Biển ngọc', 'Biển xanh ngọc trong veo, cát trắng và hoa sứ thanh khiết.', { dam: '#0B7E94', nuoc: '#E5F5F7', bg: '#FCFDFC', surface: '#FFFFFF', ink: '#123842', accent: '#085E6E', la: '#0D6A68', vai2: '#EFF7F7', nhan: '#1B5662' }),
    chuDe('hoang-hon', 'Chiều lam', 'Trời chiều dịu mát, biển xanh thẫm dần, cát trắng ngà.', { dam: '#2A5594', nuoc: '#EEF1FA', bg: '#FDFBF7', surface: '#FFFFFF', ink: '#202A44', accent: '#1F4480', la: '#30507E', vai2: '#F6F3EE', nhan: '#3F537B' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong lòng cổng hoa' },
      groom: { aspect: '4:5', label: 'Ảnh chú rể' },
      bride: { aspect: '4:5', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự lễ thành hôn của chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui cùng',
    },
  },

  // Thiệp báo hỷ: cùng cổng và biển, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng',
    },
    drop: ['thoi-gian'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      dauTrang: 'Cảm ơn đã chung vui',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng',
    },
    drop: ['thoi-gian', 'lich'],
  },

  scenes: [
    /* ===== 1. Bìa: cổng hoa còn buông voan ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="bs-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${canh()}
          ${hinh('goc', 'bs-goc g1')}${hinh('goc', 'bs-goc g2')}
          <header class="bs-bia-ten">
            <p class="bs-kicker">${t.moiCuoi}</p>
            <p class="bs-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="bs-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
          </header>
          <div class="bs-bia-khung">
            ${hero ? khungAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'lon', true, true) : khung(html`<span class="bs-hy-long">囍</span>`, 'lon')}
            <button type="button" class="bs-keo" aria-label="Chạm để mở thiệp"><i aria-hidden="true">囍</i><b aria-hidden="true">Chạm để mở</b></button>
          </div>
          <i class="bs-song" aria-hidden="true"></i>
          <footer class="bs-chan">
            <p class="bs-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'bs-buoi')}
            <div class="bs-hai-nut">
              <button type="button" class="bs-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="bs-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        donNang(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng bãi biển, cùng cổng hoa, ảnh cưới trong lòng cổng ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${canh()}
        ${hinh('goc', 'bs-goc g1')}${hinh('goc', 'bs-goc g2')}
        <div class="bs-dau${hero ? '' : ' khong-anh'}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="bs-dau-khung">
            ${hero ? khungAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'lon', true, true) : khung(html`<span class="bs-hy-long">囍</span>`, 'lon')}
          </div>
          <div class="bs-dau-chu bs-nhan-vai">
            <p class="bs-kicker bs-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="bs-doi bs-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="bs-lich-dau bs-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="bs-am bs-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'bs-noi-dau bs-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="bs-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.bs-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['#8fbcf0', '#ffd45c', '#ffffff'], count: 12, size: 1.15 });
        reveal(ctx, '.theme-bien-som .sh-scene .bs-r', { step: 100 });
        perform(ctx, '.theme-bien-som', { colors: NANG });
        ganDauChan(ctx);
        thaChai(ctx);
        duongDi(ctx);
        tamDung(ctx);
        hoverFx(ctx, '.theme-bien-som .sh-scene .bs-nhan-vai:not(.bs-dau-chu)', { tilt: 5 });
      },
    },

    /* ===== 3. Lời mời và hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        ${loiDi(0)}
        <div class="bs-khoi">
          <div class="bs-hy bs-r r-xoay" aria-hidden="true">囍</div>
          <p class="bs-kinh bs-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          ${tieuDe(t.ceremony)}
          <p class="bs-cap bs-r r-theu"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="bs-ngay-lon bs-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="bs-am bs-r r-len">${am}</p>` : ''}
          <p class="bs-loi bs-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          ${families.length ? html`<div class="bs-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        <div class="bs-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== Bãi cát khắc tên: khách vẽ lên rồi sóng cuốn đi ===== */
    {
      id: 'tren-cat', label: 'Tên đôi trên cát',
      render: ctx => html`
        ${tieuDe('Ngày chung đôi', 'Quý khách vẽ tặng đôi uyên ương một trái tim trên cát nhé.')}
        ${baiCat(ctx)}`,
      mount(el, ctx) { ganBaiCat(el, ctx); },
    },

    /* ===== 5. Thời gian và địa điểm: mỗi buổi lễ một nhãn vải khâu viền ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${loiDi(1)}
        ${tieuDe('Thời gian và địa điểm')}
        <div class="bs-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="bs-buoi-le" data-ev="${i}">
            <article class="bs-nhan-vai bs-le bs-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              ${hinh('bong', 'bs-cuc')}
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="bs-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="bs-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="bs-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="bs-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="bs-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch khoanh chỉ và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="bs-nhan-vai bs-lich bs-r r-len">
          ${hinh('day', 'bs-lich-hoa')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="bs-dem">
          <p class="bs-r r-len">Cùng đếm ngược đến ngày vui</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`;
      },
    },

    /* ===== 7. Album: bố cục tạp chí 2 cột so le ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        <div class="bs-album-grid">
          ${chiaAnh(ctx).album.map((src, i) => html`
          <div class="bs-tam k${i % 3} bs-r ${i % 3 === 0 ? 'r-xoay' : i % 2 ? 'r-phai' : 'r-trai'}">
            ${i % 3 === 0 ? khungAnh(src, `Ảnh cưới ${i + 1}`, 'lon') : html`<figure class="bs-vien"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>${hinh('so', 'bs-tam-goc')}`}
          </div>`)}
        </div>`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${loiDi(2)}
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="bs-nhan-vai bs-giay">
          ${hinh('bong', 'bs-cuc')}
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới: túi vải thêu ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts bs-ds-tui">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="bs-nhan-vai bs-tui bs-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('day', 'bs-tui-hoa')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="bs-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="bs-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="bs-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="bs-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${loiDi(3)}
        ${tieuDe('Sổ lời chúc')}
        <div class="bs-nhan-vai bs-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        <p class="bs-chai-nhac bs-r r-len">Lời chúc của quý khách được bỏ vào chai, thả ra biển.</p>
        ${wishList(ctx)}`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${canh()}
        ${thanks ? html`<figure class="bs-vien bs-cuoi bs-r r-len"><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
        ${tieuDe('Lời cảm ơn')}
        <p class="bs-loi bs-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
        <p class="bs-doi bs-ky bs-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
        <div class="bs-tim" aria-hidden="true">${timChan()}<b>囍</b></div>
        <div class="bs-het bs-r r-len">${hinh('so')}</div>
        <p class="bs-ngay-ket bs-r r-len">${ngayDu(parts(date))}</p>`;
      },
    },
  ],
});

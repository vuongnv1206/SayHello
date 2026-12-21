// Mẫu "Biển Sớm": đường chân trời. Ảnh cưới tràn khung, mép dưới ảnh là đường sóng, cả thiệp đọc theo một buổi sáng.
//   Bìa: ảnh đôi tràn khung, tên lệch trái. Chạm để mở: một con sóng quét lên rồi rút, ảnh bìa là chính ảnh đầu thiệp.
//   Thiệp: lời mời và hai họ, chú rể và cô dâu trong khung vòm, tên khắc trên cát, buổi lễ, lịch, album, hồi âm,
//   mừng cưới, sổ lời chúc (chai thả ra biển), lời cảm ơn. Dải bờ biển dọc mép trên có hai người đi dọc thiệp.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';
import { loiDi, timChan, baiCat, ganBaiCat, thaChai, ganDauChan } from './bai-cat.js';
import { duongDi } from './duong-di.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const NANG = ['#8fbcf0', '#ffffff', '#cfe7f3', '#4f93dc'];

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
  const xen = kho.splice(0, Math.min(3, Math.floor(kho.length / 2))); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { hero, groom, bride, thanks, xen, album: kho };
}

/* ---------- Hình biển ---------- */
// Khung vòm viền mảnh cho chân dung và album
const khung = (ruot, cls = '') => html`<div class="bs-khung bs-vom ${cls}"><div class="bs-long">${ruot}</div></div>`;
const khungAnh = (src, alt, cls = '', ngay = false) => khung(html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">`, `co-anh ${cls}`);
// Ảnh tràn khung của bìa và màn đầu: cùng một kích thước và vị trí để bìa mở ra thành chính màn đầu
const anhTran = (src, alt, cls) => html`<figure class="${cls}">${src ? html`<img src="${src}" alt="${alt}" loading="eager" decoding="async">` : html`<i class="bs-trong" aria-hidden="true"></i>`}<svg class="bs-mep" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 24C46 6 96 6 150 21S250 38 304 20S368 8 400 18V40H0Z"/></svg></figure>`;
// Nền trời và biển dùng ở lời cảm ơn
const canh = () => html`<div class="bs-canh" aria-hidden="true"><i class="bs-troi"></i><i class="bs-bien"></i></div>`;

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="bs-xen bs-r r-xoay"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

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
  return String((cung(ctx.main) ? ctx.main : ctx.events.find(cung))?.lunar || '').normalize('NFC');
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

/* ---------- Bìa: chạm là mở, sóng quét lên rồi rút, ảnh bìa là chính ảnh đầu thiệp ---------- */
const NGHI_THUC = 880;
function donSong(el, ctx) {
  const bia = el.querySelector('.bs-bia');
  let hen = [];
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vao);
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('bs-mo')) return;
    bia.classList.add('bs-mo');
    hen.push(setTimeout(() => bia.classList.add('bs-tan'), 430));
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  el.querySelector('[data-open]')?.addEventListener('click', mo);
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a, button')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

/* ---------- Buổi sáng trôi dần tới chiều: nền các mục đổi sắc theo mức cuộn (--bs-gio từ 0 tới 1) ---------- */
function gioTroi(ctx) {
  if (ctx.reduced || typeof window === 'undefined') return;
  const root = document.documentElement;
  let cho = 0;
  const dat = () => {
    cho = 0;
    const cao = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--bs-gio', cao > 0 ? Math.min(1, Math.max(0, scrollY / cao)).toFixed(3) : '0');
  };
  addEventListener('scroll', () => { if (!cho) cho = requestAnimationFrame(dat); }, { passive: true });
  dat();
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
    ${src ? html`<div class="bs-r r-xoay">${khungAnh(src, `${nhan} ${ten}`, 'nho')}</div>` : ''}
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
    '--sh-font-display': "'Fraunces', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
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
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&display=swap',
  tagline: 'Đường chân trời buổi sáng: chạm một cái, sóng quét lên và ảnh cưới hiện ra.',
  gateMs: 600,
  moment: {
    id: 'song-quet',
    verb: 'wash',
    verbLabel: 'Chạm để mở, sóng quét lên rồi rút',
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
    /* ===== 1. Bìa: ảnh đôi tràn khung, sóng quét lên khi mở ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="bs-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${anhTran(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'bs-anh-tran')}
          <i class="bs-song" aria-hidden="true"></i>
          <div class="bs-bia-chu">
            <p class="bs-kicker">${t.moiCuoi}</p>
            <p class="bs-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="bs-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="bs-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'bs-buoi')}
            <div class="bs-hai-nut">
              <button type="button" class="bs-mo-thiep" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="bs-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        donSong(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng ảnh, cùng vị trí với bìa ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="bs-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${anhTran(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'bs-anh-tran')}
          <div class="bs-dau-chu">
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
        ambient(ctx, { shape: 'canh', colors: ['#ffffff', '#cfe7f3', '#8fbcf0'], count: 12, size: 1.1 });
        reveal(ctx, '.theme-bien-som .sh-scene .bs-r', { step: 100 });
        perform(ctx, '.theme-bien-som', { colors: NANG });
        ganDauChan(ctx);
        thaChai(ctx);
        duongDi(ctx);
        gioTroi(ctx);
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

    canhAnh(0),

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

    canhAnh(1),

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

    canhAnh(2),

    /* ===== 6. Lịch khoanh chỉ và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="bs-nhan-vai bs-lich bs-r r-len">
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
            ${i % 3 === 0 ? khungAnh(src, `Ảnh cưới ${i + 1}`, 'lon') : html`<figure class="bs-vien"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`}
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
        <div class="bs-tim" aria-hidden="true">${timChan()}</div>
        <div class="bs-het bs-r r-len"></div>
        <p class="bs-ngay-ket bs-r r-len">${ngayDu(parts(date))}</p>`;
      },
    },
  ],
});

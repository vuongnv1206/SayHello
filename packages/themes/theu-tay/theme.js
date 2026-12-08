// Mẫu "Thêu Tay": tấm vải lanh căng trên khung thêu gỗ.
//   Bìa: khung thêu mang tên hai người, vòng hoa mới thêu một đoạn. Cầm kim kéo xuống (hoặc bấm "Mở thiệp"):
//   chỉ chạy một vòng, hoa hiện dần quanh khung rồi mở vào thiệp.
//   Thiệp: ảnh cưới trong khung thêu, lời mời với chữ hỷ thêu và hai họ, chú rể và cô dâu, nhãn vải từng buổi lễ,
//   lịch khoanh ngày bằng chỉ, album (mỗi khung một ảnh), hồi âm, túi vải mừng cưới, sổ lời chúc, lời cảm ơn.
// Hình thêu trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: vòng hoa đủ sẵn, không chuyển động.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, dragOpen, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';
import { soiChi } from './soi-chi.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const CHI = ['#c8585c', '#e9a392', '#fbe3d2', '#d9a441'];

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

/* ---------- Hình thêu ---------- */
const hinh = (ten, cls = '') => html`<span class="tt-a a-${ten} ${cls}" aria-hidden="true"></span>`;
// Khung thêu: vành gỗ, ruột là ảnh hoặc chữ, vòng hoa phủ lên trên
const khung = (ruot, cls = '', hoa = true) => html`
  <div class="tt-khung ${cls}">
    ${hinh('khung', 'tt-go')}
    <div class="tt-long">${ruot}</div>
    ${hoa ? hinh('vong', 'tt-vong') : ''}
  </div>`;
const khungAnh = (src, alt, cls = '', hoa = true) => khung(html`<img src="${src}" alt="${alt}" loading="lazy">`, `co-anh ${cls}`, hoa);

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="tt-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="tt-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="tt-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="tt-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: kéo kim, chỉ chạy một vòng ---------- */
const NGHI_THUC = 2200;
function theuBia(el, ctx) {
  const bia = el.querySelector('.tt-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const kim = el.querySelector('.tt-keo');
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('tt-mo')) return;
    bia.classList.add('tt-mo');
    const r = el.querySelector('.tt-khung')?.getBoundingClientRect();
    if (r) {
      // hạt chỉ bung theo đầu kim đang chạy quanh vành khung
      for (let i = 1; i <= 5; i++) hen.push(setTimeout(() => {
        const a = Math.PI / 2 + (i / 5) * Math.PI * 2;
        burst(ctx, r.left + r.width / 2 + Math.cos(a) * r.width * .41, r.top + r.height * .53 + Math.sin(a) * r.width * .41, { colors: CHI, count: 9, size: 9, spread: 70 });
      }, i * 270));
    }
    // khung thêu xong thì trượt về đúng chỗ ở màn đầu, ảnh cưới hiện trong lòng khung
    huyNoi = noiCanh(bia, el.querySelector('.tt-khung'), document.querySelector('.theme-theu-tay #thiep .tt-dau-khung .tt-khung'), { tre: NGHI_THUC - 1000, lau: 950, an: [...bia.querySelectorAll('.tt-bia-dau, .tt-bia-ngay, .tt-chan, .tt-keo')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  el.querySelector('[data-open]')?.addEventListener('click', mo);
  kim?.addEventListener('click', mo);
  if (ctx.reduced) return;
  parallax(ctx, el);
  dragOpen(ctx, el, { handle: kim, direction: 'down', distance: 100 });
}

// Phần ngoài màn hình thì tạm dừng khung đung đưa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('tt-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-theu-tay .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
// Đường chỉ dưới tiêu đề: tự khâu khi lướt tới
const DUONG_CHI = html`<svg viewBox="0 0 200 22" aria-hidden="true" focusable="false"><path pathLength="1" d="M4 13C30 3 52 22 80 12C94 6 90 1 100 1C110 1 106 6 120 12C148 22 170 3 196 13"/></svg>`;
const tieuDe = (chu, phu = '') => html`
  <header class="tt-tieu">
    <h2>${chu}</h2>
    <span class="tt-chi tt-r r-khau">${DUONG_CHI}</span>
    ${phu ? html`<p class="tt-r r-len">${phu}</p>` : ''}
  </header>`;

const bangNha = (f, i) => html`
  <article class="tt-nhan-vai tt-ho tt-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="tt-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="tt-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="tt-r r-xoay">${khungAnh(src, `${nhan} ${ten}`, 'nho', false)}${hinh('bong', 'tt-bong')}</div>` : ''}
    <div class="tt-nguoi-chu tt-r r-len">
      <p class="tt-kicker">${nhan}</p>
      <p class="tt-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="tt-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một cuộn vải và một hộp chỉ ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.la, m.accent], themeColor: m.bg,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.surface, '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fff9ee',
    '--sh-foil': '#b8914e', '--sh-soft': 'rgba(92, 66, 40, .26)', '--sh-panel': m.surface,
    '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--tt-la': m.la, '--tt-vai2': m.vai2, '--tt-nhan': m.nhan,
    '--tt-dam': m.dam, '--tt-muc': m.accent, '--tt-muc-chu': m.ink, '--tt-muc-la': m.la, '--tt-muc-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: CHI.slice(0, 3) },
  id: 'theu-tay',
  name: 'Thêu Tay',
  version: '1.0.0',
  tier: 'signature',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#ede3d2',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Great+Vibes&display=swap',
  tagline: 'Một sợi chỉ liền khâu suốt thiệp: mỗi mục thêu ra một hình, cuối thiệp thành chữ hỷ.',
  gateMs: 600,
  moment: {
    id: 'keo-chi-theu-hoa',
    verb: 'stitch',
    verbLabel: 'Kéo kim, hoa thêu quanh khung',
    trigger: 'drag',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, .05, .35, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('lua-nga', 'Chỉ đỏ gạch', 'Vải lanh ngà, chỉ đỏ gạch và hồng đào, lá xanh rêu.', { dam: '#17433a', bg: '#ede3d2', surface: '#fbf6ec', ink: '#46362c', accent: '#963833', la: '#47603f', vai2: '#e3d6bf', nhan: '#6b4c2a' }),
    chuDe('lua-dao', 'Chỉ hồng đào', 'Vải hồng phấn, chỉ hồng đậm và cam đào.', { dam: '#4d2c33', bg: '#f6e4de', surface: '#fff8f4', ink: '#4a2f31', accent: '#973652', la: '#4d6547', vai2: '#efd3cb', nhan: '#8a4f4a' }),
    chuDe('lua-xanh', 'Chỉ lam', 'Vải xám xanh nhạt, chỉ lam và trắng, điểm vàng.', { dam: '#1d3453', bg: '#e3e8e1', surface: '#f9faf4', ink: '#24363f', accent: '#27496e', la: '#3b5d4f', vai2: '#d3ddd8', nhan: '#5f5b36' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '1:1', label: 'Ảnh trong khung thêu lớn' },
      groom: { aspect: '1:1', label: 'Ảnh chú rể' },
      bride: { aspect: '1:1', label: 'Ảnh cô dâu' },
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

  // Thiệp báo hỷ: cùng khung và hoa, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa: khung thêu còn dang dở ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="tt-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${hinh('goc', 'tt-goc g1')}${hinh('goc', 'tt-goc g2')}
          <p class="tt-kicker tt-bia-dau">${t.moiCuoi}</p>
          <div class="tt-bia-khung">
            ${khung(html`<p class="tt-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>`)}
            <button type="button" class="tt-keo" aria-label="Kéo kim để mở thiệp">${hinh('kim')}<b aria-hidden="true">Kéo kim</b></button>
          </div>
          <p class="tt-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
          <footer class="tt-chan">
            <p class="tt-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'tt-buoi')}
            <div class="tt-hai-nut">
              <button type="button" class="tt-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="tt-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        theuBia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: ảnh cưới trong khung thêu, tên, ngày, nơi ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${hinh('goc', 'tt-goc g1')}${hinh('goc', 'tt-goc g2')}
        <div class="tt-dau${hero ? '' : ' khong-anh'}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="tt-dau-khung">
            ${hero ? khungAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'lon') : khung(hinh('hy'), 'lon')}
          </div>
          <div class="tt-dau-chu">
            <p class="tt-kicker tt-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="tt-doi tt-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="tt-lich-dau tt-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="tt-am tt-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'tt-noi-dau tt-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="tt-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.tt-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: CHI.slice(0, 3), count: 10 });
        reveal(ctx, '.theme-theu-tay .sh-scene .tt-r', { step: 100 });
        perform(ctx, '.theme-theu-tay', { colors: CHI });
        soiChi(ctx);
        tamDung(ctx);
        hoverFx(ctx, '.theme-theu-tay .sh-scene .tt-nhan-vai', { tilt: 5 });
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
        <div class="tt-khoi">
          <div class="tt-hy tt-r r-theu">${hinh('hy')}</div>
          <p class="tt-kinh tt-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          ${tieuDe(t.ceremony)}
          <p class="tt-cap tt-r r-theu"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="tt-ngay-lon tt-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="tt-am tt-r r-len">${am}</p>` : ''}
          <p class="tt-loi tt-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          ${families.length ? html`<div class="tt-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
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
        <div class="tt-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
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
        ${tieuDe('Thời gian và địa điểm')}
        <div class="tt-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="tt-buoi-le" data-ev="${i}">
            <article class="tt-nhan-vai tt-le tt-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              ${hinh('bong', 'tt-cuc')}
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="tt-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="tt-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="tt-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="tt-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="tt-lien">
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
        <div class="tt-nhan-vai tt-lich tt-r r-len">
          ${hinh('nhanh', 'tt-lich-hoa')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="tt-dem">
          <p class="tt-r r-len">Cùng đếm ngược đến ngày vui</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`;
      },
    },

    /* ===== 7. Album: mỗi khung một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        ${chiaAnh(ctx).album.map((src, i) => html`
        <div class="tt-tam k${i % 3} tt-r ${i % 3 === 0 ? 'r-xoay' : i % 2 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 0 ? khungAnh(src, `Ảnh cưới ${i + 1}`, 'lon') : html`<figure class="tt-vien"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>${hinh('goc', 'tt-tam-goc')}`}
        </div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="tt-nhan-vai tt-giay">
          ${hinh('bong', 'tt-cuc')}
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới: túi vải thêu ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts tt-ds-tui">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="tt-nhan-vai tt-tui tt-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('nhanh', 'tt-tui-hoa')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="tt-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="tt-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="tt-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="tt-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        <div class="tt-nhan-vai tt-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        ${wishList(ctx)}`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${thanks ? html`<figure class="tt-vien tt-cuoi tt-r r-len"><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
        ${tieuDe('Lời cảm ơn')}
        <p class="tt-loi tt-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
        <div class="tt-het tt-r r-xoay">${khung(html`<p class="tt-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>`)}</div>
        <p class="tt-ngay-ket tt-r r-len">${ngayDu(parts(date))}</p>`;
      },
    },
  ],
});

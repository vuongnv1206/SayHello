// Mẫu "Men Lam": gốm sứ hoa lam vẽ tay.
//   Bìa: tên hai người trên chiếc đĩa men trắng. Vuốt ngang cho đĩa xoay (hoặc bấm "Mở thiệp"):
//   nét lam loang dần từ lòng đĩa ra, chữ hỷ đóng giữa rồi mở vào thiệp.
//   Thiệp: tấm sứ vòm mang ảnh cưới, lời mời và hai họ trên hai viên gạch men, chú rể và cô dâu trong đĩa sứ,
//   mỗi buổi lễ một viên gạch, lịch, album (mỗi khung một ảnh), hồi âm, mừng cưới, sổ lời chúc, lời cảm ơn.
// Hình gốm trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: hoa văn đủ sẵn, không chuyển động.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, dragOpen, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const MEN = ['#1f4a8f', '#7e9fcd', '#f6f4ee', '#c39a47'];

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

/* ---------- Hình gốm ---------- */
const hinh = (ten, cls = '') => html`<span class="ml-a a-${ten} ${cls}" aria-hidden="true"></span>`;
// Đĩa sứ lồng ảnh: ảnh nằm trong lòng, vành hoa sen phủ lên trên
const diaAnh = (src, alt, cls = '') => html`
  <div class="ml-dia co-anh ${cls}">
    <div class="ml-long"><img src="${src}" alt="${alt}" loading="lazy"></div>
    ${hinh('vanh', 'ml-vanh')}
  </div>`;
// Đĩa vẽ hoa lam, chữ hỷ giữa lòng
const diaHoa = (cls = '') => html`
  <div class="ml-dia ${cls}">
    <div class="ml-quay">${hinh('dia')}${hinh('hoavan', 'ml-hoa')}${hinh('tem', 'ml-tem')}</div>
  </div>`;
const gachGoc = () => html`${hinh('gach', 'ml-g1')}${hinh('gach', 'ml-g2')}`;
const vomAnh = (src, alt) => html`<figure class="ml-vom"><img src="${src}" alt="${alt}" loading="lazy"></figure>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="ml-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="ml-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="ml-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="ml-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: vuốt cho đĩa xoay, nét lam loang dần ---------- */
const NGHI_THUC = 2100; // đĩa xoay, rồi bay về màn đầu
function xoayDia(el, ctx) {
  const bia = el.querySelector('.ml-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const tay = el.querySelector('.ml-xoay');
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('ml-mo')) return;
    bia.classList.add('ml-mo');
    const r = el.querySelector('.ml-dia')?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height / 2, { colors: MEN, count: 34, size: 10, spread: r.width * .62 }), 1450));
    // đĩa bay về đúng chỗ ở màn đầu, ảnh cưới hiện trong lòng đĩa
    huyNoi = noiCanh(bia, el.querySelector('.ml-dia'), document.querySelector('.theme-men-lam #thiep .ml-dau-khung .ml-dia'), { tre: 1050, lau: 950, an: [...bia.querySelectorAll('.ml-bia-ten, .ml-chan, .ml-xoay b')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  el.querySelector('[data-open]')?.addEventListener('click', mo);
  tay?.addEventListener('click', mo);
  if (ctx.reduced) return;
  parallax(ctx, el);
  dragOpen(ctx, el, { handle: tay, direction: 'side', distance: 110 });
}

// Phần ngoài màn hình thì tạm dừng khung đung đưa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ml-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-men-lam .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
const tieuDe = (chu, phu = '') => html`
  <header class="ml-tieu">
    <h2>${chu}</h2>
    <span class="ml-diem-ngan ml-r r-ve" aria-hidden="true"></span>
    ${phu ? html`<p class="ml-r r-len">${phu}</p>` : ''}
  </header>`;

const bangNha = (f, i) => html`
  <article class="ml-nhan-vai ml-ho ml-r ${i ? 'r-phai' : 'r-trai'}">
    ${gachGoc()}
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="ml-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="ml-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="ml-r r-xoay">${vomAnh(src, `${nhan} ${ten}`)}${hinh('bong', 'ml-bong')}</div>` : ''}
    <div class="ml-nguoi-chu ml-r r-len">
      <p class="ml-kicker">${nhan}</p>
      <p class="ml-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="ml-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một lò men ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.phu, m.accent], themeColor: m.bg,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': '#fbfaf5', '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fbfaf3',
    '--sh-foil': '#c39a47', '--sh-soft': 'rgba(40, 60, 90, .24)', '--sh-panel': '#fbfaf5',
    '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--ml-la': m.phu, '--ml-vai2': m.nen2, '--ml-nhan': m.nhan,
    '--ml-dam': m.dam, '--ml-muc': m.accent, '--ml-muc-chu': m.ink, '--ml-muc-la': m.phu, '--ml-muc-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: MEN.slice(0, 3) },
  id: 'men-lam',
  name: 'Men Lam',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#dfe7e4',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Great+Vibes&display=swap',
  tagline: 'Gốm sứ hoa lam: vuốt cho đĩa xoay, nét men loang dần quanh chữ hỷ.',
  gateMs: 600,
  moment: {
    id: 'xoay-dia-loang-men',
    verb: 'spin',
    verbLabel: 'Xoay đĩa, nét lam loang dần',
    trigger: 'drag',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.3, .7, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('lam-co', 'Hoa lam', 'Men trắng, nét lam cô ban, viền vàng.', { dam: '#112a55', bg: '#dfe7e4', nen2: '#cfdbda', ink: '#223858', accent: '#1d3f7c', phu: '#2c578f', nhan: '#6f5320' }),
    chuDe('men-ngoc', 'Men ngọc', 'Men xanh ngọc dịu, nét xanh lục thẫm.', { dam: '#0f3f3b', bg: '#e0ece1', nen2: '#cfe0d3', ink: '#1f3d38', accent: '#175a52', phu: '#2a6b5d', nhan: '#665424' }),
    chuDe('men-nau', 'Men nâu', 'Sứ ngà, nét nâu sắt kiểu gốm làng.', { dam: '#3b2414', bg: '#efe7d6', nen2: '#e3d7be', ink: '#44301f', accent: '#6b4020', phu: '#7a5330', nhan: '#6d521f' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trên tấm sứ vòm' },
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
    /* ===== 1. Bìa: đĩa men trắng ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="ml-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${hinh('goc', 'ml-goc g1')}${hinh('goc', 'ml-goc g2')}
          <header class="ml-bia-ten">
            <p class="ml-kicker">${t.moiCuoi}</p>
            <p class="ml-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          </header>
          <button type="button" class="ml-xoay" aria-label="Xoay đĩa để mở thiệp">${diaHoa('ml-dia-bia')}<b aria-hidden="true">Vuốt để xoay đĩa</b></button>
          <footer class="ml-chan">
            <p class="ml-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="ml-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'ml-buoi')}
            <div class="ml-hai-nut">
              <button type="button" class="ml-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="ml-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        xoayDia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: ảnh cưới trên tấm sứ vòm, tên, ngày, nơi ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${hinh('goc', 'ml-goc g1')}${hinh('goc', 'ml-goc g2')}
        <div class="ml-dau${hero ? '' : ' khong-anh'}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="ml-dau-khung">
            ${hinh('goc', 'ml-ben b1')}${hinh('goc', 'ml-ben b2')}
            ${hero ? diaAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`) : diaHoa('ml-dia-dau')}
          </div>
          <div class="ml-dau-chu">
            <p class="ml-kicker ml-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="ml-doi ml-r r-viet" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="ml-lich-dau ml-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="ml-am ml-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'ml-noi-dau ml-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="ml-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.ml-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: MEN.slice(0, 3), count: 10 });
        reveal(ctx, '.theme-men-lam .sh-scene .ml-r', { step: 100 });
        perform(ctx, '.theme-men-lam', { colors: MEN });
        tamDung(ctx);
        hoverFx(ctx, '.theme-men-lam .sh-scene .ml-nhan-vai', { tilt: 5 });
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
        <div class="ml-khoi">
          <div class="ml-hy ml-r r-xoay">${hinh('tem')}</div>
          <p class="ml-kinh ml-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          ${tieuDe(t.ceremony)}
          <p class="ml-cap ml-r r-viet"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="ml-ngay-lon ml-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="ml-am ml-r r-len">${am}</p>` : ''}
          <p class="ml-loi ml-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          ${families.length ? html`<div class="ml-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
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
        <div class="ml-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: mỗi buổi lễ một viên gạch men ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        <div class="ml-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="ml-buoi-le" data-ev="${i}">
            <article class="ml-nhan-vai ml-le ml-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              ${gachGoc()}
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="ml-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="ml-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="ml-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="ml-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="ml-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="ml-nhan-vai ml-lich ml-r r-len">
          ${hinh('nhanh', 'ml-lich-hoa')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="ml-dem">
          <p class="ml-r r-len">Cùng đếm ngược đến ngày vui</p>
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
        <div class="ml-tam k${i % 3} ml-r ${i % 3 === 0 ? 'r-xoay' : i % 2 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 0 ? diaAnh(src, `Ảnh cưới ${i + 1}`) : i % 3 === 1 ? vomAnh(src, `Ảnh cưới ${i + 1}`) : html`<figure class="ml-vien">${gachGoc()}<img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`}
        </div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="ml-nhan-vai ml-giay">
          ${hinh('bong', 'ml-cuc')}
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts ml-ds-tui">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="ml-nhan-vai ml-tui ml-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('nhanh', 'ml-tui-hoa')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="ml-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="ml-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="ml-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="ml-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        <div class="ml-nhan-vai ml-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        ${wishList(ctx)}`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${thanks ? html`<div class="ml-cuoi ml-r r-len">${vomAnh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`)}</div>` : ''}
        ${tieuDe('Lời cảm ơn')}
        <p class="ml-loi ml-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
        <p class="ml-doi ml-ky ml-r r-viet" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
        <div class="ml-het ml-r r-xoay">${diaHoa('ml-dia-ket')}</div>
        <p class="ml-ngay-ket ml-r r-len">${ngayDu(parts(date))}</p>`;
      },
    },
  ],
});

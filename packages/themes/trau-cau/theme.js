// Mẫu "Trầu Cau": miếng trầu là đầu câu chuyện. Cả tấm thiệp treo trên một cây cau.
//   Bìa: cơi trầu sơn mài nẹp đồng đậy nắp trên mâm đồng, buồng cau thắt giấy hỷ, bình vôi, hoa cau.
//   Chạm bất cứ đâu để mở: nắp cơi nhấc lên, lá trầu và cánh phượng xoè quạt, ảnh cưới hiện giữa lòng lá,
//   rồi cả mâm trầu trượt vào đúng chỗ ở màn đầu.
//   Thiệp: một thân cau liền suốt từ ngọn xuống gốc, dây trầu quấn thân mọc dần theo ngón tay lướt;
//   mỗi phần là một tấm biển buộc vào thân, mo cau tách ra cho hoa nở; thẻ treo trên tua trầu hai bên thân.
//   Khách têm một miếng trầu cánh phượng để nhận lời. Cuối thiệp: gốc cau, tảng đá vôi và dây trầu của tích xưa.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: cây đã mọc đủ và đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const SAC = ['#9cc96a', '#f3e7ae', '#d9b15a', '#fffbe6'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: lòng mâm trầu, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Mâm trầu ---------- */
const hinh = (ten, cls = '') => html`<span class="tc-a a-${ten} ${cls}" aria-hidden="true"></span>`;
// Quạt lá trầu: góc xoè và độ dài từng lá (theo phần nghìn bề ngang mâm)
const QUAT = [[-98, 470], [98, 470], [-73, 520], [73, 520], [-49, 572], [49, 572], [-25, 606], [25, 606], [0, 632]];
const quat = () => QUAT.map(([g, d], i) => html`<i class="tc-la" style="--g:${g}deg;--d:${d};--i:${i}"></i>`);

function mam(ctx, src, alt) {
  return html`
  <div class="tc-mam">
    <div class="tc-trong">
      <i class="tc-quang" aria-hidden="true"></i>
      <i class="tc-bong-hoa trai" aria-hidden="true"></i><i class="tc-bong-hoa phai" aria-hidden="true"></i>
      <span class="tc-quat" aria-hidden="true">${quat()}</span>
      <i class="tc-canh-phuong trai" aria-hidden="true"></i><i class="tc-canh-phuong phai" aria-hidden="true"></i>
      <span class="tc-tim">${src ? html`<span class="tc-tim-anh"><img src="${src}" alt="${alt}" loading="eager"></span>` : html`<span class="tc-tim-anh tc-hy-long" aria-hidden="true">囍</span>`}<i class="tc-vong" aria-hidden="true"></i></span>
      <i class="tc-than" aria-hidden="true"></i>
      <i class="tc-buong" aria-hidden="true"></i><i class="tc-voi" aria-hidden="true"></i>
      <i class="tc-nap" aria-hidden="true"></i>
    </div>
  </div>`;
}
// Khung búp lá viền đồng cho chân dung và album
const khungBup = (src, alt, cls = '') => html`<div class="tc-bup ${cls}"><span class="tc-long"><img src="${src}" alt="${alt}" loading="lazy"></span>${hinh('khung', 'tc-vien-bup')}</div>`;
const khungTron = (src, alt) => html`<div class="tc-tron"><span class="tc-tim-anh"><img src="${src}" alt="${alt}" loading="lazy"></span><i class="tc-vong" aria-hidden="true"></i></div>`;
// Nền chung của bìa, màn đầu và lời cảm ơn
const canh = () => html`<div class="tc-canh" aria-hidden="true"><i class="tc-tia"></i><i class="tc-luoi"></i><i class="tc-goc g1"></i><i class="tc-goc g2"></i></div>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="tc-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="tc-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="tc-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="tc-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: chạm là mở, nắp cơi nhấc lên, lá xoè quạt ---------- */
const NGHI_THUC = 2100;
function moCoi(el, ctx) {
  const bia = el.querySelector('.tc-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('tc-dang-mo')) return;
    bia.classList.add('tc-dang-mo');
    const nguon = bia.querySelector('.tc-mam');
    const r = nguon?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .55, { colors: SAC, count: 36, size: 10, spread: r.width * .62 }), 340));
    // cả mâm trầu trượt về đúng chỗ ở màn đầu
    huyNoi = noiCanh(bia, nguon, document.querySelector('.theme-trau-cau #thiep .tc-dau-mam .tc-mam'), { tre: NGHI_THUC - 840, lau: 820, an: [...bia.querySelectorAll('.tc-bia-ten, .tc-chan, .tc-keo')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

// Phần ngoài màn hình thì tạm dừng chuyển động cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('tc-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-trau-cau .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
// Biển buộc vào thân cau; mo cau tách đôi cho chùm hoa nở khi lướt tới
const tieuDe = (chu, phu = '') => html`
  <header class="tc-bien">
    <span class="tc-mat tc-r r-mat" aria-hidden="true"><i class="tc-mat-hoa"></i><i class="tc-mo t"></i><i class="tc-mo p"></i></span>
    <div class="tc-tam-bien"><h2>${chu}</h2></div>
  </header>
  ${phu ? html`<p class="tc-phu tc-r r-len">${phu}</p>` : ''}`;
// Hai bên thân cau: mỗi nhánh treo một thẻ (máy tính: trái, phải; điện thoại: xếp dọc bên phải thân)
const nhanh = (ds, cls = '') => html`<div class="tc-nhanh ${cls}">${ds.filter(Boolean).map((x, i) => html`<div class="tc-ben ${i % 2 ? 'phai' : 'trai'}">${x}</div>`)}</div>`;
const the = (ruot, i = 0, cls = '') => html`<div class="tc-the ${cls} tc-r ${i % 2 ? 'r-phai' : 'r-trai'}">${ruot}</div>`;

const bangNha = (f, i) => html`
  <article class="tc-the tc-ho tc-r r-phai">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="tc-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="tc-nguoi">
    ${src ? html`<div class="tc-khung-nguoi tc-r ${i ? 'r-phai' : 'r-trai'}">${khungBup(src, `${nhan} ${ten}`)}</div>` : ''}
    <div class="tc-the tc-nguoi-chu tc-r r-len">
      <p class="tc-kicker">${nhan}</p>
      <p class="tc-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="tc-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Cây cau: một thân liền suốt thiệp, dây trầu mọc dần theo lúc lướt ---------- */
function trongCau(ctx) {
  const dau = document.querySelector('.theme-trau-cau #loi-moi');
  const goc = document.querySelector('.theme-trau-cau #cam-on .tc-goc-da');
  if (!dau || !goc) return;
  const cay = document.createElement('div');
  cay.className = 'tc-cay';
  cay.setAttribute('aria-hidden', 'true');
  cay.innerHTML = '<i class="tc-xa t"></i><i class="tc-xa p"></i><i class="tc-tru"></i><i class="tc-leo"></i><i class="tc-ngon"></i><i class="tc-tan"></i>';
  document.body.append(cay);
  const leo = cay.querySelector('.tc-leo');
  let moc = 0, cho = 0;
  const lon = () => {
    cho = 0;
    const cao = leo.offsetHeight;
    if (ctx.reduced) moc = cao;
    else if (ctx.opened) moc = Math.max(moc, Math.min(cao, innerHeight * .8 - leo.getBoundingClientRect().top));
    cay.style.setProperty('--moc', `${Math.max(0, Math.round(moc))}px`);
    cay.classList.toggle('tc-du', moc >= cao - 4);
  };
  const hen = () => { cho ||= requestAnimationFrame(lon); };
  const dat = () => {
    const tren = dau.getBoundingClientRect().top + scrollY;
    const day = goc.getBoundingClientRect().top + scrollY;
    cay.style.top = `${Math.round(tren)}px`;
    cay.style.height = `${Math.max(0, Math.round(day - tren) + 3)}px`;
    hen();
  };
  dat();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(dat).observe(document.body);
  addEventListener('resize', dat, { passive: true });
  addEventListener('scroll', hen, { passive: true });
  ctx.on('open', () => setTimeout(dat, 60));
  ctx.on('motion', hen);
}

/* ---------- Têm trầu nhận lời: khách tự tay têm miếng trầu cánh phượng ---------- */
const BUOC = [
  ['Quết vôi lên lá', 'Miếng trầu là đầu câu chuyện. Mời quý khách têm một miếng trầu để nhận lời.'],
  ['Đặt miếng cau', 'Chút vôi nồng đã quết lên lá trầu xanh.'],
  ['Têm cánh phượng', 'Cau đã bổ, vỏ đã sẵn. Còn một bước têm cho khéo.'],
  ['Nhận miếng trầu', 'Miếng trầu cánh phượng đã têm xong.'],
  ['Têm lại miếng khác', 'Quý khách đã nhận miếng trầu. Xin gửi xác nhận để hai gia đình đón tiếp.'],
];
const mamTem = () => html`
  <div class="tc-the tc-tem-trau tc-r r-trai" data-tem data-buoc="0">
    <button type="button" class="tc-dia" data-tem-dia tabindex="-1" aria-hidden="true"><i class="b0"></i><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="tc-vong"></i></button>
    <ol class="tc-nac" aria-hidden="true"><li></li><li></li><li></li><li></li></ol>
    <p data-tem-loi aria-live="polite">${BUOC[0][1]}</p>
    <button type="button" class="tc-nut" data-tem-nut>${BUOC[0][0]}</button>
  </div>`;
function temTrau(el, ctx) {
  const khay = el.querySelector('[data-tem]');
  if (!khay) return;
  const nut = khay.querySelector('[data-tem-nut]'), loi = khay.querySelector('[data-tem-loi]');
  const form = el.querySelector('form[data-sh="rsvp"]');
  const sang = n => { khay.dataset.buoc = String(n); nut.textContent = BUOC[n][0]; loi.textContent = BUOC[n][1]; };
  const tiep = () => {
    const n = (Number(khay.dataset.buoc) + 1) % BUOC.length;
    sang(n);
    const r = khay.querySelector('[data-tem-dia]').getBoundingClientRect();
    if (n === 3 || n === 4) burst(ctx, r.left + r.width / 2, r.top + r.height / 2, { colors: SAC, count: n === 3 ? 30 : 18, size: 10, spread: r.width * .75 });
    if (n !== 4 || !form) return;
    const co = form.querySelector('input[name="attend"]');
    if (co && !co.disabled) { co.checked = true; co.dispatchEvent(new Event('change', { bubbles: true })); }
    form.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth', block: 'center' });
  };
  nut.addEventListener('click', tiep);
  khay.querySelector('[data-tem-dia]').addEventListener('click', () => { if (Number(khay.dataset.buoc) < 3) tiep(); });
  ctx.on('rsvp', p => {
    if (p?.attend === 'Không') return;
    sang(4);
    loi.textContent = 'Hai gia đình đã nhận lời. Hẹn gặp quý khách trong ngày vui.';
  });
}

/* ---------- Bảng màu: mỗi chủ đề một bộ cơi trầu ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.nen, m.dam, m.dong], themeColor: m.nen,
  vars: {
    '--sh-bg': m.nen, '--sh-surface': m.the, '--sh-ink': m.muc, '--sh-accent': m.mucTen, '--sh-accent-ink': '#fffbea',
    '--sh-foil': m.dong, '--sh-soft': 'rgba(60, 70, 35, .26)', '--sh-panel': m.the,
    '--sh-font-display': "'Charm', 'Noto Serif Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--tc-nen': m.nen, '--tc-nen-tam': m.nenTam, '--tc-nen-chu': m.nenChu, '--tc-ten': m.ten, '--tc-nhan': m.nhan, '--tc-quang': m.quang,
    '--tc-giua': m.giua, '--tc-cuoi': m.cuoi, '--tc-dam': m.dam, '--tc-dam-sau': m.damSau,
    '--tc-the': m.the, '--tc-muc': m.muc, '--tc-muc-ten': m.mucTen, '--tc-muc-nhan': m.mucNhan, '--tc-dong': m.dong,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#8cbf4f', '#e9cf6f', '#fff8d8'] },
  id: 'trau-cau',
  name: 'Trầu Cau',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#f1f3da',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Charm:wght@400;700&family=Noto+Serif+Display:ital,wght@0,500;0,700;1,500&display=swap',
  tagline: 'Chạm mở cơi trầu, rồi lướt cho dây trầu quấn dần quanh thân cau; khách tự têm một miếng trầu để nhận lời.',
  gateMs: 600,
  moment: {
    id: 'mo-coi-trau',
    verb: 'unseal',
    verbLabel: 'Chạm để mở cơi trầu, lá xoè quạt',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.4, .1, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('ngoc-non', 'Ngọc Non', 'Giấy ngà ngả lá non, cơi sơn mài xanh ngọc nẹp đồng, bình vôi men trắng.', { nen: '#f1f3da', nenTam: '#fcfcf1', quang: 'rgba(255, 253, 226, .96)', nenChu: '#233820', ten: '#17553a', nhan: '#655009', giua: '#e2efd1', cuoi: '#f5ecc8', dam: '#175239', damSau: '#0b2f20', the: '#fffdf3', muc: '#22341f', mucTen: '#17553a', mucNhan: '#6d5110', dong: '#b98e32' }),
    chuDe('mam-dong', 'Mâm Đồng', 'Cơi đồng thau chạm nổi, giấy vàng mật ong, lá trầu bánh tẻ và cau chớm vàng.', { nen: '#f8e9bd', nenTam: '#fef8e4', quang: 'rgba(255, 249, 214, .96)', nenChu: '#382a0a', ten: '#4d4a08', nhan: '#6a4506', giua: '#fbf2d4', cuoi: '#f2da9e', dam: '#53521a', damSau: '#2c2c0b', the: '#fffbee', muc: '#37290d', mucTen: '#504a0c', mucNhan: '#76490a', dong: '#bd8a2c' }),
    chuDe('luc-kham', 'Lục Khảm', 'Đêm lục thẫm, cơi sơn then khảm trai, trầu xanh đậm và đồng ánh nhũ.', { nen: '#0e3b2e', nenTam: '#175241', quang: 'rgba(104, 178, 138, .5)', nenChu: '#f4f2dc', ten: '#f8df97', nhan: '#ecd48e', giua: '#0c3227', cuoi: '#082a20', dam: '#0b2f25', damSau: '#031812', the: '#f9faf0', muc: '#16342a', mucTen: '#0e4c38', mucNhan: '#6a5210', dong: '#c39c45' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh giữa quạt lá trầu (người ở giữa ảnh)' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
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

  // Thiệp báo hỷ: cùng mâm trầu, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa: cơi trầu còn đậy nắp ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="tc-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${canh()}
          <header class="tc-bia-ten">
            <p class="tc-kicker">${t.moiCuoi}</p>
            <p class="tc-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="tc-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
          </header>
          <div class="tc-bia-mam">
            ${mam(ctx, hero, `Ảnh cưới của ${n.first} và ${n.second}`)}
            <button type="button" class="tc-keo" aria-label="Chạm để mở thiệp"><b aria-hidden="true">Chạm để mở</b></button>
          </div>
          <footer class="tc-chan">
            <p class="tc-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'tc-buoi')}
            <div class="tc-hai-nut">
              <button type="button" class="tc-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="tc-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        moCoi(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng nền, cùng mâm trầu đã mở ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${canh()}
        <div class="tc-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="tc-dau-mam">${mam(ctx, hero, `Ảnh cưới của ${n.first} và ${n.second}`)}</div>
          <div class="tc-dau-chu tc-the">
            <p class="tc-kicker tc-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="tc-doi tc-r r-chu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="tc-lich-dau tc-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="tc-am tc-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'tc-noi-dau tc-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="tc-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.tc-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['#fffbe2', '#8fbe52', '#f0dc8a', '#fffdf2'], count: 13, size: 1.15 });
        trongCau(ctx);
        reveal(ctx, '.theme-trau-cau .sh-scene .tc-r', { step: 110 });
        perform(ctx, '.theme-trau-cau', { colors: SAC });
        tamDung(ctx);
        hoverFx(ctx, '.theme-trau-cau .sh-scene .tc-ho, .theme-trau-cau .sh-scene .tc-le', { tilt: 3 });
      },
    },

    /* ===== 3. Ngọn cau: lời mời và hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        ${tieuDe(t.ceremony)}
        ${nhanh([
          the(html`
            <p class="tc-kinh">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
            <p class="tc-cap"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
            ${p ? html`<p class="tc-ngay-lon">${ngayDu(p)}</p>` : ''}
            ${am ? html`<p class="tc-am">${am}</p>` : ''}
            <p class="tc-loi">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>`, 0, 'tc-moi-the'),
          families.length ? html`<div class="tc-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : '',
        ], 'tc-nhanh-moi')}`;
      },
    },

    /* ===== 4. Chú rể và cô dâu: hai người hai bên thân cau ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        ${nhanh(ds.map((v, i) => nguoi(ctx, v, anh[v], i)), 'tc-nhanh-nguoi')}`;
      },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        ${nhanh(ds.map((e, i) => {
          const p = parts(e.date), url = events.length ? duong(e) : '';
          return html`
          <div class="tc-buoi-le" data-ev="${i}">
            <article class="tc-the tc-le tc-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="tc-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="tc-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="tc-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="tc-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="tc-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
        }), 'tc-nhanh-le')}`;
      },
    },

    /* ===== 6. Lịch và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        ${nhanh([
          the(calendar(ctx), 0, 'tc-lich'),
          !ctx.has('countdown') ? '' : the(html`<p>Cùng đếm ngược đến ngày vui</p>
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}`, 1, 'tc-dem'),
        ], 'tc-nhanh-lich')}`;
      },
    },

    /* ===== 7. Album: mỗi nhánh một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        ${nhanh(chiaAnh(ctx).album.map((src, i) => html`
        <div class="tc-tam k${i % 3} tc-r ${i % 2 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 0 ? khungTron(src, `Ảnh cưới ${i + 1}`)
            : i % 3 === 1 ? khungBup(src, `Ảnh cưới ${i + 1}`)
              : html`<figure class="tc-bang"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`}
        </div>`), 'tc-nhanh-anh')}`,
    },

    /* ===== 8. Xác nhận tham dự: têm trầu nhận lời ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        ${nhanh([
          mamTem(),
          the(rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false }), 1, 'tc-giay'),
        ], 'tc-nhanh-rsvp')}`,
      mount(el, ctx) { temTrau(el, ctx); },
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts">${nhanh(accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return the(html`
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="tc-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="tc-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="tc-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="tc-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}`, i, 'tc-hop');
        }), 'tc-nhanh-hop')}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        ${nhanh([the(wishForm(ctx, { submit: 'Gửi lời chúc' }), 0, 'tc-giay'), wishList(ctx)], 'tc-nhanh-chuc')}`,
    },

    /* ===== 11. Gốc cau, đá vôi, dây trầu: lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="tc-goc-da" aria-hidden="true"><i></i></div>
        ${tieuDe('Lời cảm ơn')}
        <div class="tc-ket-doi">
          ${thanks ? html`<div class="tc-cuoi tc-r r-no">${khungBup(thanks, `Ảnh cưới của ${n.first} và ${n.second}`)}</div>` : ''}
          <div class="tc-the tc-ket tc-r r-len">
            <p class="tc-loi">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
            <p class="tc-doi tc-ky" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="tc-ngay-ket">${ngayDu(parts(date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

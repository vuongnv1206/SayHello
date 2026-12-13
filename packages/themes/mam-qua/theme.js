// Mẫu "Mâm Quả": tráp ăn hỏi sơn son phủ khăn đỏ trên nền xanh ngọc.
//   Bìa: tráp trầu cau còn đậy khăn, đặt trong vòng lá giữa hai cành cau.
//   Bấm "Mở thiệp": tráp nhún, khăn kéo lên, nắp bật, ánh vàng loé, trầu cau dâng, hoa bung.
//   Thiệp: ảnh tròn như mâm quả, hai họ, chú rể và cô dâu sau khăn nhung, thời gian và địa điểm, album,
//   xác nhận (thiệp rút lên từ tráp), mừng cưới, sổ lời chúc, lời cảm ơn (đậy tráp, phủ khăn).
// Tranh trong art/ vẽ bằng prototypes/mam-qua/tools/. Bản nhẹ đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, mapUrl, qrUrl, parts } from '@sayhello/engine';
import { taoHat } from './hat.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : ''; };

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh một chỗ: đầu trang, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Mảnh dùng chung ---------- */
const art = (ten, cls = '', them = '') => html`<span class="mq-a a-${ten} ${cls}" aria-hidden="true"${them}></span>`;
const sau = k => html` data-sau="${k}"`;
const chuot = k => html` data-chuot="${k}"`;
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Mọi khối [data-vao] được reveal() của bộ máy diễn lại mỗi lần lướt tới; --thu là thứ tự trễ
const vao = (kieu, thu = 0) => html` data-vao="${kieu}" style="--thu:${thu}"`;
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="mq-tu">${w}</span>`);
const ten2 = ({ names: n }) => html`<span class="ten lon"><span>${tungTu(n.first)}</span> <i>&amp;</i> <span>${tungTu(n.second)}</span></span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(11, ...String(t).split(/\s+/).map(doDai)))));
const gau = () => html`<div class="gau" aria-hidden="true"><i></i></div>`;
const gam = k => html`<span class="nen-gam" aria-hidden="true"${sau(k)}></span>`;
const tia = () => html`<span class="tia" aria-hidden="true"></span>`;
const canh = (ben, k) => html`<div class="canh ${ben}" aria-hidden="true"${k ? sau(k) : ''}>${art('canh')}</div>`;
const vienMam = () => html`<div class="vien-mam" aria-hidden="true"><i></i></div>`;
const dauMuc = (nho, to, kieu) => html`
  <header class="dau-muc">
    <p class="nho mq-r"${vao('gian-chu')}>${nho}</p>
    <div class="mq-r"${vao(kieu, 1)}><h2><span>${to}</span></h2></div>
    <div class="gach mq-r" aria-hidden="true"${vao('keo-gach', 2)}><i></i></div>
  </header>`;
const khungAnh = (src, alt, cls) => html`<figure class="khung ${cls}"><div class="long"><img src="${src}" alt="${alt}" loading="lazy"${sau(-0.05)}></div></figure>`;
const tuaTreo = ds => html`<div class="day-tua" aria-hidden="true">${ds.map(([x, dai, tre]) => html`<span style="--x:${x}%;--dai:${dai}px;--tre:${tre}s"><i></i>${art('tua')}</span>`)}</div>`;

/* ---------- Tráp: một cấu trúc nhiều lớp, dùng cho bìa, phần xác nhận và lời cảm ơn ---------- */
// Đường cắt theo nửa dưới miệng tráp để trầu cau nằm trong lòng
const MIENG = (() => {
  const nua = lap(19, i => { const a = i / 18 * Math.PI; return `${((650 + 456 * Math.cos(a)) / 13).toFixed(1)}% ${((455 + 217 * Math.sin(a)) / 12).toFixed(1)}%`; });
  return `polygon(-30% -80%, 130% -80%, 130% 37.9%, ${nua.join(', ')}, -30% 37.9%)`;
})();
const LAP_LANH = [[50, 38], [44, 33], [57, 42], [23, 47], [30, 41], [77, 47], [70, 40], [36, 57], [64, 57], [50, 62], [15, 62], [85, 61], [50, 14], [38, 22]];
const lapLanh = () => LAP_LANH.map(([x, y], i) => html`<b style="left:${x}%;top:${y}%;--tre:${((i * 1.37) % 4.6).toFixed(2)}s"></b>`);
const trap = ({ trau = false, khan = true, nap = true } = {}) => html`
  <div class="trap" aria-hidden="true">
    <div class="t-bong"></div>
    ${art('trap-sau', 't-lop t-sau')}
    <div class="t-loe"><i></i><i></i></div>
    <div class="t-ruot" style="clip-path:${MIENG}">${trau ? art('trau-cau', 'trau') : ''}</div>
    ${art('trap-truoc', 't-lop t-truoc')}
    <div class="t-loe tren"><i></i></div>
    ${nap ? html`<div class="t-nap">${art('trap-nap', 't-lop')}<div class="anh-loang"><i></i></div></div>` : ''}
    ${khan ? html`<div class="t-khan"><div class="t-tho">${art('trap-khan', 't-lop')}<div class="anh-loang"><i></i></div><div class="lap-lanh">${lapLanh()}</div></div></div>` : ''}
  </div>`;

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    thu: p?.weekday || '',
    cham: p ? `${p.d} . ${p.mo} . ${p.y}` : '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}, ${p.y}` : '',
    buoi: e?.title || 'Lễ thành hôn',
    gio,
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);

// Khách theo nhóm không được mời buổi chính: bìa và màn đầu ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- Cảnh mở tráp ---------- */
const NGHI_THUC = 2150;
const tam = (el, fx = .5, fy = .5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };

function bia(el, ctx) {
  const khung = el.querySelector('.mq-bia');
  let hen = [];
  const vaoThiep = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  const sauKhi = (ms, f) => hen.push(setTimeout(f, ms));
  const hat = taoHat(ctx);
  hat.nen(2);
  ctx.on('open', () => hat.nen(innerWidth > 900 ? 28 : 16));
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
  const mo = e => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (khung.classList.contains('mo')) return;
    khung.classList.add('mo');
    const t = khung.querySelector('.trap');
    if (e?.clientX) hat.bung(e.clientX, e.clientY, { so: 14, loai: ['vang'], luc: 200 });
    sauKhi(200, () => hat.bung(...tam(t, .5, .4), { so: 22, loai: ['vang'], luc: 240 }));
    sauKhi(900, () => hat.bung(...tam(t, .5, .4), { so: 80, loai: ['vang', 'canh', 'vang', 'giay', 'la'], luc: Math.min(560, innerWidth * .85 + 160) }));
    sauKhi(NGHI_THUC - 500, () => khung.classList.add('mq-tan'));
    sauKhi(NGHI_THUC, vaoThiep);
  };
  el.querySelectorAll('[data-open], .cham').forEach(nut => nut.addEventListener('click', mo));
  reChuot(el, ctx);
  return hat;
}

// Rê chuột trên bìa: các lớp trôi lệch nhau
function reChuot(g, ctx) {
  if (ctx.reduced || typeof matchMedia !== 'function' || !matchMedia('(pointer: fine)').matches) return;
  const ds = [...g.querySelectorAll('[data-chuot]')].map(x => [x, +x.dataset.chuot]);
  g.addEventListener('pointermove', e => {
    if (ctx.reduced) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    ds.forEach(([lop, k]) => { lop.style.translate = `${(x * k).toFixed(1)}px ${(y * k * .7).toFixed(1)}px`; });
  });
}

/* ---------- Chuyển động khi lướt ---------- */
// Các lớp nền, cành và ảnh trôi chậm hơn trang
function troi(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-mam-qua .sh-scene [data-sau]')].map(x => [x, +x.dataset.sau, x.closest('.khung, .mq-phan')]);
  let cho = false;
  const ve = () => {
    cho = false;
    for (const [x, k, cha] of ds) {
      if (ctx.reduced) { x.style.translate = ''; continue; }
      const r = cha.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      x.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * k).toFixed(1)}px`;
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', goi);
  ctx.on('motion', goi);
  goi();
}

// Phần nằm ngoài màn hình thì tạm dừng chuyển động lặp cho đỡ tốn máy
function nghiNgoi(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ngoai', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.theme-mam-qua .mq-phan').forEach(x => io.observe(x));
}

// Khách tự tay bày 5 lễ vật chúc phúc lên mâm; gửi hồi âm/lời chúc cũng tự bày thêm một món
function bayMam(ctx, hat) {
  const khay = document.querySelector('.theme-mam-qua .mq-mam-le');
  if (!khay) return;
  const ds = [...khay.querySelectorAll('.le-mon')];
  const loi = khay.querySelector('.mam-le-loi');
  const chon = b => {
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    b.setAttribute('aria-pressed', 'true');
    const n = ds.filter(x => x.getAttribute('aria-pressed') === 'true').length;
    if (n === ds.length) {
      khay.classList.add('du');
      if (loi) loi.textContent = 'Đủ năm lễ vật — Kính chúc hai họ trăm năm hạnh phúc.';
      if (!ctx.reduced) hat.bung(...tam(khay), { so: 46, loai: ['vang', 'canh', 'giay'], luc: 320 });
    } else {
      if (loi) loi.textContent = `${b.dataset.chuc} (${n}/${ds.length} lễ vật)`;
      if (!ctx.reduced) hat.bung(...tam(b), { so: 14, loai: ['vang'], luc: 180 });
    }
  };
  ds.forEach(b => b.addEventListener('click', () => chon(b)));
  ctx.on('rsvp', () => chon(ds.find(b => b.getAttribute('aria-pressed') !== 'true')));
  ctx.on('wish', () => chon(ds.find(b => b.getAttribute('aria-pressed') !== 'true')));
}

// Vài kiểu xuất hiện có thêm hạt bung đúng lúc khối vừa vào
const BUNG = {
  'khui-trap': [900, .5, .4, { so: 46, luc: 330 }],
  'dong-dau': [650, .5, .5, { so: 18, loai: ['vang'], luc: 200 }],
  'hoa-no': [500, .5, .5, { so: 16, loai: ['canh', 'vang'], luc: 220 }],
  'day-trap': [1500, .5, .45, { so: 34, loai: ['vang', 'canh', 'la'], luc: 280 }],
};
function bungKhiVao(ctx, hat) {
  if (ctx.reduced || typeof MutationObserver === 'undefined') return;
  const truoc = new WeakMap();
  const xem = new MutationObserver(ds => ds.forEach(({ target: x }) => {
    const hien = x.classList.contains('sh-hien');
    if (hien === Boolean(truoc.get(x))) return;
    truoc.set(x, hien);
    const b = BUNG[x.dataset.vao];
    if (hien && b) setTimeout(() => { if (x.classList.contains('sh-hien')) hat.bung(...tam(x, b[1], b[2]), b[3]); }, b[0]);
  }));
  document.querySelectorAll('.theme-mam-qua .sh-scene [data-vao]').forEach(x => {
    if (BUNG[x.dataset.vao]) xem.observe(x, { attributes: true, attributeFilter: ['class'] });
  });
}

/* ---------- Màn đầu: ảnh tròn như mâm quả, tên, ngày ---------- */
function manDau(ctx) {
  const { texts: t, main, events, names: n, date } = ctx;
  const chu = chuBuoi(ctx, main);
  const { hero } = chiaAnh(ctx);
  const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
  const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
  return html`
  <div class="mq-phan dem mq-mo-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
    ${gam(0.12)}${tia()}${canh('trai', 0.22)}${canh('phai', 0.3)}
    <div class="md${hero ? '' : ' khong-anh'}">
      ${hero ? html`
      <div class="md-anh mq-r"${vao('mo-tron')}>
        ${vienMam()}
        ${khungAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'tron')}
        ${art('cum-trai', 'cum trai', sau(-0.07))}${art('cum-phai', 'cum phai', sau(-0.12))}
      </div>` : ''}
      <div class="md-chu">
        <p class="nho mq-r"${vao('gian-chu', 1)}>${t.ceremony}</p>
        <div class="mq-r"${vao('viet', 2)}><h1 style="--dai:${coTen(ctx)}">${ten2(ctx)}</h1></div>
        <p class="md-ngay mq-r"${vao('dong-dau', 3)}><span>${o(chu, 'thu')}</span>${o(chu, 'so', 'b')}<span>${o(chu, 'thang')}</span></p>
        ${am ? html`<p class="md-am mq-r"${vao('noi-len', 4)}>${am}</p>` : ''}
        <p class="md-moi mq-r"${vao('noi-len', 5)}>${t.inviteKicker} <b>${ctx.guest('quý khách')}</b> ${t.inviteLine}</p>
        ${!ctx.has('rsvp') ? '' : html`<p class="mq-r"${vao('noi-len', 6)}><a class="nut vang" href="#xac-nhan">Xác nhận tham dự</a></p>`}
      </div>
    </div>
  </div>`;
}

/* ---------- Hai họ ---------- */
const bangNha = (ctx, f, i) => html`
  <article class="nha mq-r"${vao(i ? 'ban-le-phai' : 'ban-le-trai')}><div class="bang">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="que">${br(f.address)}</p>` : ''}
  </div></article>`;

/* ---------- Chú rể, cô dâu: ảnh lộ dần khi kéo khăn nhung ---------- */
function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="nguoi">
    ${src ? html`
    <div class="nguoi-anh mq-r"${vao('keo-khan', i)}>
      ${khungAnh(src, `Ảnh ${nhan.toLowerCase()} ${ten}`, 'vom')}
      <div class="man" aria-hidden="true"></div>
      ${art(i ? 'cum-phai' : 'cum-trai', 'cum', sau(-0.08))}
    </div>` : ''}
    <p class="nho vai mq-r"${vao('gian-chu', i)}>${nhan}</p>
    <div class="mq-r"${vao('viet', i + 1)}><h3><span>${p.short}</span></h3></div>
    <div class="mq-r"${vao('noi-len', i + 2)}>
      <p class="ho">${ten}</p>
      ${con ? html`<p class="con">Con của ${con}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ ---------- */
const VAT = ['la-trau', 'qua-cau', 'bong-dao', 'bong-cuc'];
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  return html`
  <div class="buoi${chinh ? ' chinh' : ''}" data-ev="${i}"><article class="mq-r"${vao('mo-nap', i)}><div class="the">
    <span class="vat">${art(chinh ? 'bong-do' : VAT[i % VAT.length])}</span>
    <h3>${e.title}</h3>
    ${gioCua(e.date) ? html`<p class="gio">${gioCua(e.date)}</p>` : ''}
    ${p ? html`<p class="thu">${ngayDu(p)}</p>` : ''}
    ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
    ${e.venue ? html`<p class="noi">${e.venue}</p>` : ''}
    ${e.address ? html`<p>${br(e.address)}</p>` : ''}
    <p class="lk">
      ${duong ? html`<a class="nut vang" target="_blank" rel="noopener" href="${duong}">Chỉ đường</a>` : ''}
      ${e.gcal ? html`<a class="nut vien" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
    </p>
  </div></article></div>`;
}

/* ---------- Chủ đề: đổi màu gấm nền và sơn son, tráp và hoa giữ nguyên ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m['ngoc'], m['son'], '#f0cd7a'], themeColor: m['ngoc-dem'],
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--mq-${k}`, v])),
});

export default defineTheme({
  touch: { shape: 'sao', colors: ['#f0cd7a', '#fff0c4', '#e8584a'] },
  id: 'mam-qua',
  name: 'Mâm Quả',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#051f21',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Gelasio:ital,wght@0,400..700;1,400..600&display=swap',
  tagline: 'Tráp ăn hỏi phủ khăn đỏ mở ra giữa vòng lá, trầu cau dâng lên trong ánh vàng.',
  gateMs: 700,
  moment: {
    id: 'mo-trap',
    verb: 'unveil',
    verbLabel: 'Kéo khăn mở tráp',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.2, .75, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '1:1', label: 'Ảnh tròn đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  palettes: [
    bang('ngoc-son', 'Đỏ thắm', { 'ngoc-dem': '#4a0f0d', ngoc: '#611512', 'ngoc-sang': '#74201a', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
    bang('lam-trieu', 'Lam triều', { 'ngoc-dem': '#0a0e2a', ngoc: '#151f52', 'ngoc-sang': '#2b3b80', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
    bang('luc-tram', 'Lục trầm', { 'ngoc-dem': '#0b1c14', ngoc: '#14352a', 'ngoc-sang': '#235a45', son: '#8a1d18', 'son-dam': '#5a1210', 'son-sang': '#a3271f' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui cùng hai gia đình',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui. Hẹn gặp nhau bên mâm trầu, chén rượu hồng.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng hai gia đình.',
    },
    drop: ['thoi-gian'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng hai gia đình.',
    },
    drop: ['hai-nha', 'thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: tráp còn đậy khăn ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="mq-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <span class="nen-gam" aria-hidden="true"${chuot(-6)}></span>
          ${tia()}
          ${['trai', 'phai'].map(b => html`<div class="canh ${b}" aria-hidden="true"${chuot(18)}>${art('canh')}</div>`)}
          ${tuaTreo([[6, 70, 0], [94, 70, -2.1], [30, 24, -1.2], [70, 24, -3]])}
          <header class="b-dau">
            <p class="nho">${t.moiCuoi}</p>
            <h2 style="--dai:${coTen(ctx)}">${ten2(ctx)}</h2>
            <p class="b-ngay"><span>${o(chu, 'thu')}</span>${o(chu, 'cham', 'b')}</p>
          </header>
          <div class="b-san">
            <div class="san"${chuot(8)}>
              <div class="vang-trang" aria-hidden="true"><i></i></div>
              ${art('vong', 'vong')}
              ${trap({ trau: true })}
              ${art('cum-trai', 'cum trai', chuot(14))}${art('cum-phai', 'cum phai', chuot(14))}
              <button type="button" class="cham" aria-label="Chạm vào tráp để mở thiệp"><span>Chạm để mở tráp</span></button>
            </div>
          </div>
          <div class="b-chan">
            <p class="b-moi">${t.inviteKicker}</p>
            <p class="b-khach">${ctx.guest('Quý khách')}</p>
            ${ctx.kind === 'cam-on' ? '' : html`<p class="b-noi">${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')} ${o(chu, 'tp')}</p>`}
            <div class="b-nut">
              <button type="button" class="nut vang dai" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="nut chu" data-skip>Xem thiệp ngay</button>
            </div>
          </div>
          <div class="chop" aria-hidden="true"></div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        ctx.mqHat = bia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: manDau,
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a[href="#xac-nhan"]')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        reveal(ctx, '.theme-mam-qua .sh-scene .mq-r', { step: 40 });
        troi(ctx);
        nghiNgoi(ctx);
        const hat = ctx.mqHat || taoHat(ctx);
        bungKhiVao(ctx, hat);
        ctx.on('rsvp', () => {
          const nut = document.querySelector('.theme-mam-qua #xac-nhan [type=submit]');
          if (nut) hat.bung(...tam(nut), { so: 50, loai: ['giay', 'vang', 'canh'], luc: 330 });
        });
        bayMam(ctx, hat);
      },
    },

    /* ===== 3. Hai họ ===== */
    {
      id: 'hai-nha', label: 'Hai họ', when: ctx => ctx.families.length > 0,
      render: ctx => html`
      <div class="mq-phan son mq-hai-nha">
        ${gau()}${gam(0.1)}${canh('trai', 0.2)}${canh('phai', 0.14)}
        ${dauMuc('Trân trọng báo tin', 'Hai họ nên duyên', 'viet')}
        <div class="nha-luoi${ctx.families.length > 1 ? '' : ' mot'}">
          ${ctx.families.slice(0, 2).map((f, i) => html`${i ? html`<div class="hy mq-r" aria-hidden="true"${vao('xoay-an', 1)}>${vienMam()}${art('hy')}</div>` : ''}${bangNha(ctx, f, i)}`)}
        </div>
        <p class="loi mq-r"${vao('noi-len', 1)}>${ctx.announce ? html`Hai gia đình xin chia sẻ niềm vui cùng <b>${ctx.guest('quý khách')}</b>.` : html`Sự hiện diện của <b>${ctx.guest('quý khách')}</b> là niềm vinh hạnh của hai gia đình.`}</p>
        <div class="mq-mam-le mq-r"${vao('noi-len', 2)}>
          <p class="mam-le-tieu">Bày năm lễ vật chúc phúc</p>
          <div class="mam-le-khay" role="group" aria-label="Bày năm lễ vật chúc phúc">
            ${[
              ['la-trau', 'Trầu cau', 'Son sắt thủy chung'],
              ['bong-dao', 'Hoa đào', 'Xuân sắc sum vầy'],
              ['bong-cuc', 'Hoa cúc', 'Phúc lộc trường tồn'],
              ['bong-do', 'Hoa đỏ', 'Hỷ sự viên mãn'],
              ['hy', 'Song Hỷ', 'Bách niên giai lão'],
            ].map(([anh, ten, chuc]) => html`
              <button type="button" class="le-mon" aria-pressed="false" data-chuc="${chuc}">
                ${art(anh)}
                <span>${ten}</span>
              </button>`)}
          </div>
          <p class="mam-le-loi" aria-live="polite">Chạm từng lễ vật để bày lên mâm chúc phúc hai họ.</p>
        </div>
      </div>`,
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`
        <div class="mq-phan nga">
          ${gau()}${canh('trai', 0.18)}
          ${dauMuc('Hai chúng mình', thuTu(ctx)[0] === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể', 'hoa-no')}
          <div class="doi">${thuTu(ctx).map((v, i) => nguoi(ctx, v, anh[v], i))}</div>
        </div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một thẻ ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        return html`
        <div class="mq-phan ngoc">
          ${gau()}${gam(0.1)}${tuaTreo([[5, 90, -.4], [95, 120, -2.4]])}
          ${dauMuc('Ngày lành tháng tốt', 'Thời gian và địa điểm', 'tha-xuong')}
          <div class="tg">
            <div class="tg-lich">
              <div class="lich mq-r"${vao('lat-lich')}><div>${calendar(ctx)}${art('bong-cuc', 'goc')}</div></div>
              <div class="dem-nguoc mq-r"${vao('noi-len', 1)}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
            </div>
            <div class="cac-buoi">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</div>
          </div>
        </div>`;
      },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="mq-phan son">
        ${gau()}${tia()}
        ${dauMuc('Kỷ niệm', 'Album ảnh cưới', 'viet')}
        <div class="album">${chiaAnh(ctx).album.map((src, i) => {
          const chu = ctx.captions[ctx.album.indexOf(src)];
          return html`
          <div class="tam mq-r"${vao(i % 2 ? 'xoe-phai' : 'xoe-trai')}>
            <figure>${khungAnh(src, `Ảnh cưới ${i + 1}`, 'vuong')}${chu ? html`<figcaption>${chu}</figcaption>` : ''}</figure>
            ${art(i % 2 ? 'bong-dao' : 'bong-do', 'ghim')}
          </div>`;
        })}</div>
      </div>`,
    },

    /* ===== 7. Xác nhận tham dự: thiệp rút lên từ tráp ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="mq-phan ngoc">
        ${gau()}${canh('phai', 0.16)}
        ${dauMuc('Hồi âm', 'Xác nhận tham dự', 'hoa-no')}
        <div class="ha">
          <div class="ha-trap mq-r"${vao('khui-trap')}>${trap({ trau: true, khan: false })}</div>
          <div class="ha-to mq-r"${vao('rut-thiep', 1)}><div class="phieu">
            <p class="phieu-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
            ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div></div>
        </div>
      </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
      <div class="mq-phan son">
        ${gau()}${gam(0.1)}
        ${dauMuc('Quà mừng', 'Mừng cưới', 'viet')}
        <p class="loi mq-r"${vao('noi-len')}>${t.giftLead}</p>
        <div class="accounts">${accounts.map((a, i) => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="tk mq-r"${vao(i % 2 ? 'ban-le-phai' : 'ban-le-trai', i)}><div class="bang">
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="que">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="nut vang" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </div></article>`;
        })}</div>
      </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="mq-phan nga">
        ${gau()}${canh('phai', 0.14)}
        ${dauMuc('Gửi đôi uyên ương', 'Sổ lời chúc', 'hoa-no')}
        <div class="so-chuc">
          <div class="mq-r"${vao('noi-len')}><div class="phieu">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div></div>
          ${wishList(ctx)}
        </div>
      </div>`,
    },

    /* ===== 10. Lời cảm ơn: đậy tráp, phủ khăn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="mq-phan dem mq-cam-on">
          ${gau()}${tia()}
          <div class="co${thanks ? '' : ' khong-anh'}">
            ${thanks ? html`<div class="co-anh mq-r"${vao('mo-tron')}>${khungAnh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 'vom')}</div>` : ''}
            <div class="co-chu">
              <div class="mq-r"${vao('viet', 1)}><h2><span>Lời cảm ơn</span></h2></div>
              <p class="mq-r"${vao('noi-len', 2)}>${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
              <p class="ky mq-r"${vao('noi-len', 3)}>${n.first} &amp; ${n.second}</p>
              <p class="co-ngay mq-r"${vao('noi-len', 4)}>${ngayDu(parts(date))}</p>
            </div>
            <div class="co-trap mq-r" aria-hidden="true"${vao('day-trap')}><div class="san">${art('vong', 'vong')}${trap()}</div></div>
          </div>
        </div>`;
      },
    },
  ],
});

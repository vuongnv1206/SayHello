// Mẫu "Phong Thư": phong bì ngà buộc lụa, đóng dấu sáp, trên nền lam khói.
//   Bìa: phong bì đáp xuống giữa hoa, lụa quấn, nơ thắt, dấu sáp đóng.
//   Bấm "Mở thiệp": dấu sáp tách đôi, lụa tuột, nắp lật, tờ thiệp rút lên rồi lớn dần thành trang thiệp.
//   Thiệp: ảnh rút từ phong bì, lời mời trên tờ thư gấp ba, chú rể và cô dâu, thời gian và địa điểm trên
//   bưu thiếp, album dạng tem thư, xác nhận (phiếu rút từ túi thư), mừng cưới, sổ lời chúc, lời cảm ơn (niêm phong lại).
// Tranh trong art/ vẽ bằng prototypes/phong-thu/tools/. Bản nhẹ đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.venue, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, mapUrl, qrUrl, parts, canhCuon } from '@sayhello/engine';
import { taoHat } from './hat.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const hai = n => String(n).padStart(2, '0');
const ngayDu = p => (p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const ngaySo = p => (p ? `${hai(p.d)} · ${hai(p.mo)} · ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : ''; };

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh một chỗ: các khung riêng lấy ảnh riêng, thiếu thì lấy từ album; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = s => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  const venue = nhan(rieng('venue'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  const tamAnh = [...(kho)];
  const xen = tamAnh.splice(0, Math.min(3, Math.floor(tamAnh.length / 2))); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { hero, groom, bride, venue, thanks, xen, album: tamAnh };
}

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Mảnh dùng chung ---------- */
// Mọi khối [data-vao] được reveal() của bộ máy diễn lại mỗi lần lướt tới
const vao = kieu => html` data-vao="${kieu}"`;
const hoa = (loai, cls = '') => html`<span class="hoa hoa-${loai} ${cls}" aria-hidden="true"><i></i></span>`;
const chuDau = ten => [...(String(ten || '').trim().split(/\s+/).at(-1) || '')][0] || '';
// Dấu sáp mang chữ lồng hai người, hoặc chữ đầu của một người (rieng). tach: hai nửa để bẻ đôi khi mở
const dauSap = (ctx, cls = '', { tach = false, nut = false, rieng = '' } = {}) => {
  const chu = rieng
    ? html`<span class="chu-long mot"><b>${chuDau(rieng)}</b></span>`
    : html`<span class="chu-long"><b>${chuDau(ctx.names.first)}</b><i>&amp;</i><b>${chuDau(ctx.names.second)}</b></span>`;
  const mat = k => html`<span class="sap-mat ${k}">${chu}<span class="sap-sang"></span></span>`;
  const ruot = tach ? html`${mat('nua-t')}${mat('nua-p')}` : mat('');
  return nut
    ? html`<button type="button" class="sap ${cls}" aria-label="Bẻ dấu sáp để mở thiệp">${ruot}</button>`
    : html`<span class="sap ${cls}" aria-hidden="true">${ruot}</span>`;
};
// Phong bì: lớp lót, thư (nội dung tuỳ chỗ), túi trước, chữ trên túi, nắp lật 3D, phần phụ (ruy băng, dấu, hoa)
const phongBi = ({ cls = '', thu = '', mat = '', phu = '' }) => html`
  <div class="pb ${cls}">
    <span class="pb-long" aria-hidden="true"></span>
    <div class="pb-thu">${thu}</div>
    <span class="pb-tui" aria-hidden="true"></span>
    <div class="pb-mat">${mat}</div>
    <div class="pb-nap" aria-hidden="true"><span class="nap-ngoai"><i></i></span><span class="nap-trong"></span></div>
    ${phu}
  </div>`;
const lua = () => html`<span class="lua lua-t" aria-hidden="true"></span><span class="lua lua-p" aria-hidden="true"></span>`;
const anh = (src, alt) => html`<span class="anh"><img src="${src}" alt="${alt}" loading="lazy"></span>`;
const tieu = (nho, to) => html`<header class="tieu pt-r"${vao('viet')}><p class="tieu-nho">${nho}</p><h2><span>${to}</span></h2><span class="chi" aria-hidden="true"><i></i></span></header>`;
const daiHoa = () => html`<div class="ngan pt-r" aria-hidden="true"${vao('keo')}><span class="ngan-lua"></span>${hoa('ngang')}</div>`;
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="pt-tu">${w}</span>`);
const tenDoi = ({ names: n }, cls) => html`<span class="${cls}"><span class="ten ten-1">${tungTu(n.first)}</span> <span class="ten ten-2"><i>&amp;</i> ${tungTu(n.second)}</span></span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(10, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(12, ...String(t).split(/\s+/).map(doDai)))));

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  return { buoi: e?.title || 'Lễ thành hôn', gio: gioCua(when), ngay: ngaySo(p), du: ngayDu(p), thu: p?.weekday || '', noi: [noi, tp].filter(Boolean).join(', ') };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten) => html`<span data-o="${ten}">${chu[ten]}</span>`;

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

/* ---------- Cảnh mở phong bì ---------- */
const NGHI_THUC = 3320;
const tam = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

function bia(el, ctx) {
  const khung = el.querySelector('.bia');
  const hat = taoHat(ctx);
  const bungTai = (x, tuy) => { if (x) hat.bung(...tam(x), tuy); };
  let hen = [];
  const sau = (ms, f) => hen.push(setTimeout(f, ms));
  const xoaHen = () => { hen.forEach(clearTimeout); hen = []; };
  const vaoThiep = () => { xoaHen(); ctx.open(); };
  hat.nen(2);
  ctx.on('open', () => hat.nen(innerWidth > 900 ? 40 : 22));
  const sap = el.querySelector('.sap-bia');
  // dấu sáp đóng xuống: hạt vàng bắn ra đúng lúc chạm giấy
  if (!ctx.reduced) sau(1750, () => bungTai(sap, { so: 22, loai: ['sang', 'sang', 'manh'], luc: 230, roi: 90, co: [6, 15], doi: [.5, 1.2] }));
  // Tờ thiệp vừa rút lên lớn dần che kín màn hình, rồi tan vào trang thiệp
  const phuGiay = () => {
    const the = el.querySelector('.pb-bia .the')?.getBoundingClientRect();
    const p = el.querySelector('.phu-giay');
    if (!the?.width || !p?.animate) return;
    Object.assign(p.style, { left: `${the.left}px`, top: `${the.top}px`, width: `${the.width}px`, height: `${the.height}px` });
    const k = Math.max(innerWidth / the.width, innerHeight / the.height) * 1.35;
    const dich = `translate(${innerWidth / 2 - the.left - the.width / 2}px,${innerHeight / 2 - the.top - the.height / 2}px)`;
    p.animate([{ opacity: 0, transform: 'none' }, { opacity: 1, offset: .18 }, { opacity: 1, transform: `${dich} scale(${k})`, offset: .72 }, { opacity: 0, transform: `${dich} scale(${k * 1.04})` }], { duration: 1150, fill: 'both', easing: 'cubic-bezier(.6,0,.2,1)' });
  };
  const mo = () => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (khung.classList.contains('mo')) return;
    xoaHen();
    khung.classList.add('mo');
    sau(240, () => bungTai(sap, { so: 34, loai: ['manh', 'manh', 'sang'], luc: 360, roi: 520, co: [7, 18], doi: [.6, 1.3] }));
    sau(1080, () => bungTai(el.querySelector('.pb-bia'), { so: 52, luc: 520, roi: 190, goc0: 3.5, quet: 2.4, co: [11, 26], doi: [1.4, 3] }));
    sau(1750, () => bungTai(el.querySelector('.pb-bia .the'), { so: 30, loai: ['sang'], luc: 300, roi: 20, co: [8, 24], doi: [.6, 1.5] }));
    sau(2500, phuGiay);
    sau(NGHI_THUC, vaoThiep);
  };
  el.querySelectorAll('[data-open], .pb-bia').forEach(x => x.addEventListener('click', mo));
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
  nghieng(ctx, el, el.querySelector('.bo'));
  return hat;
}

/* ---------- Chuyển động chung ---------- */
// Nghiêng theo chuột: đặt --nx, --ny (-1..1)
function nghieng(ctx, vung, dich = vung) {
  if (ctx.reduced || !dich || typeof matchMedia !== 'function' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dat = (x, y) => { dich.style.setProperty('--nx', x.toFixed(3)); dich.style.setProperty('--ny', y.toFixed(3)); };
  vung.addEventListener('pointermove', e => { if (ctx.reduced) return dat(0, 0); const r = vung.getBoundingClientRect(); dat((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  vung.addEventListener('pointerleave', () => dat(0, 0));
}

// Parallax: --p chạy từ -1 (dưới màn hình) đến 1 (trên màn hình)
function troi(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-phong-thu [data-troi]')];
  let cho = false;
  const ve = () => {
    cho = false;
    for (const el of ds) {
      if (ctx.reduced) { el.style.removeProperty('--p'); continue; }
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > innerHeight + 120) continue;
      el.style.setProperty('--p', Math.max(-1, Math.min(1, (innerHeight / 2 - r.top - r.height / 2) / innerHeight)).toFixed(3));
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
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('khuat', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.theme-phong-thu .pt-phan').forEach(x => io.observe(x));
}

// Vài khối có thêm hạt bung đúng lúc vừa vào
const BUNG = {
  dong: [620, '.dau-buu', { so: 14, loai: ['sang', 'manh'], luc: 170, roi: 120, co: [5, 12], doi: [.5, 1] }],
  khep: [2150, '.sap-cuoi', { so: 36, loai: ['sang', 'manh', 'nga', 'lam'], luc: 320 }],
  lich: [900, '.is-day', { so: 16, loai: ['sang'], luc: 150, roi: 40, co: [6, 14], doi: [.5, 1.1] }],
};
function bungKhiVao(ctx, hat) {
  if (ctx.reduced || typeof MutationObserver === 'undefined') return;
  const truoc = new WeakMap();
  const xem = new MutationObserver(ds => ds.forEach(({ target: x }) => {
    const hien = x.classList.contains('sh-hien');
    if (hien === Boolean(truoc.get(x))) return;
    truoc.set(x, hien);
    const [tre, chon, tuy] = BUNG[x.dataset.vao];
    if (hien) setTimeout(() => { if (x.classList.contains('sh-hien')) hat.bung(...tam(x.querySelector(chon) || x), tuy); }, tre);
  }));
  document.querySelectorAll('.theme-phong-thu [data-vao]').forEach(x => {
    if (BUNG[x.dataset.vao]) xem.observe(x, { attributes: true, attributeFilter: ['class'] });
  });
}

/* ---------- Màn đầu: ảnh rút lên từ phong bì ---------- */
function manDau(ctx) {
  const { main, events, names: n, texts: t } = ctx;
  const chu = chuBuoi(ctx, main);
  const { hero } = chiaAnh(ctx);
  const noiDung = html`
    <span class="tia" aria-hidden="true"></span>
    ${hero ? html`
    <div class="dau-bi pt-r" data-troi${vao('bi')}>
      ${phongBi({
        cls: 'pb-anh da-mo',
        thu: html`<figure class="khung-anh">${anh(hero, `Ảnh cưới của ${n.first} và ${n.second}`)}</figure>`,
        mat: html`<p class="mat-le"><span>${t.ceremony}</span><b>${o(chu, 'ngay')}</b></p>`,
        phu: html`${hoa('goc', 'd1')}${hoa('doi', 'd2')}`,
      })}
    </div>` : ''}
    <div class="dau-chu pt-r"${vao('ten')}>
      <p class="kicker">${t.announce}</p>
      <h1 class="dau-ten" style="--dai:${coTen(ctx)}">${tenDoi(ctx, 'doi')}</h1>
      <p class="dau-noi">${ctx.kind === 'cam-on' ? o(chu, 'du') : html`${o(chu, 'gio')} ${o(chu, 'du')}<br>${o(chu, 'noi')}`}</p>
      ${!ctx.has('rsvp') ? '' : html`<p><a class="nut" href="#xac-nhan"><span>Xác nhận tham dự</span></a></p>`}
    </div>
    <span class="moi-luot" aria-hidden="true"></span>`;
  // Có ảnh: cuộn để rút bức ảnh ra khỏi phong bì (cảnh ghim). Không ảnh: giữ bố cục cũ.
  return html`
  <div class="pt-phan p-dau${hero ? ' p-canh' : ''}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">${hero ? html`<div class="sh-canh-khung">${noiDung}</div>` : noiDung}</div>`;
}

/* ---------- Chú rể, cô dâu: chân dung lật như bưu ảnh ---------- */
function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="nguoi pt-r" style="--huong:${i ? 1 : -1}"${vao('lat')}>
    ${src ? html`
    <div class="chan-dung" data-troi>
      <figure class="bau">${anh(src, `Ảnh ${nhan.toLowerCase()} ${p.full || p.short}`)}</figure>
      ${hoa('nhanh', 'c1')}${hoa(i ? 'hong' : 'cau', 'c2')}
      ${dauSap(ctx, 'sap-vai', { rieng: p.short })}
    </div>` : ''}
    <div class="ly-lich" data-so-le>
      <p class="tieu-nho">${nhan}${f?.side ? ` · ${f.side}` : ''}</p>
      <h3>${p.short}</h3>
      <p class="day-du">${p.full || p.short}</p>
      ${con ? html`<p>Con ${con}</p>` : ''}
      ${f?.address ? html`<p class="que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ: bưu thiếp đóng dấu ---------- */
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  const gio = gioCua(e.date);
  return html`
  <div class="buoi-o pt-r${chinh ? ' chinh' : ''}" data-ev="${i}"${vao('dong')}>
    <article class="buu-thiep">
      ${p ? html`<p class="tem" aria-hidden="true"><span><b>${hai(p.d)}</b><small>Th. ${p.mo}</small></span></p>` : ''}
      <h3>${e.title}</h3>
      ${gio ? html`<p class="gio">${gio}</p>` : ''}
      ${p ? html`<p class="thu">${ngayDu(p)}</p>` : ''}
      ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
      ${e.venue ? html`<p class="noi"><b>${e.venue}</b></p>` : ''}
      ${e.address ? html`<p>${br(e.address)}</p>` : ''}
      <p class="lk">
        ${duong ? html`<a class="lien" target="_blank" rel="noopener" href="${duong}">Chỉ đường</a>` : ''}
        ${e.gcal ? html`<a class="lien" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
      </p>
      <span class="dau-buu" aria-hidden="true"></span>
    </article>
  </div>`;
}

/* ---------- Chủ đề: đổi màu nền giấy và mực, phong bì và hoa giữ nguyên ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m.lam, m.ngoc, '#ecd394'], themeColor: m.lam,
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--pt-${k}`, v])),
});

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  touch: { shape: 'tim', colors: ['#ecd394', '#d9707a', '#fff6e0'] },
  id: 'phong-thu',
  name: 'Phong Thư',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#1d3546',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  tagline: 'Phong bì ngà buộc lụa, đóng dấu sáp; bẻ dấu, nắp lật và tờ thiệp rút lên giữa hoa.',
  gateMs: 700,
  moment: {
    id: 'be-dau-sap',
    verb: 'unseal',
    verbLabel: 'Bẻ dấu sáp mở thư',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.2, .75, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '4:5', label: 'Ảnh trong phong bì đầu thiệp' },
      groom: { aspect: '4:5', label: 'Ảnh chú rể' },
      bride: { aspect: '4:5', label: 'Ảnh cô dâu' },
      venue: { aspect: '4:5', label: 'Ảnh nơi tổ chức' },
      thanks: { aspect: '4:5', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 16 },
    },
  },
  palettes: [
    bang('lam-khoi', 'Lam khói', { lam: '#1d3546', lam2: '#35566c', ngoc: '#2f6866' }),
    bang('reu-sau', 'Rêu sâu', { lam: '#213a2c', lam2: '#3d5c49', ngoc: '#3f6638' }),
    bang('nau-tram', 'Nâu trầm', { lam: '#3d2a1b', lam2: '#624833', ngoc: '#7c5a34' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      announce: 'Trân trọng báo tin vui',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự lễ thành hôn của con chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian đến chung vui cùng chúng tôi.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của con chúng tôi',
      thanks: 'đã chung niềm vui cùng chúng tôi.',
    },
    drop: ['thoi-gian'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự lễ ăn hỏi của con chúng tôi',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian đến chung vui cùng chúng tôi.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      announce: 'Cảm ơn đã chung vui',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng chúng tôi.',
    },
    drop: ['thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: phong bì niêm sáp ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const khach = ctx.guest('Quý khách');
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="bia vao" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <span class="tia" aria-hidden="true"></span>
          <span class="vien-bia" aria-hidden="true"></span>
          <header class="b-dau">
            <p class="kicker">${t.moiCuoi}</p>
            <h2 style="--dai:${coTen(ctx)}">${tenDoi(ctx, 'doi')}</h2>
            <p class="b-ngay">${o(chu, 'thu')} · ${o(chu, 'ngay')}</p>
          </header>
          <div class="b-khu">
            <div class="bo">
              <div class="lop lop-sau">${hoa('nhanh', 'h1')}${hoa('nhanh', 'h2')}${hoa('cau', 'h3')}</div>
              <div class="noi-len">
                ${phongBi({
                  cls: 'pb-bia',
                  thu: html`<div class="the${hero ? ' co-anh' : ''}" aria-hidden="true">${hero ? html`<img class="the-anh" src="${hero}" alt="" fetchpriority="high" decoding="async">` : ''}${hoa('nhanh', 'the-hoa')}${tenDoi(ctx, 'the-ten')}</div>`,
                  mat: html`<p class="moi"><span>${ctx.announce ? 'Báo tin vui tới' : t.inviteKicker}</span><b>${khach}</b></p>`,
                  phu: html`${lua()}<span class="no" aria-hidden="true"></span><span class="chan-dong" aria-hidden="true"></span>${dauSap(ctx, 'sap-bia', { tach: true, nut: true })}`,
                })}
              </div>
              <div class="lop lop-truoc">${hoa('goc', 'f1')}${hoa('doi', 'f2')}${hoa('hong', 'f3')}${hoa('cau', 'f4')}</div>
            </div>
          </div>
          <footer class="b-chan">
            ${ctx.kind === 'cam-on' ? '' : html`<p class="b-noi">${o(chu, 'buoi')} <b>${o(chu, 'gio')}</b><span>${o(chu, 'noi')}</span></p>`}
            <button type="button" class="nut" data-open data-ritual><span>Mở thiệp</span></button>
            <button type="button" class="nut-chu" data-skip>Xem thiệp ngay</button>
          </footer>
          <div class="phu-giay" aria-hidden="true"></div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        ctx.ptHat = bia(el, ctx);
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
        document.querySelectorAll('.theme-phong-thu [data-so-le]').forEach(x => [...x.children].forEach((c, i) => c.style.setProperty('--i', i)));
        reveal(ctx, '.theme-phong-thu .sh-scene .pt-r', { step: 40 });
        troi(ctx);
        nghiNgoi(ctx);
        canhCuon(ctx, el.querySelector('.p-canh'), { giu: 0.9 });
        nghieng(ctx, el, el.querySelector('.dau-bi'));
        document.querySelectorAll('.theme-phong-thu .sh-scene :is(.con-tem, .buoi-o .buu-thiep)').forEach(x => nghieng(ctx, x));
        const hat = ctx.ptHat || taoHat(ctx);
        bungKhiVao(ctx, hat);
        ctx.on('rsvp', () => {
          const nut = document.querySelector('.theme-phong-thu #xac-nhan [type=submit]');
          if (nut) hat.bung(...tam(nut), { so: 46, luc: 340, loai: ['nga', 'lam', 'sang', 'manh'] });
        });
      },
    },

    /* ===== 3. Lời mời: tờ thư gấp ba ===== */
    {
      id: 'loi-moi', label: 'Lời mời',
      render: ctx => {
        const { texts: t, date, names: n } = ctx;
        const p = parts(date);
        const ho = thuTu(ctx).map((v, i) => ctx.data[v]?.full || (i ? n.second : n.first));
        return html`
        <div class="pt-phan p-moi">
          <div class="gap pt-r"${vao('gap')}>
            <article class="to-giay">
              ${hoa('nhanh', 'g1')}${hoa('nhanh', 'g2')}
              <p class="tieu-nho">${t.inviteKicker}</p>
              <p class="ten-khach">${ctx.guest('Quý khách')}</p>
              <p>${t.inviteLine}</p>
              <h2 class="ho-ten"><span>${ho[0]}</span><i>cùng</i><span>${ho[1]}</span></h2>
              ${p ? html`<div class="khoi-ngay" data-so-le><span>${p.weekday}</span><b>${p.d}</b><span>Tháng ${p.mo}<br>${p.y}</span></div>` : ''}
              <p>${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
            </article>
          </div>
          ${!ctx.has('countdown') ? '' : html`<div class="dem pt-r"${vao('dem')}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>`}
        </div>`;
      },
    },

    canhAnh(0),

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const a = chiaAnh(ctx);
        return html`
        <div class="pt-phan p-nha">
          ${tieu('Hai chúng mình', thuTu(ctx)[0] === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể')}
          <div class="nha-luoi">${thuTu(ctx).map((v, i) => nguoi(ctx, v, a[v], i))}</div>
        </div>`;
      },
    },

    canhAnh(1),

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một bưu thiếp ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        const { venue } = chiaAnh(ctx);
        return html`
        <div class="pt-phan p-lich">
          ${daiHoa()}
          ${tieu('Ngày lành tháng tốt', 'Thời gian và địa điểm')}
          <div class="cac-buoi">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</div>
          <div class="lich-noi${venue ? '' : ' mot'}">
            <div class="to-lich pt-r"${vao('lich')}>${calendar(ctx)}</div>
            ${venue ? html`
            <figure class="noi-anh pt-r" data-troi${vao('rem')}>
              <div class="cua-so">${anh(venue, `Nơi tổ chức ${main?.venue || city}`)}</div>
              ${main?.venue ? html`<figcaption><b>${main.venue}</b>${br(main.address || '')}</figcaption>` : ''}
              ${hoa('doi', 'n1')}
            </figure>` : ''}
          </div>
        </div>`;
      },
    },

    canhAnh(2),

    /* ===== 6. Album: những con tem kỷ niệm ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="pt-phan p-album">
        ${tieu('Kỷ niệm', 'Album ảnh cưới')}
        <div class="tem-anh">${chiaAnh(ctx).album.map((src, i) => {
          const chu = ctx.captions[ctx.album.indexOf(src)];
          return html`<figure class="con-tem pt-r"${vao('xoe')}><div>${anh(src, chu || `Ảnh cưới ${i + 1}`)}${chu ? html`<figcaption>${chu}</figcaption>` : ''}</div></figure>`;
        })}</div>
      </div>`,
    },

    /* ===== 7. Xác nhận tham dự: phiếu rút ra khỏi túi thư ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="pt-phan p-rsvp">
        ${daiHoa()}
        ${tieu('Hồi âm', 'Xác nhận tham dự')}
        <div class="tui-thu pt-r"${vao('rut')}>
          <div class="to-giay phieu">
            <p class="phieu-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
            ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
          <span class="tui-mieng" aria-hidden="true"></span>
        </div>
      </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
      <div class="pt-phan p-qua">
        ${tieu('Quà mừng', 'Mừng cưới')}
        <p class="loi-dan">${t.giftLead}</p>
        <div class="accounts">${accounts.map(a => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="tk pt-r"${vao('tha')}><div class="buu-thiep">
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
            ${a.name ? html`<p>${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="nut nut-nho" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </div></article>`;
        })}</div>
      </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="pt-phan p-chuc">
        ${tieu('Gửi đôi uyên ương', 'Sổ lời chúc')}
        <div class="so-chuc">
          <div class="pt-r"${vao('len')}><div class="to-giay phieu">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div></div>
          ${wishList(ctx)}
        </div>
      </div>`,
    },

    /* ===== 10. Lời cảm ơn: thư trở vào phong bì, dấu sáp đóng lại ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t, date } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="pt-phan p-cam-on">
          <div class="gap-bi pt-r" data-troi${vao('khep')}>
            ${phongBi({
              cls: 'pb-cuoi',
              thu: thanks ? html`<figure class="khung-anh">${anh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`)}</figure>` : '',
              phu: html`${lua()}${dauSap(ctx, 'sap-cuoi')}${hoa('goc', 'e1')}${hoa('doi', 'e2')}`,
            })}
          </div>
          <div class="loi-cam pt-r"${vao('ten')}>
            <h2 class="tieu-cam">Lời cảm ơn</h2>
            <p>${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
            <p class="ky" style="--dai:${coTen(ctx)}">${tenDoi(ctx, 'doi')}</p>
            <p class="co-ngay">${ngayDu(parts(date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

// Mẫu "Đầm Sen": xanh ngọc sớm mai, hồng sen và vàng kim.
//   Bìa: đoá sen khép giữa lá, trăng mọc, đom đóm bay.
//   Bấm "Mở thiệp": sen nở từng lớp cánh (WebGL), ánh nhụy lan kín màn hình rồi tan vào thiệp.
//   Thiệp: tấm thiệp khung thếp vàng, chú rể và cô dâu, các buổi lễ trên đèn sen, nơi tổ chức, album,
//   xác nhận, mừng cưới, sổ lời chúc, lời cảm ơn giữa đầm sen nở theo đà cuộn.
// Tranh trong art/ vẽ bằng prototypes/dam-sen/tools/. Bản nhẹ đứng yên, thay đoá sen sống bằng tranh.
// Ảnh dùng: images.hero, images.groom, images.bride, images.venue, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, ambient, mapUrl, qrUrl, parts, bindContextLoss } from '@sayhello/engine';
import { taoNhip, taoHat, matNuoc, veKhiThay, kep, lerp, em, doan, ngau } from './hat.js';
import { manCanh } from './mo.js';
import { taoSen } from './sen3d.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const hai = n => String(n).padStart(2, '0');
const ngayDu = p => (p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const ngayCham = p => (p ? `${hai(p.d)}.${hai(p.mo)}.${p.y}` : '');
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
  return { hero, groom, bride, venue, thanks, album: kho };
}

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Mảnh dùng chung ---------- */
const art = (ten, cls = '', them = '') => html`<span class="ds-a a-${ten} ${cls}" aria-hidden="true"${them}></span>`;
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Mọi khối [data-vao] được reveal() của bộ máy diễn lại mỗi lần lướt tới; --i là thứ tự trễ
const vao = (kieu, i = 0) => html` data-vao="${kieu}" style="--i:${i}"`;
const sau = k => html` data-sau="${k}"`;
const bonGoc = () => ['tl', 'tr', 'bl', 'br'].map(g => html`<i class="goc ${g}" aria-hidden="true"></i>`);
const hoaVan = () => html`<span class="hoa-van" data-vao="keo" aria-hidden="true"><i></i>${art('sen-no')}<i></i></span>`;
const dauPhan = (nho, to) => html`<header class="dau-phan"><p class="kicker"${vao('gian')}>${nho}</p><div${vao('viet', 1)}><h2>${to}</h2></div>${hoaVan()}</header>`;
const troiVat = ds => ds.map(([ten, vt, s]) => html`<span class="troi-vat ${vt} v-${ten}" data-sau="${s}" aria-hidden="true">${art(ten)}</span>`);
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="ds-tu">${w}</span>`);
const tenDoi = ({ names: n }) => html`<span class="ten-1">${tungTu(n.first)}</span> <i>&amp;</i> <span class="ten-2">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(10, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(12, ...String(t).split(/\s+/).map(doDai)))));

/* Các dáng khung ảnh thếp vàng; toạ độ trong ô 300 x 400 (tròn: 300 x 300) */
const DANG = {
  vom: { w: 300, h: 400, sao: [[262, 52]], d: 'M12 150C12 74 74 12 150 12S288 74 288 150V376Q288 388 276 388H24Q12 388 12 376Z' },
  trang: { w: 300, h: 300, sao: [[248, 48]], d: 'M150 12A138 138 0 1 1 149.9 12Z' },
  ngang: { w: 400, h: 300, sao: [[386, 14]], d: 'M26 12H374Q388 12 388 26V274Q388 288 374 288H26Q12 288 12 274V26Q12 12 26 12Z' },
  dung: { w: 300, h: 400, sao: [[286, 14]], d: 'M26 12H274Q288 12 288 26V374Q288 388 274 388H26Q12 388 12 374V26Q12 12 26 12Z' },
};
function khungAnh(src, dang, nhan, khoa) {
  const { w, h, d, sao } = DANG[dang], id = `ds-k-${khoa}`;
  const net = (rong, mau, ty = 1, dut = false) => html`<path d="${d}" fill="none" stroke="${mau}" stroke-width="${rong}" stroke-dasharray="${dut ? '0.1 11' : 'none'}" stroke-linecap="${dut ? 'round' : 'butt'}" transform="translate(${w / 2} ${h / 2}) scale(${ty}) translate(${-w / 2} ${-h / 2})"/>`;
  return html`<figure class="khung k-${dang}" style="aspect-ratio:${w}/${h}">
    <div class="khung-long" style="clip-path:url(#${id})"><img src="${src}" alt="${nhan}" loading="lazy"></div>
    <svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <clipPath id="${id}" clipPathUnits="objectBoundingBox"><path d="${d}" transform="scale(${1 / w} ${1 / h})"/></clipPath>
      <clipPath id="${id}-t"><path d="${d}"/></clipPath>
      <g clip-path="url(#${id}-t)">${net(30, 'rgba(10,46,37,.35)')}</g>
      ${net(13, '#244d43')}${net(10, 'url(#ds-vang)')}${net(1.4, '#fff8dc', 1.022)}${net(2.6, 'url(#ds-vang)', .925)}
    </svg>${sao.map(([x, y], i) => html`<i class="lap-lanh" style="left:${x / w * 100}%;top:${y / h * 100}%;--i:${i}" aria-hidden="true"></i>`)}</figure>`;
}
const netVang = () => html`<svg class="ds-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="ds-vang" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1">${[['0', '#fff3c4'], ['.22', '#e9c470'], ['.46', '#9a682a'], ['.64', '#f8dd94'], ['.82', '#b98838'], ['1', '#fbeab0']].map(([o, c]) => html`<stop offset="${o}" stop-color="${c}"/>`)}</linearGradient></defs></svg>`;

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  return { buoi: e?.title || 'Lễ thành hôn', gio: gioCua(when), cham: ngayCham(p), thu: p?.weekday || '', noi: [noi, tp].filter(Boolean).join(', ') };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten) => html`<span data-o="${ten}">${chu[ten]}</span>`;

// Khách theo nhóm không được mời buổi chính: bìa và tấm thiệp ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- Đoá sen sống: thay tranh bằng canvas WebGL; không dựng được thì giữ tranh ---------- */
// WebGL vẽ bằng phần mềm làm đứng trang vài trăm ms mỗi khung; cờ failIfMajorPerformanceCaveat không bắt được hết
let veMem;
function veBangPhanMem() {
  if (veMem === undefined) {
    const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    veMem = !gl || /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return veMem;
}
function senSong(ctx, tranh) {
  if (ctx.reduced || !tranh || veBangPhanMem()) return null;
  const cv = document.createElement('canvas');
  cv.className = 'sen';
  cv.setAttribute('aria-hidden', 'true');
  let sen = null;
  // Máy chỉ vẽ WebGL bằng phần mềm thì giữ tranh, để nút bấm không bị chậm
  const nuoc = { 'giay-nga': 'vec3(0.80, 0.72, 0.60)', 'dem-luc': 'vec3(0.03, 0.22, 0.26)' }[document.documentElement.dataset.palette];
  try { sen = taoSen(cv, { failIfMajorPerformanceCaveat: true, nuoc }); } catch { sen = null; }
  if (!sen) return null;
  tranh.before(cv);
  tranh.hidden = true;
  let mat = false;
  const veTranh = () => { mat = true; cv.remove(); tranh.hidden = false; };
  bindContextLoss(cv, veTranh);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') veTranh(); });
  return { canvas: cv, ve: s => { if (!mat) sen.ve(s); } };
}
const taoCanvas = (cha, cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); cha.append(c); return c; };

/* ---------- Bìa: bày cảnh theo vị trí búp sen, bấm mở thì sen nở ---------- */
const NGHI_THUC = 4600; // chốt chặn khi nhịp vẽ bị hoãn; bình thường màn cánh sen đưa vào thiệp ở khoảng giây thứ 3
const NO_XONG = 2.3;    // đoá sen nở xong thì cánh bung ra che màn hình
/* [ảnh, lệch x, lệch y, rộng (đơn vị theo búp), góc, lật] */
const LA = {
  sau: [['la-dung', -.66, -.04, .52, -12, 1], ['la-dung-2', .70, -.10, .46, 12, 1], ['la-noi-2', -.42, .07, .66, -3, 1], ['la-noi', .48, .08, .60, 4, -1]],
  truoc: [['la-noi', -.62, .26, .74, 5, 1], ['la-noi-2', .66, .30, .70, -6, 1], ['sen-ho', .54, .17, .25, 9, 1]],
};
const lopLa = k => html`<div class="lop-la ${k}"${sau(k === 'sau' ? .42 : .75)}>${LA[k].map(([a, dx, dy, w, g, l], i) => html`<span class="vat v-${a}" style="--dx:${dx};--dy:${dy};--w:${w};--g:${g}deg;--l:${l};--i:${i};--huong:${dx < 0 ? -1 : 1}">${art(a)}</span>`)}</div>`;

function bia(el, ctx, nhip, hat) {
  const khung = el.querySelector('.ds-bia'), san = el.querySelector('.bia-san');
  const nutMo = el.querySelector('[data-open]');
  const tranh = el.querySelector('.sen-thay');
  const sen = khung ? senSong(ctx, tranh) : null;
  const G = { W: 0, H: 0, bx: 0, by: 0, don: 300 };
  const MO = { chay: false, t: 0, luc: 0, buoc: 0, sinh: ctx.reduced ? 9 : 0, net: 1.6, truoc: 0, cham: .016, gan: 0, ganDich: 0 };
  let boBia = null, cho = 4, choSao = 2.5, dem = 0, hen = 0;

  function veBia(gio) {
    if (!sen || !G.W) return;
    const t = MO.chay ? MO.t : 0;
    const no = doan(t, .12, 2.55), may = doan(t, .2, 2.6), moc = ctx.reduced ? 1 : em(kep((MO.sinh - .5) / 1.9, 0, 1));
    const tho = Math.sin(gio * 1.25);
    const don = lerp(G.don * .72, Math.min(G.W / 1.9, G.H / 1.9), may) * (1 + tho * .006 * (1 - no));
    const x = lerp(G.bx, G.W / 2, may), y = lerp(G.by + (1 - moc) * G.don * .55 + tho * 2.2, G.H * .62, may);
    const nghieng = lerp(.46, .86, may);
    // Trên bìa sen đã hé nở (chủ dự án không thích búp đóng kín); mở thiệp thì nở trọn
    const nghi = .6 + .015 * Math.sin(gio * .9) + MO.gan * .08;
    sen.ve({
      no: nghi * moc + (1 - nghi * moc) * no, co: [G.W, G.H], dpr: Math.min(MO.net, devicePixelRatio || 1), tam: [x, y], don, nghieng,
      xoay: .22 + Math.sin(gio * .42) * .17 * (1 - may) + may * .75,
      sang: doan(t, .9, 3.2) * .62 + (1 - no) * (.12 + .08 * tho + MO.gan * .3), gio, cuong: .2, guong: lerp(-.17, -.09, may),
    });
    khung.style.setProperty('--nhuy-x', `${x.toFixed(1)}px`);
    khung.style.setProperty('--nhuy-y', `${(y - don * .18 * Math.cos(nghieng)).toFixed(1)}px`);
  }
  function bay() {
    if (!khung || !san) return;
    const r = san.getBoundingClientRect(), b = khung.getBoundingClientRect();
    if (!r.width || !b.width) return;
    G.W = khung.clientWidth; G.H = khung.clientHeight;
    const ngang = G.W >= 900 && G.W / G.H >= 1.2;
    G.don = Math.max(112, Math.min(r.height * (ngang ? .8 : 1.02), r.width * (ngang ? .62 : .6), G.H * (ngang ? .62 : .42)));
    /* tranh tĩnh cao hơn đoá sen sống: thu lại để búp không chạm ngày cưới */
    if (!sen) G.don = Math.min(G.don, r.height * .86);
    G.bx = r.left - b.left + r.width / 2;
    G.by = r.top - b.top + r.height / 2 + G.don * (ngang ? .46 : .42);
    /* vầng trăng chính là khung mang tên cặp đôi: đo theo khối chữ đầu bìa */
    const dau = khung.querySelector('.bia-dau')?.getBoundingClientRect();
    const trang = dau?.width || G.don * 1.2, tx = dau ? dau.left - b.left + dau.width / 2 : G.bx, ty = dau ? dau.top - b.top + dau.height / 2 : G.by - G.don * .5;
    G.trang = { d: trang, x: tx, y: ty };
    if (MO.chay) return;
    const bien = { '--bx': G.bx, '--by': G.by, '--don': G.don, '--trang': trang, '--tx': tx, '--ty': ty, '--chan': G.by - G.don * .27 };
    for (const [k, v] of Object.entries(bien)) khung.style.setProperty(k, `${v.toFixed(1)}px`);
    veBia(0);
  }
  if (typeof ResizeObserver !== 'undefined' && khung && san) {
    const doBia = new ResizeObserver(bay);
    doBia.observe(san); doBia.observe(khung);
  }
  bay();
  document.fonts?.ready.then(bay);

  const canvasGon = khung && !ctx.reduced ? taoCanvas(khung.querySelector('.canh-dem .nuoc-gon'), 'gon') : null;
  const gon = canvasGon ? matNuoc(nhip, canvasGon, { trang: () => G.bx / (G.W || 1), tuGon: 1.3, diem: () => [G.bx + ngau(-.6, .6) * G.don, ngau(.22, .57) * G.don] }) : { gon() {} };
  const nhoRong = innerWidth < 700;
  const thua = sen ? 1 : .5;
  // máy yếu: bỏ lớp lọc và hoà màu trên bìa cho mỗi khung hình nhẹ đi
  if (!sen && !ctx.reduced) khung?.classList.add('may-yeu');
  hat.them('dom', Math.round((nhoRong ? 12 : 24) * thua));
  hat.them('canh', Math.round((nhoRong ? 9 : 18) * thua));
  khung?.addEventListener('pointerdown', e => {
    if (ctx.reduced || MO.chay || e.target.closest('button')) return;
    const r = canvasGon.getBoundingClientRect();
    if (e.clientY > r.top) gon.gon(e.clientX - r.left, e.clientY - r.top, 1.1);
    hat.them('tia', 5, { x: e.clientX, y: e.clientY, luc: 80 });
    hat.them('canh', 5, { x: e.clientX, y: e.clientY });
  });
  if (!ctx.reduced) [900, 1500, 2100].forEach((ms, i) => setTimeout(() => gon.gon(G.bx, G.don * .32, 1.2 + i * .3), ms));

  /* Cảnh mở: trăng trôi về sau đoá sen, sen nở từng lớp, cánh bung ra phủ kín rồi tản đi để lộ thiệp */
  const MOC = [
    [0, () => { hat.them('tia', 26, { x: G.bx, y: G.by - G.don * .4, luc: 240 }); hat.huong((h, t) => [G.bx + Math.cos(t * 2.4 + h.pha) * G.don * .62, G.by - G.don * .35 + Math.sin(t * 2.4 + h.pha) * G.don * .3, 1.6]); gon.gon(G.bx, G.don * .3, 1.8); }],
    [.55, () => gon.gon(G.bx, G.don * .32, 2.2, .1)],
    [1.35, () => { gon.gon(G.bx, G.don * .34, 2.8); hat.them('tia', 34, { x: G.W / 2, y: G.H * .5, luc: 300, goc: -1.57, xoe: 1.5, nang: 90 }); hat.them('canh', 12, { x: G.W / 2, y: G.H * .55 }); }],
    [NO_XONG, () => {
      const b = khung.getBoundingClientRect();
      hat.huong(null);
      MO.man = manCanh({
        x: b.left + (parseFloat(khung.style.getPropertyValue('--nhuy-x')) || b.width / 2),
        y: b.top + (parseFloat(khung.style.getPropertyValue('--nhuy-y')) || b.height * .55),
        khiKin: () => { const gate = khung.closest('.sh-gate'); if (gate) gate.style.transition = 'none'; vaoThiep(); },
      });
    }],
  ];
  const vaoThiep = () => {
    clearTimeout(hen); MO.chay = false;
    boBia?.(); boBia = null;
    hat.huong(null);
    ctx.open();
  };
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') MO.man?.tat(); });
  function tienMo() {
    const bayGio = performance.now();
    MO.t += Math.min(.12, (bayGio - MO.luc) / 1000);
    MO.luc = bayGio;
    while (MO.buoc < MOC.length && MO.t >= MOC[MO.buoc][0]) MOC[MO.buoc++][1]();
    khung.style.setProperty('--no', doan(MO.t, .6, 2.4).toFixed(3));
    khung.style.setProperty('--sang', doan(MO.t, .9, 2.8).toFixed(3));
    if (G.trang) {
      const p = doan(MO.t, .15, 2.1);
      khung.style.setProperty('--tx', `${lerp(G.trang.x, G.W / 2, p).toFixed(1)}px`);
      khung.style.setProperty('--ty', `${lerp(G.trang.y, G.H * .47, p).toFixed(1)}px`);
      khung.style.setProperty('--trang', `${lerp(G.trang.d, Math.min(G.W * 1.04, G.H * .78), p).toFixed(1)}px`);
    }
  }
  if (!ctx.reduced) boBia = nhip.them((gio, dt) => {
    MO.sinh += dt;
    /* khung hình chậm kéo dài thì vẽ đoá sen thưa điểm ảnh hơn */
    MO.cham += ((MO.truoc ? Math.min(.2, gio - MO.truoc) : .016) - MO.cham) * .08;
    MO.truoc = gio;
    if (MO.cham > .038 && MO.net > .8) { MO.net -= .4; MO.cham = .016; }
    MO.gan += (MO.ganDich - MO.gan) * Math.min(1, dt * 3);
    if (MO.chay) tienMo();
    /* khi đứng yên chỉ cần vẽ cách khung */
    if (MO.chay || MO.sinh < 3 || ++dem % 2 === 0) veBia(gio);
    if ((cho -= dt) < 0 && !MO.chay) { cho = ngau(.7, 1.5); hat.them('tia', 1, { x: G.bx + ngau(-.2, .2) * G.don, y: G.by - ngau(.15, .85) * G.don, luc: 22, nang: -26 }); }
    if ((choSao -= dt) < 0) { choSao = ngau(12, 22); hat.them('sao', 1); }
  });

  /* Rê hay chạm vào nút thì búp hé thêm */
  for (const ev of ['pointerenter', 'focus']) nutMo?.addEventListener(ev, () => { MO.ganDich = 1; });
  for (const ev of ['pointerleave', 'blur']) nutMo?.addEventListener(ev, () => { MO.ganDich = 0; });
  nutMo?.addEventListener('click', () => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (MO.chay) return;
    MO.chay = true; MO.t = 0; MO.luc = performance.now(); MO.buoc = 0; MO.sinh = Math.max(MO.sinh, 3);
    khung.classList.add('dang-mo');
    hen = setTimeout(vaoThiep, NGHI_THUC);
  });
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
  ctx.on('open', () => { boBia?.(); boBia = null; });
}

/* ---------- Chuyển động khi lướt ---------- */
// Vật trang trí trôi chậm hơn trang; ảnh và chân dung nghiêng theo con trỏ
function thiSai(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-dam-sen .sh-scene [data-sau]')].map(x => [x, +x.dataset.sau, x.closest('.ds-phan')]);
  let cho = false;
  const ve = () => {
    cho = false;
    for (const [x, k, cha] of ds) {
      if (ctx.reduced || !cha) { x.style.translate = ''; continue; }
      const r = cha.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      x.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * k * 110).toFixed(1)}px`;
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', goi);
  ctx.on('motion', goi);
  goi();
  if (typeof matchMedia !== 'function' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.theme-dam-sen [data-nghieng]').forEach(el => {
    el.addEventListener('pointermove', e => { if (ctx.reduced) return; const r = el.getBoundingClientRect(); el.style.setProperty('--nx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); el.style.setProperty('--ny', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--nx', 0); el.style.setProperty('--ny', 0); });
  });
}

// Phần nằm ngoài màn hình thì tạm dừng chuyển động lặp cho đỡ tốn máy
function nghiNgoi(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ngoai', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.theme-dam-sen .ds-phan').forEach(x => io.observe(x));
}

// Đầm sen cuối thiệp: đoá sen nở theo đà cuộn, mặt nước tự gợn
function damCuoi(ctx, nhip) {
  const dam = document.querySelector('.theme-dam-sen .dam-cuoi');
  if (!dam || ctx.reduced) return;
  const sen = senSong(ctx, dam.querySelector('.sen-thay'));
  const cvGon = taoCanvas(dam, 'gon');
  const nuoc = matNuoc(nhip, cvGon, { trang: () => .5, tuGon: 1.1, diem: () => [dam.clientWidth / 2 + ngau(-120, 120), dam.clientHeight * ngau(.1, .45)] });
  const cham = (x, y) => { const r = cvGon.getBoundingClientRect(); if (x > r.left && x < r.right && y > r.top && y < r.bottom) nuoc.gon(x - r.left, y - r.top, .7); };
  if (!sen) return cham;
  let no = 0;
  veKhiThay(nhip, dam, (gio, dt) => {
    const r = dam.getBoundingClientRect();
    no += (kep((innerHeight - r.top) / (r.height * .98), 0, 1) - no) * Math.min(1, dt * 2.4);
    const w = sen.canvas.clientWidth, h = sen.canvas.clientHeight, don = Math.min(w / 2.25, h / 1.72);
    sen.ve({ no: .06 + no * .94, co: [w, h], dpr: Math.min(1.6, devicePixelRatio || 1), tam: [w / 2, h * .63], don, nghieng: .2 + no * .55, xoay: gio * .09, sang: no * .85 + .08 * Math.sin(gio * 1.6), gio, guong: -.08 });
  });
  return cham;
}

// Cánh sen và đom đóm dạt theo con trỏ hay ngón tay; chạm đầm cuối thì mặt nước gợn (nắm cánh bung ra do bộ máy lo)
function chamCanh(ctx, hat, nuoc) {
  if (ctx.reduced || ctx.data.effects === false || typeof document === 'undefined') return;
  addEventListener('pointermove', e => hat.day(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) hat.day(t.clientX, t.clientY); }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.target.closest?.('input, textarea, select, label, .sh-gate')) return;
    hat.day(e.clientX, e.clientY, 170);
    nuoc?.(e.clientX, e.clientY);
  }, { passive: true });
}

/* ---------- Chú rể, cô dâu: chân dung tròn như trăng ---------- */
function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  return html`
  <article class="nguoi">
    ${src ? html`
    <div class="chan-dung" data-nghieng${vao(i ? 'quay-phai' : 'quay-trai')}>
      <i class="vong-quay" aria-hidden="true"></i>${khungAnh(src, 'trang', `Ảnh ${nhan.toLowerCase()} ${p.full || p.short}`, vai)}
    </div>` : ''}
    <div class="ly-lich">
      <p class="kicker"${vao('len')}>${nhan}${f?.side ? ` · ${f.side}` : ''}</p>
      <p class="ho-ten"${vao('len', 1)}>${p.short}</p>
      <p class="day-du"${vao('len', 2)}>${p.full || p.short}</p>
      ${f?.father || f?.mother ? html`<p class="cha-me"${vao('len', 3)}>${f.father ? html`Ông ${f.father}` : ''}${f.father && f.mother ? html`<br>` : ''}${f.mother ? html`Bà ${f.mother}` : ''}</p>` : ''}
      ${f?.address ? html`<p class="que"${vao('len', 4)}>${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ: bảng đặt trên đèn sen ---------- */
const DEN = ['sen-ho', 'sen-nghieng', 'sen-no'];
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  const gio = gioCua(e.date);
  return html`
  <li class="le-muc${chinh ? ' chinh' : ''}" data-ev="${i}"${vao('noi', i)}>
    <div class="den" aria-hidden="true">${art('la-noi', 'den-la')}${art(chinh ? 'sen-no' : DEN[i % 2], 'den-sen')}</div>
    <div class="bang">
      <h3>${e.title}</h3>
      ${gio ? html`<p class="gio">${gio}</p>` : ''}
      ${p ? html`<p>${ngayDu(p)}</p>` : ''}
      ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
      ${e.venue ? html`<p class="noi-ten">${e.venue}</p>` : ''}
      ${e.address ? html`<p>${br(e.address)}</p>` : ''}
      <p class="lk">
        ${duong ? html`<a class="nut nho-nut" target="_blank" rel="noopener" href="${duong}"><span>Chỉ đường</span></a>` : ''}
        ${e.gcal ? html`<a class="nut-chu" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
      </p>
    </div>
  </li>`;
}

/* ---------- Chủ đề: đổi sắc đêm, trăng, lá và sen giữ nguyên ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m.dem, m.nhan, '#e9c474'], themeColor: m.dem,
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--ds-${k}`, v])),
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#d9567f', '#f290b2', '#e3ab3c'] },
  id: 'dam-sen',
  name: 'Đầm Sen',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#eef6ef',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Ephesis&display=swap',
  tagline: 'Đầm sen sớm mai; chạm mở, đoá sen nở từng lớp cánh và ánh nhụy lan thành thiệp.',
  gateMs: 450,
  moment: {
    id: 'sen-no',
    verb: 'bloom',
    verbLabel: 'Đánh thức đoá sen',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.16, .84, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong khung vòm đầu thiệp' },
      groom: { aspect: '1:1', label: 'Ảnh chú rể' },
      bride: { aspect: '1:1', label: 'Ảnh cô dâu' },
      venue: { aspect: '4:3', label: 'Ảnh nơi tổ chức' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 16 },
    },
  },
  palettes: [
    bang('som-mai', 'Sen sớm mai', { dem: '#eef6ef', cham: '#e2f0e8', tim: '#f8f1ea', muc: '#1f3d35', nhan: '#8d2150', bang: '#fdfefc' }),
    bang('giay-nga', 'Giấy ngà', { dem: '#fbf5ea', cham: '#f7ecdc', tim: '#fdf7ee', muc: '#4a3426', nhan: '#8f2a47', bang: '#fffdf8' }),
    bang('dem-luc', 'Đêm trăng xanh', { dem: '#031a1e', cham: '#08333a', tim: '#12545a', muc: '#fff7ec', nhan: '#ffefc2', bang: '#0d3f45' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự tiệc chung vui trong ngày thành hôn của chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian đến chung vui. Hẹn gặp quý khách trong ngày vui.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng chúng tôi.',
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
      thanks: 'đã dành thời gian đến chung vui cùng hai gia đình.',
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
      thanks: 'đã gửi lời chúc và chung vui cùng chúng tôi.',
    },
    drop: ['thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: đầm sen dưới trăng, búp sen khép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="ds-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="canh-dem" aria-hidden="true">
            <div class="troi"></div>
            <div class="may"></div>
            <div class="vung-trang"><i class="quang"></i><i class="tia"></i><i class="trang"></i></div>
            <div class="bo"></div>
            <div class="nuoc"></div>
            <div class="nuoc-gon"></div>
            ${lopLa('sau')}
            <div class="hao"></div>
            <div class="bia-sen">${art('sen-no', 'sen-thay')}</div>
            <div class="loe-nhuy"></div>
            ${lopLa('truoc')}
            <i class="lieu trai"></i><i class="lieu phai"></i>
            <div class="toi"></div>
          </div>
          <div class="khung-vien" aria-hidden="true">${bonGoc()}</div>
          <div class="bia-chu">
            <header class="bia-dau">
              <p class="kicker" data-moc="1">${t.moiCuoi}</p>
              <h2 class="ten" data-moc="2" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</h2>
              <p class="ngay" data-moc="3">${o(chu, 'thu')} · ${o(chu, 'cham')}</p>
            </header>
            <div class="bia-san"></div>
            <footer class="bia-chan">
              <p class="moi" data-moc="4">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b></p>
              <p class="buoi" data-moc="5">${ctx.kind === 'cam-on' ? '' : html`${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')}`}</p>
              <button type="button" class="nut" data-open data-ritual><span>Mở thiệp</span></button>
              <button type="button" class="nut-chu" data-skip>Xem thiệp ngay</button>
            </footer>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        ctx.dsNhip = taoNhip();
        ctx.dsHat = taoHat(ctx, ctx.dsNhip);
        bia(el, ctx, ctx.dsNhip, ctx.dsHat);
      },
    },

    /* ===== 2. Tấm thiệp ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n, date } = ctx;
        const chu = chuBuoi(ctx, main);
        const p = parts(date);
        const { hero } = chiaAnh(ctx);
        const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
        const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
        return html`
        <div class="ds-phan ds-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${netVang()}
          <div class="dau-dam" aria-hidden="true">${art('sen-no', 'sen-dau')}</div>
          <div class="tam-thiep${hero ? '' : ' khong-anh'}">
            ${bonGoc()}
            <p class="kicker">${t.dauTrang || t.ceremony}</p>
            <div class="dau-ten"><h1 class="ten" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</h1></div>
            ${hoaVan()}
            <p class="loi"${vao('len')}>${t.inviteKicker}</p>
            <p class="khach"${vao('no')}>${ctx.guest('Quý khách')}</p>
            <p class="loi"${vao('len', 1)}>${t.inviteLine}</p>
            ${hero ? html`<div class="anh-dau" data-nghieng${vao('troi-len')}>${khungAnh(hero, 'vom', `${n.first} và ${n.second}`, 'dau')}</div>` : ''}
            ${p ? html`
            <div class="ngay-lon">
              <p><span>${o(chu, 'thu')}</span><span>${o(chu, 'gio')}</span></p>
              <p class="so">${p.d}</p>
              <p><span>Tháng ${p.mo}</span><span>${p.y}</span></p>
            </div>` : ''}
            ${am ? html`<p class="am-lich"${vao('len', 2)}>${am}</p>` : ''}
            <p class="noi-dau"${vao('len', 3)}>${o(chu, 'noi')}</p>
            ${!ctx.has('rsvp') ? '' : html`<p class="di-hoi-am"${vao('len', 4)}><a class="nut" href="#xac-nhan"><span>Xác nhận tham dự</span></a></p>`}
            ${art('cum', 'cum', vao('len'))}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a[href="#xac-nhan"]')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        reveal(ctx, '.theme-dam-sen .sh-scene [data-vao]', { step: 40 });
        thiSai(ctx);
        nghiNgoi(ctx);
        const nhip = ctx.dsNhip || taoNhip();
        const hat = ctx.dsHat || taoHat(ctx, nhip);
        chamCanh(ctx, hat, damCuoi(ctx, nhip));
        ambient(ctx, { shape: 'canh', count: 12, size: 1.7 }); // cánh sen rơi suốt thiệp, hình ở theme.css
        ctx.on('open', () => {
          hat.bo(h => h.loai === 'tia' || h.mai); // cánh rơi của bìa nhường chỗ cho lớp ambient
          if (!ctx.reduced) hat.them('tia', 18, { x: innerWidth / 2, y: innerHeight * .25, luc: 380 });
        });
        ctx.on('rsvp', () => {
          const nut = document.querySelector('.theme-dam-sen #xac-nhan [type=submit]');
          if (!nut) return;
          const r = nut.getBoundingClientRect();
          hat.them('tia', 30, { x: r.left + r.width / 2, y: r.top + r.height / 2, luc: 260 });
          hat.them('canh', 8, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        });
      },
    },

    /* ===== 3. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const a = chiaAnh(ctx);
        const [x, y] = thuTu(ctx);
        return html`
        <div class="ds-phan">
          ${troiVat([['lieu', 'l', .35], ['la-dung', 'r', .6]])}
          ${dauPhan('Hai nhà chung vui', x === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể')}
          <div class="doi">${nguoi(ctx, x, a[x], 0)}<span class="hy" aria-hidden="true"${vao('no')}>&amp;</span>${nguoi(ctx, y, a[y], 1)}</div>
        </div>`;
      },
    },

    /* ===== 4. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một bảng ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        const { venue } = chiaAnh(ctx);
        return html`
        <div class="ds-phan ds-le">
          ${troiVat([['la-dung-2', 'l', .5]])}
          ${dauPhan('Trân trọng kính mời', 'Thời gian và địa điểm')}
          <ol class="le">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</ol>
          <div class="lich-dem">
            <div class="lich bang"${vao('len')}>${calendar(ctx)}</div>
            <div class="dem"${vao('len', 1)}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
          </div>
          ${venue ? html`<div class="noi-anh" data-nghieng${vao('gon')}>${khungAnh(venue, 'ngang', `Nơi tổ chức ${main?.venue || city}`, 'noi')}</div>` : ''}
        </div>`;
      },
    },

    /* ===== 5. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="ds-phan">
        ${troiVat([['sen-bup', 'l', .7], ['lieu', 'r lat', .3]])}
        ${dauPhan('Kỷ niệm của chúng tôi', 'Album ảnh cưới')}
        <div class="album">${chiaAnh(ctx).album.map((src, i) => {
          const chu = ctx.captions[ctx.album.indexOf(src)];
          return html`<div class="tam" data-nghieng${vao(i % 2 ? 'xoe-phai' : 'xoe-trai')}>${khungAnh(src, 'dung', chu || `Ảnh cưới ${i + 1}`, `album-${i}`)}${chu ? html`<p>${chu}</p>` : ''}</div>`;
        })}</div>
      </div>`,
    },

    /* ===== 6. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="ds-phan">
        ${troiVat([['la-dung', 'l', .45], ['sen-chum', 'r', .65]])}
        ${dauPhan('Xin hồi âm sớm', 'Xác nhận tham dự')}
        <div class="bang don"${vao('mo-thu')}>
          ${bonGoc()}
          <p class="don-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>
      </div>`,
    },

    /* ===== 7. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
      <div class="ds-phan">
        ${dauPhan('Quà mừng', 'Mừng cưới')}
        <p class="loi"${vao('len')}>${t.giftLead}</p>
        <div class="accounts">${accounts.map((a, i) => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="bang tk"${vao('noi', i)}>
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
            ${a.name ? html`<p>${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="nut nho-nut" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>
      </div>`,
    },

    /* ===== 8. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="ds-phan">
        ${dauPhan('Gửi đôi uyên ương', 'Sổ lời chúc')}
        <div class="so-chuc">
          <div class="bang don"${vao('len')}>${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}
        </div>
      </div>`,
    },

    /* ===== 9. Lời cảm ơn: trăng tròn và đầm sen nở theo đà cuộn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t, date } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="ds-phan ds-cam">
          ${dauPhan(ctx.announce || ctx.kind === 'cam-on' ? 'Chung niềm vui' : 'Hẹn gặp quý khách', 'Lời cảm ơn')}
          ${thanks ? html`<div class="ket"><i class="trang-ket" aria-hidden="true"${vao('trang-moc')}></i><div${vao('troi-len')}>${khungAnh(thanks, 'vom', `${n.first} và ${n.second} gửi lời cảm ơn`, 'cam')}</div></div>` : ''}
          <p class="loi"${vao('len')}>${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
          <div${vao('viet', 1)}><p class="ky" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</p></div>
          <p class="co-ngay"${vao('len', 2)}>${ngayDu(parts(date))}</p>
          <div class="dam-cuoi" aria-hidden="true">${art('sen-no', 'sen-thay')}${art('la-noi', 'la a')}${art('la-noi-2', 'la b')}${art('goc-sen', 'bui a')}${art('goc-sen', 'bui b')}</div>
        </div>`;
      },
    },
  ],
});

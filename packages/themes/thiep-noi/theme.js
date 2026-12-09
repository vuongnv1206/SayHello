// Mẫu "Thiệp Nổi": cuốn sách giấy cắt, mỗi trang mở ra một cảnh nổi.
//   Bìa: cuốn sách đóng trên khăn bàn sáng màu. Kéo mép trang để lật (hoặc bấm "Mở thiệp"):
//   bìa quay quanh gáy, nhà phố cổ phủ hoa giấy, cô dâu chú rể áo dài, cau, sứ, đèn lồng dựng lên từng lớp.
//   Thiệp: mỗi phần là một trang đôi (trang trên dựng hình, trang dưới ghi chữ; máy tính thì trái phải),
//   hình dựng dậy khi lướt tới và gập xuống khi lướt qua; các lớp nghiêng theo con trỏ và theo cuộn.
//   Lời mời và hai họ, chú rể và cô dâu, cổng hoa lễ cưới, lịch gấp, album, phong bì hồi âm,
//   mừng cưới (kéo thẻ xem mã QR), sổ lời chúc, lời cảm ơn.
// Hình cắt giấy trong art/ dựng bằng tools/ve-anh.mjs. Bản nhẹ: mọi hình đứng sẵn, không chuyển động.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, dragOpen, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain } from '@sayhello/engine';
import { sachNoi } from './sach.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const HOA = ['#d9607a', '#ee9096', '#f6b9a8', '#fff3d6'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: lời mời, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Mảnh giấy và cảnh nổi ---------- */
const hinh = (ten, cls = '') => html`<span class="tn-a a-${ten} ${cls}" aria-hidden="true"></span>`;
// Một lớp dựng đứng trên nếp gấp. x, w, y tính theo phần nghìn bề ngang cảnh; z là độ nổi (cqw); i là thứ tự bật dậy
const lop = (ten, { x, w, z = 0, i = 0, y = 0, cls = '' }) => html`<span class="tn-lop ${cls}" style="--x:${x};--w:${w};--z:${z};--i:${i};--y:${y}" aria-hidden="true">${hinh(ten)}</span>`;
const canhNoi = (cls, noi, them = '') => html`<div class="tn-noi ${cls}"${them}><div class="tn-hop">${noi}</div></div>`;
// Nhà phố cổ ngày cưới
const phoCuoi = cls => canhNoi(`tn-pho ${cls}`, html`
  <div class="tn-vach" aria-hidden="true">${hinh('troi')}${hinh('may', 'm1')}${hinh('may', 'm2')}</div>
  <div class="tn-nen" aria-hidden="true">${hinh('san')}</div>
  ${lop('cau', { x: -25, w: 255, z: 7, i: 2, cls: 'l-cau' })}
  ${lop('nha', { x: 200, w: 600, z: 3, i: 1, cls: 'l-nha' })}
  ${lop('giay', { x: 150, w: 660, z: 5, i: 3 })}
  ${lop('su', { x: 692, w: 330, z: 9, i: 4, cls: 'l-su' })}
  ${lop('chim', { x: 105, w: 100, z: 12, i: 7, y: 590, cls: 'l-chim c1' })}
  ${lop('chim', { x: 820, w: 72, z: 11, i: 8, y: 520, cls: 'l-chim c2' })}
  ${lop('den', { x: 0, w: 1000, z: 13, i: 6, y: 585, cls: 'l-den' })}
  ${lop('doi', { x: 335, w: 335, z: 18, i: 5, cls: 'l-doi' })}
  ${lop('bui-t', { x: -45, w: 385, z: 23, i: 7 })}
  ${lop('bui-p', { x: 662, w: 390, z: 25, i: 8 })}`);

// Ảnh cưới dán trên thiệp cứng, dựng đứng giữa hai tấm giấy màu và hoa phía trước
const anhNoi = (src, alt, kieu = 0) => canhNoi(`tn-anh k${kieu % 3}`, html`
  <span class="tn-lop tn-tam t1" style="--x:70;--w:860;--z:0;--i:0" aria-hidden="true"><i></i></span>
  <span class="tn-lop tn-tam t2" style="--x:120;--w:760;--z:2;--i:1" aria-hidden="true"><i></i></span>
  <figure class="tn-lop tn-khung" style="--x:170;--w:660;--z:5;--i:2"><img src="${src}" alt="${alt}" loading="lazy"></figure>
  ${[
    html`${lop('goc', { x: -20, w: 420, z: 12, i: 4, cls: 'l-goc' })}${lop('chim', { x: 780, w: 170, z: 14, i: 6, y: 830, cls: 'l-chim c2' })}`,
    html`${lop('goc', { x: 600, w: 420, z: 12, i: 4, cls: 'l-goc lat' })}${lop('chim', { x: 40, w: 170, z: 14, i: 6, y: 880, cls: 'l-chim c1' })}`,
    html`${lop('bui-t', { x: -30, w: 520, z: 12, i: 4 })}${lop('bui-p', { x: 540, w: 500, z: 14, i: 5 })}`,
  ][kieu % 3]}
  <div class="tn-de" aria-hidden="true"></div>`);

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="tn-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="tn-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="tn-ten">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(11, ...String(t).split(/\s+/).map(doDai)))));

function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    ngay: p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : '',
    thu: p?.weekday || '',
    cham: p ? `${p.dd}.${p.mm}.${p.y}` : '',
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

// Khách theo nhóm không được mời buổi chính: bìa và trang đầu ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  if (!moi.length) return;
  root.querySelectorAll('[data-buoi]').forEach(khung => {
    if (moi.includes(+khung.dataset.chinh)) return;
    const ds = JSON.parse(khung.dataset.buoi || '[]');
    const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
    if (chu) khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
  });
}

/* ---------- Trang đầu: trang đôi có cảnh nổi. tinh = bản đứng trong bìa, để lật bìa là thấy ---------- */
function trangDau(ctx, tinh) {
  const { texts: t, main, events } = ctx;
  const chu = chuBuoi(ctx, main);
  const am = amCua(ctx);
  const r = c => (tinh ? c : `${c} tn-r r-len`);
  return html`
  <div class="tn-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
    <header class="tn-dau-ten">
      <p class="tn-kicker">${t.dauTrang || t.ceremony}</p>
      ${tinh ? html`<p class="tn-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>` : html`<h1 class="tn-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>`}
    </header>
    <div class="tn-khu">${phoCuoi(tinh ? 'tn-cho-mo' : 'tn-dang-dung')}</div>
    <div class="tn-dau-chan">
      <p class="${r('tn-lich-dau')}">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
      ${am ? html`<p class="${r('tn-am')}">${am}</p>` : ''}
      ${ctx.kind === 'cam-on' ? '' : html`<p class="${r('tn-noi-dau')}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="tn-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`}
      ${!ctx.has('rsvp') ? '' : tinh ? html`<p><span class="tn-nut">Xác nhận tham dự</span></p>` : html`<p class="tn-r r-len"><a class="tn-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
    </div>
  </div>`;
}

/* ---------- Lật bìa ---------- */
const NGHI_THUC = 2750;
function latBia(el, ctx) {
  const bia = el.querySelector('.tn-bia');
  const sach = el.querySelector('.tn-sach');
  const ruot = el.querySelector('.tn-ruot');
  let hen = [];
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vao);

  // Trang bên trong bắt đầu thu vừa khít cuốn sách: cảnh nổi nằm giữa trang, bìa lật tới đâu thấy tới đó
  const canTrang = () => {
    const canh = ruot?.querySelector('.tn-noi');
    if (!canh || !sach || bia.classList.contains('tn-mo')) return;
    bia.classList.add('tn-do');
    const goc = bia.getBoundingClientRect(), s = sach.getBoundingClientRect(), c = canh.getBoundingClientRect();
    bia.classList.remove('tn-do');
    if (!s.width || !c.width) return;
    const k = Math.min(1, (s.width / c.width) * 1.04);
    const dat = (ten, v) => bia.style.setProperty(ten, v);
    dat('--k', k.toFixed(4));
    dat('--tx', `${(s.left + s.width / 2 - goc.left - k * (c.left + c.width / 2 - goc.left)).toFixed(1)}px`);
    dat('--ty', `${(s.top + s.height * .52 - goc.top - k * (c.top + c.height / 2 - goc.top)).toFixed(1)}px`);
    dat('--ct', `${(s.top - goc.top + 3).toFixed(1)}px`);
    dat('--cl', `${(s.left - goc.left + 2).toFixed(1)}px`);
    dat('--cr', `${(goc.right - s.right + 2).toFixed(1)}px`);
    dat('--cb', `${(goc.bottom - s.bottom + 3).toFixed(1)}px`);
    bia.classList.add('tn-san-sang');
  };

  const mo = e => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('tn-mo')) return;
    canTrang();
    const r = sach.getBoundingClientRect();
    burst(ctx, e?.clientX || r.right - 20, e?.clientY || r.top + r.height / 2, { colors: HOA, count: 24, size: 12, spread: 170 });
    void ruot?.offsetWidth; // chốt vị trí đầu rồi mới cho chạy
    bia.classList.add('tn-mo');
    hen.push(setTimeout(() => burst(ctx, innerWidth / 2, innerHeight * .46, { colors: HOA, count: 30, size: 13, spread: Math.min(360, innerWidth * .6) }), 1250));
    hen.push(setTimeout(vao, NGHI_THUC));
    // Màn đầu đã dựng sẵn trong bìa: mở xong không diễn lại các khối chữ ở màn đầu
    document.querySelectorAll('#thiep .tn-r').forEach(x => x.classList.add('sh-hien'));
  };
  el.querySelector('[data-open]')?.addEventListener('click', mo);
  sach?.addEventListener('click', mo);

  if (ctx.reduced) return;
  sach?.addEventListener('pointerdown', canTrang);
  parallax(ctx, el);
  dragOpen(ctx, el, { handle: sach, direction: 'side', only: -1, distance: 130 });
  hoverFx(ctx, '#bia .tn-sach', { tilt: 5 });
}

/* ---------- Dựng và gập theo cuộn: --dung (0 nằm, 1 đứng), --cuon (-1..1) để các lớp lệch nhau khi lướt ---------- */
function dungTheoCuon(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-thiep-noi .sh-scene .tn-noi')];
  const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  let cho = false;
  const ve = () => {
    cho = false;
    const cao = innerHeight || 1;
    const day = scrollY + cao >= document.documentElement.scrollHeight - 4;
    for (const x of ds) {
      if (ctx.reduced) { x.style.removeProperty('--dung'); x.style.removeProperty('--cuon'); continue; }
      const r = x.getBoundingClientRect();
      if (!r.height) continue;
      if (r.bottom < -200 || r.top > cao + 200) { x.style.setProperty('--dung', '0'); continue; }
      const dau = x.classList.contains('tn-dang-dung');
      const vao = dau || day ? 1 : kep((cao - r.top - r.height * .12) / (r.height * .62));
      // gập xuống khi đã lướt quá hơn nửa
      const ra = kep((r.bottom - r.height * .08) / (r.height * .42));
      x.style.setProperty('--dung', Math.min(vao, ra).toFixed(3));
      x.style.setProperty('--cuon', kep((r.top + r.height / 2 - cao / 2) / cao, -1, 1).toFixed(3));
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => { goi(); setTimeout(goi, 350); });
  ctx.on('motion', goi);
  if (ctx.opened) goi();
  // Con trỏ nghiêng cả cảnh
  if (typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      if (ctx.reduced) return;
      document.documentElement.style.setProperty('--tn-nx', (e.clientX / innerWidth - .5).toFixed(3));
      document.documentElement.style.setProperty('--tn-ny', (e.clientY / innerHeight - .5).toFixed(3));
    }, { passive: true });
  }
}

// Phần ngoài màn hình thì tạm dừng đèn đung đưa, chim bay cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('tn-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-thiep-noi .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mừng cưới: kéo thẻ mã QR ra khỏi bao ---------- */
function theKeo(el, ctx) {
  el.querySelectorAll('.tn-bao').forEach(bao => {
    const nut = bao.querySelector('.tn-keo');
    if (!nut) return;
    const chu = nut.querySelector('span');
    const dat = mo => {
      bao.classList.toggle('tn-rut', !mo);
      nut.setAttribute('aria-expanded', String(mo));
      if (chu) chu.textContent = mo ? 'Cất mã QR' : 'Kéo xem mã QR';
    };
    if (ctx.reduced) return;
    nut.hidden = false;
    dat(false);
    let y0 = null, keo = false;
    nut.addEventListener('pointerdown', e => { y0 = e.clientY; keo = false; nut.setPointerCapture?.(e.pointerId); });
    nut.addEventListener('pointermove', e => {
      if (y0 == null || !bao.classList.contains('tn-rut')) return;
      if (y0 - e.clientY > 26) { keo = true; y0 = null; dat(true); }
    });
    nut.addEventListener('pointerup', () => { y0 = null; });
    nut.addEventListener('click', () => {
      if (keo) { keo = false; return; }
      const mo = bao.classList.contains('tn-rut');
      dat(mo);
      if (mo) { const r = nut.getBoundingClientRect(); burst(ctx, r.left + r.width / 2, r.top, { colors: HOA, count: 16, size: 10, spread: 130 }); }
    });
    ctx.on('motion', ({ motion }) => { if (motion === 'lite') { dat(true); nut.hidden = true; } });
  });
}

/* ---------- Mảnh dùng chung ---------- */
const tieuDe = (chu, phu = '') => html`
  <header class="tn-tieu">
    <h2>${chu}</h2>
    <span class="tn-gach tn-r r-keo" aria-hidden="true"><i></i></span>
    ${phu ? html`<p class="tn-r r-len">${phu}</p>` : ''}
  </header>`;

const bangNha = (f, i) => html`
  <article class="tn-ho tn-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="tn-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="tn-doi-trang tn-nguoi ${i ? 'dao' : ''}${src ? '' : ' khong-anh'}">
    ${src ? html`<div class="tn-trang-hinh">${anhNoi(src, `${nhan} ${ten}`, i)}</div>` : ''}
    <div class="tn-trang-chu tn-the tn-r r-mo">
      <p class="tn-vai">${nhan}</p>
      <p class="tn-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="tn-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề đổi cả màu giấy, nhà cửa, áo dài và kiểu mép trang ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.la, m.accent], themeColor: m.bg,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.surface, '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fff9ee',
    '--sh-foil': '#c9973f', '--sh-soft': 'rgba(92, 62, 38, .26)', '--sh-panel': m.surface,
    '--sh-font-display': "'Lora', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--tn-la': m.la, '--tn-trang2': m.trang2, '--tn-trang3': m.trang3, '--tn-ban': m.ban, '--tn-gay': m.gay, '--tn-bia': m.bia,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: HOA.slice(0, 3) },
  id: 'thiep-noi',
  name: 'Thiệp Nổi',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'folio', spread: 'pop-up' },
  voice: 'trang-trong',
  themeColor: '#fbf4e4',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Lora:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  tagline: 'Một cuốn sách nổi lật từng trang theo suốt thiệp, mỗi mục dựng lên một cảnh cưới.',
  gateMs: 600,
  moment: {
    id: 'lat-trang-noi',
    verb: 'turn',
    verbLabel: 'Lật bìa, cảnh cưới dựng nổi',
    trigger: 'drag',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, .05, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('nang-mai', 'Nắng mai', 'Giấy kem, lá non, nhà vàng mái ngói đỏ gạch; mép trang cắt vỏ sò.', { bg: '#fbf4e4', surface: '#fffbf2', ink: '#3c2c1f', accent: '#a4432b', la: '#4a6b38', trang2: '#e6edd5', trang3: '#f6e3d2', ban: '#dde6cd', gay: '#587c4d', bia: '#f7ecd4' }),
    chuDe('hong-gach', 'Hồng gạch', 'Giấy hồng phấn, nhà hồng đất, cô dâu áo dài trắng ngà; trang mở vòm cong.', { bg: '#fcefe8', surface: '#fff9f5', ink: '#48292a', accent: '#a23a49', la: '#475a37', trang2: '#f7dcd3', trang3: '#ebe8d6', ban: '#f2d5cb', gay: '#a95a50', bia: '#f8dfd5' }),
    chuDe('troi-trong', 'Trời trong', 'Giấy trắng ngà, trời xanh ngọc, cửa chớp xanh biển; gáy khâu chỉ.', { bg: '#f5f6ec', surface: '#fffdf6', ink: '#1f363a', accent: '#a8462d', la: '#2d6169', trang2: '#dcebe6', trang3: '#f6ead4', ban: '#cfe4e2', gay: '#3b7b82', bia: '#e7efe2' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh cạnh lời mời' },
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

  // Thiệp báo hỷ: cùng bìa và cảnh nổi, lời mời đổi thành lời báo tin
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
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng',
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
    /* ===== 1. Bìa: cuốn sách đang đóng ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="tn-bia">
          <div class="tn-ban" aria-hidden="true">${hinh('goc', 'g1')}${hinh('goc', 'g2')}</div>
          <div class="tn-khu-sach">
            <div class="tn-sach" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
              <div class="tn-xap" aria-hidden="true"><i></i></div>
              <div class="tn-nap">
                <div class="tn-mat tn-mat-truoc">
                  ${hinh('bia', 'tn-bia-hinh')}
                  <div class="tn-bia-chu">
                    <p class="tn-kicker">${t.moiCuoi}</p>
                    <p class="tn-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
                    <p class="tn-ngay-bia">${o(chu, 'thu')}${o(chu, 'cham', 'b')}</p>
                  </div>
                </div>
                <div class="tn-mat tn-mat-sau" aria-hidden="true"></div>
              </div>
              <span class="tn-tai" aria-hidden="true"><b>Lật bìa</b></span>
            </div>
          </div>
          <footer class="tn-chan" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
            <p class="tn-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${ctx.kind === 'cam-on' ? '' : html`<p class="tn-buoi">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="tn-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`}
            <div class="tn-hai-nut">
              <button type="button" class="tn-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="tn-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
          <div class="tn-ruot" aria-hidden="true">${trangDau(ctx, true)}</div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        latBia(el, ctx);
      },
    },

    /* ===== 2. Trang đầu: phố cưới dựng nổi, tên, ngày, nơi ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => trangDau(ctx, false),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.tn-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: HOA.slice(0, 3), count: 10 });
        reveal(ctx, '.theme-thiep-noi .sh-scene .tn-r', { step: 100 });
        perform(ctx, '.theme-thiep-noi', { colors: HOA });
        dungTheoCuon(ctx);
        tamDung(ctx);
        sachNoi(ctx);
        hoverFx(ctx, '.theme-thiep-noi .sh-scene .tn-ho, .theme-thiep-noi .sh-scene .tn-nguoi .tn-the', { tilt: 6 });
      },
    },

    /* ===== 3. Lời mời và hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="tn-doi-trang${hero ? '' : ' mot'}">
          <div class="tn-trang-hinh">
            ${canhNoi('tn-hy', html`
              ${lop('hy', { x: 130, w: 740, z: 3, i: 1, cls: 'l-hy' })}
              ${lop('cau', { x: -10, w: 190, z: 6, i: 2, cls: 'l-cau' })}
              ${lop('su', { x: 770, w: 240, z: 7, i: 3, cls: 'l-su' })}
              ${lop('bui-t', { x: 40, w: 400, z: 14, i: 4 })}
              ${lop('bui-p', { x: 560, w: 410, z: 15, i: 5 })}
              <div class="tn-de" aria-hidden="true"></div>`)}
          </div>
          <div class="tn-trang-chu">
            <p class="tn-kinh tn-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
            ${families.length ? html`<div class="tn-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
          </div>
        </div>
        <div class="tn-doi-trang dao${hero ? '' : ' mot'}">
          ${hero ? html`<div class="tn-trang-hinh">${anhNoi(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 2)}</div>` : ''}
          <div class="tn-trang-chu">
            ${tieuDe(t.ceremony)}
            <p class="tn-cap tn-r r-mo"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
            ${p ? html`<p class="tn-ngay-lon">${ngayDu(p)}</p>` : ''}
            ${am ? html`<p class="tn-am tn-r r-len">${am}</p>` : ''}
            <p class="tn-loi tn-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          </div>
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
        ${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: cổng hoa dựng lên, thẻ giấy từng buổi lễ ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        <div class="tn-doi-trang tn-le">
          <div class="tn-trang-hinh">
            ${canhNoi('tn-cong', html`
              <div class="tn-nen" aria-hidden="true">${hinh('san')}</div>
              ${lop('cong', { x: 90, w: 820, z: 4, i: 1 })}
              ${lop('doi', { x: 325, w: 350, z: 10, i: 3, cls: 'l-doi' })}
              ${lop('bui-t', { x: -30, w: 360, z: 17, i: 4 })}
              ${lop('bui-p', { x: 670, w: 360, z: 18, i: 5 })}`)}
          </div>
          <div class="tn-trang-chu">
            ${tieuDe('Thời gian và địa điểm')}
            <div class="tn-ds-le">
              ${ds.map((e, i) => {
                const p = parts(e.date), url = events.length ? duong(e) : '';
                return html`
              <div class="tn-buoi-le" data-ev="${i}">
                <article class="tn-tag tn-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
                  <div class="tn-tag-gio">
                    ${gioCua(e.date) ? html`<b>${gioCua(e.date)}</b>` : ''}
                    ${p ? html`<span>${p.dd}/${p.mm}</span>` : ''}
                  </div>
                  <div class="tn-tag-chu">
                    <h3>${e.title}</h3>
                    ${p ? html`<p>${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="tn-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p class="tn-noi-le">${e.venue}</p>` : ''}
                    ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                    <p class="tn-lien">
                      ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                      ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                    </p>
                  </div>
                </article>
              </div>`;
              })}
            </div>
          </div>
        </div>`;
      },
    },

    /* ===== 6. Lịch gấp và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="tn-lich-gap tn-r r-gap">
          <span class="tn-khoen" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          ${hinh('goc', 'tn-lich-hoa')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="tn-dem">
          <p class="tn-r r-len">Cùng đếm ngược đến ngày vui</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`;
      },
    },

    /* ===== 7. Album: mỗi trang một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        ${chiaAnh(ctx).album.map((src, i) => html`
        <div class="tn-tam-album">${anhNoi(src, `Ảnh cưới ${i + 1}`, i + 1)}</div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự: phong bì mở, thư rút lên ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="tn-doi-trang tn-hoi">
          <div class="tn-trang-hinh">
            ${canhNoi('tn-thu', html`
              ${lop('pbs', { x: 120, w: 760, z: 1, i: 0 })}
              <div class="tn-lop tn-la-thu" style="--x:180;--w:640;--z:3;--i:3" aria-hidden="true"><div><small>Thân mến gửi</small><b>${ctx.names.first} &amp; ${ctx.names.second}</b></div></div>
              ${lop('pbt', { x: 120, w: 760, z: 6, i: 1 })}
              ${lop('chim', { x: 40, w: 150, z: 12, i: 5, y: 420, cls: 'l-chim c1' })}
              ${lop('chim', { x: 830, w: 120, z: 11, i: 6, y: 520, cls: 'l-chim c2' })}
              <div class="tn-de" aria-hidden="true"></div>`)}
          </div>
          <div class="tn-trang-chu">
            ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
            <div class="tn-giay">${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div>
          </div>
        </div>`,
    },

    /* ===== 9. Mừng cưới: bao giấy, kéo thẻ mã QR ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, guest, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts tn-ds-bao">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="tn-bao tn-r ${i % 2 ? 'r-phai' : 'r-trai'}${qr ? '' : ' khong-ma'}">
            ${qr ? html`
            <div class="tn-ngan">
              <div class="tn-the-qr"><img class="tn-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190"></div>
            </div>` : ''}
            <div class="tn-tui">
              ${qr ? html`<button type="button" class="tn-keo" aria-expanded="true" hidden><i aria-hidden="true"></i><span>Cất mã QR</span></button>` : ''}
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${a.bank ? html`<p>${a.bank}</p>` : ''}
              ${a.number ? html`<p class="tn-stk">${a.number}</p>` : ''}
              ${a.name ? html`<p class="tn-chu-tk">${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" class="tn-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              ${hinh('goc', 'tn-tui-hoa')}
            </div>
          </article>`;
        })}</div>`,
      mount: theKeo,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="tn-doi-trang dao tn-so">
          <div class="tn-trang-hinh">
            ${canhNoi('tn-hoa-chuc', html`
              ${lop('binh', { x: 220, w: 560, z: 4, i: 1, cls: 'l-binh' })}
              ${lop('chim', { x: 60, w: 160, z: 10, i: 4, y: 480, cls: 'l-chim c1' })}
              ${lop('bui-t', { x: 0, w: 420, z: 11, i: 2 })}
              ${lop('bui-p', { x: 580, w: 420, z: 12, i: 3 })}
              <div class="tn-de" aria-hidden="true"></div>`)}
          </div>
          <div class="tn-trang-chu">
            ${tieuDe('Sổ lời chúc')}
            <div class="tn-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
            ${wishList(ctx)}
          </div>
        </div>`,
    },

    /* ===== 11. Lời cảm ơn: ảnh cưới, rồi phố cưới dựng lên lần cuối ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="tn-doi-trang${thanks ? '' : ' mot'}">
          ${thanks ? html`<div class="tn-trang-hinh">${anhNoi(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 0)}</div>` : ''}
          <div class="tn-trang-chu">
            ${tieuDe('Lời cảm ơn')}
            <p class="tn-loi tn-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          </div>
        </div>
        <div class="tn-het">
          <p class="tn-ky tn-r r-mo" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          <p class="tn-ngay-ket">${ngayDu(parts(date))}</p>
          ${phoCuoi('tn-pho-ket')}
        </div>`;
      },
    },
  ],
});

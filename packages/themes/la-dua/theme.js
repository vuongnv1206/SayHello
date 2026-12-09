// Mẫu "Cổng Lá Dừa": một chuyến rước dâu đường sông ở miền Tây.
//   Bìa: cổng cưới tết lá dừa buông rèm. Chạm bất kỳ đâu: rèm lá tách hai bên, ảnh cưới hiện trong lòng cổng,
//   rồi cổng trượt vào đúng chỗ ở màn đầu.
//   Thân thiệp: bản đồ kênh rạch nhìn từ trên cao. Một con rạch uốn suốt thiệp, ghe hoa chở cô dâu chú rể
//   xuôi theo ngón tay lướt, chui cầu khỉ, ghé từng bến; mỗi phần là một bến, đổi bờ trái phải.
//   Khách tham gia: gửi lời chúc thì một thuyền lá mang tên mình trôi theo rạch; chạm mặt nước thì thả được hoa.
//   Cuối thiệp: ghe cập bến sông lớn.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: rạch và ghe đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const LA = ['#c9e63f', '#ffd62e', '#ffffff', '#5cac3b'];
const ROI = ['#bfe03a', '#ffffff', '#ffd62e', '#5aa52f'];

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

/* ---------- Hình cổng và bờ sông ---------- */
const hinh = (ten, cls = '') => html`<span class="ld-a a-${ten} ${cls}" aria-hidden="true"></span>`;

// Rèm lá trong lòng cổng: 12 dây. --tu là chỗ đứng khi buông kín, --den khi đã vén sang hai bên (theo % bề ngang lòng cổng)
const SO_DAY = 12;
const DAY = Array.from({ length: SO_DAY }, (_, i) => {
  const trai = i < SO_DAY / 2;
  const k = trai ? i : SO_DAY - 1 - i; // 0 ở mép ngoài, lớn dần vào giữa
  const lech = -5.4 + k * 2.9;
  return {
    mau: [2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 3][i],
    tu: +(i * 8.34 - 1.2).toFixed(2),
    den: +(trai ? lech : 100 - 10.8 - lech).toFixed(2),
    cao: +(97 - k * 13.2 - (k % 2) * 3).toFixed(1),
    buong: [99, 94, 100, 91, 97, 93, 95, 90, 99, 92, 100, 96][i],
    tre: 5 - k,
    ben: trai ? 1 : -1,
  };
});
const rem = () => html`<span class="ld-rem" aria-hidden="true">${DAY.map(d => html`<i class="ld-day m${d.mau}" style="--tu:${d.tu};--den:${d.den};--cao:${d.cao}%;--buong:${d.buong}%;--tre:${d.tre};--ben:${d.ben}"><b></b></i>`)}</span>`;

// Chữ trên bảng cưới theo loại thiệp
const chuBang = ctx => (ctx.kind === 'bao-hy' ? 'Báo Hỷ' : ctx.kind === 'an-hoi' ? 'Đính Hôn' : ctx.kind === 'cam-on' ? 'Cảm Tạ' : ctx.data.order === 'bride-first' ? 'Vu Quy' : 'Tân Hôn');

// Cổng cưới lá dừa: lòng cổng lồng ảnh sau rèm lá, bảng cưới trên đỉnh
const cong = (ctx, src, alt, ngay = false) => html`
  <div class="ld-khung ld-cong${src ? ' co-anh' : ''}">
    <div class="ld-long">${src ? html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">` : html`<span class="ld-hy-long">囍</span>`}${rem()}</div>
    ${hinh('cong', 'ld-hoa')}
    <p class="ld-bang">${chuBang(ctx)}</p>
  </div>`;
// Khung chân dung tết lá
const khungAnh = (src, alt, cls = '') => html`<div class="ld-khung ld-vom ${cls}"><div class="ld-long"><img src="${src}" alt="${alt}" loading="lazy"></div>${hinh('khung', 'ld-hoa')}</div>`;

// Cảnh bờ sông: trời, bờ dừa bên kia, mặt nước, ghe hoa, hai cây dừa, bãi cỏ bên này
const CO = html`<svg viewBox="0 0 40 14" aria-hidden="true" focusable="false"><path d="M1 10C8 1 15 2 20 9C25 2 32 1 39 10C31 6 25 7 20 12C15 7 9 6 1 10Z"/></svg>`;
const canh = () => html`<div class="ld-canh" aria-hidden="true"><i class="ld-troi"></i><span class="ld-nang"></span><i class="ld-nuoc"></i><i class="ld-lap"></i><i class="ld-xa"></i><span class="ld-co c1">${CO}</span><span class="ld-co c2">${CO}</span><span class="ld-ghe"></span><i class="ld-bo"></i><span class="ld-dua d1"></span><span class="ld-dua d2"></span></div>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="ld-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="ld-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="ld-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="ld-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: chạm bất kỳ đâu, rèm lá tách sang hai bên ---------- */
const NGHI_THUC = 2200;
function venRem(el, ctx) {
  const bia = el.querySelector('.ld-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('ld-mo')) return;
    bia.classList.add('ld-mo');
    const r = el.querySelector('.ld-bia-khung .ld-long')?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .4, { colors: LA, count: 36, size: 11, spread: r.width * .95 }), 420));
    // cổng trượt về đúng chỗ ở màn đầu
    huyNoi = noiCanh(bia, el.querySelector('.ld-bia-khung .ld-khung'), document.querySelector('.theme-la-dua #thiep .ld-dau-khung .ld-khung'), { tre: NGHI_THUC - 900, lau: 860, an: [...bia.querySelectorAll('.ld-bia-ten, .ld-chan, .ld-keo')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

// Phần ngoài màn hình thì tạm dừng khung đung đưa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ld-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-la-dua .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Con rạch suốt thiệp và ghe rước dâu ---------- */
const MAN_RONG = '(min-width: 900px) and (min-aspect-ratio: 1/1)';
const NS = 'http://www.w3.org/2000/svg';
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
// Chỗ đứng trong trang, không tính các hiệu ứng dịch chuyển
const dinhCua = el => { let y = 0; for (let e = el; e && e !== document.body; e = e.offsetParent) y += e.offsetTop; return y; };

function dongRach(ctx) {
  if (typeof document === 'undefined') return;
  const vung = [...document.querySelectorAll('.theme-la-dua .sh-scene:not(#thiep, #cam-on)')];
  if (!vung.length) return;
  const the = (cls, cha) => { const d = document.createElement('div'); d.className = cls; cha?.append(d); return d; };
  const rach = the('ld-rach');
  rach.setAttribute('aria-hidden', 'true');
  vung[0].before(rach);
  const svg = document.createElementNS(NS, 'svg');
  svg.innerHTML = '<defs><pattern id="ld-mat" patternUnits="userSpaceOnUse" width="200" height="200"><image width="200" height="200"/></pattern></defs>'
    + ['bong', 'bun', 'mep', 'nuoc', 'sau', 'song', 'song s2'].map(c => `<path class="ld-d ${c}"/>`).join('');
  rach.append(svg);
  const duoi = the('ld-vat-duoi', rach);
  const ghe = the('ld-ruoc', rach);
  const tren = the('ld-vat-tren', rach);
  const tha = the('ld-tha', rach);
  const duong = [...svg.querySelectorAll('path.ld-d')];
  const mau = the('ld-mau', rach); // đọc đường dẫn ảnh mặt nước theo chủ đề
  const napNuoc = () => {
    const u = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(mau).backgroundImage)?.[1];
    if (u) svg.querySelector('image').setAttribute('href', u);
  };

  let bang = [], rong = 76, cao = 0, ngang = 0, hienTai = -1, dich = 0, khung = 0;
  // chiều dài trên đường ứng với một độ cao
  const taiCao = y => {
    let a = 0, b = bang.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (bang[m][1] < y) a = m + 1; else b = m; }
    return bang[a]?.[0] || 0;
  };
  // điểm trên đường ở một chiều dài, nội suy từ bảng mẫu
  const tai = s => {
    let a = 0, b = bang.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (bang[m][0] < s) a = m + 1; else b = m; }
    const [s1, y1, x1] = bang[a] || [0, 0, 0], [s0, y0, x0] = bang[a - 1] || [s1, y1, x1];
    const t = s1 > s0 ? kep((s - s0) / (s1 - s0), 0, 1) : 1;
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
  };
  const diem = s => {
    const L = bang[bang.length - 1]?.[0] || 0;
    const t = kep(s, 0, L);
    const a = tai(Math.max(0, t - 4)), b = tai(Math.min(L, t + 4));
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, goc: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI - 90 };
  };
  const dat = (el, d, them = 0) => { el.style.transform = `translate(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px) translate(-50%, -50%) rotate(${(d.goc + them).toFixed(1)}deg)`; };
  const vat = (cha, loai, x, y, w, goc = 0) => {
    const v = the(`ld-vat v-${loai}`, cha);
    v.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${w.toFixed(0)}px;rotate:${goc.toFixed(0)}deg`;
  };

  function ve() {
    const manRong = matchMedia(MAN_RONG).matches;
    ngang = document.body.clientWidth;
    const tr = dinhCua(vung[0]);
    const cuoi = vung[vung.length - 1];
    cao = dinhCua(cuoi) + cuoi.offsetHeight - tr;
    rong = manRong ? kep(ngang * .1, 130, 180) : kep(ngang * .19, 60, 84);
    rach.style.top = `${tr}px`;
    rach.style.height = `${cao}px`;
    rach.style.setProperty('--rong', `${rong}px`);
    const le = manRong ? ngang * .19 : rong * .54;
    const oX = ben => (ben === 'g' ? ngang / 2 : ben === 'p' ? ngang - le : le);
    // mỗi bến là một khúc rạch chạy dọc một bờ; giữa hai bến rạch lượn sang bờ kia
    const ds = [...document.querySelectorAll(manRong ? '.theme-la-dua [data-ben-rong], .theme-la-dua [data-ben]' : '.theme-la-dua [data-ben]')]
      .filter(el => !manRong || el.hasAttribute('data-ben-rong') || !el.closest('[data-ben-rong]'));
    const P = [[ngang / 2, -2]];
    const bens = [];
    ds.forEach((el, i) => {
      const ben = (manRong && el.dataset.benRong) || el.dataset.ben;
      const y0 = dinhCua(el) - tr, y1 = y0 + el.offsetHeight;
      const x = oX(ben), lac = ben === 'g' ? 0 : (ben === 'p' ? -1 : 1) * rong * (manRong ? .35 : .09) * (i % 2 ? 1 : -.4);
      const a = y0 + 26, b = Math.max(a + 40, y1 - 26);
      P.push([x, a], [x + lac, (a + b) / 2], [x, b]);
      bens.push({ ben, a, b, x });
    });
    P.push([ngang / 2, cao + 2]);
    let d = `M${P[0][0]} ${P[0][1]}`;
    // bảng mẫu [chiều dài, y, x] tự tính từ các đoạn Bézier: getPointAtLength trên đường dài suốt trang chậm tới vài giây
    bang = [[0, P[0][1], P[0][0]]];
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1], [x1, y1] = P[i];
      const dy = (y1 - y0) * .55;
      d += `C${x0.toFixed(1)} ${(y0 + dy).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      const n = Math.max(8, Math.ceil((Math.abs(x1 - x0) + Math.abs(y1 - y0)) / 8));
      for (let j = 1; j <= n; j++) {
        const t = j / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, f = t * t * t;
        const x = (a + b) * x0 + (e + f) * x1, y = a * y0 + b * (y0 + dy) + e * (y1 - dy) + f * y1;
        const [s, yt, xt] = bang[bang.length - 1];
        bang.push([s + Math.hypot(x - xt, y - yt), y, x]);
      }
    }
    svg.setAttribute('width', ngang);
    svg.setAttribute('height', cao);
    svg.setAttribute('viewBox', `0 0 ${ngang} ${cao}`);
    duong.forEach(p => p.setAttribute('d', d));
    const L = bang[bang.length - 1][0];

    // cảnh hai bờ: hạt giống cố định để vẽ lại vẫn y chỗ cũ
    duoi.textContent = ''; tren.textContent = '';
    let h = 29;
    const r = (a, b) => { h = (h * 16807) % 2147483647; return a + (h / 2147483647) * (b - a); };
    // vườn dừa phủ phần đất
    const so = Math.round(cao / (manRong ? 120 : 250));
    for (let i = 0; i < so; i++) {
      const y = (i + r(.1, .9)) * cao / so, x = i % 2 ? r(-.03, .3) * ngang : r(.7, 1.03) * ngang;
      const loai = i % 3 === 2 ? 'bui' : 'tan';
      if (Math.abs(x - diem(taiCao(y)).x) > rong * 1.3) vat(duoi, loai, x, y, (manRong ? r(170, 300) : r(90, 140)) * (loai === 'bui' ? .6 : 1), r(0, 360));
    }
    // dừa nước và súng dọc mép rạch
    let k = 0;
    for (let s = 50; s < L - 40; s += rong * r(.8, 1.3), k++) {
      const q = diem(s), a = (q.goc + 90) * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
      const ben = r(0, 1) < .5 ? 1 : -1;
      if (k % 4 === 1) vat(duoi, 'sung', q.x + nx * ben * rong * .3, q.y + ny * ben * rong * .3, rong * r(.34, .5), r(0, 360));
      else vat(duoi, 'bui', q.x + nx * ben * rong * r(.68, .86), q.y + ny * ben * rong * r(.68, .86), rong * r(.55, .92), r(0, 360));
    }
    bens.forEach((b, i) => {
      // cầu bến ở mỗi chỗ ghé
      if (b.ben !== 'g') { const y = b.a + (b.b - b.a) * r(.18, .8), q = diem(taiCao(y)), h2 = b.ben === 'p' ? -1 : 1; vat(duoi, 'ben', q.x + h2 * rong * .74, q.y, rong * 1.06, h2 < 0 ? 0 : 180); }
      // cầu khỉ bắc qua khúc lượn
      const sau = bens[i + 1];
      if (i % 2 === 0 && sau && sau.a - b.b > 80) { const q = diem(taiCao((b.b + sau.a) / 2)); vat(tren, 'cau', q.x, q.y, rong * 2.25, kep(q.goc, -62, 62)); }
      if (b.ben === 'g') for (const t of [.16, .74]) { const q = diem(taiCao(b.a + (b.b - b.a) * t)); vat(tren, 'cau', q.x, q.y, rong * 2.3, 0); }
    });
    ghe.style.width = `${(rong * .74).toFixed(0)}px`;
    if (ctx.reduced) { const b = bens[0]; hienTai = taiCao(b ? b.a + 60 : cao * .1); dat(ghe, diem(hienTai)); return; }
    hienTai = -1;
    di();
  }
  // ghe bám theo tầm mắt đang đọc
  function buoc() {
    khung = 0;
    if (hienTai < 0) hienTai = dich;
    hienTai += (dich - hienTai) * .13;
    dat(ghe, diem(hienTai));
    if (Math.abs(dich - hienTai) > .6) khung = requestAnimationFrame(buoc);
  }
  function di() {
    if (ctx.reduced || !bang.length) return;
    dich = taiCao(kep(scrollY + innerHeight * .56 - parseFloat(rach.style.top), rong * .9, cao - rong * .9));
    khung ||= requestAnimationFrame(buoc);
  }
  // thả một vật xuống nước cho trôi theo rạch
  function thaXuong(y, loai, ten) {
    if (!bang.length) return;
    const v = the(`ld-noi v-${loai}`, tha);
    v.style.width = `${(rong * (loai === 'thuyen' ? .6 : .36)).toFixed(0)}px`;
    if (ten) { const b = document.createElement('b'); b.textContent = ten; v.append(b); }
    const dau = taiCao(kep(y, 20, cao - 20));
    const nhan = v.querySelector('b');
    // góc xoay nằm trong transform: dùng thuộc tính rotate riêng sẽ xoay luôn cả quãng dịch
    const o = (s, g = 0) => { const d = diem(s); v.style.transform = `translate(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px) translate(-50%, -50%) rotate(${g.toFixed(1)}deg)`; return d; };
    // nhãn tên luôn nằm trong khung hình
    const d0 = o(dau);
    if (nhan) nhan.dataset.ben = d0.x < ngang / 2 ? 't' : 'p';
    if (ctx.reduced) return;
    const t0 = performance.now(), lau = loai === 'thuyen' ? 11000 : 7000;
    const troi = t => {
      const f = (t - t0) / lau;
      if (f >= 1 || !v.isConnected) return v.remove();
      const d = o(dau + f * (loai === 'thuyen' ? 520 : 340), Math.sin(f * 17) * 9);
      v.style.opacity = String(f < .06 ? f / .06 : f > .82 ? (1 - f) / .18 : 1);
      if (nhan) nhan.dataset.ben = d.x < ngang / 2 ? 't' : 'p';
      requestAnimationFrame(troi);
    };
    requestAnimationFrame(troi);
    const toi = tha.children.length - 12;
    for (let i = 0; i < toi; i++) tha.firstElementChild?.remove();
  }

  const yNhin = () => scrollY + innerHeight * .5 - parseFloat(rach.style.top);
  ctx.on('wish', x => thaXuong(yNhin() - innerHeight * .2, 'thuyen', String(x?.name || '').slice(0, 24)));
  document.querySelector('.theme-la-dua [data-tha-hoa]')?.addEventListener('click', () => {
    thaXuong(yNhin() - innerHeight * .18, 'hoa');
    setTimeout(() => thaXuong(yNhin() - innerHeight * .3, 'hoa'), 260);
  });
  // chạm đúng mặt nước thì thả hoa
  document.addEventListener('click', e => {
    if (e.target.closest?.('a, button, input, textarea, select, label, summary, dialog, .ld-the, .ld-vien, .ld-khung, .ld-tieu') || !e.target.closest?.('.sh-scene:not(#thiep, #cam-on)')) return;
    const y = e.pageY - parseFloat(rach.style.top);
    if (Math.abs(e.pageX - diem(taiCao(y)).x) < rong * .8) thaXuong(y, 'hoa');
  });

  let cho = 0, dau = '';
  const veLai = () => {
    clearTimeout(cho);
    cho = setTimeout(() => {
      const moi = `${document.body.clientWidth}|${vung.map(el => `${dinhCua(el)}:${el.offsetHeight}`).join()}`;
      if (moi !== dau) { dau = moi; ve(); }
    }, 90);
  };
  napNuoc();
  ve();
  if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(veLai); [document.body, ...vung, ...document.querySelectorAll('.theme-la-dua #thiep')].forEach(el => ro.observe(el)); }
  addEventListener('resize', veLai);
  addEventListener('scroll', di, { passive: true });
  ctx.on('open', veLai);
  ctx.on('topic', () => setTimeout(napNuoc, 30));
  ctx.on('motion', () => { dau = ''; veLai(); });
}

/* ---------- Mảnh dùng chung ---------- */
// Cọng lá dừa dưới tiêu đề: tự vẽ khi lướt tới
const CONG_LA = html`<svg viewBox="0 0 200 26" aria-hidden="true" focusable="false"><path pathLength="1" d="M6 15Q100 3 194 15M96 9L70 2M96 9L72 21M74 10L46 5M74 11L50 23M52 12L26 9M52 13L30 23M104 9L130 2M104 9L128 21M126 10L154 5M126 11L150 23M148 12L174 9M148 13L170 23"/></svg>`;
const tieuDe = (chu, phu = '') => html`
  <header class="ld-tieu">
    <div class="ld-bien ld-r r-treo">
      <h2>${chu}</h2>
      <span class="ld-chi ld-r r-khau">${CONG_LA}</span>
      ${phu ? html`<p>${phu}</p>` : ''}
    </div>
  </header>`;
// Một bến bên rạch: nội dung đứng một bờ, rạch chạy bờ kia (b = 'p' phải, 't' trái)
const ben = (b, ruot, cls = '') => html`<div class="ld-ben ${cls}" data-ben="${b}">${ruot}</div>`;

const bangNha = (f, i) => html`
  <article class="ld-the ld-ho ld-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="ld-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i, dau = '') {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="ld-nguoi ld-ben" data-ben="${i ? 'p' : 't'}">
    ${dau}
    ${src ? html`<div class="ld-r r-xoay">${khungAnh(src, `${nhan} ${ten}`)}</div>` : ''}
    <div class="ld-nguoi-chu ld-r r-len">
      <p class="ld-nho">${nhan}</p>
      <p class="ld-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="ld-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một buổi trên sông ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.nuoc, m.non, m.accent], themeColor: m.nuoc,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': '#fffef8', '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fffef4',
    '--sh-foil': '#c8a038', '--sh-soft': 'rgba(35, 70, 40, .24)', '--sh-panel': '#fffef8',
    '--sh-font-display': "'Fraunces', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--ld-nuoc': m.nuoc, '--ld-dam': m.dam, '--ld-non': m.non, '--ld-la': m.la, '--ld-nhan': m.nhan, '--ld-vang': m.vang,
    '--ld-muc': m.accent, '--ld-muc-chu': m.ink, '--ld-muc-la': m.la, '--ld-muc-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#bfe03a', '#ffd62e', '#ffffff'] },
  id: 'la-dua',
  name: 'Cổng Lá Dừa',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#d9f0fb',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,600&display=swap',
  tagline: 'Cổng cưới lá dừa miền Tây bên bờ sông: chạm một cái, rèm lá tách ra đón khách.',
  gateMs: 600,
  moment: {
    id: 'ven-rem-la-dua',
    verb: 'part',
    verbLabel: 'Chạm để mở, rèm lá dừa tách sang hai bên',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, .05, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('dua-non', 'Lá dừa non', 'Trời xanh, sông trong, lá dừa non vàng chanh, hoa sứ và cúc vàng.', { nuoc: '#dcf1fd', bg: '#fbfdf2', non: '#c3df3c', ink: '#1e3a24', accent: '#1c6a2e', dam: '#17492a', la: '#2c6b1c', nhan: '#2f5d33', vang: '#ffe784' }),
    chuDe('nuoc-lon', 'Nước lớn', 'Sông xanh ngọc đầy ắp, lá dừa xanh mạ, hoa trắng và hoa xanh da trời.', { nuoc: '#d7f4f6', bg: '#f6fcfa', non: '#84d06a', ink: '#12393a', accent: '#08646a', dam: '#0a4247', la: '#0b6652', nhan: '#17585a', vang: '#d9fbc4' }),
    chuDe('nang-vang', 'Nắng vàng', 'Nắng cuối buổi trên sông, lá dừa ngả vàng, cúc cam và hoa sứ.', { nuoc: '#fdf0cf', bg: '#fffbee', non: '#eec52e', ink: '#37381a', accent: '#52650f', dam: '#3e4a14', la: '#5c6510', nhan: '#5a5520', vang: '#ffe27a' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong lòng cổng lá dừa' },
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

  // Thiệp báo hỷ: cùng cổng và bờ sông, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa: cổng lá dừa còn buông rèm ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="ld-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${canh()}
          ${hinh('goc', 'ld-goc g1')}${hinh('goc', 'ld-goc g2')}
          <header class="ld-bia-ten">
            <p class="ld-nho">${t.moiCuoi}</p>
            <p class="ld-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          </header>
          <div class="ld-bia-khung">
            ${cong(ctx, hero, `Ảnh cưới của ${n.first} và ${n.second}`, true)}
            <button type="button" class="ld-keo" aria-label="Chạm để mở thiệp"><span aria-hidden="true">囍</span><b aria-hidden="true">Chạm để mở</b></button>
          </div>
          <footer class="ld-chan">
            <p class="ld-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="ld-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'ld-buoi')}
            <div class="ld-hai-nut">
              <button type="button" class="ld-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="ld-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        venRem(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng bờ sông, cùng cổng lá dừa, ảnh cưới trong lòng cổng ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${canh()}
        ${hinh('goc', 'ld-goc g1')}${hinh('goc', 'ld-goc g2')}
        <div class="ld-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="ld-dau-khung">
            ${cong(ctx, hero, `Ảnh cưới của ${n.first} và ${n.second}`, true)}
          </div>
          <div class="ld-dau-chu ld-the">
            <p class="ld-nho ld-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="ld-doi ld-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="ld-lich-dau ld-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="ld-am ld-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'ld-noi-dau ld-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="ld-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>
        <p class="ld-xuoi" aria-hidden="true">Xuôi theo ghe rước dâu</p>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.ld-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ROI, count: 12, size: 1.15 });
        reveal(ctx, '.theme-la-dua .sh-scene .ld-r', { step: 100 });
        perform(ctx, '.theme-la-dua', { colors: LA });
        tamDung(ctx);
        dongRach(ctx);
        hoverFx(ctx, '.theme-la-dua .sh-scene .ld-the:not(.ld-dau-chu)', { tilt: 5 });
      },
    },

    /* ===== 3. Lời mời và hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return ben('p', html`
        <div class="ld-khoi ld-the ld-chieu">
          <div class="ld-hy ld-r r-xoay" aria-hidden="true"><span>囍</span></div>
          <p class="ld-kinh ld-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          <h2 class="ld-le-ten">${t.ceremony}</h2>
          <p class="ld-cap ld-r r-theu"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="ld-ngay-lon ld-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="ld-am ld-r r-len">${am}</p>` : ''}
          <p class="ld-loi ld-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
        </div>
        ${families.length ? html`<div class="ld-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}`);
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        const tieu = tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu');
        return html`
        <div class="ld-giua">${tieu}</div>
        <div class="ld-hai-nguoi" data-ben-rong="g">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: mỗi buổi lễ một tấm thiệp viền lá tết ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        <div class="ld-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="ld-buoi-le ld-ben" data-ev="${i}" data-ben="${i % 2 ? 'p' : 't'}">
            ${i ? '' : tieuDe('Thời gian và địa điểm')}
            <article class="ld-the ld-le ld-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              ${hinh('bong', 'ld-cuc')}
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="ld-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="ld-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="ld-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="ld-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="ld-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch và đếm ngược trong vòng lá ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return ben('p', html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="ld-the ld-lich ld-r r-len">
          ${hinh('day', 'ld-lich-hoa')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="ld-dem">
          <p class="ld-r r-len">Cùng đếm ngược đến ngày vui</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`);
      },
    },

    /* ===== 7. Album: mỗi khung một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${chiaAnh(ctx).album.map((src, i) => ben(i % 2 ? 'p' : 't', html`
        ${i ? '' : tieuDe('Album ảnh cưới')}
        <div class="ld-tam k${i % 3} ld-r ${i % 2 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 1 ? khungAnh(src, `Ảnh cưới ${i + 1}`) : html`<figure class="ld-vien"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy">${hinh(i % 3 ? 'bong' : 'day', 'ld-tam-goc')}</figure>`}
        </div>`))}`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => ben('p', html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="ld-the ld-giay">
          ${hinh('bong', 'ld-cuc')}
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`),
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => ben('t', html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts ld-ds-tui">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="ld-the ld-tui ld-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('day', 'ld-tui-hoa')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="ld-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="ld-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="ld-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="ld-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`),
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => ben('p', html`
        ${tieuDe('Sổ lời chúc', 'Mỗi lời chúc gửi đi là một chiếc thuyền lá thả theo dòng nước.')}
        <div class="ld-the ld-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        <button type="button" class="ld-nut ld-nut-hoa" data-tha-hoa>Thả hoa xuống nước</button>
        ${wishList(ctx)}`),
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${canh()}
        ${thanks ? html`<figure class="ld-vien ld-cuoi ld-r r-len"><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy">${hinh('day', 'ld-tam-goc')}</figure>` : ''}
        ${tieuDe('Lời cảm ơn')}
        <p class="ld-loi ld-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
        <p class="ld-doi ld-ky ld-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
        <div class="ld-het ld-r r-len">${hinh('buong')}</div>
        <p class="ld-ngay-ket ld-r r-len">${ngayDu(parts(date))}</p>`;
      },
    },
  ],
});

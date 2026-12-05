// Mẫu "Thánh Đường": linh hồn là kính màu. Cưới trong nhà thờ đá nhạt, cửa gỗ vòm nhọn, hoa trắng.
//   Mở thiệp: chạm bất kỳ đâu, chuông ngân, hai cánh cửa mở vào trong, rồi khách BƯỚC QUA cửa vào lòng nhà thờ,
//   nơi ảnh cưới đứng trong khung kính chì giữa cung thánh.
//   Suốt lúc lướt: cửa sổ hoa hồng nhỏ ở góc ghép dần từng ô kính, ánh sáng màu đổ lên tường đá càng lúc càng rõ
//   và nghiêng theo con trỏ, máy; cuối thiệp cửa sổ lớn ghép đủ, giữa là chữ lồng tên hai người.
//   Khách cùng làm: rung chuông, gửi xác nhận thì chuông đổ và bồ câu bay lên, thắp nến cầu chúc.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: đứng yên, cửa sổ đã ghép đủ.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';
import { doiChim } from './doi-chim.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const SANG = ['#ffe9a8', '#ffffff', '#e8c677', '#cfe4f7'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: lòng nhà thờ, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Cảnh và vật chính ---------- */
const hinh = (ten, cls = '') => html`<span class="thd-a a-${ten} ${cls}" aria-hidden="true"></span>`;
const chim = cls => html`<span class="thd-chim ${cls}" aria-hidden="true"><i></i></span>`;
// Trời trước cửa nhà thờ
const canh = () => html`<div class="thd-canh" aria-hidden="true"><i class="thd-troi"></i>${chim('b1')}${chim('b2')}</div>`;
// Khung kính chì vòm nhọn: ảnh nằm sau viền kính màu
const kanh = (src, alt, cls = '', ngay = false) => html`
  <figure class="thd-kanh ${cls}"><div class="thd-kanh-anh">${src
    ? html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">`
    : html`<span class="thd-trong">${hinh('nhan')}</span>`}</div></figure>`;
// Lòng nhà thờ nhìn qua vòm cửa, ảnh cưới đứng giữa cung thánh. Thấy sau cửa trên bìa, rồi thành màn đầu
const gian = (src, alt) => html`<div class="thd-gian"><div class="thd-gian-trong">${kanh(src, alt, 'trong-gian', true)}</div></div>`;
// Mặt tiền thánh đường; mo = true là cửa đã mở sẵn
function nha(ruot, { mo = false, chuong = true } = {}) {
  return html`
  <div class="thd-khung ${mo ? 'thd-mosan' : ''}">
    <div class="thd-long">
      ${ruot}
      <span class="thd-loa" aria-hidden="true"></span>
      <span class="thd-cua trai" aria-hidden="true"></span><span class="thd-cua phai" aria-hidden="true"></span>
    </div>
    <span class="thd-mat" aria-hidden="true"></span>
    ${chuong ? html`<span class="thd-chuong c1" aria-hidden="true"></span><span class="thd-chuong c2" aria-hidden="true"></span>` : ''}
  </div>`;
}

/* ---------- Cửa sổ hoa hồng ghép từ 37 ô kính ---------- */
const pc = v => `${+(v / 9).toFixed(2)}%`;
const diem = (r, a) => `${pc(450 + Math.cos(a) * r)} ${pc(450 + Math.sin(a) * r)}`;
const quat = (r0, r1, a, nua) => `polygon(${[-1, -.5, 0, .5, 1].map(k => diem(r1, a + k * nua)).concat([1, .5, 0, -.5, -1].map(k => diem(r0, a + k * nua))).join(', ')})`;
// Thứ tự ghép: vòng mắt ngoài, mười hai cánh, sau cùng là tâm
const O_KINH = [
  ...Array.from({ length: 24 }, (_, i) => { const a = (i + .5) / 24 * Math.PI * 2 - Math.PI / 2; return [quat(296, 408, a, Math.PI / 24 + .004), a]; }),
  ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; return [quat(124, 297, a, Math.PI / 12 + .004), a]; }),
  [`circle(${pc(129)} at 50% 50%)`, 0],
];
const chuDau = ten => String(ten || '').trim().split(/\s+/).pop().normalize('NFC').charAt(0).toLocaleUpperCase('vi');
function hoaHong(chu, cls = '') {
  return html`
  <div class="thd-hong ${cls}"${chu ? html` role="img" aria-label="Cửa sổ hoa hồng mang chữ lồng ${chu.join(' và ')}"` : html` aria-hidden="true"`}>
    <i class="thd-hong-nen"></i>
    ${O_KINH.map(([clip, a], i) => html`<i class="thd-o${i === 36 ? ' tam' : ''}" style="clip-path:${clip};--dx:${Math.round(Math.cos(a) * 44)}px;--dy:${Math.round(Math.sin(a) * 44)}px"></i>`)}
    <i class="thd-rao"></i>
    ${chu ? html`<b class="thd-chu-long" aria-hidden="true"><span>${chu[0]}</span><small>&amp;</small><span>${chu[1]}</span></b>` : ''}
  </div>`;
}

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="thd-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="thd-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="thd-ten">${tungTu(n.second)}</span>`;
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
    nam: p ? `Năm ${p.y}` : '',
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="thd-hang">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Tiếng chuông: chỉ ngân khi chính tay khách chạm ---------- */
let dan = null;
function ngan(ctx, not = [659, 523]) {
  if (ctx.reduced || ctx.data.effects === false) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    dan ||= new AC();
    dan.resume?.();
    not.forEach((f, i) => {
      const t = dan.currentTime + i * .34;
      for (const [boi, to, dai] of [[1, .06, 1.7], [2.01, .022, 1.1], [2.76, .015, .7], [4.1, .008, .4]]) {
        const may = dan.createOscillator(), am = dan.createGain();
        may.frequency.value = f * boi;
        am.gain.setValueAtTime(.0001, t);
        am.gain.exponentialRampToValueAtTime(to, t + .012);
        am.gain.exponentialRampToValueAtTime(.0001, t + dai);
        may.connect(am).connect(dan.destination);
        may.start(t); may.stop(t + dai + .05);
      }
    });
  } catch { /* máy không phát được âm thì thôi */ }
}

// Bồ câu thả từ một điểm, mỗi con một đường bay
function thaChim(ctx, x, y, so = 9) {
  if (ctx.reduced || ctx.data.effects === false) return;
  const goc = document.querySelector('.theme-thanh-duong');
  if (!goc) return;
  const lop = document.createElement('div');
  lop.className = 'thd-dan sh-lop-hat';
  lop.setAttribute('aria-hidden', 'true');
  goc.append(lop);
  for (let i = 0; i < so; i++) {
    const c = document.createElement('i');
    const huong = i % 2 ? 1 : -1;
    const co = 56 + (i * 37 % 54);
    c.style.cssText = `left:${x - co / 2}px;top:${y - co / 2}px;width:${co}px`;
    lop.append(c);
    const dx = huong * (60 + i * 47 % 240), dy = -(160 + i * 71 % 340);
    c.animate?.([
      { transform: `translate(0,0) scale(${huong * .2}, .2)`, opacity: 0 },
      { transform: `translate(${dx * .4}px, ${dy * .3}px) scale(${huong}, 1)`, opacity: 1, offset: .22 },
      { transform: `translate(${dx * .75}px, ${dy * .72}px) scale(${huong * .9}, .9)`, opacity: 1, offset: .7 },
      { transform: `translate(${dx}px, ${dy}px) scale(${huong * .8}, .8)`, opacity: 0 },
    ], { duration: 2300 + i * 130, delay: i * 70, easing: 'cubic-bezier(.3,.3,.5,1)', fill: 'both' });
  }
  setTimeout(() => lop.remove(), 2400 + so * 210);
}

/* ---------- Bìa: chạm bất kỳ đâu, chuông ngân, cửa mở, bước vào ---------- */
const NGHI_THUC = 2300;
function moCua(el, ctx) {
  const bia = el.querySelector('.thd-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('thd-mo')) return;
    bia.classList.add('thd-mo');
    ngan(ctx, [784, 622, 523]);
    const nguon = el.querySelector('.thd-khung .thd-gian');
    const r = nguon?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .5, { colors: SANG, count: 30, size: 9, spread: r.width }), 520));
    // lòng nhà thờ sau cửa lớn dần thành màn đầu: như bước qua ngưỡng cửa
    huyNoi = noiCanh(bia, nguon, document.querySelector('.theme-thanh-duong #thiep .thd-dau-khung .thd-gian'), { tre: NGHI_THUC - 1150, lau: 1100, an: [...bia.querySelectorAll('.thd-bia-ten, .thd-chan, .thd-goc')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

/* ---------- Suốt lúc lướt: cửa sổ ghép dần, ánh sáng màu đổ theo ---------- */
function kinhSong(ctx) {
  const goc = document.querySelector('.theme-thanh-duong');
  if (ctx.reduced || !goc) return;
  const lon = goc.querySelector('#cam-on .thd-hong');
  const nang = document.createElement('div');
  nang.className = 'thd-ray sh-lop-hat';
  nang.setAttribute('aria-hidden', 'true');
  nang.innerHTML = '<i></i><i></i>';
  goc.append(nang);
  // cửa sổ nhỏ theo khách đi: bản sao của cửa sổ cuối thiệp, bỏ chữ lồng
  let nho = null;
  if (lon) {
    nho = lon.cloneNode(true);
    nho.className = 'thd-hong thd-theo thd-ghep an';
    nho.removeAttribute('role'); nho.removeAttribute('aria-label'); nho.setAttribute('aria-hidden', 'true');
    nho.querySelector('.thd-chu-long')?.remove();
    goc.append(nho);
    lon.classList.add('thd-ghep');
  }

  const ghep = (cua, q) => {
    if (!cua) return;
    const n = Math.round(Math.max(0, Math.min(1, q)) * O_KINH.length);
    cua.querySelectorAll('.thd-o').forEach((x, i) => x.classList.toggle('vao', i < n));
    cua.classList.toggle('du', n === O_KINH.length);
  };
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) return;
    const r = lon?.getBoundingClientRect();
    const dich = r ? r.top + scrollY - innerHeight * .45 : document.documentElement.scrollHeight - innerHeight;
    const p = Math.max(0, Math.min(1, scrollY / Math.max(1, dich)));
    goc.style.setProperty('--thd-tien', p.toFixed(3));
    if (!r) return;
    ghep(nho, .08 + p * .96);
    // cửa sổ lớn tự ghép lại trước mắt khi khách tới cuối thiệp
    ghep(lon, (innerHeight * .96 - r.top) / (innerHeight * .6));
    nho.classList.toggle('an', scrollY < innerHeight * .5 || r.top < innerHeight * .92);
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  const nghieng = (x, y) => { goc.style.setProperty('--lx', x.toFixed(3)); goc.style.setProperty('--ly', y.toFixed(3)); };
  const tro = e => nghieng(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
  const may = e => { if (e.gamma != null) nghieng(Math.max(-.5, Math.min(.5, e.gamma / 50)), Math.max(-.5, Math.min(.5, (e.beta - 45) / 60))); };
  const tat = () => {
    removeEventListener('scroll', goi); removeEventListener('resize', goi); removeEventListener('pointermove', tro); removeEventListener('deviceorientation', may);
    nang.remove(); nho?.remove(); lon?.classList.remove('thd-ghep', 'du');
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  addEventListener('pointermove', tro, { passive: true });
  addEventListener('deviceorientation', may, { passive: true });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  ctx.on('open', goi);
  goi();
}

// Chuông và nến: phần khách tự tay làm
function cungDu(ctx) {
  const goc = document.querySelector('.theme-thanh-duong');
  if (!goc) return;
  const thap = goc.querySelector('.sh-scene .thd-thap');
  const reng = () => {
    if (!thap || ctx.reduced) return;
    thap.classList.remove('reng'); void thap.offsetWidth; thap.classList.add('reng');
    ngan(ctx);
  };
  const choChuong = () => { const r = thap?.querySelector('.thd-chuong-lon')?.getBoundingClientRect(); return r?.width ? [r.left + r.width / 2, Math.max(innerHeight * .4, r.top + r.height / 2)] : [innerWidth / 2, innerHeight * .7]; };
  thap?.querySelector('button')?.addEventListener('click', () => { reng(); thaChim(ctx, ...choChuong(), 4); });
  ctx.on('rsvp', () => { reng(); thaChim(ctx, ...choChuong(), 11); });

  const nen = [...goc.querySelectorAll('.sh-scene .thd-nen button')];
  const loi = goc.querySelector('.sh-scene .thd-nen p');
  const thapNen = b => {
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    b.setAttribute('aria-pressed', 'true');
    const n = nen.filter(x => x.getAttribute('aria-pressed') === 'true').length;
    if (loi) loi.textContent = n === nen.length ? 'Đủ bảy ngọn nến. Cảm ơn lời cầu chúc của quý khách.' : `Quý khách đã thắp ${n} ngọn nến cầu chúc.`;
    const r = b.getBoundingClientRect();
    if (r.width) burst(ctx, r.left + r.width / 2, r.top + 8, { colors: ['#ffd978', '#fff3c4', '#ffffff'], count: 10, size: 7, spread: 56 });
  };
  nen.forEach(b => b.addEventListener('click', () => thapNen(b)));
  // gửi lời chúc thì một ngọn nến tự sáng
  ctx.on('wish', () => thapNen(nen.find(b => b.getAttribute('aria-pressed') !== 'true')));
}

// Phần ngoài màn hình thì tạm dừng chuyển động cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('thd-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-thanh-duong .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
// Nét mảnh và bốn lá dưới tiêu đề: tự vẽ khi lướt tới
const NET = html`<svg viewBox="0 0 220 24" aria-hidden="true" focusable="false"><path pathLength="1" d="M4 12H82C90 12 92 6 98 8M216 12H138C130 12 128 6 122 8"/><path class="la" d="M110 2C113 7 115 9 120 12C115 15 113 17 110 22C107 17 105 15 100 12C105 9 107 7 110 2Z"/></svg>`;
// Mỗi tiêu đề treo dưới một sợi chì vàng nối từ phần trên xuống
const tieuDe = (chu, phu = '') => html`
  <header class="thd-tieu">
    <span class="thd-chi thd-r r-chi" aria-hidden="true"></span>
    <h2>${chu}</h2>
    <span class="thd-net thd-r r-ve">${NET}</span>
    ${phu ? html`<p class="thd-r r-len">${phu}</p>` : ''}
  </header>`;
const cauKinhThanh = t => (t.verse ? html`
  <blockquote class="thd-cau thd-r r-mo">
    <p>“${t.verse}”</p>
    ${t.verseRef ? html`<cite>${t.verseRef}</cite>` : ''}
  </blockquote>` : '');

const bangNha = (f, i) => html`
  <article class="thd-ho thd-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="thd-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="thd-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="thd-chan-dung thd-r r-mo">${kanh(src, `${nhan} ${ten}`)}</div>` : ''}
    <div class="thd-bia-da thd-r r-len">
      <p class="thd-vai">${nhan}</p>
      <p class="thd-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="thd-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề đổi kính, gỗ cửa, hoa và trời ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.dam, '#c9a45f'], themeColor: m.nuoc,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': '#fffdf8', '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fffdf6',
    '--sh-foil': '#c4a05c', '--sh-soft': 'rgba(70, 72, 82, .24)', '--sh-panel': '#fffdf8',
    '--sh-font-display': "'EB Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--thd-dam': m.dam, '--thd-dam2': m.dam2, '--thd-nuoc': m.nuoc, '--thd-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#ffffff', '#f2dc9c', '#b9d4ee'] },
  id: 'thanh-duong',
  name: 'Thánh Đường',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#e6eff6',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=EB+Garamond:ital,wght@0,500;0,600;1,500&family=Pinyon+Script&display=swap',
  tagline: 'Đôi bồ câu mang nhẫn cưới bay theo suốt thiệp, cuối thiệp trao nhẫn giữa cửa sổ hoa hồng.',
  gateMs: 600,
  moment: {
    id: 'chuong-ngan-buoc-qua-cua',
    verb: 'open',
    verbLabel: 'Chạm để mở cửa và bước vào thánh đường',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.5, .05, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('troi-xanh', 'Trời xanh', 'Kính màu xanh lam, cửa gỗ sồi, hoa trắng và cẩm tú cầu xanh.', { bg: '#f6f3ec', nuoc: '#e6eff6', ink: '#2a3a4f', accent: '#2c557f', dam: '#2c527a', dam2: '#182f4a', nhan: '#47607f' }),
    chuDe('xo-thom', 'Xanh xô thơm', 'Cửa sơn xanh xô thơm, kính màu xanh lá, hoa trắng kem và lá bạch đàn.', { bg: '#f4f3ea', nuoc: '#e7eee2', ink: '#2e3d33', accent: '#40614a', dam: '#46624b', dam2: '#26392c', nhan: '#4f6a54' }),
    chuDe('sam-panh', 'Vàng sâm panh', 'Cửa trắng ngà viền vàng, kính hổ phách, hoa kem và mơ nhạt, nắng chiều.', { bg: '#f9f2e6', nuoc: '#f4ead7', ink: '#47392a', accent: '#755526', dam: '#775f3a', dam2: '#47361f', nhan: '#725b38' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh giữa cung thánh' },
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
      inviteLine: 'đến tham dự lễ thành hôn của chúng tôi',
      ceremony: 'Lễ Hôn Phối',
      verse: 'Sự gì Thiên Chúa đã phối hợp, loài người không được phân ly.',
      verseRef: 'Mt 19,6',
      giftLead: 'Sự hiện diện và lời cầu nguyện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã cầu nguyện, chúc phúc và chung vui cùng',
    },
  },

  // Thiệp báo hỷ: cùng cửa thánh đường, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã cầu nguyện và chung niềm vui cùng',
    },
    drop: ['thoi-gian'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      verse: 'Đức mến thì nhẫn nhục, hiền hậu.',
      verseRef: '1 Cr 13,4',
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
      inviteLine: 'đã hiệp thông và chung vui trong ngày cưới của chúng tôi',
      verse: 'Anh em hãy tạ ơn trong mọi hoàn cảnh.',
      verseRef: '1 Tx 5,18',
      thanks: 'đã gửi lời chúc và chung vui cùng',
    },
    drop: ['thoi-gian', 'lich'],
  },

  scenes: [
    /* ===== 1. Bìa: cửa thánh đường còn đóng ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="thd-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${canh()}
          ${hinh('goc', 'thd-goc g1')}${hinh('goc', 'thd-goc g2')}
          <header class="thd-bia-ten">
            <p class="thd-loai">${t.moiCuoi}</p>
            <p class="thd-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          </header>
          <div class="thd-bia-khung">
            <div class="thd-tien-vao">
              <span class="thd-vuon" aria-hidden="true"></span>
              ${nha(gian(hero, `Ảnh cưới của ${n.first} và ${n.second}`))}
            </div>
            <span class="thd-tia" aria-hidden="true"></span>
            ${chim('r1')}${chim('r2')}${chim('r3')}
            <button type="button" class="thd-cham" aria-label="Chạm để mở thiệp"><span aria-hidden="true">Chạm để mở cửa</span></button>
          </div>
          <footer class="thd-chan">
            <p class="thd-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="thd-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'thd-buoi')}
            <div class="thd-hai-nut">
              <button type="button" class="thd-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="thd-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        moCua(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: đã bước vào lòng nhà thờ ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="thd-trong-nha" aria-hidden="true"><i></i>${chim('b1')}${chim('b2')}</div>
        <div class="thd-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="thd-dau-khung">${gian(hero, `Ảnh cưới của ${n.first} và ${n.second}`)}</div>
          <div class="thd-dau-chu">
            <p class="thd-vai thd-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="thd-doi thd-r r-viet" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="thd-lich-dau thd-r r-len"><span>${o(chu, 'thu')}</span>${o(chu, 'so', 'b')}<span>${o(chu, 'thang')}<br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="thd-am thd-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'thd-noi-dau thd-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="thd-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.thd-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['#ffffff', '#fffaf0', '#bcd6ef', '#f4e2ae'], count: 11, size: 1.05 });
        reveal(ctx, '.theme-thanh-duong .sh-scene .thd-r', { step: 100 });
        perform(ctx, '.theme-thanh-duong', { colors: SANG });
        doiChim(ctx, thaChim, SANG);
        tamDung(ctx);
        // chờ mọi cảnh gắn xong rồi mới nối cửa sổ, chuông và nến
        setTimeout(() => { kinhSong(ctx); cungDu(ctx); }, 0);
        hoverFx(ctx, '.theme-thanh-duong .sh-scene .thd-ngach', { tilt: 4 });
      },
    },

    /* ===== 3. Lời mời và hai họ: chữ khắc thẳng trên tường đá ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        <div class="thd-khoi">
          <div class="thd-nhan-cuoi thd-r r-xoay">${hinh('nhan')}</div>
          ${cauKinhThanh(t)}
          <p class="thd-kinh thd-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          ${tieuDe(t.ceremony)}
          <p class="thd-cap thd-r r-viet"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="thd-ngay-lon thd-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="thd-am thd-r r-len">${am}</p>` : ''}
          <p class="thd-loi thd-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          ${families.length ? html`<div class="thd-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu: đôi cửa kính ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        <div class="thd-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: giờ lễ đặt giữa vòng kính, nối nhau bằng chỉ vàng ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        <div class="thd-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="thd-buoi-le" data-ev="${i}">
            <article class="thd-le">
              <div class="thd-vong thd-r r-xoay"><p class="thd-gio">${gioCua(e.date) || (p ? `${p.dd}/${p.mm}` : '')}</p></div>
              <div class="thd-le-chu thd-r r-len">
                <h3>${e.title}</h3>
                ${p ? html`<p class="thd-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
                ${e.lunar ? html`<p class="thd-am">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="thd-noi-le">${e.venue}</p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                <p class="thd-lien">
                  ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </div>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch là một ô cửa kính, ngày cưới là ô vàng toả sáng ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="thd-lich thd-r r-mo">
          ${hoaHong(null, 'thd-lich-hong')}
          ${calendar(ctx)}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="thd-dem">
          <p class="thd-r r-len">Cùng đếm ngược đến ngày vui</p>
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
        <div class="thd-tam k${i % 3} thd-r ${i % 3 === 0 ? 'r-mo' : i % 2 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 0
    ? html`${kanh(src, `Ảnh cưới ${i + 1}`)}<span class="thd-vet" aria-hidden="true"></span>`
    : i % 3 === 1
      ? nha(html`<img class="thd-anh" src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy">`, { mo: true, chuong: false })
      : html`<figure class="thd-vien"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>${hinh('goc', 'thd-tam-goc')}`}
        </div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự: dưới quả chuông ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="thd-thap">
          <button type="button" aria-label="Chạm để rung chuông">
            <span class="thd-song" aria-hidden="true"></span>
            <span class="thd-chuong-lon" aria-hidden="true"></span>
            <span class="thd-keo-chu">Chạm để rung chuông</span>
          </button>
        </div>
        <div class="thd-khan">
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới: hai ngách tường ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts thd-ds-qua">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="thd-ngach thd-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('nhan', 'thd-qua-nhan')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="thd-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="thd-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p>${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="thd-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`,
    },

    /* ===== 10. Sổ lời chúc: giá nến ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        <div class="thd-nen thd-r r-len">
          <div>${Array.from({ length: 7 }, (_, i) => html`<button type="button" aria-pressed="false" aria-label="Thắp ngọn nến thứ ${i + 1}"><i aria-hidden="true"></i></button>`)}</div>
          <p role="status">Chạm vào nến để thắp một lời cầu chúc.</p>
        </div>
        <div class="thd-khan">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        ${wishList(ctx)}`,
    },

    /* ===== 11. Lời cảm ơn: cửa sổ hoa hồng ghép đủ ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${hinh('kinh', 'thd-ben trai')}${hinh('kinh', 'thd-ben phai')}
        ${hoaHong([chuDau(n.first), chuDau(n.second)], 'thd-lon')}
        ${tieuDe('Lời cảm ơn')}
        <div class="thd-ket${thanks ? '' : ' khong-anh'}">
          ${thanks ? html`<div class="thd-cuoi thd-r r-mo">${kanh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`)}</div>` : ''}
          <div class="thd-ket-chu">
            <p class="thd-loi thd-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
            <p class="thd-doi thd-ky thd-r r-viet" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="thd-ngay-ket">${ngayDu(parts(date))}</p>
            ${hinh('day', 'thd-ket-day')}
          </div>
        </div>`;
      },
    },
  ],
});

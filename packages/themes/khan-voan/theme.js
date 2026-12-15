// Mẫu "Khăn Voan": hai tấm voan viền ren khép trước ảnh cưới.
//   Bìa: voan rủ kín màn, chuỗi ngọc ở trên, tấm thiệp vòm viền ren đặt phía trước.
//   Mở thiệp (khoảng 1,7 giây): tấm thiệp nhấc đi, voan lượn sóng vén sang hai bên, ảnh cưới hiện tràn màn,
//   ánh sáng loé và cánh hồng bung ra. Có nút "Xem thiệp ngay"; bản nhẹ mở ngay, voan là ảnh tĩnh.
//   Sau bìa: ảnh cưới và tên, lời mời, chú rể và cô dâu, thời gian và địa điểm, lịch, album,
//   xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn. Các phần nối nhau bằng viền ren.
// voan.js vẽ voan bằng WebGL2; trang-tri/ chứa ảnh voan tĩnh, dải ren, hoa, ngọc trai.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một chỗ).
import { defineTheme, html, raw, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, mapUrl, qrUrl, parts, fmt, reveal, bindContextLoss, burst, hoverFx, perform, dragOpen, parallax } from '@sayhello/engine';
import { dungVoan } from './voan.js';

const MO_MS = 1700; // thời lượng cảnh vén voan trước khi vào thiệp

/* ---------- Chữ ---------- */
const doDai = s => [...String(s).normalize('NFC')].length;
const ngayDu = p => p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '';
// Chữ cái đầu của tên gọi (chữ cuối cùng trong tên): "Nhật Minh" -> M
const chuDau = s => [...(String(s).normalize('NFC').trim().split(/\s+/).pop() || '')][0]?.toLocaleUpperCase('vi') || '';

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
// Ô ghi riêng được ưu tiên; ô thiếu lấy ảnh chưa dùng trong album; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = ctx.data.images || {};
  const dung = new Set();
  const o = {};
  for (const ten of ['hero', 'groom', 'bride', 'thanks']) {
    const src = rieng[ten] ? ctx.img(ten, 0) : '';
    o[ten] = src && !dung.has(src) ? src : '';
    if (o[ten]) dung.add(o[ten]);
  }
  const con = [...new Set(ctx.album)].filter(src => !dung.has(src));
  if (!o.hero) o.hero = con.shift() || '';
  // Chú rể và cô dâu cùng có ảnh hoặc cùng không, để hai bên cân nhau
  const thieu = ['groom', 'bride'].filter(ten => !o[ten]);
  if (con.length >= thieu.length) for (const ten of thieu) o[ten] = con.shift() || '';
  if (!o.thanks && con.length > 1) o.thanks = con.pop();
  const tamAnh = [...(con)];
  const xen = tamAnh.splice(0, Math.min(3, Math.floor(tamAnh.length / 2))); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { ...o, xen, album: tamAnh };
}

/* ---------- Hai người và gia đình ---------- */
const thuTu = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];

// Gia đình theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = f => String(f.side || '').normalize('NFC');
  if (ctx.families.some(f => /trai|gái/i.test(ben(f)))) return ctx.families.find(f => (vai === 'groom' ? /trai/i : /gái/i).test(ben(f))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}
const boDanhXung = s => String(s || '').replace(/^(ông|bà)\s+/i, '').trim();

/* ---------- Khung thiệp viền ren (SVG dựng sẵn, chỉ gồm số do mã này sinh) ---------- */
// Vòm: đỉnh là nửa elip cao `vom`, chân bo góc. Trả về các điểm của đường bao thụt vào `t`
function duongVom(w, h, vom, t) {
  const p = [], r = Math.max(2, 22 - t), L = t, R = w - t, D = h - t;
  p.push([L, D - r]);
  for (let i = 0; i <= 12; i++) p.push([L, D - r - (D - r - vom) * i / 12]);
  for (let i = 0; i <= 90; i++) { const a = Math.PI + Math.PI * i / 90; p.push([w / 2 + Math.cos(a) * (w / 2 - t), vom + Math.sin(a) * (vom - t)]); }
  for (let i = 0; i <= 12; i++) p.push([R, vom + (D - r - vom) * i / 12]);
  for (let i = 1; i <= 8; i++) { const a = Math.PI / 2 * i / 8; p.push([R - r + Math.cos(a) * r, D - r + Math.sin(a) * r]); }
  for (let i = 0; i <= 12; i++) p.push([R - r - (R - L - 2 * r) * i / 12, D]);
  for (let i = 1; i <= 8; i++) { const a = Math.PI / 2 + Math.PI / 2 * i / 8; p.push([L + r + Math.cos(a) * r, D - r + Math.sin(a) * r]); }
  return p;
}
const so = n => +n.toFixed(1);
const veDuong = p => `M${p.map(([x, y]) => `${so(x)} ${so(y)}`).join('L')}Z`;
// Rải điểm cách đều dọc đường bao
function rai(p, buoc) {
  const kin = [...p, p[0]];
  const dai = kin.slice(1).map((q, i) => Math.hypot(q[0] - kin[i][0], q[1] - kin[i][1]));
  const tong = dai.reduce((a, b) => a + b, 0), n = Math.round(tong / buoc), ra = [];
  let i = 0, truoc = 0;
  for (let k = 0; k < n; k++) {
    const d = k * tong / n;
    while (truoc + dai[i] < d) truoc += dai[i++];
    const f = dai[i] ? (d - truoc) / dai[i] : 0, [a, b] = [kin[i], kin[i + 1]];
    ra.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, goc: Math.atan2(b[1] - a[1], b[0] - a[0]) });
  }
  return ra;
}
const hatNgoc = (x, y, r) => `<circle cx="${so(x)}" cy="${so(y)}" r="${r}" class="kv-h"/><circle cx="${so(x - r * .3)}" cy="${so(y - r * .35)}" r="${so(r * .38)}" class="kv-h2"/>`;
function khungRen(w, h, vom, lop) {
  const vien = rai(duongVom(w, h, vom, 9), 15);
  const vo = vien.map(({ x, y }) => `<circle cx="${so(x)}" cy="${so(y)}" r="8.6"/>`).join('');
  const lo = vien.map(({ x, y, goc }) => {
    const nx = Math.sin(goc), ny = -Math.cos(goc); // hướng ra ngoài
    const mat = [-.9, 0, .9].map(a => `<circle cx="${so(x + (nx * Math.cos(a) - ny * Math.sin(a)) * 5)}" cy="${so(y + (ny * Math.cos(a) + nx * Math.sin(a)) * 5)}" r="1"/>`).join('');
    return `<circle cx="${so(x + nx * 1.2)}" cy="${so(y + ny * 1.2)}" r="2.1"/>${mat}`;
  }).join('');
  const ngoc = rai(duongVom(w, h, vom, 17.5), 11).filter(q => q.y < vom * .72).map(q => hatNgoc(q.x, q.y, 2.3)).join('');
  return `<svg class="kv-khung ${lop}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
<g class="kv-ren-v">${vo}</g><path class="kv-giay" d="${veDuong(duongVom(w, h, vom, 10))}"/><g class="kv-lo">${lo}</g>
<path class="kv-chi" d="${veDuong(duongVom(w, h, vom, 17.5))}"/><path class="kv-chi kv-manh" d="${veDuong(duongVom(w, h, vom, 22.5))}"/>${ngoc}</svg>`;
}
const KHUNG_DOC = khungRen(300, 560, 128, 'kv-doc-khung');
const KHUNG_NGANG = khungRen(620, 690, 215, 'kv-ngang-khung');

// Vòng ngọc quanh hai chữ cái đầu
const VONG_NGOC = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="40" class="kv-chi"/>${Array.from({ length: 34 }, (_, i) => hatNgoc(50 + Math.cos(i / 34 * Math.PI * 2) * 46, 50 + Math.sin(i / 34 * Math.PI * 2) * 46, 3.3)).join('')}</svg>`;
const monogram = (n, lop = '') => html`
  <span class="kv-mono ${lop}" aria-hidden="true">${raw(VONG_NGOC)}<span><b>${chuDau(n.first)}</b><i>&amp;</i><b>${chuDau(n.second)}</b></span></span>`;

/* ---------- Bìa và màn đầu ---------- */
// Ngày, giờ và nơi của một buổi lễ như ghi trên bìa
function chuBuoi(ctx, buoi) {
  const when = buoi?.date || ctx.date;
  const noi = String(buoi?.venue || '').trim();
  const tp = ctx.city.trim();
  const kemTp = tp && !noi.toLocaleLowerCase('vi').includes(tp.toLocaleLowerCase('vi'));
  const coGio = /T\d{2}/.test(buoi?.date || '');
  const p = parts(when);
  return {
    thu: p?.weekday || '',
    so: fmt.dots(when),
    gio: ctx.announce && buoi?.title === ctx.texts.ceremony ? (coGio ? `Lúc ${fmt.time(buoi.date)}` : '')
      : coGio ? `${buoi.title || ctx.texts.ceremony} lúc ${fmt.time(buoi.date)}` : (buoi?.title || ''),
    noi: [noi, kemTp ? tp : ''].filter(Boolean).join(', '),
  };
}

// Thuộc tính chung để trình duyệt đổi ngày giờ theo nhóm khách
const duLieuBuoi = ctx => html`data-chinh="${Math.max(0, ctx.events.indexOf(ctx.main))}" data-buoi="${JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)))}"`;

// Khách theo nhóm không được mời buổi chính: ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  const khoi = root.querySelector('[data-buoi]');
  if (!khoi || !moi.length || moi.includes(+khoi.dataset.chinh)) return;
  const ds = JSON.parse(khoi.dataset.buoi || '[]');
  const chu = ds[moi.find(i => ds[i])];
  if (!chu) return;
  khoi.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

const tenDoi = n => html`<span class="kv-n">${n.first}</span> <i>&amp;</i> <span class="kv-n">${n.second}</span>`;
// --dai: độ dài tên dài nhất, --tong: cả hai tên; CSS thu chữ theo hai số này
const coChu = n => {
  const a = doDai(n.first), b = doDai(n.second);
  return { style: `--dai:${Math.max(10, Math.min(Math.max(a, b), 22))};--tong:${Math.max(20, Math.min(a + b + 3, 44))}`, lop: `${Math.max(a, b) > 16 ? ' kv-dai' : ''}${a + b > 24 ? ' kv-xuong' : ''}` };
};

/* ---------- Cánh hồng và đốm sáng bung ra khi voan mở ---------- */
function bungHoa(noi) {
  const rnd = (i, k) => ((i * k) % 101) / 101;
  const m = Math.min(innerWidth, 900);
  for (let i = 0; i < 64; i++) {
    const canh = i < 38, el = document.createElement('i');
    const goc = i * 2.39996, xa = m * (.22 + rnd(i + 3, 37) * .62);
    el.className = canh ? `kv-canh c${i % 3 + 1}` : 'kv-dom';
    el.style.cssText = `--x:${Math.round(Math.cos(goc) * xa)}px;--y:${Math.round(Math.sin(goc) * xa * 1.15 - m * .1)}px;`
      + `--co:${Math.round(canh ? 16 + rnd(i + 5, 53) * 28 : 4 + rnd(i + 5, 53) * 9)}px;--xoay:${Math.round((rnd(i + 7, 61) - .5) * 900)}deg;`
      + `--tre:${Math.round(520 + rnd(i + 9, 29) * 330)}ms;--lau:${Math.round(900 + rnd(i + 11, 43) * 700)}ms`;
    noi.append(el);
  }
}

// Cảnh bìa: voan động (nếu máy dựng được) và trình tự mở
function gioiThieu(el, ctx) {
  const bia = el.querySelector('.kv-bia');
  const nenVai = bia.querySelector('.kv-man-lop');
  let voan = null, canvas = null, vong = 0, hen = 0, mocMo = 0, khung = 0, doi = 0, truoc = 0, cham = 0;
  const bien = ten => getComputedStyle(bia).getPropertyValue(ten).trim();
  const mau = () => ({ sang: bien('--kv-voan-sang') || '#fffaf6', toi: bien('--kv-voan-toi') || '#e9c3c0', hong: bien('--kv-voan-hong') || '#f2cfc8' });

  const huy = () => {
    cancelAnimationFrame(vong); vong = 0;
    voan?.huy(); voan = null; canvas?.remove(); canvas = null;
    bia.classList.remove('co-vai');
  };
  const doCo = () => voan?.co(bia.clientWidth, bia.clientHeight, Math.min(devicePixelRatio || 1, 2));
  const buoc = now => {
    if (!voan) return;
    if (ctx.reduced) return huy();
    vong = requestAnimationFrame(buoc);
    // đứng yên thì vẽ thưa cho đỡ tốn pin
    // máy quá chậm (dưới khoảng 18 khung/giây trong vài khung đầu): bỏ voan động, giữ voan ảnh
    if (khung < 16) { if (truoc && now - truoc > 55) cham++; truoc = now; if (khung === 15 && cham > 5) return huy(); }
    if (!mocMo && (khung++ % 2 || document.hidden)) return;
    const mo = mocMo ? Math.min(1, Math.max(0, (now - mocMo - 140) / (MO_MS - 220))) : 0;
    voan.ve(now / 1000, mo);
    bia.classList.add('co-vai');
  };
  const dung = () => {
    if (voan || ctx.reduced || ctx.opened) return;
    try {
      canvas = document.createElement('canvas');
      canvas.className = 'kv-vai'; canvas.setAttribute('aria-hidden', 'true');
      voan = dungVoan(canvas, mau());
      if (!voan) { canvas = null; return; }
      nenVai.after(canvas);
      bindContextLoss(canvas, huy);
      doCo();
      vong = requestAnimationFrame(buoc);
    } catch (e) { console.warn('[khan-voan] voan động:', e); huy(); }
  };
  // Dựng sau khi bìa đã vẽ xong
  requestAnimationFrame(() => setTimeout(dung, 30));
  const doiCo = () => { clearTimeout(doi); doi = setTimeout(doCo, 180); };
  addEventListener('resize', doiCo);
  ctx.on('topic', () => voan?.mau(mau()));

  // Bấm nút, bấm điểm nhấn (chữ cái đầu trong vòng ngọc) hay bấm lên thiệp đều mở; hạt bung ra từ đúng chỗ bấm
  const moThiep = (e, goc) => {
    if (bia.classList.contains('dang-mo')) return;
    const bam = goc || e.currentTarget;
    const r = bam.getBoundingClientRect();
    const phim = !e.detail && !e.clientX;
    burst(ctx, phim ? r.left + r.width / 2 : e.clientX, phim ? r.top + r.height / 2 : e.clientY, { colors: ['#f5ddd8', '#fffaf7', '#e6b9b4', '#cdab74'], count: 16, size: 10, spread: 130 });
    if (!bam.classList.contains('kv-the')) {
      bam.classList.add('kv-bam');
      setTimeout(() => bam.classList.remove('kv-bam'), 520);
    }
    if (ctx.reduced) return ctx.open();
    mocMo = performance.now();
    bia.classList.add('dang-mo');
    bungHoa(bia.querySelector('.kv-bung'));
    hen = setTimeout(() => ctx.open(), MO_MS);
  };
  const nutMo = el.querySelector('[data-open]');
  const diem = el.querySelector('.kv-diem');
  nutMo?.addEventListener('click', e => moThiep(e));
  diem?.addEventListener('click', e => moThiep(e));
  diem?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moThiep({ detail: 0, clientX: 0 }, diem); } });
  // bấm vào mặt thiệp (ngoài nút và điểm nhấn) cũng mở
  el.querySelector('.kv-the')?.addEventListener('click', e => { if (!e.target.closest('button, a, .kv-diem')) moThiep(e); });
  hoverFx(ctx, el.querySelectorAll('.kv-the'), { tilt: 3.2 });
  hoverFx(ctx, el.querySelectorAll('.kv-diem'), { tilt: 10 });
  el.querySelector('[data-skip]')?.addEventListener('click', () => ctx.open());
  ctx.on('open', () => {
    clearTimeout(hen);
    removeEventListener('resize', doiCo);
    setTimeout(huy, 620); // giữ voan tới khi bìa mờ hẳn
  });
}

// Ảnh lớn trôi chậm hơn chữ khi cuộn (chỉ transform; bản nhẹ không chạy)
function troiCham(ctx) {
  if (ctx.reduced) return;
  const ds = [...document.querySelectorAll('.theme-khan-voan .sh-scene [data-cham]')];
  let cho = 0;
  const ve = () => {
    cho = 0;
    const cao = innerHeight;
    for (const o of ds) {
      const anh = o.querySelector('img');
      if (!anh) continue;
      if (ctx.reduced) { anh.style.transform = ''; continue; }
      const r = o.getBoundingClientRect();
      if (r.bottom < -60 || r.top > cao + 60) continue;
      // lệch tâm so với màn hình, trong khoảng -1..1
      const lech = o.dataset.cham === 'dau' ? Math.min(1, Math.max(0, -r.top / r.height)) : Math.max(-1, Math.min(1, (r.top + r.height / 2 - cao / 2) / (cao / 2 + r.height / 2)));
      const ngang = matchMedia('(min-aspect-ratio: 1/1)').matches;
      const px = o.dataset.cham === 'dau' ? lech * r.height * (ngang ? .04 : .16) : -lech * r.height * .055;
      anh.style.transform = `translate3d(0, ${px.toFixed(1)}px, 0)`;
    }
  };
  const goi = () => { cho ||= requestAnimationFrame(ve); };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi);
  ctx.on('motion', goi);
  ctx.on('open', goi);
}

/* ---------- Mảnh ghép của các phần ---------- */
const tieuDe = chu => html`<h2 class="kv-troi x-viet">${chu}</h2><i class="kv-nut-ngoc kv-troi x-phong" aria-hidden="true"></i>`;
const hoaGoc = lop => html`<i class="kv-hoa-goc ${lop} kv-troi x-hoa" aria-hidden="true"></i>`;
const haiRem = lop => html`<i class="kv-rem t ${lop}" aria-hidden="true"></i><i class="kv-rem p ${lop}" aria-hidden="true"></i>`;

// Ảnh trong khung; hai vạt voan che ảnh rồi vén ra mỗi lần lướt tới
const khungAnh = (src, alt, lop) => html`
  <figure class="kv-anh ${lop} kv-troi x-ven">
    <span class="kv-anh-trong" data-cham><img src="${src}" alt="${alt}" loading="lazy"></span>
    <i class="kv-che t" aria-hidden="true"></i><i class="kv-che p" aria-hidden="true"></i>
  </figure>`;

function nguoi(ctx, vai, src, i) {
  const chuRe = vai === 'groom';
  const d = ctx.data[vai] || {};
  const ten = d.full || d.short;
  const nha = giaDinh(ctx, vai);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const con = [cha ? `ông ${cha}` : '', me ? `bà ${me}` : ''].filter(Boolean);
  const nhan = chuRe ? ctx.texts.groomTitle : ctx.texts.brideTitle;
  return html`
  <article class="kv-nguoi ${chuRe ? 'kv-trai' : 'kv-gai'}">
    <div class="kv-vom">
      ${src ? khungAnh(src, `${nhan} ${ten}`, 'kv-anh-vom') : html`<span class="kv-trong kv-troi x-phong" aria-hidden="true"><b>${chuDau(d.short)}</b></span>`}
      <i class="kv-canh-hoa kv-troi x-hoa" aria-hidden="true"></i>
    </div>
    <div class="kv-giai kv-troi ${i % 2 ? 'x-phai' : 'x-trai'}">
      <h2>${nhan}</h2>
      <p class="kv-ho-ten">${ten}</p>
      ${con.length ? html`<p class="kv-con">${con.map((x, k) => html`<span>${k ? 'và' : 'Con của'} ${x}</span> `)}</p>` : ''}
      ${nha?.address ? html`<p class="kv-que">${br(nha.address)}</p>` : ''}
    </div>
  </article>`;
}

const bang = (id, name, themeColor, swatch, [ngoc, nga, phan, hong, dam, muc, vang, nau, sang, toi, anh]) => ({
  id, name, swatch, themeColor,
  vars: {
    '--kv-ngoc': ngoc, '--kv-nga': nga, '--kv-phan': phan, '--kv-hong': hong, '--kv-dam': dam, '--kv-muc': muc,
    '--kv-vang': vang, '--kv-nau': nau, '--kv-voan-sang': sang, '--kv-voan-toi': toi, '--kv-voan-hong': anh,
  },
});

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  touch: { shape: 'tim', colors: ['#d98a94', '#f3c6c6', '#c9a04e'] },
  id: 'khan-voan',
  name: 'Khăn Voan',
  version: '2.0.0',
  tier: 'signature',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#e9c4c0',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  tagline: 'Voan ren khép trước ảnh cưới, lượn sóng vén sang hai bên khi mở thiệp.',
  gateMs: 540,
  moment: {
    id: 'ven-voan',
    verb: 'lift',
    verbLabel: 'Vén voan cưới',
    trigger: 'click',
    durationMs: MO_MS,
    easing: 'cubic-bezier(.65, 0, .35, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh hai người, hiện sau khi vén voan' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 12 },
    },
  },
  // ngọc, ngà, phấn, hồng đất nhạt, màu đậm, mực, champagne, chữ champagne, voan sáng, voan bóng, voan ánh
  palettes: [
    bang('ngoc-trai', 'Ngọc trai hồng', '#e9c4c0', ['#fffaf7', '#f4dcd7', '#8f4c57'], ['#fffaf7', '#fbf0ea', '#f5ddd8', '#e6b9b4', '#8f4c57', '#5b383f', '#cdab74', '#7d5a29', '#fffaf7', '#e7bfbd', '#f3cec7']),
    bang('hong-dat', 'Hồng đất', '#e3bba7', ['#fdf8f3', '#efd6c6', '#8c4a37'], ['#fdf8f3', '#f8ede3', '#f0dace', '#ddaf9a', '#8c4a37', '#503328', '#c9a46c', '#76511f', '#fff8f1', '#e0bba8', '#eecab5']),
    bang('sam-panh', 'Sâm panh', '#decaa6', ['#fdfaf4', '#ecdfc4', '#7c5f33'], ['#fdfaf4', '#f7f0e3', '#eee2ca', '#d8c097', '#7c5f33', '#463927', '#c5a15c', '#6d5222', '#fffbf2', '#dac7a3', '#eddcc0']),
  ],
  defaults: {
    texts: {
      kinhMoi: 'Trân trọng kính mời',
      toiDu: 'tới dự lễ thành hôn của',
      open: 'Mở thiệp',
      skip: 'Xem thiệp ngay',
      ceremony: 'Lễ thành hôn',
      groomTitle: 'Chú rể',
      brideTitle: 'Cô dâu',
      eventsTitle: 'Thời gian và địa điểm',
      calendarTitle: 'Cùng đếm ngược',
      albumTitle: 'Album ảnh cưới',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpLead: 'Quý khách vui lòng xác nhận để chúng tôi đón tiếp được chu đáo.',
      rsvpSubmit: 'Gửi xác nhận',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      thanksTitle: 'Lời cảm ơn',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      kinhMoi: 'Trân trọng báo tin tới',
      toiDu: 'lễ thành hôn của',
    },
    drop: ['thoi-gian', 'lich'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      toiDu: 'tới dự lễ ăn hỏi của',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      kinhMoi: 'Trân trọng cảm ơn',
      toiDu: 'đã chung vui trong ngày cưới của',
      dauTrang: 'Thiệp cảm ơn',
    },
    drop: ['thoi-gian', 'lich'],
  },

  scenes: [
    /* ===== 1. Bìa: voan còn khép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, main, texts: t } = ctx;
        const { hero } = chiaAnh(ctx);
        const chu = chuBuoi(ctx, main);
        const co = coChu(n);
        return html`
        <div class="kv-bia${co.lop}" style="${co.style}" ${duLieuBuoi(ctx)}>
          <div class="kv-phong" aria-hidden="true">${hero ? html`<img src="${hero}" alt="" fetchpriority="high">` : ''}<i></i></div>
          <div class="kv-man-lop" aria-hidden="true"><i class="kv-man t"></i><i class="kv-man p"></i></div>
          <i class="kv-ngoc" aria-hidden="true"></i>
          <div class="kv-the">
            ${raw(KHUNG_DOC)}${raw(KHUNG_NGANG)}
            <div class="kv-the-trong">
              <span class="kv-diem" role="button" tabindex="0" aria-label="${t.open}">${monogram(n)}</span>
              <p class="kv-moi">${t.kinhMoi} <b>${ctx.guest('Quý khách')}</b> <span>${t.toiDu}</span></p>
              <p class="kv-ten">${tenDoi(n)}</p>
              <p class="kv-ngay"><span data-o="thu">${chu.thu}</span> <b data-o="so">${chu.so}</b></p>
              <p class="kv-buoi"><span data-o="gio">${chu.gio}</span> <span data-o="noi">${chu.noi}</span></p>
              <button type="button" class="kv-nut kv-mo" data-open data-ritual>${t.open}</button>
            </div>
            <i class="kv-cum t" aria-hidden="true"></i><i class="kv-cum d" aria-hidden="true"></i>
          </div>
          <button type="button" class="kv-boqua" data-skip>${t.skip}</button>
          <i class="kv-chop" aria-hidden="true"></i>
          <div class="kv-bung" aria-hidden="true"></div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        gioiThieu(el, ctx);
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.kv-the', direction: 'up' });
      },
    },

    /* ===== 2. Thiệp đã mở: ảnh cưới tràn màn, tên và ngày ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { names: n, main, texts: t } = ctx;
        const { hero } = chiaAnh(ctx);
        const chu = chuBuoi(ctx, main);
        const co = coChu(n);
        return html`
        <div class="kv-dau${co.lop}${hero ? '' : ' kv-khong-anh'}" style="${co.style}" ${duLieuBuoi(ctx)}>
          <div class="kv-dau-khung" data-cham="dau">
            ${hero ? html`<img src="${hero}" alt="Ảnh cưới của ${n.first} và ${n.second}" fetchpriority="high">` : monogram(n, 'kv-mono-lon')}
          </div>
          ${haiRem('kv-rem-dau')}
          <i class="kv-ngoc" aria-hidden="true"></i>
          <div class="kv-dau-chu">
            <i class="kv-canh-hoa kv-troi x-hoa" aria-hidden="true"></i>
            <p class="kv-nhan kv-troi">${t.dauTrang || t.ceremony}</p>
            <h1 class="kv-ten kv-troi x-viet">${tenDoi(n)}</h1>
            <p class="kv-ngay kv-troi x-phong"><span data-o="thu">${chu.thu}</span> <b data-o="so">${chu.so}</b></p>
            <p class="kv-buoi kv-troi"><span data-o="gio">${chu.gio}</span> <span data-o="noi">${chu.noi}</span></p>
            ${!ctx.has('rsvp') ? '' : html`<p class="kv-troi"><a class="kv-nut" href="#xac-nhan">${t.rsvpTitle}</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.kv-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        ambient(ctx, { shape: 'canh', colors: ['var(--kv-phan)'], direction: 'down', count: 10 });
        reveal(ctx, '.theme-khan-voan .sh-scene .kv-troi', { step: 70 });
        perform(ctx, '.theme-khan-voan', { colors: ['#d98a94', '#f3c6c6', '#c9a04e', '#fffaf7'] });
        troiCham(ctx);
      },
    },

    /* ===== 3. Lời mời ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['when'],
      render: ctx => {
        const { main, date, families, names: n, texts: t } = ctx;
        const when = main?.date || date;
        const p = parts(when);
        const am = String(main?.lunar || ctx.events.find(e => e.lunar)?.lunar || '').trim();
        return html`
        ${hoaGoc('t')}${hoaGoc('p')}
        <div class="kv-khoi">
          ${tieuDe(t.ceremony)}
          <p class="kv-loi kv-troi">${ctx.announce || ctx.kind === 'cam-on' ? html`${t.kinhMoi} ${ctx.guest('Quý khách')} ${t.toiDu}` : html`Trân trọng kính mời ${ctx.guest('Quý khách')} đến chung vui cùng ${families.length ? 'hai gia đình chúng tôi' : 'chúng tôi'} trong ngày trọng đại của`}</p>
          <p class="kv-ten-day">
            <span class="kv-troi x-trai">${n.firstFull}</span>
            <i class="kv-troi x-phong">&amp;</i>
            <span class="kv-troi x-phai">${n.secondFull}</span>
          </p>
          ${p ? html`
          <div class="kv-to-lich">
            <p class="kv-troi x-trai">${p.weekday}</p>
            <p class="kv-to-so kv-troi x-phong"><b>${p.d}</b></p>
            <p class="kv-troi x-phai">Tháng ${p.mo}<br>${p.y}</p>
          </div>
          <p class="kv-am kv-troi">${/T\d{2}/.test(when) ? `Vào lúc ${fmt.time(when)}` : ''}${am ? html`<span>${am}</span>` : ''}</p>` : ''}
          <p class="kv-loi kv-nho kv-troi">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình chúng tôi' : 'chúng tôi'}.`}</p>
        </div>`;
      },
    },

    canhAnh(0),

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`${thuTu(ctx).map((vai, i) => nguoi(ctx, vai, anh[vai], i))}`;
      },
    },

    canhAnh(1),

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const duong = e => ctx.places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');
        return html`
        <i class="kv-chuoi" aria-hidden="true"></i>
        ${tieuDe(ctx.texts.eventsTitle)}
        ${ctx.events.length ? html`
        <div class="kv-cac-le">
          ${ctx.events.map((e, i) => {
            const p = parts(e.date);
            return html`
            <article class="kv-le kv-troi ${i % 2 ? 'x-phai' : 'x-trai'}" data-ev="${i}">
              <h3>${e.title}</h3>
              <p class="kv-gio">${fmt.time(e.date)}</p>
              ${p ? html`<p class="kv-ngay-le"><span>${p.weekday},</span> <span>${p.d} tháng ${p.mo} năm ${p.y}</span></p>` : ''}
              ${e.lunar ? html`<p class="kv-am-le">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="kv-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="kv-lien">
                ${duong(e) ? html`<a class="kv-chinh" href="${duong(e)}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>`;
          })}
        </div>` : html`<p class="kv-loi kv-troi">${ngayDu(parts(ctx.date))}${ctx.city ? ` tại ${ctx.city}` : ''}</p>`}`;
      },
    },

    canhAnh(2),

    /* ===== 6. Lịch tháng và đếm ngược ===== */
    {
      id: 'lich', label: 'Cùng đếm ngược', provides: ['when', 'countdown'],
      render: ctx => html`
        ${hoaGoc('p')}
        <div class="kv-khoi">
          ${tieuDe(ctx.texts.calendarTitle)}
          <div class="kv-troi x-phong">${countdown(ctx, { done: ctx.texts.cdDone })}</div>
          <div class="kv-lich-khung kv-troi x-nghieng">${calendar(ctx, { date: ctx.main?.date || ctx.date })}</div>
        </div>`,
    },

    /* ===== 7. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe(ctx.texts.albumTitle)}
        <div class="kv-xep">${chiaAnh(ctx).album.map((src, i) => khungAnh(src, `Ảnh cưới ${i + 1}`, i % 2 ? 'kv-anh-bau' : 'kv-anh-vom'))}</div>`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${haiRem('kv-rem-nhe')}
        <div class="kv-to kv-troi x-phong">
          <i class="kv-canh-hoa" aria-hidden="true"></i>
          <h2>${ctx.texts.rsvpTitle}</h2>
          <p class="kv-loi">${ctx.texts.rsvpLead}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: ctx.texts.rsvpSubmit, wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ctx => html`
        <i class="kv-chuoi" aria-hidden="true"></i>
        ${tieuDe(ctx.texts.giftTitle)}
        <p class="kv-loi kv-troi">Nếu không tiện đến dự, quý khách có thể gửi lời mừng qua tài khoản dưới đây.</p>
        <div class="accounts kv-cac-tk">
          ${ctx.accounts.map((a, i) => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="kv-tk kv-troi ${i % 2 ? 'x-phai' : 'x-trai'}">
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${qr ? html`<img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="200" height="200" loading="lazy">` : ''}
              ${a.bank ? html`<p class="kv-nh">${a.bank}</p>` : ''}
              ${a.number ? html`<p class="kv-stk">${a.number}</p>` : ''}
              ${a.name ? html`<p>${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
            </article>`;
          })}
        </div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${hoaGoc('t')}
        ${tieuDe(ctx.texts.wishTitle)}
        <div class="kv-so">
          <div class="kv-troi x-trai">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          <div class="kv-troi x-phai">${wishList(ctx)}</div>
        </div>`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, main, date, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="kv-ket${thanks ? '' : ' kv-khong-anh'}">
          ${thanks ? html`<figure class="kv-ket-anh" data-cham><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <i class="kv-rem t kv-rem-ket kv-troi x-rem-t" aria-hidden="true"></i><i class="kv-rem p kv-rem-ket kv-troi x-rem-p" aria-hidden="true"></i>
          <i class="kv-ngoc" aria-hidden="true"></i>
          <div class="kv-loi-cuoi">
            <h2 class="kv-troi x-viet">${ctx.texts.thanksTitle}</h2>
            <p class="kv-loi kv-troi">${ctx.texts.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${ctx.announce || ctx.kind === 'cam-on' ? 'đã chung niềm vui' : 'đã dành thời gian chung vui'} cùng ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
            <p class="kv-ky kv-troi x-phong"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
            <p class="kv-ngay-cuoi kv-troi">${fmt.dots(main?.date || date)}</p>
          </div>
        </div>`;
      },
    },
  ],
});

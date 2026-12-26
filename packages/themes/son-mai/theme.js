// Mẫu "Sơn Mài": thiệp cưới là một bộ tranh sơn mài. Then, vàng thếp, vỏ trứng khảm, chút son.
//   Bìa: tấm sơn còn phủ kín, chỉ lộ một vệt mài. Khách lấy ngón tay hoặc chuột mài thì vàng, vỏ trứng,
//   đôi hạc và tên hai người hiện dần; mài quá 45% thì tự trọn tranh rồi mở. "Mở thiệp" là tay thợ tự mài,
//   "Xem thiệp ngay" mở liền.
//   Mỗi phần là một tấm sơn riêng: tranh đầu (ảnh trong trăng, ngày cưới phải mài), bình phong hai cánh cho
//   hai họ, chân dung đôi tấm so le, hoành phi cho các buổi lễ, album ảnh mài theo cú lướt, phiếu hồi âm
//   khảm vỏ trứng, hộp sơn đựng quà mừng, sổ lời chúc nền son, tranh hạc ở lời cảm ơn.
// Tranh trong art/ vẽ bằng tools/ve.mjs. Bản nhẹ đứng yên, tranh hiện sẵn.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, perform, ambient, parallax, hoverFx, burst, mapUrl, qrUrl, parts } from '@sayhello/engine';
import { taoMai } from './mai.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : ''; };
const VANG = ['#f6d98a', '#fff1c2', '#c9922f', '#f2ead8'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh một chỗ: đầu thiệp, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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
  const tamAnh = [...(kho)];
  const xen = tamAnh.splice(0, Math.min(3, Math.floor(tamAnh.length / 2))); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { hero, groom, bride, thanks, xen, album: tamAnh };
}

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Mảnh dùng chung ---------- */
const art = (ten, cls = '', them = '') => html`<span class="sm-a a-${ten} ${cls}" aria-hidden="true"${them}></span>`;
const troi = k => html` data-troi="${k}"`;
// Mọi khối .sm-r được reveal() của bộ máy diễn lại mỗi lần lướt tới; --thu là thứ tự trễ
const vao = (kieu, thu = 0) => html` data-vao="${kieu}" style="--thu:${thu}"`;
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="sm-tu sm-vang">${w}</span>`);
const haiTen = ({ names: n }) => html`<span class="sm-ten"><span class="t1">${tungTu(n.first)}</span> <i class="va">&amp;</i> <span class="t2">${tungTu(n.second)}</span></span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(12, ...String(t).split(/\s+/).map(doDai)))));
const gocKham = () => html`<span class="sm-goc" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
const dauMuc = (nho, to) => html`
  <header class="sm-dau">
    <p class="nho sm-r"${vao('gian')}>${nho}</p>
    <div class="sm-r"${vao('mai-chu', 1)}><h2><span class="sm-vang">${to}</span></h2></div>
  </header>`;
const vien = () => html`<div class="sm-vien" aria-hidden="true"></div>`;
const khungAnh = (src, alt, cls, them = '') => html`<figure class="sm-anh ${cls}"><div class="long"><img src="${src}" alt="${alt}" loading="lazy">${them}</div></figure>`;

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  return {
    thu: p?.weekday || '',
    cham: p ? `${p.d} . ${p.mo} . ${p.y}` : '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}` : '',
    nam: p ? String(p.y) : '',
    buoi: e?.title || 'Lễ thành hôn',
    gio: gioCua(when),
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);

// Khách theo nhóm không được mời buổi chính: bìa và tranh đầu ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- Lớp sơn đổi theo chủ đề ---------- */
const SON = {
  'then-vang': { mau: '#140b07', anh: 'nen-then' },
  'son-do': { mau: '#64100c', anh: 'nen-son' },
};
const lopSon = ctx => () => SON[ctx.topic] || SON['then-vang'];

/* ---------- Bìa: mài tranh ---------- */
const TAY_THO = 1900, NGAM = 1500, NGHI_THUC = TAY_THO + NGAM;

function bia(el, ctx) {
  const khung = el.querySelector('.sm-bia');
  const cv = el.querySelector('canvas.sm-mai');
  let hen = 0, mai = null, roi = false;
  const vaoThiep = () => { clearTimeout(hen); mai?.huy(); ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
  if (ctx.reduced || !khung || !cv) {
    el.querySelector('[data-open]')?.addEventListener('click', vaoThiep);
    return;
  }
  parallax(ctx, khung);
  let dem = 0;
  const bui = (x, y) => { if (++dem % 9 === 0 && ctx.data.effects !== false) burst(ctx, x, y, { colors: VANG, count: 5, size: 5, spread: 46 }); };
  const tron = () => {
    if (roi) return;
    roi = true;
    mai?.khoa();
    khung.classList.remove('dang-mai');
    khung.classList.add('xong');
    const k = cv.getBoundingClientRect();
    if (ctx.data.effects !== false) burst(ctx, k.left + k.width / 2, k.top + k.height * .56, { colors: VANG, count: 40, size: 9, spread: Math.min(300, k.width * .75) });
    hen = setTimeout(vaoThiep, NGAM);
  };
  mai = taoMai(cv, {
    nen: lopSon(ctx),
    huy: 'hy',
    moi: [[.52, .78, .76, .6, .9, .66], [.08, .86, .17, .77, .34, .8]],
    khiVe: () => khung.classList.add('co-son'),
    khiMai: (x, y) => { khung.classList.add('da-cham'); bui(x, y); },
    khiDu: tron,
  });
  el.querySelector('[data-open]')?.addEventListener('click', () => {
    if (ctx.reduced) return vaoThiep();
    if (roi || khung.classList.contains('dang-mai')) return;
    khung.classList.add('dang-mai', 'da-cham');
    const da = el.querySelector('.sm-da');
    mai.tuDong(TAY_THO, {
      theo: (u, v, x, y) => {
        if (da) { da.style.left = `${(u * 100).toFixed(1)}%`; da.style.top = `${(v * 100).toFixed(1)}%`; }
        bui(x, y);
      },
    }).then(() => { if (!ctx.opened) tron(); });
  });
  ctx.on('topic', () => { if (!ctx.opened && !roi) mai.phuLai(); });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { mai.huy(); khung.classList.add('xong'); } });
  ctx.on('open', () => { clearTimeout(hen); setTimeout(() => mai.huy(), 900); });
}

/* ---------- Mảng sơn nhỏ che ngày cưới: tự mài mỗi lần lướt tới, khách mài tay cũng được ---------- */
function maiNgay(ctx) {
  const o = document.querySelector('.theme-son-mai #thiep .sm-ngay');
  if (!o || ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const cv = document.createElement('canvas');
  cv.className = 'sm-che-ngay';
  cv.setAttribute('aria-hidden', 'true');
  o.append(cv);
  let mai = null, hen = 0, trong = false;
  const xong = () => { clearTimeout(hen); cv.classList.add('sach'); o.classList.add('sang'); };
  const phu = async () => {
    cv.classList.remove('sach');
    o.classList.remove('sang');
    await mai.phuLai();
    if (!trong) return;
    clearTimeout(hen);
    tuMai(700);
  };
  const tuMai = cho => { clearTimeout(hen); hen = setTimeout(() => mai.tuDong(850, { vong: 3 }).then(xong), cho); };
  const dung = () => {
    mai = taoMai(cv, { nen: lopSon(ctx), banKinh: .3, nguong: .42, khiDu: xong, khiMai: () => tuMai(1200) });
    cv.style.touchAction = 'pan-y';
    new IntersectionObserver(ds => {
      const e = ds[ds.length - 1];
      if (e.isIntersecting && e.intersectionRatio >= .6 && !trong) { trong = true; phu(); }
      else if (!e.isIntersecting && trong) { trong = false; clearTimeout(hen); cv.classList.remove('sach'); mai.phuLai(); }
    }, { threshold: [0, .6] }).observe(o);
  };
  ctx.on('open', dung);
  if (ctx.opened) dung();
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { clearTimeout(hen); mai?.huy(); cv.remove(); } });
}

/* ---------- Khi lướt: vàng bắt sáng, ảnh album được mài ra, vật trang trí trôi lệch ---------- */
function anhSang(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const phan = [...document.querySelectorAll('.theme-son-mai .sm-phan')];
  const maiAnh = [...document.querySelectorAll('.theme-son-mai [data-mai]')];
  const vat = [...document.querySelectorAll('.theme-son-mai .sh-scene [data-troi]')].map(x => [x, +x.dataset.troi, x.closest('.sm-phan')]);
  let cho = false, chuotX = null, chuotY = null;
  const ve = () => {
    cho = false;
    if (ctx.reduced) return;
    const H = innerHeight;
    for (const p of phan) {
      const r = p.getBoundingClientRect();
      const trongTam = r.bottom > -60 && r.top < H + 60;
      p.classList.toggle('ngoai', !trongTam);
      if (!trongTam) continue;
      const theoCuon = (H - r.top) / (H + r.height);
      const x = chuotX == null ? theoCuon * 1.5 - .25 : chuotX * .8 + theoCuon * .5 - .15;
      p.style.setProperty('--lx', x.toFixed(3));
      p.style.setProperty('--ly', (chuotY == null ? theoCuon : chuotY).toFixed(3));
    }
    for (const el of maiAnh) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > H + 80) { if (r.top > H) el.style.setProperty('--mai', '0'); continue; }
      // vào từ dưới thì mài dần; tới giữa màn hình là sạch
      const t = Math.max(0, Math.min(1, (H * .94 - r.top) / (H * .56)));
      el.style.setProperty('--mai', t.toFixed(3));
    }
    for (const [el, k, cha] of vat) {
      const r = cha.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) continue;
      el.style.translate = `0 ${((r.top + r.height / 2 - H / 2) * k).toFixed(1)}px`;
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  if (typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => { chuotX = e.clientX / innerWidth; chuotY = e.clientY / innerHeight; goi(); }, { passive: true });
  }
  // Có JS và không phải bản nhẹ mới phủ sơn lên ảnh album
  maiAnh.forEach(el => el.classList.add('cho-mai'));
  ctx.on('open', goi);
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    maiAnh.forEach(el => el.classList.remove('cho-mai'));
    vat.forEach(([el]) => { el.style.translate = ''; });
  });
  goi();
}

/* ---------- Tranh đầu: ảnh trong khuôn trăng, tên, ngày ---------- */
function tranhDau(ctx) {
  const { texts: t, main, events, names: n, date } = ctx;
  const chu = chuBuoi(ctx, main);
  const { hero } = chiaAnh(ctx);
  const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
  const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
  return html`
  <div class="sm-phan sm-mo-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
    <div class="sm-tam nen-son-chinh dau${hero ? '' : ' khong-anh'}">
      ${gocKham()}
      ${hero ? html`
      <div class="dau-trang">
        <div class="sm-r"${vao('moc-trang')}>
          ${khungAnh(hero, `Ảnh cưới của ${n.first} và ${n.second}`, 'trang sm-nghieng')}
        </div>
        <span class="dau-hac" aria-hidden="true"${troi(-0.12)}>${art('hac', 'bay')}</span>
        <span class="dau-sen" aria-hidden="true"${troi(0.05)}>${art('sen')}</span>
      </div>` : ''}
      <div class="dau-chu">
        <p class="nho sm-r"${vao('gian', 1)}>${t.dauTrang || t.ceremony}</p>
        <div class="sm-r"${vao('mai-chu', 2)}><h1 style="--dai:${coTen(ctx)}">${haiTen(ctx)}</h1></div>
        <div class="sm-r"${vao('an-xuong', 3)}>
          <div class="sm-ngay">
            <span class="thu">${o(chu, 'thu')}</span>
            ${o(chu, 'so', 'b')}
            <span class="thang">${o(chu, 'thang')} <span class="gach">·</span> ${o(chu, 'nam')}</span>
          </div>
        </div>
        ${am ? html`<p class="am sm-r"${vao('noi', 4)}>${am}</p>` : ''}
        <p class="noi-chinh sm-r"${vao('noi', 4)}>${ctx.kind === 'cam-on' ? '' : html`${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')} ${o(chu, 'tp')}`}</p>
        <p class="moi sm-r"${vao('noi', 5)}>${t.inviteKicker} <b>${ctx.guest('quý khách')}</b> ${t.inviteLine}</p>
        ${!ctx.has('rsvp') ? '' : html`<p class="sm-r"${vao('noi', 6)}><a class="sm-nut vang" href="#xac-nhan">Xác nhận tham dự</a></p>`}
      </div>
    </div>
  </div>`;
}

/* ---------- Hai họ: bình phong hai cánh ---------- */
const canhPhong = (f, i, mot) => html`
  <article class="canh ${i ? 'phai' : 'trai'}">
    <span class="canh-tranh" aria-hidden="true">${art(i ? 'sen' : 'truc')}</span>
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p><span>Ông</span> <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p><span>Bà</span> <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="que">${br(f.address)}</p>` : ''}
    ${mot ? '' : html`<i class="ban-le" aria-hidden="true"></i>`}
  </article>`;

/* ---------- Chú rể, cô dâu: hai tấm chân dung so le ---------- */
function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="sm-nguoi ${i ? 'sau' : 'truoc'}">
    ${src ? html`
    <div class="nguoi-anh sm-r"${vao(i ? 'xoay-phai' : 'xoay-trai')}>
      ${khungAnh(src, `Ảnh ${nhan.toLowerCase()} ${ten}`, 'kham sm-nghieng')}
      <span class="nguoi-vat" aria-hidden="true"${troi(-0.07)}>${art(i ? 'sen' : 'truc')}</span>
    </div>` : ''}
    <div class="bien sm-r"${vao('noi', 1)}>
      <p class="nho">${nhan}</p>
      <h3><span class="sm-vang">${p.short}</span></h3>
      <p class="ho">${ten}</p>
      ${con ? html`<p class="con">Con của ${con}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ: tấm hoành phi ---------- */
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  return html`
  <div class="buoi${chinh ? ' chinh' : ''}" data-ev="${i}"><article class="hoanh sm-r"${vao(i % 2 ? 'truot-phai' : 'truot-trai', i)}>
    ${p ? html`<div class="moc" aria-hidden="true"><b>${p.d}</b><span>Tháng ${p.mo}</span></div>` : ''}
    <div class="ruot">
      <h3>${e.title}</h3>
      ${gioCua(e.date) ? html`<p class="gio">${gioCua(e.date)}</p>` : ''}
      ${p ? html`<p class="thu">${ngayDu(p)}</p>` : ''}
      ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
      ${e.venue ? html`<p class="noi">${e.venue}</p>` : ''}
      ${e.address ? html`<p class="dc">${br(e.address)}</p>` : ''}
      <p class="lk">
        ${duong ? html`<a class="sm-nut vang" target="_blank" rel="noopener" href="${duong}">Chỉ đường</a>` : ''}
        ${e.gcal ? html`<a class="sm-nut vien" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
      </p>
    </div>
  </article></div>`;
}

/* ---------- Chủ đề: đổi sơn nền, tường, khuôn ảnh đầu (trăng tròn, bát giác, cửa vòm) ---------- */
const chuDe = (id, name, desc, swatch, themeColor, m) => ({
  id, name, desc, swatch, themeColor,
  vars: {
    '--sh-bg': m.tuong, '--sh-surface': m.tam, '--sh-ink': '#f7ecd5', '--sh-muted': '#dcc9a4',
    '--sh-accent': '#ecc66c', '--sh-accent-ink': '#2a1405', '--sh-foil': '#ecc66c',
    '--sh-soft': 'rgba(236, 198, 108, .42)', '--sh-panel': m.tam,
    '--sh-font-display': "'Noto Serif Display', Georgia, serif",
    '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--sm-tam': m.tam, '--sm-son': m.son, '--sm-sau': m.tuong,
  },
});

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  id: 'son-mai',
  name: 'Sơn Mài',
  version: '1.0.0',
  tier: 'signature',
  layout: 'custom',
  voice: 'trang-trong',
  themeColor: '#0a0503',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Noto+Serif+Display:ital,wght@0,500;0,600;1,500&family=Style+Script&display=swap',
  tagline: 'Mài lớp sơn then, đôi hạc vỏ trứng và tên hai người hiện ra trên nền trăng thếp vàng.',
  gateMs: 700,
  moment: {
    id: 'mai-tranh',
    verb: 'rub',
    verbLabel: 'Mài sơn hiện tranh',
    trigger: 'drag',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.22, .8, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'giay', colors: VANG },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '1:1', label: 'Ảnh trong khuôn trăng đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  topics: [
    chuDe('then-vang', 'Then và vàng', 'Sơn then nâu đen, vàng thếp, khuôn ảnh trăng tròn.', ['#140b07', '#d9a94c', '#efe6d2'], '#0a0503', { tuong: '#070302', tam: '#140b07', son: '#7c140e' }),
    chuDe('son-do', 'Son thắm', 'Nền son đỏ trên tường then, khuôn ảnh bát giác.', ['#64100c', '#ecc66c', '#140b07'], '#1c0504', { tuong: '#120403', tam: '#5c0e0a', son: '#2c0705' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui cùng hai gia đình',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành tình cảm cho chúng tôi. Hẹn gặp quý khách trong ngày vui.',
    },
  },
  // Thiệp báo hỷ: cùng bìa và tranh, lời mời đổi thành lời báo tin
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
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành tình cảm cho hai gia đình chúng tôi.',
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
      thanks: 'đã gửi lời chúc và dành tình cảm cho chúng tôi.',
    },
    drop: ['hai-nha', 'thoi-gian'],
  },

  scenes: [
    /* ===== Bìa: tấm sơn chờ mài ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="sm-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <span class="bia-ben trai" aria-hidden="true">${art('truc')}</span>
          <span class="bia-ben phai" aria-hidden="true">${art('truc')}</span>
          <header class="bia-dau">
            <p class="nho">${t.moiCuoi}</p>
            <p class="bia-doi">${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</p>
            <p class="bia-ngay"><span>${o(chu, 'thu')}</span>${o(chu, 'cham', 'b')}</p>
          </header>
          <div class="bia-tam">
            <div class="bia-trong">
              <div class="bia-tranh">
                <h2 style="--dai:${coTen(ctx)}">${haiTen(ctx)}</h2>
                ${hero ? html`<img class="bia-anh" src="${hero}" alt="" fetchpriority="high" decoding="async">` : ''}
                <div class="buc" aria-hidden="true">${['nen', 'hac-1', 'hac-2', 'sen'].map(k => html`<span class="sm-a a-tranh-${k}"></span>`)}</div>
              </div>
              <div class="sm-phu" aria-hidden="true">${art('hy')}</div>
              <canvas class="sm-mai" aria-hidden="true"></canvas>
              <i class="sm-da" aria-hidden="true"></i>
              <i class="sm-loa" aria-hidden="true"></i>
              <p class="goi-y">Mài nhẹ lên mặt sơn</p>
            </div>
            ${gocKham()}
          </div>
          <div class="bia-chan">
            <p class="kinh">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            <p class="bia-noi">${ctx.kind === 'cam-on' ? '' : html`${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')} ${o(chu, 'tp')}`}</p>
            <div class="bia-nut">
              <button type="button" class="sm-nut vang to" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="sm-nut vien" data-skip>Xem thiệp ngay</button>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        bia(el, ctx);
      },
    },

    /* ===== Tranh đầu ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: tranhDau,
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a[href="#xac-nhan"]')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        reveal(ctx, '.theme-son-mai .sh-scene .sm-r', { step: 30 });
        perform(ctx, '.theme-son-mai', { colors: VANG });
        ambient(ctx, { shape: 'canh', colors: VANG, count: 15 });
        hoverFx(ctx, '.theme-son-mai .sm-nghieng', { tilt: 5 });
        anhSang(ctx);
        maiNgay(ctx);
      },
    },

    /* ===== Hai họ ===== */
    {
      id: 'hai-nha', label: 'Hai họ', when: ctx => ctx.families.length > 0,
      render: ctx => {
        const ds = ctx.families.slice(0, 2);
        return html`
        <div class="sm-phan sm-hai-nha">
          ${vien()}
          ${dauMuc('Trân trọng báo tin', 'Hai họ nên duyên')}
          <div class="phong sm-r${ds.length > 1 ? '' : ' mot'}"${vao('mo-phong')}>
            ${ds.map((f, i) => canhPhong(f, i, ds.length < 2))}
            ${ds.length > 1 ? art('hy', 'phong-hy') : ''}
          </div>
          <p class="sm-loi sm-r"${vao('noi', 1)}>${ctx.announce ? html`Hai gia đình xin chia sẻ niềm vui cùng <b>${ctx.guest('quý khách')}</b>.` : html`Sự hiện diện của <b>${ctx.guest('quý khách')}</b> là niềm vinh hạnh của hai gia đình.`}</p>
        </div>`;
      },
    },

    canhAnh(0),

    /* ===== Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`
        <div class="sm-phan sm-hai-nguoi">
          <div class="sm-tam nen-son-phu">
            ${gocKham()}
            ${dauMuc('Hai chúng tôi', thuTu(ctx)[0] === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể')}
            <div class="doi">${thuTu(ctx).map((v, i) => nguoi(ctx, v, anh[v], i))}</div>
          </div>
        </div>`;
      },
    },

    canhAnh(1),

    /* ===== Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => e.mapLink ? mapUrl(e) : places.find(p => !p.mapLink && p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một tấm ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        return html`
        <div class="sm-phan sm-thoi-gian">
          ${vien()}
          ${dauMuc('Ngày lành tháng tốt', 'Thời gian và địa điểm')}
          <div class="tg">
            <div class="tg-lich">
              <div class="la-vang sm-r"${vao('lat')}>${calendar(ctx)}</div>
              <div class="dem sm-r"${vao('noi', 1)}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
            </div>
            <div class="cac-buoi">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</div>
          </div>
        </div>`;
      },
    },

    canhAnh(2),

    /* ===== Album: mỗi khung nhìn một tấm, mài ra theo cú lướt ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="sm-phan sm-album">
        ${vien()}
        ${dauMuc('Kỷ niệm', 'Album ảnh cưới')}
        <div class="cac-tam">${chiaAnh(ctx).album.map((src, i) => {
          const chu = ctx.captions[ctx.album.indexOf(src)];
          return html`
          <div class="tam-anh ${i % 2 ? 'chan' : 'le'}">
            <div class="sm-tam nen-son-chinh">
              ${gocKham()}
              ${khungAnh(src, `Ảnh cưới ${i + 1}`, 'rong', html`<span class="che" data-mai aria-hidden="true"><i></i></span>`)}
              ${chu ? html`<p class="chu-anh sm-r"${vao('noi')}>${chu}</p>` : ''}
            </div>
            <span class="tam-hac" aria-hidden="true"${troi(i % 2 ? -0.03 : -0.14)}>${art(i % 2 ? 'sen' : 'hac')}</span>
          </div>`;
        })}</div>
      </div>`,
    },

    /* ===== Xác nhận tham dự: phiếu khảm vỏ trứng ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="sm-phan sm-hoi-am">
        <div class="trung-khung">
          <div class="to-trung">
            <div class="sm-r"${vao('an-xuong')}>${art('hy', 'huy')}</div>
            <header class="sm-dau"><p class="nho">Hồi âm</p><h2><span>Xác nhận tham dự</span></h2></header>
            <p class="dan sm-r"${vao('noi')}>${ctx.texts.rsvpLead ? br(ctx.texts.rsvpLead) : `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
            ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
        </div>
      </div>`,
    },

    /* ===== Mừng cưới: hộp sơn ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ctx => html`
      <div class="sm-phan sm-mung">
        ${vien()}
        <div class="hop sm-r" aria-hidden="true"${vao('dat-hop')}>${art('hop')}</div>
        ${dauMuc('Quà mừng', 'Mừng cưới')}
        <p class="sm-loi sm-r"${vao('noi')}>${ctx.texts.giftLead}</p>
        <div class="khay-day">${ctx.accounts.map((a, i) => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="khay sm-r"${vao(i % 2 ? 'xoay-phai' : 'xoay-trai', i)}>
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<details class="sh-gift-fold"><summary>Xem mã QR</summary><div data-qr-panel><span class="o-qr"><img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="168" height="168"></span><p role="status" hidden>Chưa tải được mã QR.</p></div></details>` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="ten-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="sm-nut vang" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>
      </div>`,
    },

    /* ===== Sổ lời chúc: nền son ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="sm-phan sm-loi-chuc">
        <div class="sm-tam nen-do">
          ${gocKham()}
          ${dauMuc('Gửi đôi uyên ương', 'Sổ lời chúc')}
          <div class="so">
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
            ${wishList(ctx)}
          </div>
        </div>
      </div>`,
    },

    /* ===== Lời cảm ơn: đôi hạc bay về trước trăng ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="sm-phan sm-cam-on">
          ${vien()}
          <div class="co${thanks ? '' : ' khong-anh'}">
            ${thanks ? html`<div class="co-anh sm-r"${vao('moc-trang')}>${khungAnh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 'trang sm-nghieng')}</div>` : ''}
            <div class="co-chu">
              <div class="sm-r"${vao('mai-chu', 1)}><h2><span class="sm-vang">Lời cảm ơn</span></h2></div>
              <p class="sm-r"${vao('noi', 2)}>${t.thanksCustom ? br(t.thanksCustom) : html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
              <p class="ky sm-r"${vao('noi', 3)}>${n.first} &amp; ${n.second}</p>
              <p class="co-ngay sm-r"${vao('noi', 4)}>${ngayDu(parts(date))}</p>
            </div>
          </div>
          <div class="co-tranh sm-r" aria-hidden="true"${vao('hac-ve')}><div class="buc">${['nen', 'hac-1', 'hac-2', 'sen'].map(k => html`<span class="sm-a a-tranh-${k}"></span>`)}</div></div>
        </div>`;
      },
    },
  ],
});

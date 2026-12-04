// Mẫu "Vườn Trắng": cổng vườn sắt trắng uốn hoa, mở vào khu vườn cưới.
//   Bìa: bờ cây xanh rêu, hai cánh cổng đang khép, vòng hoa mang chữ lồng làm khoá.
//   Bấm "Mở thiệp": vòng hoa bung, hai cánh cổng mở 3D, hoa nở, cánh bay, ảnh cưới trong vòm lớn dần ra cả màn hình.
//   Thiệp: ảnh lớn đầu trang, lời mời và lịch, chú rể, cô dâu, thời gian và địa điểm, album, xác nhận,
//   mừng cưới, sổ lời chúc, lời cảm ơn. Mỗi lần lướt tới (xuống hoặc lên) hoa và khối chữ diễn lại.
// Hoa lá là ảnh trong art/ (vẽ bằng tools/ve-anh.mjs). Bản nhẹ đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, raw, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, mapUrl, qrUrl, parts, burst, hoverFx, perform, dragOpen, parallax } from '@sayhello/engine';
import { CANH_CONG } from './cong.js';

// SVG tĩnh do cong.js tự sinh, không chứa dữ liệu thiệp
const canhCong = raw(CANH_CONG);

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const chuDau = ten => (String(ten).trim().normalize('NFC').split(/\s+/).at(-1) || '').slice(0, 1).toUpperCase();

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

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

/* ---------- Mảnh hoa lá (ảnh nền CSS) ---------- */
const hoa = cls => html`<span class="vt-hoa ${cls}" aria-hidden="true"></span>`;
// Dải hoa ngăn phần: hai nửa bung ra mỗi lần lướt tới
const giai = () => html`<div class="vt-giai vt-r r-no" aria-hidden="true"><span></span></div>`;
const tieuDe = (chu, phu = '') => html`
  <header class="vt-tieu vt-r r-to">
    ${hoa('vt-nhanh-nho')}
    <h2>${chu}</h2>
    ${phu ? html`<p>${phu}</p>` : ''}
  </header>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="vt-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="vt-ten-1">${tungTu(n.first)}</span> <i>và</i> <span class="vt-ten-2">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(9, ...[n.first, n.second].map(ten => Math.min(doDai(ten), Math.max(11, ...String(ten).split(/\s+/).map(doDai)))));

// Chữ của một buổi lễ trên bìa và màn đầu
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    ngay: p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : '',
    thu: p?.weekday || '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}` : '',
    nam: p ? String(p.y) : '',
    gio: gio ? `Lúc ${gio}` : '',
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

/* ---------- Màn đầu: dùng cho màn đầu thật và cho bản sao đứng yên trong lớp cảnh mở (tinh) ---------- */
function theHero(ctx, tinh) {
  const { texts: t, main, events } = ctx;
  const chu = chuBuoi(ctx, main);
  const { hero } = chiaAnh(ctx);
  const r = (c, k) => (tinh ? c : `${c} vt-r ${k}`);
  return html`
        <div class="vt-hero${hero ? '' : ' khong-anh'}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <figure class="${tinh ? 'vt-hero-anh' : 'vt-hero-anh vt-cuon'}"${tinh ? '' : html` data-cuon="dau"`}>${hero ? html`<img src="${hero}" alt="${tinh ? '' : `Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}`}">` : ''}</figure>
          <span class="${tinh ? 'vt-hero-hoa' : 'vt-hero-hoa vt-cuon'}"${tinh ? '' : html` data-cuon="dau"`} aria-hidden="true">${hoa(r('vt-hh-t', 'r-hoa-t'))}${hoa(r('vt-hh-p', 'r-hoa-p'))}</span>
          <div class="vt-the-dau">
            ${hoa(r('vt-cum-tren', 'r-no'))}
            <p class="${r('vt-le', 'r-len')}">${t.dauTrang || t.ceremony}</p>
            ${tinh ? html`<p class="vt-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>` : html`<h1 class="vt-doi vt-r r-to" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>`}
            <div class="${r('vt-lich-dau', 'r-len')}">
              <p class="vt-thu">${o(chu, 'thu')}</p>
              <p class="vt-so">${o(chu, 'so', 'b')}</p>
              <p class="vt-thang">${o(chu, 'thang')} ${o(chu, 'nam')}</p>
            </div>
            <p class="${r('vt-noi-dau', 'r-len')}">${o(chu, 'gio')} <span class="vt-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>
            ${!ctx.has('rsvp') ? '' : tinh ? html`<p><span class="vt-nut">Xác nhận tham dự</span></p>` : html`<p class="vt-r r-to"><a class="vt-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
}

/* ---------- Cảnh mở cổng ---------- */
const NGHI_THUC = 1850;
function cuaVuon(el, ctx) {
  const bia = el.querySelector('.vt-bia');
  let hen = 0;
  const vao = () => { clearTimeout(hen); ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vao);
  const nutMo = el.querySelector('[data-open]'), khoa = el.querySelector('.vt-khoa');
  // Bấm nút hoặc chính chữ lồng trên cổng đều mở: cánh hoa bung từ đúng điểm bấm, nút lún, cổng khẽ rung
  const mo = e => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('vt-mo')) return;
    const rb = (e?.currentTarget || khoa).getBoundingClientRect();
    burst(ctx, e?.clientX || rb.left + rb.width / 2, e?.clientY || rb.top + rb.height / 2, { colors: ['#ffffff', '#f6ead8', '#fbe3de', '#e5a9a4', '#ffe6a6'], count: 20, size: 11, spread: 140 });
    nutMo?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.94)', offset: .3 }, { transform: 'scale(1.03)', offset: .7 }, { transform: 'scale(1)' }], { duration: 420 });
    bia.querySelector('.vt-cong')?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(3px) scale(.99)', offset: .3 }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' });
    // Màn đầu laptop đã dựng sẵn trong lớp cảnh mở: khi cổng mở xong không diễn lại các khối chữ ở màn đầu
    if (typeof matchMedia === 'function' && matchMedia('(min-width: 900px)').matches) document.querySelectorAll('#thiep .vt-hero .vt-r').forEach(x => x.classList.add('sh-hien'));
    // Khung ảnh toàn màn hình bắt đầu đúng bằng ô vòm trong cổng rồi lớn ra
    const r = bia.querySelector('.vt-long')?.getBoundingClientRect();
    const tran = bia.querySelector('.vt-tran')?.getBoundingClientRect();
    const goc = bia.getBoundingClientRect();
    if (r) {
      const dat = (k, v) => bia.style.setProperty(k, `${Math.round(v)}px`);
      const t = tran?.width ? tran : goc;
      dat('--ct', r.top - t.top); dat('--cl', r.left - t.left); dat('--cr', t.right - r.right); dat('--cb', t.bottom - r.bottom); dat('--cv', r.width / 2);
      dat('--tx', r.left - goc.left + r.width / 2); dat('--ty', r.top - goc.top + r.height / 2);
    }
    tungCanh(bia);
    bia.classList.add('vt-mo');
    hen = setTimeout(vao, NGHI_THUC);
  };
  nutMo?.addEventListener('click', mo);
  khoa?.addEventListener('click', mo);
  khoa?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(e); } });
  hoverFx(ctx, '#bia .vt-khoa', { tilt: 12 });
}

// Cánh hoa và đốm sáng bung ra từ giữa cổng đúng lúc cổng mở
function tungCanh(bia) {
  const lop = bia.querySelector('.vt-bung');
  if (!lop || lop.childElementCount) return;
  for (let i = 0; i < 56; i++) {
    const m = document.createElement('i');
    const goc = i * 2.39996, xa = 100 + (i * 53) % 240;
    m.style.setProperty('--dx', `${Math.round(Math.cos(goc) * xa)}px`);
    m.style.setProperty('--dy', `${Math.round(Math.sin(goc) * xa * 1.35 + 40)}px`);
    m.style.setProperty('--q', `${(i * 97) % 540 - 270}deg`);
    m.style.setProperty('--co', `${11 + (i * 31) % 17}px`);
    m.style.setProperty('--tr', `${(i * 37) % 260}ms`);
    if (i % 5 === 0) m.className = 'sang';
    else if (i % 3 === 0) m.className = 'phan';
    lop.append(m);
  }
}

/* ---------- Chuyển động theo cuộn: ảnh lớn và hoa trôi chậm hơn trang (chỉ transform) ---------- */
function troiTheoCuon(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-vuon-trang .sh-scene .vt-cuon')];
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) { ds.forEach(x => x.style.removeProperty('--p')); return; }
    const cao = innerHeight || 1;
    for (const x of ds) {
      const r = x.getBoundingClientRect();
      if (r.bottom < -80 || r.top > cao + 80) continue;
      // Màn đầu tính từ đỉnh trang, các khối khác tính từ giữa màn hình
      const p = x.dataset.cuon === 'dau' ? -r.top / cao : (cao / 2 - (r.top + r.height / 2)) / cao;
      x.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', goi);
  ctx.on('motion', goi);
  goi();
}

// Phần nằm ngoài màn hình thì tạm dừng hoa lay cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('vt-khuat', !e.isIntersecting)), { rootMargin: '60px 0px' });
  document.querySelectorAll('.theme-vuon-trang .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Chú rể, cô dâu ---------- */
function nguoi(ctx, vai, src, thu) {
  const groom = vai === 'groom';
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const f = giaDinh(ctx, vai);
  const cha = f?.father ? `ông ${f.father}` : '', me = f?.mother ? `bà ${f.mother}` : '';
  const nhan = groom ? 'Chú rể' : 'Cô dâu';
  return html`
  <article class="vt-nguoi ${groom ? 'vt-trai' : 'vt-gai'}">
    ${src ? html`
    <figure class="vt-vom-anh vt-r ${thu ? 'r-phai' : 'r-trai'}">
      <div class="vt-khung-anh vt-cuon"><img src="${src}" alt="${nhan} ${ten}" loading="lazy"></div>
      ${hoa('vt-goc vt-goc-a')}${hoa('vt-goc vt-goc-b')}
    </figure>` : ''}
    <div class="vt-ly-lich vt-r r-len">
      <h2>${nhan}</h2>
      <p class="vt-ho-ten">${ten}</p>
      ${cha || me ? html`<p class="vt-con">${cha ? html`<span>Con của ${cha}</span>` : ''} ${me ? html`<span>${cha ? 'và' : 'Con của'} ${me}</span>` : ''}</p>` : ''}
      ${f?.address ? html`<p class="vt-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m.reu, m.phan, m.kem], themeColor: m.reu,
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--vt-${k}`, v])),
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#d9868a', '#f0b9b4', '#9db87c'] },
  id: 'vuon-trang',
  name: 'Vườn Trắng',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#33422e',
  fonts: 'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap',
  tagline: 'Cổng vườn sắt trắng uốn hoa mở ra, ảnh cưới hiện giữa khu vườn.',
  gateMs: 700,
  moment: {
    id: 'mo-cong-vuon',
    verb: 'open',
    verbLabel: 'Cổng vườn mở ra',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.55, .05, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh lớn đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  palettes: [
    bang('vuon-xanh', 'Vườn sớm', { reu: '#35452f', reu2: '#55684a', kem: '#f5efe2', giay: '#fffcf5', phan: '#f3ddd6', hoa: '#8c464b', vang: '#b8934f', chu: '#2f3d2a' }),
    bang('chieu-hong', 'Chiều hồng', { reu: '#6a3743', reu2: '#9b6069', kem: '#f8eee7', giay: '#fffaf6', phan: '#efd5cc', hoa: '#8a3a44', vang: '#c0955a', chu: '#47282d' }),
    bang('dem-lam', 'Đêm vườn', { reu: '#1e3036', reu2: '#3a5058', kem: '#f0ede1', giay: '#fcfaf2', phan: '#dde3d4', hoa: '#76465a', vang: '#c4a263', chu: '#1f3036' }),
  ],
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

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: '',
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
    drop: ['thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: cổng vườn đang khép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        const anh = hero ? html`<img src="${hero}" alt="">` : '';
        return html`
        <div class="vt-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <header class="vt-dau">
            <p class="vt-kicker">${t.moiCuoi}</p>
            <p class="vt-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="vt-ngay-bia">${o(chu, 'ngay')}</p>
          </header>
          <div class="vt-khu">
            <div class="vt-cong">
              <span class="vt-tru vt-tru-t" aria-hidden="true"></span><span class="vt-tru vt-tru-p" aria-hidden="true"></span>
              <div class="vt-long${hero ? '' : ' khong-anh'}" aria-hidden="true">${anh}<span class="vt-suong"></span></div>
              <div class="vt-canh vt-canh-t" aria-hidden="true">${canhCong}</div>
              <div class="vt-canh vt-canh-p" aria-hidden="true">${canhCong}</div>
              <span class="vt-vom-hoa" aria-hidden="true"></span>
              <span class="vt-leo vt-leo-t" aria-hidden="true"></span><span class="vt-leo vt-leo-p" aria-hidden="true"></span>
              <span class="vt-no n1" aria-hidden="true"></span><span class="vt-no n2" aria-hidden="true"></span><span class="vt-no n3" aria-hidden="true"></span><span class="vt-no n4" aria-hidden="true"></span><span class="vt-no n5" aria-hidden="true"></span><span class="vt-no n6" aria-hidden="true"></span>
              <div class="vt-khoa" role="button" tabindex="0" aria-label="Mở thiệp"><span class="vt-khoa-vong" aria-hidden="true"></span><span class="vt-khoa-chu"><b class="a">${chuDau(n.first)}</b><i>&amp;</i><b class="z">${chuDau(n.second)}</b></span></div>
            </div>
          </div>
          <footer class="vt-chan">
            <p class="vt-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            <p class="vt-buoi">${o(chu, 'gio')} <span class="vt-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>
            <button type="button" class="vt-nut" data-open data-ritual>Mở thiệp</button>
            <button type="button" class="vt-bo-qua" data-skip>Xem thiệp ngay</button>
          </footer>
          <div class="vt-tran" aria-hidden="true">${anh}${theHero(ctx, true)}</div>
          <div class="vt-bung" aria-hidden="true"></div>
          <span class="vt-loe" aria-hidden="true"></span>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        cuaVuon(el, ctx);
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.vt-cong', direction: 'side' });
      },
    },

    /* ===== 2. Đã vào vườn: ảnh lớn, tên, ngày giờ nơi ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => theHero(ctx, false),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.vt-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['var(--vt-phan)', '#e08a93', '#fff6ea', '#a9c386', '#f0aeb0'], count: 15, size: 1.65 });
        // Mọi khối trong thiệp diễn lại mỗi lần lướt tới
        reveal(ctx, '.theme-vuon-trang .sh-scene .vt-r', { step: 110 });
        perform(ctx, '.theme-vuon-trang', { colors: ['#fffaf0', '#f0b9b4', '#d9868a', '#9db87c'] });
        troiTheoCuon(ctx);
        tamDung(ctx);
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['when', 'countdown'],
      render: ctx => {
        const { names: n, date, events, main, families } = ctx;
        const p = parts(date);
        const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
        const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
        return html`
        ${giai()}
        <div class="vt-khoi">
          <p class="vt-kinh vt-r r-len">${ctx.texts.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${ctx.texts.inviteLine}</p>
          ${tieuDe(ctx.texts.ceremony)}
          <p class="vt-cap vt-r r-to"><span>${n.firstFull}</span> <i>và</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="vt-ngay-lon vt-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="vt-am vt-r r-len">${am}</p>` : ''}
          <p class="vt-loi vt-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          <div class="vt-lich vt-r r-xoay">
            ${hoa('vt-lich-hoa')}
            ${calendar(ctx)}
          </div>
          ${!ctx.has('countdown') ? '' : html`<div class="vt-dem vt-r r-len">
            <p>Cùng đếm ngược đến ngày vui</p>
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
          </div>`}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`<div class="vt-hai-nguoi">${thuTu(ctx).map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: biển hoa nối nhau bằng dây leo ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places, date, city }) => {
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một biển ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        <div class="vt-day">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="vt-the" data-ev="${i}">
            <article class="vt-bang vt-r ${i % 2 ? 'r-phai' : 'r-trai'}">
              ${hoa('vt-bang-hoa')}
              ${gioCua(e.date) ? html`<p class="vt-gio">${gioCua(e.date)}</p>` : ''}
              <h3>${e.title}</h3>
              ${p ? html`<p class="vt-ngay-buoi">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="vt-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="vt-noi-buoi">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="vt-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        <div class="vt-album">${chiaAnh(ctx).album.map((src, i) => html`
          <figure class="vt-tam k${i % 3} vt-r ${['r-mo', 'r-trai', 'r-phai'][i % 3]}">
            <div class="vt-khung-anh vt-cuon"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></div>
            ${hoa(i % 2 ? 'vt-goc vt-goc-b' : 'vt-goc vt-goc-a')}
          </figure>`)}
        </div>`,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="vt-khoi">
          <div class="vt-the-form">
            ${hoa('vt-form-hoa vt-r r-no')}
            ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
        <div class="vt-khoi vt-rong">
          ${tieuDe('Mừng cưới', t.giftLead)}
          <div class="accounts">${accounts.map((a, i) => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="vt-tk vt-r ${i % 2 ? 'r-phai' : 'r-trai'}">
              <span class="vt-nap" aria-hidden="true"></span>
              ${hoa(i % 2 ? 'vt-niem phan' : 'vt-niem')}
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${qr ? html`<img class="vt-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="200" height="200">` : ''}
              ${a.bank ? html`<p>${a.bank}</p>` : ''}
              ${a.number ? html`<p class="vt-stk">${a.number}</p>` : ''}
              ${a.name ? html`<p class="vt-chu-tk">${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" class="vt-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
            </article>`;
          })}</div>
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <span class="vt-leo-ben t" aria-hidden="true"></span><span class="vt-leo-ben p" aria-hidden="true"></span>
        <div class="vt-khoi">
          ${tieuDe('Sổ lời chúc')}
          <div class="vt-viet vt-r r-len">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="vt-ket${thanks ? '' : ' khong-anh'}">
          ${thanks ? html`<figure class="vt-ket-anh vt-cuon"><img src="${thanks}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <div class="vt-ket-the">
            ${hoa('vt-ket-hoa vt-r r-no')}
            <div class="vt-r r-to"><h2>Lời cảm ơn</h2></div>
            <p class="vt-loi vt-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
            <p class="vt-ky vt-r r-to"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
            <p class="vt-ngay-ket vt-r r-len">${ngayDu(parts(date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

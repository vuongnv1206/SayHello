// Mẫu "Tháp Ly": tiệc champagne cưới buổi tối. Rượu vang sâu, champagne, vàng kim, ngà, hồng đào.
//   Bìa: tấm thiệp ép kim khép hai cánh, thắt nơ lụa, tên hai người trên tấm bìa ngà ở giữa.
//   Mở thiệp (data-ritual, khoảng 1,9 giây): nơ tuột, dải lụa trượt đi, hai cánh thiệp lật ra, chai champagne
//   nghiêng rót đầy tháp ly từ tầng trên cùng xuống, bọt và kim tuyến bung ra, rồi vào thiệp.
//   Trong thiệp: ảnh lớn, lời mời và lịch, chú rể, cô dâu, tháp ly cùng đếm ngược, thời gian và địa điểm,
//   album, xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn (hai ly chạm nhau).
// Chuyển động: CSS và reveal() của bộ máy, diễn lại mỗi lần lướt tới; ảnh lớn trôi nhẹ theo cuộn.
// Bản nhẹ hoặc giảm chuyển động: đứng yên, tháp đầy sẵn, bấm là mở ngay.
// Tranh ly pha lê, nơ, hoa nằm trong art/ và được nạp bằng CSS (không tính là ảnh của cặp đôi).
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[]. Mỗi ảnh chỉ xuất hiện ở một chỗ.
import { defineTheme, html, raw, br, rsvpForm, wishForm, wishList, countdown, calendar, ambient, reveal, parts, mapUrl, qrUrl, burst, hoverFx, perform, dragOpen, parallax } from '@sayhello/engine';

/* ---------- Hoạ tiết vẽ tay (chuỗi tĩnh) ---------- */
// Đường viền art deco có chiếc ly ở giữa, được "vẽ" ra mỗi lần lướt tới
const HOA_VAN = raw(`<svg class="hoa-van" viewBox="0 0 260 44" aria-hidden="true" focusable="false">
<path pathLength="1" d="M122 22H62Q48 22 42 15Q36 8 30 15Q24 22 4 22"/><path pathLength="1" d="M138 22H198Q212 22 218 15Q224 8 230 15Q236 22 256 22"/>
<path pathLength="1" d="M112 8C112 27 148 27 148 8Z"/><path pathLength="1" d="M130 22.5V37M119 38H141"/>
<path pathLength="1" d="M96 30H62M164 30H198"/><path class="dac" d="M52 28.5L55 31.5L52 34.5L49 31.5ZM208 28.5L211 31.5L208 34.5L205 31.5ZM130 1L132 4L130 7L128 4Z"/></svg>`);

const LY_NHO = raw(`<svg class="ly-nho" viewBox="0 0 64 40" aria-hidden="true" focusable="false">
<path d="M8 9C8 24 28 24 28 9ZM18 20.5V33M11 34H25"/><path d="M36 9C36 24 56 24 56 9ZM46 20.5V33M39 34H53"/><path d="M32 1V5M27 3L29 6M37 3L35 6"/></svg>`);

// Góc quạt ép kim trên hai cánh thiệp
const QUAT = raw(`<svg class="quat" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
<path d="M2 58V2H58M2 44A42 42 0 0 0 44 2M2 30A28 28 0 0 0 30 2M2 16A14 14 0 0 0 16 2M2 2L40 15M2 2L31 31M2 2L15 40"/></svg>`);

// Viền chuyển phần: nền cùng màu phần dưới, đường chỉ vàng được vẽ
const MEP = {
  vom: ['M0 60V46C80 46 128 8 200 8S320 46 400 46V60Z', 'M0 46C80 46 128 8 200 8S320 46 400 46'],
  song: ['M0 60V30C60 4 130 6 200 28S340 52 400 24V60Z', 'M0 30C60 4 130 6 200 28S340 52 400 24'],
  so: ['M0 60V34Q25 8 50 34Q75 8 100 34Q125 8 150 34Q175 8 200 34Q225 8 250 34Q275 8 300 34Q325 8 350 34Q375 8 400 34V60Z', 'M0 34Q25 8 50 34Q75 8 100 34Q125 8 150 34Q175 8 200 34Q225 8 250 34Q275 8 300 34Q325 8 350 34Q375 8 400 34'],
};
const mep = kieu => raw(`<svg class="mep mep-${kieu} troi x-ve" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="nen" d="${MEP[kieu][0]}"/><path class="chi" pathLength="1" d="${MEP[kieu][1]}"/></svg>`);

const dauMuc = (tieuDe, dan = '') => html`
  <header class="dau-muc">
    <div class="troi x-ve">${HOA_VAN}</div>
    <h2 class="troi x-phong">${tieuDe}</h2>
    ${dan ? html`<p class="dan troi">${dan}</p>` : ''}
  </header>`;

/* ---------- Tháp ly pha lê (ảnh dựng sẵn trong art/, rót theo từng tầng bằng clip-path) ---------- */
const DONG = [
  ['chinh', 'M415 49C394 54 381 78 380 124'],
  ['t2', 'M318 130C298 146 297 210 298 286'], ['t2', 'M443 130C463 146 462 214 461 292'],
  ['t3', 'M227 294C199 318 196 372 197 446'], ['t3', 'M524 288C546 322 520 372 478 452'],
  ['t4', 'M134 456C104 478 101 530 101 600'], ['t4', 'M580 450C606 480 560 540 530 626'],
];
const chuoi = (n, cls) => Array.from({ length: n }, (_, i) => html`<i class="${cls}" style="--i:${i}"></i>`);
const thapLy = () => html`
  <div class="thap" role="img" aria-label="Chai champagne rót đầy tháp ly pha lê">
    <div class="ly-lop"><i class="rong"></i><i class="day t1"></i><i class="day t2"></i><i class="day t3"></i><i class="day t4"></i></div>
    <svg class="dong-ruou" viewBox="0 0 760 900" aria-hidden="true" focusable="false">${DONG.map(([k, d]) => html`<path class="${k}" pathLength="1" d="${d}"/>`)}</svg>
    <i class="chai"></i>
    <span class="tia-sang" aria-hidden="true">${chuoi(7, 'sao')}</span>
    <span class="bot-ly" aria-hidden="true">${chuoi(6, 'bot')}</span>
  </div>`;

// Kim tuyến và bọt bung ra khi mở: vị trí cố định, tính trên máy chủ
const BUNG = Array.from({ length: 44 }, (_, i) => {
  const goc = i * 2.39996, xa = 26 + ((i * 37) % 61) * .75;
  return { x: Math.round(Math.cos(goc) * xa), y: Math.round(Math.sin(goc) * xa * 1.15 - 8), r: (i * 97) % 540 - 270, s: 4 + (i * 13) % 9, d: ((i * 29) % 23) / 100, k: ['vun', 'bot', 'vun', 'sao'][i % 4] };
});

/* ---------- Dữ liệu hiển thị ---------- */
const gio = p => (p.mi === '00' ? `${+p.h} giờ` : `${+p.h} giờ ${p.mi}`);
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ' ').trim();

// Ngày, giờ, nơi trên bìa và màn đầu: mỗi buổi một khối, mặc định hiện buổi chính;
// nhóm khách không dự buổi chính thì đổi sang buổi của nhóm
function buoiDauThiep({ events, main, date, city }, ve) {
  const chinh = Math.max(0, events.indexOf(main));
  const khoi = (e, cls, ev) => {
    const p = parts(e?.date || date);
    const dau = motDong(e?.venue || e?.address);
    const noi = [dau, city && !dau.includes(city) ? city : ''].filter(Boolean).join(', ');
    return html`<div class="buoi-bia${cls}"${ev === undefined ? '' : html` data-ev="${ev}"`}>${ve(p, p && /T[0-9]{2}/.test(e?.date || '') ? gio(p) : '', noi)}</div>`;
  };
  return events.length ? events.map((e, i) => khoi(e, i === chinh ? '' : ' phu', i)) : khoi(null, '');
}
const veBia = (p, g, noi) => html`
  ${p ? html`<p class="ngay">${p.d} tháng ${p.mo}, ${p.y}</p>` : ''}
  ${g || noi ? html`<p class="noi">${[g, noi].filter(Boolean).join(', ')}</p>` : ''}`;
const veDau = (p, g, noi) => html`
  ${p ? html`<p class="ngay-lon"><span>${p.weekday}</span><b>${p.d}</b><span>Tháng ${p.mo}<br>${p.y}</span></p>` : ''}
  ${g || noi ? html`<p class="noi">${g ? html`<strong>${g}</strong>` : ''}${g && noi ? br('\n') : ''}${noi}</p>` : ''}`;

function chonBuoi(el) {
  const ds = [...el.querySelectorAll('.buoi-bia')];
  if (!ds.some(b => !b.hidden && !b.classList.contains('phu'))) ds.find(b => !b.hidden)?.classList.remove('phu');
}

// Mỗi ảnh một chỗ: chia cho màn đầu, chú rể, cô dâu, lời cảm ơn; album chỉ giữ những ảnh còn lại
function chiaAnh(ctx) {
  const dung = new Set();
  const rieng = ['hero', 'groom', 'bride', 'thanks'].map(k => {
    const src = ctx.data.images?.[k] ? ctx.img(k) : '';
    if (!src || dung.has(src)) return '';
    dung.add(src);
    return src;
  });
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  let [hero, groom, bride, thanks] = rieng;
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  const tamAnh = [...(kho)];
  const xen = tamAnh.splice(0, Math.min(3, Math.floor(tamAnh.length / 2))); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { hero, groom, bride, thanks: thanks || '', xen, album: tamAnh };
}

function haiNguoi(ctx) {
  const { data: d, families } = ctx;
  const nha = re => families.find(f => re.test(String(f?.side || '').normalize('NFC')));
  let trai = nha(/trai/i), gai = nha(/gái/i);
  if (!trai && !gai) [trai, gai] = families;
  const anh = chiaAnh(ctx);
  const ds = [
    { vai: 'Chú rể', cls: 'trai', ten: d.groom.full || d.groom.short, goi: d.groom.short, nha: trai, anh: anh.groom },
    { vai: 'Cô dâu', cls: 'gai', ten: d.bride.full || d.bride.short, goi: d.bride.short, nha: gai, anh: anh.bride },
  ];
  return d.order === 'bride-first' ? ds.reverse() : ds;
}

const conCua = f => {
  const cha = f?.father ? `ông ${f.father}` : '', me = f?.mother ? `bà ${f.mother}` : '';
  return cha || me ? `Con của ${[cha, me].filter(Boolean).join(' và ')}` : '';
};

// Khung vòm viền vàng; ảnh nằm trong lớp trôi theo cuộn
const khung = (src, alt, cls = '') => html`
  <figure class="khung ${cls}"><div class="trong"><div class="troi-anh" data-troi="0.07"><img src="${src}" alt="${alt}" loading="lazy"></div></div></figure>`;

// Chữ có chỗ {k} cho tên khách
const coTenKhach = (chu, ctx) => {
  const [truoc, sau] = String(chu || '').split('{k}');
  return html`${truoc}${sau === undefined ? '' : html`${ctx.guest('quý khách')}${sau}`}`;
};
const doDai = n => Math.max(9, n.first.length, n.second.length);

/* ---------- Chuyển động trong trình duyệt ---------- */
const diLai = (el, ctx) => reveal(ctx, [...el.querySelectorAll('.troi')], { step: 45 });

// Ảnh lớn trôi nhẹ theo cuộn (chỉ transform). Bản nhẹ thì đứng yên.
function troiAnh(ctx) {
  if (ctx.reduced) return;
  const ds = [...document.querySelectorAll('.theme-thap-ly .sh-scene [data-troi]')];
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) return;
    const h = innerHeight;
    for (const el of ds) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > h + 80) continue;
      const k = +el.dataset.troi;
      // màn đầu trôi chậm hơn trang; ảnh trong khung trôi quanh giữa khung
      const y = el.dataset.goc === 'dau' ? Math.min(Math.max(-r.top, 0) * k, h * .3)
        : Math.max(-1, Math.min(1, (r.top + r.height / 2 - h / 2) / h)) * -k * r.height * .8;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  };
  const nghe = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', nghe, { passive: true });
  addEventListener('resize', nghe, { passive: true });
  ctx.on('open', nghe);
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    removeEventListener('scroll', nghe);
    ds.forEach(el => { el.style.transform = ''; });
  });
  nghe();
}

/* ---------- Bìa ---------- */
function bia(ctx) {
  const { names: n, texts: t, guest } = ctx;
  const { hero } = chiaAnh(ctx);
  return html`
  <div class="bia-trong" style="--dai:${doDai(n)}">
    <div class="phong" aria-hidden="true"><i class="den"></i>${chuoi(10, 'sao')}</div>
    <i class="hoa hoa-a" aria-hidden="true"></i><i class="hoa hoa-b" aria-hidden="true"></i>
    <div class="bo-cuc">
      <div class="khung-the">
        <div class="the">
          <div class="ruot${hero ? ' co-anh' : ''}" aria-hidden="true">${hero ? html`<img class="ruot-anh" src="${hero}" alt="" fetchpriority="high" decoding="async">` : thapLy()}<p class="ruot-ten">${n.first} <i>&amp;</i> ${n.second}</p></div>
          ${['trai', 'phai'].map(b => html`<div class="canh ${b}" aria-hidden="true"><div class="mat truoc">${QUAT}${QUAT}</div><div class="mat sau"></div></div>`)}
          <div class="dai" aria-hidden="true"><i></i><i></i></div>
          <div class="bien">
            ${LY_NHO}
            <p class="nhan">${ctx.announce ? 'Thiệp báo hỷ' : ctx.texts.bia || 'Thiệp mời cưới'}</p>
            <p class="ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
            ${buoiDauThiep(ctx, veBia)}
            <p class="khach"><span>${t.coverInvite}</span><b>${guest('Quý khách')}</b></p>
          </div>
          <div class="no" role="button" tabindex="0" aria-label="${t.open}"><i class="duoi-trai"></i><i class="duoi-phai"></i><i class="vong-trai"></i><i class="vong-phai"></i><i class="nut-no"></i></div>
        </div>
      </div>
      <div class="ben">
        <div class="loi-ben">
          <p class="nhan">${t.coverInvite}</p>
          <p class="khach-ben">${guest('Quý khách')}</p>
          <p>${t.coverLine}</p>
        </div>
        <button type="button" class="nut-mo" data-open data-ritual>${t.open}</button>
        <button type="button" class="nut-bo" data-skip>Xem thiệp ngay</button>
      </div>
    </div>
    <div class="bung" aria-hidden="true"><i class="loe"></i>${BUNG.map(b => html`<i class="${b.k}" style="--x:${b.x};--y:${b.y};--r:${b.r}deg;--s:${b.s}px;--d:${b.d}s"></i>`)}</div>
  </div>`;
}

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  touch: { shape: 'sao', colors: ['#f4d9a0', '#fff4d8', '#e8a9a0'] },
  id: 'thap-ly',
  name: 'Tháp Ly',
  version: '2.0.0',
  tier: 'signature',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#2a0c14',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  tagline: 'Thiệp ép kim thắt nơ lụa: tháo nơ, hai cánh mở ra, champagne rót đầy tháp ly pha lê.',
  gateMs: 650,
  moment: {
    id: 'thao-no-rot-ruou',
    verb: 'untie',
    verbLabel: 'Tháo nơ, rót đầy tháp ly',
    trigger: 'click',
    durationMs: 1950,
    easing: 'cubic-bezier(0.2, 0.75, 0.2, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh lớn màn đầu' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 24 },
    },
  },
  palettes: [
    {
      id: 'vang-do', name: 'Vang đỏ champagne', swatch: ['#4a1423', '#e8c987'], themeColor: '#2a0c14',
      vars: { '--tl-dem': '#2a0c14', '--tl-nhung': '#4c1524', '--tl-no': '#7e1a30', '--tl-nga': '#fcf6ec', '--tl-sam': '#f3e2c6', '--tl-dao': '#f2cbb4', '--tl-vang': '#e8c987', '--tl-dong': '#815619', '--tl-muc': '#3d141c' },
    },
    {
      id: 'xanh-ruou', name: 'Xanh chai sâu', swatch: ['#123b2e', '#e3c583'], themeColor: '#0a231b',
      vars: { '--tl-dem': '#0a231b', '--tl-nhung': '#143e31', '--tl-no': '#185443', '--tl-nga': '#fbf7ec', '--tl-sam': '#efe4c4', '--tl-dao': '#f0ceb2', '--tl-vang': '#e3c583', '--tl-dong': '#76561a', '--tl-muc': '#15332a' },
    },
    {
      id: 'hong-dao', name: 'Hồng đào hoàng hôn', swatch: ['#6f3238', '#f4d3a4'], themeColor: '#47191f',
      vars: { '--tl-dem': '#47191f', '--tl-nhung': '#6f2f37', '--tl-no': '#ab4e5a', '--tl-nga': '#fef6f0', '--tl-sam': '#f8e0d0', '--tl-dao': '#f6c3ae', '--tl-vang': '#f4d3a4', '--tl-dong': '#8a4f26', '--tl-muc': '#4a1e24' },
    },
  ],
  defaults: {
    texts: {
      coverInvite: 'Trân trọng kính mời',
      coverLine: 'đến chung vui trong ngày cưới của chúng tôi',
      open: 'Mở thiệp',
      announce: 'Trân trọng báo tin lễ thành hôn của con chúng tôi',
      inviteLine: 'Sự hiện diện của {k} là niềm vinh hạnh của hai gia đình.',
      rsvpLead: 'Xin vui lòng xác nhận để hai gia đình đón tiếp chu đáo.',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'Cảm ơn {k} đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      coverInvite: 'Trân trọng báo tin tới',
      coverLine: 'lễ thành hôn của con chúng tôi',
      inviteLine: 'Hai gia đình xin chia sẻ niềm vui cùng {k}.',
      thanks: 'Cảm ơn {k} đã chung niềm vui cùng gia đình chúng tôi.',
    },
    drop: ['dem-nguoc', 'thoi-gian'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      bia: 'Thiệp ăn hỏi',
      le: 'Lễ ăn hỏi',
      coverLine: 'đến chung vui lễ ăn hỏi của con chúng tôi',
      announce: 'Trân trọng báo tin vui',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      bia: 'Thiệp cảm ơn',
      le: 'Cảm ơn đã chung vui',
      coverInvite: 'Trân trọng cảm ơn',
      coverLine: 'đã chung vui trong ngày cưới của chúng tôi',
      announce: 'Trân trọng cảm ơn',
      inviteLine: 'Tình cảm của {k} là niềm hạnh phúc của hai gia đình.',
      thanks: 'Cảm ơn {k} đã gửi lời chúc và chung vui cùng gia đình chúng tôi.',
    },
    drop: ['dem-nguoc', 'thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: thiệp ép kim thắt nơ lụa ===== */
    {
      id: 'bia', kind: 'gate',
      render: bia,
      mount(el, ctx) {
        chonBuoi(el);
        const hen = [];
        const nghiThuc = el.querySelector('[data-ritual]');
        // Bấm nút hoặc bấm chiếc nơ đều mở; hạt vàng bung ra từ đúng chỗ bấm
        const mau = () => {
          const v = getComputedStyle(el).getPropertyValue('--vang').trim() || '#e8c987';
          return [v, '#fff2c4', '#d9a84a', '#b8283c'];
        };
        const mo = (e, goc) => {
          const bam = goc || e.currentTarget;
          const r = bam.getBoundingClientRect();
          const phim = !e.detail && !e.clientX;
          burst(ctx, phim ? r.left + r.width / 2 : e.clientX, phim ? r.top + r.height / 2 : e.clientY, { colors: mau(), count: 18, size: 9, spread: 140 });
          if (ctx.reduced) return ctx.open();
          if (el.classList.contains('dang-mo')) return;
          bam.classList.add('bam');
          setTimeout(() => bam.classList.remove('bam'), 520);
          el.classList.add('dang-mo');
          nghiThuc.setAttribute('aria-disabled', 'true');
          hen.push(setTimeout(() => ctx.open(), 1500));
        };
        nghiThuc?.addEventListener('click', e => mo(e));
        const no = el.querySelector('.no');
        no?.addEventListener('click', e => mo(e));
        no?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo({ detail: 0, clientX: 0 }, no); } });
        hoverFx(ctx, el.querySelectorAll('.no'), { tilt: 12 });
        hoverFx(ctx, el.querySelectorAll('.nut-mo'), { tilt: 0 });
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.no', direction: 'down', distance: 90 });
        el.querySelector('[data-skip]')?.addEventListener('click', () => {
          hen.forEach(clearTimeout);
          ctx.open();
        });
      },
    },

    /* ===== 2. Màn đầu: ảnh lớn, tên, ngày giờ nơi ===== */
    {
      id: 'mo-dau', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { names: n } = ctx, anh = chiaAnh(ctx).hero;
        return html`
        <div class="dau-anh troi x-canh${anh ? '' : ' khong-anh'}">
          <div class="troi-anh" data-troi="0.28" data-goc="dau">${anh ? html`<img src="${anh}" alt="Ảnh cưới của ${n.first} và ${n.second}" fetchpriority="high">` : thapLy()}</div>
        </div>
        <div class="dau-chu" style="--dai:${doDai(n)}">
          <p class="nhan troi">${ctx.texts.le || 'Lễ thành hôn'}</p>
          <h1><span class="troi x-viet">${n.first}</span> <i class="troi x-phong">&amp;</i> <span class="troi x-viet">${n.second}</span></h1>
          <div class="troi">${buoiDauThiep(ctx, veDau)}</div>
          <p class="moi-ngan troi">${ctx.announce ? 'Báo tin vui tới' : ctx.kind === 'cam-on' ? 'Gửi tới' : 'Thân mời'} <b>${ctx.guest('quý khách')}</b></p>
          ${!ctx.has('rsvp') ? '' : html`<a class="nut-vang troi x-phong" href="#hoi-am">Xác nhận tham dự</a>`}
        </div>`;
      },
      mount(el, ctx) {
        chonBuoi(el);
        diLai(el, ctx);
        el.querySelector('a.nut-vang')?.addEventListener('click', e => {
          const dich = ctx.scene('hoi-am');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth', block: 'start' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'bot', direction: 'up', colors: ['var(--vang)', 'var(--vang)', 'var(--dao)'], count: 10, size: 1.7 });
        ambient(ctx, { shape: 'canh', colors: ['#f4c4b4', '#e7c274', '#d9606a', '#fbe6cf'], count: 9, size: 1.55 });
        perform(ctx, '.theme-thap-ly', { colors: ['#f4d9a0', '#fff4d8', '#e8a9a0', '#b8283c'] });
      },
    },

    /* ===== 3. Lời mời, hai gia đình và lịch ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { date, events, names: n, data: d, families, texts: t } = ctx;
        const p = parts(date);
        const am = events.find(e => e.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10))?.lunar || d.lunar || '';
        const nha = families.filter(f => f && (f.father || f.mother || f.address));
        return html`
        ${mep('vom')}
        <i class="hoa hoa-a goc-tren troi x-hoa" aria-hidden="true"></i>
        <div class="khoi">
          ${dauMuc(ctx.texts.le || 'Lễ thành hôn')}
          ${nha.length ? html`<div class="gia-dinh">${nha.map((f, i) => html`
            <div class="nha troi ${i % 2 ? 'x-phai' : 'x-trai'}">
              <h3>${f.side || ''}</h3>
              ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
              ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
              ${f.address ? html`<p class="que">${br(f.address)}</p>` : ''}
            </div>`)}</div>` : ''}
          <div class="thu-moi">
            <p class="bao-tin troi">${t.announce}</p>
            <p class="cap" style="--dai:${doDai(n)}"><span class="troi x-viet">${n.first}</span> <i class="troi x-phong">&amp;</i> <span class="troi x-viet">${n.second}</span></p>
            ${p ? html`<p class="loi-ngay troi">${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}</p>` : ''}
            ${am ? html`<p class="am-lich troi">${am}</p>` : ''}
            <p class="loi troi">${coTenKhach(t.inviteLine, ctx)}</p>
          </div>
          <div class="to-lich troi x-xoay">${calendar(ctx)}</div>
        </div>
        <i class="hoa hoa-b goc-duoi troi x-hoa" aria-hidden="true"></i>`;
      },
      mount: diLai,
    },

    canhAnh(0),

    /* ===== 4. Chú rể và cô dâu: mỗi người một nền, một ảnh lớn ===== */
    {
      id: 'chu-re-co-dau', label: 'Chú rể và cô dâu',
      render: ctx => haiNguoi(ctx).map((x, i) => html`
        <article class="nguoi ${x.cls} ${i ? 'sau' : 'truoc'}${x.anh ? '' : ' khong-anh'}">
          ${mep(i ? 'song' : 'so')}
          <div class="nguoi-trong">
            ${x.anh ? html`<div class="khung-bao troi x-phong">${khung(x.anh, `Ảnh ${x.vai.toLowerCase()} ${x.ten}`)}<i class="hoa ${i ? 'hoa-b' : 'hoa-a'} goc-anh" aria-hidden="true"></i></div>` : ''}
            <div class="chu-giai">
              <h2 class="troi ${i ? 'x-phai' : 'x-trai'}">${x.vai}</h2>
              <p class="ten-nguoi troi x-viet">${x.ten}</p>
              <div class="troi x-ve">${HOA_VAN}</div>
              ${conCua(x.nha) ? html`<p class="troi">${conCua(x.nha)}</p>` : ''}
              ${x.nha?.address ? html`<p class="troi">${br(x.nha.address)}</p>` : ''}
            </div>
          </div>
        </article>`),
      mount: diLai,
    },

    /* ===== 5. Tháp ly và đếm ngược ===== */
    {
      id: 'dem-nguoc', label: 'Cùng đếm ngược', provides: ['countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${mep('vom')}
        <div class="khoi">
          <div class="cot-dem">
            ${dauMuc('Cùng đếm ngược', p ? `Hẹn nâng ly ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '')}
            <div class="dem troi x-phong">${countdown(ctx, { done: ctx.texts.cdDone })}</div>
          </div>
          <div class="san-thap troi x-rot">${thapLy()}</div>
        </div>`;
      },
      mount: diLai,
    },

    canhAnh(1),

    /* ===== 6. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places }) => {
        const chiDuong = e => {
          if (e.mapLink) return mapUrl(e);
          const co = places.find(p => (p.address && p.address === e.address) || (p.label && p.label === e.title && !p.address));
          if (co && !co.mapLink) return co.url;
          const diaChi = [e.venue, motDong(e.address)].filter(Boolean).join(', ');
          return diaChi ? mapUrl({ address: diaChi }) : '';
        };
        return html`
        ${mep('so')}
        <i class="hoa hoa-a goc-tren troi x-hoa" aria-hidden="true"></i>
        <div class="khoi">
          ${dauMuc('Thời gian và địa điểm')}
          <div class="cac-le">${events.map((e, i) => {
            const p = parts(e.date), url = chiDuong(e);
            return html`
            <article class="le troi ${i % 2 ? 'x-phai' : 'x-trai'}" data-ev="${i}">
              ${p ? html`<div class="le-ngay"><span>${p.weekday}</span><b>${p.d}</b><span>Tháng ${p.mo}</span><span>${p.y}</span></div>` : ''}
              <div class="le-chu">
                <h3>${e.title}</h3>
                ${p ? html`<p class="le-gio">${gio(p)}</p>` : ''}
                ${e.lunar ? html`<p class="le-am">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="le-noi">${e.venue}</p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              </div>
              ${url || e.gcal ? html`<p class="lien-ket">
                ${url ? html`<a class="nut-vang" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a class="nut-vien" href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>` : ''}
            </article>`;
          })}</div>
        </div>`;
      },
      mount: diLai,
    },

    canhAnh(2),

    /* ===== 7. Album: mỗi lúc một ảnh lớn ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${mep('song')}
        <div class="khoi">
          ${dauMuc('Album ảnh cưới')}
          ${chiaAnh(ctx).album.map((src, i) => html`<div class="tam troi ${i % 2 ? 'x-nghieng-phai' : 'x-nghieng-trai'}">${khung(src, `Ảnh cưới ${i + 1}`, i % 2 ? 'vuong' : '')}</div>`)}
        </div>`,
      mount: diLai,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'hoi-am', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${mep('vom')}
        <i class="den" aria-hidden="true"></i>
        <div class="khoi">
          ${dauMuc('Xác nhận tham dự', ctx.texts.rsvpLead && br(ctx.texts.rsvpLead))}
          <div class="to-thiep troi x-xoay">
            ${LY_NHO}
            ${rsvpForm(ctx, { no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>
        </div>`,
      mount: diLai,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
        ${mep('so')}
        <i class="hoa hoa-b goc-tren-phai troi x-hoa" aria-hidden="true"></i>
        <div class="khoi">
          ${dauMuc('Mừng cưới', t.giftLead)}
          <div class="accounts">${accounts.map((a, i) => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="tk troi ${i % 2 ? 'x-phai' : 'x-trai'}">
              ${a.who ? html`<h3>${a.who}</h3>` : ''}
              ${qr ? html`<details class="sh-gift-fold"><summary>Xem mã QR</summary><div data-qr-panel><img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="200" height="200"><p role="status" hidden>Chưa tải được mã QR.</p></div></details>` : ''}
              ${a.bank ? html`<p>${a.bank}</p>` : ''}
              ${a.number ? html`<p class="so-tk">${a.number}</p>` : ''}
              ${a.name ? html`<p class="chu-tk">${a.name}</p>` : ''}
              ${a.number ? html`<button type="button" class="chep" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
            </article>`;
          })}</div>
        </div>`,
      mount: diLai,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${mep('song')}
        <div class="khoi">
          ${dauMuc('Sổ lời chúc')}
          <div class="to-thiep troi">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}
        </div>`,
      mount: diLai,
    },

    /* ===== 11. Lời cảm ơn: hai ly chạm nhau ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date } = ctx;
        const anh = chiaAnh(ctx).thanks, p = parts(date);
        return html`
        ${mep('vom')}
        ${anh ? html`<figure class="anh-cuoi"><div class="troi-anh" data-troi="0.09"><img src="${anh}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="lazy"></div></figure>` : ''}
        <div class="khoi${anh ? '' : ' khong-anh'}">
          <div class="cung-ly troi x-cham" aria-hidden="true"><i class="ly-t"></i><i class="ly-p"></i><span class="no-sang">${chuoi(8, 'tia')}</span></div>
          <h2 class="troi x-phong">Lời cảm ơn</h2>
          <p class="loi troi">${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : coTenKhach(ctx.texts.thanks, ctx)}</p>
          <p class="ky troi x-viet" style="--dai:${doDai(n)}">${n.first} &amp; ${n.second}</p>
          ${p ? html`<p class="ngay-ky troi">${p.d} tháng ${p.mo}, ${p.y}</p>` : ''}
        </div>`;
      },
      mount(el, ctx) {
        diLai(el, ctx);
        troiAnh(ctx);
      },
    },
  ],
});

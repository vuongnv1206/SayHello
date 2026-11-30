// Mẫu "Sổ Tay Niên Lịch & Bảng Lễ": con số ngày cưới là một ô cửa cắt vào giấy, nhìn qua thấy ảnh đôi uyên ương.
//   Bìa: nhiều lớp giấy có chiều sâu. Ánh sáng và ảnh trong ô cửa đi theo ngón tay. Bấm nút hoặc vuốt tờ thiệp:
//        tờ bìa nhấc lên (hoặc mở như bìa sổ, khép tròn như trăng, mở hai cánh thiệp cổng tuỳ chủ đề), ảnh sáng dần,
//        rồi tên, ngày và nơi tổ chức lần lượt hiện lên. Toàn bộ xong trong 300ms.
//   Sau đó: trang lời mời, dải lịch ngày lành, bảng giờ lễ, hồi âm, ảnh cưới, mừng cưới và lời chúc, lời hẹn.
// Lịch tháng và pha trăng được tính trên máy chủ từ ngày cưới, không cần JS phía khách.
// Mức chuyển động: CSS và cuộn trang. lite: không nhấc tờ bìa, không hiệu ứng cuộn, hiện thẳng đầy đủ.
// Ảnh dùng: images.hero, album[], images.thanks.
import { defineTheme, html, raw, esc, br, plain, parts, mapUrl, qrUrl, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const THU_NGAN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const THU_DAY_DU = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];

/** Các tuần của một tháng dương lịch, tuần bắt đầu từ Thứ Hai. Ô trống là 0. */
export function luoiThang(nam, thang) {
  const lech = (new Date(Date.UTC(nam, thang - 1, 1)).getUTCDay() + 6) % 7;
  const soNgay = new Date(Date.UTC(nam, thang, 0)).getUTCDate();
  const o = [...Array(lech).fill(0), ...Array.from({ length: soNgay }, (_, i) => i + 1)];
  while (o.length % 7) o.push(0);
  return Array.from({ length: o.length / 7 }, (_, i) => o.slice(i * 7, i * 7 + 7));
}

const DO = Math.PI / 180;
const vong = g => ((g % 360) + 360) % 360;

/**
 * Pha trăng lúc 19 giờ Việt Nam (công thức rút gọn của Meeus, sai số phần sáng khoảng 1%).
 * sang: phần đĩa được chiếu sáng (0..1). dangDay: trăng đang đầy dần.
 */
export function trangDem(nam, thang, ngay) {
  const T = (Date.UTC(nam, thang - 1, ngay, 12) / 864e5 + 2440587.5 - 2451545) / 36525;
  const D = vong(297.8501921 + 445267.1114034 * T) * DO;
  const M = vong(357.5291092 + 35999.0502909 * T) * DO;
  const Mp = vong(134.9633964 + 477198.8675055 * T) * DO;
  const gocPha = 180 - D / DO - 6.289 * Math.sin(Mp) + 2.1 * Math.sin(M) - 1.274 * Math.sin(2 * D - Mp)
    - 0.658 * Math.sin(2 * D) - 0.214 * Math.sin(2 * Mp) - 0.11 * Math.sin(D);
  const lyGiac = vong(180 - gocPha);
  const sang = (1 - Math.cos(lyGiac * DO)) / 2;
  const dangDay = lyGiac < 180;
  let ten;
  if (sang < 0.02) ten = 'trăng non';
  else if (sang > 0.97) ten = 'trăng tròn';
  else if (sang >= 0.4 && sang <= 0.6) ten = dangDay ? 'trăng thượng huyền' : 'trăng hạ huyền';
  else if (sang < 0.4) ten = dangDay ? 'trăng lưỡi liềm đầu tháng' : 'trăng lưỡi liềm cuối tháng';
  else ten = dangDay ? 'trăng gần tròn' : 'trăng khuyết dần';
  return { sang, dangDay, ten };
}

// Phần đĩa được chiếu sáng trên khung 100x100: nửa phải cộng đường ranh hình elip (trăng khuyết thì lật ngang)
const duongSang = ({ sang }) => `M50 2A48 48 0 0 1 50 98A${(Math.abs(1 - 2 * sang) * 48).toFixed(2)} 48 0 0 ${sang > 0.5 ? 1 : 0} 50 2Z`;
const lat = ({ dangDay }) => dangDay ? '' : ' transform="matrix(-1 0 0 1 100 0)"';

function veTrang(dem, cls) {
  return raw(`<svg class="trang ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="trang-toi" cx="50" cy="50" r="48"/><path class="trang-sang" d="${duongSang(dem)}"${lat(dem)}/></svg>`);
}

// Ô cửa tròn: ảnh cưới nằm trong đĩa trăng, phần khuất của đúng đêm cưới phủ bóng lên ảnh
function cuaTrang(dem, anh, ma) {
  return raw(`<svg class="cua-trang" viewBox="-6 -6 112 112" aria-hidden="true" focusable="false"><defs><clipPath id="${ma}"><circle cx="50" cy="50" r="48"/></clipPath><filter id="${ma}-mem" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs><circle class="quang" cx="50" cy="50" r="53.5"/><g clip-path="url(#${ma})">${anh ? `<image class="trang-anh" href="${esc(anh)}" x="-4" y="-4" width="108" height="108" preserveAspectRatio="xMidYMid slice"/>` : '<rect class="trang-sang" width="100" height="100"/>'}<g filter="url(#${ma}-mem)"><path class="trang-khuat" fill-rule="evenodd" d="M50 -4A54 54 0 1 1 50 104A54 54 0 1 1 50 -4Z ${duongSang(dem)}"${lat(dem)}/></g></g><circle class="quang-trong" cx="50" cy="50" r="48"/></svg>`);
}

// Ô cửa cắt khuôn hình con số: ảnh nhìn qua chữ số, mép cắt đổ bóng vào trong
function cuaSo(so, anh, ma) {
  const chu = cls => `<text class="so-chu ${cls}" x="180" y="214" text-anchor="middle">${so}</text>`;
  return raw(`<svg class="cua-so${anh ? '' : ' khong-anh'}" viewBox="0 0 360 240" aria-hidden="true" focusable="false"><defs><clipPath id="${ma}">${chu('')}</clipPath><filter id="${ma}-lom" x="-10%" y="-10%" width="120%" height="125%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dy="6" result="d"/><feGaussianBlur in="d" stdDeviation="3.5" result="m"/><feComposite in="SourceAlpha" in2="m" operator="out" result="r"/><feFlood flood-color="#140804" flood-opacity=".75"/><feComposite in2="r" operator="in" result="b"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="b"/></feMerge></filter></defs><g filter="url(#${ma}-lom)"><g clip-path="url(#${ma})">${anh ? `<image class="so-anh" href="${esc(anh)}" x="-45" y="-115" width="450" height="450" preserveAspectRatio="xMidYMid slice"/>` : ''}<rect class="so-phu" x="-10" y="-10" width="380" height="260"/></g></g>${chu('so-vien')}</svg>`);
}

const cungNgay = (a, b) => String(a || '').slice(0, 10) === String(b || '').slice(0, 10);
const ngayChu = p => p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '';
// Âm lịch của đúng ngày cưới: lấy từ buổi lễ nào cùng ngày có ghi, không tự suy đoán
const amLich = ({ events, date }) => events.find(e => e.lunar && cungNgay(e.date, date))?.lunar || '';
const viTriChinh = ({ events, main }) => Math.max(0, events.indexOf(main));
const chuDau = s => (s || '').trim().charAt(0).toLocaleUpperCase('vi');
const kep = x => Math.max(0, Math.min(1, x));

// Chạy fn theo cuộn trang, gom theo khung hình
function theoCuon(fn) {
  let cho = false;
  const chay = () => { cho = false; fn(innerHeight); };
  const hen = () => { if (!cho) { cho = true; requestAnimationFrame(chay); } };
  addEventListener('scroll', hen, { passive: true });
  addEventListener('resize', hen, { passive: true });
  chay();
}

// Phần tử vào khung nhìn thì thêm lớp "hien" (một lần)
function khiThay(cacPhanTu, tiLe = 0.2) {
  if (!('IntersectionObserver' in window)) return cacPhanTu.forEach(x => x.classList.add('hien'));
  const io = new IntersectionObserver(ds => ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add('hien');
    io.unobserve(d.target);
  }), { threshold: tiLe });
  cacPhanTu.forEach(x => io.observe(x));
}

// Lịch tháng cưới: ngày cưới đóng triện tròn, ngày có lễ khác gạch chân, mỗi ô kèm trăng nhỏ (chủ đề trăng hiện ra)
function bangThang({ date, events }) {
  const p = parts(date);
  if (!p) return '';
  const coLe = new Set(events.map(e => parts(e.date)).filter(x => x && x.y === p.y && x.mo === p.mo).map(x => x.d));
  const vongVe = raw('<svg class="vong" viewBox="0 0 60 60" aria-hidden="true" focusable="false"><circle cx="30" cy="30" r="27" pathLength="100"/></svg>');
  return html`
  <table class="luoi">
    <caption class="sh-sr">Lịch tháng ${p.mo} năm ${p.y}</caption>
    <thead><tr>${THU_NGAN.map((t, i) => html`<th scope="col" abbr="${THU_DAY_DU[i]}">${t}</th>`)}</tr></thead>
    <tbody>${luoiThang(p.y, p.mo).map(tuan => html`<tr${tuan.includes(p.d) ? raw(' class="tuan-cuoi"') : ''}>${tuan.map(d => d ? html`<td data-ngay="${d}" class="${d === p.d ? 'ngay-cuoi' : coLe.has(d) ? 'ngay-le' : ''}"><span class="o-so">${d}${d === p.d ? vongVe : ''}</span>${veTrang(trangDem(p.y, p.mo, d), 'o-trang')}${d === p.d ? html`<span class="sh-sr">, ngày cưới</span>` : ''}</td>` : html`<td></td>`)}</tr>`)}</tbody>
  </table>`;
}

function bangLe({ events, places, date, main }) {
  const goc = parts(date);
  return html`
  <ol class="le-ds">
    ${events.map((e, i) => {
      const p = parts(e.date);
      const noi = [e.venue, e.address].filter(Boolean).join(', ');
      const duong = places.find(x => x.address && x.address === e.address)?.url || (noi ? mapUrl({ address: noi }) : '');
      const chuongTrinh = Array.isArray(e.program) ? e.program.filter(x => x && x.label) : [];
      const trongThang = p && goc && p.y === goc.y && p.mo === goc.mo;
      return html`
      <li data-ev="${i}">
        <details name="bang-le" data-ngay="${trongThang ? p.d : ''}"${e === main ? raw(' open') : ''}>
          <summary>
            <span class="gio">${fmt.time(e.date)}</span>
            <span class="viec"><b>${e.title}</b>${e.venue ? html`<span class="viec-noi">${e.venue}</span>` : ''}${p && !cungNgay(e.date, date) ? html`<span class="viec-noi">${p.weekday}, ngày ${p.d} tháng ${p.mo}</span>` : ''}</span>
            <span class="cham-dan" aria-hidden="true"></span>
            <span class="mo-dong" aria-hidden="true"></span>
          </summary>
          <div class="the-le">
            <p>${ngayChu(p)}</p>
            ${e.lunar ? html`<p>${e.lunar}</p>` : ''}
            ${e.address ? html`<p>${br(e.address)}</p>` : ''}
            <p class="lien-ket">
              ${duong ? html`<a href="${duong}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
              ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
            </p>
          </div>
        </details>
        ${chuongTrinh.length ? html`<ul class="nghi">${chuongTrinh.map(x => html`<li><span class="gio-phu">${x.time || ''}</span><span class="viec-phu">${x.label}</span></li>`)}</ul>` : ''}
      </li>`;
    })}
  </ol>`;
}

const haiHo = (families, ma) => families.length ? html`
  <div class="ho ${ma}"${ma === 'ho-dau' ? raw(' id="hai-ho"') : ''}>
    ${families.map(f => html`
    <div>
      <p class="ho-ben">${f.side}</p>
      ${f.father ? html`<p>Ông ${f.father}</p>` : ''}
      ${f.mother ? html`<p>Bà ${f.mother}</p>` : ''}
      ${f.address ? html`<p class="nho">${br(f.address)}</p>` : ''}
    </div>`)}
  </div>` : '';

const FONT = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600';
const NHAN_MO = [
  ['lich-boc-co-dien', 'Lật tờ lịch ngày lành', 'hoặc vuốt tờ thiệp lên'],
  ['so-gia-pha-bia-vai', 'Mở sổ lễ', 'hoặc vuốt bìa sang trái'],
  ['nien-lich-thien-van', 'Đón đêm trăng cưới', 'hoặc vuốt lên'],
  ['thuc-don-hen-gap', 'Mở hai cánh thiệp', 'hoặc vuốt ngang để mở'],
];

export default defineTheme({
  id: 'so-tay-nien-lich',
  name: 'Sổ Tay Niên Lịch',
  version: '1.0.0',
  tier: 'premium',
  layout: 'split',
  voice: 'trang-trong',
  themeColor: '#F7F3E9',
  tagline: 'Con số ngày cưới là ô cửa nhìn vào ảnh: lật tờ bìa, xem lịch tháng, ngày âm và bảng giờ lễ thẳng hàng.',
  fonts: `${FONT}&family=Noto+Serif+Display:ital,wght@0,300;0,400;0,700;1,300&display=swap`,
  gateMs: 300,
  moment: {
    id: 'almanac-leaf-settle',
    verb: 'turn',
    verbLabel: 'Lật tờ lịch ngày lành',
    trigger: 'click',
    durationMs: 300,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-settle',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '5:6', label: 'Ảnh chân dung đôi uyên ương' },
      album: { min: 2, ideal: 5, max: 12 },
      thanks: { aspect: '3:4', label: 'Ảnh lời hẹn cuối thiệp' },
    },
  },
  topics: [
    {
      id: 'lich-boc-co-dien', name: 'Tờ lịch ngà son', tone: 'trang-trong', desc: 'Giấy ngà dày, ô cửa số cắt khuôn, dải lịch son trầm; ảnh lớn bên trái, tờ lời mời gối lên ảnh.',
      swatch: ['#F7F3E9', '#8F261C'], themeColor: '#F7F3E9',
      vars: {
        '--sh-bg': '#F3EDE0', '--sh-surface': '#FCF8EF', '--sh-ink': '#1F1A17', '--sh-accent': '#8F261C', '--sh-accent-ink': '#FFF6EA',
        '--sh-foil': '#B08A4A', '--sh-soft': 'rgba(31, 26, 23, 0.18)', '--sh-panel': '#FCF8EF',
        '--sh-font-display': "'Noto Serif Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--nl-mo': '#5C514A', '--nl-nhan': '#8F261C', '--nl-ke': 'rgba(143, 38, 28, 0.28)',
        '--nl-dai': '#7C1F17', '--nl-dai-chu': '#FFF3E4', '--nl-dai-nhan': '#F2D8A7',
      },
    },
    {
      id: 'so-gia-pha-bia-vai', name: 'Sổ lễ bìa vải chàm', tone: 'trang-trong', desc: 'Bìa vải chàm ép nhũ mở như cuốn sổ; gáy sổ làm mục lục, hai họ đứng đầu, ảnh dán trang bên phải.',
      swatch: ['#1D2C42', '#F5F2EB'], themeColor: '#1D2C42',
      fonts: `${FONT}&family=EB+Garamond:ital,wght@0,400;0,500;0,700;1,400&display=swap`,
      vars: {
        '--sh-bg': '#EFEAE0', '--sh-surface': '#FAF7F0', '--sh-ink': '#18202B', '--sh-accent': '#1D2C42', '--sh-accent-ink': '#F5F2EB',
        '--sh-foil': '#C9AE74', '--sh-soft': 'rgba(24, 32, 43, 0.2)', '--sh-panel': '#FAF7F0',
        '--sh-font-display': "'EB Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--nl-mo': '#47505E', '--nl-nhan': '#73541E', '--nl-ke': 'rgba(24, 32, 43, 0.22)',
        '--nl-dai': '#1D2C42', '--nl-dai-chu': '#F5F2EB', '--nl-dai-nhan': '#DCC28A',
      },
    },
    {
      id: 'nien-lich-thien-van', name: 'Niên lịch tuần trăng', tone: 'than-mat', desc: 'Trời đêm xanh Phổ, ảnh trong đĩa trăng đúng pha đêm cưới; lịch tháng kèm tuần trăng, giờ lễ theo một trục.',
      swatch: ['#0F1E33', '#C9A45C'], themeColor: '#0F1E33',
      fonts: `${FONT}&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap`,
      vars: {
        '--sh-bg': '#0F1E33', '--sh-surface': '#172A45', '--sh-ink': '#F3EFE3', '--sh-accent': '#D3AF68', '--sh-accent-ink': '#10203A',
        '--sh-foil': '#D3AF68', '--sh-soft': 'rgba(243, 239, 227, 0.22)', '--sh-panel': '#172A45',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--nl-mo': '#C2CAD6', '--nl-nhan': '#E0C183', '--nl-ke': 'rgba(211, 175, 104, 0.36)',
        '--nl-dai': '#081323', '--nl-dai-chu': '#F3EFE3', '--nl-dai-nhan': '#E0C183',
      },
    },
    {
      id: 'thuc-don-hen-gap', name: 'Thực đơn hẹn gặp', tone: 'than-mat', desc: 'Thiệp cổng hai cánh ô liu mở ra ảnh tràn màn; tấm thực đơn nổi trên ảnh, lịch một tuần cưới, giờ lễ nối bằng hàng chấm.',
      swatch: ['#F8F4EA', '#9A432C'], themeColor: '#233326',
      fonts: `${FONT}&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,700;1,9..144,300&display=swap`,
      vars: {
        '--sh-bg': '#E5DAC6', '--sh-surface': '#F9F5EB', '--sh-ink': '#233326', '--sh-accent': '#9A432C', '--sh-accent-ink': '#FFF8F0',
        '--sh-foil': '#B98A52', '--sh-soft': 'rgba(35, 51, 38, 0.22)', '--sh-panel': '#F9F5EB',
        '--sh-font-display': "'Fraunces', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--nl-mo': '#4A594B', '--nl-nhan': '#893A25', '--nl-ke': 'rgba(35, 51, 38, 0.22)',
        '--nl-dai': '#233326', '--nl-dai-chu': '#F8F4EA', '--nl-dai-nhan': '#EDBE92',
      },
    },
  ],
  defaults: {
    texts: {
      coverKicker: 'Thiệp mời Lễ Thành Hôn',
      calendarTitle: 'Ngày lành đã chọn',
      programTitle: 'Bảng giờ lễ',
      programHint: 'Chạm vào từng lễ để xem đường đi và lưu lịch.',
      familyTitle: 'Hai gia đình',
      menuTitle: 'Thực đơn tiệc cưới',
      rsvpTitle: 'Hồi âm',
      rsvpLead: 'Xin quý khách báo tin trước để hai gia đình sắp chỗ được chu đáo.',
      albumTitle: 'Những khung hình trước ngày cưới',
      giftTitle: 'Mừng cưới',
      giftLead: 'Quý khách ở xa muốn gửi quà mừng có thể dùng thông tin dưới đây.',
      wishTitle: 'Sổ lời chúc',
      thanks: 'Rất hân hạnh được đón tiếp',
    },
  },

  scenes: [
    /* ===== 1. Bìa nhiều lớp ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, texts: t, date, guest, img } = ctx;
        const p = parts(date), am = amLich(ctx), anh = img('hero', 0);
        const dem = p ? trangDem(p.y, p.mo, p.d) : null;
        return html`
        ${anh ? html`<div class="bia-canh" aria-hidden="true"><img src="${anh}" alt=""></div>` : ''}
        <div class="to">
          <p class="to-nhan">${t.coverKicker}</p>
          <h1 class="to-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></h1>
          ${p ? html`
          <div class="cua">${cuaSo(p.dd, anh, 'nl-cat-bia')}${cuaTrang(dem, anh, 'nl-trang-bia')}</div>
          <p class="to-ngay"><span>${p.weekday},</span> <span>ngày <b>${p.d}</b></span> <span>tháng ${p.mo} năm ${p.y}</span></p>` : ''}
          ${am ? html`<p class="to-am">${am}</p>` : ''}
          <div class="to-chan">
            <p class="to-khach">Trân trọng kính mời <b>${guest('quý khách')}</b></p>
            <button type="button" class="to-nut" data-open>${NHAN_MO.map(([id, nut]) => html`<span data-cho="${id}">${nut}</span>`)}</button>
            <p class="to-vuot">${NHAN_MO.map(([id, , vuot]) => html`<span data-cho="${id}">${vuot}</span>`)}</p>
          </div>
          <span class="to-bong" aria-hidden="true"></span>
          <span class="to-sang" aria-hidden="true"></span>
        </div>`;
      },
      mount(el, ctx) {
        el.querySelector('[data-open]')?.addEventListener('click', () => ctx.open());
        const to = el.querySelector('.to');
        if (!to || ctx.reduced) return;
        const dat = (k, v) => el.style.setProperty(k, v);
        // Ánh sáng trên giấy và ảnh sau ô cửa đi theo con trỏ hoặc ngón tay
        el.addEventListener('pointermove', e => {
          if (ctx.opened) return;
          const r = to.getBoundingClientRect();
          const x = kep((e.clientX - r.left) / r.width), y = kep((e.clientY - r.top) / r.height);
          dat('--sx', `${(x * 100).toFixed(1)}%`);
          dat('--sy', `${(y * 100).toFixed(1)}%`);
          dat('--nx', (x * 2 - 1).toFixed(3));
          dat('--ny', (y * 2 - 1).toFixed(3));
        });
        // Vuốt tờ thiệp để mở: hướng vuốt theo cách mở của từng chủ đề
        let keo = null;
        // Sổ lễ vuốt sang trái, thiệp cổng vuốt ngang chiều nào cũng được, còn lại vuốt lên
        const quang = (dx, dy) => ctx.topic === 'so-gia-pha-bia-vai' ? -dx : ctx.topic === 'thuc-don-hen-gap' ? Math.abs(dx) : -dy;
        to.addEventListener('pointerdown', e => {
          if (ctx.opened || e.target.closest('button')) return;
          keo = { x: e.clientX, y: e.clientY, d: 0 };
          try { to.setPointerCapture(e.pointerId); } catch {}
          el.classList.add('dang-keo');
        });
        to.addEventListener('pointermove', e => {
          if (!keo) return;
          keo.d = Math.max(0, quang(e.clientX - keo.x, e.clientY - keo.y));
          dat('--keo', Math.min(1, keo.d / 240).toFixed(3));
        });
        const tha = () => {
          if (!keo) return;
          const mo = keo.d > 70;
          keo = null;
          el.classList.remove('dang-keo');
          if (mo) ctx.open();
          else dat('--keo', '0');
        };
        to.addEventListener('pointerup', tha);
        to.addEventListener('pointercancel', tha);
      },
    },

    /* ===== 2. Trang lời mời ===== */
    {
      id: 'trang-lich', label: 'Lời mời', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { names: n, texts: t, date, events, families, guest, img } = ctx;
        const p = parts(date), am = amLich(ctx), chinh = viTriChinh(ctx), anh = img('hero', 0);
        const dem = p ? trangDem(p.y, p.mo, p.d) : null;
        return html`
        <div class="so">
          <nav class="gay" aria-label="Mục lục thiệp">
            <p class="gay-dau" aria-hidden="true">${chuDau(n.first)}<i>&amp;</i>${chuDau(n.second)}</p>
            <a href="#loi-moi">Lời mời</a>
            ${families.length ? html`<a href="#hai-ho">Hai họ</a>` : ''}
            <a href="#le-cuoi">Lịch lễ</a>
            <a href="#hoi-am">Hồi âm</a>
          </nav>

          <div class="canh">
            ${anh ? html`<figure class="canh-anh"><img src="${anh}" alt="Ảnh cưới của ${n.first} và ${n.second}"></figure>` : ''}
            ${p ? html`<div class="canh-trang">${cuaTrang(dem, anh, 'nl-trang-canh')}<p>Đêm cưới ${dem.ten}</p></div>` : ''}
          </div>

          ${haiHo(families, 'ho-dau')}

          <div class="mat">
            <header class="moi" id="loi-moi">
              <p class="moi-kinh"><span class="v-trang">Trân trọng kính mời</span><span class="v-than">Thân mời</span></p>
              <p class="moi-khach"><span class="v-trang">${guest('Quý khách')}</span><span class="v-than">${guest('bạn')}</span></p>
              <p class="moi-loi"><span class="v-trang">đến dự Lễ Thành Hôn của</span><span class="v-than">đến chung vui trong ngày cưới của</span></p>
              <h2 class="doi"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></h2>
            </header>

            ${p ? html`
            <div class="ngay">
              <p class="ngay-thu">${p.weekday}</p>
              <p class="ngay-so">${p.d}</p>
              <p class="ngay-thang"><span>Tháng ${p.mo}</span> <span>năm ${p.y}</span></p>
              ${am ? html`<p class="ngay-am">${am}</p>` : ''}
            </div>` : ''}

            <div class="noi">
              ${events.map((e, i) => {
                const q = parts(e.date);
                return html`
                <div class="cho${i === chinh ? ' chinh' : ''}" data-ev="${i}">
                  <p class="cho-luc">${e.title} lúc <strong>${fmt.time(e.date)}</strong>${q && !cungNgay(e.date, date) ? html`, ngày ${q.d} tháng ${q.mo}` : ''}</p>
                  ${e.venue ? html`<p class="cho-ten">${e.venue}</p>` : ''}
                  ${e.address ? html`<p class="cho-dc">${br(e.address)}</p>` : ''}
                </div>`;
              })}
              <p class="nut-hang"><a class="sh-btn" href="#hoi-am">Hồi âm tham dự</a><a class="nut-phu" href="#le-cuoi">Xem giờ lễ</a></p>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        // Nơi hiện ở đầu thiệp: buổi chính; nhóm khách không dự buổi chính thì lấy buổi đầu tiên họ được mời
        const cho = [...el.querySelectorAll('.cho')];
        const hien = cho.find(x => !x.hidden && x.classList.contains('chinh')) || cho.find(x => !x.hidden);
        cho.forEach(x => x.classList.toggle('chinh', x === hien));
        if (ctx.reduced) return;
        // Cuộn xuống: ảnh trôi chậm hơn tờ giấy, tạo chiều sâu
        theoCuon(() => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--cuon', kep(-r.top / Math.max(1, r.height)).toFixed(3));
        });
      },
    },

    /* ===== 3. Dải lịch ngày lành ===== */
    {
      id: 'ngay-lanh', label: 'Lịch ngày cưới', provides: ['when', 'countdown'], when: ctx => !!parts(ctx.date),
      render: ctx => {
        const { texts: t, date } = ctx;
        const p = parts(date), am = amLich(ctx), dem = trangDem(p.y, p.mo, p.d);
        return html`
        <p class="so-nen" aria-hidden="true">${p.d}</p>
        <div class="nl">
          <header class="nl-dau">
            <p class="nl-nhan">${t.calendarTitle}</p>
            <h2><span>Tháng ${p.mo}</span> <span>năm ${p.y}</span></h2>
            ${veTrang(dem, 'nl-trang')}
            ${am ? html`<p class="nl-am">${am}</p>` : ''}
          </header>
          ${bangThang(ctx)}
          <div class="con-lai">
            <p>Còn lại đến giờ vui</p>
            ${countdown(ctx)}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        if (ctx.reduced) return;
        el.classList.add('cho-ve');
        khiThay([el.querySelector('.luoi')].filter(Boolean), 0.5);
      },
    },

    /* ===== 4. Bảng giờ lễ ===== */
    {
      id: 'le-cuoi', label: 'Bảng giờ lễ', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { texts: t, families } = ctx;
        const thucDon = Array.isArray(t.menu) ? t.menu.filter(m => m && m.dish) : [];
        return html`
        <div class="le">
          <div class="bang-le">
            <h2>${t.programTitle}</h2>
            <p class="le-goi">${t.programHint}</p>
            ${bangLe(ctx)}
          </div>
          ${thucDon.length ? html`
          <div class="thuc-don">
            <h3>${t.menuTitle}</h3>
            <dl>${thucDon.map(m => html`<div><dt>${m.course || ''}</dt><dd>${m.dish}</dd></div>`)}</dl>
          </div>` : ''}
          ${families.length ? html`<div class="le-ho"><h3>${t.familyTitle}</h3>${haiHo(families, 'ho-sau')}</div>` : ''}
        </div>`;
      },
      mount(el, ctx) {
        const ds = el.querySelector('.le-ds');
        const dong = [...el.querySelectorAll('.le-ds > li')];
        const the = dong.map(li => li.querySelector('details'));
        if (!dong.some((li, i) => !li.hidden && the[i].open)) {
          const i = dong.findIndex(li => !li.hidden);
          if (i >= 0) the[i].open = true;
        }
        // Dòng lễ đang mở thì ngày của lễ đó được khoanh trên lịch tháng
        const danhDau = () => {
          const ngay = new Set(the.filter((d, i) => d.open && !dong[i].hidden).map(d => d.dataset.ngay));
          document.querySelectorAll('#ngay-lanh td[data-ngay]').forEach(td => td.classList.toggle('dang-xem', ngay.has(td.dataset.ngay)));
        };
        the.forEach(d => d.addEventListener('toggle', danhDau));
        danhDau();
        if (ctx.reduced || !ds) return;
        // Sợi chỉ vàng chạy dọc bảng giờ theo nhịp cuộn
        ds.classList.add('cho-chay');
        theoCuon(cao => {
          const r = ds.getBoundingClientRect();
          ds.style.setProperty('--tien', kep((cao * 0.82 - r.top) / Math.max(1, r.height)).toFixed(3));
        });
      },
    },

    /* ===== 5. Hồi âm ===== */
    {
      id: 'hoi-am', label: 'Hồi âm', provides: ['rsvp'],
      render: ctx => {
        const { names: nm, texts: t, date, main } = ctx;
        const p = parts(date);
        return html`
        <div class="ha">
          <div class="ha-dau">
            <p class="ha-dau-chu" aria-hidden="true">${chuDau(nm.first)}<i>&amp;</i>${chuDau(nm.second)}</p>
            <h2>${t.rsvpTitle}</h2>
            <p>${t.rsvpLead}</p>
            <p class="ha-ngay">${ngayChu(p)}</p>
            ${main?.venue ? html`<p class="ha-noi" data-ev="${viTriChinh(ctx)}">${main.venue}</p>` : ''}
          </div>
          ${rsvpForm(ctx, { submit: 'Gửi hồi âm', wish: false, notePlaceholder: 'Ăn chay, đi cùng em bé…' })}
        </div>`;
      },
      mount(el, ctx) {
        const o = el.querySelector('input[name="note"]');
        const nhan = o?.closest('label')?.querySelector('span');
        if (!nhan) return;
        const goc = [nhan.textContent, o.placeholder];
        // Chủ đề thực đơn: ô ghi chú dùng để dặn món và chỗ ngồi
        const doi = id => {
          const thucDon = id === 'thuc-don-hen-gap';
          nhan.textContent = thucDon ? 'Dặn món và chỗ ngồi' : goc[0];
          o.placeholder = thucDon ? 'Ăn chay, ngồi bàn bạn học…' : goc[1];
        };
        doi(ctx.topic);
        ctx.on('topic', t => doi(t.id));
      },
    },

    /* ===== 6. Ảnh cưới ===== */
    {
      id: 'anh-cuoi', label: 'Ảnh cưới', provides: ['album'], when: ctx => ctx.has('album'),
      render: ({ album, captions, texts: t, img }) => {
        const bia = img('hero', 0);
        const tatCa = album.map((src, i) => ({ src, chu: captions[i] || '', so: i + 1 }));
        const con = tatCa.filter(a => a.src !== bia);
        return html`
        <h2>${t.albumTitle}</h2>
        <div class="bo-anh">
          ${(con.length ? con : tatCa).slice(0, 10).map(a => html`
          <figure>
            <div class="khung"><img src="${a.src}" alt="${a.chu || `Ảnh cưới ${a.so}`}" loading="lazy" decoding="async"></div>
            ${a.chu ? html`<figcaption>${a.chu}</figcaption>` : ''}
          </figure>`)}
        </div>`;
      },
      mount(el, ctx) {
        if (ctx.reduced) return;
        el.classList.add('cho-ve');
        khiThay([...el.querySelectorAll('figure')], 0.15);
      },
    },

    /* ===== 7. Mừng cưới và lời chúc ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới và lời chúc', provides: ['gift', 'guestbook'],
      render: ctx => html`
        <div class="mc">
          ${ctx.has('gift') ? html`
          <div class="qua">
            <h2>${ctx.texts.giftTitle}</h2>
            <p>${ctx.texts.giftLead}</p>
            <div class="tai-khoan">${ctx.accounts.map(a => {
              const qr = qrUrl(a, plain(`Mung cuoi ${ctx.names.first} ${ctx.names.second}`).slice(0, 50));
              return html`
              <div class="tk">
                ${qr ? html`<img class="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="112" height="112">` : ''}
                <div>
                  <p class="tk-ai">${a.who}</p>
                  <p>${a.bank}</p>
                  <p class="tk-so">${a.number}</p>
                  <p class="tk-ten">${a.name}</p>
                  <button type="button" class="chep" data-copy="${a.number}">Chép số tài khoản</button>
                </div>
              </div>`;
            })}</div>
          </div>` : ''}
          <div class="chuc">
            <h2>${ctx.texts.wishTitle}</h2>
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
            ${wishList(ctx)}
          </div>
        </div>`,
      mount(el, ctx) {
        if (ctx.guest) {
          const note = encodeURIComponent(`Mung cuoi ${plain(ctx.guest)}`.slice(0, 50));
          el.querySelectorAll('img.qr').forEach(i => { i.src = i.src.replace(/addInfo=[^&]*/, `addInfo=${note}`); });
        }
        el.querySelectorAll('.chep').forEach(b => b.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Đã chép'; } catch { b.textContent = b.dataset.copy; }
          setTimeout(() => { b.textContent = 'Chép số tài khoản'; }, 2000);
        }));
      },
    },

    /* ===== 8. Lời hẹn ===== */
    {
      id: 'hen-gap', kind: 'finale', label: 'Lời hẹn',
      render: ({ names: n, texts: t, date, img, guest }) => {
        const src = img('thanks', 0), p = parts(date);
        return html`
        ${src ? html`<figure class="hg-anh"><img src="${src}" alt="" loading="lazy"></figure>` : ''}
        <div class="hg">
          <p>${t.thanks} <b>${guest('quý khách')}</b></p>
          <p class="hg-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
          ${p ? html`<p class="hg-ngay">${ngayChu(p)}</p>` : ''}
        </div>`;
      },
    },
  ],
});

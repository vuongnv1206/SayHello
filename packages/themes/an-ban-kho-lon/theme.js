// Mẫu "Ấn Bản Khổ Lớn": thiệp cưới là một quyển sách ảnh khổ lớn dàn theo lưới 12 cột.
//   Bìa: quyển sách thật có bề dày, tên ép nhũ, đai giấy ghi tên khách. Chạm hoặc kéo bìa để mở theo lớp:
//   đai trượt ra, bìa lật, tờ giấy can nhấc lên, ảnh lên màu và tên đôi được xếp vào trang.
//   Cột lề (máy tính, 3/12) luôn ghim tên đôi, ngày dương và âm lịch, mục lục chương và nút hồi âm.
//   Điện thoại: cột lề thu thành thanh chương mỏng dính ở mép trên.
//   Khoảnh khắc chữ ký "develop-register": tới chương nào, bốn dấu căn trang trượt khít vào góc ảnh,
//   ảnh chuyển từ sắc giấy ảnh bạc sang màu thật trong 420ms. Bấm mục lục thì chạy lại.
//   Bốn chủ đề đổi chất liệu bìa, bố cục, khung và nhịp đọc bằng html[data-topic] trong theme.css.
// Mức chuyển động: chỉ CSS và IntersectionObserver. lite: bìa mở tức thì, không giấy can, ảnh hiện màu
//   thật ngay, dấu căn đứng yên.
// Ảnh dùng: images.hero (bìa và chương 01), album[] (chương 03), images.thanks (trang cuối).
import { defineTheme, html, raw, br, plain, parts, mapUrl, qrUrl, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const hai = n => String(n).padStart(2, '0');
const LA_MA = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
const laMa = i => LA_MA[i] || String(i + 1);

// Bốn dấu chữ thập căn trang in (chuỗi tĩnh tự viết)
const DAU = raw(['d1', 'd2', 'd3', 'd4'].map(c => `<i class="dau ${c}" aria-hidden="true"></i>`).join(''));
const khung = (src, alt, thuocTinh = 'loading="lazy" decoding="async"') => html`
  <div class="bao"><div class="khung"><img src="${src}" alt="${alt}" ${raw(thuocTinh)}></div>${DAU}</div>`;

// Số ký tự của tên dài nhất: CSS dùng để phóng tên hết bề ngang mà không vỡ dòng
const doDai = n => Math.max(7, [...n.first.normalize('NFC')].length, [...n.second.normalize('NFC')].length);

// Âm lịch của ngày cưới: lấy ở buổi lễ chính, nếu thiếu thì lấy buổi khác cùng ngày
const amLich = ({ main, events, date }) => main?.lunar
  || events.find(e => e.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10))?.lunar
  || '';

const chiDuong = (ctx, e) => {
  if (!ctx.has('map') && !e.address) return '';
  const p = ctx.places.find(x => x.address && x.address === e.address);
  return p ? p.url : e.address ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '';
};

// Hai giọng lời mời cùng nằm trong HTML, chủ đề chọn giọng bằng CSS (chạy đúng cả khi dựng trên máy chủ)
const haiGiong = (trang, than) => html`<span class="g-trang">${trang}</span><span class="g-than">${than}</span>`;

const dauChuong = (so, ten, { chinh = false } = {}) => html`
  <header class="ch${chinh ? ' ch-nho' : ''}">
    <p class="ch-so" aria-hidden="true"><span class="so-thuong">${hai(so)}</span><span class="so-la">${laMa(so - 1)}</span></p>
    ${chinh ? html`<p class="ch-ten">${ten}</p>` : html`<h2 class="ch-ten">${ten}</h2>`}
    <p class="ch-trang">trang ${so}</p>
  </header>`;

const tenDoi = (n, the) => {
  const trong = html`<span class="t1">${n.first}</span> <span class="va">&amp;</span> <span class="t2">${n.second}</span>`;
  const tong = [...`${n.first} & ${n.second}`.normalize('NFC')].length;
  return html`<div class="ten-bao" style="--n:${doDai(n)};--tong:${tong}">${the === 'h1' ? html`<h1 class="ten">${trong}</h1>` : html`<h2 class="ten">${trong}</h2>`}</div>`;
};

const MUC = [
  { id: 'thu-moi', ten: 'Thư mời' },
  { id: 'nghi-le', ten: 'Lịch lễ' },
  { id: 'bo-anh', ten: 'Bộ ảnh' },
  { id: 'hoi-am', ten: 'Hồi âm' },
];

export default defineTheme({
  id: 'an-ban-kho-lon',
  name: 'Ấn Bản Khổ Lớn',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'folio', archetype: 'luoi-12-cot', margin: '3/12' },
  voice: 'trang-trong',
  // Lời của phần dùng chung viết trung tính để hợp cả chủ đề trang trọng lẫn thân mật
  voiceText: {
    namePh: 'Họ và tên',
    sideLabel: 'Khách của',
    pickEvents: 'Sẽ dự buổi nào?',
    attendYes: 'Sẽ đến dự',
    attendNo: 'Không đến được',
    thanksYes: 'Cảm ơn {name}! Hẹn gặp trong ngày vui.',
    thanksNo: 'Cảm ơn {name} đã hồi âm. Hẹn gặp vào dịp khác.',
    thanksWish: 'Cảm ơn lời chúc tốt đẹp!',
    sendFail: 'Gửi chưa thành công, xin thử lại.',
    countdownDone: 'Ngày vui đã đến',
    firstWish: 'Trang lưu bút đang chờ lời chúc đầu tiên.',
  },
  themeColor: '#F5F2EB',
  tagline: 'Sách ảnh cưới khổ lớn: lưới 12 cột, tên cỡ đại, cột lề ghi chú dẫn tới phiếu hồi âm.',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
  gateMs: 420, // đai giấy trượt ra, bìa lật, trang đầu hiện: trọn trong <= 420ms
  moment: {
    id: 'develop-register',
    verb: 'register',
    verbLabel: 'Căn lưới & hiện ảnh ấn bản',
    trigger: 'scroll-and-click',
    durationMs: 420,
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'optional' },
  slots: {
    images: {
      hero: { required: true, aspect: '3:4', label: 'Chân dung khổ lớn (bìa và trang thư mời)' },
      album: { min: 2, ideal: 5, max: 14, label: 'Album ảnh cưới' },
      thanks: { aspect: '3:4', label: 'Ảnh trang cuối' },
    },
  },
  topics: [
    {
      id: 'thuc-vat-ep-kho', name: 'Thực vật ép khô', tone: 'than-mat', desc: 'Giấy bảo tàng kem ngà, xanh lá khô, ảnh bồi như mẫu vật kèm phiếu ghi chú.',
      swatch: ['#F5F2EB', '#3E5641'], themeColor: '#F5F2EB',
      vars: {
        '--sh-bg': '#F5F2EB', '--sh-surface': '#FBF9F4', '--sh-ink': '#20231F', '--sh-accent': '#3E5641', '--sh-accent-ink': '#F8F6EF',
        '--sh-foil': '#9A8A62', '--sh-soft': 'rgba(32,35,31,0.2)', '--sh-panel': '#FBF9F4',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--ab-mo': '#4F554B', '--ab-le': '#2F4234', '--ab-le-chu': '#F4EFE0', '--ab-le-mo': '#CDD3C1', '--ab-le-nhan': '#EBD49A',
      },
    },
    {
      id: 'so-kien-truc', name: 'Sổ kiến trúc', tone: 'trang-trong', desc: 'Giấy xám xương kẻ ô, đường đo kích thước, lịch lễ dạng bảng thông số, ảnh theo mô-đun.',
      swatch: ['#EFECE6', '#1E1E1E'], themeColor: '#EFECE6',
      fonts: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,200..600&display=swap',
      vars: {
        '--sh-bg': '#EFECE6', '--sh-surface': '#F7F5F1', '--sh-ink': '#1E1E1E', '--sh-accent': '#262523', '--sh-accent-ink': '#F7F5F1',
        '--sh-foil': '#6E6A63', '--sh-soft': 'rgba(30,30,30,0.24)', '--sh-panel': '#F7F5F1',
        '--sh-font-display': "'Archivo', 'Be Vietnam Pro', system-ui, sans-serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--ab-mo': '#55514B', '--ab-le': '#232220', '--ab-le-chu': '#F2EFE8', '--ab-le-mo': '#C2BDB2', '--ab-le-nhan': '#F2EFE8',
      },
    },
    {
      id: 'nha-hat-kich', name: 'Chương trình nhà hát', tone: 'trang-trong', desc: 'Giấy cotton trắng ngà, đỏ rượu, bố cục đối xứng, lịch cưới chia từng hồi với đường kẻ đôi.',
      swatch: ['#FAF8F3', '#7E1F28'], themeColor: '#FAF8F3',
      fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,800;1,500&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&display=swap',
      vars: {
        '--sh-bg': '#FAF8F3', '--sh-surface': '#FFFEFB', '--sh-ink': '#181615', '--sh-accent': '#7E1F28', '--sh-accent-ink': '#FDF8F2',
        '--sh-foil': '#A8854A', '--sh-soft': 'rgba(24,22,21,0.22)', '--sh-panel': '#FFFEFB',
        '--sh-font-display': "'Playfair Display', Georgia, serif", '--sh-font-body': "'Newsreader', Georgia, serif",
        '--ab-mo': '#524B47', '--ab-le': '#6A1721', '--ab-le-chu': '#FDF4E6', '--ab-le-mo': '#EDD3CB', '--ab-le-nhan': '#EFD695',
      },
    },
    {
      id: 'an-ban-thu-vien', name: 'Ấn bản thư viện', tone: 'trang-trong', desc: 'Gáy vải xanh thẫm, trang giấy kem, nhãn sách giữa bìa, phiếu hồi âm kẻ dòng có dấu ngày.',
      swatch: ['#1F2D3D', '#F6F2E9'], themeColor: '#1F2D3D',
      fonts: 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=IBM+Plex+Mono:wght@500&display=swap',
      vars: {
        '--sh-bg': '#1F2D3D', '--sh-surface': '#F6F2E9', '--sh-ink': '#212733', '--sh-accent': '#76562E', '--sh-accent-ink': '#FBF7EE',
        '--sh-foil': '#8D6B3E', '--sh-soft': 'rgba(33,39,51,0.24)', '--sh-panel': '#F6F2E9',
        '--sh-font-display': "'EB Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--ab-mo': '#50545E', '--ab-le': '#18242F', '--ab-le-chu': '#F6F2E9', '--ab-le-mo': '#C9CFD8', '--ab-le-nhan': '#D5B67F',
      },
    },
  ],
  defaults: {
    texts: {
      coverKicker: 'Thiệp mời cưới',
      coverOpen: 'Mở thiệp',
      coverHint: 'Chạm bìa sách hoặc kéo bìa sang trái',
      inviteFormal: 'Trân trọng kính mời',
      inviteFormalLine: 'tới dự lễ thành hôn của chúng tôi',
      inviteWarm: 'Thân mời',
      inviteWarmLine: 'đến chung vui trong ngày cưới của chúng mình',
      chapter1: 'Thư mời cưới',
      chapter2: 'Gia đình và lịch lễ',
      chapter3: 'Album ảnh cưới',
      chapter4: 'Xác nhận tham dự',
      familiesLead: 'Hai gia đình trân trọng báo tin lễ thành hôn của các con',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpLeadFormal: 'Xin quý khách hồi âm để hai gia đình chuẩn bị chỗ ngồi thật chu đáo.',
      rsvpLeadWarm: 'Bạn báo giúp chúng mình để giữ cho bạn một chỗ ngồi thật vui nhé.',
      rsvpButton: 'Gửi hồi âm',
      appendix: 'Mừng cưới và lời chúc',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      goodbyeLead: 'Hẹn gặp',
      goodbyeTail: 'trong ngày vui',
    },
  },

  scenes: [
    /* ===== 0. Bìa ấn bản: quyển sách khổ lớn có đai giấy ghi tên khách ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, texts: t, date, city, img, guest } = ctx;
        const p = parts(date), am = amLich(ctx), src = img('hero', 0);
        return html`
        <div class="bia">
          <div class="san">
            <div class="sach">
              <div class="ruot" aria-hidden="true">${src ? html`<img src="${src}" alt="">` : ''}</div>
              <div class="canh">
                <div class="mat mat-truoc">
                  <p class="bia-dau"><span>${t.coverKicker}</span>${city ? html`<span>${city}</span>` : ''}</p>
                  ${src ? html`
                  <figure class="bia-anh">
                    <p class="kt-ngang" aria-hidden="true"><span>${fmt.short(date)}</span></p>
                    <div class="khung"><img src="${src}" alt="Ảnh cưới ${n.first} và ${n.second}" fetchpriority="high" draggable="false"></div>
                  </figure>` : ''}
                  <div class="bia-nhan">
                    ${tenDoi(n, 'h1')}
                    <p class="bia-ngay">${p ? html`<span>${p.weekday}, </span><span>${p.d} tháng ${p.mo} năm ${p.y}</span>` : ''}</p>
                  </div>
                  <div class="dai">
                    <p class="bia-khach">${haiGiong('Kính mời', 'Thân mời')} <b>${haiGiong(guest('Quý khách'), guest('bạn'))}</b></p>
                    ${am ? html`<p class="bia-am">${am}</p>` : ''}
                  </div>
                </div>
                <div class="mat mat-sau" aria-hidden="true"></div>
              </div>
            </div>
          </div>
          <div class="bia-nut">
            <button type="button" class="nut-chinh" data-open>${t.coverOpen}</button>
            <p class="goi-y">${t.coverHint}</p>
          </div>
        </div>`;
      },
      // Mở bằng nút, chạm bìa, hoặc nắm bìa kéo sang trái; ánh nhũ trượt theo ngón tay
      mount(el, ctx) {
        const sach = el.querySelector('.sach'), canh = el.querySelector('.canh');
        const mo = () => {
          if (ctx.opened) return;
          sach?.classList.remove('dang-keo');
          canh?.style.removeProperty('--mo');
          ctx.open();
        };
        el.querySelector('[data-open]')?.addEventListener('click', mo);
        if (!sach || !canh) return;
        if (ctx.reduced) { sach.addEventListener('click', mo); return; }
        let x0 = null, keo = 0, daKeo = false;
        const tha = huy => {
          if (x0 == null) return;
          x0 = null;
          sach.classList.remove('dang-keo');
          if (!huy && keo > .3) mo(); else canh.style.removeProperty('--mo');
        };
        el.addEventListener('pointermove', e => el.style.setProperty('--sang', `${Math.round(100 - (e.clientX / Math.max(1, el.clientWidth)) * 100)}%`));
        sach.addEventListener('pointerdown', e => { x0 = e.clientX; keo = 0; daKeo = false; });
        sach.addEventListener('pointermove', e => {
          if (x0 == null || ctx.opened) return;
          keo = Math.max(0, Math.min(1, (x0 - e.clientX) / (sach.offsetWidth * .55)));
          if (keo > .04 && !daKeo) { daKeo = true; sach.classList.add('dang-keo'); sach.setPointerCapture?.(e.pointerId); }
          if (daKeo) canh.style.setProperty('--mo', keo.toFixed(3));
        });
        sach.addEventListener('pointerup', () => tha(false));
        sach.addEventListener('pointercancel', () => tha(true));
        sach.addEventListener('click', () => { if (!daKeo) mo(); });
      },
    },

    /* ===== Cột lề ghi chú (máy tính) / thanh chương (điện thoại) ===== */
    {
      id: 'muc-luc', label: 'Các phần của thiệp',
      render: ctx => {
        const { names: n, texts: t, date, city, main, events, album } = ctx;
        const am = amLich(ctx), mi = events.indexOf(main);
        const muc = MUC.filter(m => m.id !== 'bo-anh' || album.length);
        return html`
        <div class="le-trong">
          <div class="le-dau">
            <p class="le-loai">${t.coverKicker}</p>
            <p class="le-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
          </div>
          <dl class="le-ngay">
            <div><dt>Dương lịch</dt><dd>${fmt.long(date)}</dd></div>
            ${am ? html`<div><dt>Âm lịch</dt><dd>${am}</dd></div>` : ''}
            ${main?.venue || city ? html`<div data-ev="${Math.max(0, mi)}"><dt>Địa điểm</dt><dd>${main?.venue || city}${main?.venue && city ? html`, ${city}` : ''}</dd></div>` : ''}
          </dl>
          <nav class="le-muc" aria-label="Các chương">
            <ol style="--so-muc:${muc.length}">
              ${muc.map(m => {
                const i = MUC.indexOf(m);
                return html`<li><a href="#${m.id}" data-ch="${m.id}"><span class="so" aria-hidden="true"><span class="so-thuong">${hai(i + 1)}</span><span class="so-la">${laMa(i)}</span></span><span>${m.ten}</span></a></li>`;
              })}
            </ol>
          </nav>
          <a class="nut-chinh le-nut" href="#hoi-am" data-ch="hoi-am">${t.rsvpButton}</a>
        </div>`;
      },
      // Khoảnh khắc chữ ký và đánh dấu chương đang đọc
      mount(el, ctx) {
        const doc = el.ownerDocument, goc = doc.documentElement;
        const khungAnh = [...doc.querySelectorAll('.sh-scene .can')];
        const lienKet = [...el.querySelectorAll('.le-muc a')];
        const hen = new Set();
        const canKhung = (f, tre) => { const t = setTimeout(() => { f.classList.add('da-can'); hen.delete(t); }, tre); hen.add(t); };
        const coIO = 'IntersectionObserver' in window;

        if (!ctx.reduced && coIO && khungAnh.length) {
          goc.classList.add('ab-cho-can');
          ctx.on('open', () => {
            const luc = performance.now();
            const io = new IntersectionObserver(ds => ds.forEach(x => {
              if (!x.isIntersecting) return;
              // Trang đầu chờ bìa lật xong và tờ giấy can nhấc lên rồi mới lên màu
              const trangDau = x.target.closest('#thu-moi') && performance.now() - luc < 600;
              canKhung(x.target, trangDau ? 240 : 120);
              io.unobserve(x.target);
            }), { threshold: .3 });
            khungAnh.forEach(f => io.observe(f));
          });
          // Bấm mục lục hoặc nút hồi âm: chương đích căn lưới lại
          doc.addEventListener('click', e => {
            const a = e.target.closest?.('a[data-ch]');
            if (!a || ctx.reduced) return;
            const ds = doc.getElementById(a.dataset.ch)?.querySelectorAll('.can') || [];
            ds.forEach(f => { f.classList.remove('da-can'); void f.offsetWidth; canKhung(f, 120); });
          });
          // Chiều sâu gắn với thao tác cuộn: ảnh trôi rất nhẹ bên trong khung
          let choVe = false;
          const troi = () => {
            choVe = false;
            const cao = innerHeight;
            for (const f of khungAnh) {
              const r = f.getBoundingClientRect();
              if (r.bottom < -40 || r.top > cao + 40) continue;
              f.style.setProperty('--p', Math.max(-1, Math.min(1, (r.top + r.height / 2 - cao / 2) / cao)).toFixed(3));
            }
          };
          addEventListener('scroll', () => { if (!choVe && !ctx.reduced) { choVe = true; requestAnimationFrame(troi); } }, { passive: true });
          ctx.on('open', () => requestAnimationFrame(troi));
        }
        ctx.on('motion', () => goc.classList.remove('ab-cho-can'));

        if (!coIO) return;
        const cuaChuong = { 'thu-moi': 'thu-moi', 'nghi-le': 'nghi-le', 'bo-anh': 'bo-anh', 'hoi-am': 'hoi-am', 'phu-luc': 'hoi-am', 'loi-ket': 'hoi-am' };
        const theoDoi = new IntersectionObserver(ds => ds.forEach(x => {
          if (!x.isIntersecting) return;
          lienKet.forEach(a => {
            if (a.dataset.ch === cuaChuong[x.target.id]) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        }), { rootMargin: '-35% 0px -60% 0px' });
        Object.keys(cuaChuong).forEach(id => { const s = doc.getElementById(id); if (s) theoDoi.observe(s); });
      },
    },

    /* ===== Chương 01: trang trải khổ lớn, thư mời và chân dung ===== */
    {
      id: 'thu-moi', label: 'Thư mời cưới', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { names: n, texts: t, date, city, main, events, img, guest } = ctx;
        const p = parts(date), am = amLich(ctx), src = img('hero', 0), mi = Math.max(0, events.indexOf(main));
        return html`
        <div class="trai">
          ${src ? html`
          <figure class="can nen">
            <p class="kt-ngang" aria-hidden="true"><span>${fmt.short(date)}</span></p>
            ${khung(src, `Chân dung ${n.first} và ${n.second}`, 'fetchpriority="high"')}
          </figure>` : ''}
          <p class="nhan-chuong"><span aria-hidden="true"><span class="so-thuong">01</span><span class="so-la">I</span></span> ${t.chapter1}</p>
          <div class="chu">
            <div class="loi">
              <p class="moi">${haiGiong(t.inviteFormal, t.inviteWarm)} <b>${haiGiong(guest('Quý khách'), guest('bạn'))}</b></p>
              <p class="moi-2">${haiGiong(t.inviteFormalLine, t.inviteWarmLine)}</p>
            </div>
            ${tenDoi(n, 'h2')}
            <div class="hang">
              <div class="to-ngay">
                ${p ? html`
                <p class="ngay-lon">
                  <span class="ngay-thu">${p.weekday}</span>
                  <b class="ngay-so">${p.dd}</b>
                  <span class="ngay-thang"><span>Tháng ${p.mo}</span> <span>năm ${p.y}</span></span>
                </p>` : ''}
                ${am ? html`<p class="ngay-am">${am}</p>` : ''}
              </div>
              <div class="to-noi">
                ${events.length ? events.map((e, i) => {
                  const url = chiDuong(ctx, e);
                  return html`
                  <div class="noi" data-ev="${i}"${i === mi ? '' : raw(' data-phu')}>
                    <p class="noi-buoi"><span>${e.title}</span> lúc <b>${fmt.time(e.date)}</b></p>
                    ${e.venue ? html`<p class="noi-ten">${e.venue}</p>` : city ? html`<p class="noi-ten">${city}</p>` : ''}
                    ${e.address ? html`<p class="noi-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="lk" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  </div>`;
                }) : city ? html`<div class="noi"><p class="noi-ten">${city}</p></div>` : ''}
                <a class="nut-chinh" href="#hoi-am" data-ch="hoi-am">${t.rsvpButton}</a>
              </div>
            </div>
            <dl class="khung-ten">
              <div><dt>Bản vẽ</dt><dd>${t.coverKicker}</dd></div>
              <div><dt>Chủ trì</dt><dd>${n.first} &amp; ${n.second}</dd></div>
              <div><dt>Ngày</dt><dd>${fmt.short(date)}</dd></div>
              ${city ? html`<div><dt>Nơi lập</dt><dd>${city}</dd></div>` : ''}
            </dl>
          </div>
          <div class="giay-can" aria-hidden="true">
            <p class="gc-loai">${t.coverKicker}</p>
            <p class="gc-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
            <p class="gc-ngay">${fmt.dots(date)}</p>
          </div>
        </div>`;
      },
      // Khách thuộc nhóm không dự buổi chính (?n=): hiện địa điểm của buổi họ được mời
      mount(el) {
        const ds = [...el.querySelectorAll('.noi[data-ev]')];
        const chinh = ds.find(x => !x.hasAttribute('data-phu'));
        if (chinh?.hidden) ds.find(x => !x.hidden)?.removeAttribute('data-phu');
      },
    },

    /* ===== Chương 02: hai gia đình và lịch lễ ===== */
    {
      id: 'nghi-le', label: 'Gia đình và lịch lễ', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { texts: t, families, events, places, data: d } = ctx;
        const con = f => /gái/i.test(f.side || '') ? { vai: 'Cô dâu', ten: d.bride.full || d.bride.short }
          : /trai/i.test(f.side || '') ? { vai: 'Chú rể', ten: d.groom.full || d.groom.short } : null;
        return html`
        ${dauChuong(2, t.chapter2)}
        ${families.length ? html`
        <p class="bao-tin">${t.familiesLead}</p>
        <div class="hai-ho">
          ${families.map(f => {
            const c = con(f);
            return html`
            <div class="ho">
              <p class="ho-ben">${f.side}</p>
              <p class="ho-cha-me">${f.father ? html`<span>Ông ${f.father}</span>` : ''} ${f.mother ? html`<span>Bà ${f.mother}</span>` : ''}</p>
              ${f.address ? html`<p class="ho-dc">${br(f.address)}</p>` : ''}
              ${c ? html`<p class="ho-con"><span class="vai">${c.vai}</span> <b>${c.ten}</b></p>` : ''}
            </div>`;
          })}
        </div>` : ''}

        <div class="bang-dau" aria-hidden="true"><span>Giờ</span><span>Buổi lễ</span><span>Địa điểm</span></div>
        <ol class="lich">
          ${events.map((e, i) => {
            const url = chiDuong(ctx, e);
            return html`
            <li class="buoi" data-ev="${i}">
              <p class="hoi">Hồi ${laMa(i)}</p>
              <p class="gio">${fmt.time(e.date)}</p>
              <div class="buoi-ten">
                <h3>${e.title}</h3>
                <p>${fmt.long(e.date)}</p>
                ${e.lunar ? html`<p class="mo">${e.lunar}</p>` : ''}
              </div>
              <div class="buoi-noi">
                ${e.venue ? html`<p><b>${e.venue}</b></p>` : ''}
                ${e.address ? html`<p class="mo">${br(e.address)}</p>` : ''}
                <p class="lien-ket">
                  ${url ? html`<a class="lk" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a class="lk" href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </div>
            </li>`;
          })}
        </ol>
        ${places.length ? html`
        <div class="chi-dan">
          <h3>Chỉ đường</h3>
          <div class="chi-dan-cot">
            ${places.map((p, i) => {
              const ev = events.findIndex(e => e.address && e.address === p.address);
              return html`
              <div${ev >= 0 ? raw(` data-ev="${ev}"`) : ''}>
                <p class="diem">Điểm ${'ABCDEF'[i] || i + 1}</p>
                <p><b>${p.label}</b></p>
                ${p.address ? html`<p>${br(p.address)}</p>` : ''}
                <a class="lk" href="${p.url}" target="_blank" rel="noopener">Mở bản đồ</a>
              </div>`;
            })}
          </div>
        </div>` : ''}
        <div class="dem">
          <p class="dem-chu">Còn lại đến giờ khai tiệc</p>
          ${countdown(ctx)}
        </div>`;
      },
    },

    /* ===== Chương 03: bộ ảnh và ghi chú lề ===== */
    {
      id: 'bo-anh', label: 'Album ảnh cưới', provides: ['album', 'story'],
      when: ctx => ctx.album.length > 0,
      render: ctx => {
        const { names: n, texts: t, album, captions, story, city } = ctx;
        const anh = album.slice(0, 14);
        return html`
        ${dauChuong(3, t.chapter3)}
        <div class="trai-anh">
          ${anh.map((src, i) => {
            const s = story[i];
            return html`
            <figure class="can hinh hinh-${i % 5}">
              ${khung(src, captions[i] || `Ảnh cưới ${n.first} và ${n.second}, hình ${i + 1}`)}
              <figcaption class="ghi">
                <p class="ky-hieu">
                  <span class="k-tv">Ghi nhận số ${hai(i + 1)}</span>
                  <span class="k-kt">Ô ${'ABCDEFG'[Math.floor(i / 2)]}${i % 2 + 1}</span>
                  <span class="k-nh">Cảnh ${laMa(i)}</span>
                  <span class="k-tl">Phụ bản ${laMa(i)}</span>
                </p>
                ${captions[i] ? html`<p class="ghi-ten">${captions[i]}</p>` : ''}
                ${s ? html`
                <div class="ghi-chuyen">
                  <p><b>${s.year ? html`${s.year}. ` : ''}${s.title}</b></p>
                  ${s.text ? html`<p>${s.text}</p>` : ''}
                </div>` : city ? html`<p class="ghi-noi">Lưu tại ${city}</p>` : ''}
              </figcaption>
            </figure>`;
          })}
        </div>`;
      },
    },

    /* ===== Chương 04: phiếu hồi âm ===== */
    {
      id: 'hoi-am', label: 'Hồi âm', provides: ['rsvp'],
      render: ctx => {
        const { names: n, texts: t, date } = ctx;
        return html`
        ${dauChuong(4, t.chapter4)}
        <div class="phieu">
          <div class="phieu-dan">
            <h3>${t.rsvpTitle}</h3>
            <p>${haiGiong(t.rsvpLeadFormal, t.rsvpLeadWarm)}</p>
            <div class="phieu-ky">
              <p class="mo">${haiGiong('Trân trọng,', 'Thương mến,')}</p>
              <p class="ky"><span>${n.first}</span> <span>&amp; ${n.second}</span></p>
              <p class="mo">Ngày cưới ${fmt.short(date)}</p>
            </div>
            <p class="dau-nhan" role="status" hidden><span>Đã ghi nhận</span> <b></b></p>
          </div>
          ${rsvpForm(ctx, { submit: 'Gửi xác nhận' })}
        </div>`;
      },
      mount(el, ctx) {
        const dau = el.querySelector('.dau-nhan');
        ctx.on('rsvp', () => {
          // Cuống phiếu nhấc khỏi đường xé rồi đóng dấu ngày
          el.querySelector('.phieu')?.classList.add('da-gui');
          if (!dau) return;
          const d = new Date(), hom = `${hai(d.getDate())}.${hai(d.getMonth() + 1)}.${d.getFullYear()}`;
          dau.querySelector('b').textContent = hom;
          dau.hidden = false;
        });
      },
    },

    /* ===== Phụ lục: mừng cưới và sổ lưu bút ===== */
    {
      id: 'phu-luc', label: 'Mừng cưới và lời chúc', provides: ['gift', 'guestbook'],
      render: ctx => {
        const { names: n, texts: t, accounts } = ctx;
        return html`
        <header class="ch ch-phu">
          <p class="ch-so" aria-hidden="true">+</p>
          <h2 class="ch-ten">${t.appendix}</h2>
          <p class="ch-trang">trang 5</p>
        </header>
        <div class="phu${ctx.has('gift') ? '' : ' mot-cot'}">
          ${ctx.has('gift') ? html`
          <div class="mung">
            <h3>${t.giftTitle}</h3>
            <div class="tai-khoan">
              ${accounts.map((a, i) => {
                const qr = qrUrl(a, plain(`Mung cuoi ${n.first} ${n.second}`).slice(0, 50));
                return html`
                <div class="tk">
                  ${qr ? html`<img class="qr" data-i="${i}" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="132" height="132">` : ''}
                  <div>
                    <p class="mo">${a.who}</p>
                    <p><b>${a.bank}</b></p>
                    <p class="so-tk">${a.number}</p>
                    <p class="chu-tk">${a.name}</p>
                    <button type="button" class="chep" data-copy="${a.number}">Chép số tài khoản</button>
                  </div>
                </div>`;
              })}
            </div>
          </div>` : ''}
          <div class="luu-but">
            <h3>${t.wishTitle}</h3>
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
            ${wishList(ctx)}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        if (ctx.guest) {
          el.querySelectorAll('img.qr').forEach(img => {
            const a = ctx.data.accounts?.[+img.dataset.i];
            if (a) img.src = qrUrl(a, `Mung cuoi ${plain(ctx.guest)}`.slice(0, 50));
          });
        }
        el.querySelectorAll('.chep').forEach(b => b.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Đã chép'; } catch { b.textContent = b.dataset.copy; }
          setTimeout(() => { b.textContent = 'Chép số tài khoản'; }, 2000);
        }));
      },
    },

    /* ===== Trang cuối: lời hẹn và dòng kết sách ===== */
    {
      id: 'loi-ket', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t, city, date, img, guest } = ctx;
        const src = img('thanks', 0);
        return html`
        ${src ? html`<figure class="can cuoi-anh">${khung(src, `${n.first} và ${n.second}`)}</figure>` : ''}
        <div class="cuoi">
          <p class="cuoi-hen">${t.goodbyeLead} <b>${haiGiong(guest('quý khách'), guest('bạn'))}</b> ${t.goodbyeTail}</p>
          <p class="cuoi-ten"><span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span></p>
          <p class="mo">${fmt.long(date)}</p>
          <p class="ket-sach">Ấn bản này dành riêng cho <b>${haiGiong(guest('quý khách'), guest('bạn'))}</b>${city ? html`, dàn trang tại ${city}` : ''} nhân ngày cưới ${fmt.short(date)}.</p>
        </div>`;
      },
    },
  ],
});

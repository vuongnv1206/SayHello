// Mẫu "Giờ Lành": cả thiệp xoay quanh giờ làm lễ.
//   Bìa và màn đầu: bầu trời chia dải phẳng, đổi màu theo giờ trong ngày; mặt trời nằm trên cung, kéo được
//   hoặc bấm mốc giờ; tên cô dâu chú rể trên nền đất tối. Số mốc giờ lấy từ danh sách buổi lễ.
//   Mở thiệp: mặt trời chạy tới giờ tiệc trong lúc bìa mờ dần.
//   Thiệp: lời mời và lịch, chú rể, cô dâu, thời gian và địa điểm, album, xác nhận, mừng cưới, lời chúc, cảm ơn.
// Mức chuyển động: chỉ CSS và vài dòng JS, không nạp thư viện. lite: trời đứng yên, không cánh hoa.
// Ảnh dùng: images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, ambient, qrUrl, mapUrl, parts } from '@sayhello/engine';

/* ---------- Bảng màu: mỗi buổi trong ngày gồm 4 dải trời (trên xuống) và màu mặt trời ---------- */
const bangMau = ({ chung, troi }) => ({
  ...Object.fromEntries(Object.entries(chung).map(([k, v]) => [`--gl-${k}`, v])),
  ...Object.fromEntries(Object.entries(troi).flatMap(([pha, mau]) => mau.map((v, i) => [`--gl-${pha}-${i < 4 ? i + 1 : 'nang'}`, v]))),
});

const NANG_HUE = bangMau({
  chung: { muc: '#231a3d', kem: '#fff8f2', nhan: '#ff9a62', 'nhan-nhat': '#ffe0a3', 'nhan-chu': '#ffc49f', hoi: '#35255f', phu: '#fdeee2', ngay: '#ffd84d', vien: '#fbdcc4' },
  troi: {
    som: ['#bfe0ee', '#d9ebe9', '#f4ecdd', '#fbdcc4', '#fff6cf'],
    trua: ['#5db4e8', '#8accee', '#bde3f0', '#e8f3e6', '#ffd84d'],
    chieu: ['#84c4de', '#bcd9d4', '#f8dca4', '#fbb67e', '#ffcd52'],
    hoang: ['#4b2f7f', '#a8417f', '#ee5d6c', '#ff9a62', '#ffe0a3'],
    toi: ['#100d2b', '#1f1a4d', '#38296a', '#573b80', '#f1ecff'],
  },
});
const BIEN_LAM = bangMau({
  chung: { muc: '#0f2a3d', kem: '#f6fbfa', nhan: '#6fdccb', 'nhan-nhat': '#cdf3ea', 'nhan-chu': '#9fece0', hoi: '#14485a', phu: '#e3f4f0', ngay: '#ffd978', vien: '#c9ece5' },
  troi: {
    som: ['#c3e6e6', '#dbefe6', '#f2f2df', '#fde3c8', '#fff7d6'],
    trua: ['#52bdd0', '#88d3d7', '#c0e8e0', '#edf6e4', '#ffdc62'],
    chieu: ['#74c6c9', '#addccd', '#f2e0af', '#f9c091', '#ffd263'],
    hoang: ['#153f68', '#356a8e', '#e27c7c', '#ffb081', '#ffe5b0'],
    toi: ['#07182b', '#0e2d47', '#184561', '#255d75', '#e9f6ff'],
  },
});
const SEN_HONG = bangMau({
  chung: { muc: '#3a1230', kem: '#fff6f6', nhan: '#ff93a6', 'nhan-nhat': '#ffd8dd', 'nhan-chu': '#ffb7c3', hoi: '#5c1f4a', phu: '#fde8ea', ngay: '#ffc9a3', vien: '#ffdfe0' },
  troi: {
    som: ['#f5d9e6', '#fae5e5', '#fff0e1', '#ffdbc7', '#fffadc'],
    trua: ['#f19fba', '#f7bdc9', '#fcd9d3', '#fff0dc', '#ffe27a'],
    chieu: ['#e8abc8', '#f5c3be', '#fbdaa8', '#f7b48c', '#ffd66b'],
    hoang: ['#4a1752', '#922a62', '#e45a74', '#ff9d82', '#ffdfb0'],
    toi: ['#1b0a24', '#31123e', '#511d57', '#732f66', '#ffeef6'],
  },
});

/* ---------- Giờ lễ ---------- */
// Màu trời chọn theo giờ ghi trong ngày của buổi lễ
export function buoiTrongNgay(iso) {
  const p = parts(iso);
  if (!p || !/T\d{2}/.test(iso)) return 'trua';
  const m = +p.h * 60 + +p.mi;
  if (m >= 240 && m < 630) return 'som';
  if (m >= 630 && m < 870) return 'trua';
  if (m >= 870 && m < 1020) return 'chieu';
  if (m >= 1020 && m < 1125) return 'hoang';
  return 'toi';
}

const gioPhut = iso => { const p = parts(iso); return p ? `${p.h}:${p.mi}` : ''; };
const ngayDu = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : ''; };
const hoa = s => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
const tenMoc = s => hoa(String(s || '').replace(/^lễ\s+/i, '').trim());

// Vị trí các mốc trên cung (0 là mép trái, 1 là mép phải)
const viTri = n => {
  if (n <= 1) return [.5];
  if (n === 2) return [.27, .73];
  if (n === 3) return [.19, .5, .81];
  const le = n === 4 ? .14 : .1;
  return Array.from({ length: n }, (_, i) => le + (i * (1 - 2 * le)) / (n - 1));
};
// Điểm trên đường cong "M8 80 C16 6 84 6 92 80" của cung mặt trời (tính theo phần trăm khung)
const diem = t => {
  const u = 1 - t, b = (a, c, d, e) => u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * d + t * t * t * e;
  return [b(8, 16, 84, 92).toFixed(2), b(80, 6, 6, 80).toFixed(2)];
};
const nhanNang = (gio, le, nhieu) => `Mặt trời đang ở ${gio}, ${le}.${nhieu ? ' Bấm hoặc dùng phím mũi tên để đổi giờ lễ.' : ''}`;

function cacMoc(ctx) {
  const nguon = ctx.events.length ? ctx.events : [{ title: 'Lễ thành hôn', date: ctx.date }];
  const chinh = ctx.events.length ? ctx.main : nguon[0];
  const ds = nguon.map((e, i) => ({
    i, e, gio: gioPhut(e.date), pha: buoiTrongNgay(e.date), le: e.title || 'Lễ thành hôn', chinh: e === chinh,
    noi: [e.venue, String(e.address || '').split(/[,\n]/)[0]].map(s => (s || '').trim()).filter(Boolean).join(', '),
  }));
  return ds.sort((a, b) => String(a.e.date).localeCompare(String(b.e.date)));
}

/* ---------- Bầu trời (dùng cho cả bìa và màn đầu) ---------- */
function bauTroi(ctx, { bia }) {
  const { names: n, texts: t, city, date } = ctx;
  const moc = cacMoc(ctx);
  const chon = bia ? 0 : Math.max(0, moc.findIndex(m => m.chinh));
  const m = moc[chon], vt = viTri(moc.length), [x, y] = diem(vt[chon]);
  const nhieuNgay = new Set(moc.map(k => String(k.e.date || '').slice(0, 10))).size > 1;
  const dai = Math.max(n.first.length, n.second.length + 2);
  const co = dai > 22 ? 'rat-dai' : dai > 13 ? 'dai' : '';
  const ten = html`<span>${n.first}</span> <span>&amp; ${n.second}</span>`;
  return html`
  <div class="gl-man" data-pha="${m.pha}">
    <div class="gl-troi">
      <p class="gl-moi">${t.kinhMoi} <b>${ctx.guest('Quý khách')}</b></p>
      <div class="gl-cung" style="--x:${x}%;--y:${y}%">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 80C16 6 84 6 92 80" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        <button class="gl-nang" type="button" aria-label="${nhanNang(m.gio, m.le, moc.length > 1)}"${moc.length > 1 ? '' : html` data-mot tabindex="-1" aria-disabled="true"`}><span class="gl-so">${m.gio}</span></button>
      </div>
      <div class="gl-bang" aria-live="polite"><p class="gl-le">${m.le}</p><p class="gl-noi">${m.noi}</p></div>
    </div>
    <div class="gl-dat">
      ${bia
        ? html`<p class="gl-ten ${co}" style="--n:${dai}">${ten}</p>`
        : html`<h1 class="gl-ten ${co}" style="--n:${dai}">${ten}</h1>`}
      <p class="gl-ngay">${ngayDu(date)}${city ? ` tại ${city}` : ''}</p>
      <div class="gl-moc" role="group" aria-label="Giờ làm lễ" data-so="${moc.length}" style="--so:${Math.min(moc.length, 4)}">
        ${moc.map((k, j) => html`
        <button type="button" data-ev="${k.i}" data-pha="${k.pha}" data-gio="${k.gio}" data-le="${k.le}" data-noi="${k.noi}"${k.chinh ? html` data-chinh` : ''} aria-pressed="${j === chon ? 'true' : 'false'}">
          <b>${k.gio}</b><span>${tenMoc(k.le)}</span>${nhieuNgay && parts(k.e.date) ? html`<small>${parts(k.e.date).d}/${parts(k.e.date).mo}</small>` : ''}
        </button>`)}
      </div>
      ${bia
        ? html`<button type="button" class="gl-nut" data-open>${t.open}</button>`
        : html`<a class="gl-nut" href="#xac-nhan">${t.rsvpTitle}</a>`}
    </div>
  </div>`;
}

// Gắn tương tác mặt trời. Trả về hàm đưa mặt trời tới giờ tiệc.
function ganMatTroi(el, ctx, { bia }) {
  const man = el.querySelector('.gl-man'), cung = el.querySelector('.gl-cung'), nang = el.querySelector('.gl-nang');
  const so = el.querySelector('.gl-so'), le = el.querySelector('.gl-le'), noi = el.querySelector('.gl-noi');
  const hop = el.querySelector('.gl-moc'), tatCa = [...hop.querySelectorAll('button')];
  // Nhóm khách (?n=) đã ẩn các buổi không mời trước khi mount chạy
  const hien = tatCa.filter(b => !b.hidden);
  const moc = hien.length ? hien : tatCa;
  const vt = viTri(moc.length);
  const iChinh = moc.findIndex(b => b.hasAttribute('data-chinh'));
  const chinh = iChinh < 0 ? moc.length - 1 : iChinh;
  hop.dataset.so = moc.length;
  hop.style.setProperty('--so', Math.min(moc.length, 4));
  if (moc.length < 2) {
    nang.setAttribute('data-mot', '');
    nang.setAttribute('aria-disabled', 'true');
    nang.tabIndex = -1;
  }

  let dang = 0;
  const dat = t => { const [x, y] = diem(t); cung.style.setProperty('--x', `${x}%`); cung.style.setProperty('--y', `${y}%`); };
  const chon = (i, giuCho = false) => {
    dang = i;
    const b = moc[i].dataset;
    man.dataset.pha = b.pha;
    so.textContent = b.gio; le.textContent = b.le; noi.textContent = b.noi;
    nang.setAttribute('aria-label', nhanNang(b.gio, b.le, moc.length > 1));
    moc.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
    if (!giuCho) dat(vt[i]);
  };
  moc.forEach((b, i) => b.addEventListener('click', () => chon(i)));
  chon(bia ? 0 : chinh);

  if (moc.length > 1) {
    let giu = false, daKeo = false, x0 = 0;
    nang.addEventListener('pointerdown', e => { giu = true; daKeo = false; x0 = e.clientX; nang.setPointerCapture?.(e.pointerId); });
    nang.addEventListener('pointermove', e => {
      if (!giu || (!daKeo && Math.abs(e.clientX - x0) < 5)) return;
      daKeo = true; man.classList.add('keo');
      const r = cung.getBoundingClientRect(), t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      dat(t);
      const gan = vt.reduce((m, v, k) => (Math.abs(v - t) < Math.abs(vt[m] - t) ? k : m), 0);
      if (gan !== dang) chon(gan, true);
    });
    const tha = () => { if (!giu) return; giu = false; man.classList.remove('keo'); dat(vt[dang]); };
    nang.addEventListener('pointerup', tha);
    nang.addEventListener('pointercancel', tha);
    // detail = 0 là bấm bằng bàn phím; cú click sau khi kéo thì bỏ qua
    nang.addEventListener('click', e => { if (!daKeo || e.detail === 0) chon((dang + 1) % moc.length); daKeo = false; });
    nang.addEventListener('keydown', e => {
      const cuoi = moc.length - 1;
      const toi = { ArrowRight: Math.min(cuoi, dang + 1), ArrowUp: Math.min(cuoi, dang + 1), ArrowLeft: Math.max(0, dang - 1), ArrowDown: Math.max(0, dang - 1), Home: 0, End: cuoi }[e.key];
      if (toi === undefined) return;
      e.preventDefault();
      chon(toi);
    });
  }
  return () => chon(chinh);
}

// Chuyển động nhẹ khi cuộn tới: chỉ dịch chỗ, nội dung luôn đọc được
function troiLen(el, ctx, chon) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(ds => ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.remove('gl-cho');
    xem.unobserve(d.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  el.querySelectorAll(chon).forEach(x => { x.classList.add('gl-cho'); xem.observe(x); });
}

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
function chiaAnh(ctx) {
  const groom = ctx.img('groom', 1);
  let bride = ctx.img('bride', 2);
  if (bride === groom) bride = '';
  const daDung = new Set([groom, bride].filter(Boolean));
  let thanks = ctx.img('thanks', ctx.album.length - 1);
  if (daDung.has(thanks)) thanks = '';
  if (thanks) daDung.add(thanks);
  return { groom, bride, thanks, album: [...new Set(ctx.album)].filter(s => !daDung.has(s)).slice(0, 12) };
}

/* ---------- Hai người và gia đình ---------- */
function nhaCua(families, ben, thuTu) {
  const re = ben === 'trai' ? /trai/i : /gái/i;
  const coGhiBen = families.some(f => /trai|gái/i.test(f.side || ''));
  return families.find(f => re.test(f.side || '')) || (coGhiBen ? null : families[thuTu]) || null;
}
const boDanhXung = s => String(s || '').replace(/^(ông|bà)\s+/i, '').trim();
function nguoi(ctx, ben, anh) {
  const chuRe = ben === 'trai';
  const d = chuRe ? ctx.data.groom : ctx.data.bride;
  const nha = nhaCua(ctx.families, ben, chuRe ? 0 : 1);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const conCua = [cha && `ông ${cha}`, me && `bà ${me}`].filter(Boolean).join(' và ');
  const tieuDe = chuRe ? ctx.texts.groomTitle : ctx.texts.brideTitle;
  return html`
  <div class="gl-nguoi ${chuRe ? 'gl-trai' : 'gl-gai'}${anh ? '' : ' gl-khong-anh'}">
    ${anh ? html`<figure class="gl-anh gl-vom"><img src="${anh}" alt="${tieuDe} ${d.short}" loading="lazy"></figure>` : ''}
    <div class="gl-chu">
      <h2>${tieuDe}</h2>
      <p class="gl-ho-ten">${d.full || d.short}</p>
      ${conCua ? html`<p>Con của ${conCua}</p>` : ''}
      ${nha?.address ? html`<p>${br(nha.address)}</p>` : ''}
    </div>
  </div>`;
}

export default defineTheme({
  id: 'gio-lanh',
  name: 'Giờ Lành',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#231a3d',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&family=Epilogue:wght@200;300;600&display=swap',
  tagline: 'Bầu trời đổi màu theo giờ lễ: kéo mặt trời để xem từng buổi.',
  gateMs: 800,
  moment: {
    id: 'sun-to-hour',
    verb: 'move-sun',
    verbLabel: 'Kéo mặt trời tới giờ lành',
    trigger: 'drag',
    durationMs: 800,
    easing: 'cubic-bezier(.5,0,.2,1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'off', story: 'off' },
  slots: {
    images: {
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 12 },
    },
  },
  palettes: [
    { id: 'nang-hue', name: 'Nắng Huế', swatch: ['#231a3d', '#ff9a62', '#5db4e8'], themeColor: '#231a3d', vars: NANG_HUE },
    { id: 'bien-lam', name: 'Biển lam', swatch: ['#0f2a3d', '#6fdccb', '#52bdd0'], themeColor: '#0f2a3d', vars: BIEN_LAM },
    { id: 'sen-hong', name: 'Sen hồng', swatch: ['#3a1230', '#ff93a6', '#f19fba'], themeColor: '#3a1230', vars: SEN_HONG },
  ],
  defaults: {
    texts: {
      kinhMoi: 'Trân trọng kính mời',
      open: 'Mở thiệp',
      inviteTitle: 'Lễ thành hôn',
      groomTitle: 'Chú rể',
      brideTitle: 'Cô dâu',
      eventsTitle: 'Thời gian và địa điểm',
      albumTitle: 'Album ảnh cưới',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpSubmit: 'Gửi xác nhận',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      thanksTitle: 'Lời cảm ơn',
    },
  },

  scenes: [
    /* ===== 1. Bìa ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => bauTroi(ctx, { bia: true }),
      mount(el, ctx) {
        const toiGioTiec = ganMatTroi(el, ctx, { bia: true });
        el.querySelector('[data-open]').addEventListener('click', () => { toiGioTiec(); ctx.open(); });
      },
    },

    /* ===== 2. Bầu trời giờ lễ ===== */
    {
      id: 'gio-le', label: 'Giờ làm lễ', provides: ['when', 'where'],
      render: ctx => bauTroi(ctx, { bia: false }),
      mount(el, ctx) {
        ganMatTroi(el, ctx, { bia: false });
        ambient(ctx, { shape: 'canh', colors: [1, 2, 3, 4].map(i => `var(--hoa-${i})`), direction: 'down', count: 14 });
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const am = ctx.main?.lunar || ctx.events.find(e => e.lunar)?.lunar || '';
        return html`
        <div class="gl-khoi">
          <h2>${ctx.texts.inviteTitle}</h2>
          <p class="gl-loi">${ctx.families.length ? 'Hai gia đình' : 'Chúng tôi'} rất mong được đón ${ctx.guest('quý khách')} đến dự lễ thành hôn của ${ctx.names.first} và ${ctx.names.second}.</p>
          <p class="gl-ngay-moi">${ngayDu(ctx.date)}</p>
          ${am ? html`<p class="gl-am">${am}</p>` : ''}
          ${calendar(ctx)}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const trai = nguoi(ctx, 'trai', anh.groom), gai = nguoi(ctx, 'gai', anh.bride);
        return html`${ctx.data.order === 'bride-first' ? [gai, trai] : [trai, gai]}`;
      },
      mount(el, ctx) { troiLen(el, ctx, '.gl-anh'); },
    },

    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => html`
        <div class="gl-khoi">
          <h2>${ctx.texts.eventsTitle}</h2>
          <div class="gl-ds">
            ${ctx.events.map((e, i) => {
              const noi = e.address && ctx.places.find(p => p.address === e.address);
              const dich = [e.venue, e.address].filter(Boolean).join(', ');
              const duong = noi ? noi.url : dich ? mapUrl({ address: dich }) : '';
              return html`
              <article class="gl-buoi" data-ev="${i}">
                <p class="gl-dia" data-pha="${buoiTrongNgay(e.date)}">${gioPhut(e.date)}</p>
                <div>
                  <h3>${e.title}</h3>
                  <p class="gl-ngay-buoi">${ngayDu(e.date)}</p>
                  ${e.lunar ? html`<p class="gl-am">${e.lunar}</p>` : ''}
                  ${e.venue ? html`<p>${e.venue}</p>` : ''}
                  ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                  <p class="gl-lien">
                    ${duong ? html`<a href="${duong}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                    ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                  </p>
                </div>
              </article>`;
            })}
          </div>
        </div>`,
      mount(el, ctx) { troiLen(el, ctx, '.gl-dia'); },
    },

    /* ===== 6. Album ===== */
    {
      id: 'album-cuoi', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2>${ctx.texts.albumTitle}</h2>
        ${chiaAnh(ctx).album.map((src, i) => html`<figure class="gl-anh${i % 2 ? '' : ' gl-vom'}"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`)}`,
      mount(el, ctx) { troiLen(el, ctx, '.gl-anh'); },
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="gl-khoi">
          <h2>${ctx.texts.rsvpTitle}</h2>
          ${rsvpForm(ctx, { submit: ctx.texts.rsvpSubmit, wish: false })}
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ctx => html`
        <div class="gl-khoi">
          <h2>${ctx.texts.giftTitle}</h2>
          <div class="accounts">
            ${ctx.accounts.map(a => {
              const qr = qrUrl(a, 'Mung cuoi');
              return html`
              <article class="gl-tk">
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qr ? html`<img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="220" loading="lazy">` : ''}
                ${a.bank ? html`<p class="gl-nh">${a.bank}</p>` : ''}
                ${a.number ? html`<p class="gl-stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              </article>`;
            })}
          </div>
        </div>`,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="gl-khoi">
          <h2>${ctx.texts.wishTitle}</h2>
          ${wishForm(ctx)}
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="gl-khoi">
          ${thanks
            ? html`<figure class="gl-anh gl-vom"><img src="${thanks}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}" loading="lazy"></figure>`
            : html`<div class="gl-lan" aria-hidden="true"><i></i></div>`}
          <h2>${ctx.texts.thanksTitle}</h2>
          <p class="gl-loi">${ctx.texts.thanks || html`Cảm ơn ${ctx.guest('quý khách')} đã dành thời gian chung vui cùng ${ctx.families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          <p class="gl-ky"><span>${ctx.names.first}</span> <span>&amp; ${ctx.names.second}</span></p>
          <p class="gl-ngay-cuoi">${ngayDu(ctx.date)}</p>
        </div>
        <i class="gl-vet" aria-hidden="true"></i>`;
      },
      mount(el, ctx) { troiLen(el, ctx, '.gl-anh'); },
    },
  ],
});

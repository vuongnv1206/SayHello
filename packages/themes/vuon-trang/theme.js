// Mẫu "Vườn Trắng": cổng hoa trắng trên nền lá đậm, ảnh cưới trong khung bầu dục.
//   Bìa: cổng hoa còn e ấp, tên cô dâu chú rể trong lòng cổng. Bấm "Mở thiệp": hoa nở trong lúc bìa mờ dần.
//   Cảnh đầu giống hệt bìa đã mở. Sau đó: lời mời và lịch, chú rể, cô dâu, thời gian (thẻ treo trên dây),
//   album, xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn. Nhánh lá ngăn các phần.
// Chuyển động: CSS và cánh hoa rơi (ambient), không nạp thư viện. Bản nhẹ đứng yên.
// Ảnh dùng: images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ xuất hiện một lần).
import { defineTheme, html, br, raw, rsvpForm, wishForm, wishList, calendar, ambient, mapUrl, qrUrl, parts } from '@sayhello/engine';
import { CONG_HOA, NHANH, CAI_HOA, DAY_LA } from './hoa.js';

// SVG tĩnh do hoa.js tự sinh, không chứa dữ liệu thiệp
const cong = raw(CONG_HOA), nhanh = raw(NHANH), caiHoa = raw(CAI_HOA), dayLa = raw(DAY_LA);

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  let groom = rieng('groom'), bride = rieng('bride'), thanks = rieng('thanks');
  if (bride === groom) bride = '';
  if (thanks === groom || thanks === bride) thanks = '';
  const kho = [...new Set(ctx.album)].filter(s => s !== groom && s !== bride && s !== thanks);
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { groom, bride, thanks, album: kho };
}

const khungAnh = (src, alt, cls = '') => html`
  <figure class="vt-bau vt-troi ${cls}"><div class="vt-anh"><img src="${src}" alt="${alt}" loading="lazy"></div>${caiHoa}</figure>`;

/* ---------- Bìa và cảnh đầu ---------- */
// Chữ trong lòng cổng của một buổi lễ: ngày, rồi giờ và nơi
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioCua(when);
  return {
    ngay: p ? `${p.d} tháng ${p.mo}, ${p.y}` : '',
    gio: gio ? `Lúc ${gio}` : '',
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}

const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="vt-tu">${w}</span>`);

// Hai cảnh dùng chung một khung để hai lớp chồng khít khi bìa mờ đi
function trangCong(ctx, { bia, nut }) {
  const { names: n, main, events, texts: t } = ctx;
  const chu = chuBuoi(ctx, main);
  // Cỡ chữ tên: tên ngắn nằm một dòng, tên dài xuống dòng theo từng chữ
  const dai = Math.max(10, ...[n.first, n.second].map(ten => Math.min(doDai(ten), Math.max(12, ...String(ten).split(/\s+/).map(doDai)))));
  const doi = html`<span class="vt-ten-1">${tungTu(n.first)}</span> <i>và</i> <span class="vt-ten-2">${tungTu(n.second)}</span>`;
  return html`
  <div class="vt-bia" data-chinh="${events.indexOf(main)}" data-buoi="${JSON.stringify(events.map(e => chuBuoi(ctx, e)))}">
    <div class="vt-moi">
      <p>${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
      <p class="vt-toi">${t.inviteLine}</p>
      ${nhanh}
    </div>
    <div class="vt-cong">
      <div class="vt-khung${bia ? ' vt-e' : ''}">
        ${cong}
        <div class="vt-ten" style="--dai:${dai}">
          <div class="vt-ruot">
            <p class="vt-le">${t.ceremony}</p>
            ${bia ? html`<p class="vt-doi">${doi}</p>` : html`<h1 class="vt-doi">${doi}</h1>`}
            <p class="vt-ngay" data-o="ngay">${chu.ngay}</p>
            <p class="vt-noi"><span class="vt-gio-bia" data-o="gio">${chu.gio}</span> <span class="vt-cho-bia"><span data-o="noi">${chu.noi}</span> <span data-o="tp">${chu.tp}</span></span></p>
          </div>
        </div>
      </div>
    </div>
    ${nut}
  </div>`;
}

// Khách theo nhóm không được mời buổi chính: bìa ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const bia = root.querySelector('.vt-bia');
  const moi = ctx.group?.events || [];
  if (!bia || !moi.length || moi.includes(+bia.dataset.chinh)) return;
  const ds = JSON.parse(bia.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  for (const o of ['ngay', 'gio', 'noi', 'tp']) {
    const el = bia.querySelector(`[data-o="${o}"]`);
    if (el) el.textContent = chu[o];
  }
}

// Thu nhỏ chữ khi tên hoặc nơi chốn dài hơn lòng cổng (mọi phông, mọi khổ màn hình)
function vuaCong(root) {
  const o = root.querySelector('.vt-ten'), ruot = o?.firstElementChild;
  if (!ruot) return;
  const chinh = () => {
    o.style.removeProperty('--thu');
    if (!o.clientWidth) return;
    const tran = () => ruot.offsetHeight > o.clientHeight + 1 || [...ruot.querySelectorAll('.vt-tu')].some(x => x.offsetWidth > ruot.clientWidth + 1);
    for (let thu = .95; thu > .45 && tran(); thu -= .05) o.style.setProperty('--thu', thu.toFixed(2));
    o.classList.toggle('vt-chat', tran());
  };
  chinh();
  document.fonts?.ready.then(chinh);
  document.fonts?.addEventListener?.('loadingdone', chinh);
  addEventListener('resize', chinh, { passive: true });
}

/* ---------- Chuyển động khi cuộn ---------- */
// Khung ảnh, nhánh lá, thẻ treo nở ra khi cuộn tới (chỉ đổi vị trí và cỡ, chữ luôn rõ).
// Cảnh nằm ngoài màn hình thì tạm dừng lá lay để đỡ tốn máy.
function chuyenDong(ctx) {
  if (ctx.reduced || !('IntersectionObserver' in window)) return;
  // Cảnh đầu giữ nguyên để khớp với bìa đang mờ dần
  const ds = [...document.querySelectorAll('.theme-vuon-trang .sh-scene:not(#thiep) .vt-troi')];
  const hien = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('vt-cho');
    hien.unobserve(e.target);
  }), { threshold: .12 });
  ds.forEach(el => { el.classList.add('vt-cho'); hien.observe(el); });
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('vt-khuat', !e.isIntersecting)));
  document.querySelectorAll('.theme-vuon-trang :is(#thiep, #thoi-gian)').forEach(el => xem.observe(el));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') ds.forEach(el => el.classList.remove('vt-cho')); });
}

// Thẻ treo so le: tính lại theo những thẻ khách nhìn thấy (nhóm khách có thể ẩn bớt buổi)
function soLe(el) {
  [...el.querySelectorAll('.vt-the')].filter(x => !x.hidden).forEach((x, i) => x.classList.toggle('vt-thap', i % 2 === 1));
}

/* ---------- Chú rể, cô dâu ---------- */
function nguoi(ctx, vai, src) {
  const groom = vai === 'groom';
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const f = giaDinh(ctx, vai);
  const cha = f?.father ? `ông ${f.father}` : '', me = f?.mother ? `bà ${f.mother}` : '';
  const nhan = groom ? 'Chú rể' : 'Cô dâu';
  return html`
  <article class="vt-nguoi ${groom ? 'vt-trai' : 'vt-gai'}">
    ${src ? khungAnh(src, `${nhan} ${ten}`) : ''}
    <h2>${nhan}</h2>
    <p class="vt-ho-ten">${ten}</p>
    ${cha || me ? html`<p class="vt-con">${cha ? html`<span>Con của ${cha}</span>` : ''} ${me ? html`<span>${cha ? 'và' : 'Con của'} ${me}</span>` : ''}</p>` : ''}
    ${f?.address ? html`<p>${br(f.address)}</p>` : ''}
  </article>`;
}

/* ---------- Bảng màu ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m.rung, m.phan, m.trang], themeColor: m.rung,
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--vt-${k}`, v])),
});

export default defineTheme({
  id: 'vuon-trang',
  name: 'Vườn Trắng',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#123c2d',
  fonts: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;1,9..144,300&family=Lexend:wght@300;400;600&display=swap',
  tagline: 'Cổng hoa trắng trên nền lá đậm, hoa nở rộ khi khách mở thiệp.',
  gateMs: 880,
  moment: {
    id: 'no-cong-hoa',
    verb: 'bloom',
    verbLabel: 'Cổng hoa nở',
    trigger: 'click',
    durationMs: 860,
    easing: 'cubic-bezier(.2, 1.2, .3, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'off', story: 'off' },
  slots: {
    images: {
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 16 },
    },
  },
  palettes: [
    bang('vuon-xanh', 'Lá đậm', { rung: '#123c2d', trang: '#fbfcf8', phan: '#f0cfc4', la1: '#5d8a64', la2: '#79a47a', la3: '#3f6f50', la4: '#9dbd93', nhuy: '#e8b24f', vien: '#c9d6c4', nhat: '#e3eedf' }),
    bang('dem-lam', 'Đêm lam', { rung: '#192c4b', trang: '#f9fbfe', phan: '#cfdaf6', la1: '#4f7f8e', la2: '#6d9da6', la3: '#376275', la4: '#9fc2c6', nhuy: '#efc062', vien: '#c3d1e3', nhat: '#e1ebf4' }),
    bang('man-hong', 'Mận hồng', { rung: '#4d1e36', trang: '#fdf9f6', phan: '#f6c9c8', la1: '#6d8a61', la2: '#8ea67a', la3: '#55724f', la4: '#b3c49b', nhuy: '#e6a94b', vien: '#e3cdc9', nhat: '#f6e7e3' }),
  ],
  defaults: {
    texts: {
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự lễ thành hôn của chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui cùng',
    },
  },

  scenes: [
    /* ===== 1. Bìa: cổng hoa chờ nở ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => trangCong(ctx, { bia: true, nut: html`<button type="button" class="vt-nut" data-open>Mở thiệp</button>` }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        vuaCong(el);
        el.querySelector('[data-open]')?.addEventListener('click', () => ctx.open());
      },
    },

    /* ===== 2. Thiệp đã mở ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => trangCong(ctx, { bia: false, nut: html`<a class="vt-nut" href="#xac-nhan">Xác nhận tham dự</a>` }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        vuaCong(el);
        el.querySelector('a.vt-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['var(--vt-trang)', 'var(--vt-phan)', 'var(--vt-trang)'], count: 12 });
        ctx.on('open', () => chuyenDong(ctx));
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['when'],
      render: ctx => {
        const { names: n, date, events, main, families } = ctx;
        const p = parts(date);
        const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
        const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
        return html`
        <div class="vt-khoi">
          <h2>${ctx.texts.ceremony}</h2>
          <p class="vt-cap"><span>${n.firstFull}</span> <i>và</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="vt-ngay-lon">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p>${am}</p>` : ''}
          <p class="vt-loi">Sự hiện diện của ${ctx.guest('quý khách')} là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.</p>
          ${calendar(ctx, { cls: 'vt-troi' })}
        </div>
        ${nhanh}`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`<div class="vt-hai-nguoi">${thuTu(ctx).map(v => nguoi(ctx, v, anh[v]))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: thẻ treo trên dây ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ({ events, places, date, city }) => {
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: treo một thẻ ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        <h2>Thời gian và địa điểm</h2>
        <div class="vt-day">
          ${dayLa}
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="vt-the${i % 2 ? ' vt-thap' : ''}" data-ev="${i}">
            <article class="vt-bang vt-troi">
              ${gioCua(e.date) ? html`<p class="vt-gio">${gioCua(e.date)}</p>` : ''}
              <h3>${e.title}</h3>
              ${p ? html`<p class="vt-ngay-buoi">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="vt-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="vt-noi-buoi">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="vt-lien">
                ${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
      mount(el) { soLe(el); },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2>Album ảnh cưới</h2>
        <div class="vt-album">${chiaAnh(ctx).album.map((src, i) => khungAnh(src, `Ảnh cưới ${i + 1}`, i % 2 ? 'vt-lat' : ''))}</div>
        ${nhanh}`,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="vt-khoi">
          <h2>Xác nhận tham dự</h2>
          <p class="vt-loi">Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.</p>
          <div class="vt-vom-the">
            ${nhanh}
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận' })}
          </div>
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
        <div class="vt-khoi vt-rong">
          <h2>Mừng cưới</h2>
          <p class="vt-loi">${t.giftLead}</p>
          <div class="accounts">${accounts.map(a => {
            const qr = qrUrl(a, 'Mung cuoi');
            return html`
            <article class="vt-tk vt-troi">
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
        ${nhanh}
        <div class="vt-khoi">
          <h2>Sổ lời chúc</h2>
          ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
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
        <div class="vt-khoi">
          ${thanks ? khungAnh(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 'vt-lat') : nhanh}
          <h2>Lời cảm ơn</h2>
          <p class="vt-loi">Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.</p>
          <p class="vt-ky"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
          <p>${ngayDu(parts(date))}</p>
        </div>`;
      },
    },
  ],
});

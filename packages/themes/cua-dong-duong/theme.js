// Mẫu "Ô Cửa Đông Dương": cửa lá sách cao, ô gió vòm kính màu, tường vôi, sàn gạch bông.
//   Bìa: cửa sổ còn khép. Chạm bất cứ đâu: then đồng gạt, nắng lọt qua khe lá sách in vệt lên tường,
//   hai cánh mở ra theo phối cảnh, ảnh cưới trên ban công hiện ra, rồi ô cửa trượt vào đúng chỗ ở màn đầu.
//   Thiệp: lời mời và hai họ, chú rể và cô dâu trong khung vòm, buổi lễ, lịch, album (mỗi khung một ảnh),
//   hồi âm, mừng cưới, sổ lời chúc, lời cảm ơn. Nền tường vôi xen nền gạch men trầm.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs, ảnh minh hoạ bằng tools/ve-cuoi.mjs. Bản nhẹ: đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';
import { cuaLich, ganCuaLich, motNgay } from './mot-ngay.js';
import { quaCua } from './qua-cua.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const NANG = ['#f28b72', '#ffd45c', '#fffaf0', '#f6b49c'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: ô cửa, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Hình vẽ ---------- */
const hinh = (ten, cls = '') => html`<span class="cdd-a a-${ten} ${cls}" aria-hidden="true"></span>`;
const anhTag = (src, alt, ngay = false) => html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">`;
const canhCua = ben => html`<span class="cdd-canh ${ben}"><i class="khep"></i><i class="ke"></i></span>`;
// Ô cửa: ảnh trong lòng, khung vòm đè lên, hai cánh lá sách ngoài cùng. san = true thì cửa đã mở sẵn
const oCua = (ruot, cls = '') => html`
  <div class="cdd-cua ${cls}">
    <div class="cdd-long">${ruot}<span class="cdd-loa" aria-hidden="true"></span></div>
    ${hinh('khung', 'cdd-vom-khung')}
    <div class="cdd-hai-canh" aria-hidden="true">${canhCua('trai')}${canhCua('phai')}</div>
  </div>`;
const ruotCua = (ctx, hero) => (hero
  ? anhTag(hero, `Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}`, true)
  : html`<span class="cdd-hy-long">囍</span>`);
// Khung vòm gỗ cho chân dung
const khungVom = (src, alt, cls = '') => html`<figure class="cdd-vom ${cls}"><span class="cdd-vom-long">${anhTag(src, alt)}</span>${hinh('vom', 'cdd-vom-go')}</figure>`;
// Bức tường: vữa vôi, bóng lá cau, nắng lọt lá sách
const tuong = () => html`<div class="cdd-tuong" aria-hidden="true"><i class="cdd-bong-la"></i><i class="cdd-soc"></i></div>`;
// Ban công: ô cửa đứng trên sàn gạch, chậu cau và bó hoa cưới hai bên
const banCong = (cua, them = '') => html`
  <i class="cdd-san" aria-hidden="true"></i>
  ${cua}
  ${hinh('cau', 'cdd-cau')}
  ${hinh('bo', 'cdd-bo')}
  ${them}`;
const gianHoa = () => html`${hinh('giay', 'cdd-gian g1')}${hinh('giay', 'cdd-gian g2')}`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="cdd-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="cdd-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="cdd-ten">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(10, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(11, ...String(t).split(/\s+/).map(doDai)))));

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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="cdd-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: chạm là gạt then, nắng lọt lá sách, hai cánh mở ---------- */
const NGHI_THUC = 2200;
function moCua(el, ctx) {
  const bia = el.querySelector('.cdd-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('cdd-mo')) return;
    bia.classList.add('cdd-mo');
    const cua = bia.querySelector('.cdd-cua');
    const r = cua?.getBoundingClientRect();
    if (r) hen.push(setTimeout(() => burst(ctx, r.left + r.width / 2, r.top + r.height * .6, { colors: NANG, count: 34, size: 10, spread: r.width * .75 }), 1150));
    // ô cửa đã mở trượt về đúng chỗ ở màn đầu
    huyNoi = noiCanh(bia, cua, document.querySelector('.theme-cua-dong-duong #thiep .cdd-cua'), { tre: NGHI_THUC - 760, lau: 730, an: [...bia.querySelectorAll('.cdd-bia-ten, .cdd-chan, .cdd-gat, .cdd-cau, .cdd-bo, .cdd-san')] });
    hen.push(setTimeout(vao, NGHI_THUC));
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (ctx.reduced) return;
  parallax(ctx, el);
}

// Phần ngoài màn hình thì tạm dừng khung đung đưa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('cdd-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-cua-dong-duong .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
const tieuDe = (chu, phu = '') => html`
  <header class="cdd-tieu">
    <h2>${chu}</h2>
    <span class="cdd-gach-chan cdd-r r-giua" aria-hidden="true"><i></i><i></i><i></i></span>
    ${phu ? html`<p class="cdd-r r-len">${phu}</p>` : ''}
  </header>`;

const bangNha = (f, i) => html`
  <article class="cdd-the cdd-ho cdd-r ${i ? 'r-phai' : 'r-trai'}">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="cdd-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="cdd-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="cdd-chan-dung cdd-r r-vom">${khungVom(src, `${nhan} ${ten}`)}${hinh('su', 'cdd-su')}</div>` : ''}
    <div class="cdd-the cdd-nguoi-chu cdd-r r-len">
      <p class="cdd-vai">${nhan}</p>
      <p class="cdd-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="cdd-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một ngôi nhà ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.tuong, m.son, m.nhan], themeColor: m.tuong,
  vars: {
    '--sh-bg': m.tuong, '--sh-surface': '#fffcf3', '--sh-ink': m.muc, '--sh-accent': m.chinh, '--sh-accent-ink': '#fffaf0',
    '--sh-foil': '#b98a2f', '--sh-soft': 'rgba(70, 55, 35, .26)', '--sh-panel': '#fffcf3',
    '--sh-font-display': "'Prata', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--cdd-tuong': m.tuong, '--cdd-giay': m.giay, '--cdd-dam': m.dam, '--cdd-son': m.son, '--cdd-nhan': m.nhan, '--cdd-muc': m.muc, '--cdd-chinh': m.chinh,
  },
});

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#f28b72', '#ffd45c', '#fffaf0'] },
  id: 'cua-dong-duong',
  name: 'Ô Cửa Đông Dương',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#f3ecd3',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Prata&display=swap',
  tagline: 'Đi qua từng ô cửa lá sách trong ngôi nhà ngày cưới, đôi uyên ương dắt tay nhau dẫn đường.',
  gateMs: 600,
  moment: {
    id: 'mo-o-cua-don-nang',
    verb: 'unlatch',
    verbLabel: 'Chạm để gạt then, mở hai cánh cửa',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.5, .05, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('la-sach', 'Lá sách xanh', 'Cửa sơn xanh rêu trên tường vôi kem, gạch bông xanh vàng, hoa giấy cam san hô.', { tuong: '#f3ecd3', giay: '#fffaec', dam: '#1f4d3f', son: '#2f6e58', nhan: '#8a5d12', muc: '#23382f', chinh: '#1e5744' }),
    chuDe('nghe-vang', 'Tường nghệ', 'Tường vàng nghệ dịu, cửa gỗ nâu, gạch bông nâu vàng, hoa giấy cam.', { tuong: '#f8dc97', giay: '#fff7e2', dam: '#5a351d', son: '#7b4a2b', nhan: '#8a4a12', muc: '#43291a', chinh: '#74401d' }),
    chuDe('lam-kem', 'Kem và lam', 'Tường kem, cửa sơn lam nhạt, gạch bông xanh lam, hoa trắng và hồng đào.', { tuong: '#f7f1e1', giay: '#fffdf7', dam: '#31597a', son: '#4f81a2', nhan: '#835a1c', muc: '#223d52', chinh: '#2a587b' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh sau ô cửa' },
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
      inviteLine: 'đến dự lễ thành hôn của chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui cùng',
    },
  },

  // Thiệp báo hỷ: cùng ô cửa, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa: ô cửa còn khép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="cdd-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${tuong()}
          ${gianHoa()}
          <header class="cdd-bia-ten">
            <p class="cdd-loai">${t.moiCuoi}</p>
            <p class="cdd-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          </header>
          <div class="cdd-ban-cong">
            ${banCong(oCua(ruotCua(ctx, hero)), html`
            <button type="button" class="cdd-gat" aria-label="Chạm để mở thiệp của ${n.first} và ${n.second}"><span class="cdd-chot" aria-hidden="true">${hinh('chot-de')}${hinh('chot-then')}</span><b aria-hidden="true">Chạm để mở</b></button>`)}
          </div>
          <footer class="cdd-chan">
            <p class="cdd-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="cdd-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'cdd-buoi')}
            <div class="cdd-hai-nut">
              <button type="button" class="cdd-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="cdd-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        moCua(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng bức tường, cùng ô cửa đã mở ra ảnh cưới ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${tuong()}
        ${gianHoa()}
        <div class="cdd-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <p class="cdd-ngay-dau">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
          <div class="cdd-ban-cong">${banCong(oCua(ruotCua(ctx, hero), 'mo-san'))}</div>
          <div class="cdd-the cdd-dau-chu">
            <p class="cdd-loai cdd-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="cdd-doi cdd-r r-quet" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="cdd-lich-dau cdd-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="cdd-am cdd-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'cdd-noi-dau cdd-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="cdd-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.cdd-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        motNgay(ctx);
        quaCua(ctx);
        ambient(ctx, { shape: 'canh', colors: NANG, count: 13, size: 1.2 });
        reveal(ctx, '.theme-cua-dong-duong .sh-scene .cdd-r', { step: 100 });
        perform(ctx, '.theme-cua-dong-duong', { colors: NANG });
        tamDung(ctx);
        hoverFx(ctx, '.theme-cua-dong-duong .sh-scene .cdd-ho, .theme-cua-dong-duong .sh-scene .cdd-le', { tilt: 4 });
      },
    },

    /* ===== 3. Lời mời và hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        ${hinh('giay', 'cdd-gian g1')}
        <div class="cdd-khoi">
          <div class="cdd-hy cdd-r r-xoay" aria-hidden="true"><span>囍</span></div>
          <p class="cdd-kinh cdd-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
          ${tieuDe(t.ceremony)}
          <p class="cdd-cap cdd-r r-quet"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
          ${p ? html`<p class="cdd-ngay-lon cdd-r r-len">${ngayDu(p)}</p>` : ''}
          ${am ? html`<p class="cdd-am cdd-r r-len">${am}</p>` : ''}
          <p class="cdd-loi cdd-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          ${families.length ? html`<div class="cdd-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : ''}
        </div>`;
      },
    },

    canhAnh(0),

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        <div class="cdd-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    canhAnh(1),

    /* ===== 5. Thời gian và địa điểm: mỗi buổi lễ một tấm biển vòm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tuong()}
        ${tieuDe('Thời gian và địa điểm')}
        <div class="cdd-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="cdd-buoi-le" data-ev="${i}">
            <article class="cdd-the cdd-le cdd-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              ${hinh('su', 'cdd-le-hoa')}
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="cdd-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="cdd-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="cdd-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="cdd-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="cdd-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    canhAnh(2),

    /* ===== 6. Lịch và đếm ngược trên mảng gạch bông ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        <div class="cdd-the cdd-bien cdd-r r-len">${tieuDe('Ngày trọng đại', ngayDu(p))}</div>
        <div class="cdd-the cdd-lich cdd-r r-la">
          ${hinh('day', 'cdd-day')}
          ${calendar(ctx)}
          ${cuaLich()}
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="cdd-the cdd-dem cdd-r r-len">
          <p>Cùng đếm ngược đến ngày vui</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`;
      },
      mount(el, ctx) { ganCuaLich(el, ctx, NANG); },
    },

    /* ===== 7. Album: mỗi khung một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        ${chiaAnh(ctx).album.map((src, i) => html`
        <div class="cdd-tam k${i % 3} cdd-r ${i % 3 === 0 ? 'r-vom' : i % 3 === 1 ? 'r-phai' : 'r-trai'}">
          ${i % 3 === 1
            ? html`<figure class="cdd-gach-anh">${anhTag(src, `Ảnh cưới ${i + 1}`)}</figure>${hinh('su', 'cdd-tam-goc')}`
            : i % 3 === 2 ? oCua(anhTag(src, `Ảnh cưới ${i + 1}`), 'mo-san') : html`${khungVom(src, `Ảnh cưới ${i + 1}`)}${hinh('su', 'cdd-tam-goc')}`}
        </div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tuong()}
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="cdd-the cdd-giay">
          ${hinh('day', 'cdd-day')}
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts cdd-ds-qua">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="cdd-the cdd-qua cdd-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            <span class="cdd-dau-hy" aria-hidden="true">囍</span>
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="cdd-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="cdd-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="cdd-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="cdd-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${hinh('giay', 'cdd-gian g2')}
        ${tieuDe('Sổ lời chúc')}
        <div class="cdd-the cdd-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        ${wishList(ctx)}`,
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${tuong()}
        ${gianHoa()}
        ${thanks ? html`<div class="cdd-cuoi cdd-r r-vom">${khungVom(thanks, `Ảnh cưới của ${n.first} và ${n.second}`)}${hinh('bo', 'cdd-cuoi-bo')}${hinh('cau', 'cdd-cuoi-cau')}</div>` : ''}
        <div class="cdd-the cdd-ket cdd-r r-len">
          ${tieuDe('Lời cảm ơn')}
          <p class="cdd-loi">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          <p class="cdd-doi cdd-ky" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          <p class="cdd-ngay-ket">${ngayDu(parts(date))}</p>
        </div>`;
      },
    },
  ],
});

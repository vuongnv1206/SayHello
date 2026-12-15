// Mẫu "Trầu Cau" (làm lại 14/12/2026): ảnh đôi trọn màn hình, một sợi dây trầu mảnh mọc dần theo trang.
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, mapUrl, qrUrl, parts, plain, anhSang, canhCuon } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const SAC = ['#9cc96a', '#f3e7ae', '#d9b15a', '#fffbe6'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: lòng mâm trầu, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Mâm trầu ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="tc-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="tc-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="tc-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="tc-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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


const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.nen, m.dam, m.dong], themeColor: m.nen,
  vars: {
    '--sh-bg': m.nen, '--sh-surface': m.the, '--sh-ink': m.muc, '--sh-accent': m.mucTen, '--sh-accent-ink': '#fffbea',
    '--sh-foil': m.dong, '--sh-soft': 'rgba(60, 70, 35, .26)', '--sh-panel': m.the,
    '--sh-font-display': "'Noto Serif Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--tc-nen': m.nen, '--tc-nen-tam': m.nenTam, '--tc-nen-chu': m.nenChu, '--tc-ten': m.ten, '--tc-nhan': m.nhan, '--tc-quang': m.quang,
    '--tc-giua': m.giua, '--tc-cuoi': m.cuoi, '--tc-dam': m.dam, '--tc-dam-sau': m.damSau,
    '--tc-the': m.the, '--tc-muc': m.muc, '--tc-muc-ten': m.mucTen, '--tc-muc-nhan': m.mucNhan, '--tc-dong': m.dong,
  },
});


/* ---------- Bìa: ảnh đôi trọn màn hình, dây trầu mảnh tự vẽ dọc mép trái ---------- */
const NGHI_THUC = 700;
// Sợi dây trầu: một nét đồng mảnh và ba lá hình tim, dùng ở bìa và làm dấu đầu mỗi mục
const DAY = html`<svg class="tc-day" viewBox="0 0 40 420" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="tc-day-net" d="M20 0 C34 52 6 96 20 150 S34 250 20 300 S8 380 20 420" pathLength="1"/><path class="tc-day-la l1" d="M20 96 C32 86 44 90 46 104 C34 112 26 108 20 96Z"/><path class="tc-day-la l2" d="M20 214 C8 204 -4 208 -6 222 C6 230 14 226 20 214Z"/><path class="tc-day-la l3" d="M20 332 C32 322 44 326 46 340 C34 348 26 344 20 332Z"/></svg>`;
const laNho = html`<span class="tc-la-nho" aria-hidden="true"></span>`;

function moBia(el, ctx) {
  const bia = el.querySelector('.tc-bia');
  let hen = 0;
  const vao = () => { clearTimeout(hen); ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vao);
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('tc-dang-mo')) return;
    bia.classList.add('tc-dang-mo');
    hen = setTimeout(vao, NGHI_THUC);
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(); });
  if (!ctx.reduced) parallax(ctx, el);
}

/* ---------- Dây trầu mọc theo ngón tay lướt: một nét đồng liền mép trái, lá nở dần qua từng mục ---------- */
const LA_TIM = 'M0 0 C10 -10 24 -6 24 6 C12 16 4 12 0 0Z';
const VI_TRI_LA = [[90, 0, 1], [180, 0, -1], [270, 0, 1], [360, 0, -1], [450, 0, 1], [540, 0, -1], [630, 0, 1]]; // [y trong khung 720, -, hướng]
function dayMoc(ctx) {
  if (ctx.reduced) return;
  const goc = document.querySelector('.theme-trau-cau');
  if (!goc || goc.querySelector('.tc-vine')) return;
  const la = VI_TRI_LA.map(([y, , h], i) => `<path class="tc-vine-la" data-i="${i}" transform="translate(20 ${y}) scale(${h} 1)" d="${LA_TIM}"/>`).join('');
  goc.insertAdjacentHTML('beforeend', `<div class="tc-vine" aria-hidden="true"><svg viewBox="0 0 40 720" preserveAspectRatio="none" focusable="false"><path class="tc-vine-net" pathLength="1" d="M20 0 C25 60 15 120 20 180 S25 300 20 360 S15 480 20 540 S25 660 20 720"/>${la}</svg></div>`);
  const net = goc.querySelector('.tc-vine-net');
  const las = [...goc.querySelectorAll('.tc-vine-la')];
  let cho = 0;
  const cap = () => {
    cho = 0;
    const dai = document.documentElement.scrollHeight - innerHeight;
    const p = dai > 0 ? Math.min(1, Math.max(0, scrollY / dai)) : 0;
    net.style.strokeDashoffset = String(1 - p);
    las.forEach((l, i) => l.classList.toggle('no', p * 7 > i + .35));
  };
  addEventListener('scroll', () => { if (!cho) cho = requestAnimationFrame(cap); }, { passive: true });
  cap();
}

/* ---------- Mảnh dùng chung ---------- */
const tieuDe = (chu, phu = '') => html`
  <header class="tc-bien tc-r r-len">${laNho}<h2>${chu}</h2></header>
  ${phu ? html`<p class="tc-phu tc-r r-len">${phu}</p>` : ''}`;
const nhanh = (ds, cls = '') => html`<div class="tc-nhanh ${cls}">${ds.filter(Boolean).map(x => html`<div class="tc-ben">${x}</div>`)}</div>`;
const the = (ruot, i = 0, cls = '') => html`<div class="tc-the ${cls} tc-r ${i % 2 ? 'r-phai' : 'r-trai'}">${ruot}</div>`;
// Một ảnh một chỗ: khung hình lá trầu
const anhLa = (src, alt, cls = '') => html`<figure class="tc-anh ${cls} tc-r r-mo"><img src="${src}" alt="${alt}" loading="lazy"></figure>`;

const bangNha = (f, i) => html`
  <article class="tc-the tc-ho tc-r r-phai">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="tc-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="tc-nguoi ${i ? 'le' : ''}">
    ${src ? anhLa(src, `${nhan} ${ten}`, 'tc-anh-nguoi') : ''}
    <div class="tc-the tc-nguoi-chu tc-r r-len">
      <p class="tc-kicker">${nhan}</p>
      <p class="tc-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="tc-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

export default defineTheme({
  touch: { shape: 'canh', colors: ['#8cbf4f', '#e9cf6f', '#fff8d8'] },
  id: 'trau-cau',
  name: 'Trầu Cau',
  version: '2.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#eef5e6',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Noto+Serif+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  tagline: 'Ảnh đôi trọn màn hình; một sợi dây trầu mảnh mọc dần theo từng trang thiệp.',
  gateMs: 600,
  moment: {
    id: 'mo-bia',
    verb: 'unseal',
    verbLabel: 'Chạm để mở thiệp',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.4, .1, .2, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('ngoc-non', 'Ngọc Non', 'Giấy ngà ngả lá non, cơi sơn mài xanh ngọc nẹp đồng, bình vôi men trắng.', { nen: '#eef5e6', nenTam: '#fbfef8', quang: 'rgba(255, 253, 232, .96)', nenChu: '#1e3521', ten: '#135238', nhan: '#634d08', giua: '#ddf0dc', cuoi: '#eaf4df', dam: '#145038', damSau: '#0a2d1e', the: '#fcfef8', muc: '#1f3321', mucTen: '#135238', mucNhan: '#684d0e', dong: '#b58a2e' }),
    chuDe('mam-dong', 'Mâm Đồng', 'Cơi đồng thau chạm nổi, giấy vàng mật ong, lá trầu bánh tẻ và cau chớm vàng.', { nen: '#f8e9bd', nenTam: '#fef8e4', quang: 'rgba(255, 249, 214, .96)', nenChu: '#382a0a', ten: '#4d4a08', nhan: '#6a4506', giua: '#fbf2d4', cuoi: '#f2da9e', dam: '#53521a', damSau: '#2c2c0b', the: '#fffbee', muc: '#37290d', mucTen: '#504a0c', mucNhan: '#76490a', dong: '#bd8a2c' }),
    chuDe('luc-kham', 'Lục Khảm', 'Đêm lục thẫm, cơi sơn then khảm trai, trầu xanh đậm và đồng ánh nhũ.', { nen: '#0e3b2e', nenTam: '#175241', quang: 'rgba(104, 178, 138, .5)', nenChu: '#f4f2dc', ten: '#f8df97', nhan: '#ecd48e', giua: '#0c3227', cuoi: '#082a20', dam: '#0b2f25', damSau: '#031812', the: '#f9faf0', muc: '#16342a', mucTen: '#0e4c38', mucNhan: '#6a5210', dong: '#c39c45' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh đôi ở bìa (người ở giữa ảnh)' },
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

  // Thiệp báo hỷ: cùng mâm trầu, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="tc-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${hero ? html`<img class="tc-bia-anh" src="${hero}" alt="Ảnh cưới của ${n.first} và ${n.second}" loading="eager">` : html`<div class="tc-bia-anh tc-trong" aria-hidden="true"></div>`}
          <div class="tc-bia-vai" aria-hidden="true"></div>
          ${DAY}
          <div class="tc-bia-chu">
            <p class="tc-kicker">${t.moiCuoi}</p>
            <p class="tc-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="tc-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="tc-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            <div class="tc-hai-nut">
              <button type="button" class="tc-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="tc-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        const anh = el.querySelector('.tc-bia-anh');
        if (anh && !anh.classList.contains('tc-trong')) anhSang(ctx, el.querySelector('.tc-bia'), { tone: 'vang' });
        moBia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        const khoiChu = html`<div class="tc-dau-chu tc-the">
            <p class="tc-kicker tc-r r-len">${t.dauTrang || t.ceremony}</p>
            <h1 class="tc-doi tc-r r-chu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="tc-lich-dau tc-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="tc-am tc-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'tc-noi-dau tc-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p><a class="tc-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>`;
        const dau = hero ? html`<div class="sh-canh-khung">
            <div class="sh-lop sh-lop-phong tc-canh-anh" style="--dai:.2;--goc:38%"><img src="${hero}" alt="Ảnh cưới của ${n.first} và ${n.second}" decoding="async"></div>
            <div class="sh-lop tc-canh-vai" aria-hidden="true"></div>
            ${khoiChu}
          </div>` : html`${khoiChu}`;
        return html`
        <div class="tc-dau${hero ? ' tc-canh' : ''}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">${dau}</div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.tc-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['#fffbe2', '#8fbe52', '#f0dc8a', '#fffdf2'], count: 10, size: 1.1 });
        dayMoc(ctx);
        canhCuon(ctx, el.querySelector('.tc-canh'), { giu: 1.1 });
        reveal(ctx, '.theme-trau-cau .sh-scene .tc-r', { step: 110 });
        perform(ctx, '.theme-trau-cau', { colors: SAC });
        hoverFx(ctx, '.theme-trau-cau .sh-scene .tc-ho, .theme-trau-cau .sh-scene .tc-le', { tilt: 3 });
      },
    },

    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        ${tieuDe(t.ceremony)}
        ${nhanh([
          the(html`
            <p class="tc-kinh">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
            <p class="tc-cap"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
            ${p ? html`<p class="tc-ngay-lon">${ngayDu(p)}</p>` : ''}
            ${am ? html`<p class="tc-am">${am}</p>` : ''}
            <p class="tc-loi">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>`, 0, 'tc-moi-the'),
          families.length ? html`<div class="tc-hai-ho">${families.slice(0, 2).map(bangNha)}</div>` : '',
        ], 'tc-nhanh-moi')}`;
      },
    },


    /* ===== 4. Chú rể và cô dâu: hai người hai bên thân cau ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        ${nhanh(ds.map((v, i) => nguoi(ctx, v, anh[v], i)), 'tc-nhanh-nguoi')}`;
      },
    },


    /* ===== 5. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${tieuDe('Thời gian và địa điểm')}
        ${nhanh(ds.map((e, i) => {
          const p = parts(e.date), url = events.length ? duong(e) : '';
          return html`
          <div class="tc-buoi-le" data-ev="${i}">
            <article class="tc-the tc-le tc-r ${i % 2 ? 'r-phai' : 'r-trai'}${e.main ? ' chinh' : ''}">
              <h3>${e.title}</h3>
              ${gioCua(e.date) ? html`<p class="tc-gio">${gioCua(e.date)}</p>` : ''}
              ${p ? html`<p class="tc-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
              ${e.lunar ? html`<p class="tc-am">${e.lunar}</p>` : ''}
              ${e.venue ? html`<p class="tc-noi-le">${e.venue}</p>` : ''}
              ${e.address ? html`<p>${br(e.address)}</p>` : ''}
              <p class="tc-lien">
                ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
              </p>
            </article>
          </div>`;
        }), 'tc-nhanh-le')}`;
      },
    },


    /* ===== 6. Lịch và đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        ${nhanh([
          the(calendar(ctx), 0, 'tc-lich'),
          !ctx.has('countdown') ? '' : the(html`<p>Cùng đếm ngược đến ngày vui</p>
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}`, 1, 'tc-dem'),
        ], 'tc-nhanh-lich')}`;
      },
    },

    /* ===== 7. Album: mỗi nhánh một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        ${nhanh(chiaAnh(ctx).album.map((src, i) => anhLa(src, `Ảnh cưới ${i + 1}`, i % 2 ? 'le' : '')), 'tc-nhanh-anh')}`,
    },

    /* ===== 8. Xác nhận tham dự: têm trầu nhận lời ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        ${nhanh([
          the(rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false }), 1, 'tc-giay'),
        ], 'tc-nhanh-rsvp')}`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts">${nhanh(accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return the(html`
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="tc-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="tc-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="tc-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="tc-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}`, i, 'tc-hop');
        }), 'tc-nhanh-hop')}</div>`,
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${tieuDe('Sổ lời chúc')}
        ${nhanh([the(wishForm(ctx, { submit: 'Gửi lời chúc' }), 0, 'tc-giay'), wishList(ctx)], 'tc-nhanh-chuc')}`,
    },

    /* ===== 11. Gốc cau, đá vôi, dây trầu: lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${tieuDe('Lời cảm ơn')}
        <div class="tc-ket-doi">
          ${thanks ? anhLa(thanks, `Ảnh cưới của ${n.first} và ${n.second}`, 'tc-anh-cuoi') : ''}
          <div class="tc-the tc-ket tc-r r-len">
            <p class="tc-loi">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
            <p class="tc-doi tc-ky" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            <p class="tc-ngay-ket">${ngayDu(parts(date))}</p>
          </div>
        </div>`;
      },
    },
  ],
});

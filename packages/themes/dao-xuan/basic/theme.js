import { familyDetails } from '@sayhello/engine';
// Mẫu "Đào Xuân" (Kiến trúc Sách Mở Hai Mặt — layout: 'split'):
//   Bìa: Hai cánh cửa chớp gỗ Hà Nội khép trước sân đào phai, cài triện đồng Song Hỷ;
//        bấm "Mở thiệp" thì hai cánh cửa xoay bản lề 3D mở ra hai bên trong 800ms.
//   Desktop (>= 960px): Màn hình chia đôi kiểu sách triển lãm —
//        • Trái (44% cố định): Ô cửa vòm nhìn ra vườn đào, tự động chuyển tranh sơn dầu
//          theo chương khách đang đọc + mục lục chương nhảy nhanh + thanh tiến độ đọc.
//        • Phải (56% cuộn): Các tờ thư giấy dó đánh số La Mã (I → VIII), album vuốt ngang
//          có nút chuyển khung, đồng hồ đếm ngược, lịch lễ mực gỗ, thư RSVP và phong bao mừng cưới.
//   Mobile (< 960px): Dải mục lục chương gọn ở mép trên + các tờ thiệp gập (folio) + album vuốt ngang.
//   Chuyển động dùng @sayhello/engine; ?tier=lite và prefers-reduced-motion đứng yên đọc ngay.
import {
  defineTheme, html, raw, br,
  rsvpForm, wishForm, wishList, countdown, calendar,
  ambient, reveal, hoverFx, anhSang, foilFx,
  qrUrl, mapUrl, parts,
} from '@sayhello/engine';

const FONTS = 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap';

const PALETTES = [
  {
    id: 'giay-do',
    name: 'Giấy Dó Đào Phai',
    swatch: ['#fbf6ee', '#9e4a47', '#2a1e1c'],
    themeColor: '#fbf6ee',
    vars: {
      '--dx-paper': '#fbf6ee',
      '--dx-paper-2': '#f3e9dc',
      '--dx-card': '#fffbf5',
      '--dx-ink': '#2a1e1c',
      '--dx-ink-soft': '#5b4641',
      '--dx-wood': '#2f1f1d',
      '--dx-wood-2': '#211513',
      '--dx-accent': '#9e4a47',
      '--dx-accent-deep': '#7c322f',
      '--dx-blossom': '#ebd0c9',
      '--dx-sage': '#495a44',
      '--dx-brass': '#735629',
      '--dx-line': 'rgba(42, 30, 28, 0.16)',
      '--dx-line-light': 'rgba(251, 246, 238, 0.22)',
      '--sh-bg': '#fbf6ee',
      '--sh-fg': '#2a1e1c',
      '--sh-accent': '#9e4a47',
      '--sh-muted': '#5b4641',
    },
  },
  {
    id: 'moc-thanh',
    name: 'Mộc Thanh Đỉnh',
    swatch: ['#f6f4ee', '#3b5249', '#1e2926'],
    themeColor: '#f6f4ee',
    vars: {
      '--dx-paper': '#f6f4ee',
      '--dx-paper-2': '#eae6dc',
      '--dx-card': '#fdfcf8',
      '--dx-ink': '#1e2926',
      '--dx-ink-soft': '#485652',
      '--dx-wood': '#212e29',
      '--dx-wood-2': '#16201c',
      '--dx-accent': '#3b5249',
      '--dx-accent-deep': '#283b34',
      '--dx-blossom': '#d6ccc2',
      '--dx-sage': '#475c54',
      '--dx-brass': '#695430',
      '--dx-line': 'rgba(30, 41, 38, 0.16)',
      '--dx-line-light': 'rgba(246, 244, 238, 0.22)',
      '--sh-bg': '#f6f4ee',
      '--sh-fg': '#1e2926',
      '--sh-accent': '#3b5249',
      '--sh-muted': '#485652',
    },
  },
  {
    id: 'chu-sa',
    name: 'Chu Sa Cổ',
    swatch: ['#faf3e8', '#922f29', '#2c1714'],
    themeColor: '#faf3e8',
    vars: {
      '--dx-paper': '#faf3e8',
      '--dx-paper-2': '#efe2d2',
      '--dx-card': '#fffaf2',
      '--dx-ink': '#2c1714',
      '--dx-ink-soft': '#5c3c37',
      '--dx-wood': '#311a16',
      '--dx-wood-2': '#22100d',
      '--dx-accent': '#922f29',
      '--dx-accent-deep': '#71201b',
      '--dx-blossom': '#ebd0c4',
      '--dx-sage': '#3d4732',
      '--dx-brass': '#5e4116',
      '--dx-line': 'rgba(44, 23, 20, 0.18)',
      '--dx-line-light': 'rgba(250, 243, 232, 0.24)',
      '--sh-bg': '#faf3e8',
      '--sh-fg': '#2c1714',
      '--sh-accent': '#922f29',
      '--sh-muted': '#5c3c37',
    },
  },
];

/* ---------- Định dạng ngày giờ ---------- */
const hai = n => String(n).padStart(2, '0');
const gioPhut = iso => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? `${p.h}:${p.mi}` : '';
};
const gioChu = iso => {
  const p = parts(iso);
  if (!p || !/T\d{2}:/.test(iso)) return '';
  return Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`;
};
const ngayDu = iso => {
  const p = parts(iso);
  return p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '';
};
const ngaySo = iso => {
  const p = parts(iso);
  return p ? `${hai(p.d)} · ${hai(p.mo)} · ${p.y}` : '';
};
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const doDai = s => [...String(s || '').normalize('NFC')].length;

/* ---------- Thứ tự & phân chia ảnh (mỗi ảnh chỉ một chỗ trong thân) ---------- */
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const daDung = new Set();
  const nhan = s => (s && !daDung.has(s) ? (daDung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !daDung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { hero, groom, bride, thanks, album: kho };
}

const coTen = ({ names: n }) => Math.max(
  10,
  ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(12, ...String(t).split(/\s+/).map(doDai))))
);
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="dx-tu">${w}</span>`);
const chuDau = ten => [...(String(ten || '').trim().split(/\s+/).at(-1) || '')][0] || '';

/* ---------- Nét triện song hỷ mảnh ---------- */
const HY_NET = raw(`<svg class="dx-hy" viewBox="0 0 88 64" width="36" height="26" aria-hidden="true" focusable="false">
  <path d="M4 10h34M21 4v14M10 18h22M12 24h18v8H12zM14 36l3 5M28 36l-3 5M4 44h34M11 50h20v10H11zM50 10h34M67 4v14M56 18h22M58 24h18v8H58zM60 36l3 5M74 36l-3 5M50 44h34M57 50h20v10H57zM38 10h12M32 18h24M38 44h12"
    fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);

/* ---------- Dữ liệu buổi lễ cho nhóm khách (?n=) ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  return {
    buoi: e?.title || 'Lễ thành hôn',
    gio: gioChu(when),
    ngay: ngaySo(when),
    du: ngayDu(when),
    thu: p?.weekday || '',
    noi: [noi, tp].filter(Boolean).join(', '),
  };
}
const dienBuoi = ctx => JSON.stringify((ctx.events.length ? ctx.events : [{ title: 'Lễ thành hôn', date: ctx.date }]).map(e => chuBuoi(ctx, e)));
const chinhIdx = ctx => {
  if (!ctx.events.length) return 0;
  const i = ctx.events.indexOf(ctx.main);
  return i >= 0 ? i : 0;
};
const o = (chu, ten) => html`<span data-o="${ten}">${chu[ten]}</span>`;

function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- Tiêu đề chương đánh số La Mã ---------- */
const chuong = (so, nho, to, light = false) => html`
  <header class="dx-chap dx-r${light ? ' dx-chap-light' : ''}">
    <div class="dx-chap-top">
      <span class="dx-roman">${so}</span>
      <span class="dx-chap-line" aria-hidden="true"></span>
      <p class="dx-kicker">${nho}</p>
    </div>
    <h2><span>${to}</span></h2>
  </header>`;

/* ---------- Danh mục chương + khung tranh đồng bộ bên trái ---------- */
function danhMucChuong(ctx) {
  const { hero, groom, bride, thanks, album } = chiaAnh(ctx);
  const tea = album[0] || hero;
  const walk = album[1] || hero;
  const still = album[2] || hero;
  const firstTen = ctx.announce ? 'Báo hỷ' : ctx.kind === 'an-hoi' ? 'Ăn hỏi' : ctx.kind === 'cam-on' ? 'Cảm ơn' : 'Lời mời';
  const list = [
    { id: 'thiep', so: 'I', ten: firstTen, img: hero, cap: 'Dưới tán đào phai Nhật Tân' },
    { id: 'hai-nguoi', so: 'II', ten: 'Hai họ', img: groom || hero, cap: `${ctx.names.first} & ${ctx.names.second}` },
  ];
  if (ctx.story.length) list.push({ id: 'chuyen-tinh', so: 'III', ten: 'Nhật ký', img: tea, cap: 'Chén trà ấm ngày dạm ngõ' });
  if (ctx.kind !== 'cam-on') list.push({ id: 'thoi-gian', so: 'IV', ten: 'Giờ lễ', img: still, cap: 'Ngày lành tháng tốt mùa xuân' });
  if (ctx.album.length) list.push({ id: 'album', so: 'V', ten: 'Ảnh cưới', img: walk, cap: 'Lối đá cũ dưới tán hoa đào' });
  if (!ctx.kind) list.push({ id: 'xac-nhan', so: 'VI', ten: 'Hồi âm', img: still || hero, cap: 'Gửi lời hồi âm' });
  if (ctx.has('gift') && !ctx.announce && ctx.kind !== 'an-hoi' && ctx.kind !== 'cam-on') list.push({ id: 'mung-cuoi', so: 'VII', ten: 'Mừng cưới', img: bride || hero, cap: 'Tấm lòng thơm gửi đôi uyên ương' });
  list.push({ id: 'loi-chuc', so: 'VIII', ten: 'Lời chúc', img: tea || hero, cap: 'Lưu giữ lời chúc phúc' });
  list.push({ id: 'cam-on', so: 'IX', ten: 'Cảm ơn', img: thanks || hero, cap: 'Trân trọng cảm ơn' });
  return list;
}

/* ---------- Hiệu ứng dùng chung ---------- */
function ganHieuUng(el, ctx) {
  reveal(ctx, '.theme-dao-xuan .sh-scene .dx-r', { step: 65 });
  hoverFx(ctx, '.theme-dao-xuan .dx-ev-card, .theme-dao-xuan .dx-gift-card', { tilt: 2 });
}

/* ---------- Đồng bộ khung tranh cố định bên trái & mục lục chương ---------- */
function ganSanKhau(el, ctx) {
  const stage = el.querySelector('.dx-stage');
  const nav = el.querySelector('.dx-mob-nav');
  if (!stage) return;

  const slides = [...stage.querySelectorAll('.dx-stage-slide')];
  const links = [...document.querySelectorAll('.dx-nav-a')];
  const capEl = stage.querySelector('.dx-stage-cap');
  const numEl = stage.querySelector('.dx-stage-num');
  const progEl = stage.querySelector('.dx-stage-prog i');
  const scenes = [...document.querySelectorAll('.theme-dao-xuan .sh-scene')];

  const setActive = id => {
    let idx = 0;
    slides.forEach((s, i) => {
      const on = s.dataset.for === id;
      s.classList.toggle('is-on', on);
      if (on) {
        idx = i;
        if (capEl) capEl.textContent = s.dataset.cap || '';
        if (numEl) numEl.textContent = s.dataset.so || '';
      }
    });
    links.forEach(a => {
      const on = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (progEl && slides.length > 1) {
      progEl.style.width = `${Math.round(((idx + 1) / slides.length) * 100)}%`;
    }
  };

  // Khi cuộn qua từng chương bên phải, khung tranh bên trái tự chuyển tranh tương ứng
  if (typeof IntersectionObserver !== 'undefined' && scenes.length) {
    const io = new IntersectionObserver(entries => {
      const best = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (best?.target?.id) setActive(best.target.id);
    }, { rootMargin: '-32% 0px -45% 0px', threshold: [0.05, 0.25, 0.5] });
    scenes.forEach(s => io.observe(s));
  }

  // Hỗ trợ đổi nhanh tranh Chú rể / Cô dâu khi hover hoặc bấm thẻ
  document.querySelectorAll('.dx-person-btn').forEach(btn => {
    const swap = () => {
      const img = btn.dataset.stageImg;
      const cap = btn.dataset.stageCap;
      const activeSlide = stage.querySelector('.dx-stage-slide[data-for="hai-nguoi"]');
      if (activeSlide && img) {
        activeSlide.style.backgroundImage = `url("${img}")`;
        if (capEl && cap) capEl.textContent = cap;
      }
    };
    btn.addEventListener('mouseenter', swap);
    btn.addEventListener('focus', swap);
    btn.addEventListener('click', swap);
  });

  // Hiện thanh mục lục mobile sau khi cuộn qua bìa
  if (nav) {
    ctx.on('open', () => nav.classList.add('is-ready'));
  }
}

/* ---------- Băng album vuốt ngang + nút chuyển khung ---------- */
function ganAlbum(el) {
  const rail = el.querySelector('.dx-reel');
  const prev = el.querySelector('[data-reel="prev"]');
  const next = el.querySelector('[data-reel="next"]');
  const count = el.querySelector('.dx-reel-count');
  const items = [...el.querySelectorAll('.dx-reel-item')];
  if (!rail || !items.length) return;

  const update = () => {
    const w = items[0].getBoundingClientRect().width || 300;
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(rail.scrollLeft / (w + 16))));
    if (count) count.textContent = `${hai(idx + 1)} / ${hai(items.length)}`;
  };
  prev?.addEventListener('click', () => {
    const w = items[0].getBoundingClientRect().width || 300;
    rail.scrollBy({ left: -(w + 16), behavior: 'smooth' });
  });
  next?.addEventListener('click', () => {
    const w = items[0].getBoundingClientRect().width || 300;
    rail.scrollBy({ left: w + 16, behavior: 'smooth' });
  });
  rail.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------- Bìa: Hai cánh cửa chớp mở bản lề 3D ---------- */
const NGHI_THUC_MS = 800;

function ganBia(el, ctx) {
  theoNhom(el, ctx);
  const gate = el.querySelector('.dx-gate');
  if (!gate) return;
  const nutMo = gate.querySelector('[data-open]');
  const nutBo = gate.querySelector('[data-skip]');
  let timer = 0;

  const xong = () => {
    if (timer) { clearTimeout(timer); timer = 0; }
    ctx.open();
  };

  const mo = () => {
    if (ctx.reduced) return xong();
    if (gate.classList.contains('is-opening')) return;
    gate.classList.add('is-opening');
    timer = setTimeout(xong, NGHI_THUC_MS);
  };

  nutMo?.addEventListener('click', mo);
  nutBo?.addEventListener('click', xong);
  foilFx(document, ctx);
  ctx.on('open', () => {
    // Cánh đào rơi mảnh, thưa và tự nhiên (size: 0.52)
    ambient(ctx, { shape: 'canh', colors: ['#e8b6b3', '#f3d5d1', '#d99893'], count: 18, size: 0.9 });
  });
}

/* ---------- Định nghĩa mẫu ---------- */
export default defineTheme({
  id: 'dao-xuan',
  name: 'Đào Xuân',
  version: '2.0.0',
  layout: 'split',
  tier: 'basic',
  category: 'doc-ban',
  voice: 'than-mat',
  fonts: FONTS,
  themeColor: '#fbf6ee',
  tagline: 'Sách mở hai mặt: cửa chớp gỗ Hà Nội mở ra sân đào phai và tập thư giấy dó',
  palettes: PALETTES,
  topics: PALETTES,
  defaultTopic: 'giay-do',
  moment: {
    id: 'mo-cua-xuan',
    verb: 'mo-cua-chop',
    verbLabel: 'Mở thiệp',
    trigger: 'tap',
    durationMs: NGHI_THUC_MS,
    easing: 'cubic-bezier(.22, .61, .36, 1)',
    reducedFallback: 'Đứng yên trước cửa giấy dó, hiện đầy đủ tên, ngày cưới và nút Mở thiệp',
  },
  features: {
    when: 'required',
    where: 'required',
    map: 'optional',
    rsvp: 'required',
    guestbook: 'optional',
    gift: 'optional',
    album: 'optional',
    story: 'optional',
    music: 'optional',
    countdown: 'optional',
  },
  announce: {
    texts: {
      inviteLine: 'Trân trọng báo tin vui cùng gia đình và bạn bè',
      thanksTitle: 'Lời cảm ơn',
    },
    drop: ['xac-nhan', 'mung-cuoi'],
  },
  engagement: {
    texts: {
      inviteLine: 'Trân trọng kính mời tới dự lễ ăn hỏi',
      rsvpTitle: 'Xác nhận tham dự',
    },
    drop: ['mung-cuoi'],
  },
  thankyou: {
    texts: {
      inviteLine: 'Chân thành cảm ơn bạn đã chung vui ngày trọng đại',
      thanksTitle: 'Lời cảm ơn',
    },
    drop: ['thoi-gian', 'xac-nhan', 'mung-cuoi'],
  },

  scenes: [
    /* ===== 1. Bìa: Cánh cửa chớp gỗ mở bản lề 3D ===== */
    {
      id: 'bia',
      kind: 'gate',
      label: 'Bìa thiệp Đào Xuân',
      render: ctx => {
        const chu = chuBuoi(ctx, ctx.main);
        const { hero } = chiaAnh(ctx);
        return html`
          <div class="dx-gate" data-sh-foil data-buoi="${dienBuoi(ctx)}" data-chinh="${chinhIdx(ctx)}">
            ${hero ? html`<div class="dx-gate-back" style="background-image:url('${hero}')" aria-hidden="true"></div>` : html`<div class="dx-gate-back dx-gate-back-plain" aria-hidden="true"></div>`}
            <div class="dx-doors" aria-hidden="true">
              <div class="dx-door dx-door-l"><span class="dx-louver"></span></div>
              <div class="dx-door dx-door-r"><span class="dx-louver"></span></div>
            </div>
            <div class="dx-gate-branch" aria-hidden="true"></div>

            <div class="dx-gate-plaque">
              <div class="dx-seal">${HY_NET}</div>
              <p class="dx-gate-eyebrow">${ctx.announce ? 'Tin báo hỷ' : ctx.kind === 'an-hoi' ? 'Lễ ăn hỏi' : ctx.kind === 'cam-on' ? 'Thiệp cảm ơn' : 'Trân trọng kính mời'}</p>
              <h1 class="dx-gate-names" style="--dai:${coTen(ctx)}">
                <span class="dx-n1">${tungTu(ctx.names.first)}</span>
                <span class="dx-amp">&amp;</span>
                <span class="dx-n2">${tungTu(ctx.names.second)}</span>
              </h1>
              <p class="dx-gate-date">${o(chu, 'ngay')}</p>
              <p class="dx-gate-meta">${o(chu, 'gio')}${chu.noi ? html` · ${o(chu, 'noi')}` : ''}</p>
              <div class="dx-gate-actions">
                <button type="button" class="dx-btn-open" data-open data-ritual><span>Mở thiệp</span></button>
                <button type="button" class="dx-btn-skip" data-skip>Xem thiệp ngay</button>
              </div>
            </div>
          </div>`;
      },
      mount: ganBia,
    },

    /* ===== 2. Chương I: Sách Mở Hai Mặt (Khung tranh cố định trái + Tờ mời phải) ===== */
    {
      id: 'thiep',
      label: 'Thiệp mời',
      provides: ['countdown'],
      render: ctx => {
        const { hero } = chiaAnh(ctx);
        const chu = chuBuoi(ctx, ctx.main);
        const lunar = ctx.main?.lunar || '';
        const map = mapUrl(ctx.main ? { mapLink: ctx.main.mapLink, address: ctx.main.address || ctx.main.venue, label: ctx.main.title || ctx.city } : null);
        const chapters = danhMucChuong(ctx);
        return html`
          <aside class="dx-stage" aria-label="Khung tranh và mục lục chương">
            <div class="dx-stage-art">
              <div class="dx-stage-frame">
                ${chapters.map((c, i) => html`
                  <div class="dx-stage-slide${i === 0 ? ' is-on' : ''}" data-for="${c.id}" data-so="${c.so}" data-cap="${c.cap}"${c.img ? html` style="background-image:url('${c.img}')"` : ''} aria-hidden="true"></div>`)}
                <div class="dx-stage-shade" aria-hidden="true"></div>
                <div class="dx-stage-caption-bar">
                  <span class="dx-stage-num">${chapters[0]?.so || 'I'}</span>
                  <p class="dx-stage-cap">${chapters[0]?.cap || ''}</p>
                </div>
              </div>
              <div class="dx-stage-foot">
                <div class="dx-stage-prog" aria-hidden="true"><i style="width:${Math.round((1 / Math.max(1, chapters.length)) * 100)}%"></i></div>
                <nav class="dx-stage-nav" aria-label="Mục lục chương">
                  ${chapters.map((c, i) => html`<a class="dx-nav-a${i === 0 ? ' is-on' : ''}" href="#${c.id}"><span>${c.so}</span> ${c.ten}</a>`)}
                </nav>
              </div>
            </div>
          </aside>

          <nav class="dx-mob-nav" aria-label="Đi nhanh tới các mục">
            ${chapters.map((c, i) => html`<a class="dx-nav-a${i === 0 ? ' is-on' : ''}" href="#${c.id}">${c.ten}</a>`)}
          </nav>

          <div class="dx-folio dx-hero-folio" data-buoi="${dienBuoi(ctx)}" data-chinh="${chinhIdx(ctx)}">
            <div class="dx-hero-branch" aria-hidden="true"></div>

            ${hero
              ? html`<figure class="dx-mob-arch dx-r"><img src="${hero}" alt="Ảnh cưới ${ctx.names.first} và ${ctx.names.second} dưới tán đào phai" loading="eager"><span class="dx-monogram" aria-hidden="true">${ctx.monogram.first}<i>·</i>${ctx.monogram.second}</span></figure>`
              : ''}

            <div class="dx-hero-editorial dx-r">
              <div class="dx-chap-top">
                <span class="dx-roman">I</span>
                <span class="dx-chap-line" aria-hidden="true"></span>
                <p class="dx-kicker">${ctx.invitation?.greeting || ctx.texts.inviteLine || (ctx.announce ? 'Trân trọng báo tin vui' : 'Trân trọng kính mời')}</p>
              </div>

              <h2 class="dx-hero-names" style="--dai:${coTen(ctx)}">
                <span>${tungTu(ctx.names.first)}</span>
                <i class="dx-amp">&amp;</i>
                <span>${tungTu(ctx.names.second)}</span>
              </h2>

              <div class="dx-when-strip">
                <div class="dx-when-col">
                  <p class="dx-when-label">Ngày lành</p>
                  <p class="dx-when-val">${o(chu, 'du')}</p>
                  ${lunar ? html`<p class="dx-hero-lunar">${lunar}</p>` : ''}
                </div>
                ${ctx.kind === 'cam-on' ? '' : html`
                  <div class="dx-when-col">
                    <p class="dx-when-label">${ctx.announce ? 'Giờ lễ & địa điểm' : 'Giờ & nơi đón khách'}</p>
                    <p class="dx-when-val">${o(chu, 'gio')}</p>
                    ${chu.noi ? html`<p class="dx-hero-place">${o(chu, 'noi')}</p>` : ''}
                  </div>`}
              </div>

              ${ctx.announce || ctx.kind === 'cam-on' ? '' : html`<div class="dx-cd-wrap" data-ev="${ctx.events.indexOf(ctx.main)}">${countdown(ctx)}</div>`}

              ${ctx.kind ? '' : html`
                <div class="dx-hero-cta">
                  <a class="dx-btn-solid" href="#xac-nhan"><span>Xác nhận tham dự</span></a>
                  ${map ? html`<a class="dx-btn-ghost" href="${map}" target="_blank" rel="noopener"><span>Chỉ đường</span></a>` : ''}
                </div>`}
            </div>
          </div>`;
      },
      mount(el, ctx) {
        ganHieuUng(el, ctx);
        ganSanKhau(el, ctx);
        const heroEl = el.querySelector('.dx-hero-folio');
        if (heroEl) anhSang(ctx, heroEl, { tone: 'am' });
      },
    },

    /* ===== 3. Chương II: Chú rể và cô dâu (Thẻ đôi tương tác đổi khung tranh) ===== */
    {
      id: 'hai-nguoi',
      label: 'Chú rể và cô dâu',
      render: ctx => {
        const { groom, bride } = chiaAnh(ctx);
        const order = thuTu(ctx);
        const title = order[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu';
        const cards = order.map((vai, idx) => {
          const isGroom = vai === 'groom';
          const fam = giaDinh(ctx, vai);
          const photo = isGroom ? groom : bride;
          const full = isGroom ? (ctx.data.groom?.full || ctx.names.groom) : (ctx.data.bride?.full || ctx.names.bride);
          const role = isGroom ? 'Chú rể · Nhà trai' : 'Cô dâu · Nhà gái';
          return html`
            <article class="dx-person dx-person-${idx + 1} dx-r">
              <div class="dx-person-btn" data-stage-img="${photo}" data-stage-cap="${role} · ${full}" tabindex="0">
                ${photo
                  ? html`<figure class="dx-portrait"><img src="${photo}" alt="${role}: ${full}" loading="lazy"></figure>`
                  : html`<div class="dx-portrait dx-portrait-empty" aria-hidden="true"><span>${chuDau(full)}</span></div>`}
                <div class="dx-person-meta">
                  <p class="dx-role">${role}</p>
                  <h3>${full}</h3>
                  ${fam ? html`
                    <div class="dx-family">
                      ${fam.father ? html`<p><span>Ông:</span> ${fam.father}</p>` : ''}
                      ${fam.mother ? html`<p><span>Bà:</span> ${fam.mother}</p>` : ''}
                      ${familyDetails(fam)}${fam.address ? html`<p class="dx-fam-addr">${br(fam.address)}</p>` : ''}
                    </div>` : ''}
                </div>
              </div>
            </article>`;
        });
        return html`
          <div class="dx-folio">
            ${chuong('II', 'Hai bên gia đình', title)}
            <div class="dx-couple-grid">${cards}</div>
          </div>`;
      },
      mount: ganHieuUng,
    },

    /* ===== 4. Chương III: Chuyện hai đứa (Nhật ký đánh số cột trái–phải) ===== */
    {
      id: 'chuyen-tinh',
      label: 'Chuyện hai đứa',
      provides: ['story'],
      when: ctx => ctx.story.length > 0,
      render: ctx => html`
        <div class="dx-folio">
          ${chuong('III', 'Nhật ký mùa xuân', 'Chuyện hai đứa')}
          <ol class="dx-ledger">
            ${ctx.story.map((s, i) => html`
              <li class="dx-ledger-row dx-r">
                <div class="dx-ledger-date">
                  <span class="dx-ledger-idx">${hai(i + 1)}</span>
                  ${s.date ? html`<p>${s.date}</p>` : ''}
                </div>
                <div class="dx-ledger-body">
                  ${s.title ? html`<h3>${s.title}</h3>` : ''}
                  ${s.text ? html`<p>${s.text}</p>` : ''}
                </div>
              </li>`)}
          </ol>
        </div>`,
      mount: ganHieuUng,
    },

    /* ===== 5. Chương IV: Thời gian và địa điểm (Dải mực gỗ sâu) ===== */
    {
      id: 'thoi-gian',
      label: 'Thời gian và địa điểm',
      provides: ['when', 'where', 'map'],
      render: ctx => {
        const events = ctx.events.length ? ctx.events : [{ title: 'Lễ thành hôn', date: ctx.date, main: true }];
        const mainIdx = chinhIdx(ctx);
        return html`
          <div class="dx-dark-band">
            <div class="dx-folio">
              ${chuong('IV', 'Ngày lành tháng tốt', 'Thời gian và địa điểm', true)}
              <div class="dx-ev-list">
                ${events.map((e, i) => {
                  const isMain = i === mainIdx;
                  const map = mapUrl({ mapLink: e.mapLink, address: e.address || e.venue || ctx.city, label: e.title });
                  return html`
                    <article class="dx-ev-card dx-r${isMain ? ' is-main' : ''}" data-ev="${i}">
                      <div class="dx-ev-top">
                        <span class="dx-ev-time">${gioPhut(e.date) || '—'}</span>
                        <div>
                          <h3>${e.title || 'Lễ thành hôn'}</h3>
                          <p class="dx-ev-date">${ngayDu(e.date)}</p>
                          ${e.lunar ? html`<p class="dx-ev-lunar">${e.lunar}</p>` : ''}
                        </div>
                      </div>
                      ${e.venue || e.address ? html`
                        <div class="dx-ev-where">
                          ${e.venue ? html`<p class="dx-ev-venue">${e.venue}</p>` : ''}
                          ${e.address ? html`<p class="dx-ev-addr">${motDong(e.address)}</p>` : ''}
                        </div>` : ''}
                      ${ctx.announce || ctx.kind === 'cam-on' ? '' : html`
                        <div class="dx-ev-actions">
                          ${map ? html`<a class="dx-link-btn" href="${map}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                          ${ctx.kind ? '' : html`<a class="dx-link-btn" href="#xac-nhan">Xác nhận</a>`}
                        </div>`}
                    </article>`;
                })}
              </div>
              <div class="dx-cal-box dx-r" data-ev="${ctx.events.indexOf(ctx.main)}">
                <p class="dx-cal-label">Lịch tháng cưới</p>
                ${calendar(ctx)}
              </div>
            </div>
          </div>`;
      },
      mount: ganHieuUng,
    },

    /* ===== 6. Chương V: Album ảnh cưới (Băng tranh vuốt ngang snap) ===== */
    {
      id: 'album',
      label: 'Album ảnh cưới',
      provides: ['album'],
      when: ctx => ctx.album.length > 0,
      render: ctx => {
        const { album } = chiaAnh(ctx);
        const list = album.length ? album : ctx.album;
        const caps = ctx.data.images?.captions || [];
        return html`
          <div class="dx-folio">
            <div class="dx-reel-head">
              ${chuong('V', 'Cuốn tranh mùa xuân', 'Album ảnh cưới')}
              <div class="dx-reel-ctrl">
                <span class="dx-reel-count">01 / ${hai(list.length)}</span>
                <button type="button" class="dx-reel-arrow" data-reel="prev" aria-label="Ảnh trước">←</button>
                <button type="button" class="dx-reel-arrow" data-reel="next" aria-label="Ảnh tiếp theo">→</button>
              </div>
            </div>
            <div class="dx-reel" tabindex="0" aria-label="Dải ảnh cưới vuốt ngang">
              ${list.map((src, i) => html`
                <figure class="dx-reel-item dx-r">
                  <button type="button" class="dx-album-btn" data-photo="${i}" aria-label="Xem ảnh lớn ${i + 1}">
                    <img src="${src}" alt="${caps[i] || `Ảnh cưới ${i + 1}`}" loading="lazy">
                  </button>
                  <figcaption><span>${hai(i + 1)}</span> ${caps[i] || `Khoảnh khắc ${i + 1}`}</figcaption>
                </figure>`)}
            </div>
          </div>`;
      },
      mount(el, ctx) {
        ganHieuUng(el, ctx);
        ganAlbum(el);
      },
    },

    /* ===== 7. Chương VI: Xác nhận tham dự ===== */
    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render: ctx => html`
        <div class="dx-folio">
          ${chuong('VI', 'Hồi âm trân trọng', ctx.texts.rsvpTitle || 'Xác nhận tham dự')}
          <div class="dx-letter-sheet dx-r">
            <p class="dx-lead">${ctx.texts.rsvpLead ? br(ctx.texts.rsvpLead) : html`Xin ${ctx.guest('quý khách')} cho gia đình chúng tôi biết trước để được đón tiếp chu đáo.`}</p>
            ${rsvpForm(ctx, {
              eventLabel: e => html`<b>${gioPhut(e.date)}</b> ${e.title}${parts(e.date) ? html` · ${parts(e.date).dd}/${parts(e.date).mm}` : ''}`,
              submit: ctx.texts.rsvpSubmit,
              wish: false,
            })}
          </div>
        </div>`,
      mount: ganHieuUng,
    },

    /* ===== 8. Chương VII: Mừng cưới ===== */
    {
      id: 'mung-cuoi',
      label: 'Mừng cưới',
      provides: ['gift'],
      when: ctx => ctx.has('gift'),
      render: ctx => html`
        <div class="dx-folio">
          ${chuong('VII', 'Gửi tấm lòng thơm', ctx.texts.giftTitle || 'Mừng cưới')}
          <div class="dx-gift-grid">
            ${ctx.accounts.map(a => {
              const qr = qrUrl(a, 'Mung cuoi');
              return html`
                <article class="dx-gift-card dx-r">
                  <span class="dx-gift-tab" aria-hidden="true">${HY_NET}</span>
                  <h3>${a.who || a.name || a.bank || 'Người nhận'}</h3>
                  <div class="dx-gift-bank">
                    ${a.bank ? html`<p>${a.bank}</p>` : ''}
                    ${a.number ? html`<strong>${a.number}</strong>` : ''}
                    ${a.name ? html`<p class="dx-gift-name">${a.name}</p>` : ''}
                  </div>
                  ${a.number ? html`<button type="button" class="dx-copy-btn" data-sh="copy" data-copy="${a.number}" aria-label="Chép số tài khoản ${a.who || a.name}">Chép số</button>` : ''}
                  ${qr ? html`
                    <details class="dx-qr-details">
                      <summary>Xem mã QR</summary>
                      <div data-qr-panel class="dx-qr-panel">
                        <img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="216" height="216" loading="lazy">
                        <p role="status" hidden>Chưa tải được mã QR.</p>
                      </div>
                    </details>` : ''}
                </article>`;
            })}
          </div>
        </div>`,
      mount: ganHieuUng,
    },

    /* ===== 9. Chương VIII: Sổ lời chúc ===== */
    {
      id: 'loi-chuc',
      label: 'Sổ lời chúc',
      provides: ['guestbook'],
      render: ctx => html`
        <div class="dx-folio">
          ${chuong('VIII', 'Gửi lời chúc phúc', ctx.texts.wishTitle || 'Sổ lời chúc')}
          <div class="dx-wish-stack">
            <div class="dx-wish-form dx-r">${wishForm(ctx)}</div>
            <div class="dx-wish-list dx-r">${wishList(ctx)}</div>
          </div>
        </div>`,
      mount: ganHieuUng,
    },

    /* ===== 10. Chương IX: Lời cảm ơn ===== */
    {
      id: 'cam-on',
      kind: 'finale',
      label: 'Lời cảm ơn',
      render: ctx => {
        const { thanks } = chiaAnh(ctx);
        return html`
          <div class="dx-folio dx-finale-folio">
            ${thanks ? html`<figure class="dx-finale-arch dx-r"><img src="${thanks}" alt="Cổng vòm nắng sớm dưới hoa đào" loading="lazy"></figure>` : ''}
            <div class="dx-finale-copy dx-r">
              ${chuong('IX', 'Khép lại tập thiệp', ctx.texts.thanksTitle || 'Lời cảm ơn')}
              <p class="dx-finale-text">${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : ctx.texts.thanks || html`Cảm ơn ${ctx.guest('quý khách')} đã dành thời gian chung vui cùng ${ctx.families.length ? 'hai bên gia đình' : 'chúng tôi'}.`}</p>
              <p class="dx-finale-names">${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</p>
              <p class="dx-finale-date" data-ev="${ctx.events.indexOf(ctx.main)}">${ngayDu(ctx.date)}</p>
              ${ctx.kind ? '' : html`
                <nav class="dx-finale-nav" aria-label="Đi nhanh trong thiệp">
                  <a href="#thoi-gian">Xem giờ lễ</a>
                  <a href="#xac-nhan">Xác nhận tham dự</a>
                </nav>`}
            </div>
          </div>`;
      },
      mount: ganHieuUng,
    },
  ],
});

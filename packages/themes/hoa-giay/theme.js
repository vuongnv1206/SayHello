// Mẫu "Hiên Hoa Giấy" (hoa-giay): hiên nắng phố cổ tường vôi vàng, giàn hoa giấy hồng cam, cửa gỗ chớp xanh.
// 4 chất riêng:
//   1. Bìa mở cửa gỗ chớp xanh 3D (kéo ngang hoặc bấm Mở thiệp) -> nắng ùa, hoa bung, noiCanh vào màn đầu.
//   2. Giàn hoa giấy mọc dài theo tiến độ lướt trang từ Lời mời đến Lời cảm ơn (tĩnh 100% ở bản nhẹ).
//   3. Khách chạm nút / giàn hoa giấy ("Rung giàn hoa giấy") để rung cành và tạo mưa hoa giấy 3 lá bắc rơi rộ.
//   4. Bố cục hiên nắng phố cổ: xà gỗ ngói âm dương, bảng vôi đắp phào, cửa sổ gỗ chớp mở, thẻ treo đèn lồng Hội An, ô vách tường nắng và khay sơn mài.
import {
  defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown,
  ambient, reveal, perform, dragOpen, parallax, hoverFx, burst,
  mapUrl, qrUrl, parts, plain, noiCanh,
} from '@sayhello/engine';
import { trangHoang } from './trang-hoang.js';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*,?\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => {
  const p = parts(iso);
  return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : '';
};

const HOA_CHU_DE = {
  'nang-hoi-an': ['#d94b43', '#e8684a', '#fba886', '#fff2e2'],
  'xom-hoa-cam': ['#c93a24', '#e56228', '#fa9b5e', '#fff4e4'],
  'hien-hoa-trang': ['#e89688', '#fbd1c6', '#fff8f2', '#e8c8be'],
};
const hoaTheoChuDe = ctx => HOA_CHU_DE[ctx?.topic] || HOA_CHU_DE['nang-hoi-an'];
const HOA = HOA_CHU_DE['nang-hoi-an'];
const NGHI_THUC = 1650;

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

/* ---------- Tranh art/*.webp & dây hoa giấy tự vẽ dưới tiêu đề ---------- */
const hinh = (ten, cls = '') => html`<span class="hg-a a-${ten} ${cls}" aria-hidden="true"></span>`;
const DAY_HOA = html`<svg viewBox="0 0 220 24" aria-hidden="true" focusable="false"><path pathLength="1" d="M6 14C34 5 64 21 110 11C156 1 186 19 214 9"/><circle cx="70" cy="14" r="2.8"/><circle cx="110" cy="11" r="3.4"/><circle cx="150" cy="8" r="2.8"/></svg>`;
const tieuDe = (chu, phu = '') => html`
  <header class="hg-tieu">
    <h2>${chu}</h2>
    <span class="hg-chi hg-r r-khau">${DAY_HOA}</span>
    ${phu ? html`<p class="hg-r r-len">${phu}</p>` : ''}
  </header>`;

/* ---------- Cổng hiên tường vàng mái ngói + 2 cánh cửa gỗ chớp 3D ---------- */
const congHoa = (ruot, cls = '') => html`
  <div class="hg-cong ${cls}">
    <div class="hg-long">
      ${ruot}
      <span class="hg-cua trai" aria-hidden="true"></span>
      <span class="hg-cua phai" aria-hidden="true"></span>
    </div>
    ${hinh('cong', 'hg-cong-hinh')}
  </div>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="hg-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="hg-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="hg-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="hg-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

function theoNhom(root, ctx) {
  const moi = ctx.group?.events || [];
  if (!moi.length) return;
  root.querySelectorAll('[data-buoi]').forEach(k => {
    if (moi.includes(+k.dataset.chinh)) return;
    const ds = JSON.parse(k.dataset.buoi || '[]');
    const c = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
    if (c) k.querySelectorAll('[data-o]').forEach(el => { el.textContent = c[el.dataset.o] ?? ''; });
  });
}

function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(
    es => es.forEach(e => e.target.classList.toggle('hg-khuat', !e.isIntersecting)),
    { rootMargin: '80px 0px' },
  );
  document.querySelectorAll('.theme-hoa-giay .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Nghi thức mở cửa gỗ chớp xanh trên bìa + noiCanh bay vào màn đầu ---------- */
function moCuaHien(el, ctx) {
  const bia = el.querySelector('.hg-bia');
  let hen = [];
  let huyNoi = () => {};
  const vao = () => { hen.forEach(clearTimeout); hen = []; ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });

  const handle = el.querySelector('.hg-keo');
  const mo = () => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('hg-mo')) return;
    document.querySelectorAll('.theme-hoa-giay #mo-man .hg-r').forEach(x => x.classList.add('sh-hien'));
    bia.classList.add('hg-mo');
    const r = el.querySelector('.hg-cong')?.getBoundingClientRect();
    if (r) {
      hen.push(setTimeout(() => {
        burst(ctx, r.left + r.width / 2, r.top + r.height * 0.38, {
          colors: hoaTheoChuDe(ctx),
          count: 34,
          size: 11,
          spread: r.width * 0.72,
        });
      }, 360));
    }
    const congDich = document.querySelector('.theme-hoa-giay #mo-man .hg-dau-khung .hg-cong');
    huyNoi = noiCanh(
      bia,
      el.querySelector('.hg-cong'),
      congDich,
      {
        tre: 850,
        lau: 780,
        an: [...bia.querySelectorAll('.hg-bia-ten, .hg-chan, .hg-keo, .hg-nhanh-bia')],
      },
    );
    hen.push(setTimeout(vao, NGHI_THUC));
  };

  el.querySelector('[data-open]')?.addEventListener('click', mo);
  handle?.addEventListener('click', mo);
  if (ctx.reduced) return;
  parallax(ctx, el);
  dragOpen(ctx, el, { handle, direction: 'side', distance: 100 });
}

/* ---------- Chất riêng 2: Giàn hoa giấy mọc dài dần dọc hiên theo tiến độ lướt ---------- */
const CUM_MOC = [6, 15, 24, 34, 44, 54, 64, 74, 84, 94];
function gianHoaGiayLeo(ctx) {
  if (typeof document === 'undefined' || document.querySelector('.hg-gian-leo')) return;
  const scenes = [...document.querySelectorAll('.theme-hoa-giay .sh-scene')];
  if (scenes.length < 2) return;
  const dau = scenes[1];
  const gian = document.createElement('aside');
  gian.className = 'hg-gian-leo';
  gian.setAttribute('aria-hidden', 'true');
  gian.innerHTML = `
    <div class="hg-gian-cot"><span class="hg-gian-day"></span></div>
    <div class="hg-gian-la">
      ${CUM_MOC.map((p, i) => `<span class="hg-nhanh-leo${i % 2 ? ' le' : ''}" style="--ty:${p}%"><i class="hg-a a-bong"></i></span>`).join('')}
    </div>`;
  document.body.append(gian);

  const nhanh = [...gian.querySelectorAll('.hg-nhanh-leo')];
  const datMoc = p => {
    const clamped = Math.max(0.14, Math.min(1, p));
    gian.style.setProperty('--moc', clamped.toFixed(3));
    nhanh.forEach((n, idx) => {
      n.classList.toggle('da-no', CUM_MOC[idx] <= clamped * 100 + 4);
    });
  };

  const canViTri = () => {
    const top = Math.max(0, dau.offsetTop);
    const bodyH = document.body.scrollHeight || document.documentElement.scrollHeight;
    gian.style.top = `${top}px`;
    gian.style.height = `${Math.max(320, bodyH - top)}px`;
  };

  if (ctx.reduced) {
    canViTri();
    datMoc(1);
    return;
  }

  let cho = 0;
  const capNhat = () => {
    cho = 0;
    if (ctx.reduced) {
      canViTri();
      datMoc(1);
      return;
    }
    canViTri();
    const top = parseFloat(gian.style.top) || 0;
    const h = parseFloat(gian.style.height) || innerHeight;
    const moc = (scrollY + innerHeight * 0.72 - top) / Math.max(1, h);
    datMoc(moc);
  };
  const goi = () => { if (!cho && typeof requestAnimationFrame === 'function') cho = requestAnimationFrame(capNhat); };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => { goi(); setTimeout(goi, 280); });
  ctx.on('motion', ({ motion }) => {
    if (motion === 'lite') { canViTri(); datMoc(1); }
    else goi();
  });
  if (ctx.opened) goi();
}

/* ---------- Chất riêng 3: Chạm/rung giàn tạo mưa hoa giấy 3 lá bắc rơi rộ ---------- */
function muaHoaGiay(ctx, nguonEl) {
  const gian = document.querySelector('.hg-gian-leo');
  if (!ctx.reduced) {
    for (const el of [gian, nguonEl]) {
      if (!el) continue;
      el.classList.remove('hg-rung');
      void el.offsetWidth;
      el.classList.add('hg-rung');
      setTimeout(() => el.classList.remove('hg-rung'), 950);
    }
  }

  const trangThai = document.querySelector('.theme-hoa-giay .hg-goi-y-rung');
  if (trangThai) {
    trangThai.textContent = ctx.reduced
      ? 'Giàn hoa giấy đang khoe sắc rực rỡ trên hiên nắng.'
      : 'Cánh hoa giấy đang rơi rộ khắp hiên nắng!';
  }

  if (ctx.reduced || ctx.data.effects === false || document.documentElement.dataset.fx === 'off') return;
  const colors = hoaTheoChuDe(ctx);
  const r = nguonEl?.getBoundingClientRect();
  if (r?.width) {
    burst(ctx, r.left + r.width / 2, r.top + r.height / 2, {
      colors,
      count: 24,
      size: 11,
      spread: 180,
    });
  }

  const lop = document.createElement('div');
  lop.className = 'hg-mua-hoa';
  lop.setAttribute('aria-hidden', 'true');
  const count = innerWidth >= 900 ? 48 : 34;
  for (let i = 0; i < count; i++) {
    const cánh = document.createElement('i');
    const x = ((i + 0.5) / count) * 100 + ((i * 37) % 9 - 4);
    const dx = ((i * 53) % 150) - 75;
    const dur = (2.4 + ((i * 19) % 14) * 0.1).toFixed(2);
    const delay = (((i * 29) % 12) * 0.055).toFixed(2);
    const sz = (12 + ((i * 17) % 10)).toFixed(0);
    const rot = ((i * 83) % 520) - 260;
    cánh.style.cssText = `--x:${x.toFixed(1)}%;--dx:${dx}px;--dur:${dur}s;--delay:${delay}s;--sz:${sz}px;--rot:${rot}deg;--c:${colors[i % colors.length]}`;
    lop.append(cánh);
  }
  document.body.append(lop);
  setTimeout(() => lop.remove(), 4200);
}

function ganRungGian(ctx) {
  document.querySelectorAll('.theme-hoa-giay [data-rung-gian]').forEach(el => {
    if (el.dataset.rungBound) return;
    el.dataset.rungBound = '1';
    el.addEventListener('click', () => muaHoaGiay(ctx, el));
  });
}

/* ---------- Bảng màu (KHÔNG tím, KHÔNG trùng tên bien-som) ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.dam, m.bg, m.accent], themeColor: m.dam,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.surface, '--sh-panel': m.surface,
    '--sh-ink': m.ink, '--sh-ink-soft': m.inkSoft, '--sh-accent': m.accent, '--sh-accent-ink': '#fffaf0',
    '--sh-foil': '#c99538', '--sh-soft': 'rgba(84, 58, 36, .24)',
    '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--hg-dam': m.dam, '--hg-vai2': m.vai2, '--hg-la': m.la, '--hg-nhan': m.nhan,
    '--hg-go': m.go, '--hg-ngoi': m.ngoi,
    '--hg-muc': m.accent, '--hg-muc-chu': m.ink, '--hg-muc-la': m.la, '--hg-muc-nhan': m.nhan,
  },
});

export default defineTheme({
  touch: { shape: 'canh', colors: HOA.slice(0, 3) },
  id: 'hoa-giay',
  name: 'Hiên Hoa Giấy',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#163d3b',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Noto+Serif+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap',
  tagline: 'Mái hiên phố cổ được trang hoàng dần theo suốt thiệp, tới lời cảm ơn thì cả nhà lên đèn.',
  gateMs: 550,
  moment: {
    id: 'mo-cua-hien-hoa-giay',
    verb: 'open-door',
    verbLabel: 'Kéo mở cửa hiên hoa giấy',
    trigger: 'drag',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.22, 1, .36, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('nang-hoi-an', 'Nắng Hội An', 'Tường vàng nắng ấm, hoa giấy hồng cam san hô và cửa gỗ chớp xanh cổ vịt.', {
      dam: '#163d3b', bg: '#f6e7c4', vai2: '#efdaab', surface: '#fffaf2',
      ink: '#38221c', inkSoft: '#593e33', accent: '#94261f', la: '#244d30', nhan: '#683e0c',
      go: '#5e3b23', ngoi: '#9b4a2f',
    }),
    chuDe('xom-hoa-cam', 'Nắng Cam Đỏ', 'Tường vôi kem nắng, hoa giấy cam gạch rực rỡ và cửa gỗ lim trầm.', {
      dam: '#3e241b', bg: '#f7ead0', vai2: '#eedcb6', surface: '#fffaf2',
      ink: '#3a2018', inkSoft: '#5c3d31', accent: '#942a17', la: '#2a4f2b', nhan: '#693f0c',
      go: '#4c2c1a', ngoi: '#8d3b22',
    }),
    chuDe('hien-hoa-trang', 'Hiên Hoa Trắng', 'Tường vàng phấn dịu, hoa giấy trắng phớt đào và cửa gỗ chớp xanh rêu.', {
      dam: '#1e3a2c', bg: '#f6edd5', vai2: '#ece0be', surface: '#fffaf2',
      ink: '#21352a', inkSoft: '#3f5749', accent: '#205038', la: '#204b2f', nhan: '#60420f',
      go: '#543924', ngoi: '#9c5838',
    }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh cưới trong lòng hiên hoa giấy' },
      groom: { aspect: '4:5', label: 'Ảnh chú rể' },
      bride: { aspect: '4:5', label: 'Ảnh cô dâu' },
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
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin vui',
      inviteLine: 'về lễ thành hôn của hai con chúng tôi',
      thanks: 'đã gửi lời chúc phúc cùng',
    },
    drop: ['thoi-gian', 'lich-ngay'],
  },
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui trong lễ ăn hỏi của hai con chúng tôi',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã đến chung vui cùng',
    },
    drop: [],
  },
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã luôn yêu thương và đồng hành cùng',
    },
    drop: ['thoi-gian', 'lich-ngay'],
  },

  scenes: [
    /* ===== 1. Bìa: hiên phố cổ mái ngói, giàn hoa giấy & 2 cánh cửa gỗ chớp 3D ===== */
    {
      id: 'bia',
      kind: 'gate',
      render(ctx) {
        const chu = chuBuoi(ctx, ctx.main);
        const am = amCua(ctx);
        const { hero: src } = chiaAnh(ctx);
        return html`
          <div class="hg-bia" data-chinh="${ctx.events.indexOf(ctx.main)}" data-buoi="${dienBuoi(ctx)}">
            ${hinh('nhanh', 'hg-nhanh-bia n1')}${hinh('nhanh', 'hg-nhanh-bia n2')}
            <div class="hg-bia-ten">
              <p class="hg-kicker">${ctx.texts.moiCuoi || 'Thiệp mời cưới'}</p>
              <p class="hg-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
            </div>

            <div class="hg-bia-khung">
              ${congHoa(src ? html`<img src="${src}" alt="" loading="eager">` : '', 'co-anh')}
              <button type="button" class="hg-keo" aria-label="Kéo mở cửa hiên hoa giấy">
                ${hinh('hy', 'hg-keo-hy')}
                <b aria-hidden="true">Kéo mở cửa hiên</b>
              </button>
            </div>

            <footer class="hg-chan">
              <p class="hg-bia-ngay">${o(chu, 'thu')} <span>${o(chu, 'cham', 'b')}</span></p>
              ${am ? html`<p class="hg-am">${am}</p>` : ''}
              <p class="hg-moi">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
              ${dongBuoi(ctx, chu, 'hg-buoi')}
              <div class="hg-hai-nut">
                <button type="button" class="hg-nut" data-open data-ritual>Mở thiệp</button>
                <button type="button" class="hg-bo-qua" data-skip>Xem thiệp ngay</button>
              </div>
            </footer>
          </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        moCuaHien(el, ctx);
      },
    },

    /* ===== 2. Màn đầu (odd -> nền hiên râm đậm nối tiếp bìa): cổng hiên đã mở lộ ảnh cưới ===== */
    {
      id: 'mo-man',
      label: 'Thiệp mời',
      provides: ['when', 'where'],
      render(ctx) {
        const { hero: src } = chiaAnh(ctx);
        const chu = chuBuoi(ctx, ctx.main);
        const am = amCua(ctx);
        return html`
          <div class="hg-dau" data-chinh="${ctx.events.indexOf(ctx.main)}" data-buoi="${dienBuoi(ctx)}">
            <div class="hg-dau-khung">
              ${congHoa(src ? html`<img src="${src}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}" loading="eager">` : '', 'co-anh da-mo')}
            </div>
            <div class="hg-dau-chu">
              <p class="hg-kicker hg-r r-len">${ctx.texts.moiCuoi || 'Thiệp mời cưới'}</p>
              <h1 class="hg-doi hg-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
              <div class="hg-lich-dau hg-r r-len">
                <span>${o(chu, 'thu')}</span>
                <b>${o(chu, 'so')}</b>
                <span>${o(chu, 'thang')} · ${o(chu, 'nam')}</span>
              </div>
              ${am ? html`<p class="hg-am hg-r r-len">${am}</p>` : ''}
              ${dongBuoi(ctx, chu, 'hg-buoi hg-r r-len')}
              ${ctx.has('rsvp') ? html`<p class="hg-dau-cta"><a class="hg-nut" href="#xac-nhan">Xác nhận tham dự</a></p>` : ''}
            </div>
          </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a[href="#xac-nhan"]')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: hoaTheoChuDe(ctx).slice(0, 3), count: 14, size: 1.15 });
        reveal(ctx, '.theme-hoa-giay .sh-scene .hg-r', { step: 90 });
        perform(ctx, '.theme-hoa-giay', { colors: hoaTheoChuDe(ctx) });
        hoverFx(ctx, '.theme-hoa-giay .sh-scene :is(.hg-bang-voi, .hg-le-the, .hg-khay)', { tilt: 4 });
        gianHoaGiayLeo(ctx);
        ganRungGian(ctx);
        tamDung(ctx);
        trangHoang(ctx, hoaTheoChuDe(ctx));
      },
    },

    /* ===== 3. Lời mời & hai họ (even -> tường vôi vàng nắng): bảng vôi đắp phào + nút rung giàn ===== */
    {
      id: 'loi-moi',
      label: 'Lời mời & hai họ',
      render(ctx) {
        const fams = ctx.families;
        const muc = ctx.kind === 'bao-hy'
          ? 'Tin vui hai họ'
          : ctx.kind === 'an-hoi'
            ? 'Lễ ăn hỏi hai họ'
            : ctx.kind === 'cam-on'
              ? 'Cảm ơn hai họ'
              : 'Hai họ nên duyên';
        return html`
          <div class="hg-khoi">
            ${hinh('hy', 'hg-hy hg-r r-xoay')}
            ${tieuDe(muc)}
            <p class="hg-kinh hg-r r-len">${ctx.texts.inviteCustom || html`${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b> ${ctx.texts.inviteLine || 'đến dự lễ thành hôn của chúng tôi'}.`}</p>
            <p class="hg-cap-ten hg-r r-theu">${doiTen(ctx)}</p>
            ${fams.length ? html`
              <div class="hg-hai-ho">
                ${fams.map((f, i) => html`
                  <article class="hg-bang-voi hg-ho hg-r ${i ? 'r-phai' : 'r-trai'}">
                    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
                    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                    ${f.address ? html`<p class="hg-que">${motDong(f.address)}</p>` : ''}
                  </article>`)}
              </div>` : ''}
            ${ctx.texts.quote ? html`<blockquote class="hg-tho hg-r r-len">“${br(ctx.texts.quote)}”</blockquote>` : ''}
            <div class="hg-tuong-tac hg-r r-len">
              <button type="button" class="hg-nut-rung" data-rung-gian>
                <span class="hg-icon-hoa" aria-hidden="true"></span>
                <span>Rung giàn hoa giấy</span>
              </button>
              <p class="hg-goi-y-rung" role="status" aria-live="polite">Chạm để cành hoa khẽ rung và rải cánh hoa giấy khắp hiên nắng</p>
            </div>
          </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu: khung cửa sổ gỗ chớp mở nhìn ra sân nắng ===== */
    {
      id: 'doi-lua',
      label: 'Chú rể và cô dâu',
      render(ctx) {
        const { groom, bride } = chiaAnh(ctx);
        const vai = thuTu(ctx);
        const phan = vai.map(v => {
          const isG = v === 'groom';
          const person = isG ? ctx.data.groom : ctx.data.bride;
          const gd = giaDinh(ctx, v);
          return {
            nhan: isG ? 'Chú rể' : 'Cô dâu',
            ten: person?.full || person?.short || (isG ? ctx.names.first : ctx.names.second),
            anh: isG ? groom : bride,
            gioiThieu: person?.bio || '',
            con: gd ? [gd.father && `ông ${gd.father}`, gd.mother && `bà ${gd.mother}`].filter(Boolean).join(' và ') : '',
            que: gd?.address ? motDong(gd.address) : '',
          };
        });
        return html`
          ${tieuDe('Chú rể và cô dâu')}
          <div class="hg-hai-nguoi">
            ${phan.map((p, i) => html`
              <article class="hg-nguoi ${i ? 'dao' : ''}">
                ${p.anh ? html`
                  <div class="hg-khung-chan-dung hg-r r-xoay">
                    <div class="hg-cua-so">
                      <span class="hg-la-cua trai" aria-hidden="true"></span>
                      <div class="hg-o-cua">
                        <img src="${p.anh}" alt="${p.nhan} ${p.ten}" loading="lazy">
                      </div>
                      <span class="hg-la-cua phai" aria-hidden="true"></span>
                      <span class="hg-be-cua" aria-hidden="true"></span>
                    </div>
                  </div>` : ''}
                <div class="hg-nguoi-chu hg-r r-len">
                  <p class="hg-kicker">${p.nhan}</p>
                  <p class="hg-ho-ten">${p.ten}</p>
                  ${p.con ? html`<p>Con của ${p.con}</p>` : ''}
                  ${p.que ? html`<p class="hg-que">${p.que}</p>` : ''}
                  ${p.gioiThieu ? html`<p class="hg-mota">${br(p.gioiThieu)}</p>` : ''}
                </div>
              </article>`)}
          </div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: thẻ gỗ treo đèn lồng Hội An + data-ev + gcal ===== */
    {
      id: 'thoi-gian',
      label: 'Thời gian và địa điểm',
      provides: ['where', 'map'],
      when: ctx => ctx.events.length > 0,
      render(ctx) {
        return html`
          ${tieuDe('Thời gian và địa điểm')}
          <div class="hg-ds-le">
            ${ctx.events.map((e, idx) => {
              const p = parts(e.date);
              const gio = gioCua(e.date);
              const map = mapUrl(e);
              const addr = motDong(e.address);
              return html`
                <div class="hg-buoi-le hg-r ${idx % 2 ? 'r-phai' : 'r-trai'}" data-ev="${idx}">
                  <article class="hg-bang-voi hg-le-the">
                    <span class="hg-den-treo" aria-hidden="true">${hinh('den', 'hg-den')}</span>
                    <h3>${e.title || 'Lễ cưới'}</h3>
                    ${gio ? html`<p class="hg-gio">${gio}</p>` : ''}
                    ${p ? html`<p class="hg-thu-ngay">${ngayDu(p)}</p>` : ''}
                    ${e.lunar ? html`<p class="hg-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p class="hg-noi-le">${e.venue}</p>` : ''}
                    ${addr ? html`<p class="hg-que">${addr}</p>` : ''}
                    ${map || e.gcal ? html`
                      <div class="hg-lien">
                        ${map ? html`<a class="di" href="${map}" target="_blank" rel="noopener noreferrer">Chỉ đường</a>` : ''}
                        ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener noreferrer">Lưu vào lịch</a>` : ''}
                      </div>` : ''}
                  </article>
                </div>`;
            })}
          </div>`;
      },
    },

    /* ===== 6. Ngày trọng đại: lịch treo hiên gỗ & đồng hồ nắng gạch nung ===== */
    {
      id: 'lich-ngay',
      label: 'Ngày trọng đại',
      provides: ['countdown'],
      when: ctx => ctx.has('countdown'),
      render(ctx) {
        return html`
          ${tieuDe('Ngày trọng đại')}
          <div class="hg-bang-voi hg-lich hg-r r-xoay">
            <button type="button" class="hg-can-treo" data-rung-gian aria-label="Rung giàn hoa giấy trên lịch">
              ${hinh('nhanh', 'hg-lich-hoa')}
            </button>
            ${calendar(ctx)}
          </div>
          <div class="hg-dem hg-r r-len">
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
          </div>`;
      },
    },

    /* ===== 7. Album ảnh cưới: ô vách tường nắng phố cổ (mỗi ô một ảnh) ===== */
    {
      id: 'album',
      label: 'Album ảnh cưới',
      provides: ['album'],
      when: ctx => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const { album: ds } = chiaAnh(ctx);
        return html`
          ${tieuDe('Album ảnh cưới')}
          <div class="hg-album-san">
            ${ds.map((src, i) => {
              const chu = ctx.captions[ctx.album.indexOf(src)];
              return html`
                <div class="hg-o-vach hg-r ${i % 2 ? 'r-phai' : 'r-trai'}">
                  <figure class="hg-hinh-vach">
                    <div class="hg-long-vach"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></div>
                    ${chu ? html`<figcaption>${chu}</figcaption>` : ''}
                  </figure>
                </div>`;
            })}
          </div>`;
      },
    },

    /* ===== 8. Xác nhận tham dự: bảng thư trên bàn gỗ hiên ===== */
    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render(ctx) {
        return html`
          ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
          <div class="hg-bang-voi hg-phieu hg-r r-len">
            ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
          </div>`;
      },
    },

    /* ===== 9. Mừng cưới: khay sơn mài gỗ trắc ===== */
    {
      id: 'mung-cuoi',
      label: 'Mừng cưới',
      provides: ['gift'],
      when: ctx => ctx.has('gift'),
      render({ accounts, texts: t, names }) {
        return html`
          ${tieuDe('Mừng cưới', t.giftLead)}
          <div class="accounts hg-ds-khay">
            ${accounts.map((a, i) => {
              const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
              return html`
                <article class="hg-bang-voi hg-khay hg-r ${i % 2 ? 'r-phai' : 'r-trai'}">
                  <span class="hg-ne-dong" aria-hidden="true"></span>
                  ${a.who ? html`<h3>${a.who}</h3>` : ''}
                  ${qr ? html`<img class="hg-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
                  ${a.bank ? html`<p>${a.bank}</p>` : ''}
                  ${a.number ? html`<p class="hg-stk">${a.number}</p>` : ''}
                  ${a.name ? html`<p class="hg-chu-tk">${a.name}</p>` : ''}
                  ${a.number ? html`<button type="button" class="hg-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
                </article>`;
            })}
          </div>`;
      },
    },

    /* ===== 10. Sổ lời chúc: bảng gỗ lưu bút hiên nhà ===== */
    {
      id: 'loi-chuc',
      label: 'Sổ lời chúc',
      provides: ['guestbook'],
      render(ctx) {
        return html`
          ${tieuDe('Sổ lời chúc')}
          <div class="hg-bang-voi hg-phieu hg-r r-len">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}`;
      },
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on',
      kind: 'finale',
      label: 'Lời cảm ơn',
      render(ctx) {
        const { thanks: src } = chiaAnh(ctx);
        return html`
          ${src ? html`<figure class="hg-cuoi hg-r r-len"><div class="hg-long-vach"><img src="${src}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}" loading="lazy"></div></figure>` : ''}
          ${hinh('hy', 'hg-hy-nho hg-r r-xoay')}
          ${tieuDe('Lời cảm ơn')}
          <p class="hg-loi hg-r r-len">${ctx.texts.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${ctx.texts.thanks || 'đã dành thời gian chung vui cùng'} ${ctx.families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          <p class="hg-doi hg-ky hg-r r-theu" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          <p class="hg-ngay-ket">${ngayDu(parts(ctx.date))}</p>`;
      },
    },
  ],
});

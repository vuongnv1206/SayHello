// Mẫu "Giấy Can Xếp Lớp": tấm ảnh cưới khổ lớn nằm dưới các lớp giấy can, khách tự tay gạt từng lớp.
//   Bìa: giấy can mờ phủ kín ảnh, khoét một ô cửa nhìn thấy cô dâu chú rể; góc giấy cong sẵn mời tay kéo.
//        Kéo góc giấy hoặc bấm nút: tờ trên cuộn đi, tờ lót màu cuộn theo, tấm ảnh hiện trọn vẹn (dải voan thì tách đôi).
//   Thiệp chính: ảnh đứng yên toàn màn hình, tờ lời mời và hai tờ gia đình trượt chồng lên khi cuộn;
//        nút "Xem trọn ảnh" gạt tờ lời mời đi, "Phủ giấy can" trả nó về.
//   Tập ảnh: mỗi tấm có một tờ giấy can lót, tự cuộn lên theo nhịp cuộn trang.
//   Cuối thiệp: chương trình, hồi âm, mừng cưới và lời chúc, lời cảm ơn.
// Bốn chủ đề dùng chung một HTML, khác nhau về hình ô cửa, hướng gạt, khung, bố cục và nhịp đọc.
// Mức chuyển động: chỉ clip-path, transform, opacity, chạy theo tay hoặc theo cuộn rồi dừng.
// lite: không có tờ lót, không làm mờ, đổi lớp tức thì.
// Ảnh dùng: images.hero (bìa và thiệp chính), album[], images.thanks (ảnh cuối).
import { defineTheme, html, br, plain, parts, qrUrl, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const BAND = 'lua-to-tam-bao-loc';
// Hướng nếp gấp đi vào tờ giấy: [-, -] là cuộn từ góc dưới phải lên
const PEEL_DIR = {
  'giay-can-muc-tau': [-0.66, -0.75],
  'suong-som-tam-dao': [-0.34, -0.94],
  'men-ngoc-thuy-tinh': [0.66, -0.75],
  [BAND]: [-1, 0],
};

/* ---------- Dựng HTML ---------- */
// Tách câu thành từng chữ để chủ đề mực tàu xếp thành cột đứng
const words = s => String(s || '').split(/\s+/).filter(Boolean).map(w => html`<span>${w}</span> `);
// Chữ cái đầu của tên gọi (chữ cuối trong tên tiếng Việt)
const initial = s => (String(s || '').trim().split(/\s+/).pop() || '').charAt(0).toLocaleUpperCase('vi');
// Triện đôi chữ: chốt hai lớp giấy (hiện ở chủ đề mực tàu và men ngọc)
const seal = n => html`<i class="gc-an" aria-hidden="true"><b>${initial(n.first)}</b><b>${initial(n.second)}</b></i>`;
// Lời mời đổi theo giọng của chủ đề: bản trang trọng và bản thân mật, CSS chọn một
const voices = (formal, casual) => html`<span class="gc-tt">${formal}</span><span class="gc-tm">${casual}</span>`;
const coupleNames = (n, tag) => {
  const inner = html`<span>${n.first}</span> <i>và</i> <span>${n.second}</span>`;
  return tag === 'h1' ? html`<h1 class="gc-ten">${inner}</h1>` : html`<h2 class="gc-ten">${inner}</h2>`;
};
// Mép giấy đang cuộn: trình duyệt cắt hình và đổ sáng theo nếp gấp
const edge = cls => html`<div class="gc-mep ${cls}" aria-hidden="true"><i></i></div>`;
const lunarOf = ({ main, events, date }) =>
  main?.lunar || events.find(e => e.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10))?.lunar || '';
const placeFor = (places, e) => places.find(x => x.address && e.address && x.address === e.address) || null;
const eventLinks = (ctx, e) => {
  const place = placeFor(ctx.places, e);
  return html`<p class="gc-lien-ket">
    ${place ? html`<a href="${place.url}" target="_blank" rel="noopener">${ctx.say('openMap')}</a>` : ''}
    ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">${ctx.say('addCalendar')}</a>` : ''}
  </p>`;
};

/* ---------- Gạt giấy (chỉ chạy trong trình duyệt) ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = t => 1 - Math.pow(1 - t, 3);
// Giữ phần đa giác nằm ở phía f(điểm) >= 0
function cut(points, f) {
  const out = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return out;
}
const NOTHING = 'polygon(0 0, 0 0, 0 0)';
const polygon = pts => (pts.length > 2 ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : NOTHING);

// p = 0: tờ giấy phẳng; p = 1: đã gạt hết. Phần đã gạt bị cắt khỏi tờ giấy và gập lại thành mép cuộn nằm đè lên.
function peeler(sheet, curlEl, direction, view) {
  let p = 0, frame = 0;
  const box = () => {
    const W = sheet.offsetWidth, H = sheet.offsetHeight;
    let [ux, uy] = direction();
    const len = Math.hypot(ux, uy) || 1;
    ux /= len; uy /= len;
    return { W, H, ux, uy, S: Math.abs(W * ux) + Math.abs(H * uy) };
  };
  const set = value => {
    p = clamp(value);
    const { W, H, ux, uy, S } = box();
    if (p <= 0) { sheet.style.clipPath = ''; curlEl.style.clipPath = NOTHING; return; }
    if (p >= 1) { sheet.style.clipPath = NOTHING; curlEl.style.clipPath = NOTHING; return; }
    if (!W || !H) return;
    const cx = ux < 0 ? W : 0, cy = uy < 0 ? H : 0;
    const along = ([x, y]) => (x - cx) * ux + (y - cy) * uy;
    const f = p * S;
    const rect = [[0, 0], [W, 0], [W, H], [0, H]];
    sheet.style.clipPath = polygon(cut(rect, q => along(q) - f));
    // Mép cuộn: ảnh phản chiếu của phần đã gạt, thu hẹp lại như giấy cuộn tròn
    const k = Math.min(.62, 150 / f);
    let flap = cut(rect, q => f - along(q)).map(q => { const d = (1 + k) * (f - along(q)); return [q[0] + ux * d, q[1] + uy * d]; });
    for (const side of [q => q[0], q => W - q[0], q => q[1], q => H - q[1]]) flap = cut(flap, side);
    curlEl.style.clipPath = polygon(flap);
    const deg = Math.atan2(ux, -uy) * 180 / Math.PI;
    const at = d => `${((f + d) / S * 100).toFixed(2)}%`;
    const depth = k * f;
    curlEl.style.backgroundImage = `linear-gradient(${deg.toFixed(1)}deg, var(--gc-nep) ${at(0)}, var(--gc-sang) ${at(depth * .22)}, var(--gc-lung) ${at(depth * .64)}, var(--gc-vien-mep) ${at(depth)})`;
  };
  const stop = () => view.cancelAnimationFrame(frame);
  const to = (target, ms, delay = 0) => {
    stop();
    let t0 = null, from = p;
    const step = now => {
      if (t0 === null) { t0 = now + delay; }
      if (now >= t0) {
        const k = clamp((now - t0) / ms);
        set(from + (target - from) * easeOut(k));
        if (k >= 1) return;
      } else from = p;
      frame = view.requestAnimationFrame(step);
    };
    frame = view.requestAnimationFrame(step);
  };
  return { set, to, stop, box, get value() { return p; }, px: n => n / (box().S || 1) };
}

export default defineTheme({
  id: 'giay-can-xep-lop',
  name: 'Giấy Can Xếp Lớp',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'custom', archetype: 'layered-vellum' },
  voice: 'trang-trong',
  // Lời của biểu mẫu để trung tính, dùng được cho cả chủ đề trang trọng lẫn thân mật
  voiceText: {
    namePh: 'Họ và tên',
    sideLabel: 'Khách của',
    pickEvents: 'Tham dự buổi',
    thanksYes: 'Cảm ơn {name}! Hẹn gặp trong ngày vui.',
    thanksNo: 'Cảm ơn {name} đã hồi âm. Hẹn gặp vào dịp khác.',
    thanksWish: 'Cảm ơn lời chúc tốt đẹp!',
    sendFail: 'Gửi chưa thành công, xin thử lại.',
    firstWish: 'Xin mời gửi lời chúc đầu tiên tới cô dâu chú rể.',
  },
  themeColor: '#F6F4EF',
  tagline: 'Ảnh cưới khổ lớn dưới các lớp giấy can: kéo góc giấy, từng lớp cuộn đi để lời mời hiện ra.',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
  gateMs: 320,
  moment: {
    id: 'vellum-peel',
    verb: 'peel',
    verbLabel: 'Gạt lớp giấy can',
    trigger: 'click-or-drag',
    durationMs: 320,
    easing: EASE,
    reducedFallback: 'instant-swap',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: { hero: { required: true, aspect: '3:4', label: 'Ảnh chân dung dưới lớp giấy can' }, album: { min: 2, ideal: 4, max: 9 }, thanks: { aspect: '3:4', label: 'Ảnh lời cảm ơn cuối thiệp' } },
  },
  topics: [
    {
      id: 'giay-can-muc-tau', name: 'Giấy can và mực tàu', tone: 'trang-trong', desc: 'Trang trọng: ô cửa vuông, triện son chốt góc, tờ lót đỏ son, lời mời xếp cột đứng, lịch lễ như trang sổ.',
      swatch: ['#F6F4EF', '#A5251D'], themeColor: '#F6F4EF',
      fonts: 'https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,300;0,400;1,300;1,400&display=swap',
      vars: {
        '--sh-bg': '#F6F4EF', '--sh-surface': '#FFFDF9', '--sh-ink': '#1A1A18', '--sh-accent': '#A5251D', '--sh-accent-ink': '#FFF9F3', '--sh-foil': '#B22A22', '--sh-soft': 'rgba(26,26,24,0.18)', '--sh-panel': '#FFFDF9',
        '--sh-font-display': "'Noto Serif Display', 'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--gc-can': 'rgba(255,253,249,0.9)', '--gc-phim': 'rgba(252,250,245,0.66)', '--gc-quang': 'rgba(255,253,249,0.84)', '--gc-muc': '#1A1A18', '--gc-mo': '#47453F', '--gc-nhan': '#97201A', '--gc-nut': '#A5251D', '--gc-nut-chu': '#FFF9F3', '--gc-ke': 'rgba(26,26,24,0.2)',
        '--gc-lot': 'rgba(176,42,32,0.5)', '--gc-vien': 'rgba(150,60,45,0.7)',
      },
    },
    {
      id: 'suong-som-tam-dao', name: 'Sương sớm Tam Đảo', tone: 'than-mat', desc: 'Thân mật: ô cửa cắt chéo, giấy sương trên nền thông tối, tên xếp bậc, lịch ngày cưới chồng bậc thang khi cuộn.',
      swatch: ['#1D2B24', '#E8EEEA'], themeColor: '#1D2B24',
      fonts: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;1,400&display=swap',
      vars: {
        '--sh-bg': '#1D2B24', '--sh-surface': '#26372F', '--sh-ink': '#EAF0EC', '--sh-accent': '#CFE3D4', '--sh-accent-ink': '#14211A', '--sh-foil': '#A9C4B2', '--sh-soft': 'rgba(232,238,234,0.24)', '--sh-panel': '#26372F',
        '--sh-font-display': "'Lora', 'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--gc-can': 'rgba(232,238,234,0.9)', '--gc-phim': 'rgba(220,231,226,0.62)', '--gc-quang': 'rgba(232,238,234,0.84)', '--gc-muc': '#17221C', '--gc-mo': '#37483F', '--gc-nhan': '#214E38', '--gc-nut': '#17221C', '--gc-nut-chu': '#EEF3EF', '--gc-ke': 'rgba(23,34,28,0.22)',
        '--gc-lot': 'rgba(29,62,48,0.58)', '--gc-vien': 'rgba(255,255,255,0.95)',
      },
    },
    {
      id: 'men-ngoc-thuy-tinh', name: 'Men ngọc và thủy tinh mờ', tone: 'trang-trong', desc: 'Trang trọng: ô cửa tám cạnh viền đồng, góc vát, bố cục đối xứng, hai gia đình ở hai mặt thẻ lật.',
      swatch: ['#DDE7E1', '#7A6342'], themeColor: '#E4ECE7',
      vars: {
        '--sh-bg': '#E4ECE7', '--sh-surface': '#F4F5F1', '--sh-ink': '#1F2C27', '--sh-accent': '#5E4A2E', '--sh-accent-ink': '#F8F4EA', '--sh-foil': '#7A6342', '--sh-soft': 'rgba(94,74,46,0.3)', '--sh-panel': '#F4F5F1',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--gc-can': 'rgba(228,238,232,0.91)', '--gc-phim': 'rgba(196,224,211,0.64)', '--gc-quang': 'rgba(228,238,232,0.85)', '--gc-muc': '#17251F', '--gc-mo': '#34473E', '--gc-nhan': '#54401C', '--gc-nut': '#22403A', '--gc-nut-chu': '#F4F7F3', '--gc-ke': 'rgba(94,74,46,0.36)',
        '--gc-lot': 'rgba(150,120,72,0.55)', '--gc-vien': 'rgba(122,99,66,0.95)',
      },
    },
    {
      id: 'lua-to-tam-bao-loc', name: 'Lụa tơ tằm Bảo Lộc', tone: 'than-mat', desc: 'Thân mật: dải voan kem ôm ngang tấm ảnh rồi tách sang hai mép, ảnh cưới trải rộng ngay sau lời mời.',
      swatch: ['#EFE6D9', '#3A2921'], themeColor: '#EFE6D9',
      fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap',
      vars: {
        '--sh-bg': '#EFE6D9', '--sh-surface': '#F6F0E7', '--sh-ink': '#3A2921', '--sh-accent': '#7A4630', '--sh-accent-ink': '#FFF8EF', '--sh-foil': '#A7805A', '--sh-soft': 'rgba(58,41,33,0.2)', '--sh-panel': '#F6F0E7',
        '--sh-font-display': "'Playfair Display', 'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--gc-can': 'rgba(250,246,238,0.9)', '--gc-phim': 'rgba(250,244,232,0.6)', '--gc-quang': 'rgba(250,246,238,0.85)', '--gc-muc': '#3A2921', '--gc-mo': '#574237', '--gc-nhan': '#76391F', '--gc-nut': '#3A2921', '--gc-nut-chu': '#FAF6EE', '--gc-ke': 'rgba(58,41,33,0.22)',
        '--gc-lot': 'rgba(167,128,90,0.5)', '--gc-vien': 'rgba(124,63,39,0.5)',
      },
    },
  ],
  defaults: {
    texts: {
      occasion: 'Lễ Thành Hôn',
      inviteFormal: 'Trân trọng kính mời',
      inviteCasual: 'Thân mời bạn',
      lineFormal: 'đến dự tiệc mừng lễ thành hôn của chúng tôi',
      lineCasual: 'đến chung vui trong ngày cưới của chúng mình',
      coverOpen: 'Mở thiệp',
      coverHint: 'hoặc kéo góc giấy',
      rsvpButton: 'Xác nhận tham dự',
      veil: 'Phủ giấy can',
      unveil: 'Xem trọn ảnh',
      familiesTitle: 'Hai gia đình',
      familiesLine: 'Trân trọng báo tin lễ thành hôn của con chúng tôi',
      programTitle: 'Thời gian và địa điểm',
      albumTitle: 'Album ảnh cưới',
      albumHint: 'Mỗi tấm ảnh nằm dưới một tờ giấy can.',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpLead: 'Xin cho chúng tôi biết trước để đón tiếp được chu đáo.',
      giftTitle: 'Mừng cưới',
      giftLead: 'Nếu muốn gửi quà mừng từ xa, xin dùng mã bên dưới.',
      wishTitle: 'Sổ lời chúc',
      thanksLine: 'Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.',
      thanksCasual: 'Có bạn ở đó, ngày vui của chúng mình mới trọn vẹn.',
    },
  },

  scenes: [
    /* ===== 1. Bìa: hai lớp giấy can phủ lên ảnh khổ lớn ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, texts: t, date, img, guest } = ctx;
        const lunar = lunarOf(ctx), p = parts(date), src = img('hero', 0);
        return html`
        ${src ? html`<img class="gc-nen" src="${src}" alt="Ảnh cưới ${n.first} và ${n.second}" fetchpriority="high">` : ''}
        <div class="gc-lot" aria-hidden="true"><i></i></div>
        ${edge('gc-mep-lot')}
        <div class="gc-to-bia">
          ${src ? html`<div class="gc-mang" aria-hidden="true"><img src="${src}" alt=""></div>` : ''}
          <i class="gc-o" aria-hidden="true"></i>
          <div class="gc-chu">
            <div class="gc-dinh">
              <p class="gc-loai">${words(t.occasion)}</p>
              ${coupleNames(n, 'h1')}
            </div>
            <div class="gc-day">
              <div class="gc-hen">
                <p class="gc-ngay">${p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : ''}</p>
                ${lunar ? html`<p class="gc-am">${lunar}</p>` : ''}
              </div>
              <p class="gc-moi">${voices(t.inviteFormal, t.inviteCasual)} <b>${guest('Quý khách')}</b></p>
              <button type="button" class="gc-mo-bia" data-open>${t.coverOpen}</button>
              <p class="gc-goi-y">${t.coverHint}</p>
            </div>
          </div>
          ${seal(n)}
        </div>
        ${edge('gc-mep-bia')}
        <i class="gc-quet" aria-hidden="true"></i>`;
      },
      mount(el, ctx) {
        const view = el.ownerDocument.defaultView, root = el.ownerDocument.documentElement;
        const button = el.querySelector('[data-open]');
        if (ctx.reduced) { button.addEventListener('click', () => ctx.open()); return; }
        const dir = () => PEEL_DIR[root.dataset.topic] || PEEL_DIR['giay-can-muc-tau'];
        const top = peeler(el.querySelector('.gc-to-bia'), el.querySelector('.gc-mep-bia > i'), dir, view);
        const under = peeler(el.querySelector('.gc-lot'), el.querySelector('.gc-mep-lot > i'), dir, view);
        const band = () => root.dataset.topic === BAND;
        // Góc giấy cong sẵn khi chờ, đủ để thấy có hai lớp
        const rest = () => (el.clientWidth >= 900 ? [104, 52] : el.clientHeight < 640 ? [34, 14] : [58, 26]);
        const settle = ms => {
          if (ctx.opened) return;
          if (band()) { top.set(0); under.set(0); return; }
          const [a, b] = rest();
          if (ms) { top.to(top.px(a), ms); under.to(under.px(b), ms); } else { top.set(top.px(a)); under.set(under.px(b)); }
        };
        const open = () => {
          if (ctx.opened) return;
          ctx.open();
          if (band() || ctx.reduced) return; // dải voan tách đôi bằng CSS
          top.to(1, 280);
          under.to(1, 280, 40);
        };
        button.addEventListener('click', open);
        settle(280);
        ctx.on('topic', () => settle(0));
        view.addEventListener('resize', () => settle(0));
        view.addEventListener('load', () => settle(0), { once: true });
        // Máy yếu bị hạ mức: trả hai tờ giấy về phẳng
        ctx.on('motion', () => { top.stop(); under.stop(); top.set(0); under.set(0); });

        // Kéo góc giấy: tờ trên đi theo ngón tay, tờ lót đi chậm hơn; kéo đủ xa thì mở
        const sheet = el.querySelector('.gc-to-bia');
        let start = null;
        sheet.addEventListener('pointerdown', e => {
          if (ctx.opened || e.target.closest('button')) return;
          start = { x: e.clientX, y: e.clientY, moved: 0 };
          top.stop(); under.stop();
          sheet.setPointerCapture?.(e.pointerId);
        });
        sheet.addEventListener('pointermove', e => {
          if (!start) return;
          const dx = e.clientX - start.x, dy = e.clientY - start.y;
          start.moved = Math.max(start.moved, Math.hypot(dx, dy));
          if (band()) { if (Math.abs(dx) > 56) { start = null; open(); } return; }
          const { ux, uy, S } = top.box(), [a, b] = rest();
          const pull = Math.max(0, dx * ux + dy * uy);
          top.set((a + pull * 1.15) / S);
          under.set((b + pull * .6) / S);
        });
        const release = e => {
          if (!start) return;
          const tapped = e.type === 'pointerup' && start.moved < 8;
          const nearCorner = () => {
            const r = el.getBoundingClientRect(), [ux] = dir();
            return Math.hypot(e.clientX - (ux < 0 ? r.right : r.left), e.clientY - r.bottom) < 130;
          };
          start = null;
          if (!band() && (top.value > .2 || (tapped && nearCorner()))) open(); else settle(320);
        };
        sheet.addEventListener('pointerup', release);
        sheet.addEventListener('pointercancel', release);
      },
    },

    /* ===== 2. Thiệp chính: ảnh đứng yên, các tờ giấy can trượt chồng lên ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { names: n, texts: t, date, city, main, events, families, data: d, img, guest } = ctx;
        const p = parts(date), lunar = lunarOf(ctx), src = img('hero', 0);
        const child = f => /gái/i.test(f.side || '') ? { role: 'Cô dâu', name: d.bride.full || d.bride.short } : /trai/i.test(f.side || '') ? { role: 'Chú rể', name: d.groom.full || d.groom.short } : null;
        const flip = i => `Lật xem ${String(families[i]?.side || '').toLocaleLowerCase('vi')}`;
        return html`
        <div class="gc-san">
          ${src ? html`<img src="${src}" alt="${n.first} và ${n.second}">` : ''}
          <i class="gc-khung" aria-hidden="true"></i>
          <button type="button" class="gc-doi" aria-pressed="false" data-veil="${t.veil}" data-unveil="${t.unveil}">${t.unveil}</button>
        </div>
        <div class="gc-chong">
          <div class="gc-boc">
            <div class="gc-to gc-can">
              ${seal(n)}
              <p class="gc-loai">${t.occasion}</p>
              ${coupleNames(n, 'h2')}
              ${p ? html`
                <p class="gc-lich"><span>${p.weekday}</span> <b>${p.dd}</b> <span>tháng ${p.mo}<br>năm ${p.y}</span></p>` : ''}
              ${lunar ? html`<p class="gc-am">${lunar}</p>` : ''}
              <div class="gc-loi-moi">
                <p class="gc-loi"><span class="gc-tt">${words(t.inviteFormal)}</span><span class="gc-tm">${words(t.inviteCasual)}</span></p>
                <div>
                  <p class="gc-khach">${guest('Quý khách')}</p>
                  <p class="gc-dan">${voices(t.lineFormal, t.lineCasual)}</p>
                </div>
              </div>
              <div class="gc-mocs">
                ${events.map((e, i) => html`
                  <div class="gc-moc ${e === main ? 'gc-chinh' : ''}" data-ev="${i}">
                    <p class="gc-gio-nho"><b>${fmt.time(e.date)}</b> ${e.title}</p>
                    ${e.venue ? html`<p class="gc-noi-ten">${e.venue}</p>` : city ? html`<p class="gc-noi-ten">${city}</p>` : ''}
                    ${e.address ? html`<p class="gc-mo-chu">${br(e.address)}</p>` : ''}
                    ${eventLinks(ctx, e)}
                  </div>`)}
              </div>
              <a class="sh-btn gc-hoi" href="#hoi-am">${t.rsvpButton}</a>
            </div>
            ${edge('gc-mep-to')}
          </div>
          ${families.length ? html`
          <div class="gc-ho">
            <header class="gc-ho-dau gc-can">
              <h2>${t.familiesTitle}</h2>
              <p>${t.familiesLine}</p>
            </header>
            <div class="gc-hai" data-mat="0">
              ${families.map((f, i) => html`
                <article class="gc-nha gc-can" data-i="${i}">
                  <h3>${f.side}</h3>
                  ${f.father ? html`<p>Ông ${f.father}</p>` : ''}
                  ${f.mother ? html`<p>Bà ${f.mother}</p>` : ''}
                  ${f.address ? html`<p class="gc-mo-chu">${br(f.address)}</p>` : ''}
                  ${child(f) ? html`<p class="gc-con"><span>${child(f).role}</span> <b>${child(f).name}</b></p>` : ''}
                </article>`)}
            </div>
            ${families.length === 2 ? html`<button type="button" class="gc-lat" data-a="${flip(0)}" data-b="${flip(1)}">${flip(1)}</button>` : ''}
          </div>` : ''}
        </div>`;
      },
      mount(el, ctx) {
        const view = el.ownerDocument.defaultView, root = el.ownerDocument.documentElement;
        const toggle = el.querySelector('.gc-doi'), sheet = el.querySelector('.gc-to'), photo = el.querySelector('.gc-san > img');
        const dir = () => PEEL_DIR[root.dataset.topic] || PEEL_DIR['giay-can-muc-tau'];
        const peel = peeler(sheet, el.querySelector('.gc-mep-to > i'), dir, view);
        toggle.addEventListener('click', () => {
          const full = !el.classList.contains('is-anh');
          toggle.setAttribute('aria-pressed', String(full));
          toggle.textContent = full ? toggle.dataset.veil : toggle.dataset.unveil;
          // Về đầu cảnh để thấy tờ giấy đang cuộn trên tấm ảnh
          view.scrollTo({ top: el.getBoundingClientRect().top + view.scrollY, behavior: 'instant' });
          el.classList.toggle('is-anh', full);
          if (ctx.reduced) peel.set(full ? 1 : 0);
          else peel.to(full ? 1 : 0, 320);
        });
        // Khi bìa vừa gạt xong: ảnh lắng lại, tờ lời mời trượt lên
        ctx.on('open', x => {
          if (ctx.reduced || x?.instant || !sheet.animate) return;
          if (photo) photo.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 320, easing: EASE });
          el.querySelector('.gc-boc')?.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 0, easing: EASE, fill: 'backwards' });
        });

        // Men ngọc: lật phẳng hai chiều giữa hai gia đình, không xoay chữ
        const box = el.querySelector('.gc-hai'), btn = el.querySelector('.gc-lat');
        if (!btn) return;
        let busy = false;
        btn.addEventListener('click', () => {
          if (busy) return;
          const next = box.dataset.mat === '1' ? '0' : '1';
          const swap = () => { box.dataset.mat = next; btn.textContent = next === '1' ? btn.dataset.a : btn.dataset.b; };
          if (ctx.reduced || !box.animate) return swap();
          busy = true;
          const close = box.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(.06)', opacity: .2 }], { duration: 150, easing: 'cubic-bezier(.77, 0, .175, 1)' });
          close.onfinish = () => {
            swap();
            box.animate([{ transform: 'scaleX(.06)', opacity: .2 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 210, easing: EASE }).onfinish = () => { busy = false; };
          };
          close.oncancel = () => { busy = false; };
        });
      },
    },

    /* ===== 3. Tập ảnh có giấy can lót ===== */
    {
      id: 'anh', label: 'Ảnh cưới', provides: ['album'],
      when: ctx => ctx.album.length > 0,
      render: ({ album, captions, texts: t, names: n }) => html`
        <header class="gc-dau"><h2>${t.albumTitle}</h2><p class="gc-chi-dan">${t.albumHint}</p></header>
        <div class="gc-album">
          ${album.slice(0, 9).map((src, i) => html`
            <figure>
              <div class="gc-tam-anh">
                <img src="${src}" alt="${captions[i] || `Ảnh cưới ${n.first} và ${n.second}, tấm ${i + 1}`}" loading="lazy" decoding="async">
                <div class="gc-lot-anh" aria-hidden="true"><img src="${src}" alt="" loading="lazy" decoding="async"></div>
                ${edge('gc-mep-anh')}
              </div>
              ${captions[i] ? html`<figcaption>${captions[i]}</figcaption>` : ''}
            </figure>`)}
        </div>`,
      mount(el, ctx) {
        if (ctx.reduced) return;
        const view = el.ownerDocument.defaultView, root = el.ownerDocument.documentElement;
        const items = [...el.querySelectorAll('.gc-tam-anh')].map((frame, i) => {
          // Tấm chẵn lẻ cuộn từ hai phía; chủ đề dải voan kéo ngang
          const dir = () => {
            if (root.dataset.topic === BAND) return [i % 2 ? 1 : -1, 0];
            const [x, y] = PEEL_DIR[root.dataset.topic] || PEEL_DIR['giay-can-muc-tau'];
            return [i % 2 ? -x : x, y];
          };
          return { frame, i, held: false, peel: peeler(frame.querySelector('.gc-lot-anh'), frame.querySelector('.gc-mep-anh > i'), dir, view) };
        });
        let queued = false;
        const update = () => {
          queued = false;
          if (ctx.reduced) return;
          const vh = view.innerHeight;
          for (const it of items) {
            const r = it.frame.getBoundingClientRect();
            if (it.held || r.bottom < -80 || r.top > vh + 80) continue;
            const progress = clamp((vh * .86 - r.top - (it.i % 2) * vh * .06) / (vh * .56));
            it.peel.set(Math.max(it.peel.px(40), progress));
          }
        };
        const queue = () => { if (!queued) { queued = true; view.requestAnimationFrame(update); } };
        view.addEventListener('scroll', queue, { passive: true });
        view.addEventListener('resize', queue);
        ctx.on('open', queue);
        ctx.on('topic', queue);
        queue();
        // Chạm vào ảnh: gạt hẳn tờ lót, chạm lần nữa thì phủ lại
        items.forEach(it => it.frame.addEventListener('click', () => {
          const covered = it.peel.value < .98;
          it.held = true;
          it.peel.to(covered ? 1 : 0, 320);
        }));
      },
    },

    /* ===== 4. Chương trình ngày cưới ===== */
    {
      id: 'lich', label: 'Chương trình ngày cưới', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { texts: t, events, date } = ctx;
        const p = parts(date);
        return html`
        <header class="gc-dau">
          <h2>${t.programTitle}</h2>
          ${p ? html`<p class="gc-so-lon">${p.dd}<i>.</i>${p.mm}<i>.</i>${p.y}</p>` : ''}
        </header>
        <ol class="gc-buoc">
          ${events.map((e, i) => html`
            <li class="gc-tam gc-can" data-ev="${i}" style="--b:${i}">
              <p class="gc-gio">${fmt.time(e.date)}</p>
              <div class="gc-chi-tiet">
                <h3>${e.title}</h3>
                <p>${fmt.long(e.date)}</p>
                ${e.lunar ? html`<p class="gc-mo-chu">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="gc-noi-ten">${e.venue}</p>` : ''}
                ${e.address ? html`<p class="gc-mo-chu">${br(e.address)}</p>` : ''}
                ${eventLinks(ctx, e)}
              </div>
            </li>`)}
        </ol>
        <div class="gc-dem">${countdown(ctx)}</div>`;
      },
    },

    /* ===== 5. Hồi âm: tờ phúc đáp trên nền ảnh ===== */
    {
      id: 'hoi-am', label: 'Hồi âm', provides: ['rsvp'],
      render: ctx => {
        const back = ctx.album[ctx.album.length - 1] || ctx.img('hero', 0);
        return html`
        ${back ? html`<img class="gc-sau" src="${back}" alt="" loading="lazy" decoding="async">` : ''}
        <div class="gc-phieu gc-can">
          <header class="gc-dau"><h2>${ctx.texts.rsvpTitle}</h2><p>${ctx.texts.rsvpLead}</p></header>
          ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Rất tiếc, vắng mặt', submit: 'Gửi xác nhận', wish: false, noteLabel: 'Lời nhắn (không bắt buộc)', notePlaceholder: 'Ăn chay, đi cùng em bé' })}
        </div>`;
      },
    },

    /* ===== 6. Mừng cưới và lời chúc ===== */
    {
      id: 'mung', label: 'Mừng cưới và lời chúc', provides: ['gift', 'guestbook'],
      render: ctx => html`
        ${ctx.has('gift') ? html`
          <header class="gc-dau"><h2>${ctx.texts.giftTitle}</h2><p>${ctx.texts.giftLead}</p></header>
          <div class="gc-tai-khoan gc-can">${ctx.accounts.map(a => {
            const qr = qrUrl(a, plain(`Mung cuoi ${ctx.names.first} ${ctx.names.second}`).slice(0, 50));
            return html`
              <article class="gc-tk">
                <h3>${a.who}</h3>
                ${qr ? html`<img class="gc-qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="168" height="168">` : ''}
                <p><b>${a.bank}</b></p>
                <p class="gc-so"><span>${a.number}</span> <button type="button" class="gc-chep" data-copy="${a.number}">Chép số</button></p>
                <p class="gc-mo-chu">${a.name}</p>
              </article>`;
          })}</div>` : ''}
        <div class="gc-chuc">
          <header class="gc-dau"><h2>${ctx.texts.wishTitle}</h2></header>
          <div class="gc-viet">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}
        </div>`,
      mount(el, ctx) {
        if (ctx.guest) {
          const note = encodeURIComponent(`Mung cuoi ${plain(ctx.guest)}`.slice(0, 50));
          el.querySelectorAll('img.gc-qr').forEach(img => { img.src = img.src.replace(/addInfo=[^&]*/, `addInfo=${note}`); });
        }
        el.querySelectorAll('.gc-chep').forEach(b => b.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Đã chép'; } catch { b.textContent = b.dataset.copy; }
          setTimeout(() => { b.textContent = 'Chép số'; }, 2000);
        }));
      },
    },

    /* ===== 7. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t, img, date, city } = ctx;
        const src = img('thanks', 0);
        return html`
          ${src ? html`<img class="gc-sau" src="${src}" alt="" loading="lazy" decoding="async">` : ''}
          <div class="gc-ket gc-can">
            <p class="gc-cam-on">${voices(t.thanksLine, t.thanksCasual)}</p>
            <p class="gc-ky"><span>${n.first}</span> và <span>${n.second}</span></p>
            <p class="gc-mo-chu">${fmt.short(date)}${city ? `, ${city}` : ''}</p>
          </div>`;
      },
    },
  ],
});

// Mẫu "Bình Phong Tam Bội": thiệp cưới là một tấm bình phong ba cánh được thắp sáng.
//   Bìa: hai cánh cao kín màn hình, mỗi cánh mang tên một người, một khe sáng ở giữa. Bấm nút, chạm,
//   hoặc kéo hai cánh sang bên: cánh quay quanh bản lề, ánh sáng tràn ra, tấm bình phong hiện ra từng lớp.
//   Màn đầu: ảnh cưới khổ lớn trên mặt bình phong (điện thoại: ba nếp gấp; màn rộng: cánh tên, cánh ảnh, cánh ngày).
//   Sau đó: ba cánh Gia đình, Lịch lễ, Hồi âm duỗi theo nhịp cuộn; dải ảnh xếp như đàn; mừng cưới và lời chúc; lời hẹn.
// Mức chuyển động: CSS và cuộn, không lặp, đứng yên thì chữ phẳng. lite: mọi cánh phẳng sẵn, không soi đèn.
// Ảnh dùng: images.hero (màn đầu), album[] (dải ảnh), images.thanks (lời hẹn).
import { defineTheme, html, br, plain, qrUrl, parts, rsvpForm, wishForm, wishList, countdown, fmt } from '@sayhello/engine';

const words = s => String(s || '').trim().split(/\s+/).filter(Boolean);
// Tên chia theo từ: mỗi chủ đề tự quyết viết ngang một dòng hay xếp dọc từng chữ
const tuTen = name => words(name).map((w, i) => html`${i ? ' ' : ''}<span class="bp-tu" style="--w:${i}">${w}</span>`);

// Âm lịch của một ngày: lấy ở bất kỳ buổi lễ nào cùng ngày có ghi
const amLich = (events, iso) => events.find(e => e.lunar && String(e.date).slice(0, 10) === String(iso).slice(0, 10))?.lunar || '';

// Đích cuộn trong trang: không đổi địa chỉ, để ?k= và ?n= giữ nguyên
function setActiveTab(tabId) {
  const root = document.querySelector('.theme-binh-phong-tam-boi');
  if (root) root.setAttribute('data-bp-active', tabId);
  document.querySelectorAll('.bp-tab').forEach(btn => {
    const active = btn.dataset.bpTab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function cuonToi(el, ctx) {
  el.querySelectorAll('a[data-cuon]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (id === 'hoi-am') setActiveTab('03');
    else if (id === 'lich-le' || id === 'hai-nha') setActiveTab('02');
    else if (id === 'binh-phong') setActiveTab('01');
    target.scrollIntoView({ block: 'start', behavior: ctx.reduced ? 'auto' : 'smooth' });
    target.focus({ preventScroll: true });
  }));
}

// Nếp gấp theo nhịp cuộn: phần tử [data-gap] nhận biến 1 (còn gấp) về 0 (phẳng) khi đi vào màn hình.
// Đứng yên thì không có gì chuyển động. Tên biến lấy theo giá trị của data-gap.
function gapTheoCuon(ctx) {
  const nodes = [...document.querySelectorAll('[data-gap]')];
  if (!nodes.length) return;
  let cho = false;
  const ve = () => {
    cho = false;
    const vh = innerHeight;
    const vals = nodes.map(n => {
      if (ctx.reduced) return 0;
      const r = n.getBoundingClientRect();
      const p = (vh - r.top) / Math.max(1, Math.min(vh * .62, r.height)) - (Number(n.dataset.tre) || 0) * .16;
      return Math.max(0, Math.min(1, 1 - p));
    });
    nodes.forEach((n, i) => {
      n.style.setProperty(`--${n.dataset.gap}`, vals[i].toFixed(3));
      n.classList.toggle('dang-gap', vals[i] > .004);
    });
  };
  const hen = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', hen, { passive: true });
  addEventListener('resize', hen, { passive: true });
  ctx.on('open', hen);
  ctx.on('motion', hen);
  hen();
}

const FONTS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Lora:ital,wght@0,500;0,600;1,500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap';

export default defineTheme({
  id: 'binh-phong-tam-boi',
  name: 'Bình Phong Tam Bội',
  version: '1.0.0',
  tier: 'premium',
  layout: 'custom',
  voice: 'trang-trong',
  themeColor: '#1E130B',
  tagline: 'Bình phong ba cánh được thắp sáng: kéo hai cánh mở ra, ảnh cưới hiện trên mặt bình phong.',
  fonts: FONTS,
  gateMs: 380,
  moment: {
    id: 'crease-unfold',
    verb: 'unfold',
    verbLabel: 'Duỗi mở ba cánh bình phong',
    trigger: 'click-or-drag',
    durationMs: 380,
    easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    reducedFallback: 'instant-flatten',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: { hero: { required: true, aspect: '3:4', label: 'Ảnh lớn trên mặt bình phong' }, album: { min: 2, ideal: 5, max: 8 }, thanks: { aspect: '3:4', label: 'Ảnh lời hẹn cuối thiệp' } },
  },
  // Biến --bp-*: la = mặt cánh ở màn đầu; cua = mặt cánh bìa; giay = mặt tờ nội dung; tren-nen = chữ đặt thẳng trên nền
  topics: [
    {
      id: 'truc-chi-hue', name: 'Trúc chỉ Huế', tone: 'trang-trong', desc: 'Giấy sợi tre thắp đèn trong phòng tối, cánh vát như bình phong đứng.',
      swatch: ['#1E130B', '#E8C48A'], themeColor: '#1E130B',
      vars: {
        '--sh-bg': '#1E130B', '--sh-surface': '#EFE2CD', '--sh-ink': '#2B2118', '--sh-accent': '#80441A', '--sh-accent-ink': '#FFF8EE', '--sh-foil': '#A86428', '--sh-soft': 'rgba(43,33,24,0.26)', '--sh-panel': '#F4EBDD',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--bp-giay': '#F4EBDD', '--bp-mo': '#5C4937', '--bp-tren-nen': '#F3E3C8',
        '--bp-la': '#F4EBDD', '--bp-la-ink': '#2B2118', '--bp-la-mo': '#5C4937', '--bp-la-nhan': '#80441A', '--bp-nut': '#80441A', '--bp-nut-ink': '#FFF8EE',
        '--bp-cua': '#E5C18A', '--bp-cua-ink': '#2A1707',
      },
    },
    {
      id: 'phap-lam-co-do', name: 'Pháp lam Cố đô', tone: 'trang-trong', desc: 'Men lam ngọc bóng, chỉ đồng viền ô hộc, chữ ngà, ảnh vát góc.',
      swatch: ['#0F343A', '#D8B377'], themeColor: '#0A2328',
      vars: {
        '--sh-bg': '#0A2328', '--sh-surface': '#F7F4EC', '--sh-ink': '#17302F', '--sh-accent': '#17484E', '--sh-accent-ink': '#F7F4EC', '--sh-foil': '#B88B4A', '--sh-soft': 'rgba(23,48,47,0.26)', '--sh-panel': '#F7F4EC',
        '--sh-font-display': "'Playfair Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--bp-giay': '#F7F4EC', '--bp-mo': '#47605C', '--bp-tren-nen': '#F1E7D0',
        '--bp-la': '#103A41', '--bp-la-ink': '#F6F0E0', '--bp-la-mo': '#C8D9D4', '--bp-la-nhan': '#E5C285', '--bp-nut': '#DDB978', '--bp-nut-ink': '#0D262A',
        '--bp-cua': '#0F363C', '--bp-cua-ink': '#F4ECD8',
      },
    },
    {
      id: 'moc-ban-giay-diep', name: 'Mộc bản giấy điệp', tone: 'trang-trong', desc: 'Giấy điệp trên nền sơn đỏ trầm, khung in hai nét, tên cột dọc, ảnh đen trắng, triện son.',
      swatch: ['#F7F3E9', '#A62A22'], themeColor: '#4A100D',
      vars: {
        '--sh-bg': '#4A100D', '--sh-surface': '#F7F3E9', '--sh-ink': '#1B1B19', '--sh-accent': '#A62A22', '--sh-accent-ink': '#FFF9F2', '--sh-foil': '#B02E26', '--sh-soft': 'rgba(27,27,25,0.3)', '--sh-panel': '#F7F3E9',
        '--sh-font-display': "'Lora', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--bp-giay': '#F7F3E9', '--bp-mo': '#4C4943', '--bp-tren-nen': '#F8EFDF',
        '--bp-la': '#F7F3E9', '--bp-la-ink': '#1B1B19', '--bp-la-mo': '#4C4943', '--bp-la-nhan': '#A62A22', '--bp-nut': '#A62A22', '--bp-nut-ink': '#FFF9F2',
        '--bp-cua': '#F3EDE0', '--bp-cua-ink': '#171715',
      },
    },
    {
      id: 'gio-bien-quy-nhon', name: 'Gió biển Quy Nhơn', tone: 'than-mat', desc: 'Vải lanh sáng, không chia cột, đường chân trời neo ngày cưới, ảnh trải khổ ngang.',
      swatch: ['#F1EFE9', '#253742'], themeColor: '#F1EFE9',
      vars: {
        '--sh-bg': '#F1EFE9', '--sh-surface': '#E7E5DE', '--sh-ink': '#253742', '--sh-accent': '#8A4533', '--sh-accent-ink': '#FFF8F3', '--sh-foil': '#9E513B', '--sh-soft': 'rgba(37,55,66,0.3)', '--sh-panel': '#F1EFE9',
        '--sh-font-display': "'Newsreader', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--bp-giay': '#F1EFE9', '--bp-mo': '#47596A', '--bp-tren-nen': '#253742',
        '--bp-la': '#F1EFE9', '--bp-la-ink': '#253742', '--bp-la-mo': '#47596A', '--bp-la-nhan': '#8A4533', '--bp-nut': '#8A4533', '--bp-nut-ink': '#FFF8F3',
        '--bp-cua': '#ECEBE5', '--bp-cua-ink': '#1F303B',
      },
    },
  ],
  defaults: {
    texts: {
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự lễ thành hôn của',
      coverOpen: 'Mở thiệp',
      coverHint: 'Hoặc kéo hai cánh sang hai bên',
      cardCta: 'Xác nhận tham dự',
      cardMore: 'Xem lịch lễ và đường đi',
      familyTitle: 'Hai bên gia đình',
      announce: 'Trân trọng báo tin lễ thành hôn của hai con chúng tôi',
      honour: 'Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.',
      eventsTitle: 'Lịch lễ và tiệc',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpLead: 'Quý khách vui lòng báo trước để gia đình đón tiếp chu đáo.',
      albumTitle: 'Ảnh cưới',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      closing: 'Rất hân hạnh được đón tiếp',
    },
  },

  scenes: [
    /* ===== 1. Bìa: hai cánh khép kín ===== */
    {
      id: 'bia', kind: 'gate',
      render: ({ names: n, texts: t, date, city, main, events, guest, data }) => {
        const p = parts(date);
        const am = amLich(events, date);
        const [vai1, vai2] = data.order === 'bride-first' ? ['Cô dâu', 'Chú rể'] : ['Chú rể', 'Cô dâu'];
        const noi = [main?.venue, city].filter(Boolean);
        return html`
        <div class="bp-bia">
          <h1 class="bp-cua-doi">
            <span class="bp-cua bp-cua-trai"><span class="bp-vai">${vai1}</span><span class="bp-chu">${tuTen(n.first)}</span></span>
            <span class="sh-sr"> và </span>
            <span class="bp-cua bp-cua-phai"><span class="bp-vai">${vai2}</span><span class="bp-chu">${tuTen(n.second)}</span></span>
          </h1>
          <span class="bp-khe" aria-hidden="true"></span>
          <span class="bp-an" aria-hidden="true"><i>và</i><b>Song<br>Hỷ</b></span>
          <header class="bp-bia-dau">
            <p class="bp-bia-kinh">${t.inviteKicker}</p>
            <p class="bp-bia-khach">${guest('Quý khách')}</p>
            <p class="bp-bia-le">${t.inviteLine}</p>
          </header>
          <footer class="bp-bia-cuoi">
            ${p ? html`<p class="bp-bia-ngay">${p.weekday}, ${p.dd}.${p.mm}.${p.y}</p>` : ''}
            ${am ? html`<p class="bp-bia-am">${am}</p>` : ''}
            ${noi.length ? html`<p class="bp-bia-noi">${noi.join(', ')}</p>` : ''}
            <button type="button" class="bp-mo-thiep" data-open>${t.coverOpen}</button>
            <p class="bp-bia-meo">${t.coverHint}</p>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        el.querySelector('[data-open]')?.addEventListener('click', () => ctx.open());
        // Kéo một cánh ra phía ngoài: cánh quay theo ngón tay và để lộ thiệp phía sau.
        // Đủ xa thì mở hẳn, chưa đủ thì khép lại. Chạm không kéo cũng mở.
        let x0 = null, side = 1, mo = 0, moved = false;
        el.addEventListener('pointerdown', e => {
          moved = false;
          if (ctx.opened || e.button > 0 || e.target.closest('button')) return;
          x0 = e.clientX; side = e.clientX < innerWidth / 2 ? -1 : 1; mo = 0;
          el.setPointerCapture?.(e.pointerId);
        });
        el.addEventListener('pointermove', e => {
          if (x0 === null || ctx.opened) return;
          if (Math.abs(e.clientX - x0) > 8) moved = true;
          if (!moved || ctx.reduced) return;
          mo = Math.max(0, Math.min(1, (e.clientX - x0) * side / Math.min(360, innerWidth * .6)));
          el.classList.add('dang-keo');
          el.style.setProperty('--mo', mo.toFixed(3));
        });
        const tha = cancel => () => {
          if (x0 === null) return;
          x0 = null;
          if (!cancel && mo > .26) { el.classList.remove('dang-keo'); ctx.open(); return; }
          el.classList.remove('dang-keo');
          el.style.setProperty('--mo', '0');
        };
        el.addEventListener('pointerup', tha(false));
        el.addEventListener('pointercancel', tha(true));
        el.addEventListener('click', e => { if (!moved && !e.target.closest('button')) ctx.open(); });
      },
    },

    /* ===== 2. Mặt bình phong: ảnh lớn, tên, ngày và nơi đãi tiệc ===== */
    {
      id: 'binh-phong', label: 'Thiệp cưới', provides: ['when', 'where'],
      render: ctx => {
        const { names: n, texts: t, date, city, main, events, guest, img } = ctx;
        const hero = img('hero', 0);
        // Buổi chính đứng đầu; buổi khác chỉ hiện khi nhóm khách (?n=) không dự buổi chính
        const ordered = events.map((e, i) => ({ e, i })).sort((a, b) => (b.e === main) - (a.e === main));
        const p = parts(main?.date || date);
        const am = amLich(events, main?.date || date);
        return html`
        <nav class="bp-tabs" aria-label="Ba cánh bình phong">
          <button type="button" class="bp-tab is-active" data-bp-tab="01" data-bp-target="binh-phong" aria-pressed="true">Thiệp mời</button>
          <button type="button" class="bp-tab" data-bp-tab="02" data-bp-target="hai-nha" aria-pressed="false">Hai gia đình</button>
          <button type="button" class="bp-tab" data-bp-tab="03" data-bp-target="hoi-am" aria-pressed="false">Xác nhận</button>
        </nav>
        <div class="bp-man">
          <div class="bp-la bp-la-ten">
            <p class="bp-moi"><span>${t.inviteKicker}</span> <b>${guest('Quý khách')}</b> <span>${t.inviteLine}</span></p>
            <h2 class="bp-ten"><span class="bp-nguoi">${tuTen(n.first)}</span> <span class="bp-va">và</span> <span class="bp-nguoi">${tuTen(n.second)}</span></h2>
            <span class="bp-trien" aria-hidden="true"><span>Song</span><span>Hỷ</span></span>
          </div>
          ${hero ? html`
          <div class="bp-la bp-la-anh">
            <figure class="bp-tranh"><img src="${hero}" alt="Ảnh cưới của ${n.first} và ${n.second}" fetchpriority="high" decoding="async"></figure>
          </div>` : ''}
          <div class="bp-la bp-la-ngay">
            ${p ? html`
            <div class="bp-ngay">
              <p class="bp-thu" data-ngay="thu">${p.weekday}</p>
              <p class="bp-so" data-ngay="so">${p.dd}</p>
              <p class="bp-thang"><span data-ngay="thang">Tháng ${p.mo}</span> <span data-ngay="nam">${p.y}</span></p>
            </div>` : ''}
            <p class="bp-am" data-ngay="am"${am ? '' : ' hidden'}>${am}</p>
            <div class="bp-diem-cum">
              ${ordered.map(({ e, i }) => {
                const q = parts(e.date) || {};
                return html`
                <div class="bp-diem ${e === main ? 'chinh' : ''}" data-ev="${i}" data-thu="${q.weekday || ''}" data-so="${q.dd || ''}" data-thang="Tháng ${q.mo || ''}" data-nam="${q.y || ''}" data-am="${amLich(events, e.date)}">
                  <p class="bp-gio">${e.title} lúc <b>${fmt.time(e.date)}</b></p>
                  ${e.venue ? html`<p class="bp-noi">${e.venue}</p>` : ''}
                  ${e.address ? html`<p class="bp-dia-chi">${br(e.address)}</p>` : ''}
                </div>`;
              })}
              ${!events.length && city ? html`<p class="bp-noi">${city}</p>` : ''}
            </div>
            <div class="bp-lam">
              <a class="sh-btn bp-nut" href="#hoi-am" data-cuon>${t.cardCta}</a>
              <a class="bp-phu" href="#lich-le" data-cuon>${t.cardMore}</a>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        cuonToi(el, ctx);
        gapTheoCuon(ctx);
        setActiveTab('01');

        el.querySelectorAll('.bp-tab').forEach(btn => btn.addEventListener('click', () => {
          const tabId = btn.dataset.bpTab;
          const targetId = btn.dataset.bpTarget;
          setActiveTab(tabId);
          const target = document.getElementById(targetId);
          if (target) {
            target.scrollIntoView({ block: 'start', behavior: ctx.reduced ? 'auto' : 'smooth' });
            target.focus({ preventScroll: true });
          }
        }));

        if (typeof IntersectionObserver === 'function') {
          const targets = [
            ['binh-phong', '01'],
            ['hai-nha', '02'],
            ['lich-le', '02'],
            ['hoi-am', '03'],
          ].map(([id, tab]) => [document.getElementById(id), tab]).filter(([node]) => node);
          if (targets.length) {
            const io = new IntersectionObserver(entries => {
              const visible = entries.filter(en => en.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
              if (!visible) return;
              const match = targets.find(([node]) => node === visible.target);
              if (match) setActiveTab(match[1]);
            }, { threshold: 0.35 });
            targets.forEach(([node]) => io.observe(node));
          }
        }

        // Nhóm khách không dự buổi chính: đổi ngày ở mặt bình phong theo buổi đầu tiên của nhóm
        if (el.querySelector('.bp-diem.chinh')?.hidden) {
          const khac = el.querySelector('.bp-diem:not([hidden])');
          if (khac) el.querySelectorAll('[data-ngay]').forEach(node => {
            const v = khac.dataset[node.dataset.ngay] || '';
            node.textContent = v;
            if (node.dataset.ngay === 'am') node.hidden = !v;
          });
        }

        // Soi đèn: vệt sáng trên ảnh đi theo con trỏ hoặc ngón tay
        const tranh = el.querySelector('.bp-tranh');
        if (!tranh) return;
        const soi = e => {
          if (ctx.reduced) return;
          const r = tranh.getBoundingClientRect();
          tranh.style.setProperty('--lx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
          tranh.style.setProperty('--ly', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
        };
        tranh.addEventListener('pointermove', soi, { passive: true });
        tranh.addEventListener('pointerdown', soi, { passive: true });
      },
    },

    /* ===== 3. Ba cánh: gia đình, lịch lễ, hồi âm ===== */
    {
      id: 'ba-canh', label: 'Gia đình, lịch lễ và hồi âm', provides: ['when', 'where', 'map', 'rsvp', 'countdown'],
      render: ctx => {
        const { names: n, texts: t, events, places, families } = ctx;
        const mapOf = e => places.find(x => x.address && e.address && x.address === e.address) || null;
        return html`
        <div class="bp-bo">
          <div class="bp-to bp-to-nha" id="hai-nha" tabindex="-1" data-gap="gap" data-tre="0">
            <div class="bp-trong">
              <h2 class="bp-dau">${t.familyTitle}</h2>
              ${families.length ? html`
              <div class="bp-nha-cum">
                ${families.map(f => html`
                <section class="bp-nha">
                  <h3>${f.side}</h3>
                  ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="bp-nhat">${br(f.address)}</p>` : ''}
                </section>`)}
              </div>` : ''}
              <div class="bp-bao-tin">
                <p>${t.announce}</p>
                <p class="bp-ho-ten"><b>${n.firstFull}</b> <span>cùng</span> <b>${n.secondFull}</b></p>
                <p class="bp-nhat">${t.honour}</p>
              </div>
              <div class="bp-dem">
                <p class="bp-nhat">Ngày vui còn</p>
                ${countdown(ctx)}
              </div>
            </div>
          </div>

          <div class="bp-to bp-to-le" id="lich-le" tabindex="-1" data-gap="gap" data-tre="1">
            <div class="bp-trong">
              <h2 class="bp-dau">${t.eventsTitle}</h2>
              <ol class="bp-lich">
                ${events.map((e, i) => html`
                <li data-ev="${i}">
                  <p class="bp-lich-gio">${fmt.time(e.date)}</p>
                  <h3>${e.title}</h3>
                  <p>${fmt.long(e.date)}</p>
                  ${e.lunar ? html`<p class="bp-nhat">${e.lunar}</p>` : ''}
                  ${e.venue ? html`<p class="bp-lich-noi">${e.venue}</p>` : ''}
                  ${e.address ? html`<p class="bp-nhat">${br(e.address)}</p>` : ''}
                  <p class="bp-lien-ket">
                    ${mapOf(e) ? html`<a href="${mapOf(e).url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                    ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                  </p>
                </li>`)}
              </ol>
            </div>
          </div>

          <div class="bp-to bp-to-hoi" id="hoi-am" tabindex="-1" data-gap="gap" data-tre="2">
            <div class="bp-trong">
              <h2 class="bp-dau">${t.rsvpTitle}</h2>
              <p class="bp-loi-dan">${t.rsvpLead}</p>
              ${rsvpForm(ctx, { wish: false, submit: 'Gửi xác nhận', notePlaceholder: 'Ăn chay, cần xe đón' })}
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) { cuonToi(el, ctx); },
    },

    /* ===== 4. Dải ảnh xếp như đàn ===== */
    {
      id: 'anh-cuoi', label: 'Ảnh cưới', provides: ['album'], when: ctx => ctx.has('album'),
      render: ({ album, captions, texts: t }) => {
        const list = album.slice(0, 8);
        return html`
        <h2 class="bp-tieu-de">${t.albumTitle}</h2>
        <div class="bp-day-anh" data-gap="xoe" style="--n:${list.length}">
          ${list.map((src, i) => html`
          <figure data-gap="gap" style="--i:${i}">
            <img src="${src}" alt="${captions[i] || `Ảnh cưới ${i + 1}`}" loading="lazy" decoding="async">
            ${captions[i] ? html`<figcaption>${captions[i]}</figcaption>` : ''}
          </figure>`)}
        </div>`;
      },
    },

    /* ===== 5. Mừng cưới và lời chúc ===== */
    {
      id: 'mung-va-chuc', label: 'Mừng cưới và lời chúc', provides: ['gift', 'guestbook'],
      render: ctx => {
        const { texts: t, accounts } = ctx;
        const co = ctx.has('gift');
        return html`
        <h2 class="bp-tieu-de">${co ? `${t.giftTitle} và ${t.wishTitle.toLocaleLowerCase('vi')}` : t.wishTitle}</h2>
        <div class="bp-bo bp-bo-qua" data-n="${co ? accounts.length : 0}">
          ${co ? accounts.map((a, i) => {
            const qr = qrUrl(a, plain(`Mung cuoi ${ctx.names.first} ${ctx.names.second}`).slice(0, 50));
            return html`
            <article class="bp-to bp-tk" data-gap="gap" data-tre="${i}">
              <div class="bp-trong">
                <h3>${a.who}</h3>
                ${qr ? html`<img class="bp-qr" data-tk="${i}" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name}" loading="lazy" width="176" height="176">` : ''}
                <p><b>${a.bank}</b></p>
                <p class="bp-so-tk">${a.number}</p>
                <p class="bp-nhat">${a.name}</p>
                <button type="button" class="bp-chep" data-copy="${a.number}">Sao chép số tài khoản</button>
              </div>
            </article>`;
          }) : ''}
          <div class="bp-to bp-so-chuc" data-gap="gap" data-tre="1">
            <div class="bp-trong">
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
              ${wishList(ctx)}
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        if (ctx.guest) {
          const note = `Mung cuoi ${plain(ctx.guest)}`.slice(0, 50);
          el.querySelectorAll('img[data-tk]').forEach(image => {
            const a = ctx.data.accounts?.[+image.dataset.tk];
            if (a) image.src = qrUrl(a, note);
          });
        }
        el.querySelectorAll('.bp-chep').forEach(b => b.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Đã sao chép'; } catch { b.textContent = b.dataset.copy; }
          setTimeout(() => { b.textContent = 'Sao chép số tài khoản'; }, 2000);
        }));
      },
    },

    /* ===== 6. Lời hẹn ===== */
    {
      id: 'hen-gap', kind: 'finale', label: 'Lời hẹn',
      render: ({ names: n, texts: t, img, guest, date, city }) => {
        const src = img('thanks', 0);
        return html`
        <div class="bp-hen">
          ${src ? html`<figure class="bp-tranh-cuoi" data-gap="gap"><img src="${src}" alt="" loading="lazy" decoding="async"></figure>` : ''}
          <div class="bp-hen-chu">
            <p class="bp-hen-loi">${t.closing} <b>${guest('quý khách')}</b></p>
            <p class="bp-hen-ten">${n.first} <span>và</span> ${n.second}</p>
            <p>${fmt.long(date)}</p>
            ${city ? html`<p>${city}</p>` : ''}
          </div>
        </div>`;
      },
    },
  ],
});

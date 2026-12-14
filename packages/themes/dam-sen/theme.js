// Mẫu "Đầm Sen": màu nước trên lụa, xanh sớm mai, hồng sen và nét chỉ vàng mảnh.
//   Bìa: đoá sen khép giữa lá, trăng mọc, đom đóm bay.
//   Bấm "Mở thiệp": sen nở từng lớp cánh (WebGL), ánh nhụy lan kín màn hình rồi tan vào thiệp.
//   Thiệp: tấm thiệp viền chỉ mảnh, chú rể và cô dâu, các buổi lễ trên đèn sen, nơi tổ chức, album,
//   xác nhận, mừng cưới, sổ lời chúc, lời cảm ơn giữa đầm sen nở theo đà cuộn.
// Tranh trong art/ vẽ bằng prototypes/dam-sen/tools/. Bản nhẹ đứng yên, thay đoá sen sống bằng tranh.
// Ảnh dùng: images.hero, images.groom, images.bride, images.venue, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, reveal, mapUrl, qrUrl, parts } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const hai = n => String(n).padStart(2, '0');
const ngayDu = p => (p ? `${p.weekday}, ngày ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const ngayCham = p => (p ? `${hai(p.d)}.${hai(p.mo)}.${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : ''; };

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh một chỗ: các khung riêng lấy ảnh riêng, thiếu thì lấy từ album; album chỉ gồm những ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = s => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  const venue = nhan(rieng('venue'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { hero, groom, bride, venue, thanks, album: kho };
}

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

/* ---------- Mảnh dùng chung ---------- */
const art = (ten, cls = '') => ten === 'sen-no' ? html`<span class="ds-a a-sen-no ${cls}" aria-hidden="true"></span>` : '';
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Mọi khối [data-vao] được reveal() của bộ máy diễn lại mỗi lần lướt tới; --i là thứ tự trễ
const vao = (kieu, i = 0) => html` data-vao="${kieu}" style="--i:${i}"`;
const sau = k => html` data-sau="${k}"`;
const bonGoc = () => '';
const hoaVan = () => '';
const dauPhan = (nho, to) => html`<header class="dau-phan"><p class="kicker"${vao('gian')}>${nho}</p><div${vao('viet', 1)}><h2>${to}</h2></div>${hoaVan()}</header>`;
const troiVat = () => '';
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="ds-tu">${w}</span>`);
const tenDoi = ({ names: n }) => html`<span class="ten-1">${tungTu(n.first)}</span> <i>&amp;</i> <span class="ten-2">${tungTu(n.second)}</span>`;
// Cỡ chữ tên: tên ngắn to, tên dài nhỏ lại và xuống dòng theo từng chữ
const coTen = ({ names: n }) => Math.max(10, ...[n.first, n.second].map(t => Math.min(doDai(t), Math.max(12, ...String(t).split(/\s+/).map(doDai)))));

/* Các dáng khung ảnh: giấy ngà lót mép và hai nét chỉ mảnh; toạ độ trong ô 300 x 400 (tròn: 300 x 300) */
const DANG = {
  vom: { w: 300, h: 400, sao: [[262, 52]], d: 'M12 150C12 74 74 12 150 12S288 74 288 150V376Q288 388 276 388H24Q12 388 12 376Z' },
  trang: { w: 300, h: 300, sao: [[248, 48]], d: 'M150 12A138 138 0 1 1 149.9 12Z' },
  ngang: { w: 400, h: 300, sao: [[386, 14]], d: 'M26 12H374Q388 12 388 26V274Q388 288 374 288H26Q12 288 12 274V26Q12 12 26 12Z' },
  dung: { w: 300, h: 400, sao: [[286, 14]], d: 'M26 12H274Q288 12 288 26V374Q288 388 274 388H26Q12 388 12 374V26Q12 12 26 12Z' },
};
function khungAnh(src, dang, nhan) {
  return html`<figure class="khung k-${dang}"><img src="${src}" alt="${nhan}" loading="lazy"></figure>`;
}

/* ---------- Ngày giờ nơi của buổi chính ---------- */
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  return { buoi: e?.title || 'Lễ thành hôn', gio: gioCua(when), cham: ngayCham(p), thu: p?.weekday || '', noi: [noi, tp].filter(Boolean).join(', ') };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten) => html`<span data-o="${ten}">${chu[ten]}</span>`;

// Khách theo nhóm không được mời buổi chính: bìa và tấm thiệp ghi buổi đầu tiên họ được mời
function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- Đoá sen sống: thay tranh bằng canvas WebGL; không dựng được thì giữ tranh ---------- */
// WebGL vẽ bằng phần mềm làm đứng trang vài trăm ms mỗi khung; cờ failIfMajorPerformanceCaveat không bắt được hết
let veMem;
const NGHI_THUC = 650;
function bia(el, ctx) {
  const khung = el.querySelector('.ds-bia');
  let timer;
  const vaoThiep = () => { clearTimeout(timer); ctx.open(); };
  const bloom = () => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (khung.classList.contains('mo')) return;
    khung.classList.add('mo');
    timer = setTimeout(vaoThiep, NGHI_THUC);
  };
  el.querySelector('[data-open]')?.addEventListener('click', bloom);
  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);
}

/* ---------- Chú rể, cô dâu: chân dung tròn như trăng ---------- */
function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  return html`
  <article class="nguoi">
    ${src ? html`
    <div class="chan-dung" data-nghieng${vao(i ? 'quay-phai' : 'quay-trai')}>
      <i class="vong-quay" aria-hidden="true"></i>${khungAnh(src, 'trang', `Ảnh ${nhan.toLowerCase()} ${p.full || p.short}`, vai)}
    </div>` : ''}
    <div class="ly-lich">
      <p class="kicker"${vao('len')}>${nhan}${f?.side ? ` · ${f.side}` : ''}</p>
      <p class="ho-ten"${vao('len', 1)}>${p.short}</p>
      <p class="day-du"${vao('len', 2)}>${p.full || p.short}</p>
      ${f?.father || f?.mother ? html`<p class="cha-me"${vao('len', 3)}>${f.father ? html`Ông ${f.father}` : ''}${f.father && f.mother ? html`<br>` : ''}${f.mother ? html`Bà ${f.mother}` : ''}</p>` : ''}
      ${f?.address ? html`<p class="que"${vao('len', 4)}>${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Buổi lễ: bảng đặt trên đèn sen ---------- */
const DEN = ['sen-ho', 'sen-nghieng', 'sen-no'];
function buoi(ctx, e, i, chinh, duong) {
  const p = parts(e.date);
  const gio = gioCua(e.date);
  return html`
  <li class="le-muc${chinh ? ' chinh' : ''}" data-ev="${i}"${vao('noi', i)}>
    <div class="den" aria-hidden="true">${art('la-noi', 'den-la')}${art(chinh ? 'sen-no' : DEN[i % 2], 'den-sen')}</div>
    <div class="bang">
      <h3>${e.title}</h3>
      ${gio ? html`<p class="gio">${gio}</p>` : ''}
      ${p ? html`<p>${ngayDu(p)}</p>` : ''}
      ${e.lunar ? html`<p class="am">${e.lunar}</p>` : ''}
      ${e.venue ? html`<p class="noi-ten">${e.venue}</p>` : ''}
      ${e.address ? html`<p>${br(e.address)}</p>` : ''}
      <p class="lk">
        ${duong ? html`<a class="nut nho-nut" target="_blank" rel="noopener" href="${duong}"><span>Chỉ đường</span></a>` : ''}
        ${e.gcal ? html`<a class="nut-chu" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
      </p>
    </div>
  </li>`;
}

/* ---------- Chủ đề: đổi sắc đêm, trăng, lá và sen giữ nguyên ---------- */
const bang = (id, name, m) => ({
  id, name, swatch: [m.dem, m.nhan, '#e0b25a'], themeColor: m.dem,
  vars: Object.fromEntries(Object.entries(m).map(([k, v]) => [`--ds-${k}`, v])),
});

export default defineTheme({
  touch: { shape: 'canh', colors: ['#c85a8d', '#eea6c4', '#e0b25a'] },
  id: 'dam-sen',
  name: 'Đầm Sen',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#f1ead9',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Literata:opsz,wght@7..72,400;7..72,500&display=swap',
  tagline: 'Đầm sen sớm mai; chạm mở, đoá sen nở từng lớp cánh và ánh nhụy lan thành thiệp.',
  gateMs: 450,
  moment: {
    id: 'sen-no',
    verb: 'bloom',
    verbLabel: 'Đánh thức đoá sen',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.16, .84, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong khung vòm đầu thiệp' },
      groom: { aspect: '1:1', label: 'Ảnh chú rể' },
      bride: { aspect: '1:1', label: 'Ảnh cô dâu' },
      venue: { aspect: '4:3', label: 'Ảnh nơi tổ chức' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 3, max: 16 },
    },
  },
  palettes: [
    bang('som-mai', 'Sen hồng sớm mai', { dem: '#eef6f0', cham: '#e3f0e8', tim: '#faeff3', muc: '#1d2d26', nhan: '#8e2d5d', bang: '#fcfefa' }),
    bang('giay-nga', 'Giấy dó', { dem: '#f6e9cf', cham: '#ecdcb6', tim: '#f7e6df', muc: '#3b2a1c', nhan: '#9b3a3a', bang: '#fffbef' }),
    bang('dem-luc', 'Sơn mài đêm', { dem: '#241216', cham: '#3a1c22', tim: '#4a2330', muc: '#f6e8cf', nhan: '#e6c273', bang: '#2e161c' }),
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến dự tiệc chung vui trong ngày thành hôn của chúng tôi',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian đến chung vui. Hẹn gặp quý khách trong ngày vui.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng chúng tôi.',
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
      thanks: 'đã dành thời gian đến chung vui cùng hai gia đình.',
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
      thanks: 'đã gửi lời chúc và chung vui cùng chúng tôi.',
    },
    drop: ['thoi-gian'],
  },

  scenes: [
    /* ===== 1. Bìa: đầm sen dưới trăng, búp sen khép ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        return html`
        <div class="ds-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <header class="ds-cover-head"><p>${t.moiCuoi}</p><p class="ds-cover-date">${o(chu, 'cham')}</p></header>
          <div class="ds-cover-title"><h2 class="ten" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</h2></div>
          <div class="ds-cover-painting" aria-hidden="true">${art('sen-no', 'sen-thay')}</div>
          <footer class="ds-cover-footer"><p>${t.inviteKicker}<br><b>${ctx.guest('Quý khách')}</b></p>
            ${ctx.kind === 'cam-on' ? '' : html`<p class="ds-cover-place">${o(chu, 'buoi')} ${o(chu, 'gio')}<br>${o(chu, 'noi')}</p>`}
            <div class="ds-cover-actions"><button type="button" class="nut" data-open data-ritual><span>Mở thiệp</span></button><button type="button" class="nut-chu" data-skip>Xem thiệp ngay</button></div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        bia(el, ctx);
      },
    },

    /* ===== 2. Tấm thiệp ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n, date } = ctx;
        const chu = chuBuoi(ctx, main);
        const p = parts(date);
        const { hero } = chiaAnh(ctx);
        const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
        const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
        return html`
        <div class="ds-phan ds-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <div class="dau-dam" aria-hidden="true">${art('sen-no', 'sen-dau')}</div>
          <div class="tam-thiep${hero ? '' : ' khong-anh'}">
            ${bonGoc()}
            <p class="kicker">${t.dauTrang || t.ceremony}</p>
            <div class="dau-ten"><h1 class="ten" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</h1></div>
            ${hoaVan()}
            <p class="loi"${vao('len')}>${t.inviteKicker}</p>
            <p class="khach"${vao('no')}>${ctx.guest('Quý khách')}</p>
            <p class="loi"${vao('len', 1)}>${t.inviteLine}</p>
            ${hero ? html`<div class="anh-dau" data-nghieng${vao('troi-len')}>${khungAnh(hero, 'vom', `${n.first} và ${n.second}`, 'dau')}</div>` : ''}
            ${p ? html`
            <div class="ngay-lon">
              <p><span>${o(chu, 'thu')}</span><span>${o(chu, 'gio')}</span></p>
              <p class="so">${p.d}</p>
              <p><span>Tháng ${p.mo}</span><span>${p.y}</span></p>
            </div>` : ''}
            ${am ? html`<p class="am-lich"${vao('len', 2)}>${am}</p>` : ''}
            <p class="noi-dau"${vao('len', 3)}>${o(chu, 'noi')}</p>
            ${!ctx.has('rsvp') ? '' : html`<p class="di-hoi-am"${vao('len', 4)}><a class="nut" href="#xac-nhan"><span>Xác nhận tham dự</span></a></p>`}
            ${art('cum', 'cum', vao('len'))}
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
        reveal(ctx, '.theme-dam-sen .sh-scene [data-vao]', { step: 0 });
      },
    },

    /* ===== 3. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const a = chiaAnh(ctx);
        const [x, y] = thuTu(ctx);
        return html`
        <div class="ds-phan">
          ${troiVat([['lieu', 'l', .35], ['la-dung', 'r', .6]])}
          ${dauPhan('Hai nhà chung vui', x === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể')}
          <div class="doi">${nguoi(ctx, x, a[x], 0)}<span class="hy" aria-hidden="true"${vao('no')}>&amp;</span>${nguoi(ctx, y, a[y], 1)}</div>
        </div>`;
      },
    },

    /* ===== 4. Thời gian và địa điểm ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map', 'countdown'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        // Thiệp chưa khai buổi lễ nào: một bảng ghi ngày cưới
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        const { venue } = chiaAnh(ctx);
        return html`
        <div class="ds-phan ds-le">
          ${troiVat([['la-dung-2', 'l', .5]])}
          ${dauPhan('Trân trọng kính mời', 'Thời gian và địa điểm')}
          <ol class="le">${ds.map((e, i) => buoi(ctx, e, i, i === chinh, events.length ? duong(e) : ''))}</ol>
          <div class="lich-dem">
            <div class="lich bang"${vao('len')}>${calendar(ctx)}</div>
            <div class="dem"${vao('len', 1)}>${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}</div>
          </div>
          ${venue ? html`<div class="noi-anh" data-nghieng${vao('gon')}>${khungAnh(venue, 'ngang', `Nơi tổ chức ${main?.venue || city}`, 'noi')}</div>` : ''}
        </div>`;
      },
    },

    /* ===== 5. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="ds-phan">
        ${troiVat([['sen-bup', 'l', .7], ['lieu', 'r lat', .3]])}
        ${dauPhan('Kỷ niệm của chúng tôi', 'Album ảnh cưới')}
        <div class="album" data-album-layout="editorial">${chiaAnh(ctx).album.map((src, i) => {
          const chu = ctx.captions[ctx.album.indexOf(src)];
          return html`<div class="tam" data-nghieng${vao(i % 2 ? 'xoe-phai' : 'xoe-trai')}>${khungAnh(src, 'dung', chu || `Ảnh cưới ${i + 1}`, `album-${i}`)}${chu ? html`<p>${chu}</p>` : ''}</div>`;
        })}</div>
      </div>`,
    },

    /* ===== 6. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
      <div class="ds-phan">
        ${troiVat([['la-dung', 'l', .45], ['sen-chum', 'r', .65]])}
        ${dauPhan('Xin hồi âm sớm', 'Xác nhận tham dự')}
        <div class="bang don"${vao('mo-thu')}>
          ${bonGoc()}
          <p class="don-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>
      </div>`,
    },

    /* ===== 7. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t }) => html`
      <div class="ds-phan">
        ${dauPhan('Quà mừng', 'Mừng cưới')}
        <p class="loi"${vao('len')}>${t.giftLead}</p>
        <div class="accounts">${accounts.map((a, i) => {
          const qr = qrUrl(a, 'Mung cuoi');
          return html`
          <article class="bang tk"${vao('noi', i)}>
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
            ${a.name ? html`<p>${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="nut nho-nut" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>
      </div>`,
    },

    /* ===== 8. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
      <div class="ds-phan">
        ${dauPhan('Gửi đôi uyên ương', 'Sổ lời chúc')}
        <div class="so-chuc">
          <div class="bang don"${vao('len')}>${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
          ${wishList(ctx)}
        </div>
      </div>`,
    },

    /* ===== 9. Lời cảm ơn: trăng tròn và đầm sen nở theo đà cuộn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, texts: t, date } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="ds-phan ds-cam">
          ${dauPhan(ctx.announce || ctx.kind === 'cam-on' ? 'Chung niềm vui' : 'Hẹn gặp quý khách', 'Lời cảm ơn')}
          ${thanks ? html`<div class="ket"><i class="trang-ket" aria-hidden="true"${vao('trang-moc')}></i><div${vao('troi-len')}>${khungAnh(thanks, 'vom', `${n.first} và ${n.second} gửi lời cảm ơn`, 'cam')}</div></div>` : ''}
          <p class="loi"${vao('len')}>${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}</p>
          <div${vao('viet', 1)}><p class="ky" style="--dai:${coTen(ctx)}">${tenDoi(ctx)}</p></div>
          <p class="co-ngay"${vao('len', 2)}>${ngayDu(parts(date))}</p>
          <div class="dam-cuoi" aria-hidden="true">${art('sen-no', 'sen-thay')}${art('la-noi', 'la a')}${art('la-noi-2', 'la b')}${art('goc-sen', 'bui a')}${art('goc-sen', 'bui b')}</div>
        </div>`;
      },
    },
  ],
});

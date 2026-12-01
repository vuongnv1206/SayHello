// Mẫu "Đường Rước Dâu": thiệp là bản đồ minh hoạ ngày cưới.
//   Bìa: khung tên, sơ đồ có sông, cây cau, nhà và cổng hoa; mỗi buổi lễ là một trạm trên con đường.
//   Bấm "Mở thiệp": xe hoa chạy theo đường đỏ tới tiệc trong lúc bìa mờ dần. Cảnh đầu giống bìa đã mở.
//   Thiệp: lời mời và lịch, con đường dọc trang (mỗi trạm một ảnh bưu thiếp), chú rể, cô dâu,
//   album, xác nhận tham dự, mừng cưới, sổ lời chúc, lời cảm ơn.
// Số trạm lấy từ danh sách buổi lễ (bản đồ vẽ tối đa 4). Bản đồ chỉ là sơ đồ; "Chỉ đường" dùng địa chỉ thật.
// Bản nhẹ đứng yên. Ảnh dùng: images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, raw, toStr, rsvpForm, wishForm, wishList, countdown, calendar, ambient, qrUrl, mapUrl, parts } from '@sayhello/engine';
import * as ve from './ve.js';

// Chỉ dùng cho hình SVG tĩnh trong ve.js, không bao giờ cho dữ liệu thiệp
const hinh = svg => raw(svg);

const cat = s => String(s || '').trim();
const doDai = s => [...String(s).normalize('NFC')].length;
const gioPhut = iso => { const p = parts(iso); return p && /T\d{2}/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const ngayDu = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : ''; };
const ngayGon = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : ''; };

/* ---------- Buổi lễ thành trạm trên bản đồ ---------- */
// Loại công trình vẽ ở trạm, đoán theo tên nơi và tên lễ
export function loaiNoi(e) {
  const s = `${e.venue || ''} ${e.title || ''}`.normalize('NFC').toLowerCase();
  if (/nhà thờ|thánh đường|giáo xứ|giáo đường|hôn phối/.test(s)) return 'nhatho';
  if (/nhà hàng|trung tâm|khách sạn|sảnh|hội nghị|resort|palace|center|centre|hotel/.test(s)) return 'sanh';
  if (/gái|vu quy/.test(s)) return 'gai';
  if (/trai/.test(s)) return 'trai';
  return 'nha';
}

// Các buổi lễ theo thứ tự thời gian, giữ chỉ số gốc (data-ev dùng cho nhóm khách)
const cacBuoi = ctx => ctx.events.map((e, i) => ({ e, i }))
  .sort((a, b) => String(a.e.date || '').localeCompare(String(b.e.date || '')) || a.i - b.i);

function cacTram(ctx) {
  const ds = ctx.events.length ? cacBuoi(ctx) : [{ e: { title: ctx.texts.ceremony, date: ctx.date }, i: 0 }];
  return ds.map(({ e, i }) => {
    const p = parts(e.date);
    const noiToChuc = cat(e.venue);
    const diaDiem = noiToChuc || cat(String(e.address || '').replace(/\s*\n\s*/g, ' '));
    return {
      i,
      gio: gioPhut(e.date),
      le: cat(e.title) || ctx.texts.ceremony,
      noi: noiToChuc || cat(String(e.address || '').split(/[,\n]/)[0]),
      loai: loaiNoi(e),
      chinh: !ctx.events.length || e === ctx.main,
      ngay: ngayGon(e.date),
      ngan: p ? `${p.d}/${p.mo}` : '',
      tai: diaDiem && ctx.city && !diaDiem.includes(ctx.city) ? `${diaDiem}, ${ctx.city}` : diaDiem || ctx.city,
    };
  });
}

const dongBuoi = t => [t.gio ? `${t.le} lúc ${t.gio}` : t.le, t.tai ? `tại ${t.tai}` : ''].filter(Boolean).join(' ');

// Bản đồ chỉ đủ chỗ cho bốn trạm: luôn giữ buổi chính, còn lại lấy theo thứ tự
function toiDaBon(ds) {
  if (ds.length <= 4) return ds;
  const chinh = ds.find(t => t.chinh);
  const chon = new Set([...(chinh ? [chinh] : []), ...ds.filter(t => t !== chinh)].slice(0, 4));
  return ds.filter(t => chon.has(t));
}

/* ---------- Con đường (toạ độ phần trăm của khung bản đồ) ---------- */
export function loTrinh(n) {
  const p = n <= 1
    ? [{ x: 50, y: 62 }]
    : Array.from({ length: n }, (_, i) => ({ x: i % 2 ? 82 : 18, y: Math.round((4 + (i + .84) / n * 92) * 10) / 10 }));
  const { y } = p[0];
  // Đoạn vào bản đồ, rồi từng đoạn uốn chữ S nối hai trạm, cuối cùng là đoạn ra mép
  const vao = n <= 1 ? [[-8, 22], [34, 22], [8, 62], [50, 62]] : [[-8, y], [.7, y], [9.3, y], [18, y]];
  const doan = [vao];
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], dx = b.x - a.x;
    doan.push([[a.x, a.y], [a.x + dx * .66, a.y], [b.x - dx * .66, b.y], [b.x, b.y]]);
  }
  const c = p.at(-1), mep = c.x >= 50 ? 108 : -8;
  const thoat = [[c.x, c.y], [c.x + (mep - c.x) / 3, c.y], [c.x + (mep - c.x) * 2 / 3, c.y], [mep, c.y]];
  return { p, doan, thoat };
}

const s2 = x => Math.round(x * 100) / 100;
const chuoi = ds => ds.length
  ? `M${ds[0][0].map(s2).join(' ')}` + ds.map(d => `C${d.slice(1).map(q => q.map(s2).join(' ')).join(' ')}`).join('')
  : '';
const duongGap = ds => ds.length > 1 ? 'M' + ds.map(q => q.map(s2).join(' ')).join('L') : '';
const bez = (d, t) => [0, 1].map(k => {
  const u = 1 - t;
  return u * u * u * d[0][k] + 3 * u * u * t * d[1][k] + 3 * u * t * t * d[2][k] + t * t * t * d[3][k];
});

// Quãng đường xe chạy: từ trạm đầu tới trạm đích; đích là trạm đầu thì xe đi từ mép bản đồ vào
export function tuyen(lt, dich) {
  const doan = dich > 0 ? lt.doan.slice(1, dich + 1) : [lt.doan[0]];
  const diem = [];
  doan.forEach((d, j) => { for (let i = j ? 1 : 0; i <= 32; i++) diem.push(bez(d, i / 32)); });
  return { doan, diem, dau: dich > 0 ? 0 : 20 };
}

// Vẽ ruột bản đồ. Chạy cả trên máy chủ lẫn trình duyệt (vẽ lại cho nhóm khách).
function veBanDo(tatCa, bia) {
  const ds = toiDaBon(tatCa);
  const n = ds.length;
  const dich = Math.max(0, ds.findIndex(t => t.chinh));
  const lt = loTrinh(n);
  const tu = tuyen(lt, dich);
  const [x, y] = bia ? tu.diem[tu.dau] : tu.diem.at(-1);
  const lat = !bia && dich > 0 && lt.p[dich].x < 50;
  const daDi = bia ? (dich ? '' : duongGap(tu.diem.slice(0, tu.dau + 1))) : chuoi(tu.doan);
  const nhieuNgay = new Set(ds.map(t => t.ngan)).size > 1;
  const duong = chuoi([...lt.doan, lt.thoat]);
  const ys = n === 1 ? 31 : s2(lt.p[0].y + (lt.p[1].y - lt.p[0].y) * .23);
  const song = `M-6 ${s2(ys + 5)}C16 ${s2(ys - 6)} 38 ${s2(ys + 8)} 60 ${ys}S90 ${s2(ys - 8)} 108 ${s2(ys - 3)}`;
  const vat = (loai, vx, vy, cls = '') => html`<span class="dr-vat ${loai} ${cls}" style="--x:${vx};--y:${vy}" aria-hidden="true">${hinh(ve[{ cau: 'cau', cay: 'cayHoa', thuyen: 'thuyen', chim: 'chim', sen: 'sen', bui: 'buiHoa' }[loai]])}</span>`;
  // Bản đồ rộng (máy tính) có thêm đầm sen, bụi hoa ở khoảng trống dưới mỗi khúc đường
  const them = lt.p.slice(1).map((b, i) => {
    const a = lt.p[i], cao = b.y - a.y;
    return vat(i % 2 ? 'bui' : 'sen', a.x < 50 ? 31 : 69, s2(a.y + cao * .8), 'lon');
  });
  return html`
  <svg class="dr-nen" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path class="dr-nui xa" d="M0 15C7 12 11 6 18 7S29 13 36 10 47 3 55 6 66 13 74 10 88 4 100 11V15Z"/>
    <path class="dr-nui" d="M0 16C9 15 15 10 24 11.500S38 16 47 13 62 9 70 12.500 88 16 100 13.500V16Z"/>
    <path class="dr-song" d="${song}"/><path class="dr-gon" d="${song}"/>
    <path class="dr-vien" d="${duong}"/><path class="dr-mat" d="${duong}"/><path class="dr-tim" d="${duong}"/>
    <path class="dr-da-di" d="${daDi}"/>
  </svg>
  ${n === 1
    ? [vat('cau', 12, 63), vat('cay', 87, 63), vat('thuyen', 82, ys - 3), vat('chim', 76, 12), vat('sen', 14, 93), vat('bui', 86, 94), vat('cay', 27, 86, 'lon'), vat('cau', 74, 87, 'lon')]
    : [lt.p.map((p, i) => vat(i % 2 ? 'cay' : 'cau', p.x < 50 ? 91 : 9, s2(p.y + 1))), them, vat('thuyen', 9, s2(ys + 1)), vat('chim', 64, 7), vat('bui', 66, s2(lt.p[0].y - 3), 'lon')]}
  <ol class="dr-cac-diem" aria-label="Các buổi lễ trên sơ đồ">
    ${ds.map((t, k) => html`
    <li class="dr-diem ${n === 1 ? 'giua' : lt.p[k].x < 50 ? 'trai' : 'phai'}${k === dich ? ' dich' : ''}" data-ev="${t.i}" style="--x:${lt.p[k].x};--y:${lt.p[k].y};--k:${k}">
      <span class="dr-hinh" aria-hidden="true">${hinh(ve.hinh[k === dich && t.loai !== 'nhatho' ? 'cong' : t.loai] || ve.hinh.nha)}</span>
      <div class="dr-nhan">
        ${t.gio ? html`<span class="dr-gio">${t.gio}${nhieuNgay ? html` <small>${t.ngan}</small>` : ''}</span>` : ''}
        <span class="dr-le">${t.le}</span>
        ${t.noi ? html`<span class="dr-noi">${t.noi}</span>` : ''}
      </div>
    </li>`)}
  </ol>
  <span class="dr-xe${lat ? ' lat' : ''}" style="--x:${s2(x)};--y:${s2(y)}" aria-hidden="true">${hinh(ve.xe)}</span>
  <span class="dr-chu-thich">Sơ đồ minh hoạ</span>`;
}

const soTram = ds => Math.min(ds.length, 4);

// Bìa và cảnh đầu dùng chung một khung để hai lớp chồng khít khi bìa mờ đi
function trangDau(ctx, { bia }) {
  const { names: n, texts: t } = ctx;
  const tram = cacTram(ctx);
  const chon = tram.find(x => x.chinh) || tram[0];
  const dai = Math.max(doDai(n.first), doDai(n.second));
  const ten = html`<span>${n.first}</span> <i>và</i> <span>${n.second}</span>`;
  return html`
  <div class="dr-man">
    <header class="dr-dau">
      <span class="dr-dinh" aria-hidden="true">${hinh(ve.cumHoa)}</span>
      <span class="dr-treo t" aria-hidden="true">${hinh(ve.denLong)}</span>
      <span class="dr-treo p" aria-hidden="true">${hinh(ve.denLong)}</span>
      <p class="dr-moi">${t.kinhMoi} <b>${ctx.guest('Quý khách')}</b></p>
      ${bia ? html`<p class="dr-ten" style="--dai:${dai}">${ten}</p>` : html`<h1 class="dr-ten" style="--dai:${dai}">${ten}</h1>`}
      <span class="dr-an" aria-hidden="true">${hinh(ve.dauHy)}</span>
    </header>
    <div class="dr-ban-do dr-n${soTram(tram)}" data-bia="${bia ? '1' : ''}" data-tram="${JSON.stringify(tram)}">${veBanDo(tram, bia)}</div>
    <div class="dr-chan">
      <p class="dr-ngay" data-o="ngay">${chon.ngay}</p>
      <p class="dr-buoi" data-o="buoi">${dongBuoi(chon)}</p>
      ${bia
        ? html`<button type="button" class="dr-nut" data-open>Mở thiệp</button>`
        : html`<a class="dr-nut" href="#xac-nhan">Xác nhận tham dự</a>`}
    </div>
  </div>`;
}

// Khách theo nhóm (?n=): bản đồ và dòng ngày giờ chỉ ghi buổi họ được mời
function theoNhom(el, ctx) {
  const moi = ctx.group?.events || [];
  const ban = el.querySelector('.dr-ban-do');
  if (!moi.length || !ban) return;
  const tatCa = JSON.parse(ban.dataset.tram || '[]');
  const duoc = tatCa.filter(t => moi.includes(t.i));
  if (!duoc.length || duoc.length === tatCa.length) return;
  // Không được mời buổi chính thì xe tới buổi đầu tiên khách được mời
  const chon = duoc.find(t => t.chinh) || duoc[0];
  const ds = duoc.map(t => ({ ...t, chinh: t === chon }));
  ban.className = `dr-ban-do dr-n${soTram(ds)}`;
  ban.dataset.tram = JSON.stringify(ds);
  ban.innerHTML = toStr(veBanDo(ds, !!ban.dataset.bia));
  el.querySelector('[data-o="ngay"]').textContent = chon.ngay;
  el.querySelector('[data-o="buoi"]').textContent = dongBuoi(chon);
}

// Xe hoa chạy theo đường, vạch đỏ vẽ dần phía sau
function chayXe(el, ms = 680) {
  const ban = el.querySelector('.dr-ban-do'), xe = ban?.querySelector('.dr-xe'), vet = ban?.querySelector('.dr-da-di');
  if (!xe || !vet) return;
  const ds = toiDaBon(JSON.parse(ban.dataset.tram || '[]'));
  const dich = Math.max(0, ds.findIndex(t => t.chinh));
  const { diem, dau } = tuyen(loTrinh(ds.length), dich);
  const rong = ban.clientWidth || 1, cao = ban.clientHeight || 1;
  // Quãng đường đo theo điểm ảnh để xe chạy đều dù khung bản đồ cao hay rộng
  const dai = [0];
  for (let k = 1; k < diem.length; k++) dai.push(dai[k - 1] + Math.hypot((diem[k][0] - diem[k - 1][0]) * rong, (diem[k][1] - diem[k - 1][1]) * cao));
  const tu = dai[dau], toi = dai.at(-1);
  const luc = performance.now();
  const buoc = nay => {
    const t = Math.min(1, Math.max(0, (nay - luc) / ms));
    const s = tu + (toi - tu) * (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const k = Math.max(1, t < 1 ? dai.findIndex(d => d >= s) : diem.length - 1);
    const a = diem[k - 1], b = diem[k];
    const f = t < 1 ? Math.max(0, Math.min(1, (s - dai[k - 1]) / (dai[k] - dai[k - 1] || 1))) : 1;
    const q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    xe.style.setProperty('--x', s2(q[0]));
    xe.style.setProperty('--y', s2(q[1]));
    xe.classList.toggle('lat', b[0] < a[0] - .001);
    vet.setAttribute('d', duongGap([...diem.slice(0, k), q]));
    if (t < 1) requestAnimationFrame(buoc);
  };
  requestAnimationFrame(buoc);
}

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
export function chiaAnh(ctx) {
  const groom = ctx.img('groom', 1);
  let bride = ctx.img('bride', 2);
  if (bride === groom) bride = '';
  const dung = new Set([groom, bride].filter(Boolean));
  let thanks = ctx.data.images?.thanks ? ctx.img('thanks') : '';
  if (dung.has(thanks)) thanks = '';
  if (thanks) dung.add(thanks);
  const conLai = [...new Set(ctx.album)].filter(s => !dung.has(s));
  if (!thanks && conLai.length > 1) thanks = conLai.pop();
  // Trạm trên đường được ảnh trước, nhưng luôn chừa ít nhất một ảnh cho album
  const n = ctx.events.length;
  const so = conLai.length > n ? n : Math.max(0, Math.min(n, conLai.length - 1));
  return { groom, bride, thanks, tram: conLai.slice(0, so), album: conLai.slice(so, so + 12) };
}

/* ---------- Mảnh trang trí dùng chung ---------- */
const tieuDe = (chu, cls = '') => html`<h2 class="${cls}">${chu}</h2><span class="dr-ngan" aria-hidden="true">${hinh(ve.cumHoa)}</span>`;
const gocHoa = () => html`<span class="dr-goc-hoa t" aria-hidden="true">${hinh(ve.gocHoa)}</span><span class="dr-goc-hoa p" aria-hidden="true">${hinh(ve.gocHoa)}</span>`;
// Dây đèn lồng giăng ngang
const dayDen = (n = 7) => html`
  <div class="dr-day-den" aria-hidden="true">
    <svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 1Q50 45 100 1"/></svg>
    ${Array.from({ length: n }, (_, k) => {
      const t = (k + .5) / n, u = 1 - t;
      return html`<i style="--x:${s2(t * 100)};--y:${s2(u * u + 90 * u * t + t * t)};--k:${k}">${hinh(ve.denLong)}</i>`;
    })}
  </div>`;

const duongDi = (ctx, e) => ctx.places.find(p => p.address && p.address === e.address)?.url
  || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');

function tram(ctx, e, i, anh) {
  const p = parts(e.date);
  const duong = duongDi(ctx, e);
  return html`
  <article class="dr-tram" data-ev="${i}">
    <i class="dr-moc" aria-hidden="true"></i>
    <div class="dr-tin">
      ${gioPhut(e.date) ? html`<p class="dr-gio-lon">${gioPhut(e.date)}</p>` : ''}
      <h3>${e.title || ctx.texts.ceremony}</h3>
      ${p ? html`<p class="dr-thu">${ngayGon(e.date)}</p>` : ''}
      ${e.lunar ? html`<p class="dr-am">${e.lunar}</p>` : ''}
      ${e.venue ? html`<p class="dr-ten-noi">${e.venue}</p>` : ''}
      ${e.address ? html`<p>${br(e.address)}</p>` : ''}
      ${duong || e.gcal ? html`<p class="dr-lien">
        ${duong ? html`<a class="di" href="${duong}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
        ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
      </p>` : ''}
    </div>
    <figure class="dr-buu dr-truot${anh ? '' : ' ve'}">
      ${anh
        ? html`<div class="dr-anh"><img src="${anh}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}" loading="lazy"></div>`
        : html`<div class="dr-canh" aria-hidden="true">${dayDen(5)}<div class="dr-canh-hinh">${hinh(ve.hinh[loaiNoi(e) === 'nhatho' ? 'nhatho' : e === ctx.main ? 'cong' : loaiNoi(e)])}</div></div>`}
      <span class="dr-chan-buu" aria-hidden="true">${hinh(ve.cumHoa)}</span>
      ${p ? html`<span class="dr-dau-buu" aria-hidden="true">${p.dd}.${p.mm}</span>` : ''}
    </figure>
  </article>`;
}

/* ---------- Hai người và gia đình ---------- */
const thuTu = ctx => ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
// Gia đình theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên trên thiệp
function nhaCua(ctx, vai) {
  const ben = f => String(f.side || '').normalize('NFC');
  if (ctx.families.some(f => /trai|gái/i.test(ben(f)))) return ctx.families.find(f => (vai === 'groom' ? /trai/i : /gái/i).test(ben(f))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}
const boDanhXung = s => cat(s).replace(/^(ông|bà)\s+/i, '');
function nguoi(ctx, vai, src) {
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const d = ctx.data[vai] || {};
  const nha = nhaCua(ctx, vai);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const con = [cha && `ông ${cha}`, me && `bà ${me}`].filter(Boolean).join(' và ');
  return html`
  <article class="dr-nguoi ${vai === 'groom' ? 'trai' : 'gai'}${src ? '' : ' khong-anh'}">
    ${src ? html`
    <figure class="dr-cong dr-truot">
      <div class="dr-anh"><img src="${src}" alt="${nhan} ${d.short}" loading="lazy"></div>
      ${gocHoa()}
    </figure>` : ''}
    <div class="dr-ly-lich">
      ${tieuDe(nhan)}
      <p class="dr-ho-ten">${d.full || d.short}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${nha?.address ? html`<p>${br(nha.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Chuyển động khi cuộn ---------- */
// Bưu thiếp và ảnh trượt vào (chỉ đổi vị trí, chữ luôn rõ)
function truot(el, ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(ds => ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add('dr-hien');
    xem.unobserve(d.target);
  }), { threshold: .08 });
  el.querySelectorAll('.dr-truot').forEach(x => { x.classList.add('dr-cho'); xem.observe(x); });
}

// Xe hoa trên con đường dọc trang đi theo vị trí đang đọc
function xeDoc(el, ctx) {
  const khung = el.querySelector('.dr-hanh-trinh');
  if (!khung) return;
  let hen = false;
  const dat = () => {
    hen = false;
    if (ctx.reduced) { khung.style.removeProperty('--tien'); return; }
    const r = khung.getBoundingClientRect();
    khung.style.setProperty('--tien', Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / (r.height || 1))).toFixed(4));
  };
  const goi = () => { if (!hen) { hen = true; requestAnimationFrame(dat); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('motion', goi);
  goi();
}

// Lịch và đếm ngược theo buổi khách được mời
function lichTheoNhom(el, ctx) {
  const moi = ctx.group?.events || [];
  const khung = el.querySelector('.dr-vom');
  if (!moi.length || !khung || moi.includes(+khung.dataset.chinh)) return;
  const tatCa = JSON.parse(khung.dataset.ngay || '[]');
  const e = moi.map(i => tatCa[i]).filter(x => x?.date).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!e) return;
  khung.querySelector('[data-o="ngay-moi"]').textContent = ngayDu(e.date);
  const am = khung.querySelector('[data-o="am"]');
  am.textContent = e.lunar;
  am.hidden = !e.lunar;
  khung.querySelector('[data-o="lich"]').innerHTML = toStr(calendar({}, { date: e.date }));
  el.querySelector('[data-sh="countdown"]')?.setAttribute('data-target', e.date);
  const cuoi = el.ownerDocument.querySelector('[data-o="ngay-cuoi"]');
  if (cuoi) cuoi.textContent = ngayDu(e.date);
}

/* ---------- Bảng màu ---------- */
const bien = mau => Object.fromEntries(Object.entries(mau).map(([k, v]) => [`--dr-${k}`, v]));
const GIAY_CAT = bien({
  giay: '#f4ebd7', the: '#fffaf0', muc: '#25402f', son: '#a52823', do: '#ac2c27', 'do-chu': '#fffaf0',
  sau: '#25402f', 'sau-chu': '#fbf3e0', 'sau-nhan': '#f0c46a',
  song: '#a9ccd3', la: '#7f9d6c', ld: '#4f7248', ngoi: '#c4774c', hoa: '#e8928a', vang: '#e6ab2f', duong: '#ead9ae', tuong: '#fffaf0', net: '#25402f', than: '#3c5a3f',
});
const SON_THAM = bien({
  giay: '#f8ebe0', the: '#fffaf5', muc: '#4a171c', son: '#9e1528', do: '#a8172c', 'do-chu': '#fff6ee',
  sau: '#58121c', 'sau-chu': '#fdeee2', 'sau-nhan': '#f3c777',
  song: '#bdd3cf', la: '#8b9b66', ld: '#596c3f', ngoi: '#b2543c', hoa: '#ec9993', vang: '#dea23a', duong: '#f0d2ba', tuong: '#fffaf5', net: '#4a171c', than: '#6b4a35',
});
const DEM_DEN = bien({
  giay: '#13251f', the: '#1c342b', muc: '#f5e9cd', son: '#ffa686', do: '#b53226', 'do-chu': '#fff3e2',
  sau: '#0a1813', 'sau-chu': '#f5e9cd', 'sau-nhan': '#f2c46a',
  song: '#2b5864', la: '#55805c', ld: '#35603f', ngoi: '#b8613c', hoa: '#e58f88', vang: '#f2b542', duong: '#d3bf92', tuong: '#f4e0b4', net: '#0b1712', than: '#83a886',
});

export default defineTheme({
  id: 'duong-ruoc-dau',
  name: 'Đường Rước Dâu',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#f4ebd7',
  fonts: 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Alegreya:ital,wght@0,500;0,800;1,500&display=swap',
  tagline: 'Bản đồ vẽ tay ngày cưới: xe hoa chạy theo đường đỏ qua từng buổi lễ.',
  gateMs: 880,
  moment: {
    id: 'xe-hoa',
    verb: 'drive',
    verbLabel: 'Xe hoa chạy tới tiệc',
    trigger: 'click',
    durationMs: 860,
    easing: 'cubic-bezier(.45, 0, .55, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 6, max: 16 },
    },
  },
  palettes: [
    { id: 'giay-cat', name: 'Giấy cát', swatch: ['#f4ebd7', '#25402f', '#ac2c27'], themeColor: '#f4ebd7', vars: GIAY_CAT },
    { id: 'son-tham', name: 'Son thắm', swatch: ['#f8ebe0', '#58121c', '#a8172c'], themeColor: '#f8ebe0', vars: SON_THAM },
    { id: 'dem-den', name: 'Đêm hội đèn', swatch: ['#13251f', '#f2c46a', '#b53226'], themeColor: '#13251f', vars: DEM_DEN },
  ],
  defaults: {
    texts: {
      kinhMoi: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      eventsTitle: 'Thời gian và địa điểm',
      rsvpLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
      thanks: 'đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  scenes: [
    /* ===== 1. Bìa: bản đồ chờ xe hoa lăn bánh ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => trangDau(ctx, { bia: true }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('[data-open]')?.addEventListener('click', () => {
          if (!ctx.reduced) chayXe(el);
          ctx.open();
        });
      },
    },

    /* ===== 2. Thiệp đã mở: xe đã tới tiệc ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => trangDau(ctx, { bia: false }),
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.dr-nut')?.addEventListener('click', e => {
          e.preventDefault();
          ctx.scene('xac-nhan')?.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
        });
        ambient(ctx, { shape: 'canh', colors: ['var(--dr-hoa)', 'var(--dr-do)', 'var(--dr-la)', 'var(--dr-hoa)', 'var(--dr-vang)'], count: 18 });
      },
    },

    /* ===== 3. Lời mời và lịch ===== */
    {
      id: 'loi-moi', label: 'Lễ thành hôn', provides: ['countdown'],
      render: ctx => {
        const { names: n, main, families, texts: t } = ctx;
        const when = main?.date || ctx.date;
        return html`
        <div class="dr-vom" data-chinh="${ctx.events.indexOf(main)}" data-ngay="${JSON.stringify(ctx.events.map(e => ({ date: e.date || '', lunar: e.lunar || '' })))}">
          <span class="dr-gian" aria-hidden="true">${hinh(ve.vomHoa)}</span>
          <h2>${t.ceremony}</h2>
          <p class="dr-loi">${t.kinhMoi} ${ctx.guest('Quý khách')} đến dự lễ thành hôn của</p>
          <p class="dr-doi"><span>${n.firstFull}</span> <i>và</i> <span>${n.secondFull}</span></p>
          <p class="dr-ngay-moi" data-o="ngay-moi">${ngayDu(when)}</p>
          <p class="dr-am" data-o="am" ${main?.lunar ? '' : raw('hidden')}>${main?.lunar || ''}</p>
          <p class="dr-mong">${families.length ? 'Hai gia đình' : 'Chúng tôi'} rất mong được đón tiếp.</p>
          <div data-o="lich">${calendar(ctx, { date: when })}</div>
        </div>
        <div class="dr-dem">
          <p>Đếm ngược đến ngày cưới</p>
          ${countdown(ctx, { done: 'Chúng tôi đã về chung một nhà' })}
        </div>`;
      },
      mount: lichTheoNhom,
    },

    /* ===== 4. Con đường: mỗi buổi lễ một trạm ===== */
    {
      id: 'hanh-trinh', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'], when: ctx => ctx.events.length > 0,
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`
        <header class="dr-tieu">
          ${tieuDe(ctx.texts.eventsTitle)}
          <p>Bản đồ trên thiệp là sơ đồ minh hoạ. Nút “Chỉ đường” mở bản đồ theo địa chỉ thật.</p>
        </header>
        <div class="dr-hanh-trinh">
          <div class="dr-truc" aria-hidden="true"><i></i><span>${hinh(ve.xeTren)}</span></div>
          ${cacBuoi(ctx).map(({ e, i }, k) => tram(ctx, e, i, anh.tram[k]))}
        </div>`;
      },
      mount(el, ctx) { truot(el, ctx); xeDoc(el, ctx); },
    },

    /* ===== 5. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`${thuTu(ctx).map(v => nguoi(ctx, v, anh[v]))}`;
      },
      mount: truot,
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album-cuoi', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${dayDen(7)}
        ${tieuDe('Album ảnh cưới')}
        <div class="dr-xep">${chiaAnh(ctx).album.map((src, i) => html`
          <figure class="dr-buu dr-truot"><div class="dr-anh"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></div></figure>`)}
        </div>`,
      mount: truot,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="dr-to">
          ${gocHoa()}
          ${tieuDe('Xác nhận tham dự')}
          <p class="dr-loi">${ctx.texts.rsvpLead}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>`,
    },

    /* ===== 8. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts }) => html`
        <div class="accounts">
          ${tieuDe('Mừng cưới')}
          <div class="dr-cac-bao">
            ${accounts.map(a => {
              const qr = qrUrl(a, 'Mung cuoi');
              return html`
              <article class="dr-bao dr-truot">
                <span class="dr-nap" aria-hidden="true"></span>
                <span class="dr-niem" aria-hidden="true">${hinh(ve.dauHy)}</span>
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qr ? html`<img class="dr-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="200" height="200" loading="lazy">` : ''}
                ${a.bank ? html`<p class="dr-nh">${a.bank}</p>` : ''}
                ${a.number ? html`<p class="dr-stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" class="dr-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              </article>`;
            })}
          </div>
        </div>`,
      mount: truot,
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="dr-so">
          <div class="dr-viet">
            ${tieuDe('Sổ lời chúc')}
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
          </div>
          ${wishList(ctx)}
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, main, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${dayDen(7)}
        <div class="dr-ket${thanks ? '' : ' khong-anh'}">
          ${thanks ? html`
          <figure class="dr-cong dr-truot">
            <div class="dr-anh"><img src="${thanks}" alt="${n.first} và ${n.second}" loading="lazy"></div>
            ${gocHoa()}
          </figure>` : html`<div class="dr-cong-ve-lon" aria-hidden="true">${hinh(ve.hinh.cong)}</div>`}
          <div class="dr-ket-chu">
            ${tieuDe('Lời cảm ơn')}
            <p class="dr-loi">Cảm ơn ${ctx.guest('quý khách')} ${t.thanks}</p>
            <p class="dr-ky"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
            <p data-o="ngay-cuoi">${ngayDu(main?.date || date)}</p>
          </div>
        </div>`;
      },
      mount: truot,
    },
  ],
});

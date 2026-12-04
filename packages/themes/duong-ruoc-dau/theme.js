// Mẫu "Đường Rước Dâu": tấm thiệp bản đồ gấp nếp, đỏ son, vàng ép, dây tơ hồng.
//   Bìa: thiệp bản đồ đang đóng (mặt thiệp đỏ chữ hỷ, dây tơ buộc ngang, bốn nếp bản đồ lấp ló).
//   Bấm "Mở thiệp": dây tơ tuột, mặt thiệp lật lên, các nếp bản đồ bung ra như đàn xếp, xe hoa chạy theo con đường tới tiệc,
//   rồi ảnh cưới loang ra từ chỗ xe dừng. Mỗi lần lướt tới (xuống hoặc lên) các khối diễn lại; xe hoa chạy theo cuộn trang.
// Số trạm lấy từ danh sách buổi lễ (bản đồ vẽ tối đa 4). Bản đồ chỉ là sơ đồ; "Chỉ đường" dùng địa chỉ thật.
// Hình vẽ là ảnh trong art/ (vẽ bằng tools/ve-anh.mjs). Bản nhẹ đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, raw, toStr, rsvpForm, wishForm, wishList, countdown, calendar, ambient, reveal, qrUrl, mapUrl, parts, burst, hoverFx, perform, dragOpen, parallax } from '@sayhello/engine';
import { RONG, CAO, TRAM, choTram, duongToi, huongDen } from './duong.js';

const cat = s => String(s || '').trim();
const doDai = s => [...String(s).normalize('NFC')].length;
const gioPhut = iso => { const p = parts(iso); return p && /T\d{2}/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const ngayDu = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : ''; };
const ngayGon = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : ''; };
const s2 = x => Math.round(x * 100) / 100;
// Tua dây tơ: chuỗi SVG tĩnh tự sinh, không chứa dữ liệu thiệp
const TUA = raw(Array.from({ length: 11 }, (_, i) => `<path d="M${54 + i * 1.2} 122Q${40 + i * 4} 176 ${38 + i * 4.4} ${206 + (i % 3) * 6}" stroke="${i % 3 ? '#c4271f' : '#e6b653'}" fill="none"/>`).join(''));

/* ---------- Buổi lễ thành trạm trên bản đồ ---------- */
// Loại công trình vẽ ở trạm, đoán theo tên nơi và tên lễ
export function loaiNoi(e) {
  const s = `${e.venue || ''} ${e.title || ''}`.normalize('NFC').toLowerCase();
  if (/nhà thờ|thánh đường|giáo xứ|giáo đường|hôn phối/.test(s)) return 'tho';
  if (/nhà hàng|trung tâm|khách sạn|sảnh|hội nghị|resort|palace|center|centre|hotel/.test(s)) return 'sanh';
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
      ngan: p ? `${p.d}/${p.mo}` : '',
      tai: diaDiem && ctx.city && !diaDiem.includes(ctx.city) ? `${diaDiem}, ${ctx.city}` : diaDiem || ctx.city,
    };
  });
}

// Bản đồ chỉ đủ chỗ cho bốn trạm: luôn giữ buổi chính, còn lại lấy theo thứ tự
function toiDaBon(ds) {
  if (ds.length <= 4) return ds;
  const chinh = ds.find(t => t.chinh);
  const chon = new Set([...(chinh ? [chinh] : []), ...ds.filter(t => t !== chinh)].slice(0, 4));
  return ds.filter(t => chon.has(t));
}

/* ---------- Bản đồ ---------- */
// gap: bìa, bản đồ là bốn nếp giấy xếp chồng để bung ra như đàn xếp; ngược lại là một tờ liền
function veBan(tatCa, { gap = false, tieu = '' } = {}) {
  const ds = toiDaBon(tatCa);
  const cho = choTram(ds.length);
  const dich = Math.max(0, ds.findIndex(t => t.chinh));
  const jd = cho[dich];
  const nhieuNgay = new Set(ds.map(t => t.ngan)).size > 1;
  const [x, y] = TRAM[jd];
  const nen = gap
    ? [0, 1, 2, 3].map(k => html`<i class="dr-nep-ban" style="--k:${k};background-position:0 ${s2(k * 100 / 3)}%"><b></b></i>`)
    : html`<i class="dr-ban-nen"></i>`;
  return html`
  <div class="dr-ban${gap ? ' dr-ban-gap' : ''}" data-dich="${jd}" data-cho="${cho.join(',')}">
    ${nen}
    <div class="dr-ban-lop">
      <svg class="dr-ban-svg" viewBox="0 0 ${RONG} ${CAO}" aria-hidden="true" focusable="false">
        <path class="dr-chi-vien" d="${duongToi(jd)}" pathLength="1"/>
        <path class="dr-chi" d="${duongToi(jd)}" pathLength="1"/>
        ${cho.map((j, k) => html`<path class="dr-mc" data-k="${k}" d="${duongToi(j)}"/>`)}
      </svg>
      ${tieu ? html`<p class="dr-ban-tieu">${tieu}</p>` : ''}
      <ol class="dr-cac-diem" aria-label="Các buổi lễ trên sơ đồ">
        ${ds.map((t, k) => {
          const [px, py] = TRAM[cho[k]];
          return html`
        <li class="dr-diem ${px < RONG / 2 ? 'trai' : 'phai'}${k === dich ? ' dich' : ''} da-toi" data-ev="${t.i}" style="--x:${s2(px / RONG * 100)};--y:${s2(py / CAO * 100)};--k:${k}">
          <span class="dr-vat ${k === dich && t.loai !== 'tho' ? 'cong' : t.loai}" aria-hidden="true"></span>
          <span class="dr-so" aria-hidden="true">${k + 1}</span>
          <div class="dr-nhan">
            ${t.gio ? html`<span class="dr-gio">${t.gio}${nhieuNgay ? html` <small>${t.ngan}</small>` : ''}</span>` : ''}
            <span class="dr-le">${t.le}</span>
            ${t.noi ? html`<span class="dr-noi">${t.noi}</span>` : ''}
          </div>
        </li>`;
        })}
      </ol>
      <span class="dr-xe" style="--x:${s2(x / RONG * 100)};--y:${s2(y / CAO * 100)};--g:${huongDen(jd)}deg" aria-hidden="true"></span>
    </div>
  </div>`;
}

/* ---------- Xe hoa chạy theo đường ---------- */
// Đo đường một lần: độ dài tới từng trạm và tới chỗ dừng
function doDuong(ban) {
  const chi = ban.querySelector('.dr-chi');
  if (!chi) return null;
  const tong = chi.getTotalLength();
  const moc = [...ban.querySelectorAll('.dr-mc')].map(p => p.getTotalLength());
  return { chi, tong, moc, xe: ban.querySelector('.dr-xe'), diem: [...ban.querySelectorAll('.dr-diem')], vien: ban.querySelector('.dr-chi-vien') };
}
// Đặt xe tại đoạn đường dài L (tính từ mép bản đồ); trạm nào xe đã qua thì sáng lên
function datXe(d, L) {
  L = Math.max(0, Math.min(d.tong, L));
  const a = d.chi.getPointAtLength(L), b = d.chi.getPointAtLength(Math.min(d.tong, L + 3)), c = d.chi.getPointAtLength(Math.max(0, L - 3));
  const [u, v] = L < d.tong - 3 ? [a, b] : [c, a];
  d.xe.style.setProperty('--x', s2(a.x / RONG * 100));
  d.xe.style.setProperty('--y', s2(a.y / CAO * 100));
  d.xe.style.setProperty('--g', `${Math.round(Math.atan2(v.y - u.y, v.x - u.x) * 180 / Math.PI + 90)}deg`);
  const off = String(s2(1 - L / d.tong));
  d.chi.style.strokeDashoffset = off;
  d.vien.style.strokeDashoffset = off;
  d.diem.forEach((li, k) => li.classList.toggle('da-toi', L >= (d.moc[k] ?? d.tong) - 6));
}
const em = t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/* ---------- Bìa: mở thiệp bản đồ ---------- */
const NGHI_THUC = 1950;
function boDaiHoi(ban, cao) {
  // Bốn nếp giấy xếp chồng rồi bung như đàn xếp: nếp chẵn gập một chiều, nếp lẻ gập chiều ngược lại, mép nối khít nhau
  const nep = [...ban.querySelectorAll('.dr-nep-ban')];
  const gocDau = 84, h = cao / 4;
  nep.forEach((el, k) => {
    const dau = (k % 2 ? -1 : 1);
    const khung = Array.from({ length: 36 }, (_, i) => {
      const t = i / 35, phi = gocDau * (1 - em(t));
      return { offset: t, transform: `translateY(${(k - 1.5) * h * (Math.cos(phi * Math.PI / 180) - 1)}px) rotateX(${dau * phi}deg)` };
    });
    el.animate(khung, { duration: 900, delay: 330, fill: 'both', easing: 'linear' });
    el.querySelector('b')?.animate(Array.from({ length: 12 }, (_, i) => ({ offset: i / 11, opacity: .62 * Math.sin(gocDau * (1 - em(i / 11)) * Math.PI / 180) * (k % 2 ? 1 : .55) })), { duration: 900, delay: 330, fill: 'both', easing: 'linear' });
  });
}
const MAU_BUNG = ['#f3dc9c', '#d6362b', '#fff1d0', '#c9a04e', '#f2564a'];
function cuaBanDo(el, ctx) {
  const bia = el.querySelector('.dr-bia');
  let hen = 0;
  const vao = () => { clearTimeout(hen); bia?.classList.add('dr-fin'); ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', vao);
  const mo = (x, y) => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('dr-mo')) return;
    // Hạt vàng đỏ bung ra từ đúng điểm bấm
    burst(ctx, x, y, { colors: MAU_BUNG, count: 18, size: 9, spread: 130 });
    const ban = bia.querySelector('.dr-ban-gap');
    const d = ban && doDuong(ban);
    if (!d) return vao();
    const r = ban.getBoundingClientRect(), g = bia.getBoundingClientRect();
    // Ảnh cưới loang ra từ chỗ xe dừng
    const dich = TRAM[+ban.dataset.dich];
    bia.style.setProperty('--tx', `${Math.round(r.left - g.left + dich[0] / RONG * r.width)}px`);
    bia.style.setProperty('--ty', `${Math.round(r.top - g.top + dich[1] / CAO * r.height)}px`);
    datXe(d, 0);
    bia.classList.add('dr-mo');
    tungVang(bia);
    boDaiHoi(ban, r.height);
    // Xe chạy từ khi bản đồ đã mở gần hết tới khi ảnh loang ra
    const t0 = performance.now() + 1060, ms = 700;
    const buoc = now => {
      if (!bia.isConnected || ctx.opened) return;
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      datXe(d, d.tong * em(t));
      if (t < 1) requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
    hen = setTimeout(vao, NGHI_THUC);
  };
  // Điểm bấm: chuột thì đúng con trỏ, bàn phím thì giữa phần tử
  const diem = (e, t) => {
    if (e.detail || e.clientX || e.clientY) return [e.clientX, e.clientY];
    const r = t.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const nut = el.querySelector('[data-open]');
  nut?.addEventListener('click', e => mo(...diem(e, nut)));
  // Nơ dây tơ cũng là nút mở thiệp
  const no = el.querySelector('.dr-nut-day');
  no?.addEventListener('click', e => mo(...diem(e, no)));
  no?.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    mo(...diem({ detail: 0 }, no));
  });
  // Rê chuột: nơ và tấm thiệp nghiêng theo con trỏ, nút sáng theo con trỏ
  hoverFx(ctx, el.querySelectorAll('.dr-nut-day'), { tilt: 14 });
  hoverFx(ctx, el.querySelectorAll('.dr-tap'), { tilt: 3.5 });
  hoverFx(ctx, el.querySelectorAll('.dr-chan .dr-nut'), { tilt: 0 });
}
// Ánh vàng bung ra khi xe tới đích
function tungVang(bia) {
  const lop = bia.querySelector('.dr-bung');
  if (!lop || lop.childElementCount) return;
  for (let i = 0; i < 48; i++) {
    const m = document.createElement('i');
    const goc = i * 2.39996, xa = 80 + (i * 61) % 280;
    m.style.setProperty('--dx', `${Math.round(Math.cos(goc) * xa)}px`);
    m.style.setProperty('--dy', `${Math.round(Math.sin(goc) * xa)}px`);
    m.style.setProperty('--q', `${(i * 83) % 600 - 300}deg`);
    m.style.setProperty('--co', `${5 + (i * 29) % 11}px`);
    m.style.setProperty('--tr', `${(i * 41) % 240}ms`);
    if (i % 4 === 0) m.className = 'do';
    lop.append(m);
  }
}

/* ---------- Bản đồ trong thiệp: xe chạy theo cuộn trang ---------- */
function banTheoCuon(el, ctx) {
  if (ctx.reduced) return;
  const ban = el.querySelector('.dr-ban');
  const cacTheTram = [...el.querySelectorAll('.dr-tram')].filter(x => !x.hidden);
  const d = ban && doDuong(ban);
  if (!d) return;
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) return;
    const vh = innerHeight || 1;
    const rb = ban.getBoundingClientRect();
    if (rb.bottom < -200 || rb.top > vh + 200) return;
    let L;
    if (matchMedia('(min-width: 900px)').matches && cacTheTram.length > 1) {
      // Bản đồ ghim bên trái: xe tới trạm nào thì thẻ trạm đó đang ở giữa màn hình
      const y = vh * .5, cs = cacTheTram.map(x => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; });
      const mocL = [0, ...d.moc.slice(0, cs.length)];
      if (y <= cs[0]) L = d.moc[0] * Math.max(0, 1 - (cs[0] - y) / (vh * .5));
      else if (y >= cs.at(-1)) L = d.tong;
      else {
        let i = 0;
        while (i < cs.length - 2 && y > cs[i + 1]) i++;
        const f = (y - cs[i]) / (cs[i + 1] - cs[i] || 1);
        L = mocL[i + 1] + (mocL[i + 2] - mocL[i + 1]) * Math.max(0, Math.min(1, f));
      }
    } else {
      L = d.tong * em(Math.max(0, Math.min(1, (vh * .86 - rb.top) / (rb.height * .78))));
    }
    datXe(d, L);
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('motion', goi);
  goi();
}

// Khách theo nhóm (?n=): bản đồ, dòng ngày giờ và cảnh đầu chỉ ghi buổi họ được mời
function theoNhom(el, ctx) {
  const moi = ctx.group?.events || [];
  const khung = el.querySelector('[data-tram]');
  if (!moi.length || !khung) return;
  const tatCa = JSON.parse(khung.dataset.tram || '[]');
  const duoc = tatCa.filter(t => moi.includes(t.i));
  if (!duoc.length || duoc.length === tatCa.length) return;
  const chon = duoc.find(t => t.chinh) || duoc[0];
  const ds = duoc.map(t => ({ ...t, chinh: t === chon }));
  const buoi = JSON.parse(khung.dataset.buoi || '[]');
  const chu = buoi[chon.i] || buoi[0];
  khung.querySelectorAll('[data-o]').forEach(x => { if (chu) x.textContent = chu[x.dataset.o] ?? ''; });
  khung.querySelector('.dr-ban')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: toStr(veBan(ds, { gap: khung.querySelector('.dr-ban-gap') !== null, tieu: khung.querySelector('.dr-ban-tieu')?.textContent || '' })) }).firstElementChild);
}

// Chữ của một buổi lễ trên bìa và màn đầu
function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = gioPhut(when);
  return {
    ngay: p ? `${p.weekday}, ${p.dd}.${p.mm}.${p.y}` : '',
    thu: p?.weekday || '', so: p ? String(p.d) : '', thang: p ? `Tháng ${p.mo}` : '', nam: p ? String(p.y) : '',
    gio: gio ? `Lúc ${gio}` : '', noi: noi && tp ? `${noi},` : noi, tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);

const doiTen = ctx => html`<span>${ctx.names.first}</span> <i>và</i> <span>${ctx.names.second}</span>`;
const coTen = ctx => Math.max(8, doDai(ctx.names.first), doDai(ctx.names.second));

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
export function chiaAnh(ctx) {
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
  return { hero, groom, bride, thanks, album: kho.slice(0, 12) };
}

/* ---------- Mảnh trang trí ---------- */
const hinh = cls => html`<span class="dr-h ${cls}" aria-hidden="true"></span>`;
// Thẻ giữ chỗ trên bìa (chỉ máy tính): cùng khung, cùng cỡ với thẻ ở màn đầu để cảnh mở khớp khít
const theMa = (ctx, chu) => html`
  <div class="dr-the-dau dr-the-ma" aria-hidden="true">
    ${gocVang()}
    <span class="dr-h dr-hy-the"></span>
    <p class="dr-le-dau">${ctx.texts.ceremony}</p>
    <p class="dr-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
    <div class="dr-lich-dau">
      <p class="dr-thu">${o(chu, 'thu')}</p>
      <p class="dr-so-ngay">${o(chu, 'so', 'b')}</p>
      <p class="dr-thang">${o(chu, 'thang')} ${o(chu, 'nam')}</p>
    </div>
    <p class="dr-noi-dau">${o(chu, 'gio')} <span class="dr-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>
    ${!ctx.has('rsvp') ? '' : html`<p><span class="dr-nut">Xác nhận tham dự</span></p>`}
  </div>`;
const tieuDe = (chu, phu = '') => html`
  <header class="dr-tieu dr-r r-roi">
    ${hinh('dr-hy-nho')}
    <h2>${chu}</h2>
    ${phu ? html`<p>${phu}</p>` : ''}
  </header>`;
const gocVang = () => html`<span class="dr-goc a" aria-hidden="true"></span><span class="dr-goc b" aria-hidden="true"></span><span class="dr-goc c" aria-hidden="true"></span><span class="dr-goc d" aria-hidden="true"></span>`;
const dayDen = n => html`<div class="dr-day-den" aria-hidden="true">${Array.from({ length: n }, (_, k) => html`<i style="--x:${s2((k + .5) / n * 100)};--k:${k}"></i>`)}</div>`;

const duongDi = (ctx, e) => ctx.places.find(p => p.address && p.address === e.address)?.url
  || (e.address || e.venue ? mapUrl({ address: [e.venue, e.address].filter(Boolean).join(', ') }) : '');

function tram(ctx, e, i, k, dich) {
  const p = parts(e.date);
  const duong = duongDi(ctx, e);
  const loai = e === ctx.main && loaiNoi(e) !== 'tho' ? 'cong' : loaiNoi(e);
  return html`
  <article class="dr-tram dr-r ${k % 2 ? 'r-phai' : 'r-trai'}" data-ev="${i}">
    <span class="dr-vat-lon ${loai}" aria-hidden="true"></span>
    <span class="dr-so-lon" aria-hidden="true">${k + 1}</span>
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
  </article>`;
}

/* ---------- Hai người và gia đình ---------- */
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);
// Gia đình theo chữ "trai", "gái"; không ghi rõ thì theo thứ tự tên trên thiệp
function nhaCua(ctx, vai) {
  const ben = f => String(f.side || '').normalize('NFC');
  if (ctx.families.some(f => /trai|gái/i.test(ben(f)))) return ctx.families.find(f => (vai === 'groom' ? /trai/i : /gái/i).test(ben(f))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}
const boDanhXung = s => cat(s).replace(/^(ông|bà)\s+/i, '');
function nguoi(ctx, vai, src, thu) {
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const d = ctx.data[vai] || {};
  const nha = nhaCua(ctx, vai);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const con = [cha && `ông ${cha}`, me && `bà ${me}`].filter(Boolean).join(' và ');
  return html`
  <article class="dr-nguoi ${vai === 'groom' ? 'trai' : 'gai'}${src ? '' : ' khong-anh'}">
    ${src ? html`
    <figure class="dr-cong dr-r ${thu ? 'r-phai' : 'r-trai'}">
      <div class="dr-khung-anh dr-cuon"><img src="${src}" alt="${nhan} ${d.short}" loading="lazy"></div>
      ${hinh('dr-hoa-goc a')}${hinh('dr-hoa-goc b')}
    </figure>` : ''}
    <div class="dr-ly-lich dr-r r-len">
      <h2>${nhan}</h2>
      <p class="dr-ho-ten">${d.full || d.short}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${nha?.address ? html`<p>${br(nha.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Chuyển động theo cuộn: ảnh lớn trôi chậm hơn trang (chỉ transform) ---------- */
function troiTheoCuon(ctx) {
  if (ctx.reduced || typeof requestAnimationFrame !== 'function') return;
  const ds = [...document.querySelectorAll('.theme-duong-ruoc-dau .sh-scene .dr-cuon')];
  let cho = false;
  const ve = () => {
    cho = false;
    if (ctx.reduced) { ds.forEach(x => x.style.removeProperty('--p')); return; }
    const cao = innerHeight || 1;
    for (const x of ds) {
      const r = x.getBoundingClientRect();
      if (r.bottom < -80 || r.top > cao + 80) continue;
      const p = x.dataset.cuon === 'dau' ? -r.top / cao : (cao / 2 - (r.top + r.height / 2)) / cao;
      x.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', goi);
  ctx.on('motion', goi);
  goi();
}
// Đèn lồng ngoài màn hình thì tạm dừng đung đưa
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('dr-khuat', !e.isIntersecting)), { rootMargin: '60px 0px' });
  document.querySelectorAll('.theme-duong-ruoc-dau .sh-scene').forEach(el => xem.observe(el));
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
const SON_KEM = bien({ nen: '#4a0b10', son: '#93201d', reu: '#33493a', kem: '#f6ecd8', giay: '#fffaf0', vang: '#c9a04e', sang: '#f3dc9c', muc: '#3d1f18', hoa: '#8f1d1c' });
const REU_CO = bien({ nen: '#1c2f25', son: '#8f2a1f', reu: '#3b5646', kem: '#f2ebd6', giay: '#fdf9ee', vang: '#c5a258', sang: '#efd896', muc: '#2f2218', hoa: '#8c2a1f' });
const MAN_DO = bien({ nen: '#2e0c1a', son: '#7e1730', reu: '#3c4a38', kem: '#f6e9dc', giay: '#fff8f0', vang: '#cfa55a', sang: '#f4dc9e', muc: '#3a1a22', hoa: '#7e1730' });

export default defineTheme({
  touch: { shape: 'giay', colors: ['#e86b57', '#f6d98f', '#fff1d0'] },
  id: 'duong-ruoc-dau',
  name: 'Đường Rước Dâu',
  version: '1.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#4a0b10',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Charm:wght@400;700&family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap',
  tagline: 'Thiệp bản đồ gấp nếp: dây tơ tuột, bản đồ bung ra, xe hoa chạy tới tiệc cưới.',
  gateMs: 700,
  moment: {
    id: 'xe-hoa',
    verb: 'drive',
    verbLabel: 'Bản đồ bung nếp, xe hoa chạy',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, 0, .55, 1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh lớn đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  palettes: [
    { id: 'son-kem', name: 'Son và kem', swatch: ['#4a0b10', '#f6ecd8', '#c9a04e'], themeColor: '#4a0b10', vars: SON_KEM },
    { id: 'reu-co', name: 'Rêu cổ', swatch: ['#1c2f25', '#f2ebd6', '#c5a258'], themeColor: '#1c2f25', vars: REU_CO },
    { id: 'man-do', name: 'Mận đỏ', swatch: ['#2e0c1a', '#f6e9dc', '#cfa55a'], themeColor: '#2e0c1a', vars: MAN_DO },
  ],
  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      kinhMoi: 'Trân trọng kính mời',
      ceremony: 'Lễ thành hôn',
      eventsTitle: 'Thời gian và địa điểm',
      rsvpLead: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
      thanks: 'đã dành thời gian chung vui cùng gia đình chúng tôi.',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      kinhMoi: 'Trân trọng báo tin tới',
      thanks: 'đã chung niềm vui cùng gia đình chúng tôi.',
    },
    drop: ['hanh-trinh'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      ceremony: 'Lễ ăn hỏi',
      sauTen: 'đến dự lễ ăn hỏi của',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      kinhMoi: 'Trân trọng cảm ơn',
      sauTen: 'đã chung vui trong ngày cưới của',
      thanks: 'đã gửi lời chúc và chung vui cùng gia đình chúng tôi.',
    },
    drop: ['hanh-trinh'],
  },

  scenes: [
    /* ===== 1. Bìa: thiệp bản đồ đang đóng ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { names: n, texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const tr = cacTram(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="dr-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}" data-tram="${JSON.stringify(tr)}">
          <div class="dr-khu">
            <div class="dr-tap">
              <i class="dr-nep n3" aria-hidden="true"></i><i class="dr-nep n2" aria-hidden="true"></i><i class="dr-nep n1" aria-hidden="true"></i>
              <div class="dr-mat" aria-hidden="true">
                ${gocVang()}
                <span class="dr-h dr-hy"></span>
                <p class="dr-kicker">${t.moiCuoi}</p>
                <p class="dr-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
                <p class="dr-ngay-bia">${o(chu, 'ngay')}</p>
              </div>
              <div class="dr-day">
                <i class="dr-soi t" aria-hidden="true"></i><i class="dr-soi p" aria-hidden="true"></i>
                <svg class="dr-nut-day" viewBox="0 0 120 240" role="button" tabindex="0" aria-label="Mở thiệp" focusable="true">
                  <g fill="none" stroke-linecap="round">
                    <path d="M60 52C34 26 12 40 24 62C34 80 60 70 60 52C60 70 86 80 96 62C108 40 86 26 60 52Z" stroke="#5e0a0e" stroke-width="13"/>
                    <path d="M60 52C34 26 12 40 24 62C34 80 60 70 60 52C60 70 86 80 96 62C108 40 86 26 60 52Z" stroke="#d6362b" stroke-width="9"/>
                    <path d="M60 52C34 26 12 40 24 62C34 80 60 70 60 52C60 70 86 80 96 62C108 40 86 26 60 52Z" stroke="#f3cf7a" stroke-width="2" stroke-dasharray="2 5"/>
                  </g>
                  <circle cx="60" cy="56" r="14" fill="#c9a04e" stroke="#7a5214" stroke-width="2"/><circle cx="60" cy="56" r="7" fill="#a5241c"/>
                  <path d="M60 70V112" stroke="#c9a04e" stroke-width="6"/><rect x="48" y="108" width="24" height="14" rx="4" fill="#c9a04e" stroke="#7a5214" stroke-width="1.5"/>
                  <g stroke-width="3" stroke-linecap="round">${TUA}</g>
                </svg>
              </div>
            </div>
          </div>
          <footer class="dr-chan">
            ${gocVang()}
            <p class="dr-moi">${t.kinhMoi} <b>${ctx.guest('Quý khách')}</b></p>
            <p class="dr-buoi">${o(chu, 'gio')} <span class="dr-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>
            <button type="button" class="dr-nut" data-open data-ritual>Mở thiệp</button>
            <button type="button" class="dr-bo-qua" data-skip>Xem thiệp ngay</button>
          </footer>
          <div class="dr-ban-bia" aria-hidden="true">${veBan(tr, { gap: true, tieu: t.ceremony })}</div>
          ${hero ? theMa(ctx, chu) : ''}
          <div class="dr-tran" aria-hidden="true">${hero ? html`<figure class="dr-tran-anh"><img src="${hero}" alt=""></figure>` : ''}</div>
          <div class="dr-bung" aria-hidden="true"></div>
          <span class="dr-loe" aria-hidden="true"></span>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        cuaBanDo(el, ctx);
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.dr-tap', direction: 'down' });
      },
    },

    /* ===== 2. Màn đầu: ảnh lớn, tên, ngày giờ nơi ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="dr-hero${hero ? '' : ' khong-anh'}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}" data-tram="${JSON.stringify(cacTram(ctx))}">
          <figure class="dr-hero-anh dr-cuon" data-cuon="dau">${hero ? html`<img src="${hero}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}">` : ''}</figure>
          <span class="dr-den t dr-r r-roi" aria-hidden="true"></span><span class="dr-den p dr-r r-roi" aria-hidden="true"></span>
          <div class="dr-the-dau">
            ${gocVang()}
            <span class="dr-h dr-hy-the dr-r r-no" aria-hidden="true"></span>
            <p class="dr-le-dau dr-r r-len">${t.ceremony}</p>
            <h1 class="dr-doi dr-r r-to" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <div class="dr-lich-dau dr-r r-len">
              <p class="dr-thu">${o(chu, 'thu')}</p>
              <p class="dr-so-ngay">${o(chu, 'so', 'b')}</p>
              <p class="dr-thang">${o(chu, 'thang')} ${o(chu, 'nam')}</p>
            </div>
            <p class="dr-noi-dau dr-r r-len">${o(chu, 'gio')} <span class="dr-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>
            ${!ctx.has('rsvp') ? '' : html`<p class="dr-r r-to"><a class="dr-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.dr-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        ambient(ctx, { shape: 'canh', colors: ['#e86b57', '#f2c65a', '#fff1d0', '#d8433c'], count: 15, size: 1.65 });
        // Mọi khối trong thiệp diễn lại mỗi lần lướt tới, cả xuống lẫn lên
        reveal(ctx, '.theme-duong-ruoc-dau .sh-scene .dr-r', { step: 110 });
        perform(ctx, '.theme-duong-ruoc-dau', { colors: ['#e86b57', '#f6d98f', '#fff1d0', '#d8433c'] });
        troiTheoCuon(ctx);
        tamDung(ctx);
        // Rê chuột: nút sáng theo con trỏ
        hoverFx(ctx, '.theme-duong-ruoc-dau .sh-scene :is(.dr-nut, .dr-lien a, .sh-btn, .dr-chep)', { tilt: 0 });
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
          ${gocVang()}
          ${hinh('dr-hy-to dr-r r-no')}
          <p class="dr-kinh dr-r r-len">${t.kinhMoi}<b>${ctx.guest('Quý khách')}</b>${t.sauTen ?? (ctx.announce ? '' : 'đến dự lễ thành hôn của')}</p>
          <h2 class="dr-r r-to">${t.ceremony}</h2>
          <p class="dr-cap dr-r r-len"><span>${n.firstFull}</span> <i>và</i> <span>${n.secondFull}</span></p>
          <p class="dr-ngay-moi dr-r r-len" data-o="ngay-moi">${ngayDu(when)}</p>
          <p class="dr-am dr-r r-len" data-o="am" ${main?.lunar ? '' : raw('hidden')}>${main?.lunar || ''}</p>
          <p class="dr-mong dr-r r-len">${families.length ? 'Hai gia đình' : 'Chúng tôi'} ${ctx.announce ? 'xin chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'trân trọng cảm ơn quý khách.' : 'rất mong được đón tiếp.'}</p>
          <div class="dr-lich dr-r r-gap" data-o="lich">${calendar(ctx, { date: when })}</div>
        </div>
        ${!ctx.has('countdown') ? '' : html`<div class="dr-dem dr-r r-len">
          <p>${ctx.kind === 'an-hoi' ? 'Đếm ngược đến ngày ăn hỏi' : 'Đếm ngược đến ngày cưới'}</p>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>`}`;
      },
      mount: lichTheoNhom,
    },

    /* ===== 4. Con đường: bản đồ lớn, mỗi buổi lễ một trạm ===== */
    {
      id: 'hanh-trinh', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'], when: ctx => ctx.events.length > 0,
      render: ctx => html`
        ${dayDen(6)}
        ${tieuDe(ctx.texts.eventsTitle, 'Bản đồ trên thiệp là sơ đồ minh hoạ. Nút “Chỉ đường” mở bản đồ theo địa chỉ thật.')}
        <div class="dr-hanh-trinh" data-tram="${JSON.stringify(cacTram(ctx))}">
          <div class="dr-ban-ghim dr-r r-gap">${veBan(cacTram(ctx), { tieu: ctx.texts.ceremony })}</div>
          <div class="dr-cac-tram">${cacBuoi(ctx).map(({ e, i }, k) => tram(ctx, e, i, k))}</div>
        </div>`,
      mount(el, ctx) { banTheoCuon(el, ctx); },
    },

    /* ===== 5. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        return html`<div class="dr-hai-nguoi">${thuTu(ctx).map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 6. Album: mỗi khung nhìn một ảnh ===== */
    {
      id: 'album-cuoi', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${tieuDe('Album ảnh cưới')}
        <div class="dr-xep">${chiaAnh(ctx).album.map((src, i) => html`
          <figure class="dr-buu dr-r ${['r-gap', 'r-trai', 'r-phai'][i % 3]}">
            <div class="dr-khung-anh dr-cuon"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy"></div>
            ${hinh(i % 2 ? 'dr-hoa-goc a' : 'dr-hoa-goc b')}
          </figure>`)}
        </div>`,
    },

    /* ===== 7. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="dr-to dr-r r-len">
          ${gocVang()}
          ${hinh('dr-hoa-to')}
          ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead)}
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
            ${accounts.map((a, i) => {
              const qr = qrUrl(a, 'Mung cuoi');
              return html`
              <article class="dr-bao dr-r ${i % 2 ? 'r-phai' : 'r-trai'}">
                <span class="dr-nap" aria-hidden="true"></span>
                <span class="dr-h dr-niem" aria-hidden="true"></span>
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
    },

    /* ===== 9. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        <div class="dr-so-chuc">
          <div class="dr-viet dr-r r-trai">
            ${tieuDe('Sổ lời chúc')}
            ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
          </div>
          <div class="dr-nhan-chuc dr-r r-phai">${wishList(ctx)}</div>
        </div>`,
    },

    /* ===== 10. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, main, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="dr-ket${thanks ? '' : ' khong-anh'}">
          ${thanks ? html`<figure class="dr-ket-anh dr-cuon"><img src="${thanks}" alt="${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          <div class="dr-ket-the">
            ${gocVang()}
            <span class="dr-h dr-hy-the dr-r r-no" aria-hidden="true"></span>
            <div class="dr-r r-to"><h2>Lời cảm ơn</h2></div>
            <p class="dr-loi dr-r r-len">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks}`}</p>
            <p class="dr-ky dr-r r-to"><span>${n.first}</span> <i>và</i> <span>${n.second}</span></p>
            <p class="dr-ngay-ket dr-r r-len" data-o="ngay-cuoi">${ngayDu(main?.date || date)}</p>
          </div>
        </div>`;
      },
    },
  ],
});

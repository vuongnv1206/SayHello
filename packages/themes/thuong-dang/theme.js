// Mẫu "Lễ Thượng Đăng": nghi thức thắp đôi đèn cầy long phụng trên bàn thờ gia tiên trong đám cưới miền Nam.
//   Bìa: án thư gỗ chạm, đôi đèn long phụng chưa thắp trên chân đồng, khung song hỷ, mâm ngũ quả, bình hoa, lư hương.
//   Chạm bất cứ đâu: hai đốm lửa bay lên bấc, đèn bừng cháy, ánh ấm lan khắp bìa, ảnh cưới hiện trong khung,
//   rồi cả bàn thờ trượt vào đúng chỗ ở màn đầu.
//   Màn đầu: rồng và phượng bay lên từ đôi đèn thành khói vàng và viết tên hai người.
//   Suốt thiệp: một sợi tim đèn đỏ chạy dọc trang, ngọn lửa đi theo tay lướt, tới đâu phần đó sáng lên.
//   Sổ lời chúc: mỗi lời chúc khách gửi thắp thêm một ngọn đèn nhỏ trên bàn thờ, chạm vào đèn để đọc.
//   Bố cục: tiêu đề là hoành phi, hai họ là đôi liễn, buổi lễ là cuốn thư, đếm ngược là bốn cây đèn.
// Hình trong art/ vẽ bằng tools/ve-anh.mjs. Bản nhẹ: đứng yên.
// Ảnh dùng: images.hero, images.groom, images.bride, images.thanks, album[] (mỗi ảnh chỉ một chỗ).
import { defineTheme, html, br, rsvpForm, wishForm, wishList, calendar, countdown, ambient, reveal, perform, parallax, hoverFx, burst, mapUrl, qrUrl, parts, plain, noiCanh } from '@sayhello/engine';

const doDai = s => [...String(s).normalize('NFC')].length;
const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => { const p = parts(iso); return p && /T[0-9]{2}:/.test(iso) ? `${p.h}:${p.mi}` : ''; };
const TIA = ['#ffd568', '#fff3c4', '#ffab3d', '#fffdf2'];

// Thứ tự hai người theo thiệp (nhà trai hoặc nhà gái đứng trước)
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Gia đình của chú rể hoặc cô dâu theo chữ "trai", "gái"; không ghi rõ bên thì theo thứ tự tên
function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

// Mỗi ảnh một chỗ: khung đầu, chú rể, cô dâu, lời cảm ơn lấy ảnh riêng; album chỉ gồm những ảnh còn lại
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

/* ---------- Bàn thượng đăng ---------- */
const hinh = (ten, cls = '') => html`<span class="td-a a-${ten} ${cls}" aria-hidden="true"></span>`;
const ngonLua = () => html`<span class="td-lua" aria-hidden="true"><b></b><i></i></span>`;
const den = ben => html`<span class="td-den ${ben}" aria-hidden="true">${hinh(ben === 'trai' ? 'long' : 'phung')}${ngonLua()}</span>`;
const anhCuoi = (src, alt, ngay = false) => html`<img src="${src}" alt="${alt}" loading="${ngay ? 'eager' : 'lazy'}">`;
// Khung ảnh chạm thếp vàng; không có ảnh thì lòng khung là song hỷ
const khung = (anh, cls = '', che = false) => html`
  <div class="td-khung ${cls}">
    <div class="td-long">${anh || ''}${che || !anh ? html`<span class="td-che${anh ? '' : ' giu'}" aria-hidden="true">${hinh('hy')}</span>` : ''}</div>
    ${hinh('khung', 'td-vo')}
  </div>`;
// Cả bàn: khung ảnh giữa đôi đèn long phụng, án thư phía trước bày mâm ngũ quả, lư hương, bình hoa
const ban = (anh, { cls = '', che = false } = {}) => html`
  <div class="td-ban ${cls}">
    <span class="td-vang" aria-hidden="true"></span>
    ${khung(anh, 'giua', che)}
    ${den('trai')}${den('phai')}
    ${hinh('ban', 'td-anthu')}
    ${hinh('mam', 'td-mam')}
    ${hinh('binh', 'td-binh')}
    <span class="td-nhang" aria-hidden="true"><i></i><i></i></span>
    ${hinh('lu', 'td-lu')}
  </div>`;
// Gian thờ: tường lụa, diềm gỗ chạm và hai góc bao lam (bìa và màn đầu dùng chung)
const gian = () => html`<div class="td-gian" aria-hidden="true"><i class="td-diem"></i>${hinh('goc', 'td-goc g1')}${hinh('goc', 'td-goc g2')}</div>`;
// Sợi tim đèn chạy dọc trang và đĩa đèn thắt ở đầu mỗi phần
const soi = () => html`<span class="td-soi" aria-hidden="true"><i></i></span><span class="td-moc" aria-hidden="true">${hinh('dia')}${ngonLua()}</span>`;

/* ---------- Tên, ngày, nơi ---------- */
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="td-tu">${w}</span>`);
const doiTen = ({ names: n }) => html`<span class="td-ten">${tungTu(n.first)}</span> <i>&amp;</i> <span class="td-ten">${tungTu(n.second)}</span>`;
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
const dongBuoi = (ctx, chu, cls) => (ctx.kind === 'cam-on' ? '' : html`<p class="${cls}">${o(chu, 'buoi')} ${o(chu, 'gio')} <span class="td-cho">${o(chu, 'noi')} ${o(chu, 'tp')}</span></p>`);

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

/* ---------- Bìa: chạm là thắp ---------- */
const NGHI_THUC = 2200;
// Đốm lửa bay từ chỗ chạm lên đầu bấc
function moiLua(ctx, x, y, bac, lau) {
  if (!document.body.animate) return null;
  const d = document.createElement('i');
  d.className = 'td-dom';
  d.setAttribute('aria-hidden', 'true');
  d.style.cssText = `left:${x}px;top:${y}px`;
  document.body.append(d);
  const dx = bac.x - x, dy = bac.y - y;
  d.animate([
    { transform: 'translate(0,0) scale(.5)', opacity: 0 },
    { transform: `translate(${dx * .45}px,${dy * .45 - 60}px) scale(1.15)`, opacity: 1, offset: .5 },
    { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 1 },
  ], { duration: lau, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }).onfinish = () => d.remove();
  return d;
}
function thapDen(el, ctx) {
  const bia = el.querySelector('.td-bia');
  let hen = [], dom = [];
  let huyNoi = () => {};
  const sau = (ms, f) => hen.push(setTimeout(f, ms));
  const vao = () => { hen.forEach(clearTimeout); hen = []; dom.forEach(d => d?.remove()); ctx.open(); };
  el.querySelector('[data-skip]')?.addEventListener('click', () => { huyNoi(); vao(); });
  const mo = e => {
    if (ctx.reduced || !bia) return vao();
    if (bia.classList.contains('td-mo')) return;
    bia.classList.add('td-mo');
    const nut = el.querySelector('.td-moi-lua')?.getBoundingClientRect();
    const x = e?.clientX || (nut ? nut.left + nut.width / 2 : innerWidth / 2);
    const y = e?.clientY || (nut ? nut.top + nut.height / 2 : innerHeight / 2);
    const g = bia.getBoundingClientRect();
    ['trai', 'phai'].forEach((ben, i) => {
      const r = bia.querySelector(`.td-den.${ben} .td-lua`)?.getBoundingClientRect();
      if (!r) return;
      const bac = { x: r.left + r.width / 2, y: r.top + r.height * .78 };
      bia.style.setProperty(`--x${i + 1}`, `${bac.x - g.left}px`);
      bia.style.setProperty(`--y${i + 1}`, `${bac.y - g.top}px`);
      dom.push(moiLua(ctx, x, y, bac, 330 + i * 140));
      sau(330 + i * 140, () => { bia.classList.add(`td-s${i + 1}`); burst(ctx, bac.x, bac.y - 14, { colors: TIA, count: 18, size: 7, spread: 90 }); });
    });
    sau(520, () => bia.classList.add('td-sang'));
    // cả bàn thờ trượt về đúng chỗ ở màn đầu
    huyNoi = noiCanh(bia, el.querySelector('.td-ban'), document.querySelector('.theme-thuong-dang #thiep .td-ban'), { tre: NGHI_THUC - 930, lau: 880, an: [...bia.querySelectorAll('.td-bia-ten, .td-chan, .td-moi-lua')] });
    sau(NGHI_THUC, vao);
  };
  bia?.addEventListener('click', e => { if (!e.target.closest('[data-skip], a')) mo(e); });
  if (!ctx.reduced) parallax(ctx, el);
}

/* ---------- Khói vàng: rồng và phượng bay lên từ đôi đèn, viết tên hai người ---------- */
const anhNen = el => { const m = el && /url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage); const a = new Image(); if (m) a.src = m[1]; return a; };
const em = t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const bezier = (a, b, c, d, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };
function vietKhoi(el, ctx) {
  const tam = el.querySelector('canvas.td-khoi-ve'), h1 = el.querySelector('.td-dau-ten h1');
  const ten = [...(h1?.querySelectorAll('.td-ten') || [])];
  if (ctx.reduced || !tam?.getContext || ten.length < 2) return;
  const vai = thuTu(ctx);
  const dau = { groom: anhNen(el.querySelector('.td-mau.rong')), bride: anhNen(el.querySelector('.td-mau.phung')) };
  const g = tam.getContext('2d');
  let raf = 0, canh = 0;
  const xong = () => { cancelAnimationFrame(raf); clearTimeout(canh); g.clearRect(0, 0, tam.width, tam.height); h1.classList.remove('td-dang-viet'); ten.forEach(t => t.style.removeProperty('--viet')); };
  const che = () => { h1.classList.add('td-dang-viet'); ten.forEach(t => t.style.setProperty('--viet', '0')); };
  const dien = () => {
    if (ctx.reduced) return xong();
    cancelAnimationFrame(raf); clearTimeout(canh); che();
    const goc = el.getBoundingClientRect();
    const cao = Math.min(goc.height, innerHeight * 1.15), ti = Math.min(devicePixelRatio || 1, 2);
    tam.width = goc.width * ti; tam.height = cao * ti; tam.style.height = `${cao}px`;
    const co = Math.max(70, Math.min(150, goc.width * .12));
    const luong = ten.map((t, i) => {
      const v = vai[i], ben = v === 'groom' ? 'trai' : 'phai';
      const l = el.querySelector(`.td-dau-ban .td-den.${ben} .td-lua`)?.getBoundingClientRect();
      const r = t.getBoundingClientRect();
      if (!l) return null;
      const a = [l.left + l.width / 2 - goc.left, l.top + l.height * .55 - goc.top];
      const d = [r.left - goc.left - 8, r.top - goc.top + r.height * .56];
      const s = v === 'groom' ? -1 : 1;
      const b = [a[0] + s * co * 1.3, a[1] - co * 1.9], c = [d[0] - co * 1.5, d[1] + co * (i ? .9 : -.9)];
      return { v, t, a, b, c, d, dai: r.width + 16, i, vet: [] };
    }).filter(Boolean);
    const BAY = 850, VIET = 950, TAN = 550;
    const t0 = performance.now(), tia = [];
    const ve = now => {
      g.setTransform(ti, 0, 0, ti, 0, 0); g.clearRect(0, 0, goc.width, cao);
      let con = false;
      for (const L of luong) {
        const t = now - t0 - L.i * 520;
        if (t < 0) { con = true; continue; }
        if (t > BAY + VIET + TAN) { L.t.style.setProperty('--viet', '1'); continue; }
        con = true;
        let p, mo = 1;
        if (t < BAY) p = bezier(L.a, L.b, L.c, L.d, em(t / BAY));
        else {
          const k = Math.min(1, (t - BAY) / VIET), q = Math.max(0, (t - BAY - VIET) / TAN);
          p = [L.d[0] + L.dai * k + q * co * .9, L.d[1] + Math.sin(k * Math.PI * 3) * co * .16 - q * co * 1.1];
          mo = 1 - q;
          L.t.style.setProperty('--viet', k.toFixed(3));
          if (k < 1) for (let n = 0; n < 2; n++) tia.push({ x: p[0], y: p[1] + (Math.random() - .5) * co * .5, vx: (Math.random() - .7) * 1.3, vy: Math.random() * 1.2 - .3, song: 1 });
        }
        L.vet.unshift(p); if (L.vet.length > 46) L.vet.pop();
        const rong = L.v === 'groom';
        // thân khói: rồng một dải vảy uốn lượn, phượng ba dải lông đuôi
        for (let n = L.vet.length - 1; n > 1; n--) {
          const [x, y] = L.vet[n], [px, py] = L.vet[n - 1], f = 1 - n / L.vet.length;
          const goc2 = Math.atan2(py - y, px - x), nx = -Math.sin(goc2), ny = Math.cos(goc2);
          for (const lech of rong ? [0] : [-1, 0, 1]) {
            const w = Math.sin(n * .34 - now / 130 + lech * 2) * co * (rong ? .09 : .04) * (1 - f * .6) + lech * (1 - f) * co * .34;
            const R = co * (rong ? .13 : .055) * (.25 + f) , cx = x + nx * w, cy = y + ny * w;
            const m = g.createRadialGradient(cx, cy, 0, cx, cy, R * 2);
            m.addColorStop(0, `rgba(255,214,96,${.5 * f * mo})`); m.addColorStop(.45, `rgba(226,150,28,${.34 * f * mo})`); m.addColorStop(1, 'rgba(226,150,28,0)');
            g.fillStyle = m; g.beginPath(); g.arc(cx, cy, R * 2, 0, 7); g.fill();
            if (n % 2) { g.strokeStyle = `rgba(${rong ? '168,98,10' : '184,92,16'},${.75 * f * mo})`; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, R, goc2 + 1.9, goc2 + 4.4); g.stroke(); }
          }
        }
        const truoc = L.vet[3] || L.a, huong = Math.atan2(p[1] - truoc[1], p[0] - truoc[0]);
        const anh = dau[L.v];
        if (anh.complete && anh.naturalWidth) {
          const w = co * (rong ? 1.15 : 1.5), h = w * .75;
          g.save(); g.globalAlpha = mo * Math.min(1, t / 250); g.translate(p[0], p[1]); g.rotate(Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(huong), Math.abs(Math.cos(huong))))) * (Math.cos(huong) < 0 ? -1 : 1));
          if (Math.cos(huong) < 0) g.scale(-1, 1);
          g.drawImage(anh, -w * (rong ? .68 : .66), -h * .55, w, h); g.restore();
        }
      }
      for (let n = tia.length - 1; n >= 0; n--) {
        const q = tia[n]; q.x += q.vx; q.y += q.vy; q.vy += .035; q.song -= .025;
        if (q.song <= 0) { tia.splice(n, 1); continue; }
        con = true;
        g.fillStyle = `rgba(214,140,18,${q.song})`; g.beginPath(); g.arc(q.x, q.y, 2.4 * q.song + .4, 0, 7); g.fill();
      }
      if (con) raf = requestAnimationFrame(ve); else xong();
    };
    raf = requestAnimationFrame(ve);
    // tab bị tạm dừng thì tên vẫn phải hiện
    canh = setTimeout(xong, 4600);
  };
  const bat = () => setTimeout(() => (scrollY < innerHeight * .6 ? dien() : xong()), 260);
  if (ctx.opened) bat(); else { che(); ctx.on('open', bat); }
  h1.addEventListener('click', dien);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') xong(); });
}

/* ---------- Sợi tim đèn: ngọn lửa đi theo tay lướt, tới đâu phần đó sáng ---------- */
function soiLua(ctx) {
  if (ctx.reduced || typeof document === 'undefined') return;
  const body = document.body;
  const canh = [...document.querySelectorAll('.theme-thuong-dang .sh-scene')];
  const dau = document.createElement('span');
  dau.className = 'td-lua-di sh-lop-hat';
  dau.setAttribute('aria-hidden', 'true');
  dau.innerHTML = '<i></i>';
  body.append(dau);
  let hen = 0, tat = false;
  const ve = () => {
    hen = 0;
    if (tat) return;
    const vach = innerHeight * .7;
    const het = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let cho = null;
    for (const el of canh) {
      const r = el.getBoundingClientRect();
      if (el.id !== 'thiep') el.classList.toggle('td-chay', het || r.top + 120 < vach);
      const s = el.querySelector(':scope > .td-soi');
      if (!s) continue;
      const q = s.getBoundingClientRect();
      const muc = het ? q.height : Math.max(0, Math.min(q.height, vach - q.top));
      s.style.setProperty('--chay', `${muc}px`);
      if (!het && muc > 0 && muc < q.height) cho = { x: q.left + q.width / 2, y: vach };
    }
    dau.classList.toggle('hien', !!cho && scrollY > 40);
    if (cho) dau.style.translate = `${cho.x}px ${cho.y}px`;
  };
  const goi = () => { hen ||= requestAnimationFrame(ve); };
  const bat = () => { body.classList.add('td-dan'); addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi); goi(); };
  if (ctx.opened) bat(); else ctx.on('open', bat);
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    tat = true; body.classList.remove('td-dan'); dau.remove();
    canh.forEach(el => el.querySelector(':scope > .td-soi')?.style.removeProperty('--chay'));
  });
}

/* ---------- Bàn đèn chúc phúc: mỗi lời chúc một ngọn đèn ---------- */
function keDen(el, ctx) {
  const ke = el.querySelector('.td-ke'), doc = el.querySelector('.td-doc'), cua = el.querySelector('.td-den-nho.cho');
  if (!ke || !doc || !cua) return;
  const moi = doc.textContent;
  const the = (tag, cls, chu) => { const n = document.createElement(tag); n.className = cls; if (chu) n.textContent = chu; return n; };
  const dung = list => {
    ke.querySelectorAll('.td-den-nho.co').forEach(n => n.remove());
    for (const w of list.slice(0, 11)) {
      const nut = the('button', 'td-den-nho co');
      nut.type = 'button';
      nut.setAttribute('aria-label', `Đọc lời chúc của ${w.name}`);
      const cay = the('span', 'td-cay');
      cay.setAttribute('aria-hidden', 'true');
      cay.innerHTML = '<span class="td-a a-nen"></span><span class="td-lua"><b></b><i></i></span>';
      nut.append(cay, the('span', 'td-nhan-den', w.name));
      nut.addEventListener('click', () => {
        ke.querySelectorAll('.chon').forEach(n => n.classList.remove('chon'));
        nut.classList.add('chon');
        doc.textContent = `${w.name}: ${w.message}`;
      });
      ke.insertBefore(nut, cua);
    }
    if (!list.length) doc.textContent = moi;
  };
  ctx.on('wishes', dung);
  dung(ctx.wishes);
  cua.addEventListener('click', () => el.querySelector('form[data-sh="wish"] textarea')?.focus());
  ctx.on('wish', p => {
    const nut = ke.querySelector('.td-den-nho.co');
    if (!nut) return;
    doc.textContent = `${p.name}: ${p.message}`;
    nut.classList.add('chon');
    if (ctx.reduced) return;
    const gui = el.querySelector('form[data-sh="wish"] [type="submit"]')?.getBoundingClientRect();
    nut.classList.add('cho-lua');
    ke.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      const r = nut.querySelector('.td-lua').getBoundingClientRect();
      const bac = { x: r.left + r.width / 2, y: r.top + r.height * .75 };
      moiLua(ctx, gui ? gui.left + gui.width / 2 : bac.x, Math.min(innerHeight - 20, gui ? gui.top : bac.y + 300), bac, 650);
      setTimeout(() => { nut.classList.remove('cho-lua'); burst(ctx, bac.x, bac.y - 10, { colors: TIA, count: 20, size: 7, spread: 90 }); }, 640);
    }, 620);
  });
}

// Phần ngoài màn hình thì tạm dừng ngọn lửa cho đỡ tốn máy
function tamDung(ctx) {
  if (ctx.reduced || typeof IntersectionObserver === 'undefined') return;
  const xem = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('td-khuat', !e.isIntersecting)), { rootMargin: '80px 0px' });
  document.querySelectorAll('.theme-thuong-dang .sh-scene').forEach(el => xem.observe(el));
}

/* ---------- Mảnh dùng chung ---------- */
// Tiêu đề là tấm hoành phi treo trên sợi tim
const tieuDe = (chu, phu = '') => html`
  <header class="td-tieu">
    <div class="td-hoanh td-r r-treo"><h2>${chu}</h2></div>
    ${phu ? html`<p class="td-phu td-r r-len">${phu}</p>` : ''}
  </header>`;

// Đôi liễn hai bên: mỗi nhà một tấm
const bangNha = (f, i) => html`
  <article class="td-ho ${i ? 'phai' : 'trai'} td-r r-lien">
    <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
    ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
    ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
    ${f.address ? html`<p class="td-que">${br(f.address)}</p>` : ''}
  </article>`;

function nguoi(ctx, vai, src, i) {
  const p = ctx.data[vai] || {};
  const ten = p.full || p.short;
  const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
  const f = giaDinh(ctx, vai);
  const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
  return html`
  <article class="td-nguoi ${i ? 'dao' : ''}">
    ${src ? html`<div class="td-chan-dung td-r r-mo">${khung(anhCuoi(src, `${nhan} ${ten}`))}${hinh(vai === 'groom' ? 'khoi-rong' : 'khoi-phung', 'td-linh-vat')}</div>` : ''}
    <div class="td-the td-nguoi-chu td-r r-len">
      <p class="td-vai">${nhan}</p>
      <p class="td-ho-ten">${ten}</p>
      ${con ? html`<p>Con của ${con}</p>` : ''}
      ${f?.address ? html`<p class="td-que">${br(f.address)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Bảng màu: mỗi chủ đề một gian nhà ---------- */
const chuDe = (id, name, desc, m) => ({
  id, name, desc, swatch: [m.bg, m.dam, m.nen], themeColor: m.theme,
  vars: {
    '--sh-bg': m.bg, '--sh-surface': m.surface, '--sh-ink': m.ink, '--sh-accent': m.accent, '--sh-accent-ink': '#fff8e6',
    '--sh-foil': '#c39a4c', '--sh-soft': 'rgba(110, 76, 30, .3)', '--sh-panel': m.surface,
    '--sh-font-display': "'Playfair Display', Georgia, serif", '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
    '--td-muc': m.accent, '--td-muc-chu': m.ink, '--td-nhan': m.nhan, '--td-dam': m.dam, '--td-sang': m.sang, '--td-kim': m.kim, '--td-sap': m.nen,
  },
});

export default defineTheme({
  touch: { shape: 'sao', colors: ['#ffd568', '#fff3c4', '#f0a23a'] },
  id: 'thuong-dang',
  name: 'Lễ Thượng Đăng',
  version: '1.0.0',
  tier: 'premium',
  layout: { id: 'scroll' },
  voice: 'trang-trong',
  themeColor: '#f6ead0',
  fonts: 'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Be+Vietnam+Pro:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  tagline: 'Chạm một cái, đôi đèn cầy long phụng trên bàn thờ gia tiên bừng cháy, soi ảnh cưới vào thiệp.',
  gateMs: 600,
  moment: {
    id: 'thap-doi-den',
    verb: 'ignite',
    verbLabel: 'Chạm để thắp đôi đèn long phụng',
    trigger: 'tap',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.45, .05, .25, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    chuDe('lua-nga', 'Lụa ngà gỗ gụ', 'Tường lụa ngà, án thư gỗ gụ, đôi đèn son chạm long phụng thếp vàng, bình sứ men lam.', { theme: '#f6ead0', bg: '#fbf3e2', surface: '#fffaee', ink: '#3d2616', accent: '#7a3410', nhan: '#76541a', dam: '#3a1d10', sang: '#fcefd2', kim: '#f3d489', nen: '#b3161b' }),
    chuDe('lua-ngoc', 'Lụa ngọc gỗ trắc', 'Tường lụa xanh ngọc, gỗ trắc sẫm, nền gấm xanh rêu, hoa trắng và cúc vàng chanh.', { theme: '#dcece0', bg: '#eef7ef', surface: '#fbfdf5', ink: '#17352a', accent: '#13503d', nhan: '#5c5a17', dam: '#0f4438', sang: '#eef8ea', kim: '#ecd58c', nen: '#8c0d1b' }),
    chuDe('mo-ga', 'Mỡ gà đèn vàng', 'Tường lụa vàng mỡ gà, gỗ hương sáng, đôi đèn vàng chạm long phụng đỏ, hoa cam.', { theme: '#fbe7a8', bg: '#fff3cc', surface: '#fffbee', ink: '#44260a', accent: '#874206', nhan: '#7d5307', dam: '#6a3c13', sang: '#fff4d4', kim: '#ffdc86', nen: '#f2b72c' }),
  ],
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh trong khung trên bàn thờ' },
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

  // Thiệp báo hỷ: cùng bàn thờ và đôi đèn, lời mời đổi thành lời báo tin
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
    /* ===== 1. Bìa: đôi đèn chưa thắp ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const { hero } = chiaAnh(ctx);
        return html`
        <div class="td-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          ${gian()}
          <i class="td-toi" aria-hidden="true"></i>
          <i class="td-loang" aria-hidden="true"></i>
          <header class="td-bia-ten">
            <p class="td-loai">${t.moiCuoi}</p>
            <p class="td-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          </header>
          <div class="td-bia-ban">
            <div class="td-bia-giu">
              ${ban(hero ? anhCuoi(hero, `Ảnh cưới của ${n.first} và ${n.second}`, true) : '', { che: true })}
              <button type="button" class="td-moi-lua" aria-label="Chạm để thắp đèn và mở thiệp"><i aria-hidden="true"></i><b aria-hidden="true">Chạm để thắp đèn</b></button>
            </div>
          </div>
          <footer class="td-chan td-the">
            <p class="td-bia-ngay">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
            <p class="td-moi">${t.inviteKicker} <b>${ctx.guest('Quý khách')}</b></p>
            ${dongBuoi(ctx, chu, 'td-buoi')}
            <div class="td-hai-nut">
              <button type="button" class="td-nut" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="td-bo-qua" data-skip>Xem thiệp ngay</button>
            </div>
          </footer>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        thapDen(el, ctx);
      },
    },

    /* ===== 2. Màn đầu: cùng gian thờ; rồng phượng khói viết tên phía trên đôi đèn ===== */
    {
      id: 'thiep', label: 'Thiệp mời', provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const am = amCua(ctx);
        const { hero } = chiaAnh(ctx);
        return html`
        ${gian()}
        <div class="td-dau" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <header class="td-dau-ten">
            <p class="td-loai">${t.dauTrang || t.ceremony}</p>
            <h1 class="td-doi" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</h1>
            <p class="td-ngay-dau">${o(chu, 'thu')} ${o(chu, 'cham', 'b')}</p>
          </header>
          <div class="td-dau-ban">${ban(hero ? anhCuoi(hero, `Ảnh cưới của ${n.first} và ${n.second}`, true) : '')}</div>
          <div class="td-dau-chu td-the">
            <p class="td-lich-dau td-r r-len">${o(chu, 'thu')}${o(chu, 'so', 'b')}<span>${o(chu, 'thang')} <br>${o(chu, 'nam')}</span></p>
            ${am ? html`<p class="td-am td-r r-len">${am}</p>` : ''}
            ${dongBuoi(ctx, chu, 'td-noi-dau td-r r-len')}
            ${!ctx.has('rsvp') ? '' : html`<p class="td-r r-len"><a class="td-nut" href="#xac-nhan">Xác nhận tham dự</a></p>`}
          </div>
        </div>
        <span class="td-mau rong a-khoi-rong" aria-hidden="true"></span><span class="td-mau phung a-khoi-phung" aria-hidden="true"></span>
        <canvas class="td-khoi-ve sh-lop-hat" aria-hidden="true"></canvas>
        <span class="td-soi" aria-hidden="true"><i></i></span>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a.td-nut')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        vietKhoi(el, ctx);
        soiLua(ctx);
        ambient(ctx, { shape: 'canh', colors: ['#ffc94a', '#fff6df', '#f59a7c', '#e9b64e'], count: 9, size: 1.05 });
        ambient(ctx, { shape: 'bot', colors: ['#ffcf5e', '#ffe9a8', '#ffa83a'], direction: 'up', count: 9, size: .6 });
        reveal(ctx, '.theme-thuong-dang .sh-scene .td-r', { step: 110 });
        perform(ctx, '.theme-thuong-dang', { colors: TIA });
        tamDung(ctx);
        hoverFx(ctx, '.theme-thuong-dang .sh-scene .td-nghieng', { tilt: 4 });
      },
    },

    /* ===== 3. Lời mời giữa đôi liễn hai họ ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const { names: n, date, families, texts: t } = ctx;
        const p = parts(date);
        const am = amCua(ctx);
        return html`
        ${soi()}
        ${tieuDe(t.ceremony)}
        <div class="td-gian-moi">
          <div class="td-the td-khoi-moi">
            <div class="td-hy td-r r-xoay">${hinh('hy')}</div>
            <p class="td-kinh td-r r-len">${t.inviteKicker}<b>${ctx.guest('Quý khách')}</b>${t.inviteLine}</p>
            <p class="td-cap td-r r-theu"><span>${n.firstFull}</span> <i>&amp;</i> <span>${n.secondFull}</span></p>
            ${p ? html`<p class="td-ngay-lon td-r r-len">${ngayDu(p)}</p>` : ''}
            ${am ? html`<p class="td-am td-r r-len">${am}</p>` : ''}
            <p class="td-loi td-r r-len">${ctx.announce ? 'Xin được chia sẻ niềm vui cùng quý khách.' : ctx.kind === 'cam-on' ? 'Tình cảm của quý khách là niềm hạnh phúc của chúng tôi.' : `Sự hiện diện của quý khách là niềm vinh hạnh của ${families.length ? 'hai gia đình' : 'chúng tôi'}.`}</p>
          </div>
          ${families.slice(0, 2).map(bangNha)}
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        return html`
        ${soi()}
        ${tieuDe(ds[0] === 'bride' ? 'Cô dâu và chú rể' : 'Chú rể và cô dâu')}
        <div class="td-hai-nguoi">${ds.map((v, i) => nguoi(ctx, v, anh[v], i))}</div>`;
      },
    },

    /* ===== 5. Thời gian và địa điểm: mỗi buổi lễ một cuốn thư mở ra ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        return html`
        ${soi()}
        ${tieuDe('Thời gian và địa điểm')}
        <div class="td-ds-le">
          ${ds.map((e, i) => {
            const p = parts(e.date), url = events.length ? duong(e) : '';
            return html`
          <div class="td-buoi-le" data-ev="${i}">
            <article class="td-cuon td-r r-cuon">
              ${hinh('truc', 'td-truc')}
              <div class="td-to">
                <h3>${e.title}</h3>
                ${gioCua(e.date) ? html`<p class="td-gio">${gioCua(e.date)}</p>` : ''}
                ${p ? html`<p class="td-thu-ngay">${p.weekday}, ${p.dd}/${p.mm}/${p.y}</p>` : ''}
                ${e.lunar ? html`<p class="td-am">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p class="td-noi-le">${e.venue}</p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                <p class="td-lien">
                  ${url ? html`<a class="di" href="${url}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </div>
              ${hinh('truc', 'td-truc duoi')}
            </article>
          </div>`;
          })}
        </div>`;
      },
    },

    /* ===== 6. Lịch và bốn cây đèn đếm ngược ===== */
    {
      id: 'lich', label: 'Lịch cưới', provides: ['when', 'countdown'],
      render: ctx => {
        const p = parts(ctx.date);
        return html`
        ${soi()}
        ${tieuDe('Ngày trọng đại', ngayDu(p))}
        <div class="td-lich-doi">
          <div class="td-the td-lich td-r r-trai">${calendar(ctx)}</div>
          ${!ctx.has('countdown') ? '' : html`<div class="td-dem td-r r-phai">
            <p>Cùng đếm ngược đến ngày vui</p>
            ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
          </div>`}
        </div>`;
      },
    },

    /* ===== 7. Album: mỗi khung một ảnh ===== */
    {
      id: 'album', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        ${soi()}
        ${tieuDe('Album ảnh cưới')}
        ${chiaAnh(ctx).album.map((src, i) => html`
        <div class="td-tam td-r ${i % 2 ? 'r-phai chu-nhat' : 'r-mo vom'}">
          <span class="td-day" aria-hidden="true"></span>
          ${i % 2 ? html`<figure class="td-the td-vien td-nghieng">${anhCuoi(src, `Ảnh cưới ${i + 1}`)}</figure>` : khung(anhCuoi(src, `Ảnh cưới ${i + 1}`))}
          ${hinh('nhanh', 'td-chum')}
        </div>`)}`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        ${soi()}
        ${tieuDe('Xác nhận tham dự', ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`)}
        <div class="td-cuon td-giay-cuon">
          ${hinh('truc', 'td-truc')}
          <div class="td-to td-giay">${rsvpForm(ctx, { yes: 'Sẽ tham dự', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}</div>
          ${hinh('truc', 'td-truc duoi')}
        </div>`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ({ accounts, texts: t, names }) => html`
        ${soi()}
        ${tieuDe('Mừng cưới', t.giftLead)}
        <div class="accounts td-ds-tui">${accounts.map((a, i) => {
          const qr = qrUrl(a, `Mung cuoi ${plain(names.pair)}`);
          return html`
          <article class="td-the td-nghieng td-tui td-r ${i % 2 ? 'r-phai' : 'r-trai'}">
            ${hinh('hy', 'td-tui-hy')}
            ${a.who ? html`<h3>${a.who}</h3>` : ''}
            ${qr ? html`<img class="td-qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="190" height="190">` : ''}
            ${a.bank ? html`<p>${a.bank}</p>` : ''}
            ${a.number ? html`<p class="td-stk">${a.number}</p>` : ''}
            ${a.name ? html`<p class="td-chu-tk">${a.name}</p>` : ''}
            ${a.number ? html`<button type="button" class="td-chep" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
          </article>`;
        })}</div>
        <div class="td-le-vat td-r r-len" aria-hidden="true">${hinh('mam')}${hinh('lu')}${hinh('binh')}</div>`,
    },

    /* ===== 10. Sổ lời chúc: mỗi lời chúc thắp thêm một ngọn đèn ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${soi()}
        ${tieuDe('Sổ lời chúc', 'Mỗi lời chúc gửi đi thắp thêm một ngọn đèn trên bàn thờ.')}
        <div class="td-ban-chuc td-r r-len">
          <div class="td-ke">
            <button type="button" class="td-den-nho cho">
              <span class="td-cay" aria-hidden="true">${hinh('nen')}</span>
              <span class="td-nhan-den">Đèn của bạn</span>
            </button>
          </div>
          <p class="td-doc" aria-live="polite">Viết lời chúc bên dưới để thắp ngọn đèn của bạn.</p>
        </div>
        <div class="td-the td-giay">${wishForm(ctx, { submit: 'Gửi lời chúc' })}</div>
        ${wishList(ctx)}`,
      mount(el, ctx) { keDen(el, ctx); },
    },

    /* ===== 11. Lời cảm ơn: đôi đèn lại bừng lên bên ảnh ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t, families } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        ${soi()}
        ${tieuDe('Lời cảm ơn')}
        <div class="td-cuoi td-r r-den">${ban(thanks ? anhCuoi(thanks, `Ảnh cưới của ${n.first} và ${n.second}`) : '')}</div>
        <div class="td-the td-ket td-r r-len">
          <p class="td-loi">${t.thanksCustom || html`Cảm ơn ${ctx.guest('quý khách')} ${t.thanks} ${families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          <p class="td-doi td-ky" style="--dai:${coTen(ctx)}">${doiTen(ctx)}</p>
          <p class="td-ngay-ket">${ngayDu(parts(date))}</p>
        </div>`;
      },
    },
  ],
});

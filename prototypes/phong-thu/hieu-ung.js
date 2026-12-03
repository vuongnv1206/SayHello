// Bộ hiệu ứng dùng chung của bản thử: hạt trên canvas, lướt tới thì diễn (và diễn lại), parallax, nghiêng theo chuột,
// tạm dừng phần khuất, công tắc bản tĩnh (prefers-reduced-motion).
(() => {
const goc = document.documentElement;
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const nghe = new Set();
const tinh = () => mq.matches;
const datTinh = () => { goc.classList.toggle('tinh', tinh()); nghe.forEach(f => f(tinh())); };
mq.addEventListener('change', datTinh);
const khiDoi = f => { nghe.add(f); f(tinh()); };
const ngau = (a, b) => a + Math.random() * (b - a);
const chon = ds => ds[Math.floor(Math.random() * ds.length)];

/* ---------- Hạt: một canvas phủ trang, hình hạt vẽ sẵn một lần ---------- */
function veSan(S, ve) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2); ve(g, S / 2); return c; }
const chuyen = (g, q, ds) => { const m = g.createLinearGradient(-q, -q, q, q); ds.forEach((c, i) => m.addColorStop(i / (ds.length - 1), c)); return m; };
const canhHoa = (mau) => veSan(64, (g, q) => {
  g.beginPath(); g.moveTo(0, q * .86); g.bezierCurveTo(-q * .95, q * .35, -q * .8, -q * .8, -q * .12, -q * .72); g.quadraticCurveTo(0, -q * .56, q * .12, -q * .74); g.bezierCurveTo(q * .85, -q * .8, q * .9, q * .35, 0, q * .86);
  g.shadowColor = 'rgba(5,18,28,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = chuyen(g, q, mau); g.fill();
  g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, q * .7); g.quadraticCurveTo(q * .12, 0, -q * .08, -q * .45); g.stroke();
});
const bonCanh = (mau) => veSan(64, (g, q) => {
  g.shadowColor = 'rgba(5,18,28,.32)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillStyle = chuyen(g, q, mau);
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -q * .42, q * .28, q * .42, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f6ead0'; g.beginPath(); g.arc(0, 0, q * .11, 0, 7); g.fill();
});
const loe = () => veSan(64, (g, q) => {
  const m = g.createRadialGradient(0, 0, 0, 0, 0, q); m.addColorStop(0, 'rgba(255,250,224,1)'); m.addColorStop(.18, 'rgba(250,220,140,.75)'); m.addColorStop(1, 'rgba(240,200,110,0)');
  g.fillStyle = m; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill();
  g.fillStyle = '#fffbe8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? q * .07 : q * .95; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill();
});
const manh = () => veSan(40, (g, q) => {
  g.fillStyle = chuyen(g, q, ['#fff0bd', '#c99c47', '#6d4a16', '#e9cc82']);
  g.beginPath(); g.moveTo(-q * .7, -q * .2); g.lineTo(-q * .1, -q * .75); g.lineTo(q * .75, -q * .1); g.lineTo(q * .15, q * .7); g.closePath(); g.fill();
});

let HINH, cv, g2, W = 0, H = 0, ds = [], chay = 0, truoc = 0;
const CO = () => (innerWidth < 700 ? 14 : 26);
function hatMoi(o) {
  return { x: 0, y: 0, vx: 0, vy: 0, g: 0, can: 1, co: 14, quay: ngau(0, 6.3), vq: ngau(-1.6, 1.6), lat: ngau(0, 6.3), vl: ngau(1.2, 3.4), pha: ngau(0, 6.3), song: Infinity, tuoi: 0, nen: false, loai: 'nga', ...o };
}
function hatNen(batKy) {
  const loai = chon(['nga', 'nga', 'lam', 'lam', 'cau', 'sang', 'sang', 'sang']);
  const sang = loai === 'sang';
  return hatMoi({ nen: true, loai, x: ngau(0, W), y: batKy ? ngau(0, H) : sang ? ngau(H * .2, H) : -30, vy: sang ? ngau(-14, 8) : ngau(26, 54), vx: ngau(-14, 14), co: sang ? ngau(7, 18) : loai === 'cau' ? ngau(9, 15) : ngau(10, 19), song: sang ? ngau(2.5, 6) : Infinity });
}
function khung(t) {
  chay = requestAnimationFrame(khung);
  const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t;
  g2.clearRect(0, 0, W, H);
  for (let i = ds.length - 1; i >= 0; i--) {
    const h = ds[i];
    h.tuoi += dt; h.vy += h.g * dt; h.vx *= h.can ** (dt * 60); h.vy *= h.can ** (dt * 60);
    h.x += (h.vx + Math.sin(h.tuoi * 1.3 + h.pha) * 16) * dt; h.y += h.vy * dt; h.quay += h.vq * dt; h.lat += h.vl * dt;
    if (h.tuoi > h.song || h.y > H + 40 || h.y < -80 || h.x < -60 || h.x > W + 60) { if (h.nen) ds[i] = hatNen(false); else ds.splice(i, 1); continue; }
    const con = h.song === Infinity ? 1 : Math.min(1, (h.song - h.tuoi) * 1.8, h.tuoi * (h.nen ? 1.4 : 12));
    const sang = h.loai === 'sang';
    g2.save(); g2.translate(h.x, h.y);
    if (!sang) { g2.rotate(h.quay); g2.scale(.25 + .75 * Math.abs(Math.cos(h.lat)), 1); }
    g2.globalAlpha = con * (sang ? .45 + .55 * Math.abs(Math.sin(h.tuoi * 3 + h.pha)) : .94);
    g2.drawImage(HINH[h.loai], -h.co / 2, -h.co / 2, h.co, h.co);
    g2.restore();
  }
}
const dungHat = () => { cancelAnimationFrame(chay); chay = 0; g2?.clearRect(0, 0, W, H); };
const batHat = () => { if (!chay && g2 && !tinh() && !document.hidden) { truoc = performance.now(); chay = requestAnimationFrame(khung); } };
function hat(canvas) {
  cv = canvas; g2 = cv.getContext('2d');
  HINH = { nga: canhHoa(['#fffdf6', '#f3e5cb', '#d9bd93']), lam: canhHoa(['#eaf3f6', '#a7c2d3', '#5f809e']), cau: bonCanh(['#e4f0f4', '#8fb0c6', '#5b7f9c']), sang: loe(), manh: manh() };
  const co = () => { const k = Math.min(1.75, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; g2.setTransform(k, 0, 0, k, 0, 0); };
  addEventListener('resize', co); co();
  ds = Array.from({ length: CO() }, () => hatNen(true));
  document.addEventListener('visibilitychange', () => (document.hidden ? dungHat() : batHat()));
  khiDoi(t => (t ? dungHat() : batHat()));
}
/** Bung hạt tại (x, y). loai: danh sách hình; luc: tốc độ; roi: gia tốc rơi. */
function bung(x, y, { so = 24, loai = ['nga', 'lam', 'cau', 'sang'], luc = 260, roi = 210, co = [9, 20], doi = [1.1, 2.4], goc0 = 0, quet = 6.283 } = {}) {
  if (tinh() || !g2) return;
  for (let i = 0; i < so; i++) { const a = goc0 + ngau(0, quet), v = ngau(luc * .25, luc), l = chon(loai); ds.push(hatMoi({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * .18, g: l === 'sang' ? roi * .15 : roi, can: .972, co: ngau(...co) * (l === 'manh' ? .75 : 1), vq: ngau(-7, 7), song: ngau(...doi), loai: l })); }
}
const tam = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const bungTai = (el, o) => bung(...tam(el), o);

/* ---------- Lướt tới thì diễn, ra khỏi màn hình thì trả về để lần sau diễn lại ---------- */
function luot(goc1 = document) {
  const dsEl = [...goc1.querySelectorAll('[data-vao]')];
  const phat = (el, co) => { if (el.classList.contains('hien') !== co) { el.classList.toggle('hien', co); el.dispatchEvent(new CustomEvent('vao', { detail: co })); } };
  const vao = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && phat(e.target, true)), { rootMargin: '0px 0px -14% 0px', threshold: .05 });
  const ra = new IntersectionObserver(es => es.forEach(e => !e.isIntersecting && phat(e.target, false)), { rootMargin: '4% 0px' });
  dsEl.forEach(el => { vao.observe(el); ra.observe(el); });
  // thứ tự con để so le: mỗi phần tử trong [data-so-le] nhận --i
  goc1.querySelectorAll('[data-so-le]').forEach(el => [...el.children].forEach((c, i) => c.style.setProperty('--i', i)));
  // phần khuất thì dừng các chuyển động đứng yên
  const khuat = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('khuat', !e.isIntersecting)), { rootMargin: '80px' });
  goc1.querySelectorAll('[data-canh]').forEach(el => khuat.observe(el));
}

/* ---------- Parallax: --p chạy từ -1 (dưới màn hình) đến 1 (trên màn hình) ---------- */
function troi(goc1 = document) {
  const dsEl = [...goc1.querySelectorAll('[data-troi]')];
  let cho = false;
  const ve = () => {
    cho = false;
    for (const el of dsEl) {
      if (tinh()) { el.style.removeProperty('--p'); continue; }
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > innerHeight + 120) continue;
      el.style.setProperty('--p', Math.max(-1, Math.min(1, (innerHeight / 2 - r.top - r.height / 2) / innerHeight)).toFixed(3));
    }
    const tong = goc.scrollHeight - innerHeight;
    goc.style.setProperty('--doc', tong > 0 ? (scrollY / tong).toFixed(4) : 0);
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi); khiDoi(goi);
  return goi;
}

/* ---------- Nghiêng theo chuột: đặt --nx, --ny (-1..1) trên phần tử ---------- */
function nghieng(vung, dich = vung) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dat = (x, y) => { dich.style.setProperty('--nx', x.toFixed(3)); dich.style.setProperty('--ny', y.toFixed(3)); };
  vung.addEventListener('pointermove', e => { if (tinh()) return dat(0, 0); const r = vung.getBoundingClientRect(); dat((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  vung.addEventListener('pointerleave', () => dat(0, 0));
}

/** Hoạt ảnh một lần bằng WAAPI, bỏ qua ở bản tĩnh. */
const dien = (el, khungHinh, tuyChon) => (tinh() || !el ? null : el.animate(khungHinh, { easing: 'cubic-bezier(.2,.7,.2,1)', ...tuyChon }));

datTinh();
window.HU = { tinh, khiDoi, hat, bung, bungTai, tam, luot, troi, nghieng, dien };
})();

// Một canvas hạt cho cả thiệp: cánh hoa ngà, cánh lam, hoa cầu, đốm sáng rơi nền và mảnh vàng bung theo điểm.
// Chỉ gọi trong mount (trình duyệt). Bản nhẹ hoặc giảm chuyển động: không tạo canvas.
const ngau = (a, b) => a + Math.random() * (b - a);
const chon = ds => ds[Math.floor(Math.random() * ds.length)];

function veSan(S, ve) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2); ve(g, S / 2); return c; }
const chuyen = (g, q, ds) => { const m = g.createLinearGradient(-q, -q, q, q); ds.forEach((c, i) => m.addColorStop(i / (ds.length - 1), c)); return m; };
const canhHoa = mau => veSan(64, (g, q) => {
  g.beginPath(); g.moveTo(0, q * .86); g.bezierCurveTo(-q * .95, q * .35, -q * .8, -q * .8, -q * .12, -q * .72); g.quadraticCurveTo(0, -q * .56, q * .12, -q * .74); g.bezierCurveTo(q * .85, -q * .8, q * .9, q * .35, 0, q * .86);
  g.shadowColor = 'rgba(5,18,28,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = chuyen(g, q, mau); g.fill();
});
const bonCanh = mau => veSan(64, (g, q) => {
  g.fillStyle = chuyen(g, q, mau);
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

export function taoHat(ctx) {
  const rong = { nen() {}, bung() {} };
  if (ctx.reduced || typeof document === 'undefined') return rong;
  const cv = document.createElement('canvas');
  cv.className = 'pt-hat sh-lop-hat';
  cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d');
  if (!g) return rong;
  document.body.append(cv);
  const HINH = { nga: canhHoa(['#fffdf6', '#f0dbb2', '#bf9a62']), lam: canhHoa(['#dcebf1', '#86abc4', '#3f6486']), cau: bonCanh(['#d6e8ef', '#739bb8', '#416584']), sang: loe(), manh: manh() };

  let W = 0, H = 0, chay = false, truoc = 0, nen = 0, tat = false;
  const ds = [];
  const coLai = () => { const k = Math.min(1.75, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
  addEventListener('resize', coLai);
  coLai();

  const them = o => ds.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, can: 1, co: 14, quay: ngau(0, 6.3), vq: ngau(-1.6, 1.6), lat: ngau(0, 6.3), vl: ngau(1.2, 3.4), pha: ngau(0, 6.3), song: 40, tuoi: 0, nen: false, loai: 'nga', ...o });
  function hatNen(batKy) {
    const loai = chon(['nga', 'nga', 'lam', 'lam', 'lam', 'cau', 'manh', 'sang', 'sang']);
    const sang = loai === 'sang';
    them({ nen: true, loai, x: ngau(0, W), y: batKy ? ngau(0, H) : sang ? ngau(H * .2, H) : -30, vy: sang ? ngau(-14, 8) : ngau(36, 68), vx: ngau(-14, 14), co: sang ? ngau(9, 20) : loai === 'cau' ? ngau(17, 25) : loai === 'manh' ? ngau(13, 20) : ngau(21, 33), song: sang ? ngau(2.5, 6) : 40 });
  }
  function khung(t) {
    if (tat) return;
    const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t;
    g.clearRect(0, 0, W, H);
    if (ds.reduce((n, h) => n + h.nen, 0) < nen) hatNen(false);
    for (let i = ds.length - 1; i >= 0; i--) {
      const h = ds[i];
      h.tuoi += dt; h.vy += h.g * dt; h.vx *= h.can ** (dt * 60); h.vy *= h.can ** (dt * 60);
      h.x += (h.vx + Math.sin(h.tuoi * 1.3 + h.pha) * 16) * dt; h.y += h.vy * dt; h.quay += h.vq * dt; h.lat += h.vl * dt;
      if (h.dax || h.day) { h.x += h.dax * dt; h.y += h.day * dt; const m = Math.exp(-dt * 4); h.dax *= m; h.day *= m; if (Math.abs(h.dax) + Math.abs(h.day) < 2) h.dax = h.day = 0; }
      if (h.tuoi > h.song || h.y > H + 40 || h.y < -80 || h.x < -60 || h.x > W + 60) { ds.splice(i, 1); continue; }
      const con = Math.max(0, Math.min(1, (h.song - h.tuoi) * 1.8, h.tuoi * (h.nen ? 1.4 : 12)));
      const sang = h.loai === 'sang';
      g.save(); g.translate(h.x, h.y);
      if (!sang) { g.rotate(h.quay); g.scale(.25 + .75 * Math.abs(Math.cos(h.lat)), 1); }
      g.globalAlpha = con * (sang ? .45 + .55 * Math.abs(Math.sin(h.tuoi * 3 + h.pha)) : .94);
      g.drawImage(HINH[h.loai], -h.co / 2, -h.co / 2, h.co, h.co);
      g.restore();
    }
    if (ds.length || nen) requestAnimationFrame(khung);
    else chay = false;
  }
  const bat = () => { if (!chay && !tat) { chay = true; truoc = performance.now(); requestAnimationFrame(khung); } };

  // Con trỏ hay ngón tay lướt qua: hạt gần đó văng ra xa rồi rơi tiếp, giống hạt rơi của bộ máy
  const day = (px, py, tam = 135) => {
    if (tat || ctx.data?.effects === false || ctx.root?.dataset?.fx === 'off') return;
    for (const h of ds) {
      if (h.loai === 'sang') continue;
      const dx = h.x - px, dy = h.y - py, xa = Math.hypot(dx, dy);
      if (xa >= tam) continue;
      const luc = (1 - xa / tam) * 520;
      h.dax = dx / (xa || 1) * luc; h.day = dy / (xa || 1) * luc - luc * .35;
    }
  };
  addEventListener('pointermove', e => day(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const c = e.touches?.[0]; if (c) day(c.clientX, c.clientY); }, { passive: true });
  addEventListener('pointerdown', e => day(e.clientX, e.clientY, 180), { passive: true });

  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { tat = true; removeEventListener('resize', coLai); cv.remove(); } });

  return {
    nen(n) { if (tat) return; nen = n; for (let i = ds.reduce((s, h) => s + h.nen, 0); i < n; i++) hatNen(true); bat(); },
    /** Bung hạt tại (x, y). loai: danh sách hình; luc: tốc độ; roi: gia tốc rơi. */
    bung(x, y, { so = 24, loai = ['nga', 'lam', 'cau', 'sang'], luc = 260, roi = 210, co = [9, 20], doi = [1.1, 2.4], goc0 = 0, quet = 6.283 } = {}) {
      if (tat) return;
      for (let i = 0; i < so; i++) { const a = goc0 + ngau(0, quet), v = ngau(luc * .25, luc), l = chon(loai); them({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * .18, g: l === 'sang' ? roi * .15 : roi, can: .972, co: ngau(...co) * (l === 'manh' ? .75 : 1), vq: ngau(-7, 7), song: ngau(...doi), loai: l }); }
      bat();
    },
  };
}

// Một canvas hạt cho cả thiệp: cánh hoa, lá trầu, bụi vàng rơi nền và pháo giấy bung theo điểm.
// Chỉ gọi trong mount (trình duyệt). Bản nhẹ hoặc giảm chuyển động: không tạo canvas.

const LOAI = {
  canh: { mau: ['#e8343c', '#c9101f', '#ffb7a8', '#fff0d2', '#f58a7e'], r: [5, 10], g: 9, can: .6, ve(x, p) { x.beginPath(); x.moveTo(0, -p.r); x.bezierCurveTo(p.r * 1.1, -p.r * .8, p.r * .9, p.r * .7, 0, p.r); x.bezierCurveTo(-p.r * .9, p.r * .5, -p.r, -p.r * .8, 0, -p.r); x.fill(); } },
  la: { mau: ['#8fc23e', '#5d9a2c', '#c3de6a'], r: [6, 10], g: 12, can: .6, ve(x, p) { x.beginPath(); x.moveTo(0, -p.r * 1.3); x.quadraticCurveTo(p.r * 1.1, -p.r * .2, p.r * .4, p.r * .8); x.quadraticCurveTo(0, p.r * .5, -p.r * .4, p.r * .8); x.quadraticCurveTo(-p.r * 1.1, -p.r * .2, 0, -p.r * 1.3); x.fill(); } },
  vang: { mau: ['#ffe9a8', '#f4c85a', '#fff8e0'], r: [1.4, 3.6], g: -4, can: .9, ve(x, p) { x.globalAlpha *= .55 + .45 * Math.sin(p.t * 7 + p.pha); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? p.r * .45 : p.r * 2.2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); } },
  giay: { mau: ['#f4c85a', '#fff0bd', '#d9101f'], r: [3, 6], g: 150, can: 1.4, ve(x, p) { x.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); } },
};
const R = (a, b) => a + Math.random() * (b - a);

export function taoHat(ctx) {
  const rong = { nen() {}, bung() {} };
  if (ctx.reduced || typeof document === 'undefined') return rong;
  const c = document.createElement('canvas');
  c.className = 'mq-hat sh-lop-hat';
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d');
  if (!x) return rong;
  document.body.append(c);

  const ds = [];
  let W = 0, H = 0, chay = false, truoc = 0, nen = 0, tat = false;
  const co = () => { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); };
  addEventListener('resize', co);
  co();

  const them = (loai, o) => { const l = LOAI[loai]; ds.push({ l, mau: l.mau[Math.random() * l.mau.length | 0], x: 0, y: 0, vx: 0, vy: 0, t: 0, song: 99, goc: R(0, 6.3), quay: R(-2, 2), pha: R(0, 6.3), a: 1, ...o, r: R(...l.r) * (o.nen ? 1.55 : 1) }); bat(); };
  // Hạt nền: batKy = rải sẵn khắp màn hình, không thì rơi vào từ mép trên (bụi vàng bay lên từ nửa dưới)
  const themNen = batKy => {
    const k = Math.random(), loai = k < .62 ? 'canh' : k < .76 ? 'la' : 'vang', v = loai === 'vang';
    them(loai, { nen: true, x: R(0, W), y: v ? R(H * .3, H) : batKy ? R(0, H) : -16, vx: R(-14, 14), vy: v ? R(-26, -8) : R(40, 74), song: v ? R(3, 6) : 30, a: .96 });
  };
  function buoc(t) {
    if (tat) return;
    const dt = Math.min(.04, (t - truoc) / 1000 || .016);
    truoc = t;
    x.clearRect(0, 0, W, H);
    if (nen && Math.random() < .2 && ds.filter(p => p.nen).length < nen) themNen(false);
    for (let i = ds.length - 1; i >= 0; i--) {
      const p = ds[i];
      p.t += dt;
      if (p.t < 0) continue;
      if (!p.nen) { const m = Math.exp(-p.l.can * dt * 2); p.vx *= m; p.vy *= m; p.vy += (p.l.g + 40) * dt; }
      p.x += (p.vx + Math.sin(p.t * 1.7 + p.pha) * 16) * dt;
      p.y += p.vy * dt;
      p.goc += p.quay * dt;
      if (p.dax || p.day) { p.x += p.dax * dt; p.y += p.day * dt; const m = Math.exp(-dt * 4); p.dax *= m; p.day *= m; if (Math.abs(p.dax) + Math.abs(p.day) < 2) p.dax = p.day = 0; }
      if (p.t > p.song || p.y > H + 30 || p.y < -60) { ds.splice(i, 1); continue; }
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.goc);
      x.globalAlpha = Math.max(0, p.a * Math.min(1, p.t * 3, (p.song - p.t) * 1.5));
      if (p.l !== LOAI.vang) x.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 2.4 + p.pha)));
      x.fillStyle = p.mau;
      p.l.ve(x, p);
      // viền kem cho cánh và lá rơi để nổi cả trên nền son
      if (p.nen && p.l !== LOAI.vang) { x.lineWidth = 1; x.strokeStyle = 'rgba(255,232,190,.8)'; x.stroke(); }
      x.restore();
    }
    if (ds.length || nen) requestAnimationFrame(buoc);
    else chay = false;
  }
  function bat() { if (!chay && !tat) { chay = true; truoc = performance.now(); requestAnimationFrame(buoc); } }


  // Con trỏ hay ngón tay lướt qua: hạt gần đó văng ra xa rồi rơi tiếp, giống hạt rơi của bộ máy
  const day = (px, py, tam = 135) => {
    if (tat || ctx.data?.effects === false || ctx.root?.dataset?.fx === 'off') return;
    for (const p of ds) {
      if (p.t < 0) continue;
      const dx = p.x - px, dy = p.y - py, xa = Math.hypot(dx, dy);
      if (xa >= tam) continue;
      const luc = (1 - xa / tam) * 520;
      p.dax = dx / (xa || 1) * luc; p.day = dy / (xa || 1) * luc - luc * .35;
    }
  };
  addEventListener('pointermove', e => day(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const c = e.touches?.[0]; if (c) day(c.clientX, c.clientY); }, { passive: true });
  addEventListener('pointerdown', e => day(e.clientX, e.clientY, 180), { passive: true });

  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { tat = true; removeEventListener('resize', co); c.remove(); } });

  return {
    nen(n) { if (tat) return; nen = n; for (let i = ds.filter(p => p.nen).length; i < n; i++) themNen(true); bat(); },
    bung(px, py, { so = 40, loai = ['vang', 'canh'], luc = 360 } = {}) {
      if (tat) return;
      for (let i = 0; i < so; i++) {
        const a = R(0, 6.283), v = R(.25, 1) * luc;
        them(loai[i % loai.length], { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * .35, song: R(1.1, 2.6), t: -R(0, .18), quay: R(-7, 7) });
      }
    },
  };
}

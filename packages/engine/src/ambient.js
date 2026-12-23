// Hoa, cánh giấy, bọt... rơi hoặc bay liên tục phủ màn hình sau khi thiệp mở.
// Vẽ bằng một canvas 2D: mỗi hạt có tốc độ, độ đảo, vòng lật và độ sâu riêng, cùng chịu một làn gió chung
// nên rơi tự nhiên hơn đường keyframe thẳng. Con trỏ/ngón tay thổi hạt dạt ra rồi hạt tiếp tục rơi.
// Chỉ chạy trong mount của mẫu (trình duyệt). Không chạy ở bản nhẹ hoặc khi khách bật giảm chuyển động.
// Màu truyền vào có thể là mã màu hoặc var(--...) của mẫu; hình: canh (cánh hoa), giay (mảnh giấy), bot (bọt).

export const AMBIENT_SHAPES = ['canh', 'giay', 'bot'];

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);

// Đổi chuỗi màu (kể cả var(--x)) thành màu thật mà canvas hiểu được
function resolveColors(colors) {
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const out = colors.map(c => { probe.style.color = ''; probe.style.color = c; return getComputedStyle(probe).color || '#f4a7b3'; });
  probe.remove();
  return out.length ? out : ['#f4a7b3'];
}

// Số hạt: màn rộng (>= 900px) tự thêm hạt và phóng nhẹ để không bị loãng.
export function ambient(ctx, { shape = 'canh', colors = ['#f4a7b3'], direction = 'down', count = 22, size = 1 } = {}) {
  let layer = null, g = null, raf = 0, parts = [], palette = [], W = 0, H = 0, last = 0, time = 0;
  const up = direction === 'up';
  const ptr = { x: -999, y: -999, t: -1e9 };

  const resize = () => {
    if (!layer) return;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, W0() < 700 ? 1.5 : 2);
    W = globalThis.innerWidth; H = globalThis.innerHeight;
    layer.width = Math.round(W * dpr); layer.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const W0 = () => globalThis.innerWidth;

  // Hạt mới: ở trên cùng (hoặc dưới cùng khi bay lên) hoặc rải sẵn khắp màn lúc vừa mở
  const make = (scatter, kind, scale) => {
    const depth = rnd(.62, 1.35); // gần to và nhanh, xa nhỏ và chậm
    const r = rnd(6.2, 11.0) * scale * depth * (kind === 'bot' ? .9 : 1);
    return {
      x: rnd(0, W), y: scatter ? rnd(0, H) : (up ? H + 24 : -24),
      vx: rnd(-.25, .45) * depth, vy: (up ? -1 : 1) * rnd(.45, 1.25) * depth,
      r, depth, rot: rnd(0, TAU), vr: rnd(-.028, .028),
      ph: rnd(0, TAU), ps: rnd(.014, .03),           // pha và nhịp đảo/lật
      sway: rnd(.25, .85), px: 0, py: 0,             // độ đảo, vận tốc bị thổi
      shimmer: Math.random() < 0.35,
      a: rnd(.62, .92) * (.7 + depth * .3), c: palette[Math.floor(Math.random() * palette.length)],
    };
  };

  const drawPart = (p, shapeKind, isSig) => {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.globalAlpha = isSig && p.shimmer ? p.a * (.72 + .28 * Math.sin(p.ph * 2.5)) : p.a;
    g.fillStyle = p.c;
    if (shapeKind === 'bot') {
      g.beginPath(); g.arc(0, 0, p.r * .8, 0, TAU);
      g.strokeStyle = p.c; g.lineWidth = 1.4; g.stroke();
      g.globalAlpha = p.a * .18; g.fill();
    } else {
      g.scale(1, Math.cos(p.ph)); // lật như hạt xoay trong không khí
      g.beginPath();
      if (shapeKind === 'giay') g.rect(-p.r * .55, -p.r * .9, p.r * 1.1, p.r * 1.8);
      else {
        g.moveTo(0, -p.r);
        g.bezierCurveTo(p.r, -p.r, p.r, p.r * .6, 0, p.r);
        g.bezierCurveTo(-p.r, p.r * .6, -p.r, -p.r, 0, -p.r);
      }
      g.fill();
    }
    g.restore();
  };

  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (document.hidden || !layer) { last = now; return; }
    const root = document.documentElement;
    if (root.dataset.fx === 'off') { g.clearRect(0, 0, W, H); last = now; return; }
    const dt = Math.min(2.2, (now - last) / 16.667 || 1); // chuẩn hoá theo 60 khung/giây
    last = now; time += dt;
    const kind = layer.dataset.shape;
    const isSig = (ctx.decoration?.petals || ctx.tier || ctx.theme?.tier || document.documentElement.dataset.tier) === 'signature';
    const gust = Math.sin(time * .004) * .22 + Math.sin(time * .011 + 1.3) * .1; // gió chung đổi chiều chậm
    const hot = now - ptr.t < 1200;
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.ph += p.ps * dt;
      p.x += (p.vx + Math.sin(p.ph * 1.3) * p.sway + gust * p.depth) * dt + p.px * dt;
      p.y += p.vy * dt + p.py * dt;
      p.rot += p.vr * dt;
      if (hot) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 12100 && d2 > 1) { const d = Math.sqrt(d2), f = (110 - d) / 110 * 1.7; p.px += dx / d * f; p.py += dy / d * f - .15; }
      }
      p.px *= Math.pow(.92, dt); p.py *= Math.pow(.92, dt);
      if (p.y > H + 28 || p.y < -34 || p.x < -40 || p.x > W + 40) {
        parts[i] = make(false, kind, scaleOf());
        if (parts[i].x < 0 || parts[i].x > W) parts[i].x = rnd(0, W);
        continue;
      }
      drawPart(p, kind, isSig);
    }
  };
  const effSize = Math.max(0.78, size);
  const scaleOf = () => (W >= 900 ? effSize * 1.2 : effSize);

  const track = e => {
    const t = e.touches?.[0] || e;
    ptr.x = t.clientX; ptr.y = t.clientY; ptr.t = performance.now();
  };
  const onVis = () => { last = performance.now(); };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    layer?.remove(); layer = null; g = null; parts = [];
    removeEventListener('resize', resize);
    removeEventListener('pointermove', track);
    removeEventListener('pointerdown', track);
    removeEventListener('touchmove', track);
    document.removeEventListener('visibilitychange', onVis);
  };

  const start = () => {
    if (ctx.reduced || layer || typeof document === 'undefined' || typeof requestAnimationFrame !== 'function') return;
    const preset = ctx.data?.fxPreset || document.documentElement.dataset.fxPreset || 'auto';
    if (preset === 'em-diu') return;
    const picked = preset === 'hoa-roi' ? 'canh' : preset === 'anh-sao' ? 'bot' : preset === 'kim-tuyen' ? 'giay' : shape;
    layer = document.createElement('canvas');
    layer.className = 'sh-roi';
    layer.setAttribute('aria-hidden', 'true');
    layer.dataset.shape = AMBIENT_SHAPES.includes(picked) ? picked : 'canh';
    layer.dataset.direction = up ? 'up' : 'down';
    g = layer.getContext('2d');
    if (!g) { layer = null; return; }
    document.body.append(layer);
    palette = resolveColors(colors);
    resize();
    // Phân tầng mật độ hoa rơi theo hạng: Standard dịu nhẹ, Premium 2 tầng chiều sâu, VIP giàu sức sống
    const tier = ctx.decoration?.petals || ctx.tier || ctx.theme?.tier || document.documentElement.dataset.tier || 'basic';
    const tierScale = tier === 'signature' ? 1.25 : tier === 'premium' ? 1.0 : 0.6;
    const boosted = Math.max(8, Math.round(count * 1.4 * tierScale));
    const cap = tier === 'signature' ? 44 : 36;
    const total = Math.min(cap, W >= 900 ? Math.round(boosted * 1.32) : boosted);
    parts = Array.from({ length: total }, () => make(true, layer.dataset.shape, scaleOf()));
    last = performance.now();
    addEventListener('resize', resize);
    addEventListener('pointermove', track, { passive: true });
    addEventListener('pointerdown', track, { passive: true });
    addEventListener('touchmove', track, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
  };

  ctx.on('open', start);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  if (ctx.opened) start();
  return stop;
}

// Starlit sky, nebula, moon, aura spill, fairy-light swags & constellation glyphs.
// Procedural Canvas 2D + SVG helpers (zero external dependencies, CORS-safe, respects lite/fx-off).

const D = Math.PI / 180;
const TAU = Math.PI * 2;

export const GLYPHS = {
  A: '0,6 2,0 4,6|1,3 3,3',
  B: '0,6 0,0 2.9,0 3.7,1.4 2.9,2.8 0,2.8|2.9,2.8 4,4.3 3.1,6 0,6',
  C: '4,.9 2.6,0 1,.4 0,2.2 0,3.8 1,5.6 2.6,6 4,5.1',
  D: '0,0 0,6 2.3,6 4,4.2 4,1.8 2.3,0 0,0',
  E: '4,0 0,0 0,6 4,6|0,3 3,3',
  F: '4,0 0,0 0,6|0,3 3,3',
  G: '4,.9 2.6,0 1,.4 0,2.2 0,3.8 1,5.6 2.6,6 4,5 4,3.4 2.4,3.4',
  H: '0,0 0,6|4,0 4,6|0,3 4,3',
  I: '0,0 2,0|1,0 1,6|0,6 2,6',
  J: '1,0 4,0|3,0 3,4.6 2,6 .6,5.6 0,4.4',
  K: '0,0 0,6|3.8,0 1.4,2.15 0,3.4|1.4,2.15 4,6',
  L: '0,0 0,6 3.6,6',
  M: '0,6 0,0 2,3.6 4,0 4,6',
  N: '0,6 0,0 4,6 4,0',
  O: '2,0 .4,1 0,3 .4,5 2,6 3.6,5 4,3 3.6,1 2,0',
  P: '0,6 0,0 2.9,0 4,1.5 2.9,3 0,3',
  Q: '2,0 .4,1 0,3 .4,5 2,6 3.6,5 4,3 3.6,1 2,0|2.7,4.5 4.2,6.3',
  R: '0,6 0,0 2.9,0 4,1.5 2.9,3 0,3|2,3 4,6',
  S: '4,.8 2.4,0 .6,.5 .2,1.8 1.4,2.8 2.8,3.3 3.9,4.4 3.4,5.6 1.6,6 0,5.2',
  T: '0,0 4,0|2,0 2,6',
  U: '0,0 0,4.4 1,5.8 3,5.8 4,4.4 4,0',
  V: '0,0 2,6 4,0',
  W: '0,0 1,6 2,2.6 3,6 4,0',
  X: '0,0 2,3 4,6|4,0 2,3 0,6',
  Y: '0,0 2,3 4,0|2,3 2,6',
  Z: '0,0 4,0 0,6 4,6',
};

// Normalize Vietnamese characters (e.g. "Đức" -> "D", "Ánh" -> "A") to A-Z glyph key.
export function initialLetter(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] || '';
  if (!last) return '';
  let ch = last[0].replace(/đ/g, 'd').replace(/Đ/g, 'D');
  try { ch = ch.normalize('NFD')[0]; } catch {}
  ch = ch.toUpperCase();
  return Object.hasOwn(GLYPHS, ch) ? ch : '';
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Build constellation data (viewBox, stars, segments, dust) for a pair of initials.
export function buildConstellation(first, second) {
  const a = initialLetter(first);
  const b = initialLetter(second);
  if (!a || !b) {
    // Fallback Big Dipper-inspired constellation when names don't map to A-Z.
    const pts = [[0, 3.8], [1.7, 2.9], [3.3, 3.1], [4.9, 3.9], [5.4, 5.4], [7.3, 5.1], [7.8, 3.3]];
    const stars = pts.map(([x, y], i) => ({ x, y, big: i === 0 || i === 5 || i === 6, d: +(i * 0.08).toFixed(2), h: hash(i + 5) }));
    const segs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]].map(([i, j]) => [stars[i], stars[j]]);
    return { code: 'dipper', stars, segs, dust: [], viewBox: '-1.2 1.2 10.4 5.8', ratio: +(10.4 / 5.8).toFixed(3) };
  }
  const stars = [];
  const byKey = new Map();
  const segs = [];
  let pos = 0;
  const GAP = 1.7;
  const addStar = (x, y, big = false) => {
    const key = `${x.toFixed(2)},${y.toFixed(2)}`;
    if (byKey.has(key)) {
      const existing = byKey.get(key);
      if (big) existing.big = true;
      return existing;
    }
    const h = hash(x * 7.3 + y * 13.1 + pos);
    const s = { x: x + (h - 0.5) * 0.24, y: y + (hash(h * 91) - 0.5) * 0.24, big, h, d: 0 };
    byKey.set(key, s);
    stars.push(s);
    return s;
  };
  [a, b].forEach((ch, li) => {
    if (li) {
      const sep = addStar(pos + GAP, 3.1, true);
      sep.sep = true;
      pos += GAP * 2;
    }
    let w = 0;
    for (const stroke of GLYPHS[ch].split('|')) {
      const pts = stroke.split(' ').map(pair => {
        const [gx, gy] = pair.split(',').map(Number);
        w = Math.max(w, gx);
        return addStar(pos + gx, gy);
      });
      pts[0].big = true;
      pts[pts.length - 1].big = true;
      for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
    }
    pos += w;
  });
  const sorted = [...stars].sort((u, v) => (u.x + u.y * 0.15) - (v.x + v.y * 0.15));
  sorted.forEach((s, i) => { s.d = +(i / Math.max(1, sorted.length - 1) * 0.55).toFixed(2); });
  const dust = Array.from({ length: 7 }, (_, i) => ({
    x: -0.9 + hash(i * 3.7 + pos) * (pos + 1.8),
    y: -0.9 + hash(i * 5.3 + 1.1) * 7.8,
    d: +(0.2 + hash(i + 9) * 0.5).toFixed(2),
  }));
  const PAD = 1.4;
  const vbW = pos + PAD * 2;
  const vbH = 6 + PAD * 2;
  return {
    code: `${a}${b}`,
    stars,
    segs,
    dust,
    viewBox: `${-PAD} ${-PAD} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`,
    ratio: +(vbW / vbH).toFixed(3),
  };
}

function hash2(a, b) {
  const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return q - Math.floor(q);
}

function noise(a, b) {
  const ia = Math.floor(a), ib = Math.floor(b);
  let fa = a - ia, fb = b - ib;
  fa = fa * fa * (3 - 2 * fa);
  fb = fb * fb * (3 - 2 * fb);
  return (hash2(ia, ib) * (1 - fa) + hash2(ia + 1, ib) * fa) * (1 - fb)
    + (hash2(ia, ib + 1) * (1 - fa) + hash2(ia + 1, ib + 1) * fa) * fb;
}

function fbm(a, b) {
  return noise(a, b) * 0.55 + noise(a * 2.1 + 7, b * 2.1) * 0.29 + noise(a * 4.3, b * 4.3 + 5) * 0.16;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mixRgb(a, b, t) {
  return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
}

function rgbVar(el, name, fallback) {
  const v = getComputedStyle(el).getPropertyValue(name).split(',').map(Number);
  return v.length === 3 && v.every(Number.isFinite) ? v : fallback;
}

function paletteOf(el) {
  return {
    glow: rgbVar(el, '--sl-glow-rgb', [212, 180, 131]),
    neb: rgbVar(el, '--sl-neb-rgb', [58, 82, 130]),
  };
}

const TINT = ['214,224,255', '236,240,255', '255,248,236', '255,232,204', '255,214,176'];

function drawStar(g, px, py, r, c, a, flare = 0) {
  if (r > 1) {
    const grad = g.createRadialGradient(px, py, 0, px, py, r * 7);
    grad.addColorStop(0, `rgba(${c},${(a * 0.42).toFixed(3)})`);
    grad.addColorStop(0.3, `rgba(${c},${(a * 0.11).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = grad;
    g.fillRect(px - r * 7, py - r * 7, r * 14, r * 14);
  }
  if (flare) {
    for (const hz of [true, false]) {
      const grad = hz
        ? g.createLinearGradient(px - flare, 0, px + flare, 0)
        : g.createLinearGradient(0, py - flare, 0, py + flare);
      grad.addColorStop(0, `rgba(${c},0)`);
      grad.addColorStop(0.5, `rgba(${c},${(a * 0.88).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grad;
      g.beginPath();
      const t = Math.max(0.45, r * 0.42);
      if (hz) {
        g.moveTo(px - flare, py);
        g.quadraticCurveTo(px, py - t, px + flare, py);
        g.quadraticCurveTo(px, py + t, px - flare, py);
      } else {
        g.moveTo(px, py - flare);
        g.quadraticCurveTo(px - t, py, px, py + flare);
        g.quadraticCurveTo(px + t, py, px, py - flare);
      }
      g.fill();
    }
  }
  g.fillStyle = `rgba(${c},${a.toFixed(3)})`;
  g.beginPath();
  g.arc(px, py, r, 0, TAU);
  g.fill();
}

function drawHaze(g, w, h, p, o) {
  const q = Math.max(5, Math.min(w, h) / 110);
  const W = Math.max(24, Math.round(w / q));
  const H = Math.max(24, Math.round(h / q));
  const offCv = document.createElement('canvas');
  offCv.width = W;
  offCv.height = H;
  const ctx = offCv.getContext('2d');
  if (!ctx) return () => 0;
  const im = ctx.createImageData(W, H);
  const d = im.data;
  const ca = Math.cos(o.ang * D), sa = Math.sin(o.ang * D);
  const m = Math.min(W, H), sd = o.seed || 3;
  const cool = mixRgb(p.neb, [176, 196, 240], 0.3);
  const warm = mixRgb(p.neb, p.glow, 0.42);
  for (let y = 0; y < H; y++) {
    for (let i = 0; i < W; i++) {
      const u = (i - W * o.cx) / m;
      const v = (y - H * o.cy) / m;
      const along = u * ca + v * sa;
      let off = -u * sa + v * ca;
      const n = fbm(along * 3.1 + sd, off * 5.2 + 11);
      const n2 = fbm(along * 7.3 + 31, off * 12 + sd);
      off += (n - 0.5) * 0.34;
      const band = Math.exp(-Math.pow(off / o.wid, 2));
      const core = Math.exp(-Math.pow(off / (o.wid * 0.42), 2)) * Math.exp(-along * along * 1.1);
      const rift = Math.exp(-Math.pow((off - 0.03 + (n2 - 0.5) * 0.16) / (o.wid * 0.17), 2)) * 0.42;
      const n3 = fbm(along * 19 + 7, off * 24 + 3);
      const a = (band * (0.2 + 0.8 * (n - 0.26) + 0.5 * (n3 - 0.5)) + core * 0.3)
        * (1 - rift * Math.min(1, band * 1.4))
        + (fbm(u * 1.4 + 5, v * 1.4 + sd) - 0.46) * 0.2;
      const col = mixRgb(cool, warm, Math.min(1, core * 0.8));
      const k = (y * W + i) * 4;
      d[k] = col[0];
      d[k + 1] = col[1];
      d[k + 2] = col[2];
      d[k + 3] = Math.max(0, Math.min(255, 255 * Math.min(0.8, a * o.gain) + hash2(i, y) * 1.4));
    }
  }
  ctx.putImageData(im, 0, 0);
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(offCv, 0, 0, w, h);
  g.restore();
  return (px, py) => {
    const u = (px / w * W - W * o.cx) / m;
    const v = (py / h * H - H * o.cy) / m;
    return Math.exp(-Math.pow((-u * sa + v * ca) / (o.wid * 1.15), 2));
  };
}

function sowStars(g, w, h, o) {
  const r = rng(o.seed || 7);
  const n = Math.round((w * h) / o.per);
  for (let i = 0; i < n; i++) {
    const px = r() * w;
    const py = r() * h;
    if (o.dense && r() > 0.24 + 0.76 * o.dense(px, py)) continue;
    const a = Math.pow(r(), 2.6);
    const q = o.quiet ? o.quiet(px) : 0;
    drawStar(g, px, py, 0.36 + a * 0.62, TINT[Math.floor(r() * r() * 5)], (0.2 + a * 0.62) * (o.gain || 1) * (1 - q), 0);
  }
}

export function drawPane(cv, hostEl, o = {}) {
  const w = cv.width, h = cv.height;
  if (!w || !h) return;
  const g = cv.getContext('2d');
  if (!g) return;
  const p = paletteOf(hostEl);
  const k = o.scale || 1;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  if (o.base) {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, o.base[0]);
    grad.addColorStop(1, o.base[1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  } else {
    g.clearRect(0, 0, w, h);
  }
  const dens = drawHaze(g, w, h, p, { ang: o.ang ?? -52, cx: 0.5, cy: o.cy ?? 0.5, wid: o.wid ?? 0.34, gain: o.gain ?? 0.85, seed: o.seed ?? 11 });
  g.scale(k, k);
  sowStars(g, w / k, h / k, { per: o.per ?? 280, dense: (a, b) => dens(a * k, b * k), seed: o.seed ?? 11, gain: o.star ?? 1 });
  if (o.big) {
    const r = rng((o.seed ?? 11) + 3);
    const glowStr = p.glow.map(Math.round).join(',');
    for (let i = 0; i < o.big; i++) {
      drawStar(g, r() * w / k, r() * h / k, 0.9 + r() * 0.6, i % 2 ? glowStr : TINT[1], 0.7 + r() * 0.25, i % 3 ? 0 : 7);
    }
  }
  g.restore();
}

export function drawSky(box, hostEl) {
  const w = document.documentElement.clientWidth || window.innerWidth;
  const h = Math.max(window.innerHeight, Math.min(window.screen.height || 0, 1400));
  if (w < 40) return;
  const far = box.querySelector('.sl-sky-far');
  const near = box.querySelector('.sl-sky-near');
  if (!far || !near) return;
  const wide = w >= 700;
  const half = wide ? Math.min(23 * 16, w / 2 - 90) : w / 2;
  const PAD = 90;
  const W = w + 40;
  const H = h + PAD * 2;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const p = paletteOf(hostEl);
  const glowStr = p.glow.map(Math.round).join(',');
  const quiet = k => px => {
    const d = Math.abs(px - W / 2);
    const e = wide ? (d - half) / 150 : (d - half + 30) / 26;
    return k * (1 - Math.max(0, Math.min(1, e)));
  };
  for (const cv of [far, near]) {
    cv.style.width = `${W}px`;
    cv.style.height = `${H}px`;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  const gf = far.getContext('2d');
  const gn = near.getContext('2d');
  if (!gf || !gn) return;
  gf.setTransform(dpr, 0, 0, dpr, 0, 0);
  gn.setTransform(dpr, 0, 0, dpr, 0, 0);
  const dens = drawHaze(gf, W, H, p, wide ? { ang: -56, cx: 0.8, cy: 0.46, wid: 0.27, gain: 0.5, seed: 3 } : { ang: -66, cx: 0.66, cy: 0.44, wid: 0.4, gain: 0.42, seed: 3 });
  sowStars(gf, W, H, { per: 320, dense: dens, quiet: quiet(wide ? 0.42 : 0.28), seed: 7, gain: 0.9 });
  const r = rng(29);
  const n = Math.round((W * H) / 17000);
  const qn = quiet(0.92);
  const placed = [];
  for (let k = 0; k < n * 3 && placed.length < n; k++) {
    const px = r() * W, py = r() * H, a = r();
    if (placed.some(s => Math.hypot(s[0] - px, s[1] - py) < 74)) continue;
    placed.push([px, py]);
    drawStar(gn, px, py, 0.85 + a * 0.75, r() < 0.42 ? glowStr : TINT[Math.floor(r() * 4)], (0.5 + a * 0.4) * (1 - qn(px)), 0);
  }
  let bigCount = 0;
  for (let k = 0; k < 90 && bigCount < (wide ? 7 : 4); k++) {
    const px = wide ? (r() < 0.5 ? r() * 0.24 : 1 - r() * 0.24) * W : (r() < 0.5 ? 12 + r() * 14 : W - 12 - r() * 14);
    const py = r() * H;
    if (qn(px) > 0.3 || placed.some(s => s[2] && Math.hypot(s[0] - px, s[1] - py) < 190)) continue;
    placed.push([px, py, 1]);
    bigCount++;
    drawStar(gn, px, py, 1.25 + r() * 0.55, bigCount % 3 ? glowStr : TINT[1], 0.92, wide ? 13 + r() * 12 : 8 + r() * 5);
  }
}

// Subtle circular star chart dome behind hero, seeded deterministically by wedding date.
export function drawDome(cv, iso, hostEl) {
  const S = cv.clientWidth;
  if (!S) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(S * dpr);
  cv.height = Math.round(S * dpr);
  const g = cv.getContext('2d');
  if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const C = S / 2;
  const R = C - 8;
  const glow = paletteOf(hostEl).glow.map(Math.round).join(',');
  const wide = S > 700;
  const t = Date.parse(iso || '') || 1800000000000;
  const seed = Math.abs(Math.floor(t / 86400000)) % 9973;
  const r = rng(seed);
  g.strokeStyle = `rgba(${glow},.45)`;
  g.lineWidth = 0.8;
  g.beginPath(); g.arc(C, C, R, 0, TAU); g.stroke();
  g.strokeStyle = `rgba(${glow},.22)`;
  g.lineWidth = 0.6;
  g.beginPath(); g.arc(C, C, R * 0.955, 0, TAU); g.stroke();
  for (let a = 0; a < 360; a += 2) {
    const len = a % 30 === 0 ? 1 : a % 10 === 0 ? 0.6 : 0.3;
    const s = Math.sin(a * D), c = Math.cos(a * D);
    g.strokeStyle = `rgba(${glow},${a % 10 ? 0.28 : 0.56})`;
    g.beginPath();
    g.moveTo(C + s * R, C + c * R);
    g.lineTo(C + s * (R - R * 0.045 * len), C + c * (R - R * 0.045 * len));
    g.stroke();
  }
  g.setLineDash([1, 5]);
  for (const frac of [0.34, 0.65]) {
    g.strokeStyle = `rgba(${glow},.24)`;
    g.beginPath(); g.arc(C, C, R * frac, 0, TAU); g.stroke();
  }
  g.setLineDash([]);
  // Procedural constellation arcs anchored around the ring
  const pts = [];
  for (let i = 0; i < 48; i++) {
    const ang = r() * TAU;
    const rad = Math.sqrt(0.08 + r() * 0.86) * R * 0.92;
    pts.push([C + Math.cos(ang) * rad, C + Math.sin(ang) * rad, r()]);
  }
  g.strokeStyle = `rgba(${glow},.28)`;
  g.lineWidth = wide ? 0.85 : 0.65;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d > R * 0.14 && d < R * 0.32 && (i + j) % 5 === 0) {
        const ux = (pts[j][0] - pts[i][0]) / d, uy = (pts[j][1] - pts[i][1]) / d;
        const gp = Math.min(4.5, d * 0.2);
        g.beginPath();
        g.moveTo(pts[i][0] + ux * gp, pts[i][1] + uy * gp);
        g.lineTo(pts[j][0] - ux * gp, pts[j][1] - uy * gp);
        g.stroke();
      }
    }
  }
  for (const [x, y, b] of pts) {
    drawStar(g, x, y, (0.65 + b * 1.45) * (wide ? 1 : 0.82), glow, 0.35 + b * 0.5, b > 0.88 ? 8 : 0);
  }
}

// Synodic moon phase from wedding date (mean lunar cycle 29.530588d).
const MARIA = [[-16, 33, 17, 0.9], [17, 28, 11, 0.85], [31, 8, 14, 0.95], [51, -8, 11, 0.75], [-17, -21, 12, 0.7], [-57, 18, 19, 0.8], [-48, 2, 13, 0.7]];
export function drawMoon(cv, iso, size = 40) {
  const t = Date.parse(iso || '') || Date.UTC(2027, 9, 24);
  const synodic = 29.530588 * 86400000;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14);
  const phase = (((t - knownNew) % synodic) + synodic) % synodic / synodic * TAU;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const S = Math.round(size * dpr);
  const c = S / 2, R = c - 1;
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  if (!g) return;
  const im = g.createImageData(S, S);
  const d = im.data;
  const tilt = -18 * D;
  const lx = Math.sin(phase), lz = -Math.cos(phase);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let py = 0; py < S; py++) {
    for (let px = 0; px < S; px++) {
      const X = (px + 0.5 - c) / R;
      const Y = -(py + 0.5 - c) / R;
      const q = X * X + Y * Y;
      if (q > 1.03) continue;
      const u = X * ct - Y * st;
      const v = X * st + Y * ct;
      const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lo = Math.atan2(u, w) / D;
      const la = Math.asin(Math.max(-1, Math.min(1, v))) / D;
      let dark = 0;
      const wob = (noise(lo * 0.13 + 9, la * 0.13 + 4) - 0.5) * 9;
      for (const [mlo, mla, mr, md] of MARIA) {
        const dx = (lo - mlo) * Math.cos(la * D), dy = la - mla;
        const e = Math.hypot(dx, dy) + wob;
        dark = Math.max(dark, md * Math.max(0, Math.min(1, (mr + 3 - e) / 6)));
      }
      const alb = 0.93 - dark * 0.33 + (noise(lo * 0.4, la * 0.4) - 0.5) * 0.08;
      const sun = u * lx + w * lz;
      let lit = Math.max(0, Math.min(1, (sun + 0.02) / 0.18));
      lit *= 0.78 + 0.22 * Math.sqrt(Math.max(0, sun));
      const l = Math.min(1, alb * (lit > 0.02 ? Math.max(lit, 0.32) : 0.52));
      const al = Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * R + 0.5));
      const o4 = (py * S + px) * 4;
      d[o4] = 255 * l;
      d[o4 + 1] = 249 * l;
      d[o4 + 2] = 236 * l;
      d[o4 + 3] = 255 * al * (0.16 + 0.84 * lit);
    }
  }
  g.putImageData(im, 0, 0);
}

// Soft color halo behind photo frames using cascaded downscale/upscale (no pixel reads).
export function drawSpill(host, img) {
  if (!host || !img) return;
  const run = () => {
    if (!img.naturalWidth) return;
    let c = host.querySelector('canvas.sl-spill');
    if (!c) {
      c = document.createElement('canvas');
      c.className = 'sl-spill';
      c.setAttribute('aria-hidden', 'true');
      host.prepend(c);
    }
    const a = document.createElement('canvas'); a.width = 10; a.height = 13;
    const ax = a.getContext('2d'); ax.imageSmoothingQuality = 'high'; ax.drawImage(img, 0, 0, 10, 13);
    const b = document.createElement('canvas'); b.width = 40; b.height = 52;
    const bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, 40, 52);
    c.width = 120; c.height = 156;
    const cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, 120, 156);
    host.classList.add('has-spill');
  };
  if (img.complete && img.naturalWidth) run();
  else img.addEventListener('load', run, { once: true });
}

// Curved fairy-light SVG swags connecting each row of hanging album frames.
export function drawSwags(grid) {
  const host = grid?.parentNode;
  if (!host) return;
  host.querySelector('svg.sl-swag')?.remove();
  const items = [...grid.querySelectorAll('.sl-photo')];
  const W = grid.clientWidth, H = grid.clientHeight;
  if (!items.length || !W || !H) return;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const up = 1.2 * rem;
  const rows = [];
  for (const f of items) {
    const q = [f.offsetLeft + f.offsetWidth / 2, f.offsetTop - up];
    const r = rows[rows.length - 1];
    if (r && Math.abs(r[0][1] - q[1]) < 3.4 * rem && q[0] > r[r.length - 1][0]) r.push(q);
    else rows.push([q]);
  }
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const mk = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    svg.appendChild(el);
  };
  svg.setAttribute('class', 'sl-swag');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.cssText = `left:${grid.offsetLeft}px;top:${grid.offsetTop}px;width:${W}px;height:${H}px`;
  for (const r of rows) {
    const out = Math.min(90, W * 0.09);
    const P = [[-out, r[0][1] - 12], ...r, [W + out, r[r.length - 1][1] - 12]];
    let d = `M${Math.round(P[0][0])} ${Math.round(P[0][1])}`;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i];
      const dx = b[0] - a[0];
      const sag = Math.min(17, Math.abs(dx) * 0.07);
      const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + sag * 2;
      d += `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
      const bulbs = Math.max(1, Math.round(Math.abs(dx) / 34));
      for (let j = 1; j < bulbs; j++) {
        const t = j / bulbs, u = 1 - t;
        mk('circle', {
          class: 'sl-bulb',
          r: 1.25,
          cx: (u * u * a[0] + 2 * u * t * cx + t * t * b[0]).toFixed(1),
          cy: (u * u * a[1] + 2 * u * t * cy + t * t * b[1] + 2.4).toFixed(1),
        });
      }
    }
    mk('path', { d, class: 'sl-wire' });
  }
  host.insertBefore(svg, grid);
}

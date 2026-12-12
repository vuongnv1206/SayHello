// Hiệu ứng canvas của Đầm Sen: một nhịp vẽ, hạt (đom đóm, tia vàng, cánh sen, sao băng) và mặt nước gợn.
// Chỉ gọi trong mount (trình duyệt). Bản nhẹ hoặc giảm chuyển động: không tạo canvas.
const TAU = Math.PI * 2;
export const kep = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const em = t => { t = kep(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2; };
export const doan = (t, a, b) => em((t - a) / (b - a));
export const ngau = (a, b) => a + Math.random() * (b - a);

/* ---------- Nhịp vẽ duy nhất: chỉ chạy khi còn việc ---------- */
export function taoNhip() {
  const viec = new Set();
  let truoc = 0, chay = false, tat = false;
  const nhip = ms => {
    if (tat || !viec.size) { chay = false; truoc = 0; return; }
    const gio = ms / 1000, dt = Math.min(.05, gio - truoc || .016);
    truoc = gio;
    viec.forEach(fn => fn(gio, dt));
    requestAnimationFrame(nhip);
  };
  return {
    them(fn) { if (tat) return () => {}; viec.add(fn); if (!chay) { chay = true; requestAnimationFrame(nhip); } return () => viec.delete(fn); },
    tat() { tat = true; viec.clear(); },
  };
}

// Canvas tự co theo khung chứa, kích thước tính theo px CSS
function khungVe(canvas, tranDpr = 1.5) {
  const k = { w: 0, h: 0, c: canvas.getContext('2d') };
  const doLai = () => {
    const d = Math.min(tranDpr, devicePixelRatio || 1);
    k.w = canvas.clientWidth; k.h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(k.w * d)); canvas.height = Math.max(1, Math.round(k.h * d));
    k.c?.setTransform(d, 0, 0, d, 0, 0);
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(doLai).observe(canvas);
  doLai();
  return k;
}

// Chỉ vẽ khi phần tử còn trên màn hình
export function veKhiThay(nhip, el, fn) {
  let bo = null;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) bo ||= nhip.them(fn);
    else if (bo) { bo(); bo = null; }
  })).observe(el);
}

function quang(mau, loi) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, loi); g.addColorStop(.16, `rgba(${mau},.95)`); g.addColorStop(.42, `rgba(${mau},.26)`); g.addColorStop(1, `rgba(${mau},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return c;
}

export function taoHat(ctx, nhip) {
  const rong = { them() {}, bo() {}, huong() {}, day() {} };
  if (ctx.reduced || typeof document === 'undefined') return rong;
  const cv = document.createElement('canvas');
  cv.className = 'ds-hat sh-lop-hat';
  cv.setAttribute('aria-hidden', 'true');
  if (!cv.getContext('2d')) return rong;
  document.body.append(cv);
  const k = khungVe(cv);
  const anhCanh = Object.assign(new Image(), { src: new URL('./art/canh.webp', import.meta.url).href });
  const QUANG = { vang: quang('255,206,100', '#fffbe8'), hong: quang('238,150,190', '#fff2f8'), luc: quang('206,255,140', '#fbfff0') };
  const hat = [];
  let dich = null, tat = false;
  const veQuang = (h, a, r) => { k.c.globalAlpha = kep(a, 0, 1); k.c.drawImage(QUANG[h.mau], h.x - r, h.y - r, r * 2, r * 2); };
  const LOAI = {
    dom: {
      sinh: () => ({ x: ngau(0, k.w), y: ngau(k.h * .55, k.h), vx: 0, vy: 0, r: ngau(1.8, 3.8), pha: ngau(0, TAU), nhanh: ngau(.4, 1.0), mau: Math.random() < .7 ? 'vang' : 'luc' }),
      cap(h, dt, t) {
        h.vx += (Math.cos(t * h.nhanh + h.pha * 3) * 22 - h.vx) * dt * 1.4;
        h.vy += (Math.sin(t * h.nhanh * 1.3 + h.pha) * 18 - 3 - h.vy) * dt * 1.4;
        const d = dich?.(h, t);
        if (d) { h.x += (d[0] - h.x) * dt * d[2]; h.y += (d[1] - h.y) * dt * d[2]; }
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (h.x < -30) h.x = k.w + 20;
        if (h.x > k.w + 30) h.x = -20;
        if (h.y < -30) h.y = k.h + 20;
        if (h.y > k.h + 30) h.y = -20;
        return true;
      },
      ve(h, t) { veQuang(h, (.06 + .18 * (.5 + .5 * Math.sin(t * h.nhanh * 2.0 + h.pha)) ** 2), h.r); },
    },
    tia: {
      sinh: o => { const g = o.goc != null ? o.goc + ngau(-o.xoe, o.xoe) : ngau(0, TAU), v = ngau(.25, 1) * (o.luc || 260); return { x: o.x, y: o.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, doi: 0, tho: ngau(.8, 1.9), r: ngau(3, 11), mau: Math.random() < .75 ? 'vang' : 'hong', nang: o.nang ?? 40 }; },
      cap(h, dt) { h.doi += dt; h.vx *= 1 - dt * 1.5; h.vy = h.vy * (1 - dt * 1.5) + h.nang * dt; h.x += h.vx * dt; h.y += h.vy * dt; return h.doi < h.tho; },
      ve(h) { const p = Math.max(0, 1 - h.doi / h.tho); veQuang(h, p * 1.4, h.r * (.4 + p * .6)); },
    },
    canh: {
      sinh: o => ({ x: o.x ?? ngau(0, k.w), y: o.y ?? ngau(k.h * .42, k.h * .95), vx: o.x != null ? ngau(-170, 170) : ngau(-8, 22), vy: o.y != null ? ngau(-230, 30) : ngau(22, 52), r: ngau(6, 12), pha: ngau(0, TAU), nhanh: ngau(.6, 1.5), mai: o.x == null }),
      cap(h, dt, t) {
        h.vx += (Math.sin(t * h.nhanh + h.pha) * 26 - h.vx) * dt * (h.mai ? .8 : 1.1); h.vy += ((h.mai ? 38 : 70) - h.vy) * dt * .9;
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (h.y > k.h + 30) { if (!h.mai) return false; h.y = -30; h.x = ngau(0, k.w); }
        return true;
      },
      ve(h, t) {
        if (!anhCanh.complete || !anhCanh.naturalWidth) return;
        k.c.save(); k.c.globalAlpha = .88; k.c.translate(h.x, h.y);
        k.c.rotate(Math.sin(t * h.nhanh + h.pha) * 1.1 + h.pha); k.c.scale(Math.cos(t * h.nhanh * 1.7 + h.pha) * .55 + .45, 1);
        k.c.drawImage(anhCanh, -h.r, -h.r * 1.36, h.r * 2, h.r * 2.72); k.c.restore();
      },
    },
    sao: {
      sinh: () => ({ x: ngau(k.w * .25, k.w), y: ngau(0, k.h * .25), doi: 0 }),
      cap(h, dt) { h.doi += dt; h.x -= 520 * dt; h.y += 230 * dt; return h.doi < .9; },
      ve(h) {
        const g = k.c.createLinearGradient(h.x, h.y, h.x + 120, h.y - 53);
        g.addColorStop(0, 'rgba(255,248,220,.95)'); g.addColorStop(1, 'rgba(255,214,150,0)');
        k.c.globalAlpha = Math.max(0, Math.sin(h.doi / .9 * Math.PI)); k.c.strokeStyle = g; k.c.lineWidth = 1.8;
        k.c.beginPath(); k.c.moveTo(h.x, h.y); k.c.lineTo(h.x + 120, h.y - 53); k.c.stroke();
      },
    },
  };
  nhip.them((t, dt) => {
    if (tat) return;
    k.c.clearRect(0, 0, k.w, k.h);
    for (let i = hat.length - 1; i >= 0; i--) if (!LOAI[hat[i].loai].cap(hat[i], dt, t)) hat.splice(i, 1);
    for (const h of hat) { k.c.globalCompositeOperation = h.loai === 'canh' ? 'source-over' : 'lighter'; LOAI[h.loai].ve(h, t); }
    k.c.globalAlpha = 1; k.c.globalCompositeOperation = 'source-over';
  });
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') { tat = true; nhip.tat(); cv.remove(); } });
  return {
    them(loai, so, o = {}) {
      if (tat) return;
      for (let i = 0; i < so; i++) hat.push({ ...LOAI[loai].sinh(o), loai });
      if (hat.length > 420) hat.splice(0, hat.length - 420);
    },
    bo(dk) { for (let i = hat.length - 1; i >= 0; i--) if (dk(hat[i])) hat.splice(i, 1); },
    huong(fn) { dich = fn; },
    // Con trỏ hay ngón tay lướt qua: cánh sen và đom đóm gần đó dạt theo hướng ra xa
    day(x, y, tam = 130) {
      if (tat) return;
      for (const h of hat) {
        if (h.loai !== 'canh' && h.loai !== 'dom') continue;
        const dx = h.x - x, dy = h.y - y, xa = Math.hypot(dx, dy);
        if (xa >= tam) continue;
        const luc = (1 - xa / tam) * (h.loai === 'canh' ? 190 : 120);
        h.vx += dx / (xa || 1) * luc; h.vy += dy / (xa || 1) * luc - (h.loai === 'canh' ? luc * .5 : 0);
      }
    },
  };
}

/* ---------- Mặt nước: vệt trăng lăn tăn và vòng gợn ---------- */
export function matNuoc(nhip, canvas, { trang = () => .5, tuGon = 1.6, diem = null } = {}) {
  const k = khungVe(canvas), vong = [];
  let cho = .4;
  const gon = (x, y, co = 1, tre = 0) => vong.push({ x, y, co, doi: -tre });
  if (!k.c) return { gon };
  veKhiThay(nhip, canvas, (t, dt) => {
    const c = k.c, w = k.w, h = k.h;
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const tx = trang() * w;
    for (let i = 0; i < 30; i++) {
      const p = (i + .5) / 30, y = p ** 1.35 * h * .82 + 3;
      const dai = (14 + p * 120) * (.45 + .55 * Math.abs(Math.sin(i * 7.3 + t * .9)));
      const x = tx + Math.sin(i * 3.1 + t * (.5 + (i % 5) * .13)) * (8 + p * 60);
      c.globalAlpha = Math.max(0, (.34 - p * .26) * (.55 + .45 * Math.sin(t * 2.1 + i * 2.7)));
      c.fillStyle = i % 4 ? '#ffe2a8' : '#f0a6c8';
      c.beginPath(); c.ellipse(x, y, Math.max(2, dai / 2), .8 + p * 1.7, 0, 0, TAU); c.fill();
    }
    cho -= dt;
    if (tuGon && cho < 0) {
      cho = ngau(.5, 1.5) * tuGon;
      const d = diem ? diem() : [ngau(w * .08, w * .92), ngau(h * .15, h * .85)];
      gon(d[0], d[1], ngau(.35, .8));
    }
    for (let i = vong.length - 1; i >= 0; i--) {
      const v = vong[i]; v.doi += dt;
      const p = v.doi / (2.3 * Math.sqrt(v.co));
      if (p >= 1) { vong.splice(i, 1); continue; }
      if (p < 0) continue;
      for (let j = 0; j < 3; j++) {
        const q = p - j * .13;
        if (q <= 0) continue;
        const r = (1 - (1 - q) ** 2) * 170 * v.co;
        c.globalAlpha = Math.max(0, (1 - p) * (.7 - j * .2));
        c.strokeStyle = j === 1 ? '#f2aac8' : '#ffe6b0'; c.lineWidth = 1.8 - j * .45;
        c.beginPath(); c.ellipse(v.x, v.y, r, r * .27, 0, 0, TAU); c.stroke();
      }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  });
  return { gon };
}

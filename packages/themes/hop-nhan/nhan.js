// Hiệu ứng & tương tác riêng cho mẫu "Hộp Nhẫn Nhung" (hop-nhan):
// 1. Nghi thức bật nắp hộp nhung 3D + kéo lên mở hộp (dragOpen direction: 'up') + nối cảnh noiCanh sang #mo-man
// 2. Hai chiếc nhẫn vàng lăn dọc hai ray lụa khi lướt trang, khép dần vào nhau ở #cam-on
// 3. Khắc lời chúc trực tiếp lên lòng nhẫn vàng trong #loi-chuc + tia sáng chạm khắc (burst)
// Bản nhẹ (?tier=lite) hoặc tắt hiệu ứng: đứng yên hoàn toàn, không canvas hay vòng lặp rAF.
import { burst, dragOpen, noiCanh, parallax } from '@sayhello/engine';

const R = (a, b) => a + Math.random() * (b - a);
const tam = (el, fx = 0.5, fy = 0.5) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width * fx, r.top + r.height * fy];
};

const LOAI = {
  canh: {
    mau: ['#fff9ec', '#f6e7c8', '#fffdf8', '#ebd3a4'],
    r: [4, 8], g: 6, can: 0.7,
    ve(x, p) {
      x.beginPath();
      x.moveTo(0, -p.r);
      x.bezierCurveTo(p.r, -p.r * 0.75, p.r * 0.85, p.r * 0.65, 0, p.r);
      x.bezierCurveTo(-p.r * 0.85, p.r * 0.55, -p.r, -p.r * 0.75, 0, -p.r);
      x.fill();
    },
  },
  vang: {
    mau: ['#fff4c4', '#ecc86c', '#fffbe4'],
    r: [1.3, 3.2], g: -4, can: 0.9,
    ve(x, p) {
      x.globalAlpha *= 0.5 + 0.5 * Math.sin(p.t * 6 + p.pha);
      x.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 ? p.r * 0.42 : p.r * 2.1;
        x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      x.fill();
    },
  },
};

export function taoHat(ctx) {
  const rong = { nen() {}, bung() {} };
  if (ctx.reduced || ctx.data?.effects === false || typeof document === 'undefined') return rong;
  const c = document.createElement('canvas');
  c.className = 'hn-hat sh-lop-hat';
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d');
  if (!x) return rong;
  document.body.append(c);

  const ds = [];
  let W = 0, H = 0, chay = false, truoc = 0, nen = 0, tat = false;
  const co = () => {
    const k = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * k; c.height = H * k;
    x.setTransform(k, 0, 0, k, 0, 0);
  };
  addEventListener('resize', co, { passive: true });
  co();

  const them = (loai, o) => {
    const l = LOAI[loai];
    ds.push({
      l, mau: l.mau[Math.random() * l.mau.length | 0],
      x: 0, y: 0, vx: 0, vy: 0, t: 0, song: 99,
      goc: R(0, 6.28), quay: R(-1.8, 1.8), pha: R(0, 6.28), a: 0.9,
      ...o, r: R(...l.r) * (o.nen ? 1.35 : 1),
    });
    bat();
  };

  const themNen = batKy => {
    const isVang = Math.random() < 0.58;
    const loai = isVang ? 'vang' : 'canh';
    them(loai, {
      nen: true,
      x: R(0, W),
      y: isVang ? R(H * 0.25, H) : batKy ? R(0, H) : -14,
      vx: R(-12, 12),
      vy: isVang ? R(-22, -7) : R(34, 62),
      song: isVang ? R(3.2, 6.4) : 26,
      a: isVang ? 0.85 : 0.78,
    });
  };

  function buoc(t) {
    if (tat) return;
    const dt = Math.min(0.04, (t - truoc) / 1000 || 0.016);
    truoc = t;
    x.clearRect(0, 0, W, H);
    if (nen && Math.random() < 0.18 && ds.filter(p => p.nen).length < nen) themNen(false);
    for (let i = ds.length - 1; i >= 0; i--) {
      const p = ds[i];
      p.t += dt;
      if (p.t < 0) continue;
      if (!p.nen) {
        const m = Math.exp(-p.l.can * dt * 2);
        p.vx *= m; p.vy *= m; p.vy += (p.l.g + 35) * dt;
      }
      p.x += (p.vx + Math.sin(p.t * 1.6 + p.pha) * 14) * dt;
      p.y += p.vy * dt;
      p.goc += p.quay * dt;
      if (p.t > p.song || p.y > H + 30 || p.y < -60) { ds.splice(i, 1); continue; }
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.goc);
      x.globalAlpha = Math.max(0, p.a * Math.min(1, p.t * 3, (p.song - p.t) * 1.4));
      if (p.l !== LOAI.vang) x.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(p.t * 2.2 + p.pha)));
      x.fillStyle = p.mau;
      p.l.ve(x, p);
      x.restore();
    }
    if (ds.length || nen) requestAnimationFrame(buoc);
    else chay = false;
  }
  function bat() { if (!chay && !tat) { chay = true; truoc = performance.now(); requestAnimationFrame(buoc); } }

  ctx.on('motion', ({ motion }) => {
    if (motion === 'lite') {
      tat = true;
      removeEventListener('resize', co);
      c.remove();
    }
  });
  ctx.on('effects', ({ on }) => {
    if (!on) { ds.length = 0; x.clearRect(0, 0, W, H); }
  });

  return {
    nen(n) {
      if (tat) return;
      nen = n;
      for (let i = ds.filter(p => p.nen).length; i < n; i++) themNen(true);
      bat();
    },
    bung(px, py, { so = 34, loai = ['vang', 'canh'], luc = 320 } = {}) {
      if (tat || ctx.root?.dataset?.fx === 'off') return;
      for (let i = 0; i < so; i++) {
        const a = R(0, 6.283), v = R(0.25, 1) * luc;
        them(loai[i % loai.length], {
          x: px, y: py,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * 0.34,
          song: R(1.1, 2.3), t: -R(0, 0.14), quay: R(-6, 6),
        });
      }
    },
  };
}

export const NGHI_THUC = 2350;

export function khoiTaoBia(el, ctx) {
  const khung = el.querySelector('.hn-bia');
  const hat = taoHat(ctx);
  hat.nen(10);
  ctx.on('open', () => hat.nen(innerWidth > 900 ? 28 : 16));

  let hen = [];
  let huyNoi = () => {};
  const vaoThiep = () => {
    hen.forEach(clearTimeout);
    hen = [];
    huyNoi();
    huyNoi = () => {};
    ctx.open();
  };
  const sauKhi = (ms, fn) => hen.push(setTimeout(fn, ms));

  el.querySelector('[data-skip]')?.addEventListener('click', vaoThiep);

  const mo = e => {
    if (ctx.reduced || !khung) return vaoThiep();
    if (khung.classList.contains('mo')) return;
    khung.classList.add('mo');

    const nguon = khung.querySelector('.san-hop');
    const dich = document.querySelector('#mo-man .hn-hop-dich');
    const an = ['.b-dau', '.b-chan'].map(s => khung.querySelector(s)).filter(Boolean);

    if (e?.clientX) hat.bung(e.clientX, e.clientY, { so: 14, loai: ['vang'], luc: 210 });
    if (nguon) {
      sauKhi(260, () => hat.bung(...tam(nguon, 0.5, 0.42), { so: 28, loai: ['vang'], luc: 250 }));
      sauKhi(760, () => hat.bung(...tam(nguon, 0.5, 0.44), { so: 44, loai: ['vang', 'canh'], luc: 340 }));
    }
    if (dich) huyNoi = noiCanh(khung, nguon, dich, { tre: 850, lau: 850, an });
    sauKhi(NGHI_THUC, vaoThiep);
  };

  el.querySelectorAll('[data-open], .khoa-dong, .cham-hop').forEach(btn => btn.addEventListener('click', mo));
  dragOpen(ctx, el, { handle: '.san-hop', direction: 'up', distance: 100 });
  parallax(ctx, el);
  return hat;
}

export function theoDoiNhanLan(ctx) {
  if (typeof document === 'undefined') return;
  const body = document.body;
  if (!body.classList.contains('theme-hop-nhan')) return;

  // Dựng ray nhẫn lăn cố định (pointer-events: none, overflow: clip để không tràn 320px hay che nút)
  let ray = document.getElementById('hn-ray-nhan');
  if (!ray) {
    ray = document.createElement('div');
    ray.id = 'hn-ray-nhan';
    ray.className = 'hn-ray-nhan';
    ray.setAttribute('aria-hidden', 'true');
    ray.innerHTML = '<span class="duong trai"></span><span class="duong phai"></span><span class="nhan-lan trai"></span><span class="nhan-lan phai"></span>';
    body.append(ray);
  }
  const nTrai = ray.querySelector('.nhan-lan.trai');
  const nPhai = ray.querySelector('.nhan-lan.phai');

  const capNhat = () => {
    if (ctx.reduced || !ctx.opened) {
      ray.classList.remove('hien');
      return;
    }
    const maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / maxY));
    const show = scrollY > 40 || ctx.opened;
    ray.classList.toggle('hien', show);
    const travel = p * (innerHeight * 0.66);
    const rot = p * 540;
    const inward = Math.pow(p, 2) * (innerWidth < 600 ? 16 : 64);
    if (nTrai) nTrai.style.transform = `translate(${inward.toFixed(1)}px, ${travel.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
    if (nPhai) nPhai.style.transform = `translate(${(-inward).toFixed(1)}px, ${travel.toFixed(1)}px) rotate(${(-rot).toFixed(1)}deg)`;
  };

  if (ctx.reduced) return;

  let cho = false;
  const goi = () => {
    if (cho || ctx.reduced) return;
    cho = true;
    requestAnimationFrame(() => { cho = false; capNhat(); });
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => setTimeout(capNhat, 120));
  ctx.on('motion', ({ motion }) => {
    if (motion === 'lite') {
      ray.classList.remove('hien');
      removeEventListener('scroll', goi);
      removeEventListener('resize', goi);
    } else {
      capNhat();
    }
  });
  capNhat();
}

export function khacLongNhan(el, ctx) {
  if (!el || typeof document === 'undefined') return;
  const chuEl = el.querySelector('.hn-khac-chu');
  const tenEl = el.querySelector('.hn-khac-ten');
  const khung = el.querySelector('.hn-long-nhan');
  const form = el.querySelector('form[data-sh="wish"]');
  const listEl = el.querySelector('[data-sh="wishes"]');
  if (!chuEl || !tenEl) return;

  const macDinh = chuEl.dataset.default || chuEl.textContent;
  const macDinhTen = tenEl.dataset.default || tenEl.textContent;

  const datChu = (loi, ten) => {
    const sach = String(loi || '').replace(/\s+/g, ' ').trim();
    const tacGia = String(ten || '').replace(/\s+/g, ' ').trim();
    chuEl.textContent = sach ? `“${sach}”` : macDinh;
    tenEl.textContent = tacGia ? `— ${tacGia} —` : macDinhTen;
  };

  if (form) {
    const msgInput = form.querySelector('textarea[name="message"]');
    const nameInput = form.querySelector('input[name="name"]');
    const sync = () => datChu(msgInput?.value, nameInput?.value);
    msgInput?.addEventListener('input', sync);
    nameInput?.addEventListener('input', sync);
  }

  const tiaKhac = () => {
    if (ctx.reduced || !khung) return;
    khung.classList.remove('vua-khac');
    void khung.offsetWidth;
    khung.classList.add('vua-khac');
    const [x, y] = tam(khung, 0.5, 0.5);
    burst(ctx, x, y, { colors: ['#fff6cc', '#e5c16c', '#ffd978'], count: 22, size: 8, spread: 145 });
  };

  ctx.on('wish', payload => {
    if (!payload) return;
    datChu(payload.message, payload.name);
    tiaKhac();
  });

  listEl?.addEventListener('click', e => {
    const item = e.target.closest('.sh-wish');
    if (!item) return;
    const ten = item.querySelector('b')?.textContent || '';
    const loi = item.querySelector('p')?.textContent || '';
    if (loi) {
      datChu(loi, ten);
      tiaKhac();
    }
  });
}

/* Bộ hiệu ứng dùng chung của Đầm Sen Trăng: một nhịp vẽ, một bộ hạt, mặt nước gợn, vào cảnh khi lướt, thị sai. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const em = t => { t = kep(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const doan = (t, a, b) => em((t - a) / (b - a));
  const ngau = (a, b) => a + Math.random() * (b - a);

  /* ---------- Nhịp vẽ duy nhất ---------- */
  const viec = new Set();
  let truoc = 0;
  function nhip(ms) {
    const gio = ms / 1000, dt = Math.min(.05, gio - truoc || .016);
    truoc = gio;
    viec.forEach(fn => fn(gio, dt));
    requestAnimationFrame(nhip);
  }
  if (!tinh) requestAnimationFrame(nhip);
  const moiNhip = fn => { viec.add(fn); return () => viec.delete(fn); };

  /* Canvas tự co theo khung chứa, trả về kích thước px CSS */
  function khungVe(canvas, tranDpr = 2) {
    const k = { w: 0, h: 0, c: canvas.getContext('2d') };
    const do_ = () => {
      const d = Math.min(tranDpr, devicePixelRatio || 1);
      k.w = canvas.clientWidth; k.h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(k.w * d)); canvas.height = Math.max(1, Math.round(k.h * d));
      k.c.setTransform(d, 0, 0, d, 0, 0);
      k.doi && k.doi();
    };
    new ResizeObserver(do_).observe(canvas);
    do_();
    return k;
  }

  /* Chỉ vẽ khi phần tử còn trên màn hình */
  function khiThay(el, vao, ra) {
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vao && vao() : ra && ra())).observe(el);
  }
  function veKhiThay(el, fn) {
    let bo = null;
    if (tinh) return;
    khiThay(el, () => { bo = bo || moiNhip(fn); }, () => { bo && bo(); bo = null; });
  }

  function quang(mau, loi) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, loi); g.addColorStop(.16, `rgba(${mau},.95)`); g.addColorStop(.42, `rgba(${mau},.26)`); g.addColorStop(1, `rgba(${mau},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }
  const QUANG = { vang: quang('255,206,100', '#fffbe8'), hong: quang('255,150,196', '#fff2f8'), luc: quang('206,255,140', '#fbfff0') };

  /* ---------- Bộ hạt: đom đóm, tia vàng, cánh sen, sao băng ---------- */
  function boHat(canvas, anhCanh) {
    const k = khungVe(canvas, 1.5), hat = [];
    let dich = null;
    const veQuang = (h, a, r) => { k.c.globalAlpha = kep(a, 0, 1); k.c.drawImage(QUANG[h.mau], h.x - r, h.y - r, r * 2, r * 2); };
    const LOAI = {
      dom: {
        sinh: () => ({ x: ngau(0, k.w), y: ngau(k.h * .12, k.h), vx: 0, vy: 0, r: ngau(5, 15), pha: ngau(0, TAU), nhanh: ngau(.5, 1.4), mau: Math.random() < .7 ? 'vang' : 'luc' }),
        cap(h, dt, t) {
          h.vx += (Math.cos(t * h.nhanh + h.pha * 3) * 22 - h.vx) * dt * 1.4;
          h.vy += (Math.sin(t * h.nhanh * 1.3 + h.pha) * 18 - 3 - h.vy) * dt * 1.4;
          if (dich) {
            const d = dich(h, t);
            if (d) { h.x += (d[0] - h.x) * dt * d[2]; h.y += (d[1] - h.y) * dt * d[2]; }
          }
          h.x += h.vx * dt; h.y += h.vy * dt;
          if (h.x < -30) h.x = k.w + 20; if (h.x > k.w + 30) h.x = -20;
          if (h.y < -30) h.y = k.h + 20; if (h.y > k.h + 30) h.y = -20;
          return true;
        },
        ve(h, t) { veQuang(h, .25 + .75 * Math.pow(.5 + .5 * Math.sin(t * h.nhanh * 2.4 + h.pha), 2), h.r); },
      },
      tia: {
        sinh: o => { const g = o.goc != null ? o.goc + ngau(-o.xoe, o.xoe) : ngau(0, TAU), v = ngau(.25, 1) * (o.luc || 260); return { x: o.x, y: o.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, doi: 0, tho: ngau(.8, 1.9), r: ngau(3, 11), mau: Math.random() < .75 ? 'vang' : 'hong', nang: o.nang == null ? 40 : o.nang }; },
        cap(h, dt) { h.doi += dt; h.vx *= 1 - dt * 1.5; h.vy = h.vy * (1 - dt * 1.5) + h.nang * dt; h.x += h.vx * dt; h.y += h.vy * dt; return h.doi < h.tho; },
        ve(h) { const p = 1 - h.doi / h.tho; veQuang(h, p * 1.4, h.r * (.4 + p * .6)); },
      },
      canh: {
        sinh: o => ({ x: o.x != null ? o.x : ngau(0, k.w), y: o.y != null ? o.y : ngau(-k.h, -20), vx: o.x != null ? ngau(-170, 170) : ngau(-8, 22), vy: o.y != null ? ngau(-230, 30) : ngau(22, 52), r: ngau(7, 15), pha: ngau(0, TAU), nhanh: ngau(.6, 1.7), mai: o.x == null }),
        cap(h, dt, t) {
          h.vx += (Math.sin(t * h.nhanh + h.pha) * 26 - h.vx) * dt * (h.mai ? .8 : 1.1); h.vy += ((h.mai ? 38 : 70) - h.vy) * dt * .9;
          h.x += h.vx * dt; h.y += h.vy * dt;
          if (h.y > k.h + 30) { if (!h.mai) return false; h.y = -30; h.x = ngau(0, k.w); }
          return true;
        },
        ve(h, t) {
          if (!anhCanh.complete) return;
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
          k.c.globalAlpha = Math.sin(h.doi / .9 * Math.PI); k.c.strokeStyle = g; k.c.lineWidth = 1.8;
          k.c.beginPath(); k.c.moveTo(h.x, h.y); k.c.lineTo(h.x + 120, h.y - 53); k.c.stroke();
        },
      },
    };
    function them(loai, so, o = {}) {
      for (let i = 0; i < so; i++) { const h = LOAI[loai].sinh(o); h.loai = loai; hat.push(h); }
      if (hat.length > 520) hat.splice(0, hat.length - 520);
    }
    function ve(t, dt) {
      k.c.clearRect(0, 0, k.w, k.h);
      for (let i = hat.length - 1; i >= 0; i--) if (!LOAI[hat[i].loai].cap(hat[i], dt, t)) hat.splice(i, 1);
      for (const h of hat) { k.c.globalCompositeOperation = h.loai === 'canh' ? 'source-over' : 'lighter'; LOAI[h.loai].ve(h, t); }
      k.c.globalAlpha = 1; k.c.globalCompositeOperation = 'source-over';
    }
    if (!tinh) moiNhip(ve);
    const bo = dk => { for (let i = hat.length - 1; i >= 0; i--) if (dk(hat[i])) hat.splice(i, 1); };
    return { them, bo, veTinh: () => ve(1.3, 0), huong: fn => { dich = fn; }, khung: k };
  }

  /* ---------- Mặt nước: vệt trăng lăn tăn và vòng gợn ---------- */
  function matNuoc(canvas, tuyChon = {}) {
    const k = khungVe(canvas, 1.5), vong = [];
    const o = Object.assign({ trang: () => .5, tuGon: 1.6, diem: null }, tuyChon);
    let cho = .4;
    const gon = (x, y, co = 1, tre = 0) => vong.push({ x, y, co, doi: -tre });
    function ve(t, dt) {
      const c = k.c, w = k.w, h = k.h;
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = 'lighter';
      const tx = o.trang() * w;
      for (let i = 0; i < 34; i++) {
        const p = (i + .5) / 34, y = Math.pow(p, 1.35) * h * .82 + 3;
        const dai = (14 + p * 120) * (.45 + .55 * Math.abs(Math.sin(i * 7.3 + t * .9)));
        const x = tx + Math.sin(i * 3.1 + t * (.5 + (i % 5) * .13)) * (8 + p * 60);
        c.globalAlpha = (.34 - p * .26) * (.55 + .45 * Math.sin(t * 2.1 + i * 2.7));
        c.fillStyle = i % 4 ? '#ffe2a8' : '#f3b6d6';
        c.beginPath(); c.ellipse(x, y, Math.max(2, dai / 2), .8 + p * 1.7, 0, 0, TAU); c.fill();
      }
      cho -= dt;
      if (o.tuGon && cho < 0) {
        cho = ngau(.5, 1.5) * o.tuGon;
        const d = o.diem ? o.diem() : [ngau(w * .08, w * .92), ngau(h * .15, h * .85)];
        gon(d[0], d[1], ngau(.35, .8));
      }
      for (let i = vong.length - 1; i >= 0; i--) {
        const v = vong[i]; v.doi += dt;
        const p = v.doi / (2.3 * Math.sqrt(v.co));
        if (p >= 1) { vong.splice(i, 1); continue; }
        if (p < 0) continue;
        for (let j = 0; j < 3; j++) {
          const q = p - j * .13; if (q <= 0) continue;
          const r = (1 - Math.pow(1 - q, 2)) * 170 * v.co;
          c.globalAlpha = (1 - p) * (.7 - j * .2);
          c.strokeStyle = j === 1 ? '#f6b8d4' : '#ffe6b0'; c.lineWidth = 1.8 - j * .45;
          c.beginPath(); c.ellipse(v.x, v.y, r, r * .27, 0, 0, TAU); c.stroke();
        }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    veKhiThay(canvas, ve);
    if (tinh) ve(1, 0);
    canvas.parentElement.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(); if (e.clientY > r.top) gon(e.clientX - r.left, e.clientY - r.top, 1); });
    return { gon, khung: k };
  }

  /* ---------- Sen sống: đoá sen WebGL, mất WebGL thì dùng ảnh đã vẽ sẵn ---------- */
  function senSong(canvas, anhThay) {
    const g = window.Sen3D.tao(canvas);
    if (g) return g;
    const anh = new Image(); anh.className = 'sen-thay'; anh.src = anhThay; anh.alt = '';
    canvas.replaceWith(anh);
    return null;
  }

  /* ---------- Vào cảnh: [data-vao] chạy lại mỗi lần lướt tới; con của [data-so-le] vào lần lượt ---------- */
  function vaoCanh(goc) {
    goc.querySelectorAll('[data-so-le]').forEach(cha => [...cha.children].forEach((con, i) => { con.style.setProperty('--i', i); if (!con.dataset.vao) con.dataset.vao = cha.dataset.soLe; }));
    const ds = goc.querySelectorAll('[data-vao]');
    if (tinh) { ds.forEach(e => e.classList.add('vao')); return; }
    const xem = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target.__dich;
      if (e.intersectionRatio >= .12) { if (!el.classList.contains('vao')) { el.classList.add('vao'); el.dispatchEvent(new CustomEvent('vaocanh')); } }
      else if (!e.isIntersecting) el.classList.remove('vao');
    }), { threshold: [0, .12], rootMargin: '0px 0px -4% 0px' });
    /* theo dõi một mốc đứng yên, vì chính phần tử đang bị dịch hoặc cắt khi chờ vào */
    ds.forEach(el => {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const moc = document.createElement('i'); moc.className = 'moc'; moc.__dich = el;
      el.before(moc);
      const dat = () => { moc.style.cssText = `top:${el.offsetTop}px;left:${el.offsetLeft}px;width:${el.offsetWidth || 1}px;height:${el.offsetHeight || 1}px`; };
      new ResizeObserver(dat).observe(el); new ResizeObserver(dat).observe(el.parentElement);
      addEventListener('load', dat); xem.observe(moc);
    });
  }

  /* ---------- Thị sai: [data-sau] trôi theo cuộn và con trỏ, [data-nghieng] nghiêng theo con trỏ ---------- */
  function thiSai(goc) {
    if (tinh) return;
    const tro = { x: 0, y: 0, sx: 0, sy: 0 };
    addEventListener('pointermove', e => { tro.x = e.clientX / innerWidth - .5; tro.y = e.clientY / innerHeight - .5; }, { passive: true });
    addEventListener('deviceorientation', e => { if (e.gamma != null) { tro.x = kep(e.gamma / 50, -.5, .5); tro.y = kep((e.beta - 45) / 70, -.5, .5); } });
    const ds = [...goc.querySelectorAll('[data-sau]')];
    const thay = new Set();
    const xem = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? thay.add(e.target.__lop) : thay.delete(e.target.__lop)), { rootMargin: '25% 0px' });
    ds.forEach(el => { const cha = el.parentElement; (cha.__ds ||= []).push(el); if (!cha.__lop) { cha.__lop = cha; xem.observe(cha); } });
    moiNhip((t, dt) => {
      tro.sx += (tro.x - tro.sx) * dt * 3; tro.sy += (tro.y - tro.sy) * dt * 3;
      thay.forEach(cha => {
        const r = cha.getBoundingClientRect(), p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        cha.__ds.forEach(el => { const s = +el.dataset.sau; el.style.translate = `${(tro.sx * s * -60).toFixed(1)}px ${(p * s * 110 + tro.sy * s * -30).toFixed(1)}px`; });
      });
    });
    goc.querySelectorAll('[data-nghieng]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--nx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); el.style.setProperty('--ny', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--nx', 0); el.style.setProperty('--ny', 0); });
    });
  }

  window.HU = { tinh, kep, lerp, em, doan, ngau, moiNhip, veKhiThay, khiThay, khungVe, boHat, matNuoc, senSong, vaoCanh, thiSai };
})();

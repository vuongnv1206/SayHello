// Mài sơn: một lớp sơn phủ trên canvas, ngón tay hay con trỏ mài tới đâu thì tranh bên dưới hiện tới đó.
// Chỉ dùng trong mount của mẫu (trình duyệt). Chữ cần đọc luôn nằm trong DOM phía dưới, canvas chỉ che.
const COT = 20, HANG = 28;

function anh(ten) {
  return new Promise(ok => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = new URL(`art/${ten}.webp`, import.meta.url).href;
  });
}

// Đầu mài: tâm đậm, rìa lấm tấm hạt như giấy nhám nước, một lượt chưa sạch hẳn
function dauMai(r) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(r * 2);
  const g = c.getContext('2d');
  const q = g.createRadialGradient(r, r, 0, r, r, r);
  q.addColorStop(0, 'rgba(0,0,0,.8)');
  q.addColorStop(.55, 'rgba(0,0,0,.45)');
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, c.width, c.height);
  let a = 7;
  const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < r * 5; i++) {
    const t = Math.sqrt(R()), v = R() * Math.PI * 2;
    g.fillStyle = `rgba(0,0,0,${.35 + R() * .6})`;
    const s = .6 + R() * 2.2;
    g.fillRect(r + Math.cos(v) * t * r * .94, r + Math.sin(v) * t * r * .94, s, s * (.5 + R()));
  }
  return c;
}

/**
 * @param cv      canvas phủ kín vật được che
 * @param opts.nen    () => { mau, anh } : màu sơn và tên ảnh vân sơn trong art/
 * @param opts.huy    tên ảnh huy hiệu thếp trên mặt sơn (tuỳ chọn)
 * @param opts.moi    mảng nét mài sẵn [[x0,y0,x1,y1,x2,y2]] theo phần khung, gợi cho khách biết bên dưới có tranh
 * @param opts.nguong tỉ lệ diện tích mài đủ để tự xong
 * @param opts.khiMai (x, y) toạ độ màn hình của đầu mài
 * @param opts.khiDu  gọi một lần khi khách mài đủ
 */
export function taoMai(cv, { nen, huy = '', moi = [], nguong = .45, banKinh = .09, khiMai, khiDu, khiVe } = {}) {
  const g = cv.getContext('2d');
  const da = new Uint8Array(COT * HANG);
  let w = 0, h = 0, r = 0, dau = null, soO = 0, dung = false, khoa = false, daVe = false, raf = 0, hen = 0, lanVe = 0, daPhu = false;
  const anhCo = {};

  async function ve() {
    const lan = ++lanVe;
    const { mau, anh: ten } = nen();
    for (const t of [ten, huy].filter(Boolean)) anhCo[t] ||= anh(t);
    const khung = cv.getBoundingClientRect();
    const ti = Math.min(1.6, devicePixelRatio || 1);
    w = cv.clientWidth || khung.width;
    h = cv.clientHeight || khung.height;
    if (!w || !h) return;
    cv.width = Math.round(w * ti);
    cv.height = Math.round(h * ti);
    g.setTransform(ti, 0, 0, ti, 0, 0);
    r = Math.max(24, Math.min(w, h) * banKinh);
    dau = dauMai(r);
    da.fill(0);
    soO = 0;
    daVe = false;
    daPhu = false;
    const lop = (nenAnh, huyAnh) => {
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, w, h);
      g.fillStyle = mau;
      g.fillRect(0, 0, w, h);
      if (nenAnh) {
        g.fillStyle = g.createPattern(nenAnh, 'repeat');
        g.fillRect(0, 0, w, h);
      }
      // ánh bóng của mặt sơn đã đánh
      const l = g.createLinearGradient(0, 0, w, h * .8);
      [[.14, 0], [.3, .13], [.37, .02], [.5, .075], [.58, 0], [.86, 0], [1, .05]].forEach(([t, a]) => l.addColorStop(t, `rgba(255,226,196,${a})`));
      g.fillStyle = l;
      g.fillRect(0, 0, w, h);
      if (huyAnh) {
        const s = Math.min(w * .46, h * .34), x = w / 2, y = h * .4;
        const q = g.createRadialGradient(x, y, s * .3, x, y, s * 1.15);
        q.addColorStop(0, 'rgba(228,172,72,.34)');
        q.addColorStop(1, 'rgba(228,172,72,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
        g.drawImage(huyAnh, x - s / 2, y - s / 2, s, s);
      }
      for (const [x0, y0, x1, y1, x2, y2] of moi) {
        for (let i = 0; i <= 46; i++) {
          const t = i / 46, u = 1 - t;
          const k = .35 + Math.sin(t * Math.PI) * .65;
          dap((u * u * x0 + 2 * u * t * x1 + t * t * x2) * w, (u * u * y0 + 2 * u * t * y1 + t * t * y2) * h, k, false);
        }
      }
    };
    const [a, b] = await Promise.all([ten ? anhCo[ten] : null, huy ? anhCo[huy] : null]);
    if (lan !== lanVe || daVe || dung) return;
    lop(a, b);
    daPhu = true;
    khiVe?.();
  }

  function dap(x, y, k = 1, dem = true) {
    if (!dau || (dem && !daPhu)) return;
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = Math.min(1, k);
    const s = dau.width * (.7 + k * .3);
    g.drawImage(dau, x - s / 2, y - s / 2, s, s);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    if (!dem) return;
    daVe = true;
    const ow = w / COT, oh = h / HANG, tam = r * .78;
    for (let j = Math.max(0, Math.floor((y - tam) / oh)); j <= Math.min(HANG - 1, Math.floor((y + tam) / oh)); j++) {
      for (let i = Math.max(0, Math.floor((x - tam) / ow)); i <= Math.min(COT - 1, Math.floor((x + tam) / ow)); i++) {
        if (!da[j * COT + i] && Math.hypot((i + .5) * ow - x, (j + .5) * oh - y) <= tam) { da[j * COT + i] = 1; soO++; }
      }
    }
  }

  function keo(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * .28)));
    for (let i = 1; i <= n; i++) dap(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .85);
  }

  // Khách mài bằng ngón tay (giữ rồi kéo) hoặc con trỏ
  let truoc = null;
  const cho = e => { const k = cv.getBoundingClientRect(); return [(e.clientX - k.left) * w / (k.width || w), (e.clientY - k.top) * h / (k.height || h)]; };
  const xet = () => { if (!khoa && soO / (COT * HANG) >= nguong) { khoa = true; truoc = null; khiDu?.(); } };
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => {
    if (khoa || dung || e.button > 0) return;
    cv.setPointerCapture?.(e.pointerId);
    truoc = cho(e);
    dap(...truoc, .8);
    khiMai?.(e.clientX, e.clientY);
    xet();
  });
  cv.addEventListener('pointermove', e => {
    if (khoa || dung) return;
    // chuột rê qua cũng mài nhẹ được, như lau mặt tranh
    if (!truoc && e.pointerType !== 'mouse') return;
    const nay = cho(e);
    if (truoc) keo(...truoc, ...nay);
    truoc = nay;
    khiMai?.(e.clientX, e.clientY);
    xet();
  });
  const tha = e => { if (e.type !== 'pointerup' || e.pointerType !== 'mouse') truoc = null; };
  cv.addEventListener('pointerup', tha);
  cv.addEventListener('pointercancel', tha);
  cv.addEventListener('pointerleave', () => { truoc = null; });

  // Tay thợ tự mài: đường chữ chi từ trên xuống
  function tuDong(ms, { vong = 5, theo } = {}) {
    return new Promise(ok => {
      khoa = true;
      cancelAnimationFrame(raf);
      clearTimeout(hen);
      let cu = null, t0 = 0, xong = false;
      const diem = t => {
        const p = t * vong, i = Math.floor(p), f = p - i, e = (1 - Math.cos(f * Math.PI)) / 2;
        const x = (i % 2 ? 1 - e : e) * (w * 1.04) - w * .02;
        return [x, ((i + f) / vong) * h * .96 + Math.sin(f * Math.PI * 2) * h * .035 + h * .02];
      };
      const het = () => { if (xong) return; xong = true; cancelAnimationFrame(raf); clearTimeout(hen); ok(); };
      const buoc = now => {
        if (dung) return het();
        t0 ||= now;
        const t = Math.min(1, (now - t0) / ms);
        const toi = diem(t);
        if (cu) {
          const n = Math.max(1, Math.ceil((t - cu) * vong * 18));
          let a = diem(cu);
          for (let i = 1; i <= n; i++) { const b = diem(cu + (t - cu) * i / n); keo(...a, ...b); a = b; }
        }
        cu = t || 1e-4;
        const k = cv.getBoundingClientRect();
        theo?.(toi[0] / w, toi[1] / h, k.left + toi[0], k.top + toi[1]);
        t < 1 ? (raf = requestAnimationFrame(buoc)) : het();
      };
      raf = requestAnimationFrame(buoc);
      hen = setTimeout(het, ms + 900); // tab bị ngủ thì vẫn xong
    });
  }

  let coCu = '';
  const doi = () => { const k = `${cv.clientWidth}x${cv.clientHeight}`; if (k !== coCu && !daVe) { coCu = k; ve(); } };
  addEventListener('resize', doi);
  doi();

  return {
    tuDong,
    phuLai() { khoa = false; truoc = null; cancelAnimationFrame(raf); clearTimeout(hen); return ve(); },
    khoa() { khoa = true; },
    huy() { dung = true; cancelAnimationFrame(raf); clearTimeout(hen); removeEventListener('resize', doi); },
    get tiLe() { return soO / (COT * HANG); },
  };
}

// Chạm ảnh cưới để xem lớn, vuốt hoặc bấm mũi tên qua từng tấm. Trình xem gom mọi ảnh của thiệp,
// kể cả ảnh mẫu không xếp hết lên trang, nên cặp đôi nhiều ảnh vẫn xem đủ. Mỗi lúc chỉ một tấm.
// Mẫu muốn một vùng không mở trình xem thì gắn data-no-zoom.

const BO_QUA = 'a, button, label, input, textarea, select, [data-no-zoom], .sh-gate';
const full = url => { try { return new URL(url, location.href).href; } catch { return ''; } };

export function bindPhotos(data, ctx, doc = document) {
  const list = [...new Set((data.photos || []).map(full).filter(Boolean))];
  if (!list.length || !doc.body) return;
  const indexOf = el => (el?.tagName === 'IMG' && !el.closest(BO_QUA) ? list.indexOf(full(el.getAttribute('src'))) : -1);

  let box = null, anh = null, dem = null, at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    anh.src = list[at];
    anh.alt = `Ảnh cưới ${at + 1} trên ${list.length}`;
    dem.textContent = `${at + 1} / ${list.length}`;
  };
  const build = () => {
    box = doc.createElement('dialog');
    box.className = 'sh-xem';
    box.setAttribute('aria-label', 'Xem ảnh cưới');
    box.innerHTML = `<img alt=""><p class="sh-xem-dem" aria-live="polite"></p>
<button type="button" class="sh-xem-dong" aria-label="Đóng">×</button>
<button type="button" class="sh-xem-lui" aria-label="Ảnh trước">‹</button>
<button type="button" class="sh-xem-toi" aria-label="Ảnh sau">›</button>`;
    anh = box.querySelector('img');
    dem = box.querySelector('p');
    box.querySelector('.sh-xem-dong').addEventListener('click', () => box.close());
    box.querySelector('.sh-xem-lui').addEventListener('click', () => show(at - 1));
    box.querySelector('.sh-xem-toi').addEventListener('click', () => show(at + 1));
    if (list.length < 2) box.dataset.mot = '';
    let x0 = null, vuot = false;
    box.addEventListener('pointerdown', e => { x0 = e.clientX; vuot = false; });
    box.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40 && list.length > 1) { vuot = true; show(at + (dx < 0 ? 1 : -1)); }
    });
    // chạm nền tối thì đóng
    box.addEventListener('click', e => { if (e.target === box && !vuot) box.close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    box.addEventListener('close', () => doc.documentElement.classList.remove('sh-dang-xem'));
    doc.body.append(box);
  };
  const open = i => {
    if (!box) build();
    show(i);
    doc.documentElement.classList.add('sh-dang-xem');
    if (!box.open) box.showModal();
  };

  // Ảnh hay nằm dưới khung viền, lớp phủ, hoặc không nhận chạm trực tiếp: chạm trong phạm vi ảnh thuộc
  // cùng khung (leo tối đa vài bậc, không quá cảnh) cũng tính là chạm ảnh. Ảnh đang ẩn thì bỏ qua.
  const seen = (img, x, y) => {
    const r = img.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && (img.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true);
  };
  const pick = e => {
    const direct = indexOf(e.target);
    if (direct >= 0) return direct;
    if (e.target.closest?.(BO_QUA)) return -1;
    for (let el = e.target, bac = 0; el?.querySelectorAll && bac < 5 && !el.matches('body, html'); el = el.parentElement, bac++) {
      const hit = [...el.querySelectorAll('img')].filter(img => indexOf(img) >= 0 && seen(img, e.clientX, e.clientY)).pop();
      if (hit) return indexOf(hit);
      if (el.matches('section')) break;
    }
    return -1;
  };
  let down = null;
  doc.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }, true);
  doc.addEventListener('click', e => {
    if (!ctx.opened || e.defaultPrevented || box?.open) return;
    // kéo hoặc cuộn rồi nhả tay thì không phải chạm
    if (down && e.detail && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return;
    const i = pick(e);
    if (i >= 0) open(i);
  });
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const i = indexOf(e.target);
    if (i >= 0) { e.preventDefault(); open(i); }
  });

  const coAlbum = albumLon(doc, ctx, list, indexOf, open);

  const shown = new Set();
  let last = null;
  for (const img of doc.querySelectorAll('.sh-scene img')) {
    const i = indexOf(img);
    if (i < 0) continue;
    shown.add(i);
    last = img;
    img.classList.add('sh-anh-xem');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Xem lớn: ${img.getAttribute('alt') || 'ảnh cưới'}`);
  }
  // Còn ảnh chưa xếp lên trang thì mở lối xem hết, đặt cuối cảnh có ảnh sau cùng
  const first = list.findIndex((_, i) => !shown.has(i));
  const scene = last?.closest('.sh-scene');
  if (!coAlbum && scene && first >= 0) {
    const more = doc.createElement('button');
    more.type = 'button';
    more.className = 'sh-xem-het';
    more.textContent = `Xem tất cả ${list.length} ảnh`;
    more.addEventListener('click', () => open(first));
    scene.append(more);
  }
}

// Album ảnh cưới: một ảnh lớn, dải ảnh nhỏ bên dưới, vuốt để đổi, chạm ảnh lớn để xem toàn màn hình.
// Thay phần xếp ảnh của cảnh album ở mọi mẫu, gom đủ mọi ảnh của thiệp. Ảnh tự chuyển chậm khi đang
// nhìn tới, khách chạm vào là dừng tự chuyển. Bản đứng yên: không tự chuyển, không phóng.
function albumLon(doc, ctx, list, indexOf, open) {
  const scene = doc.querySelector('.sh-scene[data-album]');
  // Editorial themes keep their large, individually placed photos. The same
  // engine viewer, keyboard controls and unseen-photo fallback still bind below.
  if (scene?.querySelector('[data-album-layout="editorial"]')) return false;
  const imgs = scene ? [...scene.querySelectorAll('img')].filter(img => indexOf(img) >= 0) : [];
  if (!imgs.length || list.length < 2) return false;
  // khối bọc riêng từng ảnh: leo lên tới khi chạm vùng chung với ảnh khác hoặc với tiêu đề
  const khoi = imgs.map(img => {
    let el = img;
    while (el.parentElement !== scene) {
      const cha = el.parentElement;
      if (imgs.some(x => x !== img && cha.contains(x)) || cha.querySelector('h1, h2, h3')) break;
      el = cha;
    }
    return el;
  });
  const box = doc.createElement('div');
  box.className = 'sh-album';
  box.setAttribute('data-no-zoom', '');
  box.innerHTML = `<button type="button" class="sh-album-lon" aria-label="Xem ảnh toàn màn hình"></button>
<div class="sh-album-dai" role="group" aria-label="Chọn ảnh"></div>
<p class="sh-album-goi">Chạm vào ảnh để xem toàn màn hình</p>`;
  const lon = box.querySelector('.sh-album-lon'), dai = box.querySelector('.sh-album-dai');
  const anh = list.map((src, i) => {
    const a = doc.createElement('img');
    a.alt = `Ảnh cưới ${i + 1} trên ${list.length}`;
    a.dataset.src = src;
    a.draggable = false;
    lon.append(a);
    return a;
  });
  const nho = list.map((src, i) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Ảnh ${i + 1}`);
    const a = doc.createElement('img');
    a.src = src; a.alt = ''; a.loading = 'lazy';
    b.append(a);
    b.addEventListener('click', () => { dung(); show(i); });
    dai.append(b);
    return b;
  });
  const nap = i => { const a = anh[(i + list.length) % list.length]; if (!a.getAttribute('src')) a.src = a.dataset.src; };
  let at = -1, hen = 0, thay = false, khach = false;
  const show = i => {
    const moi = (i + list.length) % list.length;
    if (moi === at) return;
    nap(moi); nap(moi + 1); nap(moi - 1);
    anh[at]?.classList.remove('on');
    nho[at]?.removeAttribute('aria-current');
    at = moi;
    anh[at].classList.add('on');
    nho[at].setAttribute('aria-current', 'true');
    // chỉ cuộn dải ảnh nhỏ, không kéo cả trang
    dai.scrollTo({ left: nho[at].offsetLeft - (dai.clientWidth - nho[at].offsetWidth) / 2, behavior: ctx.reduced ? 'auto' : 'smooth' });
  };
  const lap = () => {
    clearTimeout(hen);
    box.classList.toggle('tu-chay', thay && !khach && !ctx.reduced);
    if (!thay || khach || ctx.reduced) return;
    hen = setTimeout(() => { if (!doc.hidden && !doc.querySelector('dialog.sh-xem[open]')) show(at + 1); lap(); }, 4200);
  };
  const dung = () => { khach = true; lap(); };
  let x0 = null, vuot = false;
  lon.addEventListener('pointerdown', e => { x0 = e.clientX; vuot = false; });
  lon.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 36) { vuot = true; dung(); show(at + (dx < 0 ? 1 : -1)); }
  });
  lon.addEventListener('click', () => { if (vuot) { vuot = false; return; } dung(); open(at); });

  khoi[0].before(box);
  for (const el of khoi) { el.hidden = true; el.style.display = 'none'; }
  show(Math.max(0, indexOf(imgs[0])));
  if (globalThis.IntersectionObserver) new IntersectionObserver(es => { thay = es[0].isIntersecting; lap(); }, { threshold: .4 }).observe(lon);
  ctx.on('motion', lap);
  return true;
}


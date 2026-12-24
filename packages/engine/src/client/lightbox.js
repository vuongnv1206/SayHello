// Trình xem ảnh cưới toàn màn hình (dialog.sh-xem) với vuốt ngang, phím mũi tên và dải ảnh nhỏ.

export function createLightbox(doc, ctx, list) {
  let box = null, anh = null, dem = null, at = 0;
  let neighbors, animation;

  const pan = dx => {
    [anh, ...neighbors].forEach((img, i) => {
      img.style.transform = 'translateX(' + (dx + [0, -1, 1][i] * box.clientWidth) + 'px)';
    });
  };

  const show = i => {
    at = (i + list.length) % list.length;
    anh.src = list[at];
    neighbors.forEach((img, j) => { img.src = list[(at + (j ? 1 : -1) + list.length) % list.length]; });
    pan(0);
    if (box.open) ctx.syncAlbum?.(list[at]);
    const strip = box.querySelector('.sh-album-dai');
    if (strip && box.open) {
      const buttons = [...strip.querySelectorAll('button:not([data-clone])')];
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === at)));
      ctx.centerThumb(strip, buttons[at]);
    }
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
    box.style.overflow = 'hidden';
    if (list.length > 1) {
      const strip = doc.createElement('div');
      strip.className = 'sh-album-dai';
      strip.setAttribute('aria-label', 'Chọn ảnh');
      list.forEach((url, i) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'Ảnh ' + (i + 1));
        const img = doc.createElement('img');
        img.alt = '';
        img.src = url;
        img.loading = 'lazy';
        button.append(img);
        button.addEventListener('click', () => { if (!animation) show(i); });
        strip.append(button);
      });
      box.append(strip);
    }
    neighbors = [-1, 1].map(() => {
      const img = anh.cloneNode();
      img.setAttribute('aria-hidden', 'true');
      anh.after(img);
      return img;
    });
    const slide = (dir, dx = 0) => {
      if (animation || list.length < 2) return;
      if (ctx.reduced || ctx.effectsOff) return show(at + dir);
      const end = -dir * box.clientWidth;
      const start = performance.now();
      const frame = now => {
        const t = Math.min(1, (now - start) / 210);
        pan(dx + (end - dx) * (1 - (1 - t) ** 3));
        if (t < 1) animation = requestAnimationFrame(frame);
        else { animation = 0; show(at + dir); }
      };
      animation = requestAnimationFrame(frame);
    };
    dem = box.querySelector('p');
    box.querySelector('.sh-xem-dong').addEventListener('click', () => box.close());
    box.querySelector('.sh-xem-lui').addEventListener('click', () => slide(-1));
    box.querySelector('.sh-xem-toi').addEventListener('click', () => slide(1));
    if (list.length < 2) box.dataset.mot = '';
    let x0 = null, vuot = false;
    box.addEventListener('pointerdown', e => {
      vuot = false;
      if (animation || !e.isPrimary || e.target.closest('button, .sh-album-dai') || list.length < 2) return;
      x0 = e.clientX;
      e.target.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', e => {
      if (x0 !== null && e.isPrimary && !ctx.reduced && !ctx.effectsOff) pan(e.clientX - x0);
    });
    box.addEventListener('pointercancel', () => { x0 = null; pan(0); });
    box.addEventListener('pointerup', e => {
      if (x0 === null || !e.isPrimary) return;
      const dx = e.clientX - x0;
      x0 = null;
      vuot = Math.abs(dx) > 6;
      slide(Math.abs(dx) > 40 ? -Math.sign(dx) : 0, dx);
    });
    box.addEventListener('close', () => { cancelAnimationFrame(animation); animation = 0; x0 = null; });
    window.addEventListener('resize', () => { if (box.open) pan(0); });
    box.addEventListener('click', e => { if (e.target === box && !vuot) box.close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') slide(-1);
      if (e.key === 'ArrowRight') slide(1);
    });
    box.addEventListener('close', () => doc.documentElement.classList.remove('sh-dang-xem'));
    doc.body.append(box);
  };

  return {
    get isOpen() { return Boolean(box?.open); },
    open(i) {
      if (!box) build();
      doc.documentElement.classList.add('sh-dang-xem');
      if (!box.open) box.showModal();
      show(i);
    },
  };
}

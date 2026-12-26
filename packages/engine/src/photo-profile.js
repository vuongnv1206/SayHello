// A small local sample of the original photo, independent of layout and face positioning.
const size = 24;

export function photoProfile(rgba) {
  let light = 0, edges = 0, squares = 0, count = 0, pixels = 0;
  let red = 0, green = 0, blue = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = 4 * (y * size + x);
      if (rgba[i + 3] < 128) continue;
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      const l = .299 * r + .587 * g + .114 * b;
      light += l;
      pixels++;
      // Sky and side margins inform the frame. Exclude the ground and central faces.
      if (y >= 18 || (y >= 3 && x >= 3 && x < 21)) continue;
      red += r;
      green += g;
      blue += b;
      edges += l;
      squares += l * l;
      count++;
    }
  }
  if (!count) return null;
  const variance = squares / count - (edges / count) ** 2;
  return {
    mode: light / pixels < 92 ? 'night' : variance > 42 ** 2 ? 'edge' : 'soft',
    tint: [red, green, blue].map(channel => Math.round(channel / count)).join(' '),
  };
}

// Apply only to a theme's chosen container. A failed read must never block opening.
export function bindPhotoProfile(img, container) {
  if (!img || !container) return;
  function reset() {
    delete container.dataset.photoMode;
    container.style.removeProperty('--photo-tint');
  }
  function measure() {
    reset();
    if (!img.naturalWidth) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, size, size);
      const result = photoProfile(ctx.getImageData(0, 0, size, size).data);
      if (!result) return;
      container.style.setProperty('--photo-tint', result.tint);
      container.dataset.photoMode = result.mode;
    } catch { /* Cross-origin or inaccessible canvas. Keep the theme's own colors. */ }
  }
  img.addEventListener('load', measure);
  img.addEventListener('error', reset);
  if (img.complete) measure();
}

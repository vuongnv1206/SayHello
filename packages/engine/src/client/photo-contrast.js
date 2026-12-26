// Only opted-in cover images with object-fit: cover and percentage positioning.
// Sample the displayed crop. Theme gradients and masks remain in place.
const linear = Array.from({length:256}, (_,i) => {
  const v = i / 255;
  return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
});
const luminance = (r,g,b) => .2126*linear[r] + .7152*linear[g] + .0722*linear[b];
const clamp = n => Math.min(1, Math.max(0,n));

export function zoneAlpha(pixels, darkPanel) {
  // Paper uses #39342f text. The dark panel also has cream text and
  // countdown tiles with a translucent white fill. Use the worst sample.
  let worst = darkPanel ? 0 : 1;
  for (let i = 0; i < pixels.length; i += 4) {
    const l = luminance(pixels[i],pixels[i+1],pixels[i+2]);
    worst = darkPanel ? Math.max(worst,l) : Math.min(worst,l);
  }
  // Saturated midtones lighten more slowly than neutral grey in sRGB.
  return darkPanel ? .84 * clamp((worst - .09) / .33) : .69 * clamp((.42 - worst) / .26);
}

export function bindPhotoContrast(img) {
  const parent = img.parentElement;
  const zones = Array.from(parent.querySelectorAll('[data-contrast-zone]'));
  if (!zones.length) return;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  if (!ctx) return;

  function measure() {
    if (!img.naturalWidth) return;
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const scale = Math.max(box.width/img.naturalWidth,box.height/img.naturalHeight);
    const [x,y] = getComputedStyle(img).objectPosition.split(' ').map(v => v.endsWith('%') ? parseFloat(v)/100 : .5);
    const dx = (img.naturalWidth - box.width/scale)*x;
    const dy = (img.naturalHeight - box.height/scale)*y;
    for (const zone of zones) {
      const key = zone.dataset.contrastZone;
      const panel = key === 'panel';
      const r = zone.getBoundingClientRect();
      const left = Math.max(0,r.left-box.left-8), top = Math.max(0,r.top-box.top-8);
      const right = Math.min(box.width,r.right-box.left+8), bottom = Math.min(box.height,r.bottom-box.top+8);
      if (right <= left || bottom <= top) continue;
      let alpha = panel ? .84 : .69;
      try {
        ctx.fillStyle = panel ? '#263c2d' : '#f8f8f7';
        ctx.fillRect(0,0,64,32);
        ctx.drawImage(img,dx+left/scale,dy+top/scale,(right-left)/scale,(bottom-top)/scale,0,0,64,32);
        alpha = zoneAlpha(ctx.getImageData(0,0,64,32).data,panel);
      } catch { /* An opaque cross-origin canvas still gets a safe backing. */ }
      parent.style.setProperty('--photo-'+key,String(alpha));
      if (!panel) parent.style.setProperty('--photo-'+key+'-edge',(key === 'top' ? bottom : box.height-top)+'px');
    }
  }
  let raf;
  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(measure);
  }
  img.addEventListener('load',schedule);
  if (globalThis.ResizeObserver) {
    const observer = new ResizeObserver(schedule);
    for (const el of [img,...zones]) observer.observe(el);
  } else window.addEventListener('resize',schedule);
  document.fonts?.ready.then(schedule);
  schedule();
}

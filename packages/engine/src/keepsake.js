// Tương tác lưu niệm khách mời (Keepsake): ký tên tay SVG tối giản & chọn dấu kỷ niệm.
// Mọi dữ liệu path được làm sạch theo whitelist số nguyên M/L để tuyệt đối an toàn khi render.

export const KEEPSAKE_STAMPS = [
  ['none', 'Không chọn'],
  ['trien-hy', 'Triện Song Hỷ'],
  ['hoa-dang', 'Hoa đăng'],
  ['dau-sap', 'Dấu sáp'],
];

const STAMP_LABELS = Object.fromEntries(KEEPSAKE_STAMPS.filter(([id]) => id !== 'none'));
const PATH_RE = /^M\d{1,3} \d{1,3}(?: L\d{1,3} \d{1,3}){1,120}$/;

/** Kiểm tra và chuẩn hoá dữ liệu keepsake (dùng cả phía client và server). */
export function sanitizeKeepsake(raw) {
  if (!raw) return null;
  let obj = raw;
  if (typeof raw === 'string') {
    if (raw.length > 2200) return null;
    try { obj = JSON.parse(raw); } catch { return null; }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const stamp = typeof obj.stamp === 'string' && Object.hasOwn(STAMP_LABELS, obj.stamp) ? obj.stamp : '';
  const paths = Array.isArray(obj.paths)
    ? obj.paths.filter(p => typeof p === 'string' && PATH_RE.test(p)).slice(0, 12)
    : [];
  if (!stamp && !paths.length) return null;
  const out = { ...(stamp ? { stamp } : {}), ...(paths.length ? { paths } : {}) };
  if (JSON.stringify(out).length > 2000) return null;
  return out;
}

/** Tạo phần tử DOM hiển thị dấu kỷ niệm và chữ ký SVG an toàn (không dùng innerHTML). */
export function renderKeepsakeNode(raw) {
  const k = sanitizeKeepsake(raw);
  if (!k) return null;
  const wrap = document.createElement('div');
  wrap.className = 'sh-wish-keepsake';
  if (k.stamp) {
    const badge = document.createElement('span');
    badge.className = `sh-stamp sh-stamp-${k.stamp}`;
    badge.textContent = STAMP_LABELS[k.stamp];
    wrap.append(badge);
  }
  if (k.paths?.length) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 300 110');
    svg.setAttribute('class', 'sh-sig-svg');
    svg.setAttribute('aria-label', 'Chữ ký lưu niệm');
    for (const d of k.paths) {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      svg.append(path);
    }
    wrap.append(svg);
  }
  return wrap;
}

/** Gắn canvas vẽ chữ ký tay + chọn dấu kỷ niệm vào form[data-sh=wish]. */
export function bindKeepsake(form) {
  const pad = form.querySelector('[data-sh="keepsake"]');
  if (!pad) return;
  const canvas = pad.querySelector('canvas');
  const clearBtn = pad.querySelector('[data-sh="keepsake-clear"]');
  const hidden = pad.querySelector('input[name="keepsake"]');
  const stampInputs = [...pad.querySelectorAll('input[name="keepsake-stamp"]')];
  if (!canvas || !hidden) return;

  const ctx2d = canvas.getContext('2d');
  const W = 300;
  const H = 110;
  canvas.width = W;
  canvas.height = H;
  let strokes = [];
  let active = null;

  const selectedStamp = () => stampInputs.find(i => i.checked)?.value || 'none';

  const syncValue = () => {
    const stamp = selectedStamp();
    const paths = strokes
      .filter(pts => pts.length >= 2)
      .slice(0, 12)
      .map(pts => `M${pts[0][0]} ${pts[0][1]} ${pts.slice(1).map(([x, y]) => `L${x} ${y}`).join(' ')}`);
    const clean = sanitizeKeepsake({ ...(stamp !== 'none' ? { stamp } : {}), ...(paths.length ? { paths } : {}) });
    hidden.value = clean ? JSON.stringify(clean) : '';
  };

  const redraw = () => {
    if (!ctx2d) return;
    ctx2d.clearRect(0, 0, W, H);
    ctx2d.lineCap = 'round';
    ctx2d.lineJoin = 'round';
    ctx2d.lineWidth = 2.2;
    ctx2d.strokeStyle = getComputedStyle(pad).color || '#2b241d';
    for (const pts of strokes) {
      if (pts.length < 2) continue;
      ctx2d.beginPath();
      ctx2d.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx2d.lineTo(pts[i][0], pts[i][1]);
      ctx2d.stroke();
    }
  };

  const pointOf = e => {
    const r = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(W, Math.round(((e.clientX - r.left) / (r.width || 1)) * W)));
    const y = Math.max(0, Math.min(H, Math.round(((e.clientY - r.top) / (r.height || 1)) * H)));
    return [x, y];
  };

  canvas.addEventListener('pointerdown', e => {
    if (strokes.length >= 12) return;
    canvas.setPointerCapture?.(e.pointerId);
    active = [pointOf(e)];
    strokes.push(active);
  });

  canvas.addEventListener('pointermove', e => {
    if (!active || active.length >= 115) return;
    const pt = pointOf(e);
    const prev = active[active.length - 1];
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 3) return;
    active.push(pt);
    redraw();
  });

  const endStroke = () => {
    if (!active) return;
    if (active.length < 2) strokes.pop();
    active = null;
    syncValue();
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  clearBtn?.addEventListener('click', () => {
    strokes = [];
    redraw();
    syncValue();
  });
  stampInputs.forEach(input => input.addEventListener('change', syncValue));

  form.addEventListener('reset', () => {
    strokes = [];
    redraw();
    hidden.value = '';
  });
}

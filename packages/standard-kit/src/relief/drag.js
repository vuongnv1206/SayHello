// Only take over horizontal drags. Vertical scroll and pinch zoom stay native.
export function bindFoldDrag(stage, strip, move, reduced) {
  let drag, suppressUntil = 0;
  const reset = (event, cancelled = false) => {
    if (!drag || drag.id !== event.pointerId) return;
    const { active, dx, threshold } = drag;
    drag = null;
    if (!active) return;
    suppressUntil = performance.now() + 400;
    stage.classList.remove('dragging');
    stage.style.removeProperty('--slide');
    stage.style.removeProperty('--yaw');
    if (!cancelled && Math.abs(dx) >= threshold) move(dx < 0 ? 1 : -1);
  };
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, threshold:Math.min(42,stage.clientWidth*.11) };
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dx) < Math.abs(dy)*1.0) { drag = null; return; }
      stage.setPointerCapture(e.pointerId);
      drag.active = true;
      stage.classList.add('dragging');
    }
    drag.dx = dx;
    if (reduced) return;
    const ratio = Math.max(-1, Math.min(1, dx / stage.clientWidth));
    stage.style.setProperty('--slide', (ratio * 35) + '%');
    stage.style.setProperty('--yaw', (ratio * 36) + 'deg');
  });
  stage.addEventListener('pointerup', e => reset(e));
  for (const type of ['pointercancel','lostpointercapture']) {
    stage.addEventListener(type, e => {
      // Touch transfers implicit capture from the image to the spread.
      if (type === 'pointercancel' || e.target === stage) reset(e,true);
    });
  }
  stage.addEventListener('click', e => {
    if (e.detail && performance.now() < suppressUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);

  // One change per horizontal trackpad gesture, ignoring inertial wheel events.
  let total = 0, last = -Infinity, moved = false;
  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (e.timeStamp - last > 180) { total = 0; moved = false; }
    last = e.timeStamp;
    total += e.deltaX * (e.deltaMode === 1 ? 16 : 1);
    if (!moved && Math.abs(total) > 38) { moved = true; move(Math.sign(total)); }
  }, { passive:false });
  strip.setAttribute('aria-label','Chọn ảnh cưới');
}

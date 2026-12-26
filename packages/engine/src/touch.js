// Hiệu ứng theo con trỏ và ngón tay, có ở mọi thiệp: lướt qua thì rắc hạt thưa, hạt đang rơi né ra; chạm hay click ở đâu (cả trên bìa) cũng bung một nắm.
// Bộ máy tự gọi sau khi mount mọi cảnh. Cặp đôi tắt được (data.effects = false). Bản nhẹ hoặc giảm chuyển động: không làm gì.
// Mẫu chỉnh bằng `touch: { shape, colors }` trong defineTheme, hoặc `touch: false` khi mẫu tự làm hiệu ứng riêng.

export const TOUCH_SHAPES = {
  canh: 'M10 1C17 6 18 13 10 19C2 13 3 6 10 1Z',
  tim: 'M10 18C3 13 1 9 2 6C3 2 8 2 10 6C12 2 17 2 18 6C19 9 17 13 10 18Z',
  sao: 'M10 0Q11.5 8.5 20 10Q11.5 11.5 10 20Q8.5 11.5 0 10Q8.5 8.5 10 0Z',
  tron: 'M10 3a7 7 0 1 1 0 14a7 7 0 1 1 0-14Z',
  giay: 'M4 3L17 6L14 17L3 13Z',
};
const MAX_LIVE = 70;

export function touchFx(ctx, { shape = 'canh', colors, mode } = {}) {
  if (ctx.reduced || ctx.data?.effects === false || typeof document === 'undefined' || !document.body?.animate) return () => {};
  const tier = ctx.tier || ctx.theme?.tier || ctx.data?.tier || 'basic';
  const level = mode || (tier === 'signature' ? 'signature' : tier === 'premium' ? 'refined' : 'minimal');
  const preset = ctx.data?.fxPreset || document.documentElement.dataset.fxPreset || 'auto';
  if (preset === 'em-diu') return () => {};
  const pickedShape = preset === 'hoa-roi' ? 'canh' : preset === 'anh-sao' ? 'sao' : preset === 'kim-tuyen' ? 'giay' : shape;
  const path = TOUCH_SHAPES[pickedShape] || TOUCH_SHAPES.canh;
  const palette = colors?.length ? colors : ['#e9c474', '#f6a8b8', '#fff2c8'];
  const live = new Set();
  let off = false, last = { x: 0, y: 0, t: 0 }, n = 0;
  const rand = (a, b) => a + Math.random() * (b - a);

  const piece = (x, y, dx, dy, size, time) => {
    if (live.size >= MAX_LIVE) return;
    const el = document.createElement('i');
    el.className = 'sh-cham';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;pointer-events:none;z-index:2147483000;`;
    el.innerHTML = `<svg viewBox="0 0 20 20" width="100%" height="100%" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))"><path d="${path}"/></svg>`;
    el.querySelector?.('path')?.style.setProperty('fill', palette[n++ % palette.length]);
    document.body.append(el);
    live.add(el);
    const turn = rand(-260, 260);
    const anim = el.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
      { transform: `translate(${dx * .6}px,${dy * .45}px) rotate(${turn * .35}deg) scale(1.1)`, opacity: 1, offset: .22 },
      { transform: `translate(${dx * .92}px,${dy + 12}px) rotate(${turn * .75}deg) scale(1)`, opacity: .95, offset: .68 },
      { transform: `translate(${dx}px,${dy + 46}px) rotate(${turn}deg) scale(.7)`, opacity: 0 },
    ], { duration: time, easing: 'cubic-bezier(.2,.65,.35,1)' });
    anim.onfinish = () => { el.remove(); live.delete(el); };
  };

  // Vòng sáng loang ra đúng chỗ chạm
  const ring = (x, y, size = 120, dur = 700, alpha = .9) => {
    const el = document.createElement('i');
    el.className = 'sh-cham';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;border:2px solid ${palette[0]};box-shadow:0 0 18px ${palette[0]};pointer-events:none;z-index:2147483000;`;
    document.body.append(el);
    live.add(el);
    el.animate([{ transform: 'scale(.1)', opacity: alpha }, { transform: 'scale(1)', opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => { el.remove(); live.delete(el); };
  };

  // Hoa, giấy, bọt đang rơi (ambient) bị con trỏ thổi đi như gặp làn gió: có đà rồi chậm dần, và cứ thế
  // rơi tiếp từ chỗ mới, không quay về đường cũ. Hết một vòng rơi (hạt đã ra khỏi màn) thì mới tính lại.
  // Chỉ chạm vào `translate` và `scale`, đường rơi (transform) giữ nguyên.
  const wind = new Map(), moving = new Set();
  let frame = 0, then = 0;
  const keep = (v, max) => Math.max(-max, Math.min(max, v));
  const drift = now => {
    const dt = Math.min(.05, (now - then) / 1000 || .016);
    then = now;
    const fade = Math.exp(-dt / .55), chase = 1 - Math.exp(-dt / .14);
    for (const el of moving) {
      const s = wind.get(el);
      if (!s || !el.isConnected) { moving.delete(el); wind.delete(el); continue; }
      s.wx *= fade; s.wy *= fade;
      s.vx += (s.wx - s.vx) * chase; s.vy += (s.wy - s.vy) * chase;
      s.x = keep(s.x + s.vx * dt, 240); s.y = Math.max(-80, Math.min(170, s.y + s.vy * dt));
      const speed = Math.hypot(s.vx, s.vy);
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      el.style.scale = (1 + Math.min(.1, speed / 1400)).toFixed(3);
      if (speed + Math.hypot(s.wx, s.wy) < 3) { el.style.scale = ''; moving.delete(el); }
    }
    frame = moving.size ? requestAnimationFrame(drift) : 0;
  };
  const dodge = (x, y) => {
    if (typeof requestAnimationFrame !== 'function') return;
    for (const el of document.querySelectorAll('.sh-roi i')) {
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, far = Math.hypot(dx, dy);
      if (far > 105) continue;
      const s = wind.get(el) || { x: 0, y: 0, vx: 0, vy: 0, wx: 0, wy: 0 };
      // càng sát con trỏ gió càng mạnh, hơi hất lên
      const force = 70 + (1 - far / 105) * 110, wx = dx / (far || 1) * force, wy = dy / (far || 1) * force - 12;
      if (Math.hypot(wx, wy) > Math.hypot(s.wx, s.wy)) { s.wx = wx; s.wy = wy; }
      wind.set(el, s);
      moving.add(el);
    }
    if (moving.size && !frame) { then = performance.now(); frame = requestAnimationFrame(drift); }
  };
  const reset = el => { el.style.translate = ''; el.style.scale = ''; wind.delete(el); moving.delete(el); };
  const again = e => { if (wind.has(e.target)) reset(e.target); };
  const calm = () => { if (frame) cancelAnimationFrame(frame); frame = 0; for (const el of [...wind.keys()]) reset(el); };

  const quiet = e => off || ctx.reduced || ctx.root?.dataset?.fx === 'off' || e.target?.closest?.('input, textarea, select');
  // Trên bìa chỉ bung khi chạm, không rắc vệt theo tay kéo để không rối cử chỉ mở thiệp
  const move = (x, y, e) => {
    if (quiet(e) || !ctx.opened || e.target?.closest?.('.sh-gate')) return;
    const now = performance.now();
    if (now - last.t < 70) return;
    dodge(x, y);
    if (level === 'minimal' || level === 'dust') return;
    const far = Math.hypot(x - last.x, y - last.y);
    last = { x, y, t: now };
    const step = level === 'refined' ? 24 : 14;
    if (far > step) piece(x, y, rand(-30, 30), rand(-22, 12), rand(11, 17), rand(850, 1300));
  };
  const onMove = e => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY, e); };
  const onTouch = e => { const t = e.touches?.[0]; if (t) move(t.clientX, t.clientY, e); };
  const onDown = e => {
    if (quiet(e)) return;
    dodge(e.clientX, e.clientY);
    if (level === 'dust') {
      if (e.target?.closest?.('canvas, .sh-gate') || e.isPrimary === false) return;
      for (let i=0; i<8; i++) {
        const a=i*Math.PI/4+rand(-.2,.2), r=rand(20,58);
        piece(e.clientX,e.clientY,Math.cos(a)*r,Math.sin(a)*r-18,rand(3,7),rand(560,880));
      }
      return;
    }
    if (level === 'minimal') {
      ring(e.clientX, e.clientY, 80, 560, .65);
      return;
    }
    ring(e.clientX, e.clientY, 120, 700, .9);
    if (level === 'signature') ring(e.clientX, e.clientY, 168, 920, .55);
    const burst = level === 'refined' ? 10 : 18;
    for (let i = 0; i < burst; i++) {
      const a = (i / burst) * Math.PI * 2 + rand(-.2, .2), d = rand(55, 150);
      piece(e.clientX, e.clientY, Math.cos(a) * d, Math.sin(a) * d - 35, rand(14, 27), rand(1100, 1700));
    }
  };
  ctx.bloom = () => {
    if (off || ctx.reduced || ctx.root?.dataset?.fx === 'off' || level !== 'signature') return;
    const cx = window.innerWidth / 2, cy = window.innerHeight * 0.42;
    ring(cx, cy, 220, 1000, .7);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + rand(-.15, .15), d = rand(80, 210);
      piece(cx, cy, Math.cos(a) * d, Math.sin(a) * d - 40, rand(14, 26), rand(1200, 1900));
    }
  };
  const events = [['pointermove', onMove], ['touchmove', onTouch], ['pointerdown', onDown]];
  for (const [name, fn] of events) addEventListener(name, fn, { passive: true });
  addEventListener('animationiteration', again, true);
  const stop = () => {
    off = true;
    for (const [name, fn] of events) removeEventListener(name, fn);
    live.forEach(el => el.remove()); live.clear();
    removeEventListener('animationiteration', again, true);
    calm();
  };
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  return stop;
}

// Track visited cells rather than pointer events so holding still cannot open the note.
export function bindScratch(canvas,g,reveal,{threshold=9,brush=0,coverage=0,paintStroke}={}) {
  g.globalCompositeOperation='destination-out';
  // Continuous coating mode samples a small alpha mask on release and during long strokes.
  if(brush && coverage){
    const sample=canvas.ownerDocument.createElement('canvas');
    sample.width=32;sample.height=18;
    const probe=sample.getContext('2d',{willReadFrequently:true});
    if(!probe){reveal();return;}
    probe.imageSmoothingEnabled=false;
    let active,previous,last=0,done=false;
    function check(){
      last=performance.now();
      probe.clearRect(0,0,32,18);
      probe.drawImage(canvas,0,0,32,18);
      const pixels=probe.getImageData(0,0,32,18).data;
      let clear=0;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]<16)clear++;
      if(clear>=coverage*32*18){done=true;reveal();}
    }
    function stroke(e){
      if(done||e.pointerId!==active)return;
      const r=canvas.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=e.clientX-r.left,y=e.clientY-r.top;
      g.save();
      g.scale(canvas.width/r.width,canvas.height/r.height);
      if(paintStroke)paintStroke(g,previous,{x,y},r);
      else{
        g.lineWidth=brush;
        g.lineCap='round';
        g.globalCompositeOperation='destination-out';
        g.beginPath();
        g.moveTo(previous?.x??x,previous?.y??y);
        g.lineTo(x,y);
        g.stroke();
      }
      g.restore();
      previous={x,y};
      if(performance.now()-last>=300)check();
    }
    canvas.onpointerdown=e=>{
      if(done||!e.isPrimary||e.button!==0)return;
      active=e.pointerId;
      previous=null;
      canvas.setPointerCapture(active);
      stroke(e);
    };
    canvas.onpointermove=stroke;
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      if(e.pointerId!==active)return;
      active=undefined;
      if(!done)check();
    };
    return;
  }
  const visited=new Set();
  function rub(e){
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
    if(x<0||y<0||x>canvas.width||y>canvas.height)return;
    g.beginPath();g.arc(x,y,Math.min(canvas.width,canvas.height)*.183,0,Math.PI*2);g.fill();
    visited.add(Math.floor(y*6/canvas.height)*12+Math.floor(x*12/canvas.width));
    if(visited.size>=threshold)reveal();
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);rub(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))rub(e)};
}

// Reusable long-press ritual helper (wax seal, bloom, embroidery, star constellation).
export function bindHoldAction(el, ctx, { duration = 650, onComplete, onStart, onCancel } = {}) {
  if (!el) return () => {};
  el.style.setProperty('--hold-ms', `${duration}ms`);
  let timer = 0, done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    el.classList.remove('is-holding');
    el.classList.add('is-done');
    onComplete?.();
  };
  const cancel = () => {
    if (done) return;
    clearTimeout(timer);
    el.classList.remove('is-holding');
    onCancel?.();
  };
  const down = e => {
    if (done || e.button > 0) return;
    if (ctx?.reduced || ctx?.effectsOff) { finish(); return; }
    el.classList.add('is-holding');
    onStart?.();
    timer = setTimeout(finish, duration);
  };
  const key = e => {
    if (done || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    finish();
  };
  el.addEventListener('pointerdown', down);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, cancel);
  el.addEventListener('keydown', key);
  return () => {
    clearTimeout(timer);
    el.removeEventListener('pointerdown', down);
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.removeEventListener(ev, cancel);
    el.removeEventListener('keydown', key);
  };
}

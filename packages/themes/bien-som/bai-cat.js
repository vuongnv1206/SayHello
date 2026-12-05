// Chất riêng của Biển Sớm: bãi cát khắc tên (vẽ được, sóng cuốn đi), hai hàng dấu chân chụm thành trái tim,
// và lời chúc bỏ vào chai thả ra biển.
import { html, parts, reveal } from '@sayhello/engine';

/* ---------- Dấu chân ---------- */
const BAN = html`<svg viewBox="0 0 24 40" aria-hidden="true" focusable="false"><path d="M12 12C18 12 20 17 19 22C18 26 16 28 17 32C18 37 15 40 11 39C7 38 6 34 7 30C8 26 5 23 5 19C5 15 8 12 12 12Z"/><circle cx="6" cy="8" r="2.6"/><circle cx="11" cy="5" r="2.2"/><circle cx="15.5" cy="5.5" r="1.9"/><circle cx="19" cy="8" r="1.6"/><circle cx="21" cy="11.5" r="1.3"/></svg>`;
const dau = (x, y, goc, trai, cls = '') => html`<span class="bs-buoc ${cls}${trai ? ' trai' : ''}" style="left:${x};top:${y};--goc:${goc}deg">${BAN}</span>`;
// Hai lối đi ở hai mép tấm cát: chú rể bên trái, cô dâu bên phải; càng xuống sâu càng lại gần nhau
export function loiDi(chang) {
  const ds = [];
  for (let i = 0; i < 7; i++) {
    const le = i % 2 ? 1.4 : 0, y = `${6 + i * 13}%`;
    ds.push(dau(`calc(${1 + chang * 2.2 + i * .35 + le}% )`, y, 172 + (i % 2 ? 7 : -3), i % 2));
    ds.push(dau(`calc(${93 - chang * 2.2 - i * .35 - le}% )`, `${11 + i * 13}%`, 188 + (i % 2 ? 3 : -7), i % 2, 'nho'));
  }
  return html`<div class="bs-loi-di" aria-hidden="true">${ds}</div>`;
}
// Cuối thiệp: hai hàng dấu chân gặp nhau thành hình trái tim
export function timChan() {
  const diem = t => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  const ds = [];
  for (const phia of [-1, 1]) for (let i = 0; i < 9; i++) {
    const t = Math.PI - (i + .5) / 9 * Math.PI, [x, y] = diem(phia * t), [x2, y2] = diem(phia * (t - .08));
    const goc = Math.round(Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 90);
    ds.push(dau(`${(46 + x * 2.65).toFixed(1)}%`, `${(40 + y * 2.75).toFixed(1)}%`, goc, i % 2, phia > 0 ? 'nho' : ''));
  }
  return ds;
}

/* ---------- Bãi cát khắc tên ---------- */
export function baiCat(ctx) {
  const { names: n, date } = ctx;
  const p = parts(date);
  return html`
  <div class="bs-bai bs-r r-len">
    <div class="bs-khac">
      <p class="bs-khac-ten">${n.first}</p>
      <p class="bs-khac-tim" aria-hidden="true">♥</p>
      <p class="bs-khac-ten">${n.second}</p>
      ${p ? html`<p class="bs-khac-ngay">${p.d} · ${p.mo} · ${p.y}</p>` : ''}
    </div>
    <canvas aria-hidden="true"></canvas>
    <i class="bs-ngon" aria-hidden="true"></i>
  </div>
  <p class="bs-nut-cat bs-r r-len">
    <button type="button" class="bs-nut vien" data-que aria-pressed="false">Cầm que vẽ</button>
    <button type="button" class="bs-nut" data-song>Gọi sóng</button>
  </p>`;
}

export function ganBaiCat(el, ctx) {
  const bai = el.querySelector('.bs-bai'), cv = bai?.querySelector('canvas');
  if (!bai || !cv || ctx.reduced) return;
  const g = cv.getContext('2d');
  let cu = null, daVe = false, ban = false, hen = 0;
  const co = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w || (cv.width === Math.round(w * d) && cv.height === Math.round(h * d))) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); daVe = false;
  };
  // một nét rãnh trên cát: mép tối phía trên, mép sáng phía dưới
  const net = (a, b) => {
    for (const [dx, dy, w, mau] of [[0, 2.6, 9, 'rgba(255,255,255,.95)'], [0, -1.4, 9, 'rgba(140,108,68,.6)'], [0, .6, 6, 'rgba(206,178,136,.95)']]) {
      g.beginPath(); g.moveTo(a.x + dx, a.y + dy); g.lineTo(b.x + dx, b.y + dy); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = mau; g.stroke();
    }
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(170,138,96,.55)'; g.fillRect(b.x + (Math.random() - .5) * 18, b.y + (Math.random() - .5) * 18, 1.8, 1.8); }
    daVe = true;
  };
  const cho = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const song = () => {
    clearTimeout(hen);
    if (ban || ctx.reduced) return;
    ban = true; bai.classList.add('co-song');
    setTimeout(() => { g.clearRect(0, 0, cv.width, cv.height); daVe = false; bai.classList.add('xoa'); }, 1100);
    setTimeout(() => { bai.classList.remove('co-song'); bai.classList.remove('xoa'); ban = false; }, 2700);
  };
  const choSong = () => { clearTimeout(hen); hen = setTimeout(song, 9000); };
  cv.addEventListener('pointerdown', e => { co(); cu = cho(e); clearTimeout(hen); });
  cv.addEventListener('pointermove', e => {
    if (!cu || ban) return;
    if (e.pointerType === 'mouse' && !e.buttons) { cu = null; return; }
    const moi = cho(e); net(cu, moi); cu = moi;
  });
  const nha = () => { cu = null; if (daVe) choSong(); };
  cv.addEventListener('pointerup', nha); cv.addEventListener('pointercancel', nha); cv.addEventListener('pointerleave', nha);
  const que = el.querySelector('[data-que]');
  que?.addEventListener('click', () => {
    const bat = que.getAttribute('aria-pressed') !== 'true';
    que.setAttribute('aria-pressed', String(bat)); que.textContent = bat ? 'Cất que' : 'Cầm que vẽ';
    bai.classList.toggle('dang-ve', bat);
  });
  el.querySelector('[data-song]')?.addEventListener('click', song);
}

/* ---------- Lời chúc bỏ vào chai ---------- */
const CHAI = '<svg viewBox="0 0 120 56" aria-hidden="true"><path d="M6 14C6 8 10 6 16 6H70C80 6 84 18 94 19H108V37H94C84 38 80 50 70 50H16C10 50 6 48 6 42Z" fill="rgba(214,244,248,.86)" stroke="#2f7fae" stroke-width="2.5"/><rect x="106" y="20" width="10" height="16" rx="3" fill="#b8895a"/><rect x="22" y="17" width="44" height="22" rx="3" fill="#fff6dc" stroke="#c39a52"/><path d="M28 24H60M28 31H52" stroke="#8a6a3a" stroke-width="2"/><rect x="40" y="16" width="7" height="24" fill="#c24b3a"/><path d="M16 12H66" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
export function thaChai(ctx) {
  if (ctx.reduced) return;
  ctx.on('wish', () => {
    if (ctx.reduced || !document.body.animate) return;
    const goc = document.querySelector('.theme-bien-som #loi-chuc form[data-sh="wish"] [type="submit"]')?.getBoundingClientRect();
    if (!goc) return;
    const c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:fixed;left:${goc.left + goc.width / 2 - 60}px;top:${goc.top - 20}px;width:120px;z-index:60;pointer-events:none`;
    c.innerHTML = CHAI;
    document.body.appendChild(c);
    const dx = innerWidth - goc.left, buoc = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      buoc.push({ transform: `translate(${(dx * t * t).toFixed(0)}px, ${(Math.sin(t * Math.PI * 4) * 16 + t * 90 - Math.sin(Math.min(1, t * 3) * Math.PI) * 70).toFixed(0)}px) rotate(${(Math.sin(t * Math.PI * 5) * 16 - (1 - t) * 20).toFixed(0)}deg) scale(${(1.25 - t * .75).toFixed(2)})`, opacity: t > .85 ? (1 - t) / .15 : 1, offset: t });
    }
    c.animate(buoc, { duration: 3600, easing: 'linear' }).onfinish = () => c.remove();
  });
}

export function ganDauChan(ctx) {
  reveal(ctx, '.theme-bien-som .sh-scene .bs-buoc', { step: 190 });
}

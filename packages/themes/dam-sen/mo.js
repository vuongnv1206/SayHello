// Chuyển cảnh mở thiệp của Đầm Sen: cánh sen từ nhụy bung ra phủ kín màn hình cùng một màn sương cùng màu nền,
// thiệp thay bìa ở phía sau, rồi cánh tản đi. Chỉ gọi trong trình duyệt, không dùng ở bản nhẹ hay giảm chuyển động.
const TAU = Math.PI * 2;
const kep = x => Math.max(0, Math.min(1, x));
const emRa = t => 1 - (1 - kep(t)) ** 3;
const emVao = t => kep(t) ** 2.2;
const ngau = (a, b) => a + Math.random() * (b - a);

/* mốc (giây): phủ kín ở KIN, giữ tới TAN, hết ở HET */
const KIN = .78, TAN = .98, HET = 2.25;

/* một cánh sen vẽ sẵn: gốc kem, đầu hồng thắm, gân mảnh, mép sáng */
function veCanh([goc, giua, dau]) {
  const c = document.createElement('canvas'); c.width = 260; c.height = 340;
  const x = c.getContext('2d');
  x.translate(20, 14);
  const vien = () => {
    x.beginPath(); x.moveTo(110, 292);
    x.bezierCurveTo(22, 262, -6, 160, 46, 92); x.bezierCurveTo(70, 58, 96, 44, 112, 6);
    x.bezierCurveTo(126, 46, 158, 60, 180, 100); x.bezierCurveTo(226, 176, 196, 264, 110, 292);
    x.closePath();
  };
  const g = x.createLinearGradient(110, 292, 110, 10);
  g.addColorStop(0, goc); g.addColorStop(.5, giua); g.addColorStop(1, dau);
  // bóng đổ vẽ sẵn một lần để các lớp cánh tách nhau
  vien(); x.shadowColor = 'rgba(96,30,62,.36)'; x.shadowBlur = 18; x.shadowOffsetY = 9; x.fillStyle = g; x.fill(); x.shadowColor = 'transparent';
  x.save(); vien(); x.clip();
  x.lineWidth = 1.3; x.strokeStyle = 'rgba(170,50,92,.26)';
  for (let i = -5; i <= 5; i++) { x.beginPath(); x.moveTo(110, 292); x.quadraticCurveTo(110 + i * 30, 160, 112 + i * 4, 22); x.stroke(); }
  const s = x.createLinearGradient(20, 0, 200, 0);
  s.addColorStop(0, 'rgba(120,20,60,.22)'); s.addColorStop(.42, 'rgba(255,255,255,0)'); s.addColorStop(.56, 'rgba(255,255,255,.34)'); s.addColorStop(1, 'rgba(120,20,60,.12)');
  x.fillStyle = s; x.fillRect(0, 0, 220, 300);
  x.restore();
  vien(); x.lineWidth = 2.4; x.strokeStyle = 'rgba(255,236,214,.85)'; x.stroke();
  return c;
}

export function manCanh({ x, y, khiKin }) {
  const man = document.createElement('div');
  man.className = 'ds-man';
  man.setAttribute('aria-hidden', 'true');
  const suong = document.createElement('i');
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d');
  if (!c) { khiKin(); return { tat() {} }; }
  man.append(suong, cv);
  (document.querySelector('.theme-dam-sen') || document.body).append(man);
  const W = innerWidth, H = innerHeight, d = Math.min(1.5, devicePixelRatio || 1);
  cv.width = Math.round(W * d); cv.height = Math.round(H * d);
  c.setTransform(d, 0, 0, d, 0, 0);
  suong.style.setProperty('--x', `${x.toFixed(0)}px`);
  suong.style.setProperty('--y', `${y.toFixed(0)}px`);

  const mau = [['#ffeedd', '#e07aa6', '#9a2a5e'], ['#fff6ea', '#f0a6c0', '#c0457c'], ['#fffdf6', '#fbd0da', '#e07aa6'], ['#fffefa', '#fff0e8', '#f0a6c0']].map(veCanh);
  const co = Math.sqrt(W * H), cot = W > H ? 10 : 6, hang = W > H ? 6 : 10;
  const canh = [];
  for (let i = 0; i < cot * hang; i++) {
    const tx = ((i % cot) + .5 + ngau(-.42, .42)) / cot * W * 1.14 - W * .07;
    const ty = (Math.floor(i / cot) + .5 + ngau(-.42, .42)) / hang * H * 1.14 - H * .07;
    const xa = Math.hypot(tx - x, ty - y) / Math.hypot(W, H);
    canh.push({ tx, ty, tre: xa * .3 + ngau(0, .1), r: ngau(.11, .29) * co, g: Math.atan2(ty - y, tx - x) + Math.PI / 2 + ngau(-.6, .6), quay: ngau(-1.6, 1.6), lat: ngau(0, TAU), mau: mau[(i * 7 + (i >> 2)) % mau.length] });
  }
  canh.sort((a, b) => a.r - b.r);

  let t0 = 0, xong = false, daKin = false, khung = 0;
  const kin = () => { if (!daKin) { daKin = true; khiKin(); } };
  const tat = () => { if (xong) return; xong = true; cancelAnimationFrame(khung); clearTimeout(chan); man.remove(); };
  // khung hình bị trình duyệt hoãn (chuyển thẻ khác) thì vẫn vào thiệp và dọn màn
  const chan = setTimeout(() => { kin(); tat(); }, (HET + 1.2) * 1000);
  function ve(ms) {
    if (xong) return;
    t0 ||= ms;
    const t = (ms - t0) / 1000;
    c.clearRect(0, 0, W, H);
    const tan = emVao((t - TAN) / (HET - TAN));
    suong.style.opacity = t < TAN ? emRa((t - .18) / (KIN - .18)).toFixed(3) : (1 - emRa((t - TAN) / .75)).toFixed(3);
    suong.style.setProperty('--q', (.12 + emRa(t / KIN) * .88).toFixed(3));
    for (const h of canh) {
      const p = emRa((t - h.tre) / .62);
      if (p <= 0) continue;
      const bayRa = emVao((t - TAN - h.tre * .6) / (HET - TAN - .2));
      const dx = h.tx - x, dy = h.ty - y;
      const px = x + dx * p + dx * bayRa * 1.15 + Math.sin(t * 3 + h.lat) * 9;
      const py = y + dy * p + dy * bayRa * .8 + bayRa * H * .42 + (t > .6 ? (t - .6) * 18 : 0);
      const r = h.r * (.16 + .84 * p) * (1 - bayRa * .35);
      c.save();
      c.globalAlpha = kep(p * 3) * (1 - tan * tan);
      c.translate(px, py);
      c.rotate(h.g + h.quay * (p * .5 + bayRa * 1.4));
      c.scale(.74 + .26 * Math.cos(h.lat + t * (2 + bayRa * 5)), 1);
      c.drawImage(h.mau, -r * .65, -r * .85, r * 1.3, r * 1.7);
      c.restore();
    }
    if (t >= KIN) kin();
    if (t >= HET) return tat();
    khung = requestAnimationFrame(ve);
  }
  khung = requestAnimationFrame(ve);
  return { tat() { kin(); tat(); } };
}

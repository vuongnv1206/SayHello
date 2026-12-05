// Mạch chuyện của Thánh Đường: đôi bồ câu ngậm dải lụa mang đôi nhẫn, bay theo khách suốt thiệp.
// Tới mỗi mục chúng đậu lại trên tiêu đề; lướt tiếp thì vỗ cánh lượn sang mục sau, lướt ngược thì bay về.
// Cuối thiệp đôi nhẫn được thả xuống giữa cửa sổ hoa hồng, bầy chim tung lên.
// Bản đứng yên: không dựng.

const chim = ben => `<svg class="thd-db ${ben}" viewBox="0 0 100 76" aria-hidden="true">
<path class="canh sau" d="M52 40Q36 4 14 6Q24 14 22 18Q30 20 29 26Q37 28 37 33Q44 34 46 42z" fill="#dce8f4"/>
<path d="M4 50Q18 44 30 46Q40 34 58 36Q63 24 74 25Q84 26 85 35L96 39L84 41Q80 62 54 63Q34 63 26 55Q14 60 4 58L14 54z" fill="#fff" stroke="#b7c9dc" stroke-width="1"/>
<circle cx="76" cy="33" r="1.9" fill="#2b3a4a"/><path d="M85 35l11 4-12 2z" fill="#e3a94c"/>
<path class="canh truoc" d="M60 46Q50 8 26 4Q35 13 33 18Q42 21 40 27Q49 30 48 36Q54 40 46 49z" fill="#f6faff" stroke="#b7c9dc" stroke-width="1"/>
</svg>`;
const NHAN = `<svg class="thd-cap-nhan" viewBox="0 0 64 40" aria-hidden="true"><g fill="none" stroke-width="5"><circle cx="24" cy="22" r="13" stroke="#d9a93f"/><circle cx="40" cy="22" r="13" stroke="#f0cd6e"/><path d="M33 12a13 13 0 0 1 4 8" stroke="#d9a93f"/></g><path d="M40 1l5 6-5 5-5-5z" fill="#eaf6ff" stroke="#9cc3e6"/></svg>`;
const LUA = `<svg class="thd-lua" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2Q50 52 98 2" fill="none" stroke="#e3bd62" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
const MUC = ['loi-moi', 'hai-nguoi', 'thoi-gian', 'lich', 'album', 'xac-nhan', 'mung-cuoi', 'loi-chuc', 'cam-on'];

export function doiChim(ctx, tha, mau) {
  if (ctx.reduced || ctx.data.effects === false || typeof requestAnimationFrame !== 'function') return;
  const goc = document.querySelector('.theme-thanh-duong');
  const ds = MUC.map(id => ctx.scene(id)).filter(Boolean);
  if (!goc || ds.length < 2) return;
  const el = document.createElement('div');
  el.className = 'thd-sui-gia';
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('data-no-zoom', '');
  el.innerHTML = `${LUA}${chim('trai')}${chim('phai')}${NHAN}`;
  goc.append(el);

  const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const em = t => t * t * (3 - 2 * t);
  // chỗ đậu của từng mục: ngay trên tiêu đề; mục cuối là trên cửa sổ hoa hồng lớn
  const dau = (muc, cuoi) => {
    const khung = muc.getBoundingClientRect();
    let moc = (cuoi && muc.querySelector('.thd-lon')) || muc.querySelector('h1, h2, h3') || muc;
    let r = moc.getBoundingClientRect();
    // tiêu đề nằm sâu trong mục thì đậu ở đầu mục, khỏi che chữ phía trên
    if (!cuoi && r.top - khung.top > 170) { moc = muc; r = khung; }
    return { x: r.left + r.width / 2, y: r.top + scrollY + (moc === muc ? 62 : -40) };
  };
  let nay = null, truoc = 0, khung = 0, song = true, trao = false, yen = 0;
  const ve = now => {
    khung = 0;
    if (!song || document.hidden) return;
    const dt = Math.min(.05, (now - truoc) / 1000 || .016);
    truoc = now;
    const H = innerHeight, W = document.documentElement.clientWidth;
    const diem = ds.map((m, i) => dau(m, i === ds.length - 1));
    const day = scrollY + H >= document.documentElement.scrollHeight - 4;
    const neo = scrollY + H * .42;
    const hien = ctx.opened && ds[0].getBoundingClientRect().top < H * .9;
    el.classList.toggle('hien', hien);
    if (!hien) { nay = null; return; }
    let i = 0;
    while (i < diem.length - 2 && neo > diem[i + 1].y) i++;
    const a = diem[i], b = diem[i + 1];
    const u = day ? 1 : kep((neo - a.y) / Math.max(1, b.y - a.y));
    const w = em(kep((u - .3) / .62));
    const x = a.x + (b.x - a.x) * w + Math.sin(Math.PI * w) * W * .26 * (i % 2 ? -1 : 1);
    const yTrang = a.y + (b.y - a.y) * w;
    const dich = { x: kep(x, 84, W - 84), y: kep(yTrang - scrollY, 52, H * .72) };
    nay ||= { x: -120, y: H * .3 };
    const k = 1 - Math.exp(-dt / .16);
    const dx = (dich.x - nay.x) * k, dy = (dich.y - nay.y) * k;
    nay.x += dx; nay.y += dy;
    const nhanh = Math.hypot(dx, dy) / Math.max(dt, .001);
    const bay = (w > .02 && w < .98) || nhanh > 40;
    el.classList.toggle('bay', bay);
    el.style.translate = `${nay.x.toFixed(1)}px ${nay.y.toFixed(1)}px`;
    el.style.rotate = `${kep(dx * 1.4, -11, 11).toFixed(2)}deg`;
    const tren = i === diem.length - 2 && w > .995;
    if (tren !== trao) {
      trao = tren;
      el.classList.toggle('trao', trao);
      if (!trao) document.querySelector('.thd-nhan-trao')?.remove();
      if (trao) {
        // đôi nhẫn ở lại giữa cửa sổ hoa hồng
        const o = ds.at(-1).querySelector('.thd-lon');
        if (o) {
          const n = el.querySelector('.thd-cap-nhan').cloneNode(true);
          n.setAttribute('class', 'thd-nhan-trao');
          o.append(n);
        }
        setTimeout(() => { if (trao && song) tha(ctx, nay?.x ?? W / 2, (nay?.y ?? H * .3) + 20, 8); }, 700);
      }
    }
    yen = Math.abs(dx) + Math.abs(dy) < .06 ? yen + 1 : 0;
    // đậu yên thì ngừng vẽ, lướt tiếp mới vẽ lại
    if (yen < 30) khung = requestAnimationFrame(ve);
  };
  const goi = () => { yen = 0; khung ||= requestAnimationFrame(ve); };
  const tat = () => {
    if (!song) return;
    song = false;
    cancelAnimationFrame(khung);
    removeEventListener('scroll', goi);
    removeEventListener('resize', goi);
    document.removeEventListener('visibilitychange', goi);
    el.remove();
    document.querySelector('.thd-nhan-trao')?.remove();
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  document.addEventListener('visibilitychange', goi);
  ctx.on('open', () => setTimeout(goi, 200));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  ctx.on('rsvp', () => { tha(ctx, nay?.x ?? innerWidth / 2, nay?.y ?? 120, 4); });
  goi();
}

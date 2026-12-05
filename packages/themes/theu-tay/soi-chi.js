// Mạch chuyện của Thêu Tay: một sợi chỉ liền. Cây kim đi theo lượt lướt, khâu sợi chỉ dọc mép thiệp;
// đầu mỗi mục kim vào giữa trang thêu một hình rồi đi tiếp: đôi tim, đôi nhẫn, mái nhà, đoá hoa, cánh bướm,
// phong thư, đoá sen, nút nơ, cuối thiệp là chữ hỷ. Lướt ngược thì chỉ rút lại. Bản đứng yên không dựng.

const NS = 'http://www.w3.org/2000/svg';
const kep = v => Math.min(1, Math.max(0, v));

/* ---------- Hình thêu: các nét trong hệ toạ độ [-1, 1], vẽ liền một mạch ---------- */
const duong = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const tron = (cx, cy, r, tu = 0, n = 70) => duong(n, t => [cx + r * Math.cos(tu + t * Math.PI * 2), cy + r * Math.sin(tu + t * Math.PI * 2)]);
const tim = (cx, cy, k) => duong(80, t => {
  const a = Math.PI + t * Math.PI * 2;
  return [cx + k * 16 * Math.sin(a) ** 3 / 17, cy - k * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17];
});
const bezier = (a, b, c, d, n = 24) => duong(n, t => {
  const u = 1 - t;
  return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]);
});
const canhSen = (goc, dai, rong, cx = 0, cy = .55) => {
  const c = Math.cos(goc), s = Math.sin(goc);
  const q = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  return [...bezier(q(0, 0), q(-rong, -dai * .35), q(-rong * .55, -dai * .8), q(0, -dai)), ...bezier(q(0, -dai), q(rong * .55, -dai * .8), q(rong, -dai * .35), q(0, 0))];
};

const HINH = {
  // đôi tim lồng nhau
  'doi-tim': [{ p: tim(-.34, 0, .72), to: 'muc' }, { p: tim(.36, .08, .72), to: 'nhan' }],
  // đôi nhẫn
  'doi-nhan': [{ p: tron(-.33, .12, .6, 0), to: 'vang' }, { p: tron(.33, .12, .6, Math.PI), to: 'vang' }, { p: [[.33, -.48], [.18, -.7], [.33, -.9], [.48, -.7], [.33, -.48]], to: 'muc', day: true }],
  // mái nhà ngày cưới
  nha: [
    { p: [[-.95, .8], [-.62, .8], [-.62, -.08], [-.86, -.08], [0, -.86], [.86, -.08], [.62, -.08], [.62, .8], [.95, .8]], to: 'muc' },
    { p: [[-.2, .8], [-.2, .34], ...bezier([-.2, .34], [-.2, .06], [.2, .06], [.2, .34]), [.2, .8]], to: 'la' },
    { p: tim(0, -.34, .22), to: 'nhan', day: true },
  ],
  // đoá hoa sáu cánh
  hoa: [{ p: duong(260, t => { const a = t * Math.PI * 2, r = .42 + .5 * Math.abs(Math.cos(3 * a)) ** .7; return [r * Math.cos(a), r * Math.sin(a)]; }), to: 'muc', day: true }, { p: tron(0, 0, .22), to: 'vang', day: true }],
  // cánh bướm (đường cong bướm của Fay)
  buom: [{ p: duong(420, t => { const a = t * Math.PI * 2, r = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a) - Math.sin(a / 12) ** 5; return [r * Math.sin(a) * .34, -r * Math.cos(a) * .34 + .12]; }), to: 'muc', day: true }, { p: [[-.3, -.9], ...bezier([-.3, -.9], [-.08, -.62], [0, -.5], [0, -.28]), ...bezier([0, -.28], [0, -.5], [.08, -.62], [.3, -.9])], to: 'la' }],
  // phong thư có dấu tim
  thu: [{ p: [[-.92, -.5], [.92, -.5], [.92, .66], [-.92, .66], [-.92, -.5], [0, .18], [.92, -.5]], to: 'muc' }, { p: tim(0, .22, .26), to: 'nhan', day: true }],
  // đoá sen
  sen: [-1.25, 1.25, -.68, .68, 0].map((g, i) => ({ p: canhSen(g, i < 2 ? .95 : 1.25, i < 2 ? .42 : .5), to: i < 2 ? 'nhan' : 'muc', day: true })).concat({ p: [[-.95, .62], ...bezier([-.95, .62], [-.45, .86], [.45, .86], [.95, .62])], to: 'la' }),
  // nút nơ
  no: [{ p: duong(150, t => { const a = Math.PI / 2 + t * Math.PI * 2, d = 1 + Math.sin(a) ** 2; return [.98 * Math.cos(a) / d, .98 * Math.sin(a) * Math.cos(a) / d * 1.25 - .12]; }), to: 'muc', day: true }, { p: bezier([0, -.12], [-.06, .3], [-.34, .4], [-.46, .86]), to: 'muc' }, { p: bezier([0, -.12], [.06, .3], [.34, .4], [.46, .86]), to: 'muc' }, { p: tron(0, -.12, .12), to: 'vang', day: true }],
};
// chữ hỷ: hai chữ cạnh nhau, mỗi nét một đường
const hy = dx => [
  [[-.3, -.82], [.3, -.82]], [[0, -.98], [0, -.62]], [[-.38, -.62], [.38, -.62]],
  [[-.24, -.46], [.24, -.46], [.24, -.22], [-.24, -.22], [-.24, -.46]],
  [[-.22, -.1], [-.13, .08]], [[.22, -.1], [.13, .08]], [[-.4, .14], [.4, .14]],
  [[-.28, .34], [.28, .34], [.28, .72], [-.28, .72], [-.28, .34]],
].map(net => ({ p: net.map(([x, y]) => [x + dx, y]), to: 'muc', to2: true }));
HINH.hy = [...hy(-.46), ...hy(.46), { p: [[-.86, .9], ...bezier([-.86, .9], [-.3, 1.04], [.3, 1.04], [.86, .9])], to: 'vang' }];

const MUC = { 'loi-moi': 'doi-tim', 'hai-nguoi': 'doi-nhan', 'thoi-gian': 'nha', lich: 'hoa', album: 'buom', 'xac-nhan': 'thu', 'mung-cuoi': 'sen', 'loi-chuc': 'no', 'cam-on': 'hy' };

// Lá và hoa thêu nhỏ mọc dọc sợi chỉ
const LA = '<path d="M0 0C4 -7 12 -8 16 -4C12 2 5 3 0 0Z"/><path class="gan" d="M1 -.6L13 -3.6"/>';
const BONG = Array.from({ length: 5 }, (_, i) => `<path d="M0 0C-4 -3 -3 -9 0 -9C3 -9 4 -3 0 0Z" transform="rotate(${i * 72})"/>`).join('') + '<circle r="2.4"/>';
const SA_TANH = '<defs><pattern id="tt-xien" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 1H5" stroke="rgba(255,250,240,.55)" stroke-width="1.3"/><path d="M0 3.6H5" stroke="rgba(60,30,20,.22)" stroke-width="1"/></pattern></defs>';

const KIM = '<g class="tt-kim"><path d="M2 0L-40 -2.3Q-47 -2.6 -47 0Q-47 2.6 -40 2.3Z" fill="#cdd3da" stroke="#6d7681" stroke-width=".8"/><path d="M-2 -.2L-38 -1.5" stroke="#fff" stroke-width=".9"/><ellipse cx="-40" cy="0" rx="3.6" ry=".9" fill="#5f6873"/></g>';

export function soiChi(ctx) {
  if (ctx.reduced || typeof document === 'undefined') return;
  const root = document.body;
  const canhThat = Object.keys(MUC).map(id => [ctx.scene(id), HINH[MUC[id]], id]).filter(([el]) => el);
  if (!canhThat.length) return;
  root.classList.add('tt-co-chi');

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'tt-soi');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('data-no-zoom', '');
  root.append(svg);

  let doan = [], moc = [], tong = 0, kim = null, L = -1, dich = 0, khung = 0, rong = 0, cao = 0;
  const tao = (ten, thuoc) => {
    const el = document.createElementNS(NS, ten);
    for (const [k, v] of Object.entries(thuoc)) el.setAttribute(k, v);
    return el;
  };
  const d = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

  const dung = () => {
    svg.style.height = '0px';
    const W = document.documentElement.clientWidth, H = document.documentElement.scrollHeight;
    rong = W; cao = H;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
    svg.textContent = '';
    doan = []; moc = []; tong = 0;
    const le = W < 700 ? 9 : Math.max(26, W / 2 - 520);
    // một đoạn chỉ: điểm, chiều dài cộng dồn; `an` là đường kim đi không để lại chỉ dày (sang nét mới)
    const them = (pts, o = {}) => {
      const dai = [0];
      for (let i = 1; i < pts.length; i++) dai.push(dai[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const s = { pts, dai, tu: tong, het: tong + dai.at(-1), ...o };
      tong = s.het;
      doan.push(s);
      return s;
    };
    const moc2 = (y, l) => { const truoc = moc.at(-1); moc.push([truoc ? Math.max(y, truoc[0] + 1) : y, l]); };
    let o = null;
    canhThat.forEach(([el, hinh, id], i) => {
      const top = el.getBoundingClientRect().top + scrollY;
      const lon = id === 'cam-on';
      const r = Math.min(lon ? 92 : 66, W * (lon ? .27 : .19));
      const cx = W / 2, cy = top + 26 + r;
      const trai = i % 2 === 0, x0 = trai ? le : W - le;
      const dau = [cx + hinh[0].p[0][0] * r, cy + hinh[0].p[0][1] * r];
      if (!o) { o = [x0, Math.max(20, top - innerHeight * .45)]; moc2(o[1] - 1, 0); }
      // xuống dọc mép tới mục này, lượn nhẹ, rồi vào giữa trang
      const doc = [];
      const y1 = o[1], y2 = Math.max(y1 + 1, top - 60);
      if (y2 - y1 > 30) for (let k = 0; k <= 40; k++) { const t = k / 40; doc.push([o[0] + (x0 - o[0]) * Math.min(1, t * 5) + Math.sin(t * Math.PI * Math.max(2, Math.round((y2 - y1) / 260))) * 5, y1 + (y2 - y1) * t]); }
      else doc.push(o);
      const cuoiDoc = doc.at(-1);
      const vao = bezier(cuoiDoc, [cuoiDoc[0], top + 30], [(cuoiDoc[0] + dau[0]) / 2, dau[1] + 34], dau, 30);
      const s1 = them([...doc, ...vao.slice(1)], { loai: 'chi' });
      // cành lá dọc đoạn chỉ men mép: lá so le, thỉnh thoảng một bông
      s1.moc = [];
      for (let k = 6, truoc = 0, n = 0; k < doc.length - 2; k++) {
        if (s1.dai[k] - truoc < 74 || Math.abs(doc[k][0] - x0) > 8) continue;
        truoc = s1.dai[k];
        const vaoTrong = x0 < W / 2 ? 1 : -1;
        s1.moc.push({ tai: s1.dai[k], x: doc[k][0], y: doc[k][1], hoa: ++n % 3 === 0, goc: vaoTrong > 0 ? (n % 2 ? -28 : 34) : (n % 2 ? 208 : 146) });
      }
      moc2(y2, s1.tu + s1.dai[doc.length - 1]);
      moc2(top + 40, s1.het);
      // thêu hình
      const batDau = tong;
      let cuoi = dau;
      hinh.forEach((net, k) => {
        const pts = net.p.map(([x, y]) => [cx + x * r, cy + y * r]);
        if (k) them([cuoi, pts[0]], { loai: 'chuyen' });
        const s = them(pts, { loai: 'net', to: net.to, day: net.day, hy: net.to2 });
        cuoi = pts.at(-1);
        return s;
      });
      moc2(top + 200 + (lon ? 60 : 0), tong);
      for (const s of doan) if (s.tu >= batDau) s.xong = tong;
      // rời hình ra mép bên kia
      if (i < canhThat.length - 1) {
        const x1 = trai ? W - le : le;
        const ra = bezier(cuoi, [(cuoi[0] + x1) / 2, cy + r + 26], [x1, cy + r - 10], [x1, cy + r + 56], 30);
        const s3 = them(ra, { loai: 'chi' });
        moc2(top + 300, s3.het);
        o = ra.at(-1);
      }
    });

    const nen = tao('g', {}), lop = tao('g', {});
    svg.innerHTML = SA_TANH;
    svg.append(nen, lop);
    for (const s of doan) {
      if (s.day) {
        const chuoi = `${d(s.pts)}Z`;
        s.fill = tao('g', { class: `tt-dap ${s.to}` });
        s.fill.append(tao('path', { d: chuoi, class: 'mau' }), tao('path', { d: chuoi, class: 'van' }));
        nen.append(s.fill);
      }
      const g = tao('g', { class: `tt-net ${s.loai} ${s.to || ''}${s.hy ? ' hy' : ''}` });
      s.paths = ['bong', 'chinh', 'sang'].map(c => tao('path', { class: c }));
      g.append(...s.paths);
      lop.append(g);
      for (const m of s.moc || []) {
        const cho = tao('g', { transform: `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.hoa ? 0 : m.goc})` });
        m.el = tao('g', { class: m.hoa ? 'tt-moc bong-nho' : 'tt-moc la-nho' });
        m.el.innerHTML = m.hoa ? BONG : LA;
        cho.append(m.el);
        lop.append(cho);
      }
      s.ve = -1;
    }
    svg.insertAdjacentHTML('beforeend', KIM);
    kim = svg.querySelector('.tt-kim');
    L = -1;
  };

  const canDich = () => {
    const y = scrollY + innerHeight * .74;
    if (scrollY >= document.documentElement.scrollHeight - innerHeight - 4) return tong;
    if (!moc.length || y <= moc[0][0]) return 0;
    for (let i = 1; i < moc.length; i++) if (y <= moc[i][0]) { const [a, la] = moc[i - 1], [b, lb] = moc[i]; return la + (lb - la) * (y - a) / (b - a); }
    return tong;
  };

  const ve = () => {
    let dau = null, truoc = null;
    for (const s of doan) {
      const l = Math.min(s.het - s.tu, Math.max(0, L - s.tu));
      const khoa = Math.round(l * 2);
      if (s.ve !== khoa) {
        s.ve = khoa;
        let pts = [];
        if (l > 0) {
          let i = 1;
          pts = [s.pts[0]];
          while (i < s.pts.length && s.dai[i] <= l) pts.push(s.pts[i++]);
          if (i < s.pts.length) { const t = (l - s.dai[i - 1]) / ((s.dai[i] - s.dai[i - 1]) || 1), a = s.pts[i - 1], b = s.pts[i]; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        s.duong = pts;
        const chuoi = pts.length > 1 ? d(pts) : '';
        s.paths.forEach(p => p.setAttribute('d', chuoi));
      }
      // thêu xong cả hình thì lấp chỉ màu
      s.fill?.classList.toggle('hien', L >= (s.xong ?? s.het) - 2);
      for (const m of s.moc || []) m.el?.classList.toggle('moc', l > m.tai + 14);
      if (l > 0 && s.duong?.length > 1) { dau = s.duong.at(-1); truoc = s.duong.at(-2); for (let j = s.duong.length - 3; j >= 0 && Math.hypot(dau[0] - truoc[0], dau[1] - truoc[1]) < 6; j--) truoc = s.duong[j]; }
    }
    if (kim) {
      kim.style.display = dau && L < tong - 1 ? '' : 'none';
      if (dau) kim.setAttribute('transform', `translate(${dau[0].toFixed(1)} ${dau[1].toFixed(1)}) rotate(${(Math.atan2(dau[1] - truoc[1], dau[0] - truoc[0]) * 180 / Math.PI).toFixed(1)}) translate(44 0)`);
    }
  };

  const chay = () => {
    dich = canDich();
    if (L < 0) L = Math.max(0, dich - 500);
    const con = dich - L;
    // kim đuổi theo: gần thì chậm rãi, xa thì nhanh để không tụt lại sau lượt lướt dài
    L = Math.abs(con) < 1.5 ? dich : L + con * .12;
    ve();
    khung = L === dich ? 0 : requestAnimationFrame(chay);
  };
  const hen = () => { khung ||= requestAnimationFrame(chay); };

  let cho = 0;
  const lai = () => {
    clearTimeout(cho);
    cho = setTimeout(() => {
      if (document.documentElement.clientWidth === rong && Math.abs(document.documentElement.scrollHeight - cao) < 6) return;
      dung(); hen();
    }, 220);
  };
  const xem = globalThis.ResizeObserver ? new ResizeObserver(lai) : null;
  const batDau = () => {
    dung(); hen();
    for (const [el] of canhThat) xem?.observe(el);
  };
  addEventListener('scroll', hen, { passive: true });
  addEventListener('resize', lai, { passive: true });
  ctx.on('open', () => setTimeout(batDau, 80));
  if (ctx.opened) batDau();
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    removeEventListener('scroll', hen);
    removeEventListener('resize', lai);
    xem?.disconnect();
    cancelAnimationFrame(khung);
    svg.remove();
    root.classList.remove('tt-co-chi');
  });
}

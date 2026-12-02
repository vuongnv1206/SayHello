// Bút vẽ hoa lá bằng SVG (mẫu đơn, hồng, hải quỳ, hoa nhỏ, lá) để chụp thành ảnh trong art/. Có thêm sắc đỏ son, vàng ngà.
// Số giả ngẫu nhiên có hạt giống nên lần nào vẽ cũng ra cùng một hình. Chạy: node tools/ve-anh.mjs (xem tệp đó).
const f = n => Math.round(n * 10) / 10;
const RAD = Math.PI / 180;

export const ngauNhien = hat => {
  let s = hat % 2147483646 || 1;
  const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  r.khoang = (a, b) => a + r() * (b - a);
  r.chon = ds => ds[Math.floor(r() * ds.length)];
  return r;
};

/* ---------- Bảng sắc độ hoa ---------- */
export const SAC = {
  do: { ngoai: ['#8c0f17', '#d8433c'], trong: ['#74080f', '#c02a2a'], tim: ['#4e0509', '#94141b'], vien: '#ee8a73', gan: '#ffb59a' },
  son: { ngoai: ['#a8261c', '#ee7556'], trong: ['#8f1a14', '#d94c38'], tim: ['#66100d', '#ac2a1f'], vien: '#f7ab8c', gan: '#ffd0b4' },
  ngoc: { ngoai: ['#e5c48a', '#fff4dc'], trong: ['#d2a45e', '#fbe5bb'], tim: ['#a97b35', '#efd093'], vien: '#fffaec', gan: '#b98c48' },
  trang: { ngoai: ['#e9dfd0', '#fffefa'], trong: ['#dcccb2', '#fffaf0'], tim: ['#c9b48e', '#f7ecd6'], vien: '#ffffff', gan: '#bfae92' },
  kem: { ngoai: ['#ecd3b8', '#fff6ea'], trong: ['#dfb996', '#fdebd8'], tim: ['#c8966f', '#f3d6bb'], vien: '#fffaf3', gan: '#c59a78' },
  phan: { ngoai: ['#e4aca6', '#fbe9e4'], trong: ['#d58f8c', '#f6d3cd'], tim: ['#b96c6e', '#ecb6b1'], vien: '#fff4f1', gan: '#bf7f7c' },
  hong: { ngoai: ['#c97779', '#f4cdc8'], trong: ['#b35a61', '#e8aca9'], tim: ['#93404b', '#d4878a'], vien: '#fbe3df', gan: '#9e4c52' },
};
const LA = {
  reu: ['#8ca07a', '#5d7552', '#3f5638'],
  xanh: ['#a3b793', '#748d66', '#516a47'],
  tham: ['#5f7650', '#3c5236', '#253822'],
  bac: ['#b9c6b4', '#8ea08c', '#6c8070'],
  non: ['#bccaa0', '#90a670', '#6b8350'],
  vang: ['#eed089', '#c29a4a', '#8d6a28'],
};

export function defs() {
  let ra = '';
  const lg = (id, c0, c1, x1 = 0, y1 = 1, x2 = 0, y2 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
  for (const [ten, s] of Object.entries(SAC)) {
    ra += lg(`g-${ten}-0`, ...s.ngoai) + lg(`g-${ten}-1`, ...s.trong) + lg(`g-${ten}-2`, ...s.tim);
    ra += `<radialGradient id="r-${ten}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${s.tim[0]}"/><stop offset=".65" stop-color="${s.trong[1]}"/><stop offset="1" stop-color="${s.ngoai[1]}"/></radialGradient>`;
  }
  for (const [ten, [a, b, c]] of Object.entries(LA)) ra += lg(`l-${ten}-a`, b, a, 0, 0, 1, 0) + lg(`l-${ten}-b`, c, b, 0, 0, 1, 0);
  ra += `<radialGradient id="euc" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c6d3c3"/><stop offset=".7" stop-color="#94a893"/><stop offset="1" stop-color="#718672"/></radialGradient>`;
  ra += `<radialGradient id="nhuy" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8f8a4e"/><stop offset="1" stop-color="#3d3b22"/></radialGradient>`;
  ra += `<radialGradient id="vang" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fbe6a8"/><stop offset="1" stop-color="#bd8c35"/></radialGradient>`;
  ra += `<filter id="sd" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="1.6" stdDeviation="2.4" flood-color="#3b2a1c" flood-opacity=".26"/></filter>`;
  ra += `<filter id="sd2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="7" stdDeviation="7" flood-color="#142011" flood-opacity=".34"/></filter>`;
  return `<defs>${ra}</defs>`;
}

const g = (x, y, goc, noi, extra = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(goc)})"${extra}>${noi}</g>`;

/* ---------- Cánh hoa ---------- */
function duongCanh(w, h, n) {
  const j = () => n.khoang(.9, 1.1);
  return `M0 0C${f(-w * .34)} ${f(-h * .06)} ${f(-w * .66 * j())} ${f(-h * .5)} ${f(-w * .5)} ${f(-h * .8 * j())}`
    + `C${f(-w * .4)} ${f(-h * 1.05)} ${f(-w * .13)} ${f(-h * 1.06 * j())} ${f(w * n.khoang(-.06, .06))} ${f(-h * .95)}`
    + `C${f(w * .14)} ${f(-h * 1.07 * j())} ${f(w * .42)} ${f(-h * 1.03)} ${f(w * .51)} ${f(-h * .78 * j())}`
    + `C${f(w * .66 * j())} ${f(-h * .48)} ${f(w * .33)} ${f(-h * .06)} 0 0Z`;
}
function canh(w, h, mau, cap, n, gan = true) {
  const d = duongCanh(w, h, n), s = SAC[mau];
  let ra = `<path d="${d}" fill="url(#g-${mau}-${cap})" stroke="${s.vien}" stroke-width="${f(Math.max(.5, h * .012))}" stroke-opacity=".85"/>`;
  if (gan) for (const k of [-.24, -.08, .09, .25]) ra += `<path d="M0 ${f(-h * .08)}Q${f(w * k * .7)} ${f(-h * .4)} ${f(w * k * 1.15)} ${f(-h * n.khoang(.62, .82))}" fill="none" stroke="${s.gan}" stroke-width="${f(Math.max(.35, h * .006))}" stroke-opacity=".32" stroke-linecap="round"/>`;
  return ra;
}

/* ---------- Hoa hồng vườn: nhiều lớp cánh ôm, lòng cuộn xoáy ---------- */
export function hong(x, y, R, mau = 'phan', n, xoay = 0) {
  let ra = '';
  const lop = [[6, 1, 1.22, 0], [6, .82, 1.18, 0], [5, .64, 1.22, 1], [5, .49, 1.3, 1]];
  lop.forEach(([so, k, rong, cap], i) => {
    const lech = n.khoang(0, 360);
    for (let c = 0; c < so; c++) {
      const h = R * k * n.khoang(.9, 1.06);
      ra += `<g transform="rotate(${f(lech + c * 360 / so + n.khoang(-9, 9))})" filter="url(#sd)">${canh(h * rong, h, mau, cap, n, i < 2)}</g>`;
    }
  });
  ra += `<circle r="${f(R * .36)}" fill="url(#r-${mau})" filter="url(#sd)"/>`;
  const s = SAC[mau];
  let goc = n.khoang(0, 360);
  for (let i = 0; i < 13; i++) {
    const r = R * (.36 - i * .0245), a0 = goc * RAD, quet = n.khoang(150, 215) * RAD, a1 = a0 + quet, am = a0 + quet / 2;
    const P = (a, rr) => `${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`;
    ra += `<path d="M${P(a0, r * .92)}Q${P(a0 + quet * .22, r * 1.28)} ${P(am, r * 1.08)}Q${P(a0 + quet * .8, r * 1.26)} ${P(a1, r * .86)}Q${P(am, r * n.khoang(.42, .62))} ${P(a0, r * .92)}Z" fill="url(#g-${mau}-${i < 6 ? 1 : 2})" stroke="${s.vien}" stroke-width="${f(Math.max(.5, R * .009))}" stroke-opacity=".8" filter="url(#sd)"/>`;
    goc += n.khoang(112, 142);
  }
  ra += `<circle r="${f(R * .045)}" fill="${s.tim[0]}"/>`;
  return g(x, y, xoay, ra);
}

/* ---------- Mẫu đơn nở: cánh xù nhiều tầng, nhuỵ vàng ---------- */
export function mauDon(x, y, R, mau = 'trang', n, xoay = 0) {
  let ra = '';
  [[8, 1, .86, 0], [8, .78, .9, 0], [7, .57, .9, 1], [6, .4, .95, 1]].forEach(([so, k, rong, cap], i) => {
    const lech = n.khoang(0, 360);
    for (let c = 0; c < so; c++) {
      const h = R * k * n.khoang(.86, 1.08);
      ra += `<g transform="rotate(${f(lech + c * 360 / so + n.khoang(-10, 10))})" filter="url(#sd)">${canh(h * rong, h, mau, cap, n)}</g>`;
    }
  });
  for (let i = 0; i < 34; i++) {
    const a = n.khoang(0, 6.3), r = n.khoang(.03, .22) * R;
    ra += `<path d="M0 0Q${f(Math.cos(a + .4) * r * .6)} ${f(Math.sin(a + .4) * r * .6)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}" stroke="#c99a3e" stroke-width="${f(R * .008)}" fill="none"/>`;
    ra += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(R * n.khoang(.014, .028))}" fill="url(#vang)"/>`;
  }
  return g(x, y, xoay, ra);
}

/* ---------- Hải quỳ trắng, nhuỵ sẫm ---------- */
export function haiQuy(x, y, R, mau = 'trang', n, xoay = 0) {
  let ra = '';
  const lech = n.khoang(0, 360);
  for (let c = 0; c < 8; c++) {
    const h = R * (c % 2 ? .9 : 1) * n.khoang(.93, 1.05);
    ra += `<g transform="rotate(${f(lech + c * 45 + (c % 2 ? 0 : 0) + n.khoang(-8, 8))})" filter="url(#sd)">${canh(h * .92, h, mau, 0, n)}</g>`;
  }
  ra += `<circle r="${f(R * .3)}" fill="${SAC[mau].trong[0]}" opacity=".45"/>`;
  ra += `<circle r="${f(R * .19)}" fill="url(#nhuy)"/>`;
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * 6.283 + n.khoang(-.08, .08), r = R * n.khoang(.23, .4);
    ra += `<path d="M${f(Math.cos(a) * R * .15)} ${f(Math.sin(a) * R * .15)}L${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}" stroke="#4a4630" stroke-width="${f(R * .008)}"/><circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(R * .022)}" fill="${i % 3 ? '#3a3722' : '#c9a25e'}"/>`;
  }
  for (let i = 0; i < 14; i++) ra += `<circle cx="${f(n.khoang(-.11, .11) * R)}" cy="${f(n.khoang(-.11, .11) * R)}" r="${f(R * .018)}" fill="#c9b266" opacity=".8"/>`;
  return g(x, y, xoay, ra);
}

/* ---------- Hoa năm cánh nhỏ (mơ, anh đào) ---------- */
export function hoaNho(x, y, R, mau = 'phan', n, xoay = 0) {
  let ra = '';
  const lech = n.khoang(0, 72);
  for (let c = 0; c < 5; c++) ra += `<g transform="rotate(${f(lech + c * 72 + n.khoang(-6, 6))})" filter="url(#sd)">${canh(R * 1.08, R * n.khoang(.9, 1.05), mau, 0, n, false)}</g>`;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283, r = R * n.khoang(.22, .38);
    ra += `<path d="M0 0L${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}" stroke="#b98a3a" stroke-width="${f(R * .025)}"/><circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(R * .06)}" fill="url(#vang)"/>`;
  }
  ra += `<circle r="${f(R * .12)}" fill="#b9a75c"/>`;
  return g(x, y, xoay, ra);
}

export function nu(x, y, goc, R, mau = 'phan', n) {
  const ra = `<path d="M0 ${f(R * .9)}Q${f(R * .12)} ${f(R * .4)} 0 0" stroke="#6d8350" stroke-width="${f(R * .12)}" fill="none"/>`
    + `<g filter="url(#sd)">${canh(R * .9, R, mau, 1, n, false)}<g transform="rotate(-14)">${canh(R * .5, R * .86, mau, 0, n, false)}</g><g transform="rotate(17)">${canh(R * .46, R * .8, mau, 2, n, false)}</g></g>`
    + `<path d="M0 ${f(R * .08)}C${f(-R * .42)} ${f(-R * .1)} ${f(-R * .36)} ${f(-R * .5)} ${f(-R * .2)} ${f(-R * .66)}C${f(-R * .16)} ${f(-R * .35)} 0 ${f(-R * .2)} 0 ${f(R * .08)}C0 ${f(-R * .2)} ${f(R * .18)} ${f(-R * .38)} ${f(R * .24)} ${f(-R * .62)}C${f(R * .4)} ${f(-R * .36)} ${f(R * .38)} ${f(-R * .08)} 0 ${f(R * .08)}Z" fill="url(#l-xanh-a)"/>`;
  return g(x, y, goc, ra);
}

/* ---------- Lá ---------- */
// Lá nhọn: hai nửa khác sắc, gân giữa và gân bên
export function la(x, y, goc, dai, tone = 'reu', n, rong = .34) {
  const w = dai * rong * n.khoang(.9, 1.12), c = n.khoang(-.12, .12) * dai;
  const tren = `M0 0C${f(dai * .2)} ${f(-w * 1.05)} ${f(dai * .66)} ${f(-w * 1.02 + c)} ${f(dai)} ${f(c)}C${f(dai * .66)} ${f(c * .35)} ${f(dai * .3)} ${f(c * .15)} 0 0Z`;
  const duoi = `M0 0C${f(dai * .2)} ${f(w * 1.02)} ${f(dai * .68)} ${f(w * .96 + c)} ${f(dai)} ${f(c)}C${f(dai * .66)} ${f(c * .35)} ${f(dai * .3)} ${f(c * .15)} 0 0Z`;
  let ra = `<path d="${tren}" fill="url(#l-${tone}-a)"/><path d="${duoi}" fill="url(#l-${tone}-b)"/>`;
  const gan = `stroke="#e4eccd" fill="none" stroke-linecap="round"`;
  ra += `<path d="M0 0C${f(dai * .3)} ${f(c * .15)} ${f(dai * .66)} ${f(c * .35)} ${f(dai * .93)} ${f(c * .9)}" ${gan} stroke-width="${f(Math.max(.5, dai * .012))}" stroke-opacity=".5"/>`;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5.4, px = dai * t, py = c * t * t;
    for (const s of [-1, 1]) ra += `<path d="M${f(px)} ${f(py)}Q${f(px + dai * .1)} ${f(py + s * w * .3)} ${f(px + dai * .2)} ${f(py + s * w * (.62 - t * .36))}" ${gan} stroke-width="${f(Math.max(.3, dai * .006))}" stroke-opacity=".28"/>`;
  }
  return g(x, y, goc, ra, ' filter="url(#sd)"');
}

const bez = (a, b, c, t) => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
const huong = (a, b, c, t) => { const p = bez(a, b, c, t), q = bez(a, b, c, Math.min(1.02, t + .02)); return Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; };
const cuong = (a, b, c, day, mau = '#6a7d55') => `<path d="M${a.map(f)}Q${b.map(f)} ${c.map(f)}" fill="none" stroke="${mau}" stroke-width="${f(day)}" stroke-linecap="round"/>`;

// Cành lá kép dọc theo đường cong
export function canhLa(a, b, c, soLa, dai, tone, n, rong = .32) {
  let ra = cuong(a, b, c, dai * .05);
  for (let i = 1; i <= soLa; i++) {
    const t = i / (soLa + .6), [x, y] = bez(a, b, c, t), h = huong(a, b, c, t);
    const d = dai * (1.08 - t * .45) * n.khoang(.85, 1.12);
    ra += la(x, y, h + (i % 2 ? 1 : -1) * n.khoang(36, 62), d, tone, n, rong);
  }
  const [x, y] = c;
  ra += la(x, y, huong(a, b, c, .98), dai * .55, tone, n, rong);
  return ra;
}

// Bạch đàn: từng đôi lá tròn bạc
export function bachDan(a, b, c, soDoi, R, n) {
  let ra = cuong(a, b, c, R * .13, '#7d8f78');
  for (let i = 1; i <= soDoi; i++) {
    const t = i / (soDoi + .3), [x, y] = bez(a, b, c, t), h = huong(a, b, c, t), r = R * (1.1 - t * .55) * n.khoang(.85, 1.1);
    for (const s of [-1, 1]) {
      const g0 = h + s * n.khoang(62, 92);
      ra += g(x, y, g0, `<ellipse cx="${f(r)}" rx="${f(r)}" ry="${f(r * n.khoang(.78, .92))}" fill="url(#euc)" stroke="#dbe5d6" stroke-width="${f(r * .035)}" stroke-opacity=".7"/><path d="M0 0L${f(r * 1.6)} 0" stroke="#e6eee0" stroke-width="${f(r * .05)}" stroke-opacity=".55"/>`, ' filter="url(#sd)"');
    }
  }
  return ra;
}

export function duongXi(a, b, c, so, dai, tone, n) {
  let ra = cuong(a, b, c, dai * .07);
  for (let i = 1; i <= so; i++) {
    const t = i / (so + .5), [x, y] = bez(a, b, c, t), h = huong(a, b, c, t);
    const d = dai * (1.05 - t * .7);
    for (const s of [-1, 1]) ra += la(x, y, h + s * n.khoang(55, 70), d * n.khoang(.9, 1.1), tone, n, .17);
  }
  return ra;
}

// Hoa baby: cành mảnh toả ra, đầu là chùm nụ trắng li ti
export function baby(x, y, goc, dai, n, so = 9) {
  let ra = '';
  for (let i = 0; i < so; i++) {
    const a = (goc + n.khoang(-42, 42)) * RAD, d = dai * n.khoang(.45, 1);
    const ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d;
    const mx = (x + ex) / 2 + n.khoang(-.12, .12) * d, my = (y + ey) / 2 + n.khoang(-.12, .12) * d;
    ra += `<path d="M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}" fill="none" stroke="#93a67c" stroke-width="${f(dai * .008)}"/>`;
    for (let k = 0; k < 5; k++) {
      const bx = ex + n.khoang(-.13, .13) * dai, by = ey + n.khoang(-.13, .13) * dai, r = dai * n.khoang(.018, .036);
      ra += `<path d="M${f(ex)} ${f(ey)}L${f(bx)} ${f(by)}" stroke="#93a67c" stroke-width="${f(dai * .005)}"/><g filter="url(#sd)"><circle cx="${f(bx)}" cy="${f(by)}" r="${f(r)}" fill="#fffdf6"/><circle cx="${f(bx - r * .25)}" cy="${f(by + r * .2)}" r="${f(r * .5)}" fill="#efe6d2"/><circle cx="${f(bx + r * .2)}" cy="${f(by - r * .2)}" r="${f(r * .45)}" fill="#fff"/></g>`;
    }
  }
  return ra;
}

/* ---------- Bó hoa ghép: lá sau, lá trước, hoa lớn, hoa nhỏ, nụ ---------- */
// ds hoa: [loại, x, y, bán kính, màu]
export function veHoa(ds, n) {
  const VE = { hong, mauDon, haiQuy, hoaNho };
  return ds.map(([loai, x, y, r, mau]) => `<g filter="url(#sd2)">${VE[loai](x, y, r, mau, n, n.khoang(-30, 30))}</g>`).join('');
}

// Hoa lá của "Vườn Trắng", vẽ bằng SVG ngay trên máy chủ. Số giả ngẫu nhiên cố định hạt giống nên lần nào
// cổng hoa cũng giống nhau, máy chủ và trình duyệt ra cùng một chuỗi. Không chèn dữ liệu của thiệp vào đây.
// Màu do theme.css quyết (lớp .vt-l0..l3 cho lá, .vt-ht / .vt-hp cho cánh trắng và cánh phấn).

const hatGiong = hat => () => (hat = (hat * 16807) % 2147483647) / 2147483647;
const f = n => Math.round(n * 10) / 10;
const RAD = Math.PI / 180;

// Khung bao của một nhóm hình, để mỗi cụm hoa thành một lớp SVG riêng và lay được độc lập
const khungBao = () => {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  b.them = (x, y, r = 0) => {
    b.x0 = Math.min(b.x0, x - r); b.y0 = Math.min(b.y0, y - r);
    b.x1 = Math.max(b.x1, x + r); b.y1 = Math.max(b.y1, y + r);
  };
  return b;
};

function la(x, y, goc, dai, mau, tre, bao) {
  bao?.them(x, y, 2);
  bao?.them(x + Math.cos(goc * RAD) * dai, y + Math.sin(goc * RAD) * dai, dai * .36);
  const d = `M0 0C${f(dai * .3)} ${f(-dai * .36)} ${f(dai * .75)} ${f(-dai * .3)} ${f(dai)} 0C${f(dai * .75)} ${f(dai * .3)} ${f(dai * .3)} ${f(dai * .36)} 0 0Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${Math.round(goc)})"><g class="vt-la" style="--tre:${tre}s"><path class="vt-l${mau}" d="${d}"/><path class="vt-gan" d="M0 0Q${f(dai * .42)} ${f(-dai * .07)} ${f(dai * .82)} 0"/></g></g>`;
}

// Năm cánh tròn, một vệt đậm ở gốc cánh, nhuỵ vàng và năm hạt phấn
function bong(x, y, r, xoay, tre, mau, bao) {
  bao?.them(x, y, r * 1.22);
  const canh = [0, 72, 144, 216, 288].map(g => `<g transform="rotate(${g})"><ellipse class="vt-h${mau}" cy="${f(-r * .55)}" rx="${f(r * .47)}" ry="${f(r * .62)}"/><ellipse class="vt-ke" cy="${f(-r * .36)}" rx="${f(r * .13)}" ry="${f(r * .3)}"/></g>`).join('');
  const phan = [36, 108, 180, 252, 324].map(g => `<circle class="vt-phan-hoa" cx="${f(Math.sin(g * RAD) * r * .33)}" cy="${f(-Math.cos(g * RAD) * r * .33)}" r="${f(Math.max(.7, r * .065))}"/>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${Math.round(xoay)})"><g class="vt-hoa" style="--tre:${tre}s">${canh}<circle class="vt-nhuy" r="${f(r * .22)}"/>${phan}</g></g>`;
}

// Chùm nụ li ti điểm quanh bông lớn
function chumNu(x, y, ngau, tre, bao) {
  let ra = '';
  for (let i = 0; i < 4; i++) {
    const cx = x + (ngau() - .5) * 24, cy = y + (ngau() - .5) * 24, r = 1.6 + ngau() * 1.8;
    bao?.them(cx, cy, r);
    ra += `<g transform="translate(${f(cx)} ${f(cy)})"><circle class="vt-hoa vt-nu-nho" style="--tre:${tre}s" r="${f(r)}"/></g>`;
  }
  return ra;
}

/* ---------- Cổng hoa ---------- */
// Đường cổng trong khung 360 x 540: chân trái đi lên, vòm nửa tròn, chân phải đi xuống
const CHAN = 356, VOM = Math.PI * 150, TONG = 2 * CHAN + VOM;
function diem(s) {
  if (s < CHAN) return { x: 30, y: 536 - s, huong: -90 };
  if (s < CHAN + VOM) {
    const a = Math.PI + (s - CHAN) / 150;
    return { x: 180 + 150 * Math.cos(a), y: 180 + 150 * Math.sin(a), huong: a / RAD + 90 };
  }
  return { x: 330, y: 180 + (s - CHAN - VOM), huong: 90 };
}
// Lòng cổng dành cho chữ: lá không được đâm sâu vào đây
const trongLong = (x, y) => (y >= 180 ? x > 62 && x < 298 && y < 506 : Math.hypot(x - 180, y - 180) < 116);

function lop(ten, bao, noiDung, goc) {
  const x = bao.x0 - 3, y = bao.y0 - 3, w = bao.x1 - bao.x0 + 6, h = bao.y1 - bao.y0 + 6;
  const style = `left:${f(x / 3.6)}%;top:${f(y / 5.4)}%;width:${f(w / 3.6)}%;height:${f(h / 5.4)}%;transform-origin:${f((goc[0] - x) / w * 100)}% ${f((goc[1] - y) / h * 100)}%`;
  return `<svg class="vt-lop vt-lop-${ten}" style="${style}" viewBox="${f(x)} ${f(y)} ${f(w)} ${f(h)}" aria-hidden="true">${noiDung}</svg>`;
}

function veCong() {
  const ngau = hatGiong(7);
  let tanLa = '', hoa = '';
  for (let s = 4; s < TONG; s += 9) {
    const p = diem(s);
    const cao = 1 - Math.min(1, Math.max(0, (p.y - 30) / 506));
    const tre = ((1 - cao) * .38).toFixed(2);
    const ben = ngau() > .5 ? 1 : -1;
    if (p.y < 470 || ngau() > .45) {
      const x = p.x + (ngau() - .5) * 12, y = p.y + (ngau() - .5) * 12, lech = 30 + ngau() * 55;
      let goc = p.huong + ben * lech, dai = 14 + ngau() * 17 + cao * 8;
      const dam = () => trongLong(x + Math.cos(goc * RAD) * dai, y + Math.sin(goc * RAD) * dai);
      if (dam()) goc = p.huong - ben * lech;
      if (dam()) dai *= .62;
      tanLa += la(x, y, goc, dai, Math.floor(ngau() * 4), tre);
    }
    if (ngau() > .74 && (p.y < 330 || ngau() > .6)) {
      const x = p.x + (ngau() - .5) * 20, y = p.y + (ngau() - .5) * 20, r = 9 + ngau() * 8 + cao * 5;
      if (ngau() > .55) hoa += chumNu(x, y, ngau, tre);
      hoa += bong(x, y, r, ngau() * 70, tre, ngau() > .76 ? 'p' : 't');
    }
  }
  const nen = `<svg class="vt-nen" viewBox="0 0 360 540" aria-hidden="true"><path class="vt-vom" d="M30 536V180A150 150 0 0 1 330 180V536"/>${tanLa}${hoa}</svg>`;

  // Cụm hoa lớn ở vai trái và chân phải cho bố cục lệch, bớt đối xứng; một khóm nhỏ giữ chân trái
  const cum = (ten, ds, goc) => {
    const bao = khungBao();
    let l = '', h = '';
    for (const [x, y, r, mau] of ds) {
      for (let i = 0; i < 5; i++) l += la(x, y, i * 72 + ngau() * 30, r * 1.95, i % 4, .16, bao);
      h += chumNu(x + r * .7, y + r * .7, ngau, .2, bao) + bong(x, y, r, ngau() * 70, .22, mau, bao);
    }
    return lop(ten, bao, l + h, goc);
  };
  // Cành nhỏ buông hoặc vươn ra ngoài cổng
  const canh = (ten, [a, b, c], soLa, hoaCuoi) => {
    const bao = khungBao();
    const tai = t => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t ** 2 * c[k]);
    let ra = `<path class="vt-cuong" d="M${a}Q${b} ${c}"/>`;
    bao.them(...a, 3); bao.them(...c, 3);
    for (let i = 1; i <= soLa; i++) {
      const t = i / (soLa + .4), [x, y] = tai(t), [nx, ny] = tai(Math.min(1, t + .05));
      const huong = Math.atan2(ny - y, nx - x) / RAD;
      ra += la(x, y, huong + (i % 2 ? 52 : -52), 23 - t * 9, i % 4, .1, bao);
    }
    for (const [t, r, mau] of hoaCuoi) ra += bong(...tai(t), r, ngau() * 70, .26, mau, bao);
    return lop(ten, bao, ra, a);
  };

  return nen
    + canh('rem', [[308, 96], [366, 130], [346, 244]], 9, [[.98, 9, 't'], [.58, 7, 'p']])
    + canh('vuon', [[30, 372], [2, 346], [8, 280]], 7, [[.97, 8, 't']])
    + canh('dinh', [[214, 36], [250, 4], [292, 20]], 6, [[.06, 13, 't'], [.72, 7, 'p']])
    + cum('chan', [[36, 500, 17, 't'], [62, 523, 11, 'p']], [34, 528])
    + cum('vai', [[62, 82, 27, 't'], [99, 54, 18, 'p'], [37, 126, 17, 't']], [62, 82])
    + cum('goc', [[318, 448, 26, 't'], [290, 494, 18, 't'], [337, 398, 14, 'p']], [322, 460]);
}
export const CONG_HOA = veCong();

/* ---------- Nhánh lá ngăn các phần ---------- */
function veNhanh() {
  let ra = '<path class="vt-cuong" d="M6 20Q95 5 184 20"/>';
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue;
    const x = 20 + i * 18, y = 20 - Math.sin((i + .4) / 8.8 * Math.PI) * 7.4;
    const xuoi = i < 4 ? -1 : 1, len = i % 2 ? -1 : 1;
    ra += la(x + (xuoi < 0 ? 8 : -2), y, (xuoi < 0 ? 180 : 0) - len * xuoi * -34, 19, i % 3, 0);
  }
  ra += bong(95, 14, 9.5, 12, 0, 'p');
  return `<svg class="vt-nhanh vt-troi" viewBox="0 0 190 34" aria-hidden="true">${ra}</svg>`;
}
export const NHANH = veNhanh();

/* ---------- Chùm hoa cài ở mép khung ảnh bầu dục ---------- */
function veCai() {
  const ngau = hatGiong(23);
  let l = '';
  const tai = t => [0, 1].map(k => (1 - t) ** 2 * [14, 156][k] + 2 * (1 - t) * t * [8, 20][k] + t ** 2 * [150, 12][k]);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, [x, y] = tai(t), [nx, ny] = tai(Math.min(1.04, t + .04));
    const huong = Math.atan2(ny - y, nx - x) / RAD;
    l += la(x, y, huong + (i % 2 ? 48 : -48), 18 + Math.sin(t * Math.PI) * 15, i % 4, 0);
  }
  for (const g of [12, 100, 150, 215, 285, 330]) l += la(47, 55, g, 38 + ngau() * 8, g % 4, 0);
  const h = chumNu(78, 62, ngau, 0) + chumNu(30, 98, ngau, 0) + chumNu(112, 24, ngau, 0)
    + bong(47, 55, 23, 8, 0, 't') + bong(86, 29, 14, 40, 0, 'p') + bong(25, 91, 12, 20, 0, 'p') + bong(124, 15, 7, 0, 0, 't');
  return `<svg class="vt-cai" viewBox="-8 -12 180 180" aria-hidden="true"><path class="vt-cuong" d="M14 156Q8 20 150 12"/>${l}${h}</svg>`;
}
export const CAI_HOA = veCai();

/* ---------- Dây lá treo thẻ giờ lễ ---------- */
function veDay() {
  const ngau = hatGiong(41);
  let l = '', h = '';
  for (let x = 12; x < 1190; x += 17) {
    const len = ngau() > .5 ? 1 : -1;
    l += la(x, 20 + (ngau() - .5) * 4, len * (22 + ngau() * 42) + (ngau() > .5 ? 180 : 0), 11 + ngau() * 10, Math.floor(ngau() * 4), 0);
    if (ngau() > .84) h += bong(x, 20 + (ngau() - .5) * 8, 5 + ngau() * 4, ngau() * 70, 0, ngau() > .7 ? 'p' : 't');
  }
  return `<svg class="vt-day-la" viewBox="0 0 1200 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="vt-cuong" d="M0 20H1200"/>${l}${h}</svg>`;
}
export const DAY_LA = veDay();

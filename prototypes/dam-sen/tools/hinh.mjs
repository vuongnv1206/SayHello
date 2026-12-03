// Bút vẽ SVG cho Đầm Sen Trăng: trời đêm, trăng, bờ xa, mặt đầm, lá sen có gân và giọt nước, liễu rủ, góc thếp vàng.
// Số giả ngẫu nhiên có hạt giống nên lần nào vẽ cũng ra cùng một hình.
export const f = n => Math.round(n * 10) / 10;
const TAU = Math.PI * 2;
export const ngauNhien = hat => {
  let s = hat % 2147483646 || 1;
  const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  r.k = (a, b) => a + r() * (b - a);
  r.chon = ds => ds[Math.floor(r() * ds.length)];
  for (let i = 0; i < 5; i++) r();
  return r;
};
export const svg = (w, h, noi, def = '') => [w, h, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${def}</defs>${noi}</svg>`];
const dung = ds => ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const doc = (id, ds, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${dung(ds)}</linearGradient>`;
const toa = (id, ds, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${dung(ds)}</radialGradient>`;
const mo = (id, d) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
export const VANG = [[0, '#fff3c4'], [.22, '#e9c470'], [.46, '#a8742c'], [.64, '#f8dd94'], [.82, '#c08f3e'], [1, '#fbeab0']];

/* ---------- Trời đêm chàm ---------- */
export function troi() {
  const n = ngauNhien(7), W = 1400, H = 1400;
  const def = doc('t', [[0, '#0a0823'], [.3, '#171142'], [.56, '#2e1c62'], [.8, '#5a2e74'], [1, '#8d467c']]) + mo('m60', 60) + mo('m24', 24) + mo('m3', 3)
    + toa('s', [[0, '#fff9e6', 1], [.35, '#ffe7b0', .5], [1, '#ffe7b0', 0]]);
  let ra = `<rect width="${W}" height="${H}" fill="url(#t)"/>`;
  for (let i = 0; i < 26; i++) ra += `<ellipse cx="${f(n.k(0, W))}" cy="${f(n.k(40, H * .75))}" rx="${f(n.k(90, 330))}" ry="${f(n.k(24, 90))}" fill="${n.chon(['#4b2f8f', '#7a3d8e', '#26307a', '#9a4a86'])}" opacity="${f(n.k(.1, .3) * 10) / 10}" filter="url(#m60)" transform="rotate(${f(n.k(-18, 18))} 700 600)"/>`;
  for (let i = 0; i < 620; i++) {
    const x = n.k(0, W), y = Math.pow(n(), 1.5) * H * .86, r = n.k(.5, 1.7);
    ra += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${n.chon(['#fff', '#fff', '#ffe9bd', '#d8d4ff', '#ffd1e4'])}" opacity="${n.k(.25, .95).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 14; i++) {
    const x = n.k(0, W), y = n.k(0, H * .7), r = n.k(4, 9);
    ra += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#s)" opacity=".7"/><path d="M${f(x - r * 1.5)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - r * 1.5)}Q${f(x)} ${f(y)} ${f(x + r * 1.5)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + r * 1.5)}Q${f(x)} ${f(y)} ${f(x - r * 1.5)} ${f(y)}Z" fill="#fff6dc" opacity=".85"/>`;
  }
  return svg(W, H, ra, def);
}

/* ---------- Trăng lớn ---------- */
export function trang() {
  const n = ngauNhien(19), S = 1000, c = 500, R = 470;
  const def = toa('t', [[0, '#fffdf3'], [.55, '#fdefc9'], [.84, '#f4d591'], [.97, '#e7b96f'], [1, '#f9dfa4']], .4, .36, .66)
    + mo('m5', 5) + mo('m16', 16) + mo('m40', 40) + `<clipPath id="k"><circle cx="${c}" cy="${c}" r="${R}"/></clipPath>`
    + `<filter id="da" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .43  0 0 0 0 .30  1.7 0 0 0 -.72"/></filter>`
    + toa('v', [[.62, '#b0704a', 0], [1, '#b0704a', .34]]);
  let ra = `<g clip-path="url(#k)"><rect width="${S}" height="${S}" fill="url(#t)"/><rect width="${S}" height="${S}" filter="url(#da)" opacity=".66"/>`;
  for (const [x, y, rx, ry, a] of [[360, 330, 150, 105, .24], [515, 250, 110, 80, .18], [610, 430, 130, 140, .2], [300, 560, 90, 130, .17], [470, 650, 150, 85, .13], [700, 620, 90, 70, .16]]) ra += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c08b58" opacity="${a}" filter="url(#m40)"/>`;
  for (let i = 0; i < 70; i++) {
    const a = n.k(0, TAU), d = Math.sqrt(n()) * R * .94, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, r = Math.pow(n(), 2.4) * 30 + 4;
    ra += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#b9854f" opacity=".10" filter="url(#m5)"/><path d="M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y - r)}" stroke="#9a6a3e" stroke-width="${f(r * .12)}" fill="none" opacity=".12" filter="url(#m5)"/><path d="M${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + r)}" stroke="#fffcec" stroke-width="${f(r * .14)}" fill="none" opacity=".35" filter="url(#m5)"/>`;
  }
  ra += `<rect width="${S}" height="${S}" fill="url(#v)"/></g>`;
  ra += `<circle cx="${c}" cy="${c}" r="${R - 3}" fill="none" stroke="#fff3cf" stroke-width="5" opacity=".8" filter="url(#m5)"/>`;
  return svg(S, S, ra, def);
}

/* ---------- Bờ xa: núi lam tím, liễu, sương, lá sen nhỏ ---------- */
export function bo() {
  const n = ngauNhien(31), W = 1800, H = 300, chan = 262;
  const def = doc('n1', [[0, '#6c428a'], [1, '#8a4c82']]) + doc('n2', [[0, '#382465'], [1, '#573174']]) + doc('n3', [[0, '#1a1442'], [1, '#2c1b54']]) + mo('m14', 14) + mo('m2', 1.4);
  const day = (y0, bien, buoc) => { let d = `M0 ${chan}L0 ${f(y0)}`; for (let x = 0; x < W; x += buoc) { const gan = Math.abs((x + buoc / 2) / W - .5) * 2; d += `Q${f(x + buoc * n.k(.25, .55))} ${f(y0 - bien * n.k(.35, 1) * (.35 + gan))} ${x + buoc} ${f(y0 - bien * n.k(-.1, .45) * (.3 + gan))}`; } return d + `L${W} ${chan}Z`; };
  let ra = `<path d="${day(220, 130, 230)}" fill="url(#n1)" opacity=".8"/>`;
  ra += `<ellipse cx="900" cy="222" rx="900" ry="24" fill="#c97ea6" opacity=".45" filter="url(#m14)"/>`;
  ra += `<path d="${day(240, 82, 180)}" fill="url(#n2)"/>`;
  ra += `<ellipse cx="520" cy="244" rx="520" ry="14" fill="#b273ab" opacity=".45" filter="url(#m14)"/><ellipse cx="1360" cy="250" rx="480" ry="12" fill="#b273ab" opacity=".4" filter="url(#m14)"/>`;
  let cay = '';
  for (let x = -20; x < W + 20; x += n.k(15, 32)) {
    const gan = Math.pow(Math.abs(x / W - .5) * 2, 1.6), r = 6 + gan * 38 * n.k(.5, 1.2);
    cay += `<ellipse cx="${f(x)}" cy="${f(chan - r * .5)}" rx="${f(r * n.k(.8, 1.3))}" ry="${f(r)}" fill="url(#n3)"/>`;
    if (gan > .3 && n() > .5) for (let k = 0; k < 9; k++) { const dx = n.k(-r, r); cay += `<path d="M${f(x + dx * .4)} ${f(chan - r * 1.4)}q${f(dx)} ${f(n.k(2, 14))} ${f(dx * 1.25)} ${f(r * n.k(.9, 1.4))}" stroke="#221849" stroke-width="2" fill="none"/>`; }
  }
  ra += cay + `<rect y="${chan - 5}" width="${W}" height="9" fill="#1b1443"/>`;
  for (let i = 0; i < 46; i++) ra += `<circle cx="${f(n.k(0, W))}" cy="${f(n.k(214, 256))}" r="${f(n.k(1, 2.2))}" fill="#ffe3a0" opacity="${n.k(.4, 1).toFixed(2)}"/>`;
  ra += `<rect y="${chan + 3}" width="${W}" height="3" fill="#f0b8c8" opacity=".35" filter="url(#m2)"/>`;
  return svg(W, H, ra, def);
}

/* ---------- Mặt đầm ---------- */
export function nuoc() {
  const n = ngauNhien(43), W = 1400, H = 1100;
  const def = doc('n', [[0, '#7d447e'], [.045, '#4c2e70'], [.2, '#271b55'], [.55, '#141038'], [1, '#08071d']]) + mo('m3', 2.6) + mo('m30', 34)
    + doc('lx', [[0, '#2f5b5c'], [1, '#0f2a35']]);
  let ra = `<rect width="${W}" height="${H}" fill="url(#n)"/><ellipse cx="700" cy="70" rx="250" ry="130" fill="#e7a98f" opacity=".3" filter="url(#m30)"/>`;
  for (let i = 0; i < 520; i++) {
    const t = Math.pow(n(), 1.25), y = 6 + t * H, dai = n.k(12, 50) * (.5 + t * 2.4), x = n.k(-60, W);
    ra += `<path d="M${f(x)} ${f(y)}q${f(dai / 2)} ${f(-1 - t * 5)} ${f(dai)} 0q${f(-dai / 2)} ${f(1 + t * 1.4)} ${f(-dai)} 0Z" fill="${n.chon(['#9d78d6', '#6a5ab8', '#d487b8', '#55489a', '#050418', '#050418'])}" opacity="${n.k(.14, .55).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 170; i++) {
    const t = Math.pow(n(), 1.1), y = 4 + t * H * .8, rong = 30 + t * 170, x = 700 + (n() - .5) * rong * 2.1, dai = n.k(14, 64) * (.6 + t);
    ra += `<path d="M${f(x - dai / 2)} ${f(y)}q${f(dai / 2)} ${f(-2 - t * 3.4)} ${f(dai)} 0q${f(-dai / 2)} ${f(2 + t * 2.4)} ${f(-dai)} 0Z" fill="${n.chon(['#ffe9b4', '#f8c987', '#fff6da', '#f0a9b4'])}" opacity="${(n.k(.25, .85) * (1 - t * .65)).toFixed(2)}" filter="url(#m3)"/>`;
  }
  /* lá sen nhỏ dần về chân trời, dạt hai bên */
  const la = [];
  for (let i = 0; i < 80; i++) { const t = Math.pow(n(), 1.7), y = 14 + t * 560, x = n() < .5 ? n.k(-40, 520 - t * 380) : n.k(880 + t * 380, W + 40); la.push([x, y, 9 + t * 80]); }
  la.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => {
    const a = n.k(0, TAU), ry = r * .3;
    ra += `<ellipse cx="${f(x)}" cy="${f(y + ry * .5)}" rx="${f(r * 1.05)}" ry="${f(ry)}" fill="#04030f" opacity=".5"/>`;
    ra += `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * ry)}A${f(r)} ${f(ry)} 0 1 1 ${f(x + Math.cos(a - .34) * r)} ${f(y + Math.sin(a - .34) * ry)}Z" fill="url(#lx)" stroke="#8b86c4" stroke-opacity=".45" stroke-width="1.2"/>`;
    for (let k = 0; k < 8; k++) { const g = a + .3 + k * .72; ra += `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(g) * r * .86)} ${f(y + Math.sin(g) * ry * .86)}" stroke="#8fc0ae" stroke-opacity=".26" stroke-width="1"/>`; }
    if (n() > .8) ra += `<path d="M${f(x + r * .3)} ${f(y - 2)}q${f(-r * .3)} ${f(-r * .35)} ${f(0)} ${f(-r * .8)}q${f(r * .3)} ${f(r * .45)} 0 ${f(r * .8)}Z" fill="#e57fa8"/>`;
  });
  return svg(W, H, ra, def);
}

/* ---------- Lá sen ---------- */
function vienLa(n, R, song = .045, khia = true) {
  const so = 120, p = [], pha = n.k(0, 6), pha2 = n.k(0, 6);
  for (let i = 0; i <= so; i++) {
    const a = i / so * TAU;
    let r = R * (1 + song * Math.sin(a * 9 + pha) * .6 + song * .7 * Math.sin(a * 4 + pha2) + n.k(-.006, .006));
    if (khia) { const d = Math.abs(Math.atan2(Math.sin(a - 4.2), Math.cos(a - 4.2))); if (d < .17) r *= .34 + .66 * Math.pow(d / .17, .55); }
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return p;
}
const duong = p => `M${p.map(q => `${f(q[0])} ${f(q[1])}`).join('L')}Z`;
function ganLa(n, p, tam, sang) {
  let ra = '';
  const so = 21;
  for (let i = 0; i < so; i++) {
    const q = p[Math.floor((i + .5) / so * 120)], lech = n.k(-.09, .09);
    const mx = (tam[0] + q[0]) / 2 + (q[1] - tam[1]) * lech, my = (tam[1] + q[1]) / 2 - (q[0] - tam[0]) * lech;
    const e = [tam[0] + (q[0] - tam[0]) * .95, tam[1] + (q[1] - tam[1]) * .95];
    ra += `<path d="M${f(tam[0] - 4)} ${f(tam[1])}Q${f(mx)} ${f(my)} ${f(e[0])} ${f(e[1])}Q${f(mx + 3)} ${f(my + 3)} ${f(tam[0] + 4)} ${f(tam[1] + 2)}Z" fill="${sang}" opacity=".5"/>`;
    ra += `<path d="M${f(tam[0])} ${f(tam[1] + 5)}Q${f(mx)} ${f(my + 6)} ${f(e[0])} ${f(e[1] + 4)}" stroke="#04141a" stroke-width="3" fill="none" opacity=".32"/>`;
    for (const t of [.42, .62, .8]) for (const s of [-1, 1]) {
      const bx = (1 - t) ** 2 * tam[0] + 2 * (1 - t) * t * mx + t * t * e[0], by = (1 - t) ** 2 * tam[1] + 2 * (1 - t) * t * my + t * t * e[1];
      const g = Math.atan2(e[1] - by, e[0] - bx) + s * .55, d = Math.hypot(q[0], q[1]) * (1 - t) * .55;
      ra += `<path d="M${f(bx)} ${f(by)}q${f(Math.cos(g) * d * .6)} ${f(Math.sin(g) * d * .6)} ${f(Math.cos(g - s * .2) * d)} ${f(Math.sin(g - s * .2) * d)}" stroke="${sang}" stroke-width="${f(2.2 - t * 1.4)}" fill="none" opacity=".34"/>`;
    }
  }
  return ra;
}
/* giọt nước: bóng đổ, thân trong, quầng sáng đáy, đốm chói */
export const giot = (x, y, r, dep = .8) => `<ellipse cx="${f(x + r * .35)}" cy="${f(y + r * .55 * dep)}" rx="${f(r * 1.08)}" ry="${f(r * dep)}" fill="#02121a" opacity=".5" filter="url(#m3)"/>`
  + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * dep)}" fill="url(#gn)" stroke="#d9f1ff" stroke-opacity=".35" stroke-width="1"/>`
  + `<path d="M${f(x - r * .1)} ${f(y + r * .72 * dep)}Q${f(x + r * .72)} ${f(y + r * .62 * dep)} ${f(x + r * .78)} ${f(y - r * .02)}Q${f(x + r * .5)} ${f(y + r * .42 * dep)} ${f(x - r * .1)} ${f(y + r * .72 * dep)}Z" fill="#eafff2" opacity=".85"/>`
  + `<ellipse cx="${f(x - r * .36)}" cy="${f(y - r * .38 * dep)}" rx="${f(r * .24)}" ry="${f(r * .17)}" fill="#fff" transform="rotate(-30 ${f(x - r * .36)} ${f(y - r * .38 * dep)})"/>`;
const DEF_LA = doc('la', [[0, '#5a9183'], [.42, '#25605a'], [1, '#0b2c34']], .7, 1) + toa('lg', [[0, '#a9cf9c', .75], [.5, '#4f8a72', .15], [1, '#4f8a72', 0]])
  + toa('lv', [[.7, '#0a1f2c', 0], [1, '#050f1e', .6]]) + doc('lu', [[0, '#3d7268'], [.5, '#163f43'], [1, '#08202b']])
  + toa('gn', [[0, '#bfe6e2', .12], [.62, '#8fd0cc', .25], [1, '#e9fbff', .8]], .42, .38, .62)
  + doc('cg', [[0, '#477a55'], [.5, '#6f9c68'], [1, '#1d3d35']], 1, 0) + mo('m3', 2.4) + mo('m18', 18);

/* Lá nổi trên mặt nước, nhìn nghiêng */
export function laNoi(hat, xoay = 0, dep = .4) {
  const n = ngauNhien(hat), R = 440, p = vienLa(n, R), tam = [18, -12], H = Math.round(1000 * dep + 90);
  let la = `<path d="${duong(p)}" fill="url(#la)"/><path d="${duong(p)}" fill="url(#lg)"/>` + ganLa(n, p, tam, '#b4d9a4') + `<path d="${duong(p)}" fill="url(#lv)"/>`;
  for (let i = 0; i < 520; i++) { const a = n.k(0, TAU), d = Math.sqrt(n()) * R * .9; la += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(n.k(1, 3.4))}" fill="${n() > .5 ? '#cdeacb' : '#031a20'}" opacity=".22"/>`; }
  const cy = H / 2 - 14;
  const P = q => { const c = Math.cos(xoay), s = Math.sin(xoay); return [500 + q[0] * c - q[1] * s, cy + (q[0] * s + q[1] * c) * dep]; };
  const vien = p.map(P);
  let ra = `<ellipse cx="510" cy="${f(cy + 34)}" rx="460" ry="${f(R * dep)}" fill="#02020e" opacity=".6" filter="url(#m18)"/>`;
  ra += `<path d="${duong(vien.map(q => [q[0], q[1] + 13]))}" fill="#071b24"/>`;
  ra += `<g transform="translate(500 ${f(cy)}) scale(1 ${dep}) rotate(${f(xoay * 57.3)})">${la}</g>`;
  ra += `<path d="${duong(vien)}" fill="none" stroke="#8fc2ad" stroke-width="5" opacity=".6"/>`;
  ra += `<path d="M${vien.slice(62, 112).map(q => `${f(q[0])} ${f(q[1])}`).join('L')}" fill="none" stroke="#e4d3ff" stroke-width="3" opacity=".85"/>`;
  ra += `<path d="M${vien.slice(8, 52).map(q => `${f(q[0])} ${f(q[1] + 3)}`).join('L')}" fill="none" stroke="#e9c36e" stroke-width="2.4" opacity=".65"/>`;
  for (const [a, d, r] of [[.9, .62, 25], [1.25, .5, 12], [2.6, .68, 17], [2.9, .6, 8], [5.5, .55, 14], [.3, .74, 9], [1.9, .35, 7]]) { const q = P([Math.cos(a - xoay) * R * d, Math.sin(a - xoay) * R * d]); ra += giot(q[0], q[1], r, .72); }
  return svg(1000, H, ra, DEF_LA);
}

/* Lá đứng hình chén, có cuống */
export function laDung(hat, nghieng = 0) {
  const n = ngauNhien(hat), R = 350, p = vienLa(n, R, .075, false), dep = .52, cx = 400, cy = 330;
  const m = p.map(q => [cx + q[0], cy + q[1] * dep + (q[1] < 0 ? q[1] * .06 : 0) - Math.pow(Math.abs(q[0]) / R, 3) * 42]);
  const duoi = m.slice(0, 61);
  const day = `M${f(duoi[0][0])} ${f(duoi[0][1])}L${duoi.map(q => `${f(q[0])} ${f(q[1])}`).join('L')}C${cx - R * .86} ${cy + 130} ${cx - 90} ${cy + 218} ${cx} ${cy + 226}C${cx + 90} ${cy + 218} ${cx + R * .86} ${cy + 130} ${f(duoi[0][0])} ${f(duoi[0][1])}Z`;
  let ra = `<path d="M${cx - 12} ${cy + 200}C${cx - 6} ${cy + 380} ${cx - 60} ${cy + 520} ${cx - 30} 1000L${cx + 2} 1000C${cx - 26} ${cy + 520} ${cx + 26} ${cy + 380} ${cx + 14} ${cy + 200}Z" fill="url(#cg)"/>`;
  for (let i = 0; i < 46; i++) ra += `<circle cx="${f(cx - 24 + n.k(-12, 16))}" cy="${f(n.k(cy + 250, 990))}" r="${f(n.k(1.2, 2.8))}" fill="#0d2820" opacity=".8"/>`;
  ra += `<path d="${day}" fill="url(#lu)"/>`;
  for (let i = 1; i < 14; i++) { const q = duoi[Math.floor(i / 14 * 60)]; ra += `<path d="M${cx} ${cy + 224}Q${f(cx + (q[0] - cx) * .78)} ${f(cy + 190)} ${f(q[0])} ${f(q[1] + 4)}" stroke="#8ec2a0" stroke-width="2.6" fill="none" opacity=".34"/>`; }
  const trong = duong(m), tam = [cx + 6, cy + 20];
  const pm = m.map(q => [q[0] - tam[0], q[1] - tam[1]]);
  ra += `<path d="${trong}" fill="url(#la)"/><path d="${trong}" fill="url(#lg)"/><g transform="translate(${tam[0]} ${tam[1]})">${ganLa(n, pm, [0, 0], '#c0e0a8')}</g><path d="${trong}" fill="url(#lv)"/>`;
  ra += `<ellipse cx="${tam[0]}" cy="${tam[1]}" rx="54" ry="24" fill="#03161c" opacity=".45" filter="url(#m18)"/>`;
  ra += `<path d="${trong}" fill="none" stroke="#93c8ac" stroke-width="5" opacity=".75"/><path d="M${m.slice(62, 112).map(q => `${f(q[0])} ${f(q[1])}`).join('L')}" fill="none" stroke="#e7d6ff" stroke-width="3.4" opacity=".9"/><path d="M${m.slice(6, 56).map(q => `${f(q[0])} ${f(q[1] + 4)}`).join('L')}" fill="none" stroke="#ecc873" stroke-width="3" opacity=".7"/>`;
  ra += giot(tam[0] - 12, tam[1] + 6, 34, .62) + giot(tam[0] + 40, tam[1] + 22, 15, .65) + giot(cx - 190, cy - 20, 14, .65) + giot(cx + 170, cy + 66, 19, .65) + giot(cx + 214, cy + 40, 8, .7) + giot(cx - 120, cy + 100, 10, .7);
  return svg(800, 1000, `<g transform="rotate(${nghieng} 400 900)">${ra}</g>`, DEF_LA);
}

/* ---------- Cành liễu rủ, lá điểm vàng ---------- */
export function lieu() {
  const n = ngauNhien(59);
  let ra = '';
  for (let i = 0; i < 17; i++) {
    const x0 = n.k(-60, 300), y0 = n.k(-70, 10), x1 = x0 + n.k(30, 210), y1 = n.k(230, 880) * (1 - i % 3 * .12), cx = x0 + n.k(90, 230), cy = y0 + n.k(10, 180);
    ra += `<path d="M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#5d7a6c" stroke-width="2.4" fill="none"/>`;
    for (let t = .08; t < 1; t += .026) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const s = n() > .5 ? 1 : -1, d = n.k(22, 40) * (1.1 - t * .45);
      ra += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(90 + s * n.k(14, 46))})" d="M0 0Q${f(d * .45)} ${f(-d * .17)} ${f(d)} 0Q${f(d * .45)} ${f(d * .17)} 0 0Z" fill="url(#${n.chon(['l1', 'l1', 'l2', 'l2', 'l3'])})"/>`;
    }
    ra += `<circle cx="${f(x1)}" cy="${f(y1 + 8)}" r="3.6" fill="#ffe7a6"/><circle cx="${f(x1)}" cy="${f(y1 + 8)}" r="11" fill="#ffd77a" opacity=".22"/>`;
  }
  return svg(560, 900, ra, doc('l1', [[0, '#1f4a4c'], [1, '#6d9d85']], 1, 0) + doc('l2', [[0, '#16323f'], [1, '#3f7070']], 1, 0) + doc('l3', [[0, '#8f6c34'], [1, '#f2d287']], 1, 0));
}

/* ---------- Góc khung thếp vàng: chỉ đôi, mây cuộn, búp sen chầu góc ---------- */
export function goc() {
  const def = doc('v', VANG, 1, 1) + doc('h', [[0, '#ffe3ec'], [.5, '#ee86ab'], [1, '#a82f62']]) + `<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="4" stdDeviation="3.4" flood-color="#05031a" flood-opacity=".65"/></filter>`;
  const net = (d, w) => `<path d="${d}" fill="none" stroke="url(#v)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let nua = '';
  nua += net('M22 590V62Q22 22 62 22', 9) + net('M42 520V86Q42 66 56 56', 3.4);
  nua += net('M44 160C46 220 118 232 122 186C125 156 88 148 82 172C78 190 98 197 104 184', 6);
  nua += net('M42 250C92 262 96 318 66 326C46 330 38 306 54 298', 5) + net('M60 120C100 128 150 104 150 70', 4.4);
  nua += net('M42 370C70 384 70 420 52 426', 3.6);
  for (let i = 0; i < 9; i++) nua += `<circle cx="${42 + (i % 2) * 2}" cy="${446 + i * 16}" r="${f(5.4 - i * .45)}" fill="url(#v)"/>`;
  for (const [x, y, a, d] of [[66, 196, 62, 54], [94, 238, 20, 40], [58, 344, 78, 40]]) nua += `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q${d * .4} ${-d * .34} ${d} 0Q${d * .4} ${d * .34} 0 0Z" fill="url(#v)"/>`;
  const canh = (a, d, r) => `<path transform="rotate(${a})" d="M0 0C${-r} ${-d * .28} ${-r * .9} ${-d * .72} 0 ${-d}C${r * .9} ${-d * .72} ${r} ${-d * .28} 0 0Z" fill="url(#h)" stroke="url(#v)" stroke-width="3.4"/>`;
  const sen = `<g transform="translate(70 70) rotate(135)">${canh(-72, 62, 24)}${canh(72, 62, 24)}${canh(-40, 80, 28)}${canh(40, 80, 28)}${canh(0, 96, 30)}${canh(-18, 62, 20)}${canh(18, 62, 20)}</g>`;
  const ra = `<g filter="url(#b)">${nua}<g transform="matrix(0 1 1 0 0 0)">${nua}</g>${sen}<circle cx="68" cy="68" r="15" fill="url(#v)"/><circle cx="64" cy="64" r="5" fill="#fff8da"/></g>`;
  return svg(600, 600, ra, def);
}

/* ---------- Một cánh sen rơi ---------- */
export function canhRoi() {
  const def = doc('c', [[0, '#fff3ea'], [.5, '#f7a8c2'], [1, '#c23a6e']], .25, 1);
  let ra = `<path d="M70 4C74 30 112 62 108 104C104 138 82 156 62 158C36 154 12 132 14 98C18 62 56 38 70 4Z" fill="url(#c)" stroke="#ffe3c0" stroke-width="2.4"/><path d="M70 6C58 40 30 66 28 102C28 128 44 148 62 156C36 154 12 132 14 98C18 62 56 38 70 4Z" fill="#8e2457" opacity=".28"/>`;
  for (const k of [-30, -17, -6, 6, 17, 30]) ra += `<path d="M60 152Q${60 + k * 1.7} 92 ${60 + k * .22} 18" stroke="#a82b60" stroke-width="1.3" fill="none" opacity=".34"/>`;
  return svg(120, 164, ra, def);
}

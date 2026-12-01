// Hình vẽ SVG tĩnh của mẫu Đường Rước Dâu: nhà, cổng hoa, sảnh tiệc, nhà thờ, xe hoa, cây cau, đèn lồng, hoa lá.
// Chỉ gồm chuỗi do mẫu tự viết (không có dữ liệu thiệp). Màu lấy từ biến CSS qua class:
//   t tường · n ngói · l lá · ld lá đậm · d đỏ · v vàng · h hoa · s sông · g giấy · k nét · o bỏ viền
//   vs nét vàng · ds nét đỏ · than nét thân cây

const svg = (box, body, cls = '') => `<svg class="dr-ve ${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const so = x => Math.round(x * 10) / 10;

// Bông hoa năm cánh
const bong = (x, y, r, cls = 'd', xoay = 0) => {
  let canh = '';
  for (let k = 0; k < 5; k++) canh += `<ellipse cx="${so(x)}" cy="${so(y - r * .5)}" rx="${so(r * .45)}" ry="${so(r * .56)}" transform="rotate(${xoay + k * 72} ${so(x)} ${so(y)})"/>`;
  return `<g class="${cls} o">${canh}</g><circle class="v o" cx="${so(x)}" cy="${so(y)}" r="${so(r * .28)}"/>`;
};
// Chiếc lá nhọn đầu, gốc ở (x, y), xoay theo góc
const la = (x, y, goc, dai = 14, cls = 'l') => `<path class="${cls} o" d="M0 0C3.5-5.4 10.5-5 15 0C10.5 5 3.5 5.4 0 0Z" transform="translate(${so(x)} ${so(y)}) rotate(${so(goc)}) scale(${(dai / 15).toFixed(2)})"/>`;

// Một chiếc đèn lồng có tâm ở (0, 0), thân rộng khoảng 22
const thanDen = `<path class="d" d="M0-9C8-9 11.5-5 11.5 0.5S8 11 0 11S-11.5 6-11.5 0.5S-8-9 0-9Z"/><path class="vs" d="M-4.5-8.4C-7.4-3-7.4 5-4.5 10.2M4.5-8.4C7.4-3 7.4 5 4.5 10.2M0-9V11"/><path class="v o" d="M-5.5-12h11v3.4h-11zM-5.5 10.6h11v3.4h-11z"/><path class="vs" d="M0 14v5M-2.6 19v5.5M0 19v7M2.6 19v5.5"/>`;
const den = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${thanDen}</g>`;

// Chữ Song Hỷ vẽ bằng nét, tâm ở (0, 0), rộng 18 cao 17
const chuHy = [-4.6, 4.6].map(x => `M${so(x - 2.8)} -6.6h5.6M${so(x)} -8.6v4M${so(x - 2)} -4.6h4M${so(x - 2.4)} -2.8h4.8v2.6h-4.8zM${so(x - 2)} 1.2l.8 1.5M${so(x + 2)} 1.2l-.8 1.5M${so(x - 4.6)} 4h9.2M${so(x - 2.8)} 5.6h5.6v3h-5.6z`).join('');
const hy = (x, y, k = 1, cls = 'vs') => `<path class="${cls}" style="stroke-width:1.15" d="${chuHy}" transform="translate(${x} ${y}) scale(${k})"/>`;

export const denLong = svg('-14 -22 28 50', `<path class="than" d="M0-22V-12"/>${thanDen}`, 'dr-den');
export const dauHy = svg('-17 -17 34 34', `<circle class="d o" r="16"/><circle class="vs" r="13.2" style="stroke-width:.9"/>${hy(0, 0, 1)}`, 'dr-hy');

/* ---------- Nhà rường: mái cong, cửa son, hai đèn ---------- */
const nha = mai => svg('0 0 100 84', `
  <path class="g" d="M13 76h74v6H13z"/>
  <path class="t" d="M20 43h60v33H20z"/>
  <path d="M29 45v31M71 45v31"/>
  <path class="v" d="M22.5 57h4.5v11h-4.5zM73 57h4.5v11H73z"/>
  <path class="d" d="M39 53h22v23H39z"/><path d="M50 53v23"/>
  <circle class="v o" cx="46.4" cy="65" r="1.7"/><circle class="v o" cx="53.6" cy="65" r="1.7"/>
  <path class="d" d="M35 46h30v5H35z"/><path class="vs" d="M42 48.5h16"/>
  <path class="${mai}" d="M2 38Q13 42 21 33L29 23Q50 19 71 23L79 33Q87 42 98 38Q94 47 83 45.5H17Q6 47 2 38Z"/>
  <path class="mong" d="M33 24.5L26 45M41.5 22.8L38.5 45.5M50 22V45.5M58.5 22.8L61.5 45.5M67 24.5L74 45"/>
  <path class="${mai}" d="M28 23.6Q26 17 19 15.5Q27 13 32 18.6Q50 15.5 68 18.6Q73 13 81 15.5Q74 17 72 23.6Q50 19.5 28 23.6Z"/>
  <circle class="v" cx="50" cy="13.5" r="3.4"/>
  <path class="than" d="M12 44.5v4M88 44.5v4"/>
  ${den(12, 55.5, .5)}${den(88, 55.5, .5)}
`);

/* ---------- Cổng hoa: đích của đường rước dâu ---------- */
const hoaCong = () => {
  let out = '';
  // Điểm dọc cổng: cột trái đi lên, vòm, cột phải đi xuống
  const diem = [];
  for (let y = 102; y > 56; y -= 6.5) diem.push([24, y, -90]);
  for (let a = 0; a <= 180; a += 10) diem.push([60 - 36 * Math.cos(a * Math.PI / 180), 54 - 36 * Math.sin(a * Math.PI / 180), a - 90]);
  for (let y = 60; y <= 102; y += 6.5) diem.push([96, y, 90]);
  diem.forEach(([x, y, g], i) => {
    out += la(x, y, g + (i % 2 ? 38 : -142), 11 + (i % 3) * 1.6, i % 2 ? 'l' : 'ld');
    out += la(x, y, g + (i % 2 ? -150 : 24), 10 + (i % 4), i % 3 ? 'ld' : 'l');
  });
  const chon = [[1, 'h', 5], [4, 'd', 6.4], [7, 't', 4.6], [9, 'd', 5], [11, 'h', 5.6], [13, 't', 4.4], [15, 'd', 7.4], [17, 'h', 6], [19, 'd', 5], [21, 't', 5.2], [23, 'd', 6.8], [25, 'h', 5.4], [27, 'd', 5], [29, 't', 4.4], [32, 'd', 6.2], [35, 'h', 5]];
  for (const [i, mau, r] of chon) if (diem[i]) out += bong(diem[i][0], diem[i][1], r, mau, i * 17);
  return out;
};
const cong = svg('0 0 120 110', `
  <path class="t o" d="M24 104V54a36 36 0 0 1 72 0v50z"/>
  <path class="d o" d="M30 104V54a30 30 0 0 1 30-30C47 33 43 48 42 66c-1 18-5 30-12 38z"/>
  <path class="d o" d="M90 104V54a30 30 0 0 0-30-30c13 9 17 24 18 42 1 18 5 30 12 38z"/>
  <path class="vs" d="M33 78q5 2 9-1M87 78q-5 2-9-1"/>
  <path class="than" d="M60 24v16"/>
  <circle class="d" cx="60" cy="53" r="13"/><circle class="vs" cx="60" cy="53" r="10.6" style="stroke-width:.7"/>${hy(60, 53, .85)}
  <path class="g o" d="M16 104h88v4H16z"/>
  <path class="d o" d="M49 78h22l9 30H40z"/><path class="vs" d="M52 80l-8 27M68 80l8 27"/>
  ${hoaCong()}
  <path class="than" d="M17 47l-8 3M103 47l8 3M9 50v4M111 50v4"/>
  ${den(9, 62, .66)}${den(111, 62, .66)}
`, 'dr-cong-ve');

/* ---------- Sảnh tiệc ---------- */
const sanh = svg('0 0 100 84', `
  <path class="g" d="M8 76h84v6H8z"/>
  <path class="t" d="M14 30h72v46H14z"/>
  <path class="n" d="M10 30l8-13h64l8 13z"/><path class="mong" d="M28 19l-4 10M40 19l-2 10M50 19v10M60 19l2 10M72 19l4 10"/>
  <path class="d" d="M12 30h76v6q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0q-4.75 7-9.5 0z"/>
  <path class="v" d="M20 76V56a6.5 6.5 0 0 1 13 0v20zM67 76V56a6.5 6.5 0 0 1 13 0v20z"/>
  <path d="M26.5 50v26M73.5 50v26M20 63h13M67 63h13"/>
  <path class="d" d="M40 76V58a10 10 0 0 1 20 0v18z"/><path d="M50 48v28"/>
  <circle class="v o" cx="46.5" cy="64" r="1.5"/><circle class="v o" cx="53.5" cy="64" r="1.5"/>
  <path class="than" d="M18 9Q50 20 82 9"/>
  <g class="v o"><circle cx="26" cy="12" r="2"/><circle cx="38" cy="14" r="2"/><circle cx="50" cy="15" r="2"/><circle cx="62" cy="14" r="2"/><circle cx="74" cy="12" r="2"/></g>
  <path class="than" d="M10 36v6M90 36v6"/>${den(10, 48, .46)}${den(90, 48, .46)}
`);

/* ---------- Nhà thờ ---------- */
const nhaTho = svg('0 0 100 96', `
  <path class="g" d="M13 88h74v6H13z"/>
  <path class="t" d="M18 58h22v30H18zM60 58h22v30H60z"/>
  <path class="n" d="M14 60l26-14v14zM86 60L60 46v14z"/>
  <path class="t" d="M38 34h24v54H38z"/>
  <path class="n" d="M34 36L50 14l16 22z"/>
  <path class="d" d="M48.2 1h3.6v5h4.6v3.6h-4.6V16h-3.6V9.600h-4.6V6h4.6z"/>
  <circle class="v" cx="50" cy="45" r="6"/><path d="M50 39v12M44 45h12"/>
  <path class="d" d="M42 88V69q8-12 16 0v19z"/><path d="M50 63v25"/>
  <path class="v" d="M24 80V70q4-7 8 0v10zM68 80V70q4-7 8 0v10z"/>
`);

/* ---------- Xe hoa nhìn ngang, đầu xe bên phải ---------- */
export const xe = svg('0 0 76 46', `
  <ellipse class="k o" cx="38" cy="42" rx="33" ry="2.6" style="opacity:.2"/>
  <path class="t" d="M6 33v-7q0-4 5-5l7-1 7-10q2-3 6-3h15q3 0 5 3l6 10 9 2q7 1 7 7v3q0 3-3 3H9q-3 1-3-2z"/>
  <path class="s" d="M27 12.5h9V20H21.500zM40 12.500h5.500q1 0 2 1.500L52 20H40z"/>
  <path class="ds" d="M62 21Q50 29 38 20M38 20L28 9M38 20l9-12"/>
  <path class="ds" d="M10 27h58" style="opacity:.55"/>
  ${la(62, 20, 200, 10, 'ld')}${la(62, 20, -18, 11, 'l')}${bong(58, 19, 4.6, 'h')}${bong(65, 20, 4, 't', 20)}${bong(62, 15.500, 4.8, 'd', 8)}
  ${la(34, 8, 190, 9, 'l')}${la(34, 8, -8, 9, 'ld')}${bong(30, 7, 3.4, 'd')}${bong(36, 6, 4, 'h', 30)}${bong(42, 7, 3.4, 'd', 12)}
  <path class="d o" d="M12 22l-8-4v8zM12 22l3-7 4 6z"/>
  <circle class="k" cx="19" cy="35" r="6.4"/><circle class="v o" cx="19" cy="35" r="2.4"/>
  <circle class="k" cx="56" cy="35" r="6.4"/><circle class="v o" cx="56" cy="35" r="2.4"/>
`);

/* Xe hoa nhìn từ trên, chạy xuống dọc con đường */
export const xeTren = svg('0 0 40 66', `
  <path class="t" d="M20 3C31 3 33 8 33 16v34c0 9-4 13-13 13S7 59 7 50V16C7 8 9 3 20 3z"/>
  <path class="s" d="M11 17q9-5 18 0l-2 6q-7-3-14 0zM10.500 41q9.500 5 19 0L27 33q-7 3-14 0z"/>
  <path class="ds" d="M20 54L11 34M20 54l9-20"/>
  <path d="M7 38l-4 3M33 38l4 3"/>
  ${la(20, 54, 190, 11, 'ld')}${la(20, 54, -10, 11, 'l')}${bong(15, 53, 4.4, 'h')}${bong(25, 53, 4.4, 't', 24)}${bong(20, 56, 5.6, 'd', 10)}
  ${bong(20, 28, 4.2, 'd', 30)}
`);

/* ---------- Cảnh vật trên bản đồ ---------- */
// Cây cau: gắn với trầu cau ngày cưới
export const cau = svg('0 0 44 84', `
  <path class="than" style="stroke-width:2.6" d="M22 82C23 62 20 42 23 24"/>
  <path class="than" d="M19.500 70h5M19.800 60h4.800M19.600 50h4.600M20 40h4.400M20.600 32h4"/>
  <path class="ld o" d="M23 23C15 13 7 14 1 23c8-4 15-3 22 0zM23 23C21 11 13 4 5 6c8 4 12 10 18 17zM23 23c4-12 13-17 20-13-9 1-14 6-20 13z"/>
  <path class="l o" d="M23 23c9-6 17-2 20 8-7-7-12-8-20-8zM23 23c-4-9-3-16 1-22 3 8 2 15-1 22zM23 23c-9 0-16 6-17 15 6-8 10-11 17-15z"/>
  <g class="v o"><circle cx="19" cy="27" r="2.6"/><circle cx="23.500" cy="29" r="2.6"/><circle cx="20.500" cy="31.500" r="2.4"/><circle cx="26.500" cy="26.500" r="2.2"/></g>
`, 'dr-cau');
// Cây hoa
export const cayHoa = svg('0 0 64 68', `
  <path class="than" style="stroke-width:2.4" d="M32 66V42M32 52L21 40M32 47l12-12"/>
  <g class="ld o"><circle cx="20" cy="32" r="13"/><circle cx="44" cy="28" r="14"/></g>
  <g class="l o"><circle cx="31" cy="19" r="15"/><circle cx="33" cy="36" r="11"/><circle cx="13" cy="40" r="8"/></g>
  ${bong(18, 29, 5, 'h')}${bong(33, 14, 5.4, 'd', 20)}${bong(46, 25, 5, 'h', 40)}${bong(30, 31, 4.2, 't', 8)}${bong(51, 36, 3.8, 'd')}${bong(13, 42, 3.4, 'd', 30)}${bong(40, 40, 3.6, 'h', 12)}
  <path class="than" style="opacity:.5" d="M12 66h42"/>
`, 'dr-cay');
// Thuyền trên sông và lá sen
export const thuyen = svg('0 0 56 30', `
  <path class="n" d="M4 17h42q-5 9-21 9T4 17z"/><path class="t" d="M15 17q1-9 11-9t11 9z"/><path d="M26 8v9M20 10v7M32 10v7"/>
  <path class="gon" d="M1 27q6-3 12 0t12 0 12 0 12 0"/>
  <ellipse class="ld o" cx="50" cy="19" rx="5" ry="2.4"/>${bong(50, 15, 3.4, 'h')}
`, 'dr-thuyen');
// Đầm sen: gợi sông nước quanh đường làng
export const sen = svg('0 0 80 42', `
  <ellipse class="s o" cx="40" cy="31" rx="38" ry="10"/>
  <ellipse class="ld o" cx="22" cy="31" rx="13" ry="4.6"/><ellipse class="l o" cx="55" cy="35" rx="12" ry="4"/><ellipse class="ld o" cx="62" cy="27" rx="9" ry="3.2"/>
  <path class="than" d="M34 31V18M52 30q2-6 1-10"/>
  <path class="h" d="M34 6q6 6 4 13h-8q-2-7 4-13zM30 19q-9-1-11-9 8 0 12 6zM38 19q9-1 11-9-8 0-12 6z"/>
  <path class="h" d="M53 13q4 4 2.5 8h-5q-1.500-4 2.500-8z"/>
`, 'dr-sen');
// Bụi hoa ven đường
export const buiHoa = svg('0 0 70 36', `
  <g class="ld o"><circle cx="18" cy="24" r="10"/><circle cx="50" cy="25" r="11"/></g><g class="l o"><circle cx="33" cy="21" r="13"/><circle cx="60" cy="29" r="6"/><circle cx="9" cy="29" r="6"/></g>
  ${bong(18, 21, 4.6, 'h')}${bong(33, 14, 5.2, 'd', 18)}${bong(48, 21, 4.4, 't', 30)}${bong(28, 26, 3.4, 'h', 12)}${bong(57, 27, 3.6, 'd')}${bong(10, 27, 3, 't')}
  <path class="than" style="opacity:.5" d="M3 35h64"/>
`, 'dr-bui');
export const chim = svg('0 0 60 30', `<path class="than" d="M4 16q8-9 14 0q6-9 14 0M34 8q5-6 9 0q4-6 10 0"/>`, 'dr-chim');

/* ---------- Hoa trang trí khung ---------- */
export const gocHoa = svg('0 0 96 96', `
  <path class="than" style="opacity:.6" d="M4 88C6 46 28 14 88 5"/>
  ${la(6, 66, -30, 18, 'ld')}${la(7, 66, -150, 12, 'l')}${la(12, 46, 12, 20, 'l')}${la(20, 34, -112, 17, 'ld')}${la(32, 24, 38, 18, 'ld')}${la(46, 16, -58, 17, 'l')}${la(56, 12, 28, 19, 'l')}${la(70, 8, -34, 14, 'ld')}${la(78, 7, 20, 14, 'l')}${la(5, 80, -68, 13, 'l')}
  ${bong(22, 26, 13, 'd', 12)}${bong(42, 13, 8.5, 'h', 40)}${bong(10, 46, 8, 'h', 5)}${bong(62, 14, 5.5, 'd', 30)}${bong(9, 62, 4.5, 'd')}${bong(35, 32, 5, 't', 22)}
  <g class="v o"><circle cx="82" cy="13" r="2"/><circle cx="74" cy="17" r="1.6"/><circle cx="17" cy="73" r="2"/></g>
`, 'dr-goc');
export const cumHoa = svg('0 0 132 34', `
  ${la(52, 18, 176, 26, 'ld')}${la(48, 19, 154, 20, 'l')}${la(40, 17, 196, 22, 'l')}${la(80, 18, 4, 26, 'ld')}${la(84, 19, 26, 20, 'l')}${la(92, 17, -16, 22, 'l')}
  ${bong(46, 18, 8, 'h', 14)}${bong(86, 18, 8, 'h', 44)}${bong(66, 16, 12.5, 'd')}
  <g class="v o"><circle cx="15" cy="17" r="2"/><circle cx="7" cy="17" r="1.4"/><circle cx="117" cy="17" r="2"/><circle cx="125" cy="17" r="1.4"/></g>
`, 'dr-cum');

// Giàn hoa uốn theo mái vòm: tâm vòm (200, 200), bán kính 194
export const vomHoa = svg('0 0 400 262', (() => {
  let out = '';
  const diem = (goc, r = 194) => [200 + r * Math.cos(goc * Math.PI / 180), 200 + r * Math.sin(goc * Math.PI / 180)];
  // Lá dày ở hai chân vòm, thưa dần lên đỉnh
  for (let g = 180, i = 0; g <= 360; g += Math.abs(g - 270) > 40 ? 4.2 : 7, i++) {
    const [x, y] = diem(g, 194 + ((i * 37) % 9) - 4);
    const day = .62 + Math.abs(g - 270) / 180;
    out += la(x, y, g + 90 + (i % 2 ? 36 : -34), (17 + (i % 4) * 3) * day, i % 3 ? 'ld' : 'l');
    out += la(x, y, g - 90 + (i % 2 ? -42 : 30), (14 + (i % 5) * 2) * day, i % 2 ? 'l' : 'ld');
  }
  for (let y = 206, i = 0; y <= 252; y += 9, i++) {
    for (const x of [6, 394]) out += la(x, y, 90 + (i % 2 ? 34 : -34), 22 - i * 2.4, i % 2 ? 'l' : 'ld') + la(x, y - 4, -90 + (i % 2 ? -36 : 36), 15 - i, 'ld');
  }
  const hoaVom = [[181, 15, 'd'], [189, 9, 'h'], [197, 18, 'h'], [207, 11, 't'], [214, 13, 'd'], [225, 7, 'd'], [236, 5, 'h'], [263, 8, 'h'], [271, 12, 'd'], [279, 7, 't'], [306, 5, 'd'], [317, 10, 't'], [326, 16, 'd'], [337, 11, 'h'], [345, 17, 'h'], [354, 10, 't'], [360, 14, 'd']];
  hoaVom.forEach(([g, r, mau], i) => { const [x, y] = diem(g, 194 + (i % 2 ? -5 : 4)); out += bong(x, y, r, mau, i * 29); });
  out += bong(8, 218, 9, 'h') + bong(392, 220, 9, 'd', 20) + bong(5, 236, 5, 'd', 40) + bong(395, 238, 5, 'h');
  return out;
})(), 'dr-vom-hoa');

export const hinh = { gai: nha('n'), trai: nha('ld'), nha: nha('n'), sanh, nhatho: nhaTho, cong };

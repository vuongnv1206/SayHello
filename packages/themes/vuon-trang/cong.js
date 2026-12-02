// Một cánh cổng vườn bằng sắt sơn trắng, uốn hoa văn xoắn. Chỉ là chuỗi SVG tĩnh (không có dữ liệu thiệp).
// Khung 200 x 560: nửa vòm bên trái, cánh phải dùng lại hình này rồi lật gương bằng CSS.
const f = n => Math.round(n * 10) / 10;

// Đường xoắn ốc nhỏ dần từ bán kính r, góc bắt đầu a (độ), chiều quay chieu (1 hoặc -1)
function xoan(cx, cy, r, a, chieu, vong = 1.45) {
  const ds = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44, g = (a + chieu * t * vong * 360) * Math.PI / 180, bk = r * (1 - t * .8);
    ds.push(`${f(cx + Math.cos(g) * bk)} ${f(cy + Math.sin(g) * bk)}`);
  }
  return `M${ds.join('L')}`;
}

const khung = 'M5 556V200A195 195 0 0 1 197 5V556M5 548H197M5 232H197M5 414H197M5 440H197';
const trong = 'M20 232V200A180 180 0 0 1 197 20';
const chan = [37, 69, 101, 133, 165];

// Chấn song thẳng, đầu mũi giáo
const song = chan.map(x => `M${x} 440V250`).join('') + [53, 85, 117, 149, 181].map(x => `M${x} 440V548`).join('');
const mui = chan.map(x => `M${x} 236c-7 8-7 13 0 17 7-4 7-9 0-17Z`).join('');

// Hoa văn nửa vòm: tia từ tâm và các cặp xoắn
const quat = `M60 232A137 137 0 0 1 197 95M128 232A69 69 0 0 1 197 163M197 232L100 135M197 232L148 108M197 232L72 180`;
const cuon = [
  xoan(158, 62, 23, 90, 1), xoan(112, 79, 20, 40, -1), xoan(70, 122, 21, 10, 1), xoan(44, 178, 17, -30, -1),
  xoan(176, 128, 15, 100, -1), xoan(104, 198, 20, 180, 1), xoan(40, 213, 13, 0, 1), xoan(174, 208, 14, 180, -1),
  // dải giữa hai thanh ngang
  ...[21, 53, 85, 117, 149, 181].map((x, i) => xoan(x, 427, 11, i % 2 ? 90 : -90, i % 2 ? 1 : -1, 1.2)),
  // khoang dưới: hai đôi xoắn hình tim
  xoan(53, 476, 27, 90, -1), xoan(149, 476, 27, 90, 1), xoan(80, 524, 17, -90, 1), xoan(122, 524, 17, -90, -1),
  // đầu các khe chấn song
  ...[53, 85, 117, 149].flatMap(x => [xoan(x - 8, 282, 8, 0, -1, 1.15), xoan(x + 8, 282, 8, 180, 1, 1.15), xoan(x - 8, 390, 8, 0, 1, 1.15), xoan(x + 8, 390, 8, 180, -1, 1.15)]),
].join('');
const chum = [[101, 330], [165, 330], [37, 330], [101, 494]].map(([x, y]) => `M${x} ${y - 16}q10 16 0 32q-10-16 0-32ZM${x - 11} ${y}q11-7 22 0q-11 7-22 0Z`).join('');

const lop = (cls, d, day) => `<path class="${cls}" d="${d}" stroke-width="${day}"/>`;
const bo = cls => lop(cls, khung, 8) + lop(cls, trong, 3.4) + lop(cls, song, 4.2) + lop(cls, quat, 2.6) + lop(cls, cuon, 3) + lop(cls, chum, 2.6) + lop(cls, mui, 3);
const nut = [[5, 200], [197, 5], [5, 414], [197, 414], [5, 548], [197, 548], [197, 232], [101, 135], [101, 232]].map(([x, y]) => `<circle class="vt-nut-sat" cx="${x}" cy="${y}" r="5.5"/>`).join('');

export const CANH_CONG = `<svg viewBox="-4 -4 208 568" preserveAspectRatio="none" aria-hidden="true">
<g transform="translate(3.5 5)">${bo('vt-sat-bong')}</g>${bo('vt-sat')}<g transform="translate(-.8 -1)">${lop('vt-sat-sang', khung, 2.2) + lop('vt-sat-sang', cuon, 1) + lop('vt-sat-sang', song, 1.4)}</g>${nut}
<circle class="vt-sat-vong" cx="182" cy="330" r="11"/><circle class="vt-nut-sat" cx="182" cy="318" r="5"/></svg>`;

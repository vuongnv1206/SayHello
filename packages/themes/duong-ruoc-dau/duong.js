// Hình học con đường trên bản đồ (hệ toạ độ 900 x 1560, trùng với art/ban-do.webp).
// Dùng chung cho tranh nền (tools/ve-anh.mjs), cho máy chủ dựng thiệp và cho trình duyệt cho xe chạy.

export const RONG = 900;
export const CAO = 1560;

// Bốn chỗ dựng trạm dọc đường
export const TRAM = [[230, 420], [680, 640], [240, 990], [640, 1260]];

// Năm chặng đường cong: vào bản đồ, ba chặng nối các trạm, ra khỏi bản đồ
export const CHANG = [
  [[-40, 320], [80, 320], [150, 420], [230, 420]],
  [[230, 420], [420, 420], [500, 640], [680, 640]],
  [[680, 640], [840, 640], [420, 990], [240, 990]],
  [[240, 990], [60, 990], [420, 1260], [640, 1260]],
  [[640, 1260], [790, 1260], [780, 1400], [950, 1420]],
];

// Thiệp có n trạm (1 đến 4) thì dùng những chỗ nào
const CHO = { 1: [2], 2: [1, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] };
export const choTram = n => CHO[Math.max(1, Math.min(4, n))];

const dau = c => `M${c[0][0]} ${c[0][1]}`;
const noi = c => `C${c.slice(1).map(p => p.join(' ')).join(' ')}`;

// Đường từ mép bản đồ tới chỗ trạm thứ k (0..3); k bỏ trống thì cả con đường
export function duongToi(k = 4) {
  const ds = CHANG.slice(0, Math.min(5, k + 1));
  return dau(ds[0]) + ds.map(noi).join('');
}

// Hướng xe (độ, 0 là đi lên) khi dừng ở cuối chặng tới trạm k
export function huongDen(k) {
  const [, , c, d] = CHANG[k];
  return Math.round(Math.atan2(d[1] - c[1], d[0] - c[0]) * 180 / Math.PI + 90);
}

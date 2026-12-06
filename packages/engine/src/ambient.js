// Hoa, cánh giấy, bọt... rơi hoặc bay liên tục phủ màn hình sau khi thiệp mở.
// Chỉ chạy trong mount của mẫu (trình duyệt). Không chạy ở bản nhẹ hoặc khi khách bật giảm chuyển động.
// Kiểu dáng nằm ở base.css (.sh-roi); mẫu muốn đổi hình thì viết đè .theme-<id> .sh-roi i.

export const AMBIENT_SHAPES = ['canh', 'giay', 'bot'];

// Dãy số giả ngẫu nhiên cố định để mỗi lần mở trông như nhau
const spread = (i, k) => ((i * k) % 97) / 97;

// size nhân cỡ hạt. Màn rộng (>= 900px) tự thêm hạt và phóng nhẹ để không bị loãng.
export function ambient(ctx, { shape = 'canh', colors = ['#f4a7b3'], direction = 'down', count = 16, size = 1 } = {}) {
  let layer = null;
  const stop = () => { layer?.remove(); layer = null; };
  const start = () => {
    if (ctx.reduced || layer || typeof document === 'undefined') return;
    const preset = ctx.data?.fxPreset || document.documentElement.dataset.fxPreset || 'auto';
    if (preset === 'em-diu') return;
    const pickedShape = preset === 'hoa-roi' ? 'canh' : preset === 'anh-sao' ? 'bot' : preset === 'kim-tuyen' ? 'giay' : shape;
    const wide = globalThis.innerWidth >= 900;
    const total = wide ? Math.round(count * 1.8) : count;
    const scale = wide ? size * 1.2 : size;
    layer = document.createElement('div');
    layer.className = 'sh-roi';
    layer.setAttribute('aria-hidden', 'true');
    layer.dataset.shape = AMBIENT_SHAPES.includes(pickedShape) ? pickedShape : 'canh';
    layer.dataset.direction = direction === 'up' ? 'up' : 'down';
    for (let i = 0; i < total; i++) {
      const piece = document.createElement('i');
      const time = 7 + spread(i + 1, 53) * 7;
      const vars = {
        '--x': `${((i + spread(i, 31)) / total) * 100}%`,
        '--co': `${((7 + spread(i + 3, 41) * 9) * scale).toFixed(1)}px`,
        '--c': colors[i % colors.length],
        '--t': `${time.toFixed(2)}s`,
        // trễ âm để vừa mở đã có hạt rải khắp chiều cao
        '--d': `${(-spread(i + 7, 67) * time).toFixed(2)}s`,
        '--lac': `${Math.round((spread(i + 11, 29) - .5) * 160)}px`,
        '--xoay': `${Math.round((spread(i + 13, 43) - .5) * 720)}deg`,
      };
      for (const [name, value] of Object.entries(vars)) piece.style.setProperty(name, value);
      layer.append(piece);
    }
    document.body.append(layer);
  };
  ctx.on('open', start);
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') stop(); });
  if (ctx.opened) start();
  return stop;
}

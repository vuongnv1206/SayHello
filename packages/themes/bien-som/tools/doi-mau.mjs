// Ảnh minh hoạ cho hợp tông biển: lấy bộ ảnh hoa của khăn voan, đổi riêng sắc hồng / cam đào sang lam; lá xanh và vàng kim giữ nguyên.
//   node packages/themes/bien-som/tools/doi-mau.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const b = await chromium.launch();
const p = await b.newPage();
await p.setContent('<body>');
for (const ten of ['anh1', 'anh2', 'anh3', 'anh6']) {
  const nguon = readFileSync(fileURLToPath(new URL(`../../khan-voan/images/${ten}.jpg`, import.meta.url))).toString('base64');
  const url = await p.evaluate(async du => {
    const img = new Image(); img.src = `data:image/jpeg;base64,${du}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, gr = a[i + 1] / 255, bl = a[i + 2] / 255;
      const max = Math.max(r, gr, bl), min = Math.min(r, gr, bl), l = (max + min) / 2, ch = max - min;
      if (ch < .004) continue;
      let h = max === r ? ((gr - bl) / ch + 6) % 6 : max === gr ? (bl - r) / ch + 2 : (r - gr) / ch + 4;
      h *= 60;
      // khoảng cách tới sắc hồng đào (quanh 8 độ); chuyển mềm ở hai mép để không loang
      const xa = Math.min(Math.abs(h - 8), 360 - Math.abs(h - 8));
      // vàng kim của nhẫn (từ 30 độ trở lên) giữ nguyên
      const w = h > 8 && h < 180 ? Math.max(0, Math.min(1, (28 - h) / 8)) : Math.max(0, Math.min(1, (38 - xa) / 12));
      if (!w) continue;
      const s = ch / (1 - Math.abs(2 * l - 1) || 1), h2 = 213, s2 = Math.min(1, s * .82), c2 = (1 - Math.abs(2 * l - 1)) * s2, x = c2 * (1 - Math.abs((h2 / 60) % 2 - 1)), m = l - c2 / 2;
      const moi = [m, x + m, c2 + m]; // 180..240 độ
      for (let k = 0; k < 3; k++) a[i + k] = Math.round(a[i + k] * (1 - w) + moi[k] * 255 * w);
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/jpeg', .9);
  }, nguon);
  writeFileSync(fileURLToPath(new URL(`../images/${ten}.jpg`, import.meta.url)), Buffer.from(url.split(',')[1], 'base64'));
  console.log(ten);
}
await b.close();

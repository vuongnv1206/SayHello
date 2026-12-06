// Bìa của mọi mẫu phải vừa màn đầu ở các cỡ điện thoại thật, kể cả khi phông dự phòng rộng hơn (Linux, trình duyệt trong ứng dụng).
// Nút bỏ qua nghi thức mở (hoặc nút mở) phải nằm trọn khung nhìn mà không cần runtime ghim (lớp sh-skip-noi); ghim chỉ chấp nhận khi xoay ngang hoặc khi ép phông rộng (đó là lưới đỡ đang làm việc).
//   node tests/cover-fit.mjs [gốc=http://localhost:3000] [mã mẫu ...]
import { chromium } from 'playwright';
import { discoverThemes } from './e2e/lib/registries.mjs';

const [base = 'http://localhost:3000', ...only] = process.argv.slice(2);
const SIZES = [[320, 568], [360, 640], [375, 600], [375, 667], [360, 740], [414, 736], [360, 800], [390, 844], [430, 932], [844, 390]];
const themes = (await discoverThemes()).filter(t => !only.length || only.includes(t.id));
const browser = await chromium.launch();
const loi = [];
for (const { id } of themes) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const page = await ctx.newPage();
  await page.goto(`${base.replace(/\/$/, '')}/demo/${id}/?k=${encodeURIComponent('Gia đình bác Tư')}&tier=lite`);
  await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, { timeout: 20000 });
  for (const rong of [false, true]) {
    if (rong) await page.addStyleTag({ content: '.sh-gate *{font-family:Verdana,sans-serif!important}' });
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(900);
      const r = await page.evaluate(() => {
        const nut = document.querySelector('.sh-gate [data-skip]') || document.querySelector('.sh-gate [data-open]');
        if (!nut) return null;
        const b = nut.getBoundingClientRect();
        return { ghim: nut.classList.contains('sh-skip-noi'), trong: b.top >= -1 && b.left >= -1 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1 };
      });
      const ngang = w > h;
      if (r && (!r.trong || (r.ghim && !ngang && !rong))) loi.push(`${id} ${w}x${h}${rong ? ' (phông rộng)' : ''}: ${r.trong ? 'phải ghim nút' : 'nút ngoài màn'}`);
    }
  }
  await ctx.close();
  console.log(`${loi.some(l => l.startsWith(id + ' ')) ? '✗' : '✓'} ${id}`);
}
await browser.close();
if (loi.length) { console.log('\n' + loi.join('\n')); process.exit(1); }

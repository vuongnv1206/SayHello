import assert from 'node:assert/strict';
import { chromium } from 'playwright';

function parseArgs(argv) {
  let webUrl = process.env.WEB_URL || 'http://localhost:3001';
  for (const arg of argv) {
    if (arg.startsWith('--web-url=')) webUrl = arg.slice(10);
  }
  return { webUrl: webUrl.replace(/\/+$/, '') };
}

async function openStitchWheelPicker(page, webUrl, isoDate) {
  await page.goto(`${webUrl}/tao-thiep/?mau=stitch&ngay=${isoDate}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await page.locator('.sh-studio header').waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForFunction(() => {
    const iframes = Array.from(document.querySelectorAll('iframe[title^="Bản thảo"]'));
    return iframes.some(
      (el) => getComputedStyle(el).opacity !== '0' && getComputedStyle(el).pointerEvents !== 'none'
    );
  }, null, { timeout: 20000 });

  const iframes = page.locator('iframe[title^="Bản thảo"]');
  let frame = null;
  for (let i = 0; i < (await iframes.count()); i++) {
    const h = await iframes.nth(i).elementHandle();
    if (!h) continue;
    const isActive = await h.evaluate(
      (el) => getComputedStyle(el).opacity !== '0' && getComputedStyle(el).pointerEvents !== 'none'
    );
    if (isActive) {
      frame = await h.contentFrame();
      break;
    }
  }
  assert.ok(frame, 'active studio iframe not found');
  await frame.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, {
    timeout: 15000,
  });
  await page.locator('nav[aria-label="Điều khiển bìa"] button:has-text("Mở thiệp")').click();
  await frame.waitForFunction(() => document.documentElement.classList.contains('sh-open'), null, {
    timeout: 15000,
  });

  const cd = frame.locator('.sh-cd, [data-sh="countdown"]').first();
  await cd.scrollIntoViewIfNeeded();
  await cd.click({ force: true });

  const picker = page.locator('[role="dialog"][aria-label="Chỉnh ngày và giờ cưới"]');
  await picker.waitFor({ state: 'visible', timeout: 6000 });
  return { picker, cd };
}

async function run() {
  const { webUrl } = parseArgs(process.argv.slice(2));
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });

  try {
    // Regression 1: Switching from Solar -> Lunar on a far day (2027-11-28 = 01/11/2027 lunar)
    // must preserve the exact date without WheelColumn smooth-scroll race drifting the day.
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await ctx.addInitScript(() => localStorage.removeItem('sayhello:studio-draft'));
      const page = await ctx.newPage();
      const { picker, cd } = await openStitchWheelPicker(page, webUrl, '2027-11-28');
      const initialTarget = await cd.getAttribute('data-target');

      await picker.locator('button', { hasText: 'Âm lịch' }).click();
      await page.waitForTimeout(500);

      const day = (
        await picker
          .locator('[role="listbox"][aria-label="Ngày"] [role="option"][aria-selected="true"]')
          .textContent()
      )?.trim();
      const month = (
        await picker
          .locator('[role="listbox"][aria-label="Tháng"] [role="option"][aria-selected="true"]')
          .textContent()
      )?.trim();
      const readout = (await picker.locator('[aria-live="polite"]').textContent())?.trim();

      assert.equal(day, '01', `2027-11-28 lunar day drifted to "${day}"`);
      assert.equal(month, '11', `2027-11-28 lunar month drifted to "${month}"`);
      assert.equal(readout, 'Dương lịch: 28/11/2027', `2027-11-28 solar readout drifted to "${readout}"`);
      assert.equal(await cd.getAttribute('data-target'), initialTarget, 'countdown mutated on mode toggle');
      await ctx.close();
    }

    // Regression 2: Switching from Solar -> Lunar on a leap-month date (2028-06-23 = 01/05* 2028)
    // must select leap month "05*" and day "01" without scroll-anchoring jumping to "06".
    {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 568 } });
      await ctx.addInitScript(() => localStorage.removeItem('sayhello:studio-draft'));
      const page = await ctx.newPage();
      const { picker } = await openStitchWheelPicker(page, webUrl, '2028-06-23');

      await picker.locator('button', { hasText: 'Âm lịch' }).click();
      await page.waitForTimeout(500);

      const day = (
        await picker
          .locator('[role="listbox"][aria-label="Ngày"] [role="option"][aria-selected="true"]')
          .textContent()
      )?.trim();
      const month = (
        await picker
          .locator('[role="listbox"][aria-label="Tháng"] [role="option"][aria-selected="true"]')
          .textContent()
      )?.trim();
      const readout = (await picker.locator('[aria-live="polite"]').textContent())?.trim();

      assert.equal(day, '01', `2028-06-23 lunar day drifted to "${day}"`);
      assert.equal(month, '05*', `2028-06-23 leap month drifted to "${month}"`);
      assert.equal(readout, 'Dương lịch: 23/06/2028', `2028-06-23 solar readout drifted to "${readout}"`);
      await ctx.close();
    }
  } finally {
    await browser.close().catch(() => {});
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

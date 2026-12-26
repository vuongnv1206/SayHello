import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const SHOTS_DIR = join(ROOT, 'test-results', 'tao-thiep');

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false },
  { name: '390x844', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: '320x568', width: 320, height: 568, isMobile: true, hasTouch: true },
];

const MODES = ['light', 'dark'];

// Màu xanh rêu của .trang-chu không được phép lọt vào .sh-studio hay các Portal
const FORBIDDEN_MOSS_RGB = new Set([
  'rgb(63, 77, 58)',    // #3f4d3a
  'rgb(49, 61, 45)',    // #313d2d
  'rgb(168, 188, 155)', // #a8bc9b
  'rgb(185, 204, 176)', // #b9ccb0
  'rgb(246, 245, 241)', // #f6f5f1
  'rgb(253, 252, 250)', // #fdfcfa
  'rgb(20, 23, 19)',    // #141713
  'rgb(28, 32, 26)',    // #1c201a
  'rgb(34, 39, 31)',    // #22271f
]);

const ALLOWED_EXTERNAL_ERRORS = [
  /(Failed to load resource|ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_TIMED_OUT|ERR_CONNECTION_REFUSED).*(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|vietqr|fonts\.googleapis|fonts\.gstatic|maps\.google)/i,
  /WebSocket connection to 'ws:\/\/(127\.0\.0\.1|localhost):\d+\/_next\/hmr/i,
];

function parseArgs(argv) {
  let webUrl = process.env.WEB_URL || 'http://localhost:3001';
  for (const arg of argv) {
    if (arg.startsWith('--web-url=')) webUrl = arg.slice(10);
  }
  return { webUrl: webUrl.replace(/\/+$/, '') };
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

// Tạo ảnh PNG hình học đơn giản (tuyệt đối không dùng ảnh người AI)
function createGeometricTestPng(width = 240, height = 300) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const px = row + 1 + x * 4;
      const inBand = Math.abs(x - width / 2) < 42 || Math.abs(y - height / 2) < 42;
      raw[px] = inBand ? 214 : 58;
      raw[px + 1] = inBand ? 186 : 92;
      raw[px + 2] = inBand ? 152 : 118;
      raw[px + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function parseRgb(str) {
  const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i.exec(str || '');
  if (!m) return null;
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
}

function assertNotMoss(colorStr, label) {
  const rgb = parseRgb(colorStr);
  if (!rgb || rgb.a === 0) return;
  const normalized = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  assert.equal(
    FORBIDDEN_MOSS_RGB.has(normalized),
    false,
    `${label}: leaked .trang-chu moss/green color ${colorStr}`
  );
}

async function createSession(browser, webUrl, vp, mode) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    colorScheme: mode,
    permissions: ['clipboard-read', 'clipboard-write'],
  });

  await ctx.addInitScript((themeMode) => {
    if (window !== window.top) return;
    try {
      window.localStorage.setItem('sayhello:theme', themeMode);
      window.localStorage.removeItem('sayhello:studio-draft');
    } catch {}
    const apply = () => {
      if (document.documentElement) {
        document.documentElement.dataset.theme = themeMode;
        document.documentElement.style.colorScheme = themeMode;
      }
    };
    apply();
    if (!document.documentElement) {
      document.addEventListener('DOMContentLoaded', apply, { once: true });
    }
  }, mode);

  await ctx.route('**/script.google.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ ok: true, wishes: [], rsvps: [], list: [], hearts: 42 }),
    })
  );
  await ctx.route('https://www.google.com/maps/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Map</title>' })
  );
  await ctx.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '' })
  );
  await ctx.route('https://fonts.gstatic.com/**', (route) => route.abort());

  const page = await ctx.newPage();
  const errors = [];
  const xemThuPosts = [];

  page.on('pageerror', (err) => errors.push(`pageerror: ${err?.message || String(err)}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    const loc = msg.location()?.url || '';
    const combined = loc ? `${text} ${loc}` : text;
    if (ALLOWED_EXTERNAL_ERRORS.some((re) => re.test(combined))) return;
    errors.push(`console.error: ${combined}`);
  });
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().includes('/api/xem-thu')) {
      xemThuPosts.push(Date.now());
    }
  });
  page.on('requestfailed', (req) => {
    if (!req.url().startsWith(webUrl)) return;
    const reason = req.failure()?.errorText || 'failed';
    if (reason === 'net::ERR_ABORTED') return;
    errors.push(`requestfailed: ${reason} ${req.url()}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && res.url().startsWith(webUrl)) {
      errors.push(`http ${res.status()}: ${res.url()}`);
    }
  });

  return {
    ctx,
    page,
    xemThuPosts,
    assertClean(label) {
      assert.equal(errors.length, 0, `${label}: unexpected errors -> ${errors.join(' | ')}`);
    },
    clearErrors() {
      errors.length = 0;
    },
  };
}

async function getActiveFrame(page) {
  for (let attempt = 0; attempt < 5; attempt++) {
    await page.waitForFunction(() => {
      const iframes = Array.from(document.querySelectorAll('iframe[title^="Bản thảo"]'));
      return iframes.some((el) => {
        const cs = getComputedStyle(el);
        return cs.opacity !== '0' && cs.pointerEvents !== 'none';
      });
    }, null, { timeout: 20000 });

    const handles = await page.locator('iframe[title^="Bản thảo"]').elementHandles();
    for (const handle of handles) {
      const active = await handle.evaluate((el) => {
        const cs = getComputedStyle(el);
        return el.isConnected && cs.opacity !== '0' && cs.pointerEvents !== 'none';
      }).catch(() => false);
      if (active) {
        const frame = await handle.contentFrame();
        if (frame) {
          try {
            await frame.waitForFunction(
              () => document.documentElement.classList.contains('sh-ready'),
              null,
              { timeout: 15000 }
            );
            return { frame, handle };
          } catch {
            // Concurrent iframe swap — retry
          }
        }
      }
    }
    await page.waitForTimeout(100);
  }
  throw new Error('No active studio iframe found');
}

async function openInviteInStudio(page) {
  const { frame } = await getActiveFrame(page);
  const alreadyOpen = await frame.evaluate(() => document.documentElement.classList.contains('sh-open'));
  if (!alreadyOpen) {
    const openBtn = page.locator('nav[aria-label="Điều khiển bìa"] button:has-text("Mở thiệp")');
    if (await openBtn.count()) {
      await openBtn.click();
    } else {
      const skip = frame.locator('.sh-gate [data-skip], .sh-gate [data-open], .sh-gate button').first();
      await skip.click({ force: true });
    }
    await frame.waitForFunction(
      () => document.documentElement.classList.contains('sh-open'),
      null,
      { timeout: 15000 }
    );
  }
  await page.waitForTimeout(250);
  return frame;
}

async function selectThemeInStudio(page, searchQuery, expectedLabel = searchQuery) {
  await page.evaluate(() => {
    document.querySelectorAll('iframe[title^="Bản thảo"]').forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.opacity !== '0' && cs.pointerEvents !== 'none') {
        el.dataset.shOldFrame = '1';
      }
    });
  });

  const trigger = page.locator('nav[aria-label="Công cụ chỉnh thiệp"] button[aria-haspopup="dialog"]').first();
  await trigger.click();
  const popover = page.locator('[role="dialog"]').filter({ has: page.locator('input[placeholder="Tìm mẫu thiệp..."]') }).last();
  await popover.waitFor({ state: 'visible', timeout: 5000 });
  const search = popover.locator('input[type="search"]');
  await search.fill(searchQuery);
  await page.waitForTimeout(120);
  const item = popover.locator('button:has(img)').filter({ hasText: new RegExp(expectedLabel, 'i') }).first();
  await item.click();

  await page.waitForFunction(() => {
    const iframes = Array.from(document.querySelectorAll('iframe[title^="Bản thảo"]'));
    return iframes.some((el) => {
      if (el.dataset.shOldFrame === '1') return false;
      const cs = getComputedStyle(el);
      return cs.opacity !== '0' && cs.pointerEvents !== 'none';
    });
  }, null, { timeout: 20000 });

  await page.waitForTimeout(120);
  return getActiveFrame(page);
}

async function saveShot(page, name) {
  mkdirSync(SHOTS_DIR, { recursive: true });
  const out = join(SHOTS_DIR, `${name}.png`);
  await page.screenshot({ path: out, fullPage: false });
  return out;
}

async function verifyStudioReady(page, webUrl, mode) {
  await page.goto(`${webUrl}/tao-thiep/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('.sh-studio header').waitFor({ state: 'visible', timeout: 20000 });
  await page.evaluate((m) => {
    document.documentElement.dataset.theme = m;
    document.documentElement.style.colorScheme = m;
  }, mode);
  await getActiveFrame(page);
  await page.waitForTimeout(300);
}

async function testTokenIsolationAndControls(page, vp, mode) {
  const label = `R1-${vp.name}-${mode}`;
  await saveShot(page, `studio-${vp.name}-${mode}`);

  // Mở sheet "Nhạc & cách xưng hô"
  await page.getByRole('button', { name: 'Thêm', exact: true }).click();
  await page.getByRole('button', { name: 'Nhạc & cách xưng hô' }).click();
  const dialog = page.locator('[role="dialog"]').filter({ hasText: 'Nhạc & cách xưng hô' });
  await dialog.waitFor({ state: 'visible', timeout: 5000 });

  // Chọn một bài nhạc để hiển thị RangeSlider
  const selects = dialog.locator('button[role="combobox"]');
  assert.ok((await selects.count()) >= 2, `${label}: expected >= 2 Select triggers`);
  await selects.nth(1).click();
  const trackOpt = page.locator('[role="option"]').nth(1);
  await trackOpt.waitFor({ state: 'visible', timeout: 5000 });
  await trackOpt.click();

  const slider = dialog.locator('[role="slider"]');
  await slider.waitFor({ state: 'visible', timeout: 5000 });

  // Kiểm tra computed styles trên dialog, Select, Toggle, RangeSlider
  const styles = await dialog.evaluate((dlg) => {
    const pick = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        bg: cs.backgroundColor,
        color: cs.color,
        borderColor: cs.borderTopColor,
        borderWidth: parseFloat(cs.borderTopWidth) || 0,
        borderStyle: cs.borderTopStyle,
        outlineStyle: cs.outlineStyle,
        outlineWidth: parseFloat(cs.outlineWidth) || 0,
        outlineColor: cs.outlineColor,
      };
    };
    const sel = dlg.querySelector('button[role="combobox"]');
    const sw = dlg.querySelector('[role="switch"]');
    const swLabel = sw?.closest('label') || null;
    const thumb = dlg.querySelector('[role="slider"]');
    const track = thumb?.parentElement?.firstElementChild || null;
    return {
      dialog: pick(dlg),
      select: pick(sel),
      toggleWrap: pick(swLabel),
      toggleSwitch: pick(sw),
      sliderThumb: pick(thumb),
      sliderTrack: pick(track),
    };
  });

  for (const [part, s] of Object.entries(styles)) {
    assert.ok(s, `${label}: missing element ${part}`);
    assertNotMoss(s.bg, `${label}.${part}.bg`);
    assertNotMoss(s.color, `${label}.${part}.color`);
    assertNotMoss(s.borderColor, `${label}.${part}.borderColor`);
    assertNotMoss(s.outlineColor, `${label}.${part}.outlineColor`);
    assert.ok(s.borderWidth <= 2, `${label}.${part}: expected fine border <= 2px, got ${s.borderWidth}`);
    assert.notEqual(s.borderStyle, 'double', `${label}.${part}: unexpected double border`);
  }

  // Kiểm tra dialog không bị viền focus outline thô dày do :focus-visible unlayered
  assert.ok(
    styles.dialog.outlineStyle === 'none' || styles.dialog.outlineWidth === 0,
    `${label}: dialog has unexpected outline (${styles.dialog.outlineStyle} ${styles.dialog.outlineWidth}px)`
  );

  // Kiểm tra độ sáng/tối đúng bảng màu trung tính của .sh-studio
  const dlgBg = parseRgb(styles.dialog.bg);
  const dlgInk = parseRgb(styles.dialog.color);
  assert.ok(dlgBg && dlgInk, `${label}: invalid dialog RGB`);
  if (mode === 'light') {
    assert.ok(dlgBg.r > 235 && dlgBg.g > 235 && dlgBg.b > 235, `${label}: expected light neutral dialog bg, got ${styles.dialog.bg}`);
    assert.ok(dlgInk.r < 45 && dlgInk.g < 45 && dlgInk.b < 45, `${label}: expected dark neutral ink, got ${styles.dialog.color}`);
  } else {
    assert.ok(dlgBg.r < 45 && dlgBg.g < 45 && dlgBg.b < 45, `${label}: expected dark neutral dialog bg, got ${styles.dialog.bg}`);
    assert.ok(dlgInk.r > 220 && dlgInk.g > 220 && dlgInk.b > 220, `${label}: expected light neutral ink, got ${styles.dialog.color}`);
  }

  await saveShot(page, `music-sheet-${vp.name}-${mode}`);
  await dialog.locator('button[aria-label="Đóng"]').click();
  await dialog.waitFor({ state: 'hidden', timeout: 5000 });
}

async function testStitchWheelTimePicker(page, vp, mode) {
  const label = `R2-Wheel-${vp.name}-${mode}`;
  await selectThemeInStudio(page, 'stitch', 'Stitch');
  const frame = await openInviteInStudio(page);

  const cd = frame.locator('.sh-cd, [data-sh="countdown"]').first();
  await cd.scrollIntoViewIfNeeded();
  await cd.click({ force: true });

  const picker = page.locator('[role="dialog"][aria-label="Chỉnh ngày và giờ cưới"]');
  await picker.waitFor({ state: 'visible', timeout: 6000 });

  // Kiểm tra kích thước & không tràn viewport ở cả 320×568, 390×844, 1440×900
  const metrics = await picker.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const listboxes = Array.from(el.querySelectorAll('[role="listbox"]'));
    const cols = listboxes.map((lb) => {
      const wrap = lb.parentElement;
      const wr = wrap.getBoundingClientRect();
      return {
        label: lb.getAttribute('aria-label'),
        width: wr.width,
        height: wr.height,
        right: wr.right,
        bottom: wr.bottom,
      };
    });
    const title = el.querySelector('p')?.getBoundingClientRect() || null;
    const cancelBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Huỷ')?.getBoundingClientRect() || null;
    const applyBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Áp dụng')?.getBoundingClientRect() || null;
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      rect: { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom },
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      cols,
      title,
      cancelBtn,
      applyBtn,
    };
  });

  assert.ok(metrics.rect.x >= -0.5 && metrics.rect.y >= -0.5, `${label}: picker starts outside viewport`);
  assert.ok(metrics.rect.right <= metrics.vw + 1, `${label}: picker overflows right (${metrics.rect.right} > ${metrics.vw})`);
  assert.ok(metrics.rect.bottom <= metrics.vh + 1, `${label}: picker overflows bottom (${metrics.rect.bottom} > ${metrics.vh})`);
  assert.ok(metrics.scrollWidth <= metrics.clientWidth + 1, `${label}: horizontal overflow inside picker (${metrics.scrollWidth} > ${metrics.clientWidth})`);
  assert.equal(metrics.cols.length, 5, `${label}: expected 5 wheel columns`);
  for (const col of metrics.cols) {
    assert.ok(col.width > 20, `${label}: column ${col.label} collapsed (${col.width}px)`);
    assert.ok(col.height <= 120, `${label}: column ${col.label} overflowed vertically (${col.height}px)`);
    assert.ok(col.right <= metrics.rect.right + 1, `${label}: column ${col.label} clipped horizontally`);
  }
  assert.ok(metrics.title && metrics.title.top >= 0, `${label}: header missing/clipped`);
  assert.ok(metrics.cancelBtn && metrics.applyBtn, `${label}: action buttons missing`);
  assert.ok(metrics.applyBtn.bottom <= metrics.vh + 1, `${label}: apply button outside viewport`);

  await saveShot(page, `stitch-wheel-${vp.name}-${mode}`);

  // Kiểm tra chuyển đổi Âm lịch / Dương lịch và áp dụng
  const lunarBtn = picker.locator('button', { hasText: 'Âm lịch' });
  const solarBtn = picker.locator('button', { hasText: 'Dương lịch' });
  await lunarBtn.click();
  assert.equal(await lunarBtn.getAttribute('aria-pressed'), 'true', `${label}: lunar button not pressed`);

  const liveLine = picker.locator('[aria-live="polite"]');
  const initialSolarPreview = (await liveLine.textContent()) || '';
  assert.match(initialSolarPreview, /Dương lịch:\s*\d{2}\/\d{2}\/\d{4}/, `${label}: missing solar preview in lunar mode`);

  // Chọn ngày âm khác (option chưa được chọn) để kiểm tra cập nhật Dương lịch
  const dayList = picker.locator('[role="listbox"][aria-label="Ngày"]');
  const otherDay = dayList.locator('[role="option"][aria-selected="false"]').nth(3);
  await otherDay.click();
  const updatedSolarPreview = (await liveLine.textContent()) || '';
  assert.match(updatedSolarPreview, /Dương lịch:\s*\d{2}\/\d{2}\/\d{4}/);
  assert.notEqual(updatedSolarPreview, initialSolarPreview, `${label}: picking lunar day did not update solar readout`);

  // Đổi qua lại Dương lịch rồi quay về Âm lịch và bấm Áp dụng
  await solarBtn.click();
  assert.match((await liveLine.textContent()) || '', /Âm lịch:/);
  await lunarBtn.click();
  await picker.locator('button', { hasText: 'Áp dụng' }).click();
  await picker.waitFor({ state: 'hidden', timeout: 5000 });
}

async function testZeroFlickerDateClick(page, xemThuPosts) {
  await selectThemeInStudio(page, 'stitch', 'Stitch');
  const frame = await openInviteInStudio(page);
  const cal = frame.locator('.sh-cal').first();
  await cal.waitFor({ state: 'visible', timeout: 8000 });
  await cal.scrollIntoViewIfNeeded();

  // Gắn dấu vào iframe DOM node hiện tại để chứng minh không bị swap reload
  const { handle } = await getActiveFrame(page);
  await handle.evaluate((el) => {
    el.dataset.testIdentity = 'keep-same-iframe';
  });

  const targetDayCell = cal.locator('.sh-cal-grid > span:not(.is-day)').filter({ hasText: /^\d{1,2}$/ }).nth(4);
  const pickedNum = ((await targetDayCell.textContent()) || '').trim();
  const prevTarget = await frame.locator('.sh-cd, [data-sh="countdown"]').first().getAttribute('data-target');
  const prePosts = xemThuPosts.length;

  await targetDayCell.click();
  await page.waitForTimeout(550);

  assert.equal(xemThuPosts.length, prePosts, `Zero-flicker: expected 0 POST /api/xem-thu/ reloads, got ${xemThuPosts.length - prePosts}`);
  const stillSameNode = await handle.evaluate((el) => el.dataset.testIdentity === 'keep-same-iframe');
  assert.equal(stillSameNode, true, 'Zero-flicker: active iframe node was replaced/reloaded');

  const activeDayText = ((await cal.locator('.sh-cal-grid .is-day').first().textContent()) || '').trim();
  assert.equal(activeDayText, pickedNum, `Zero-flicker: expected .is-day "${pickedNum}", got "${activeDayText}"`);

  const nextTarget = await frame.locator('.sh-cd, [data-sh="countdown"]').first().getAttribute('data-target');
  assert.notEqual(nextTarget, prevTarget, 'Zero-flicker: countdown data-target did not update in-place');
}

async function testPhotoSyncAndInPlacePick(page, testPngPath) {
  await selectThemeInStudio(page, 'hiyori-b', 'Hiyori');
  const frame = await openInviteInStudio(page);

  // Tìm ảnh nội dung hợp lệ (.hy-art img trên Hiyori)
  const targetImg = frame.locator('.hy-art img').first();
  const samplePhotos = await frame.locator('img').evaluateAll(imgs => imgs.map(img => img.src));
  assert.ok(new Set(samplePhotos).size >= 8, 'Hiyori should show its complete demo before the first upload');
  await targetImg.scrollIntoViewIfNeeded();
  await targetImg.waitFor({ state: 'visible', timeout: 8000 });

  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 8000 }),
    targetImg.click({ force: true }),
  ]);
  await chooser.setFiles(testPngPath);

  await page.waitForFunction((samples) => {
    const active = document.querySelector('iframe.pointer-events-auto');
    const images = Array.from(active?.contentDocument?.images || []);
    return images.some(im => im.src.startsWith('blob:') && im.complete && im.naturalWidth > 0)
      && !images.some(im => samples.includes(im.src));
  }, samplePhotos, { timeout: 15000 });

  // Mở ngăn Ảnh để kiểm tra đồng bộ vào danh sách ảnh nháp và thêm thêm 1 ảnh qua uploader
  await page.locator('nav[aria-label="Công cụ chỉnh thiệp"] button', { hasText: /^Ảnh$/ }).click();
  const dialog = page.locator('[role="dialog"]').filter({ hasText: 'Ảnh cưới' });
  await dialog.waitFor({ state: 'visible', timeout: 5000 });
  await dialog.locator('img[src^="blob:"]').first().waitFor({ state: 'visible', timeout: 8000 });
  const initialDraftCount = await dialog.locator('img[src^="blob:"]').count();
  assert.ok(initialDraftCount >= 1, 'Photo sync: in-place picked image did not sync to draft photo list');

  await dialog.locator('input[type="file"][aria-label="Tải ảnh cưới nháp"]').setInputFiles(testPngPath);
  await page.waitForFunction(
    (expected) => {
      const dlg = document.querySelector('[role="dialog"]');
      return dlg ? dlg.querySelectorAll('img[src^="blob:"]').length >= expected : false;
    },
    initialDraftCount + 1,
    { timeout: 10000 }
  );

  await dialog.locator('button[aria-label="Đóng"]').click();
  await dialog.waitFor({ state: 'hidden', timeout: 5000 });
}

async function testSpecialThemes(page, session, testPngPath) {
  const specials = [
    { id: 'hiyori-b', label: 'Hiyori' },
    { id: 'phong-thu', label: 'Phong' },
    { id: 'xitie-chinese', label: 'Song' },
    { id: 'botanical-pressed-wildflower', label: 'Hoa Đồng Nội' },
  ];

  for (const spec of specials) {
    session.clearErrors();
    await selectThemeInStudio(page, spec.id, spec.label);
    const frame = await openInviteInStudio(page);
    session.assertClean(`Special theme open (${spec.id})`);

    if (spec.id === 'hiyori-b') {
      const heroImg = frame.locator('.hy-art img').first();
      await heroImg.waitFor({ state: 'visible', timeout: 8000 });
      // Bấm tiêu đề h1 có .hy-stamp phải mở hộp 2 ô tên cô dâu/chú rể mà không làm mất .hy-stamp
      const h1 = frame.locator('h1:has(.hy-stamp)').first();
      if (await h1.count()) {
        await h1.scrollIntoViewIfNeeded();
        // Tâm h1 là con dấu trang trí aria-hidden. Chạm đúng chữ tên đầu tiên.
        const position = await h1.evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el.firstChild);
          const text = range.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          return { x: text.left - box.left + text.width / 2, y: text.top - box.top + text.height / 2 };
        });
        await h1.click({ position });
        const coupleForm = page.locator('form', { hasText: 'Tên hai bạn' });
        await coupleForm.waitFor({ state: 'visible', timeout: 5000 });
        await coupleForm.locator('button', { hasText: 'Huỷ' }).click();
        assert.ok((await frame.locator('h1 .hy-stamp').count()) > 0, 'hiyori-b: .hy-stamp was lost');
      }
    } else if (spec.id === 'phong-thu') {
      // Đổi ảnh trên .pb-anh hoặc .khung-anh và kiểm tra .ky/.pt-tu an toàn
      const ky = frame.locator('#cam-on .ky, .ky').first();
      if (await ky.count()) {
        await ky.scrollIntoViewIfNeeded();
        await ky.click({ force: true });
        const coupleForm = page.locator('form', { hasText: 'Tên hai bạn' });
        await coupleForm.waitFor({ state: 'visible', timeout: 5000 });
        await coupleForm.locator('button', { hasText: 'Huỷ' }).click();
        // Không mở ô textarea inline phá hỏng các span con
        assert.equal(await page.locator('textarea').count(), 0, 'phong-thu: .ky opened destructive inline textarea');
      }
    } else if (spec.id === 'xitie-chinese') {
      const hallH1 = frame.locator('#sanh h1').first();
      await hallH1.scrollIntoViewIfNeeded();
      await hallH1.click({ force: true });
      const coupleForm = page.locator('form', { hasText: 'Tên hai bạn' });
      await coupleForm.waitFor({ state: 'visible', timeout: 5000 });
      await coupleForm.locator('button', { hasText: 'Huỷ' }).click();
      assert.ok((await frame.locator('#sanh h1 i').count()) > 0, 'xitie-chinese: #sanh h1 <i>&</i> was lost');

      // Chạm thumbnail strip không được mở hộp chọn file
      const thumbImg = frame.locator('.photo-strip-thumbs img').first();
      if (await thumbImg.count()) {
        let chooserOpened = false;
        const onChooser = () => { chooserOpened = true; };
        page.once('filechooser', onChooser);
        await thumbImg.scrollIntoViewIfNeeded();
        await thumbImg.click({ force: true });
        await page.waitForTimeout(250);
        page.off('filechooser', onChooser);
        assert.equal(chooserOpened, false, 'xitie-chinese: clicking thumbnail unexpectedly opened file picker');
      }
    } else if (spec.id === 'botanical-pressed-wildflower') {
      const mainDate = frame.locator('.bf-date.is-main, .bf-ev-time').first();
      await mainDate.scrollIntoViewIfNeeded();
      await mainDate.click({ force: true });
      const picker = page.locator('[role="dialog"][aria-label="Chỉnh ngày và giờ cưới"]');
      await picker.waitFor({ state: 'visible', timeout: 5000 });
      await picker.locator('button', { hasText: 'Huỷ' }).click();
      await picker.waitFor({ state: 'hidden', timeout: 5000 });

      // Đổi ảnh trên .bf-hero-wrap nếu có
      const bfImg = frame.locator('.bf-hero-wrap img').first();
      if (await bfImg.count()) {
        await bfImg.scrollIntoViewIfNeeded();
        const [chooser] = await Promise.all([
          page.waitForEvent('filechooser', { timeout: 6000 }),
          bfImg.click({ force: true }),
        ]);
        await chooser.setFiles(testPngPath);
        await frame.waitForTimeout(300);
      }
    }

    session.assertClean(`Special theme interaction (${spec.id})`);
  }
}

async function testChecklistAndStyleFilter(page) {
  // R3c: Checklist navigation inside "Lưu & gửi khách"
  await page.locator('header button', { hasText: /Gửi$/ }).click();
  const publishDlg = page.locator('[role="dialog"]').filter({ hasText: 'Lưu & gửi khách' });
  await publishDlg.waitFor({ state: 'visible', timeout: 5000 });

  // 1) Đường dẫn -> focus #st-slug
  await publishDlg.getByRole('button', { name: 'Đường dẫn', exact: true }).click();
  await page.waitForFunction(() => document.activeElement?.id === 'st-slug', null, { timeout: 3000 });

  // 2) Ngày & địa điểm -> chuyển sang Lịch lễ
  await publishDlg.locator('button', { hasText: 'Ngày & địa điểm' }).click();
  const eventsDlg = page.locator('[role="dialog"]').filter({ hasText: 'Lịch lễ' });
  await eventsDlg.waitFor({ state: 'visible', timeout: 5000 });
  await eventsDlg.locator('button[aria-label="Đóng"]').click();
  await eventsDlg.waitFor({ state: 'hidden', timeout: 5000 });

  // 3) Tên hai bạn -> đóng sheet và mở hộp sửa tên cô dâu/chú rể
  await page.locator('header button', { hasText: /Gửi$/ }).click();
  await publishDlg.waitFor({ state: 'visible', timeout: 5000 });
  await publishDlg.locator('button', { hasText: 'Tên hai bạn' }).click();
  const coupleForm = page.locator('form', { hasText: 'Tên hai bạn' });
  await coupleForm.waitFor({ state: 'visible', timeout: 5000 });
  await coupleForm.locator('button', { hasText: 'Huỷ' }).click();

  // R3d: Bộ lọc phong cách trong TemplatePickerPopover
  const trigger = page.locator('nav[aria-label="Công cụ chỉnh thiệp"] button[aria-haspopup="dialog"]').first();
  await trigger.click();
  const popover = page.locator('[role="dialog"]').filter({ has: page.locator('input[placeholder="Tìm mẫu thiệp..."]') }).last();
  await popover.waitFor({ state: 'visible', timeout: 5000 });
  const search = popover.locator('input[type="search"]');
  await search.fill('');

  const styleGroup = popover.locator('[role="group"][aria-label*="phong cách" i], [aria-label*="phong cách" i]').first();
  const styleButtons = (await styleGroup.count()) ? styleGroup.locator('button') : popover.locator('button:not(:has(img))');

  const countAll = await popover.locator('img').count();
  await styleButtons.filter({ hasText: 'Hoa lá' }).first().click();
  await page.waitForTimeout(120);
  const countFloral = await popover.locator('img').count();
  assert.ok(countFloral > 0 && countFloral < countAll, `Style filter "Hoa lá": expected 0 < ${countFloral} < ${countAll}`);
  assert.ok((await popover.locator('button', { hasText: 'Hoa Đồng Nội' }).count()) > 0, 'Style filter "Hoa lá" missing Hoa Đồng Nội');

  await styleButtons.filter({ hasText: 'Truyền thống' }).first().click();
  await page.waitForTimeout(120);
  const countTrad = await popover.locator('img').count();
  assert.ok(countTrad > 0 && countTrad < countAll, `Style filter "Truyền thống": expected 0 < ${countTrad} < ${countAll}`);

  await styleButtons.filter({ hasText: 'Tất cả' }).first().click();
  await page.waitForTimeout(120);
  assert.equal(await popover.locator('img').count(), countAll, 'Style filter "Tất cả" did not restore full list');
  await page.keyboard.press('Escape');
}

async function run() {
  const { webUrl } = parseArgs(process.argv.slice(2));
  const tmpPng = join(tmpdir(), `sayhello-test-${Date.now()}.png`);
  writeFileSync(tmpPng, createGeometricTestPng());
  mkdirSync(SHOTS_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });

  const failures = [];
  let passed = 0;

  async function check(name, fn) {
    const t0 = Date.now();
    try {
      await fn();
      passed++;
      console.log(`PASS  ${name} (${Date.now() - t0}ms)`);
    } catch (err) {
      failures.push({ name, error: err?.stack || err?.message || String(err) });
      console.error(`FAIL  ${name}\n      ${err?.message || err}`);
    }
  }

  try {
    // Kiểm tra toàn bộ 3 kích thước × 2 chế độ Sáng/Tối cho R1 & R2 WheelTimePicker + ảnh chụp
    for (const vp of VIEWPORTS) {
      for (const mode of MODES) {
        await check(`Matrix [${vp.name} · ${mode}] R1 tokens + R2 Stitch WheelTimePicker`, async () => {
          const session = await createSession(browser, webUrl, vp, mode);
          try {
            await verifyStudioReady(session.page, webUrl, mode);
            await testTokenIsolationAndControls(session.page, vp, mode);
            await testStitchWheelTimePicker(session.page, vp, mode);
            session.assertClean(`Matrix ${vp.name} ${mode}`);
          } finally {
            await session.ctx.close();
          }
        });
      }
    }

    // Kiểm tra R2 Zero-flicker + R3a Photo sync + R3b Special DOM Themes + R3c/d Checklist & Style Filter
    await check('Desktop [1440x900 · light] Zero-flicker date click, Photo sync, Special DOM themes, Checklist & Style filter', async () => {
      const vp = VIEWPORTS[0];
      const session = await createSession(browser, webUrl, vp, 'light');
      try {
        await verifyStudioReady(session.page, webUrl, 'light');
        await testZeroFlickerDateClick(session.page, session.xemThuPosts);
        await testPhotoSyncAndInPlacePick(session.page, tmpPng);
        await testChecklistAndStyleFilter(session.page);
        await testSpecialThemes(session.page, session, tmpPng);
        session.assertClean('Desktop UX suite');
      } finally {
        await session.ctx.close();
      }
    });

    // Kiểm tra SPA navigation từ / (.trang-chu) -> /tao-thiep/ không làm rò rỉ token xanh rêu
    await check('SPA navigation [/ -> /tao-thiep/] dark mode token isolation', async () => {
      const session = await createSession(browser, webUrl, VIEWPORTS[0], 'dark');
      try {
        await session.page.goto(`${webUrl}/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await session.page.locator('.trang-chu').waitFor({ state: 'visible', timeout: 15000 });
        const cta = session.page.locator('a[href*="/tao-thiep"]').first();
        await cta.click();
        await session.page.locator('.sh-studio header').waitFor({ state: 'visible', timeout: 20000 });
        await getActiveFrame(session.page);
        await testTokenIsolationAndControls(session.page, { name: 'spa-1440x900', ...VIEWPORTS[0] }, 'dark');
        session.assertClean('SPA navigation');
      } finally {
        await session.ctx.close();
      }
    });
  } finally {
    await browser.close().catch(() => {});
    rmSync(tmpPng, { force: true });
  }

  console.log(`\nSummary: PASS=${passed} FAIL=${failures.length}`);
  console.log(`Screenshots saved under: ${resolve(SHOTS_DIR)}`);
  if (failures.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

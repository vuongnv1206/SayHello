import { resolveOrStartServers } from './e2e/lib/servers.mjs';
import { runPool } from './e2e/lib/pool.mjs';
import { assertFiveSecondDiscoverability, instantScrollTo } from './e2e/lib/assertions.mjs';
// Kiểm tra tự động toàn bộ thiệp trên cả máy tính (1440x900) và điện thoại (390x844),
// ở cả 3 mức chuyển động (cinematic, standard, lite) và phân nhóm khách (?n=).
//   node tests/smoke.mjs [gốc=http://localhost:3000] [thư mục ảnh chụp]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { discoverThemes } from './e2e/lib/registries.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node tests/smoke.mjs [baseUrl=http://localhost:3000] [shotsDir] [--themes=id,id] [--mode=start]');
  process.exit(0);
}

const posArgs = args.filter(a => !a.startsWith('--'));
const externalUrl = (posArgs[0] || 'http://localhost:3000').replace(/\/$/, '');
const SHOTS = posArgs[1] || '';
const GUEST = 'Chị Lan';

if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const ALLOWED_EXTERNAL_ERRORS = /(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|vietqr|fonts\.googleapis|fonts\.gstatic|maps\.google)/i;
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false, hasTouch: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'mobile-320', width: 320, height: 568, isMobile: true, hasTouch: true },
];

async function createTrackedContext(browser, vp, tier) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.isMobile ? 2 : 1,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    reducedMotion: tier === 'lite' ? 'reduce' : 'no-preference',
  });
  await ctx.route('**/script.google.com/**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
  );
  await ctx.route('https://www.google.com/maps/**', route =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Map</title>' })
  );
  await ctx.route('https://fonts.googleapis.com/**', route =>
    route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '' })
  );
  await ctx.route('https://fonts.gstatic.com/**', route => route.abort());

  const page = await ctx.newPage();
  const errors = [];
  const baseOrigin = new URL(BASE).origin;

  page.on('pageerror', e => errors.push('Lỗi JS: ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const loc = m.location()?.url || '';
    const txt = `${m.text()} ${loc}`;
    if (!ALLOWED_EXTERNAL_ERRORS.test(txt)) {
      errors.push('console: ' + (loc && !m.text().includes(loc) ? `${m.text()} (${loc})` : m.text()));
    }
  });
  page.on('requestfailed', req => {
    try {
      if (new URL(req.url()).origin !== baseOrigin) return;
      const reason = req.failure()?.errorText || 'failed';
      if (reason === 'net::ERR_ABORTED') return;
      errors.push(`requestfailed (${reason}): ${req.url()}`);
    } catch {}
  });
  page.on('response', r => {
    try {
      if (r.status() >= 400 && new URL(r.url()).origin === baseOrigin) errors.push(`${r.status()} ${r.url()}`);
    } catch {}
  });

  return { ctx, page, errors };
}

async function checkSmallText(page, minPx = 13) {
  return page.evaluate(min => {
    const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'TEMPLATE', 'OPTION']);
    const isHidden = el => {
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true') return true;
        if (cur.classList.contains('sh-sr') || (cur.classList.contains('sh-gate') && cur.hidden)) return true;
        const cs = getComputedStyle(cur);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.05) return true;
      }
      return false;
    };
    const bad = [];
    for (const el of document.body?.querySelectorAll('*') || []) {
      if (skip.has(el.tagName) || el.closest('svg')) continue;
      let txt = '';
      for (const n of el.childNodes) if (n.nodeType === 3) txt += n.textContent;
      txt = txt.replace(/\s+/g, ' ').trim();
      if (!/\p{L}{2,}/u.test(txt)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || isHidden(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (Number.isFinite(fs) && fs < min) bad.push(`${el.tagName.toLowerCase()}(${fs}px): "${txt.slice(0, 24)}"`);
    }
    return bad;
  }, minPx);
}

async function checkVestibular(page, tier) {
  if (tier !== 'lite') return []; // chuyển động ở mức thường được tự do
  return page.evaluate(isLite => {
    const isVis = el => {
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        if (cur.classList.contains('sh-gate') && cur.hidden) return false;
        const cs = getComputedStyle(cur);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.05) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const issues = [];
    for (const anim of document.getAnimations()) {
      if (anim.playState !== 'running') continue;
      const timing = anim.effect?.getComputedTiming?.();
      if (!timing || timing.iterations !== Infinity) continue;
      const target = anim.effect?.target;
      if (!target || !isVis(target)) continue;
      if (!isLite && (target.matches?.('.sh-music[aria-pressed="true"] i') || target.closest?.('.sh-music[aria-pressed="true"]'))) continue;
      const r = target.getBoundingClientRect();
      if (!isLite && r.width <= 28 && r.height <= 28 && /pulse/i.test(anim.animationName || '')) continue;
      issues.push(`infinite animation "${anim.animationName}" on ${target.tagName.toLowerCase()}.${target.className}`);
    }
    for (const el of document.querySelectorAll('.sh-scene, .sh-scene > *, .sh-scene div, .sh-scene img, article, figure, .ptl-plate, .th-plate, .ptl-css > *, .th-css > *, .card, .ticket:not(.torn), h1, h2, p, form')) {
      if (!isVis(el) || el.closest('.clap, .lever, .pop, .sh-music')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      const cs = getComputedStyle(el);
      const t = cs.transform;
      if (!t || t === 'none') continue;
      // Hoạ tiết không chữ, không bấm được (hoa góc, kim chỉ giờ) xoay cố định thì không ảnh hưởng đọc
      if (cs.pointerEvents === 'none' && !el.textContent.trim()) continue;
      try {
        const m = new DOMMatrix(t);
        // Lật gương (scaleX(-1)) không phải nghiêng: bỏ phần lật trước khi đo góc xoay
        const lat = m.a * m.d - m.b * m.c < 0;
        const deg = Math.max(
          Math.abs((lat ? Math.atan2(-m.b, -m.a) : Math.atan2(m.b, m.a)) * 180 / Math.PI),
          Math.abs(Math.asin(Math.max(-1, Math.min(1, m.m13))) * 180 / Math.PI),
          Math.abs(Math.asin(Math.max(-1, Math.min(1, m.m23))) * 180 / Math.PI)
        );
        if (deg > 6.2) issues.push(`tilt ${deg.toFixed(1)}deg on ${el.tagName.toLowerCase()}.${el.className}`);
      } catch {}
    }
    if (isLite) {
      const webgl = [...document.querySelectorAll('canvas')].filter(c => !c.classList.contains('fx-canvas') && getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 100);
      if (webgl.length) issues.push(`${webgl.length} WebGL canvas active in lite mode`);
      if (document.querySelectorAll('.pin-spacer').length) issues.push('.pin-spacer active in lite mode');
    }
    return issues;
  }, tier === 'lite');
}

const allThemes = await discoverThemes();
const requestedIds = args.find(arg => arg.startsWith('--themes='))?.slice('--themes='.length).split(',').filter(Boolean);
if (requestedIds) for (const id of requestedIds) {
  if (!allThemes.some(theme => theme.id === id)) throw new Error(`Unknown smoke theme: ${id}`);
}
const themes = requestedIds ? allThemes.filter(theme => requestedIds.includes(theme.id)) : allThemes;
if (!themes.length) {
  console.error('Không tìm thấy mẫu nào trong packages/themes/');
  process.exit(1);
}

const server = args.includes('--mode=start') ? await resolveOrStartServers({ mode: 'start' }) : null;
const BASE = server?.webUrl ?? externalUrl;
const failures = [];
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  await runPool(themes, async theme => {

    for (const vp of VIEWPORTS) {
      for (const tier of ['cinematic', 'standard', 'lite']) {
        const { ctx, page, errors } = await createTrackedContext(browser, vp, tier);
        const shot = async name => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${theme.id}-${vp.name}-${tier}-${name}.png`) }); };

        try {
          await page.goto(`${BASE}/demo/${theme.id}/?k=${encodeURIComponent(GUEST)}&tier=${tier}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, { timeout: 20000 })
            .catch(() => errors.push('runtime không khởi động (thiếu sh-ready)'));

          const actualMotion = await page.getAttribute('html', 'data-motion');
          if (actualMotion !== tier) errors.push(`data-motion="${actualMotion}", mong đợi "${tier}"`);

          const guestText = (await page.locator('[data-guest]').first().textContent().catch(() => '') || '').trim();
          if (guestText !== GUEST) errors.push(`tên khách trên bìa là "${guestText}" != "${GUEST}"`);
          await shot('0-bia');

          // Mở bìa bằng selector theo hợp đồng engine
          const gateCount = await page.locator('.sh-gate').count();
          if (gateCount > 0) {
            // Nghi thức mở dài (data-ritual): mức standard đi hết nghi thức, các mức khác bấm bỏ qua và đo <= 900ms
            const ritual = (await page.locator('.sh-gate [data-ritual]').count()) > 0;
            const fullRitual = ritual && tier === 'standard';
            const explicit = page.locator('.sh-gate [data-open]').first();
            const cta = ritual
              ? page.locator(fullRitual ? '.sh-gate [data-ritual]' : '.sh-gate [data-skip]').first()
              : (await explicit.count()) > 0
                ? explicit
                : page.locator('.sh-gate button, .sh-gate [role="button"], .sh-gate .lever, .sh-gate .ptl-switch, .sh-gate .th-open-btn').first();
            await cta.waitFor({ state: 'visible', timeout: 5000 });
            if (ritual && !(await page.locator('.sh-gate [data-skip]').first().evaluate(el => {
              const r = el.getBoundingClientRect();
              return r.top >= 0 && r.bottom <= window.innerHeight + 1;
            }))) errors.push('nút bỏ qua nghi thức mở không nằm trên màn đầu');
            const t0 = Date.now();
            await cta.click({ force: true });
            await page.waitForFunction(() => document.documentElement.classList.contains('sh-open'), null, { timeout: fullRitual ? 20000 : 8000 })
              .catch(() => errors.push('bìa không mở sau khi kích hoạt CTA'));
            const unlockMs = Date.now() - t0;
            if (!fullRitual && unlockMs > 900) {
              errors.push(`mở bìa mất ${unlockMs}ms (> 900ms)`);
            }
            await page.waitForFunction(() => {
              const g = document.querySelector('.sh-gate');
              return !g || g.hidden || getComputedStyle(g).display === 'none';
            }, null, { timeout: 8000 }).catch(() => errors.push('bìa không ẩn sau khi mở'));
          }

          // 5s discoverability check
          const {kind, groom, bride, date, city, events} = theme.demo;
          await assertFiveSecondDiscoverability(page, {
            kind, groomShort:groom?.short, brideShort:bride?.short, date, city,
            venue:events?.[0]?.venue, label:theme.id,
          }).catch(error => errors.push(error.message));

          // Cuộn toàn trang
          const total = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0));
          for (let y = 0; y <= total; y += 360) {
            await page.evaluate(pos => window.scrollTo({ top: pos, behavior: 'instant' }), y);
            await page.waitForTimeout(45);
          }
          await shot('1-full');

          // Kiểm tra tràn ngang
          const overflow = await page.evaluate(
            vpWidth => Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0, window.innerWidth) > vpWidth + 2,
            vp.width
          );
          if (overflow) errors.push(`tràn ngang ở ${vp.width}x${vp.height}`);

          // Kiểm tra cỡ chữ >= 13px
          const smallFonts = await checkSmallText(page, 13);
          if (smallFonts.length) {
            errors.push(`chữ < 13px: ${smallFonts.slice(0, 3).join(', ')}`);
          }

          // Kiểm tra chống chóng mặt (vestibular comfort)
          const vestIssues = await checkVestibular(page, tier);
          if (vestIssues.length) {
            errors.push(`vestibular: ${vestIssues.slice(0, 2).join('; ')}`);
          }

          if (kind !== 'bao-hy') {
            // Quick Info (#sh-quick)
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await page.waitForTimeout(150);
            const stillAway = await page.evaluate(() => document.querySelector('.sh-quick-btn')?.classList.contains('is-away'));
            if (stillAway) {
              await page.evaluate(() => window.scrollTo({ top: 30, behavior: 'instant' }));
              await page.waitForTimeout(80);
              await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            }
            await page.waitForFunction(
              () => {
                const qb = document.querySelector('.sh-quick-btn');
                return !qb || !qb.classList.contains('is-away');
              },
              null,
              { timeout: 3000 }
            ).catch(() => errors.push('.sh-quick-btn vẫn giữ .is-away'));
            await page.waitForTimeout(360);
            const quickBtn = page.locator('[data-sh="quick-open"]').first();
            await quickBtn.waitFor({ state: 'visible', timeout: 4000 });
            await quickBtn.click({ timeout: 5000 });
            await page.locator('#sh-quick').waitFor({ state: 'visible', timeout: 3000 });
            const quickEvents = await page.locator('#sh-quick [data-ev]').count();
            if (quickEvents < 1) errors.push('#sh-quick thiếu danh sách buổi lễ [data-ev]');

            const sceneRsvpCount = await page.locator('.sh-scene form[data-sh="rsvp"]').count();
            if (sceneRsvpCount > 0) {
              await page.locator('#sh-quick [data-sh="quick-close"]').first().click({ timeout: 4000 });
              await page.locator('#sh-quick').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
            }

            // RSVP theo hợp đồng engine
            const rsvpForm = sceneRsvpCount > 0
              ? page.locator('.sh-scene form[data-sh="rsvp"]').first()
              : page.locator('#sh-quick form[data-sh="rsvp"]').first();
            await instantScrollTo(rsvpForm);
            const rsvpName = await rsvpForm.locator('input[name="name"]').inputValue();
            if (rsvpName !== GUEST) errors.push(`ô tên RSVP là "${rsvpName}" != "${GUEST}"`);
            await rsvpForm.locator('label:has([name=attend][value="Có"])').click();
            await rsvpForm.locator('[type="submit"]').click({ timeout: 5000 });
            await page.waitForFunction(
              sel => /Cảm ơn/.test(document.querySelector(sel)?.textContent || ''),
              sceneRsvpCount > 0 ? '.sh-scene form[data-sh="rsvp"] .sh-msg' : '#sh-quick form[data-sh="rsvp"] .sh-msg',
              { timeout: 6000 }
            ).catch(() => errors.push('gửi RSVP không hiện "Cảm ơn"'));

            if (sceneRsvpCount === 0) {
              await page.locator('#sh-quick [data-sh="quick-close"]').first().click({ timeout: 4000 }).catch(() => {});
            }
          }

          // Lời chúc (nếu mẫu có)
          const wishForm = page.locator('form[data-sh="wish"]').first();
          if (await wishForm.count()) {
            await instantScrollTo(wishForm);
            await wishForm.locator('textarea[name="message"]').fill('Chúc hai bạn trăm năm hạnh phúc!');
            await wishForm.locator('[type="submit"]').click({ timeout: 5000 });
            await page.waitForFunction(
              () => /Cảm ơn/.test(document.querySelector('form[data-sh="wish"] .sh-msg')?.textContent || ''),
              null,
              { timeout: 6000 }
            ).catch(() => errors.push('gửi lời chúc không thành công'));
          }
        } catch (err) {
          errors.push((err?.message || String(err)).split('\n')[0]);
        } finally {
          await ctx.close();
        }

        const label = `${theme.id} · ${vp.name} · ${tier}`;
        if (errors.length) {
          console.log(`✗ ${label}`);
          errors.forEach(e => console.log('   ' + e));
          failures.push(...errors.map(e => `${label}: ${e}`));
        } else {
          console.log(`✓ ${label}`);
        }
      }
    }

    // Nhóm khách ?n= trên cả desktop & mobile với đầy đủ listener lỗi
    for (const vp of VIEWPORTS) {
      const { ctx, page, errors } = await createTrackedContext(browser, vp, 'standard');
      try {
        await page.goto(`${BASE}/demo/${theme.id}/?n=nha-gai&open=1`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, { timeout: 20000 });
        const nhaGai = theme.demo?.guestGroups?.find(g => g.id === 'nha-gai');
        if (nhaGai) {
          const noteHidden = await page.$eval('[data-sh="group-note"]', el => el.hidden);
          if (noteHidden) errors.push('không hiện [data-sh="group-note"] cho ?n=nha-gai');
          if ((theme.demo.events || []).length >= 2 && Array.isArray(nhaGai.events) && nhaGai.events.length > 0) {
            const expected = nhaGai.events.map(String);
            const shown = await page.$$eval('#sh-quick [data-ev]', els => els.filter(e => !e.hidden).map(e => e.dataset.ev));
            if ([...shown].sort().join(',') !== [...expected].sort().join(',')) {
              errors.push(`nhóm nha-gai thấy buổi [${shown.join(',')}] (mong đợi [${expected.join(',')}]) trong #sh-quick`);
            }
          }
        }

        await page.goto(`${BASE}/demo/${theme.id}/?n=khong-co&open=1`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForFunction(() => document.documentElement.classList.contains('sh-ready'), null, { timeout: 20000 });
        const unknownHidden = await page.$$eval('#sh-quick [data-ev][hidden]', els => els.length);
        if (unknownHidden > 0) errors.push('mã nhóm lạ ?n=khong-co vẫn ẩn buổi lễ');
      } catch (err) {
        errors.push((err?.message || String(err)).split('\n')[0]);
      } finally {
        await ctx.close();
      }
      const label = `${theme.id} · ${vp.name} · nhóm khách`;
      if (errors.length) {
        console.log(`✗ ${label}`);
        errors.forEach(e => console.log('   ' + e));
        failures.push(...errors.map(e => `${label}: ${e}`));
      } else {
        console.log(`✓ ${label}`);
      }
    }
  });
  for (const badPath of ['/demo/toString/', '/demo/__proto__/', '/demo/constructor/', '/demo/valueOf/', '/demo/toString/foo/']) {
    try {
      const r = await fetch(`${BASE}${badPath}`, { redirect: 'follow' });
      if (r.status !== 404) {
        const msg = `${badPath}: trả về ${r.status} (mong đợi 404)`;
        console.log(`✗ ${msg}`);
        failures.push(msg);
      }
    } catch (err) {
      failures.push(`${badPath}: ${err?.message || err}`);
    }
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await server?.stop();
  }
}

if (failures.length) {
  console.log(`\n${failures.length} lỗi`);
  process.exit(1);
}
console.log(`\nThiệp ổn (${themes.length} mẫu)`);

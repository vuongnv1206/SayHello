import { chromium } from 'playwright';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [input, ...options] = process.argv.slice(2);
const usage = 'npm run inspect:source -- "https://example.org/demo" [--open=selector] [--scroll] [--screenshots]';
const url = URL.parse(input);
const trigger = options.find(arg => arg.startsWith('--open='))?.slice(7);
if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
    options.some(arg => !['--scroll', '--screenshots'].includes(arg) && !/^--open=.+/.test(arg))) {
  console.error(usage);
  process.exit(1);
}

// Runs inside the page. Capture Web Animations before short transitions disappear.
function observeMotion() {
  const seen = new WeakSet();
  const records = [];
  window.__sayhelloMotion = records;
  function sample() {
    if (records.length >= 500) return;
    for (const animation of document.getAnimations()) {
      if (records.length >= 500) return;
      if (seen.has(animation) || !animation.effect?.getKeyframes) continue;
      seen.add(animation);
      const effect = animation.effect;
      const target = effect.target;
      records.push({
        at: performance.now(), name: animation.animationName || animation.transitionProperty || animation.id,
        target: target?.tagName, id: target?.id, classes: target?.getAttribute('class'),
        timing: effect.getTiming(), frames: effect.getKeyframes()
      });
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

function snapshot() {
  const media = new Set();
  const styles = [];
  const unreadable = [];
  function visit(rules) {
    for (const rule of rules) {
      if (rule.media) media.add(rule.media.mediaText);
      if (rule.cssRules) visit(rule.cssRules);
    }
  }
  for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) {
    try {
      visit(sheet.cssRules);
      styles.push([...sheet.cssRules].map(rule => rule.cssText).join('\n'));
    } catch { unreadable.push(sheet.href); }
  }
  const globals = {};
  for (const name of ['gsap', 'ScrollTrigger', 'THREE', 'Lenis', 'lottie', 'Swiper', 'anime']) {
    const lib = window[name];
    if (lib) globals[name] = String(lib.version ?? lib.REVISION ?? 'present');
  }
  return {
    styles, unreadable, media: [...media], globals,
    animations: window.__sayhelloMotion,
    svg: [...document.querySelectorAll('svg')].map(node => node.outerHTML),
    canvas: [...document.querySelectorAll('canvas')].map(node => [node.width, node.height]),
    scripts: [...document.scripts].map(node => node.src || '[inline]'),
    frames: [...document.querySelectorAll('iframe')].map(node => node.src)
  };
}

async function inspect(browser, root, width, height) {
  const dir = join(root, String(width));
  await mkdir(dir);
  const save = (name, data) => writeFile(join(dir, name), typeof data === 'string' || Buffer.isBuffer(data)
    ? data : JSON.stringify(data, (_, v) => typeof v === 'number' && !Number.isFinite(v) ? String(v) : v, 2));
  const mobile = width < 600;
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, acceptDownloads: false,
    ...(mobile && { userAgent: 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' })
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.addInitScript(observeMotion);
  const network = [], pending = [], issues = [];
  page.on('requestfailed', req => network.push({ url: req.url(), type: req.resourceType(), error: req.failure()?.errorText }));
  page.on('response', response => {
    const type = response.request().resourceType();
    const mime = response.headers()['content-type'] || '';
    const item = { url: response.url(), type, mime, status: response.status() };
    const index = network.push(item);
    const ext = ({ script: 'js', stylesheet: 'css' })[type] ||
      (mime.includes('image/svg+xml') ? 'svg' : /\.(glsl|vert|frag)(\?|$)/i.test(item.url) ? 'glsl' : null);
    if (!ext || !response.ok()) return;
    // Keep external code inert. Never export cookies, request bodies or API responses.
    const file = index + '.' + ext + '.txt';
    pending.push(response.body().then(body => save(file, body)).then(() => { item.file = file; })
      .catch(error => { item.error = error.message; issues.push(file); }));
  });
  async function capture(stage) {
    const state = await page.evaluate(snapshot);
    const { styles, ...info } = state;
    await save(stage + '.dom.txt', await page.content());
    await save(stage + '.css.txt', styles.join('\n'));
    await save(stage + '.json', info);
    if (options.includes('--screenshots')) await page.screenshot({ path: join(dir, stage + '.png') });
  }
  try {
    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!response?.ok()) throw new Error('HTTP ' + response?.status());
    await save('index.html.txt', await response.body());
    await page.waitForLoadState('load').catch(() => issues.push('load timeout'));
    await page.waitForTimeout(750);
    await capture('initial');
    if (trigger) {
      const control = page.locator(trigger);
      if (mobile) await control.tap();
      else await control.click();
      await page.waitForTimeout(1500);
      await capture('opened');
    }
    if (options.includes('--scroll')) {
      for (let i = 0; i < 30; i++) {
        await page.mouse.wheel(0, Math.round(height * 0.8));
        await page.waitForTimeout(200);
        if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) break;
      }
      await page.waitForTimeout(750);
      await capture('scrolled');
    }
  } catch (error) { issues.push(error.message); }
  finally {
    page.removeAllListeners('response');
    await context.close();
    await Promise.all(pending);
    await save('network.json', network);
    await save('issues.json', issues);
  }
  console.log(width, network.length, 'responses/requests,', network.filter(i => i.file).length, 'sources', issues);
  if (issues.length) process.exitCode = 1;
}

const root = await mkdtemp(join(tmpdir(), 'sayhello-inspect-'));
console.log(root);
const browser = await chromium.launch();
try {
  await Promise.all([[320, 568], [390, 844], [1440, 900]].map(size => inspect(browser, root, ...size)));
} finally { await browser.close(); }

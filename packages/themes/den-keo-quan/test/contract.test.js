import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme from '../theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/den-keo-quan/', ...opts });

test('den-keo-quan contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'den-keo-quan');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.ok(theme.palettes.length >= 3);
});

test('renderDocument: every palette, stripped optional data, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) assert.ok(render({ ...demo, palette: id }).includes(demo.groom.short));
  assert.ok(render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } }).includes(demo.bride.short));
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('den-keo-quan images: 7 unique files, no duplicates', () => {
  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  assert.equal(files.length, 7);
  const hashes = new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')));
  assert.equal(hashes.size, files.length);
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

const phanThan = page => page.split('<script type="application/json" id="sh-data">')[0];
const bia = page => page.split('data-kind="gate"')[1].split('<section')[0];

test('cover: spin lantern with six faces, ritual open button and a skip button', () => {
  const g = bia(render(demo));
  assert.ok(/<button[^>]*data-open[^>]*data-ritual/.test(g));
  assert.ok(/<button[^>]*data-skip/.test(g));
  assert.equal((g.match(/class="dk-mat"/g) || []).length, 6);
  assert.ok(theme.moment.durationMs > 900);
});

test('each photo has one place', () => {
  const body = phanThan(render(demo));
  for (let i = 1; i <= 6; i++) assert.equal((body.match(new RegExp(`<img[^>]*src="[^"]*anh${i}\.jpg"`, 'g')) || []).length, 1, `anh${i}`);
  assert.ok(!render({ ...demo, images: {} }).includes('src=""'));
});

test('announcement variant keeps the lantern and drops invitation wording', () => {
  const page = render({ ...demo, kind: 'bao-hy' });
  const chu = page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"')).replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ');
  assert.match(chu, /báo tin|Thiệp báo hỷ/i);
  assert.doesNotMatch(chu, /kính mời|Thân mời|đến dự|tới dự|đón tiếp|Xác nhận tham dự|Hẹn gặp|Thiệp mời cưới|Mừng cưới|đếm ngược|Sự hiện diện|vinh hạnh|Tiệc cưới|Nhà hàng/i);
  assert.doesNotMatch(page, /data-sh="(rsvp|countdown)"|href="#xac-nhan"/);
});

test('art referenced by the stylesheet and scripts exists; endless animation stays out of the lite version', () => {
  for (const [, f] of css.matchAll(/url\((art\/[\w-]+\.webp)\)/g)) assert.ok(fs.existsSync(path.join(PKG_DIR, f)), f);
  for (const m of css.matchAll(/([^{}]*)\{[^{}]*\binfinite\b[^{}]*\}/g)) assert.ok(/data-motion="lite"\]\)/.test(m[1]), m[1].trim());
});

test('text colour pairs meet WCAG AA in every topic', () => {
  const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  for (const { id, vars: v } of theme.topics) {
    for (const [fg, bg] of [['--sh-ink', '--sh-bg'], ['--dk-vang', '--sh-bg'], ['--dk-muc', '--dk-giay'], ['--dk-son', '--dk-giay'], ['--sh-accent-ink', '--sh-accent']]) {
      assert.ok(ratio(v[fg], v[bg]) >= 4.5, `${id}: ${fg} on ${bg} = ${ratio(v[fg], v[bg]).toFixed(2)}`);
    }
  }
});

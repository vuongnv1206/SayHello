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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/so-tay-nien-lich/', ...opts });

test('so-tay-nien-lich contract: required features, <= 450ms gate/moment, 4 topics, zero fallback', () => {
  assert.equal(theme.id, 'so-tay-nien-lich');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 450, `gateMs ${theme.gateMs} > 450`);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.moment?.durationMs <= 450, `moment.durationMs ${theme.moment?.durationMs} > 450`);
  assert.ok(theme.tagline);
  assert.equal(theme.topics.length, 4);
  for (const scene of theme.scenes) {
    const src = scene.render.toString();
    const head = src.slice(0, src.indexOf('=>'));
    assert.ok(!/\bctx\.topic\b/.test(src) && !/\btopic\b/.test(head), `scene ${scene.id} must not read ctx.topic in render()`);
  }
});

test('every topic (all 4) carries explicit html[data-topic] layout rules', () => {
  for (const { id } of theme.topics) {
    assert.ok(css.includes(`html[data-topic="${id}"]`), `no structural rules for ${id}`);
  }
});

test('renderDocument: every topic, stripped optional data, XSS, prototype keys, VietQR %20, dummy accounts', () => {
  assert.equal(demo.themeColor, undefined);
  for (const acc of demo.accounts || []) {
    assert.equal(acc.number, '0000000000');
  }
  for (const { id } of theme.topics) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-topic="${id}"`));
    assert.ok(page.includes(demo.groom.short));
    const qrs = page.match(/https:\/\/img\.vietqr\.io\/[^"'\s<>]+/g) || [];
    assert.ok(qrs.length >= 1, 'expected VietQR image');
    for (const u of qrs) {
      assert.ok(!/addInfo=[^&]*\+/.test(u), `VietQR must use %20, found +: ${u}`);
      assert.ok(/addInfo=[^&]*%20/.test(u), `VietQR addInfo must encode spaces with %20: ${u}`);
    }
  }
  assert.ok(render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } }).includes(demo.bride.short));
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('CSS hygiene: zero transition: all, zero scale(0), zero infinite, reduced-motion & lite parity', () => {
  assert.doesNotMatch(css, /transition\s*:\s*all\b/i);
  assert.doesNotMatch(css, /\bscale\(\s*0(?:\s*[,)])/);
  assert.doesNotMatch(css, /\binfinite\b/);
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
  assert.match(css, /html\[data-motion="lite"\]/);
});

test('so-tay-nien-lich images: 7 unique files, no duplicates', () => {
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

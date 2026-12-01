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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/thap-ly/', ...opts });
const photos = page => [...page.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);

const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test('thap-ly contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'thap-ly');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.notEqual(theme.layout, 'stage');
  assert.match(render(demo), /<button[^>]*\bdata-open\b/);
});

test('palettes: the prototype colours come first, all share the same variables and meet AA', () => {
  assert.ok(theme.palettes.length >= 3);
  assert.equal(theme.palettes[0].vars['--tl-nen'], '#1b2c97');
  const keys = Object.keys(theme.palettes[0].vars);
  for (const key of keys) assert.ok(css.includes(`var(${key},`), `no fallback in theme.css for ${key}`);
  for (const { id, vars } of theme.palettes) {
    assert.deepEqual(Object.keys(vars), keys, id);
    for (const [fg, bg] of [['--tl-sua', '--tl-nen'], ['--tl-ruou', '--tl-nen'], ['--tl-sau', '--tl-sua'], ['--tl-sau', '--tl-ruou']]) {
      assert.ok(contrast(vars[fg], vars[bg]) >= 4.5, `${id}: ${fg} on ${bg}`);
    }
  }
});

test('renderDocument: every palette, stripped optional data, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.short));
  }
  const bare = render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } });
  assert.ok(bare.includes(demo.bride.short));
  assert.ok(!bare.includes('class="accounts"'));
  assert.ok(!bare.includes('id="album"'));
  assert.deepEqual(photos(bare), []);
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('one or many ceremonies, and long names', () => {
  const one = render({ ...demo, events: [demo.events[0]] });
  assert.ok(one.includes('data-ev="0"'));
  assert.ok(!one.includes('data-ev="1"'));
  const many = render({ ...demo, events: [...demo.events, { title: 'Lễ báo hỷ', date: '2027-10-30T11:00:00+07:00', venue: 'Hội trường' }] });
  assert.ok(many.includes('data-ev="2"') && many.includes('Lễ báo hỷ'));
  assert.doesNotThrow(() => render({ ...demo, events: [], places: [] }));
  const long = 'Nguyễn Hoàng Bảo Phương Thảo';
  assert.ok(render({ ...demo, bride: { short: long, full: long } }).includes(long));
});

test('each photo appears in one place only', () => {
  const names = ['anh1', 'anh2', 'anh3', 'anh4', 'anh5'].map(n => `images/${n}.jpg`);
  for (const images of [demo.images, { album: names }, { album: names.slice(0, 1) }, { album: names.slice(0, 2) }, { groom: names[0], bride: names[0], thanks: names[0], album: names }]) {
    const used = photos(render({ ...demo, images }));
    assert.equal(new Set(used).size, used.length, JSON.stringify(used));
  }
});

test('thap-ly images: 7 unique files, no duplicates', () => {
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

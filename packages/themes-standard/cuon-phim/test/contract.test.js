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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/cuon-phim/', ...opts });

test('cuon-phim contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'cuon-phim');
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

test('cuon-phim artwork: nine unique vector illustrations with no photoreal people', () => {
  const dir = path.join(PKG_DIR, 'images');
  const files = [demo.images.hero, demo.images.groom, demo.images.bride, demo.images.thanks, ...demo.images.album];
  assert.equal(files.length, 9);
  assert.equal(new Set(files).size, files.length);
  for (const file of files) assert.ok(fs.existsSync(path.join(PKG_DIR, file)), `missing ${file}`);
  const hashes = new Set(files.map(file => crypto.createHash('sha256').update(fs.readFileSync(path.join(PKG_DIR, file))).digest('hex')));
  assert.equal(hashes.size, files.length, 'every wedding illustration must be unique');
  for (const file of files) {
    const contents = fs.readFileSync(path.join(PKG_DIR, file), 'utf8');
    assert.match(contents, /<svg[\s>]/);
    assert.doesNotMatch(contents, /<image\b|data:image\//i, 'artwork must stay vector-based');
  }
});

test('renderDocument: two large illustrated wedding pauses precede the native album viewer', () => {
  const ids = theme.scenes.map(scene => scene.id);
  assert.ok(ids.indexOf('khoanh-khac-mot') < ids.indexOf('album'));
  assert.ok(ids.indexOf('khoanh-khac-hai') < ids.indexOf('album'));
  const html = render(demo);
  assert.match(html, /id="khoanh-khac-mot"/);
  assert.match(html, /id="khoanh-khac-hai"/);
  assert.match(html, /data-album/);
  assert.match(html, /THIỆP CƯỚI/);
  assert.doesNotMatch(html, /Hội nhiếp ảnh|Mang theo máy phim|ngày bấm máy/i);
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

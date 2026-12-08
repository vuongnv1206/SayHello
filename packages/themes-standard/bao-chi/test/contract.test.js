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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/bao-chi/', ...opts });

test('bao-chi contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'bao-chi');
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

test('bao-chi images: unique files, no duplicates', () => {
  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  assert.ok(files.length >= 6);
  const hashes = new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')));
  assert.equal(hashes.size, files.length);
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

test('Giấy Ngà demo uses the curated wedding photo set, with matching portrait roles', () => {
  for (const role of ['hero','groom','bride','thanks']) assert.equal(demo.images[role],`/assets/anh-cuoi/giay-nga/giay-nga-${role}.webp`);
  const photos=[demo.images.hero,demo.images.groom,demo.images.bride,demo.images.thanks,...demo.images.album];
  assert.equal(photos.length,9);
  assert.equal(new Set(photos).size,9);
  for(const photo of photos){assert.match(photo,/^\/assets\/anh-cuoi\/giay-nga\/giay-nga-[a-z]+\.webp$/);assert.ok(fs.existsSync(path.resolve(PKG_DIR,'../../../apps/web/public','.'+photo)));}
});

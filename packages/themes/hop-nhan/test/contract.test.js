import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme from '../theme.js';
import demo from '../demo.json' with { type: 'json' };
import { banTho } from '../ban-tho.js';

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/hop-nhan/', ...opts });

test('bàn nhẫn nạp Three và RoomEnvironment qua loader chung, giữ fallback khi WebGL lỗi', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const requested = [];
  let environmentRead = false, rendererAttempted = false;
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    body: { append() { assert.fail('Không gắn bàn khi renderer không tạo được'); } },
    createElement(tag) {
      if (tag === 'canvas') return { getContext: () => ({ getExtension: () => null, getParameter: () => 'Hardware GPU' }) };
      return { setAttribute() {}, querySelector: () => ({}) };
    },
  } });
  try {
    const lib = async name => {
      requested.push(name);
      return {
        THREE: { WebGLRenderer: class { constructor() { rendererAttempted = true; throw new Error('WebGL unavailable'); } } },
        get RoomEnvironment() { environmentRead = true; return class {}; },
      };
    };
    await banTho({ reduced: true, lib });
    assert.deepEqual(requested, []);
    await banTho({ reduced: false, lib });
    assert.deepEqual(requested, ['three-post']);
    assert.equal(environmentRead, true);
    assert.equal(rendererAttempted, true);
    await assert.doesNotReject(banTho({ reduced: false, lib: async () => { throw new Error('CDN unavailable'); } }));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  }
});

test('hop-nhan contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'hop-nhan');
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

test('hop-nhan images: 7 unique files, no duplicates', () => {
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

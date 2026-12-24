// Táº¡o khung cho má»™t máº«u má»›i: package.json, demo.json (dá»¯ liá»‡u giáº£), áº£nh minh hoáº¡ máº·c Ä‘á»‹nh vÃ  test há»£p Ä‘á»“ng.
//   node tests/new-theme.mjs <id> <le-cuoi|san-vuon|buu-thiep> <tÃªn nháº¡c> [thÆ° má»¥c gá»‘c]
//   VÃ­ dá»¥: node tests/new-theme.mjs vuon-trang san-vuon dao-buoc packages/themes-wip
// theme.js vÃ  theme.css do ngÆ°á»i viáº¿t máº«u tá»± táº¡o.
import { demoPhotoSets } from '../../packages/standard-kit/src/collection.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT } from './e2e/lib/registries.mjs';

const [id, art, track, base = 'packages/themes-wip'] = process.argv.slice(2);
if (!id || !art || !track) {
  console.log('DÃ¹ng: node tests/new-theme.mjs <id> <bá»™ áº£nh> <tÃªn nháº¡c> [thÆ° má»¥c gá»‘c]');
  process.exit(1);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error('id pháº£i lÃ  chá»¯ thÆ°á»ng khÃ´ng dáº¥u, ná»‘i báº±ng gáº¡ch ngang');
if (!Object.hasOwn(demoPhotoSets, art)) throw new Error(`KhÃ´ng cÃ³ bá»™ áº£nh ${art}`);
if (!existsSync(join(ROOT, 'apps', 'web', 'public', 'assets', 'music', `${track}.mp3`))) throw new Error(`KhÃ´ng cÃ³ nháº¡c ${track}`);

const dir = resolve(ROOT, base, id);
mkdirSync(join(dir, 'test'), { recursive: true });
const write = (file, text) => { if (!existsSync(file)) writeFileSync(file, text); };

write(join(dir, 'package.json'), JSON.stringify({
  name: `@sayhello/theme-${id}`, version: '1.0.0', private: true, description: `Máº«u ${id}`, type: 'module',
  exports: { '.': './theme.js', './demo.json': './demo.json' }, dependencies: { '@sayhello/engine': '*' },
}, null, 2) + '\n');

const demo = JSON.parse(readFileSync(join(ROOT, 'packages', 'themes', 'gio-lanh', 'demo.json'), 'utf8'));
Object.assign(demo, {
  slug: `demo-${id}`,
  music: `/assets/music/${track}.mp3`,
  images: demoPhotoSets[art],
});
write(join(dir, 'demo.json'), JSON.stringify(demo, null, 2) + '\n');

write(join(dir, 'test', 'contract.test.js'), `import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme from '../theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/${id}/', ...opts });

test('${id} contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, '${id}');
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

test('${id} images: eight distinct shared illustrations', () => {
  const { album } = demo.images;
  assert.equal(album.length, 8);
  assert.equal(new Set(album).size, 8);
  for (const src of Object.values(demo.images).flat()) assert.ok(src.startsWith('/_e/'), src);
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});
`);
console.log(`ÄÃ£ táº¡o khung ${dir}. Viáº¿t tiáº¿p theme.js vÃ  theme.css, rá»“i cháº¡y:\n  node tests/preview-theme.mjs ${base}/${id} --shots <thÆ° má»¥c>`);

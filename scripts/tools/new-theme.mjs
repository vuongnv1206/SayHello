import { demoPhotoSets } from '../../packages/standard-kit/src/collection.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT } from '../../tests/e2e/lib/registries.mjs';

const [id, art, track, base = 'packages/themes', tier = 'basic'] = process.argv.slice(2);
if (!id || !art || !track) {
  console.log('node scripts/tools/new-theme.mjs <id> <bộ ảnh> <tên nhạc> [thư mục] [hạng]');
  process.exit(1);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error('id phải là chữ thường không dấu, nối bằng gạch ngang');
if (!Object.hasOwn(demoPhotoSets, art)) throw new Error(`Không có bộ ảnh ${art}`);
if (!existsSync(join(ROOT, 'apps', 'web', 'public', 'assets', 'music', `${track}.mp3`))) throw new Error(`Không có nhạc ${track}`);

const dir = resolve(ROOT, base, id);
if (!['basic','premium','signature'].includes(tier)) throw new Error('Hạng không hợp lệ');
if (existsSync(dir)) throw new Error('Chủ đề đã tồn tại');
const registry = join(ROOT, 'packages/theme-files.json');
const paths = JSON.parse(readFileSync(registry, 'utf8'));
if (resolve(ROOT, base) === join(ROOT, 'packages/themes')) {
  for (const file of ['theme.js', 'theme.css']) {
    const key = 'themes/' + id + '/' + file;
    if (paths[key]) throw new Error('Trùng mã ' + id);
    paths[key] = 'themes/' + id + '/' + tier + '/' + file;
  }
  writeFileSync(registry, JSON.stringify(paths, null, 2) + '\n');
}
mkdirSync(join(dir, tier), { recursive: true });
writeFileSync(join(dir, 'README.md'), [
  '# ' + id, '', 'Mã công khai `' + id + '` · ' + tier,
  '', '## Nguồn và quyền sử dụng', '', '## Phương án và đặc điểm bắt buộc',
  '', '## Phân đoạn, dữ liệu và chuyển động', '', '## Code chung và riêng',
  '', '## Kết quả kiểm thử, duyệt và giới hạn', '', 'Chưa xác minh.', '',
].join('\n'));
mkdirSync(join(dir, 'test'), { recursive: true });
const write = (file, text) => { if (!existsSync(file)) writeFileSync(file, text); };

write(join(dir, 'package.json'), JSON.stringify({
  name: `@sayhello/theme-${id}`, version: '1.0.0', private: true, description: `Mẫu ${id}`, type: 'module',
  exports: { '.': './' + tier + '/theme.js', './demo.json': './demo.json' }, dependencies: { '@sayhello/engine': '*' },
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
import theme from '../${tier}/theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, '${tier}/theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/${id}/', ...opts });

test('${id} contract: required features are placed in scenes, cover has a valid duration', () => {
  assert.equal(theme.id, '${id}');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(Number.isFinite(theme.gateMs) && theme.gateMs >= 0);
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

test('${id} images: at least eight distinct shared illustrations', () => {
  const { album } = demo.images;
  assert.ok(album.length >= 8);
  assert.equal(new Set(album).size, album.length);
  for (const src of Object.values(demo.images).flat()) assert.ok(src.startsWith('/_e/'), src);
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});
`);
console.log(`Đã tạo khung ${dir}. Viết ${tier}/theme.js và ${tier}/theme.css trước khi đồng bộ.`);

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { listThemeSources } from '../packages/theme-catalog.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES } from '../packages/standard-kit/src/index.js';

const APPROVED_SIGNATURE = new Set(['khan-voan', 'hop-nhan', 'thap-ly', 'son-mai']);
const APPROVED_PREMIUM = new Set([
  'cua-dong-duong',
  'trau-cau',
  'bien-som',
  'mam-qua',
  'phong-thu',
  'dam-sen',
  'gio-lanh',
]);

test('mọi mẫu khai giá rõ ràng và có trong hai danh mục tài liệu hiện hành', async () => {
  const sources = listThemeSources();
  const ids = [...sources.map(source => source.id), ...STANDARD_CATALOG.map(entry => entry.id)];
  assert.equal(
    sources.filter(source => source.collection.id === 'claude').length,
    12,
    'Bộ Claude có đúng 12 mẫu đã duyệt',
  );

  const readme = readFileSync('README.md', 'utf8');
  const catalog = readFileSync('docs/TEMPLATES-AND-TOPICS.md', 'utf8');
  assert.ok(readme.includes(`## Mẫu thiệp (${ids.length})`));
  assert.ok(catalog.includes(`Danh mục ${ids.length} mẫu thiệp hiện hành`));

  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));

  for (const { id, dir, collection } of sources) {
    const theme = (await import(pathToFileURL(join(dir, 'theme.js')))).default;
    assert.ok(['basic', 'premium', 'signature'].includes(theme.tier), `${id}: cần khai tier`);
    const expectedTier = APPROVED_SIGNATURE.has(id)
      ? 'signature'
      : APPROVED_PREMIUM.has(id)
        ? 'premium'
        : 'basic';
    assert.equal(theme.tier, expectedTier, `${id}: giữ phân hạng 3 phân khúc đã chốt`);
    assert.ok(readme.includes('`' + id + '`'), `README thiếu ${id}`);
    assert.ok(catalog.includes('`' + id + '`'), `Danh mục thiếu ${id}`);
    assert.ok(lock.packages[`packages/${collection.folder}/${id}`], `Lockfile thiếu ${id}`);
    assert.ok(lock.packages[`node_modules/@sayhello/theme-${id}`], `Lockfile thiếu link ${id}`);
    for (const kind of ['announce', 'engagement', 'thankyou']) {
      assert.ok(theme[kind], `${id}: thiếu ${kind}`);
    }
  }

  if (STANDARD_CATALOG.length) {
    assert.ok(lock.packages['packages/standard-kit'], 'Lockfile thiếu packages/standard-kit');
    assert.ok(lock.packages['node_modules/@sayhello/standard-kit'], 'Lockfile thiếu link @sayhello/standard-kit');
    for (const { id } of STANDARD_CATALOG) {
      const theme = STANDARD_THEMES[id];
      assert.equal(theme.tier, ['le-duong-vip','thiep-noi-vip','thiep-noi-anh-vip'].includes(id) ? 'signature' : ['hai-mien','phong-su-cuoi','tap-chi-an-pham','tan-cay-chang-vang','cuon-phim-am-ban','le-duong-premium','cuon-phim', 'tiec-duoi-tan-cay'].includes(id) ? 'premium' : 'basic', id);
      assert.ok(readme.includes('`' + id + '`'), `README thiếu ${id}`);
      assert.ok(catalog.includes('`' + id + '`'), `Danh mục thiếu ${id}`);
      for (const kind of ['announce', 'engagement', 'thankyou']) {
        assert.ok(theme[kind], `${id}: thiếu ${kind}`);
      }
    }
  }
});

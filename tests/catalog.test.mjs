import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

test('mọi mẫu khai giá rõ ràng và có trong hai danh mục tài liệu hiện hành', async () => {
  const ids = readdirSync('packages/themes').sort();
  const readme = readFileSync('README.md', 'utf8');
  const catalog = readFileSync('docs/TEMPLATES-AND-TOPICS.md', 'utf8');
  assert.ok(readme.includes(`## Mẫu thiệp (${ids.length})`));
  assert.ok(catalog.includes(`Danh mục ${ids.length} mẫu thiệp hiện hành`));
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  for (const id of ids) {
    const theme = (await import(pathToFileURL(join(process.cwd(), 'packages/themes', id, 'theme.js')))).default;
    assert.ok(['basic', 'premium'].includes(theme.tier), `${id}: cần khai tier`);
    assert.ok(readme.includes('`' + id + '`'), `README thiếu ${id}`);
    assert.ok(catalog.includes('`' + id + '`'), `Danh mục thiếu ${id}`);
    assert.ok(lock.packages[`packages/themes/${id}`], `Lockfile thiếu ${id}`);
    assert.ok(lock.packages[`node_modules/@sayhello/theme-${id}`], `Lockfile thiếu link ${id}`);
    for (const kind of ['announce', 'engagement', 'thankyou']) assert.ok(theme[kind], `${id}: thiếu ${kind}`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { publicFiles, publicSource } from '../packages/theme-paths.mjs';
import { discoverThemes } from './e2e/lib/registries.mjs';

const read = path => readFileSync(path, 'utf8');
const output = 'apps/web/public/_e';
const {themes} = JSON.parse(read(join(output, 'manifest.json')));
const belongs = (source, ref) => {
  const path = posix.join(posix.dirname(source), ref);
  return !path.startsWith('themes/') || path.split('/')[1] === source.split('/')[1];
};

test('Danh mục kiểm thử bao phủ đúng ID, hạng và URL công khai', async () => {
  const entries = await discoverThemes();
  const identity = list => list.map(({id,tier,assetBase}) => [id,tier,assetBase]).sort();
  assert.deepEqual(identity(entries), identity(themes));
  const families = readdirSync('packages/themes', {withFileTypes:true})
    .filter(item => item.isDirectory())
    .map(({name}) => {
      const root = join('packages/themes', name);
      assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.doesNotMatch(name, /^m[0-9]+$/);
      return {root, doc: read(join(root,'README.md'))};
    });
  for (const {id,tier} of themes) {
    const records = families.filter(({doc}) => doc.includes('`' + id + '`'));
    const own = records.filter(({doc}) => doc.includes('Mã công khai `' + id + '`'));
    assert.equal(own.length, 1, id + ' phải có đúng một hồ sơ');
    const folder = join(own[0].root, tier);
    assert.ok(existsSync(join(folder,'theme.css')) || existsSync(join(folder,id,'theme.css')), id + ' thiếu CSS theo hạng');
  }
});

test('Nguồn theo hạng được xuất đúng đường dẫn, không lộ tư liệu', () => {
  for (const [key,source] of publicFiles) {
    assert.match(source, /^themes\/[a-z0-9]+(?:-[a-z0-9]+)*\/(basic|premium|signature)\//);
    const file = join(output,key.replace('standard-kit/src/','standard-kit/'));
    const text = read(join('packages',source));
    assert.equal(read(file),publicSource(source,text),source);
    for (const [,ref] of text.matchAll(/(?:from\s*|@import\s*|import\s*\(?)['"](\.[^'"]+)['"]/g)) {
      assert.ok(belongs(source,ref),source + ' nhập chéo ' + ref);
    }
  }
  const registered = new Set(publicFiles.map(([,source]) => source));
  for (const path of readdirSync('packages/themes', {recursive:true})) {
    const source = 'themes/' + path.replaceAll('\\','/');
    if (/^themes\/[^/]+\/(basic|premium|signature)\/.*\.(js|css)$/.test(source)) {
      assert.ok(registered.has(source),source + ' chưa được ánh xạ');
    }
  }
  for (const path of readdirSync(output,{recursive:true})) {
    assert.doesNotMatch(path.replaceAll('\\','/'), /(^|\/)(review|reference|test|drafts)(\/|$)|\.md$/i);
  }
});

test('Phân biệt import trong chủ đề và import chéo', () => {
  const source = 'themes/a/basic/theme.js';
  assert.ok(belongs(source,'../shared/date.js'));
  assert.ok(!belongs(source,'../../b/basic/theme.js'));
});

test('Liên kết nội bộ của quy chuẩn, hồ sơ và skill trỏ tới tệp có thật', () => {
  const paths = ['README.md','AGENTS.md','CLAUDE.md'];
  for (const root of ['docs','.agents/skills','packages/themes']) {
    for (const path of readdirSync(root,{recursive:true})) {
      if (path.endsWith('.md') && !path.includes('node_modules')) paths.push(join(root,path));
    }
  }
  for (const path of paths) {
    for (const [,href] of read(path).matchAll(/\]\(([^)]+)\)/g)) {
      if (/^[/#]|:/.test(href)) continue;
      assert.ok(existsSync(join(dirname(path),href.split('#')[0])),path + ' → ' + href);
    }
  }
});

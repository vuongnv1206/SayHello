import { sharedPhotos } from '../packages/shared-photos.mjs';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { ARCHIVED_BASE, listThemeSources, publishedSources } from '../packages/theme-catalog.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../packages/standard-kit/src/index.js';

const APPROVED_PREMIUM = new Set(['bien-som', 'mam-qua', 'phong-thu', 'gio-lanh']);

test('hạng, nguồn đăng ký và danh mục xuất bản khớp nhau', async () => {
  const sources = listThemeSources().filter(s => !ARCHIVED_BASE.has(s.id));
  const ids = [...publishedSources(), ...STANDARD_CATALOG].map(source => source.id);
  const manifest = JSON.parse(readFileSync('apps/web/public/_e/manifest.json', 'utf8'));
  assert.deepEqual(manifest.themes.map(theme => theme.id), ids);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(readFileSync('README.md', 'utf8').includes('docs/TEMPLATES-AND-TOPICS.md'));
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));

  for (const { id, dir, entry, collection } of sources) {
    const theme = (await import(pathToFileURL(join(dir, entry)))).default;
    assert.ok(['basic', 'premium', 'signature'].includes(theme.tier), `${id}: cần khai tier`);
    const expectedTier = APPROVED_PREMIUM.has(id) ? 'premium' : 'basic';
    assert.equal(theme.tier, expectedTier, `${id}: giữ phân hạng 3 phân khúc đã chốt`);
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
      assert.equal(
        theme.tier,
        ['le-duong-vip', 'thiep-noi-anh-vip'].includes(id)
          ? 'signature'
          : ['hong-thiep-premium', 'trau-cau-premium', 'ao-dai-premium', 'hai-mien', 'phong-su-cuoi', 'tap-chi-an-pham', 'tan-cay-chang-vang', 'cuon-phim-am-ban', 'le-duong-premium'].includes(id)
            ? 'premium'
            : 'basic',
        id,
      );
      if (!['vows', 'hiyori-b', 'stitch', 'heritage'].includes(id)) {
        for (const kind of ['announce', 'engagement', 'thankyou']) {
          assert.ok(theme[kind], `${id}: thiếu ${kind}`);
        }
      }
    }
  }
});

test('Mọi phiên bản có ít nhất 8 ảnh album khác nhau và đủ tệp minh họa', async () => {
  const themesTs = readFileSync('apps/web/src/lib/themes.ts', 'utf8');
  const activeIds = JSON.parse(themesTs.match(/activeThemeIds\s*=\s*(\[[\s\S]*?\])/)[1]);
  const genTs = readFileSync('apps/web/src/lib/themes.generated.ts', 'utf8');
  const imports = new Map([...genTs.matchAll(/import\s+(\w+)\s+from\s+"([^"]+)"/g)].map(m => [m[1], m[2]]));

  const entries = new Map([...genTs.matchAll(/^  "([^"]+)": \{([\s\S]*?)^  \},/gm)].map(m => [m[1], m[2]]));
  for (const id of activeIds) assert.ok(entries.has(id), id);
  const photos = new Map();
  const used = new Set();
  for (const [id, entry] of entries) {
    const base = entry.match(/assetBase: "([^"]+)"/)[1];
    let images;
    if (Object.hasOwn(STANDARD_DEMOS, id)) {
      images = STANDARD_DEMOS[id].images;
    } else {
      const m = entry.match(/demo:\s*(?:\{\s*\.\.\.)?(\w+)/);
      assert.ok(m, `${id}: phải có demo trong themes.generated.ts`);
      const rel = imports.get(m[1]);
      assert.ok(rel, `${id}: không tìm thấy import ${m[1]}`);
      const demoJson = JSON.parse(readFileSync(join('apps/web/src/lib', rel), 'utf8'));
      images = demoJson.images;
    }
    const { album } = images;
    const digest = src => {
      const url = new URL(src, 'https://demo.local' + base).pathname;
      assert.ok(url.startsWith('/_e/'), id + ' ' + url);
      if (!photos.has(url)) {
        const file = sharedPhotos.get(url) ?? join('packages', url.slice(4));
        used.add(file instanceof URL ? fileURLToPath(file) : join(process.cwd(), file));
        photos.set(url, createHash('sha256').update(readFileSync(file)).digest('hex'));
      }
      return photos.get(url);
    };
    for (const src of Object.values(images).flat()) {
      if (typeof src === 'string' && /\.(jpg|webp|png)$/.test(src)) digest(src);
    }
    assert.ok(Array.isArray(album), `${id}: thiếu demo.images.album`);
    assert.ok(album.length >= 8, `${id}: phải có ít nhất 8 ảnh album (hiện có ${album.length})`);
    assert.equal(new Set(album.map(digest)).size, album.length, id + ': ảnh album bị trùng');
    for (const src of album) {
      assert.ok(typeof src === 'string' && src.trim().length > 0, `${id}: có ảnh album rỗng`);
    }
  }
  for (const { dir } of listThemeSources()) {
    const files = readdirSync(dir, { recursive: true });
    for (const file of files) {
      if (/^images[\\/].*\.(jpe?g|webp|png)$/i.test(file)) {
        assert.ok(used.has(join(dir, file)), 'Ảnh demo không dùng: ' + join(dir, file));
      }
    }
  }
  for (const url of sharedPhotos.keys()) assert.ok(photos.has(url), 'URL không dùng: ' + url);
});

test('Gộp bản giới thiệu cũ, giữ dữ liệu Case độc lập với thiệp khách', async () => {
  const { caseData, demoCases, demoThemeId } = await import('../apps/web/src/lib/demo-cases.ts');
  const { buildContext, renderDocument } = await import('@sayhello/engine');
  const { default: theme, chiaAnh } = await import('../packages/themes/gio-lanh/premium/theme.js');
  for (const group of [
    ['gio-lanh','gio-lanh-standard','gio-lanh-nhat-quang'],
    ['hong-thiep','hong-thiep-premium'], ['ao-dai','ao-dai-premium'],
    ['le-duong-premium','le-duong','le-duong-vip'],
  ]) {
    for (const id of group) assert.equal(demoThemeId(id), group[0]);
  }
  assert.equal(demoThemeId('tin-hy'), 'tin-hy');
  const heroes = new Set();
  for (const sample of demoCases) {
    const data = caseData(sample);
    const ctx = buildContext(theme, data);
    const { album, hero, thanks, xen } = chiaAnh(ctx);
    heroes.add(hero);
    assert.ok(album.length >= 8);
    const urls = [hero, thanks, ...xen, ...album, data.images.venue];
    const hashes = urls.map(url => createHash('sha256').update(readFileSync(join('apps/web/public',url))).digest('hex'));
    assert.equal(new Set(hashes).size, urls.length);
    assert.ok(renderDocument(theme, data).includes(sample.letter));
    assert.equal(data.simulate, true);
  }
  assert.equal(heroes.size, demoCases.length);
  const customer = { ...caseData(demoCases[0]), images: { personal:true, album:[] } };
  const empty = renderDocument(theme, customer);
  assert.ok(!empty.includes('/demo-cases/') && !empty.includes('id="album-cuoi"'));
});

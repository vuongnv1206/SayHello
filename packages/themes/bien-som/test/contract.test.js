import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme from '../premium/theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'premium/theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/bien-som/', ...opts });

test('bien-som contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'bien-som');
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

test('bộ tranh biển đủ bìa, ảnh đôi, chân dung, album và kết', () => {
  const resolveAsset = f => (f.startsWith('/_e/') ? path.resolve(PKG_DIR, '../../../packages', f.slice(4)) : path.join(PKG_DIR, f));
  const { hero, groom, bride, thanks, preview, album } = demo.images;
  assert.equal(album.length, 8);
  const files = [...new Set([hero, groom, bride, thanks, preview, ...album])];
  assert.ok(css.includes(preview));
  const hashes = files.map(f => crypto.createHash('sha256').update(fs.readFileSync(resolveAsset(f))).digest('hex'));
  assert.equal(new Set(hashes).size, files.length);
});

test('điểm hẹn có đường dẫn, hướng dẫn riêng và tách hai địa điểm cùng tên đường', () => {
  const page = render(demo);
  for (const [index, e] of demo.events.entries()) {
    assert.ok(page.includes('href="#bs-hen-' + index + '"'));
    assert.ok(page.includes('id="bs-hen-' + index + '"'));
    assert.ok(page.includes(e.arrival));
    assert.ok(page.includes(encodeURIComponent(e.venue + ', ' + e.address)));
  }
  assert.ok(!render({ ...demo, kind: 'bao-hy' }).includes(demo.events[0].arrival));
  assert.ok(!render({ ...demo, events: [{ ...demo.events[0], arrival: '<script>bad()</script>' }] }).includes('<script>bad()</script>'));
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

test("bìa và màn đầu dùng chung khung ảnh tràn, để mở thiệp liền mạch", () => {
  const html = render(demo);
  assert.equal([...html.matchAll(/class="bs-canh"/g)].length, 1); // chỉ lời cảm ơn còn nền trời biển
  assert.equal([...html.matchAll(/class="bs-anh-tran"/g)].length, 2); // bìa và màn đầu cùng khung ảnh
  assert.ok(!html.includes('囍'));
  assert.ok(html.includes('data-ritual') && html.includes('data-skip'));
});

test('mỗi bảng màu có đủ bộ hình riêng và tệp đều tồn tại', () => {
  for (const { id } of theme.palettes) for (const ten of ['troi', 'bien', 'cong', 'goc', 'bong', 'so', 'day']) {
    const tep = `art/${ten}-${id}.webp`;
    assert.ok(css.includes(tep), tep);
    assert.ok(fs.existsSync(path.join(PKG_DIR, tep)), tep);
  }
});

test('đủ thiệp báo hỷ, ăn hỏi, cảm ơn và dùng đúng mã của mẫu', () => {
  for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) assert.doesNotThrow(() => render(demo, { kind }));
  const js = fs.readFileSync(path.join(PKG_DIR, 'premium/theme.js'), 'utf8');
  assert.ok(!/theu-tay|\btt-/.test(js + css), 'còn sót mã của mẫu khác');
});

test('Biển Sớm keeps both coastal prints and separates gift recipients', () => {
  const page = render(demo);
  assert.ok(page.includes('data-album-layout="editorial"'));
  assert.equal(demo.images.album.length, 8);
  assert.equal(page.match(/class="bs-print"/g)?.length, 5);
  assert.equal(page.match(/<details name="bs-recipient"/g)?.length, demo.accounts.length);
  assert.equal(page.match(/data-qr-panel/g)?.length, demo.accounts.length);
  assert.doesNotMatch(render({ ...demo, accounts: [] }), /<details name="bs-recipient"/);
});

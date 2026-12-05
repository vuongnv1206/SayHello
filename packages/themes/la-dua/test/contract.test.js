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
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/la-dua/', ...opts });

test('la-dua contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'la-dua');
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

test('la-dua images: 7 unique files, no duplicates', () => {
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

test('bìa và màn đầu dùng chung cổng lá dừa và cảnh bờ sông, để mở thiệp liền mạch', () => {
  const out = render(demo);
  assert.equal([...out.matchAll(/class="ld-canh"/g)].length, 3); // bìa, màn đầu, lời cảm ơn
  assert.ok([...out.matchAll(/class="ld-khung ld-cong/g)].length >= 2);
  assert.equal([...out.matchAll(/class="ld-day m/g)].length, 24);
  assert.ok(out.includes('data-ritual') && out.includes('data-skip'));
});

test('bảng cưới đổi chữ theo loại thiệp và bên mời', () => {
  const bang = (data, opts) => /<p class="ld-bang">([^<]*)<\/p>/.exec(render(data, opts))[1];
  assert.equal(bang(demo), 'Tân Hôn');
  assert.equal(bang({ ...demo, order: 'bride-first' }), 'Vu Quy');
  assert.equal(bang({ ...demo, kind: 'bao-hy' }), 'Báo Hỷ');
  assert.equal(bang({ ...demo, kind: 'an-hoi', events: [demo.engagementEvent, ...demo.events] }), 'Đính Hôn');
  assert.equal(bang({ ...demo, kind: 'cam-on' }), 'Cảm Tạ');
});

test('mỗi bảng màu có đủ bộ hình riêng và tệp đều tồn tại', () => {
  for (const { id } of theme.palettes) for (const ten of ['troi', 'nuoc', 'xa', 'bo', 'dua', 'ghe', 'cong', 'rem1', 'rem2', 'rem3', 'khung', 'goc', 'bong', 'buong', 'day', 'vong', 'vien', 'mep', 'co', 'mat', 'tan', 'bui', 'sung', 'cau', 'ben', 'ruoc', 'thuyen', 'sen']) {
    const tep = `art/${ten}-${id}.webp`;
    assert.ok(css.includes(tep), tep);
    assert.ok(fs.existsSync(path.join(PKG_DIR, tep)), tep);
  }
});

test('đủ thiệp báo hỷ, ăn hỏi, cảm ơn và dùng đúng mã của mẫu', () => {
  for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) assert.doesNotThrow(() => render({ ...demo, kind }));
  const js = fs.readFileSync(path.join(PKG_DIR, 'theme.js'), 'utf8');
  assert.ok(!/bien-som|\bbs-/.test(js + css), 'còn sót mã của mẫu khác');
});

test('mỗi phần thân thiệp là một bến bên rạch, đổi bờ, và có chỗ cho khách thả hoa', () => {
  const out = render(demo);
  const ben = [...out.matchAll(/data-ben="([pt])"/g)].map(m => m[1]);
  assert.ok(ben.length >= 9);
  assert.ok(ben.includes('p') && ben.includes('t'));
  assert.ok(out.includes('data-tha-hoa'));
});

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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/thiep-noi/', ...opts });

test('thiep-noi contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'thiep-noi');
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

test('thiep-noi images: 7 unique files, no duplicates', () => {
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

const than = full => full.slice(full.indexOf('<body'), full.indexOf('<script type="application/json"'));
const chuThay = full => than(full).replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('lật bìa: có nút mở thiệp, nút xem ngay, đủ hồi âm, đếm ngược, QR, lời chúc', () => {
  const html = render(demo);
  assert.match(html, /data-open data-ritual/);
  assert.match(html, /data-skip/);
  assert.equal(theme.moment.trigger, 'drag');
  for (const s of ['rsvp', 'countdown', 'qr', 'wishes']) assert.ok(html.includes(`data-sh="${s}`), s);
});

test('thiệp báo hỷ: chỉ báo tin, không mời dự, không hồi âm và mừng cưới', () => {
  const html = render({ ...demo, kind: 'bao-hy' });
  assert.match(chuThay(html), /báo tin|Thiệp báo hỷ/i);
  assert.doesNotMatch(chuThay(html), /kính mời|Thân mời|đến dự|tới dự|đón tiếp|Xác nhận tham dự|Hẹn gặp|Thiệp mời cưới|Mừng cưới|đếm ngược|Sự hiện diện|vinh hạnh|Tiệc cưới|Nhà hàng/i);
  assert.doesNotMatch(than(html), /data-sh="(rsvp|countdown)"|href="#xac-nhan"|sh-quick|id="thoi-gian"/);
});

test('mỗi ảnh một chỗ: không ảnh nào xuất hiện hai lần', () => {
  const anh = [...than(render(demo)).matchAll(/<img[^>]+src="([^"]*anh\d\.jpg)"/g)].map(m => m[1]);
  assert.equal(anh.length, new Set(anh).size);
  assert.equal(anh.length, 6);
});

test('hình trong theme.css đều có tệp, mỗi chủ đề có bộ hình riêng', () => {
  const ds = [...css.matchAll(/url\("(art\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(ds.length > 40);
  for (const f of ds) assert.ok(fs.existsSync(path.join(PKG_DIR, f)), f);
  for (const { id } of theme.palettes) assert.ok(ds.some(f => f.endsWith(`nha-${id}.webp`)), id);
});

test('dữ liệu tối thiểu: không ảnh, không sự kiện, không tài khoản vẫn dựng được', () => {
  const html = render({ slug: 'x', groom: { short: 'An' }, bride: { short: 'Bình' }, date: '2027-01-01T10:00:00+07:00' });
  assert.ok(html.includes('Bình'));
  assert.doesNotMatch(than(html), /undefined|\[object/);
});

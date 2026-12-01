import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme, { buoiTrongNgay } from '../theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/gio-lanh/', ...opts });
// Chỉ phần thân trang, bỏ ngăn "Thông tin nhanh" và dữ liệu cho trình duyệt
const scene = (page, id) => page.split(`id="${id}" data-scene`)[1]?.split(/<\/section>/)[0] || '';
const count = (text, re) => (text.match(re) || []).length;

test('gio-lanh contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'gio-lanh');
  assert.notEqual(theme.layout, 'stage');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.ok(theme.palettes.length >= 3);
});

test('every palette changes the same CSS variables with its own colours', () => {
  const [first, ...others] = theme.palettes;
  const keys = Object.keys(first.vars).sort();
  for (const key of keys) assert.ok(css.includes(`var(${key}, ${first.vars[key]})`), `fallback of ${key} differs from the first palette`);
  for (const { id, vars } of others) {
    assert.deepEqual(Object.keys(vars).sort(), keys, id);
    assert.notEqual(vars['--gl-muc'], first.vars['--gl-muc'], id);
  }
});

test('text on every sky band, sun and ground colour meets WCAG AA', () => {
  const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  // [chữ trên dải trên cùng, chữ trên dải dưới cùng], khớp với theme.css
  const text = { som: ['muc', 'muc'], trua: ['muc', 'muc'], chieu: ['muc', 'muc'], hoang: ['kem', 'muc'], toi: ['kem', 'kem'] };
  for (const { id, vars } of theme.palettes) {
    const v = name => vars[`--gl-${name}`];
    const pairs = [
      ['kem', 'muc'], ['nhan-chu', 'muc'], ['muc', 'nhan'], ['muc', 'nhan-nhat'], ['kem', 'hoi'], ['muc', 'phu'], ['muc', 'kem'],
      ['muc', 'ngay'], ['muc', 'som-4'], ['muc', 'trua-nang'], ['muc', 'chieu-4'], ['kem', 'toi-3'],
      ...Object.entries(text).flatMap(([pha, [top, bottom]]) => [[top, `${pha}-1`], [bottom, `${pha}-4`], ['muc', `${pha}-nang`]]),
    ];
    for (const [fg, bg] of pairs) assert.ok(ratio(v(fg), v(bg)) >= 4.5, `${id}: ${fg} on ${bg} = ${ratio(v(fg), v(bg)).toFixed(2)}`);
    // Chữ giờ cỡ lớn (24px) trong vòng tròn hoàng hôn
    assert.ok(ratio(v('muc'), v('hoang-3')) >= 3, `${id}: muc on hoang-3`);
  }
});

test('sky colour follows the hour of the ceremony', () => {
  const at = time => buoiTrongNgay(`2027-10-24T${time}:00+07:00`);
  assert.deepEqual(['06:00', '09:00', '11:00', '15:00', '17:30', '19:00', '00:30'].map(at), ['som', 'som', 'trua', 'chieu', 'hoang', 'toi', 'toi']);
  assert.equal(buoiTrongNgay('2027-10-24'), 'trua');
});

test('one to four ceremonies: one hour mark each, sun starts first on the cover and at the party inside', () => {
  const extra = { title: 'Tiệc báo hỷ', date: '2027-10-25T19:00:00+07:00' };
  const all = [...demo.events, extra];
  for (let n = 1; n <= 4; n++) {
    const page = render({ ...demo, events: all.slice(0, n) });
    const sky = scene(page, 'gio-le');
    assert.equal(count(sky, /data-gio="/g), n);
    assert.ok(sky.includes(`data-so="${n}"`));
    assert.equal(count(scene(page, 'thoi-gian'), /class="gl-buoi" data-ev="/g), n);
  }
  const page = render(demo);
  const cover = page.split('data-kind="gate"')[1].split('<section')[0];
  assert.ok(cover.includes('data-pha="som"') && cover.includes('data-open'));
  assert.ok(scene(page, 'gio-le').includes('class="gl-man" data-pha="hoang"'));
  assert.doesNotThrow(() => render({ ...demo, events: [] }));
});

test('each photo appears in exactly one place', () => {
  const page = render(demo);
  for (let i = 1; i <= 6; i++) assert.equal(count(page, new RegExp(`<img src="[^"]*anh${i}\\.jpg"`, 'g')), 1, `anh${i}`);
  const fallback = render({ ...demo, images: { album: demo.images.album } });
  for (let i = 1; i <= 3; i++) assert.ok(count(fallback, new RegExp(`<img src="[^"]*anh${i}\\.jpg"`, 'g')) <= 1, `anh${i}`);
});

test('renderDocument: every palette, stripped optional data, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.short));
  }
  const bare = render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } });
  assert.ok(bare.includes(demo.bride.short));
  assert.ok(!bare.includes('id="mung-cuoi"') && !bare.includes('id="album-cuoi"') && !bare.includes('<img src=""'));
  assert.ok(!bare.includes('Con của'));
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('gift and reply use the shared engine hooks', () => {
  const page = render(demo);
  assert.equal(count(scene(page, 'mung-cuoi'), /data-sh="qr"/g), demo.accounts.length);
  assert.equal(count(scene(page, 'mung-cuoi'), /data-sh="copy"/g), demo.accounts.length);
  assert.ok(scene(page, 'xac-nhan').includes('data-sh="rsvp"'));
  assert.ok(scene(page, 'loi-chuc').includes('data-sh="wish"'));
});

test('gio-lanh images: 7 unique files, no duplicates', () => {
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

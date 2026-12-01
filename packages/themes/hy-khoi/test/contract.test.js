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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/hy-khoi/', ...opts });
// Chỉ phần thân thiệp: bỏ <head> và khối dữ liệu JSON cuối trang
const body = html => html.slice(html.indexOf('<body'), html.indexOf('<script type="application/json"'));
const scene = (html, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(html)?.[0] || '';

test('hy-khoi contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'hy-khoi');
  assert.deepEqual([...theme.fallback], []);
  assert.notEqual(theme.layout, 'stage');
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.equal(theme.palettes.length, 3);
  assert.match(render(demo), /<button[^>]*\bdata-open\b[^>]*>Mở thiệp</);
});

test('every palette meets AA contrast for the colour pairs the layout uses; the first one is the CSS default', () => {
  const lum = hex => [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const { id, vars } of theme.palettes) {
    for (const [ink, paper] of [['son', 'nga'], ['man', 'nga'], ['man', 'phan']]) {
      assert.ok(ratio(vars[`--hk-${ink}`], vars[`--hk-${paper}`]) >= 4.5, `${id}: ${ink} / ${paper}`);
    }
  }
  for (const [name, value] of Object.entries(theme.palettes[0].vars)) assert.ok(css.includes(`var(${name}, ${value})`), name);
});

test('renderDocument: every palette, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.full));
  }
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>',
    events: [{ ...demo.events[1], venue: '<img src=x onerror=alert(2)>' }] });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('empty optional data: no album, gift, families or music', () => {
  const page = body(render({ ...demo, story: [], accounts: [], music: '', families: [], places: [], images: { album: [] } }));
  assert.ok(page.includes(demo.bride.full));
  assert.equal(scene(page, 'album'), '');
  assert.equal(scene(page, 'mung-cuoi'), '');
  assert.doesNotMatch(page, /class="[^"]*\baccounts\b/);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null/);
  assert.match(scene(page, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);
});

test('long names, one or many events: every event gets directions and a calendar link', () => {
  const long = { ...demo, groom: { short: 'Hoàng Phương Thảo' }, events: [{ ...demo.events[1], venue: 'Trung tâm Hội nghị Tiệc cưới White Palace Phạm Văn Đồng' }] };
  const one = body(render(long));
  assert.match(one, /--dai:6;--dong:3/);
  assert.ok(one.includes('tại Trung tâm Hội nghị Tiệc cưới White Palace Phạm Văn Đồng'));
  const many = body(render({ ...demo, places: [], events: [...demo.events, { ...demo.events[1], title: 'Tiệc báo hỷ', main: false }] }));
  for (const [page, count] of [[one, 1], [many, 3]]) {
    const list = scene(page, 'thoi-gian');
    assert.equal(list.match(/data-ev="\d+"/g).length, count);
    assert.equal(list.match(/>Chỉ đường</g).length, count);
    assert.equal(list.match(/>Lưu vào lịch</g).length, count);
  }
});

test('each photo appears once; gift block uses the engine QR and copy services', () => {
  const full = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  for (const data of [demo, { ...demo, images: { album: full } }, { ...demo, images: { album: full.slice(0, 1) } }]) {
    const shown = [...body(render(data)).matchAll(/<img src="([^"]+\.jpg)"/g)].map(m => m[1]);
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
  }
  const gift = scene(render(demo), 'mung-cuoi');
  assert.match(gift, /class="[^"]*\baccounts\b/);
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000"/);
});

test('bride-first order keeps each family on the side of its person', () => {
  const hero = scene(render({ ...demo, order: 'bride-first' }), 'thiep');
  assert.ok(hero.indexOf('Nhà gái') < hero.indexOf('Nhà trai'));
});

test('hy-khoi images: 7 unique files, no duplicates', () => {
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

test('cover carries every event so a guest group without the main event sees its own time', () => {
  const page = render(demo);
  const raw = /class="hk-bia"[^>]*data-buoi="([^"]*)"/.exec(page)[1];
  const events = JSON.parse(raw.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
  assert.equal(events.length, demo.events.length);
  assert.deepEqual(events.map(e => e.gio), demo.events.map(e => e.date.slice(11, 16)));
});

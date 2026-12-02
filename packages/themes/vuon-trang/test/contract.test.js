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
const read = file => fs.readFileSync(path.join(PKG_DIR, file), 'utf8');
const css = read('theme.css');
const js = read('theme.js');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/vuon-trang/', ...opts });
// Chỉ phần thân thiệp: bỏ <head> và khối dữ liệu JSON cuối trang
const body = page => page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"'));
const scene = (page, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(page)?.[0] || '';
const gate = page => page.slice(page.indexOf('id="bia"'), page.indexOf('<section'));
// Ảnh trong các phần của thiệp (bìa biến mất sau khi mở, ảnh trong cổng chính là ảnh đầu trang)
const photos = page => [...body(page).replace(gate(body(page)), '').matchAll(/<img src="([^"]+\.jpg)"/g)].map(m => m[1]);
const unescape = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('vuon-trang contract: required features are placed in scenes', () => {
  assert.equal(theme.id, 'vuon-trang');
  assert.equal(theme.name, 'Vườn Trắng');
  assert.equal(theme.voice, 'trang-trong');
  assert.notEqual(theme.layout, 'stage');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.ok(theme.palettes.length >= 3);
  const page = render(demo);
  assert.match(scene(page, 'thiep'), /<a class="vt-nut" href="#xac-nhan">Xác nhận tham dự</);
  for (const title of ['Lễ thành hôn', 'Chú rể', 'Cô dâu', 'Thời gian và địa điểm', 'Album ảnh cưới', 'Xác nhận tham dự', 'Mừng cưới', 'Sổ lời chúc', 'Lời cảm ơn']) {
    assert.match(body(page), new RegExp(`<h[23]>${title}</h[23]>`), title);
  }
});

test('cover: a closed garden gate with a long opening ritual and a skip button', () => {
  const cover = gate(render(demo));
  assert.match(cover, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b[^>]*>Mở thiệp</);
  assert.match(cover, /<button[^>]*\bdata-skip\b[^>]*>Xem thiệp ngay</);
  assert.equal(cover.match(/class="vt-canh vt-canh-[tp]"/g).length, 2);
  // Cảnh mở dài 1,2 đến 2 giây, sau đó bìa mờ đi trong gateMs
  assert.ok(theme.moment.durationMs >= 1200 && theme.moment.durationMs <= 2000);
  assert.ok(theme.gateMs <= 900);
  assert.match(js, /if \(ctx\.reduced \|\| !bia\) return vao\(\);/);
  assert.match(css, /#bia \{[^}]*transition: opacity \.55s/);
});

test('scenes replay on every scroll through the engine reveal, nothing is observed only once', () => {
  assert.match(js, /reveal\(ctx, '\.theme-vuon-trang \.sh-scene \.vt-r'/);
  assert.doesNotMatch(js, /unobserve/);
  const page = render(demo);
  for (const id of ['thiep', 'loi-moi', 'hai-nguoi', 'thoi-gian', 'album', 'xac-nhan', 'mung-cuoi', 'loi-chuc', 'cam-on']) {
    assert.match(scene(page, id), /\bvt-r\b/, id);
  }
});

test('lite tier and reduced motion stop every looping animation', () => {
  for (const line of css.split('\n').filter(l => /animation:[^;]*infinite/.test(l))) {
    assert.ok(line.startsWith('html:not([data-motion="lite"])'), line);
  }
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
});

test('art files used by the stylesheet ship with the theme; server renders the same page every time', () => {
  const files = [...css.matchAll(/url\("(art\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(files.length >= 8);
  for (const file of files) assert.ok(fs.existsSync(path.join(PKG_DIR, file)), file);
  assert.doesNotMatch(js + read('cong.js'), /Math\.random/);
  assert.equal(render(demo), render(demo));
});

test('every palette meets AA for the colour pairs the layout uses; the first one is the CSS default', () => {
  const lum = hex => [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const pairs = [['chu', 'kem'], ['chu', 'giay'], ['chu', 'phan'], ['hoa', 'kem'], ['hoa', 'giay'], ['giay', 'reu'], ['giay', 'hoa']];
  for (const { id, vars } of theme.palettes) {
    for (const [ink, paper] of pairs) assert.ok(ratio(vars[`--vt-${ink}`], vars[`--vt-${paper}`]) >= 4.5, `${id}: ${ink} / ${paper}`);
  }
  const defaults = /:where\(:root\) \{([^}]*)\}/.exec(css)[1];
  for (const [name, value] of Object.entries(theme.palettes[0].vars)) assert.ok(defaults.includes(`${name}: ${value};`), name);
});

test('renderDocument: every palette, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.full));
  }
  const bad = '<img src=x onerror=alert(1)>';
  const evil = render({
    ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: bad,
    families: [{ side: 'Nhà trai', father: bad, mother: bad, address: bad }],
    events: [{ ...demo.events[2], title: bad, venue: bad, address: bad }],
    accounts: [{ who: bad, bank: bad, number: '"><b>', name: bad }],
  });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.ok(!evil.includes('"><b>'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('empty optional data: no album, gift, families, events or music', () => {
  const page = body(render({ ...demo, story: [], accounts: [], music: '', families: [], places: [], images: { album: [] } }));
  assert.ok(page.includes(demo.bride.full));
  assert.equal(scene(page, 'album'), '');
  assert.equal(scene(page, 'mung-cuoi'), '');
  assert.doesNotMatch(page, /class="[^"]*\baccounts\b/);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null/);
  assert.match(scene(page, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);

  const bare = body(render({ groom: demo.groom, bride: demo.bride, date: demo.date }));
  assert.doesNotMatch(bare, /undefined|null|NaN/);
  assert.match(scene(bare, 'thoi-gian'), /Lễ thành hôn[\s\S]*24\/10\/2027/);
});

test('one to four events: every event has its own card with directions and a calendar link', () => {
  const extra = { ...demo.events[2], title: 'Tiệc báo hỷ', main: false };
  for (const events of [[demo.events[2]], demo.events.slice(1), demo.events, [...demo.events, extra]]) {
    const list = scene(render({ ...demo, places: [], events }), 'thoi-gian');
    for (const re of [/data-ev="\d+"/g, />Chỉ đường</g, />Lưu vào lịch</g]) assert.equal(list.match(re).length, events.length, String(re));
  }
});

test('cover and first screen carry every event so a guest group sees its own time and place', () => {
  const page = render(demo);
  for (const part of [gate(page), scene(page, 'thiep')]) {
    const events = JSON.parse(unescape(/data-buoi="([^"]*)"/.exec(part)[1]));
    assert.deepEqual(events.map(e => e.gio), demo.events.map(e => `Lúc ${e.date.slice(11, 16)}`));
    assert.deepEqual(events.map(e => `${e.noi} ${e.tp}`), demo.events.map(e => `${e.venue}, ${demo.city}`));
    assert.match(part, /data-chinh="2"/);
    assert.match(part, /Lúc 17:30[\s\S]*Nhà hàng Bên Sông,[\s\S]*Huế/);
  }
});

test('long names wrap word by word and size the cover type', () => {
  const page = render({ ...demo, groom: { short: 'Nguyễn Hoàng Phương Nguyên' } });
  assert.match(page, /--dai:11/);
  assert.match(page, /<span class="vt-tu">Phương<\/span> <span class="vt-tu">Nguyên<\/span>/);
});

test('each photo appears once; gift block uses the engine QR and copy services', () => {
  const all = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  for (const images of [demo.images, { album: all }, { album: all.slice(0, 2) }, { album: all.slice(0, 1) }, { hero: all[0], groom: all[0], bride: all[0], thanks: all[0], album: all }]) {
    const shown = photos(render({ ...demo, images }));
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
  }
  assert.equal(photos(render(demo)).length, 6);
  const gift = scene(render(demo), 'mung-cuoi');
  assert.match(gift, /class="accounts"/);
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000">Chép số</);
});

test('bride-first order keeps each family with its person', () => {
  const people = scene(render({ ...demo, order: 'bride-first' }), 'hai-nguoi');
  const second = people.indexOf('<h2>Chú rể</h2>');
  assert.ok(people.indexOf('<h2>Cô dâu</h2>') < second);
  assert.ok(people.indexOf(demo.families[1].father) < second);
  assert.ok(people.indexOf(demo.families[0].father) > second);
});

test('demo data: fake accounts, three events, every referenced image ships with the theme', () => {
  assert.equal(demo.events.length, 3);
  assert.ok(demo.accounts.every(a => a.number === '0000000000'));
  const { hero, groom, bride, thanks, preview, album } = demo.images;
  for (const file of [hero, groom, bride, thanks, preview, ...album]) assert.ok(file && fs.existsSync(path.join(PKG_DIR, file)), file);
});

test('vuon-trang images: 7 unique files, no duplicates', () => {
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

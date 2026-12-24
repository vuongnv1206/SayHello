import { sharedPhotos } from '../../../shared-photos.mjs';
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
const read = file => fs.readFileSync(path.join(PKG_DIR, file), 'utf8');
const css = read('premium/theme.css');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/mam-qua/', ...opts });
const body = page => page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"'));
const scene = (page, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(page)?.[0] || '';
const gate = page => page.slice(page.indexOf('id="bia"'), page.indexOf('<section'));
const photos = page => [...body(page).replace(gate(body(page)), '').matchAll(/<img src="([^"]+\.(?:jpg|webp))"/g)].map(m => m[1]);
const text = page => body(page).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('mam-qua contract: required features sit in scenes, headings are plain wedding words', () => {
  assert.equal(theme.id, 'mam-qua');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.ok(theme.palettes.length >= 3);
  const page = render(demo);
  for (const title of ['Chú rể và cô dâu', 'Thời gian và địa điểm', 'Album ảnh cưới', 'Xác nhận tham dự', 'Mừng cưới', 'Sổ lời chúc', 'Lời cảm ơn']) {
    assert.match(body(page), new RegExp(`<h2><span>${title}</span></h2>`), title);
  }
  assert.match(scene(page, 'hai-nguoi'), /Hai họ nên duyên/);
  assert.match(scene(page, 'thiep'), /href="#xac-nhan">Xác nhận tham dự</);
});

test('cover: couple portrait with an opening ritual and a skip button', () => {
  const cover = gate(render(demo));
  assert.match(cover, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b[^>]*>Mở thiệp</);
  assert.match(cover, /<button[^>]*\bdata-skip\b[^>]*>Xem thiệp ngay</);
  assert.match(cover, /class="mq-portrait"/);
  assert.ok(cover.includes(demo.images.hero));
  assert.doesNotMatch(cover, /mq-tranh|mq-offering/);
  assert.match(scene(render(demo), 'hai-nguoi'), /mq-offering/);
  assert.doesNotMatch(scene(render(demo), 'cam-on'), /co-trap/);
  assert.doesNotMatch(css, /\.mq-offering[^}]*atelier\.webp/);
  assert.match(read('premium/theme.js'), /if \(ctx\.reduced \|\| !khung\) return vaoThiep\(\);/);
});

test('scroll effects replay through the engine reveal; lite tier stops everything', () => {
  assert.match(read('premium/theme.js'), /reveal\(ctx, '\.theme-mam-qua \.sh-scene \.mq-r'/);
  assert.doesNotMatch(read('premium/theme.js'), /unobserve/);
  assert.match(css, /html\[data-motion="lite"\] \.theme-mam-qua \*[^{]*\{[^}]*animation: none !important/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
  assert.match(read('hat.js'), /if \(ctx\.reduced/);
});

test('art files used by the stylesheet ship with the theme; server renders the same page every time', () => {
  const files = [...css.matchAll(/url\("(art\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(files.length >= 16);
  for (const file of files) assert.ok(fs.existsSync(path.join(PKG_DIR, file)), file);
  assert.doesNotMatch(read('premium/theme.js'), /Math\.random/);
  assert.equal(render(demo), render(demo));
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
    families: [{ side: bad, father: bad, mother: bad, address: bad }],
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
  for (const id of ['hai-nha', 'album', 'mung-cuoi']) assert.equal(scene(page, id), '', id);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null/);
  assert.match(scene(page, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);
  const bare = body(render({ groom: demo.groom, bride: demo.bride, date: demo.date }));
  assert.doesNotMatch(bare, /undefined|null|NaN/);
  assert.match(text(bare), /Thời gian và địa điểm.*24 tháng 10 năm 2027/);
});

test('every event has its own card with directions and a calendar link', () => {
  const extra = { ...demo.events[2], title: 'Tiệc báo hỷ', main: false };
  for (const events of [[demo.events[2]], demo.events, [...demo.events, extra]]) {
    const list = scene(render({ ...demo, places: [], events }), 'thoi-gian');
    for (const re of [/class="buoi[^"]*" data-ev="\d+"/g, />Chỉ đường</g, />Lưu vào lịch</g]) assert.equal(list.match(re).length, events.length, String(re));
    assert.equal(list.match(/class="buoi chinh"/g).length, 1);
  }
});

test('cover and first screen carry every event so a guest group sees its own time and place', () => {
  const page = render(demo);
  for (const part of [gate(page), scene(page, 'thiep')]) {
    assert.match(part, /data-chinh="2"/);
    assert.match(part, /data-buoi="[^"]*7 giờ[^"]*9 giờ 30[^"]*17 giờ 30/);
  }
});

test('long names wrap word by word and size the type', () => {
  const page = render({ ...demo, groom: { short: 'Nguyễn Hoàng Phương Nguyên' } });
  assert.match(page, /--dai:11/);
  assert.match(page, /<span class="mq-tu">Phương<\/span> <span class="mq-tu">Nguyên<\/span>/);
});

test('each photo appears once; gift block uses the engine QR and copy services', () => {
  const all = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  for (const images of [demo.images, { album: all }, { album: all.slice(0, 2) }, { hero: all[0], groom: all[0], bride: all[0], thanks: all[0], album: all }]) {
    const shown = photos(render({ ...demo, images }));
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
  }
  assert.equal(photos(render(demo)).length, 12);
  const gift = scene(render(demo), 'mung-cuoi');
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000">Chép số</);
});

test('bride-first order puts the bride first and keeps each family with its person', () => {
  const people = scene(render({ ...demo, order: 'bride-first' }), 'hai-nguoi');
  assert.match(people, /Cô dâu và chú rể/);
  const second = people.indexOf('>Chú rể</p>');
  assert.ok(people.indexOf('>Cô dâu</p>') < second);
  assert.ok(people.indexOf(demo.families[1].father) < second);
  assert.ok(people.indexOf(demo.families[0].father) > second);
});

test('demo data: fake accounts, every referenced file ships with the theme', () => {
  const resolveAsset = f => (f.startsWith('/_e/') ? path.resolve(PKG_DIR, '../../../packages', f.slice(4)) : path.join(PKG_DIR, f));
  assert.ok(demo.accounts.every(a => a.number === '0000000000'));
  const { hero, groom, bride, thanks, preview, album } = demo.images;
  for (const file of [hero, groom, bride, thanks, preview, ...album]) assert.ok(file && fs.existsSync(sharedPhotos.get(file) ?? resolveAsset(file)), file);
  assert.ok(fs.existsSync(path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music)), demo.music);
  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir);
  assert.equal(new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex'))).size, files.length);
});

test('household links follow explicit venues even when the bride is first', () => {
  const page = render({ ...demo, order: 'bride-first' });
  const people = scene(page, 'hai-nguoi');
  const [bride, groom] = people.split('<article class="nguoi">').slice(1);
  assert.match(bride, /href="#mq-le-0"/);
  assert.doesNotMatch(bride, /href="#mq-le-1"/);
  assert.match(groom, /href="#mq-le-1"/);
  assert.doesNotMatch(groom, /href="#mq-le-0"/);
  assert.doesNotMatch(people, /href="#mq-le-2"/);
  assert.equal(scene(page, 'lich-moi').match(/class="mq-hen"/g).length, 3);
  assert.match(scene(page, 'thoi-gian'), /class="tg-lich" data-ev="2"/);
});

test('one shared reception and ambiguous venues never assign a household', () => {
  const one = render({ ...demo, events: [demo.events[2]] });
  assert.equal(scene(one, 'lich-moi'), '');
  assert.doesNotMatch(scene(one, 'hai-nguoi'), /mq-hen/);
  assert.equal(scene(one, 'thoi-gian').match(/class="buoi/g).length, 1);
  const events = demo.events.map(e => ({ ...e, venue: 'Tư gia nhà trai và nhà gái' }));
  assert.doesNotMatch(scene(render({ ...demo, events }), 'hai-nguoi'), /mq-hen/);
});

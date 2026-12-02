import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme, { loaiNoi } from '../theme.js';
import { TRAM, CHANG, choTram, duongToi } from '../duong.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = file => fs.readFileSync(path.join(PKG_DIR, file), 'utf8');
const css = read('theme.css');
const js = read('theme.js');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/duong-ruoc-dau/', ...opts });
// Chỉ phần thân thiệp: bỏ <head> và khối dữ liệu JSON cuối trang
const body = html => html.slice(html.indexOf('<body'), html.indexOf('<script type="application/json"'));
const scene = (html, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(html)?.[0] || '';
const gate = html => html.slice(html.indexOf('id="bia"'), html.indexOf('<section'));
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const stops = html => JSON.parse(decode(/data-tram="([^"]*)"/.exec(html)[1]));
const buoi = (gio, title, extra = {}) => ({ title, date: `2027-10-24T${gio}:00+07:00`, venue: `Nơi ${title}`, address: 'Huế', ...extra });
// Ảnh trong các phần của thiệp (bìa biến mất sau khi mở, ảnh trong bìa chính là ảnh đầu trang)
const photos = html => [...body(html).replace(gate(body(html)), '').matchAll(/<img src="([^"]+\.jpg)"/g)].map(m => m[1]);

test('duong-ruoc-dau contract: required features are placed in scenes', () => {
  assert.equal(theme.id, 'duong-ruoc-dau');
  assert.deepEqual([...theme.fallback], []);
  assert.notEqual(theme.layout, 'stage');
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.equal(theme.palettes.length, 3);
  const page = render(demo);
  assert.match(scene(page, 'thiep'), /<a class="dr-nut" href="#xac-nhan">Xác nhận tham dự</);
  for (const title of ['Lễ thành hôn', 'Chú rể', 'Cô dâu', 'Thời gian và địa điểm', 'Album ảnh cưới', 'Xác nhận tham dự', 'Mừng cưới', 'Sổ lời chúc', 'Lời cảm ơn']) {
    assert.match(body(page), new RegExp(`<h[23]>${title}</h[23]>`), title);
  }
});

test('cover: a closed folded-map card with a long opening ritual and a skip button', () => {
  const cover = gate(render(demo));
  assert.match(cover, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b[^>]*>Mở thiệp</);
  assert.match(cover, /<button[^>]*\bdata-skip\b[^>]*>Xem thiệp ngay</);
  assert.equal(cover.match(/class="dr-nep-ban"/g).length, 4);
  assert.match(cover, /class="dr-soi t"[\s\S]*class="dr-soi p"/);
  assert.ok(theme.moment.durationMs >= 1200 && theme.moment.durationMs <= 2000);
  assert.ok(theme.gateMs <= 900);
  assert.match(js, /if \(ctx\.reduced \|\| !bia\) return vao\(\);/);
  assert.match(css, /#bia \{[^}]*transition: opacity \.55s/);
});

test('scenes replay on every scroll through the engine reveal, nothing is observed only once', () => {
  assert.match(js, /reveal\(ctx, '\.theme-duong-ruoc-dau \.sh-scene \.dr-r'/);
  assert.doesNotMatch(js, /unobserve/);
  const page = render(demo);
  for (const id of ['thiep', 'loi-moi', 'hanh-trinh', 'hai-nguoi', 'album-cuoi', 'xac-nhan', 'mung-cuoi', 'loi-chuc', 'cam-on']) {
    assert.match(scene(page, id), /\bdr-r\b/, id);
  }
});

test('palettes: AA contrast for the colour pairs the layout uses; the first one is the CSS default', () => {
  const lum = hex => [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const pairs = [['muc', 'kem'], ['muc', 'giay'], ['hoa', 'kem'], ['hoa', 'giay'], ['sang', 'son'], ['giay', 'son'], ['giay', 'nen'], ['sang', 'nen'], ['vang', 'nen'], ['nen', 'vang'], ['giay', 'reu'], ['sang', 'reu']];
  for (const { id, vars } of theme.palettes) {
    for (const [ink, paper] of pairs) assert.ok(ratio(vars[`--dr-${ink}`], vars[`--dr-${paper}`]) >= 4.5, `${id}: ${ink} / ${paper}`);
  }
  const root = /:where\(:root\)\s*\{([\s\S]*?)\}/.exec(css)[1];
  for (const [name, value] of Object.entries(theme.palettes[0].vars)) assert.ok(root.includes(`${name}: ${value};`), name);
});

test('lite tier and reduced motion stop every looping animation', () => {
  for (const line of css.split('\n').filter(l => /animation:[^;]*infinite/.test(l))) {
    assert.ok(line.startsWith('html:not([data-motion="lite"])'), line);
  }
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
});

test('art used by the stylesheet ships with the theme; server renders the same page every time', () => {
  const files = [...css.matchAll(/url\("(art\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(files.length >= 8);
  for (const file of files) assert.ok(fs.existsSync(path.join(PKG_DIR, file)), file);
  assert.doesNotMatch(js + read('duong.js'), /Math\.random/);
  assert.equal(render(demo), render(demo));
});

test('renderDocument: every palette, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.full));
  }
  const bad = '<img src=x onerror=alert(1)>';
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: bad, events: [buoi('09:00', bad, { venue: bad, lunar: bad, main: true })] });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('empty optional data: no album, gift, families, music or photos', () => {
  const page = body(render({ ...demo, story: [], accounts: [], music: '', families: [], places: [], images: { album: [] } }));
  assert.ok(page.includes(demo.bride.full));
  assert.equal(scene(page, 'album-cuoi'), '');
  assert.equal(scene(page, 'mung-cuoi'), '');
  assert.doesNotMatch(page, /class="[^"]*\baccounts\b/);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null|Con của/);
  assert.match(scene(page, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);
});

test('the map draws one stop per event (at most four) and always keeps the main one', () => {
  for (let n = 1; n <= 6; n++) {
    const events = Array.from({ length: n }, (_, i) => buoi(`${String(8 + i).padStart(2, '0')}:00`, `Buổi ${i + 1}`, i === n - 1 ? { main: true } : {}));
    const page = body(render({ ...demo, events }));
    const maps = [gate(page), scene(page, 'hanh-trinh')];
    for (const map of maps) {
      assert.equal(map.match(/<li class="dr-diem /g).length, Math.min(n, 4), `${n} buổi`);
      assert.match(map, new RegExp(`class="dr-diem [a-z]+ dich da-toi" data-ev="${n - 1}"`));
    }
    assert.equal(stops(page).length, n);
    // Danh sách trạm luôn đủ mọi buổi, mỗi buổi có chỉ đường và lưu lịch
    const way = scene(page, 'hanh-trinh');
    assert.equal(way.match(/<article class="dr-tram[^"]*" data-ev="\d+"/g).length, n);
    assert.equal(way.match(/>Chỉ đường</g).length, n);
    assert.equal(way.match(/>Lưu vào lịch</g).length, n);
    assert.match(way, /sơ đồ minh hoạ/);
  }
});

test('stops follow the clock but keep their original event index; the car heads to the main event', () => {
  const events = [buoi('17:30', 'Tiệc cưới', { main: true }), buoi('09:00', 'Lễ vu quy')];
  const page = body(render({ ...demo, events }));
  assert.deepEqual(stops(page).map(s => [s.i, s.gio, s.chinh]), [[1, '09:00', false], [0, '17:30', true]]);
  assert.match(scene(page, 'thiep'), /Lúc 17:30[\s\S]*Nơi Tiệc cưới, Huế/);
  assert.match(scene(page, 'thiep'), /href="#xac-nhan">Xác nhận tham dự</);
});

test('road geometry: stops stay inside the map and the route reaches its destination', () => {
  for (const [x, y] of TRAM) assert.ok(x > 100 && x < 800 && y > 300 && y < 1400, `${x},${y}`);
  assert.equal(CHANG.length, 5);
  for (let j = 0; j < 4; j++) assert.deepEqual(CHANG[j].at(-1), TRAM[j]);
  for (let n = 1; n <= 4; n++) assert.equal(choTram(n).length, n);
  assert.match(duongToi(2), /^M-40 320C/);
  assert.equal((duongToi(4).match(/C/g) || []).length, 5);
});

test('stop drawings are chosen from the venue and event name', () => {
  assert.equal(loaiNoi({ venue: 'Tư gia nhà gái' }), 'nha');
  assert.equal(loaiNoi({ venue: 'Nhà hàng Bên Sông' }), 'sanh');
  assert.equal(loaiNoi({ venue: 'Nhà thờ Phủ Cam' }), 'tho');
  assert.equal(loaiNoi({}), 'nha');
});

test('cover and first screen carry every event so a guest group sees its own time and place', () => {
  const page = render(demo);
  for (const part of [gate(page), scene(page, 'thiep')]) {
    const events = JSON.parse(decode(/data-buoi="([^"]*)"/.exec(part)[1]));
    assert.deepEqual(events.map(e => e.gio), demo.events.map(e => `Lúc ${e.date.slice(11, 16)}`));
    assert.match(part, /data-chinh="2"/);
    assert.match(part, /Lúc 17:30[\s\S]*Nhà hàng Bên Sông,[\s\S]*Huế/);
  }
});

test('each photo appears once; the album keeps what the other places do not use', () => {
  const full = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  for (const images of [demo.images, { album: full }, { album: full.slice(0, 1) }, { album: full.slice(0, 3), groom: full[0] }, { hero: full[0], groom: full[0], bride: full[0], thanks: full[0], album: full }]) {
    const shown = photos(render({ ...demo, images }));
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
  }
  const page = render(demo);
  assert.equal(photos(page).length, 6);
  assert.equal(scene(page, 'album-cuoi').match(/<img /g).length, 2);
  assert.match(scene(page, 'hai-nguoi'), /anh4\.jpg[\s\S]*anh5\.jpg/);
});

test('bride-first order puts the bride first and each family stays with its person', () => {
  const two = scene(body(render({ ...demo, order: 'bride-first' })), 'hai-nguoi');
  assert.ok(two.indexOf('>Cô dâu</h2>') < two.indexOf('>Chú rể</h2>'));
  assert.match(two, /Huỳnh Thanh Trúc[\s\S]*Con của ông Huỳnh Văn Phước và bà Lê Thị Ngọc Lan[\s\S]*Đoàn Nhật Minh[\s\S]*Con của ông Đoàn Quang Hải/);
});

test('gift block uses the engine QR and copy services', () => {
  const gift = scene(render(demo), 'mung-cuoi');
  assert.match(gift, /class="[^"]*\baccounts\b/);
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000"/);
});

test('duong-ruoc-dau images: 7 unique files, no duplicates', () => {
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

test('laptop cover: the knot is a second open button, taps burst, hover tilts; the open scene matches the first screen', () => {
  const cover = gate(render(demo));
  assert.match(cover, /<svg class="dr-nut-day"[^>]*role="button"[^>]*tabindex="0"[^>]*aria-label="Mở thiệp"/);
  assert.equal(cover.match(/\bdata-open\b/g).length, 1);
  assert.match(js, /burst\(ctx, x, y, \{ colors: MAU_BUNG/);
  assert.match(js, /hoverFx\(ctx, el\.querySelectorAll\('\.dr-nut-day'\)/);
  assert.match(js, /e\.key !== 'Enter' && e\.key !== ' '/);
  assert.ok(theme.gateMs <= 900);
  // thẻ giữ chỗ và khung ảnh của bìa dùng cùng luật CSS với màn đầu
  assert.match(cover, /class="dr-the-dau dr-the-ma"/);
  assert.match(css, /:is\(\.dr-hero-anh, \.dr-tran-anh\)/);
  assert.match(css, /aspect-ratio: 3 \/ 4/);
  assert.doesNotMatch(css, /\.dr-hero-anh img \{[^}]*scale\(1\.1\)[^}]*\}[^@]*@media \(min-width: 900px\)[^}]*\.dr-hero-anh img/);
});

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
const source = fs.readFileSync(path.join(PKG_DIR, 'theme.js'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/song-hy/', ...opts });
// Chỉ phần thân thiệp: bỏ <head> và khối dữ liệu JSON cuối trang
const body = html => html.slice(html.indexOf('<body'), html.indexOf('<script type="application/json"'));
const scene = (html, id) => new RegExp(`<(?:section|div)[^>]*id="${id}"[\\s\\S]*?</(?:section|div)>\\s*(?=<(?:section|div|button|aside))`).exec(html)?.[0] || '';

test('song-hy contract: gate has the opening ritual, skip button and fast gateMs', () => {
  assert.equal(theme.id, 'song-hy');
  assert.deepEqual([...theme.fallback], []);
  assert.notEqual(theme.layout, 'stage');
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.equal(theme.palettes.length, 3);
  const page = render(demo);
  assert.match(page, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b[^>]*>Mở thiệp</);
  assert.match(page, /<button[^>]*\bdata-skip\b[^>]*>Xem thiệp ngay</);
  // thiệp tách làm hai nửa, mỗi nửa mang một bản huy hiệu Song Hỷ
  assert.equal(page.match(/class="sy-nua (tren|duoi)"/g).length, 2);
  assert.equal(page.match(/class="sy-huy"/g).length, 2);
});

test('every palette meets AA contrast for the colour pairs the layout uses; the first one is the CSS default', () => {
  const lum = hex => [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const pairs = [['muc', 'nga'], ['muc', 'nga-dam'], ['son', 'nga'], ['son', 'nga-dam'], ['kim-dam', 'nga'], ['kim-dam', 'nga-dam'], ['nga', 'son'], ['nga', 'sau'], ['kim-sang', 'son'], ['kim-sang', 'sau'], ['kim', 'sau']];
  for (const { id, vars } of theme.palettes) {
    for (const [ink, paper] of pairs) {
      assert.ok(ratio(vars[`--sy-${ink}`], vars[`--sy-${paper}`]) >= 4.5, `${id}: ${ink} / ${paper}`);
    }
  }
  const root = /:where\(:root\)\s*\{([^}]*)\}/.exec(css)?.[1] || '';
  for (const [name, value] of Object.entries(theme.palettes[0].vars)) assert.ok(root.includes(`${name}: ${value}`), name);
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
  assert.doesNotMatch(page, /id="album"/);
  assert.doesNotMatch(page, /id="mung-cuoi"/);
  assert.doesNotMatch(page, /class="[^"]*\baccounts\b/);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null/);
  assert.match(page, /<form[^>]*data-sh="rsvp"/);
});

test('long names, one or many events: every event gets directions and a calendar link', () => {
  const long = { ...demo, groom: { short: 'Hoàng Phương Thảo' }, events: [{ ...demo.events[1], venue: 'Trung tâm Hội nghị Tiệc cưới White Palace Phạm Văn Đồng' }] };
  const one = body(render(long));
  assert.match(one, /--dai:17/);
  assert.ok(one.includes('Trung tâm Hội nghị Tiệc cưới White Palace Phạm Văn Đồng'));
  const many = body(render({ ...demo, places: [], events: [...demo.events, { ...demo.events[1], title: 'Tiệc báo hỷ', main: false }] }));
  for (const [page, count] of [[one, 1], [many, 3]]) {
    const list = page.slice(page.indexOf('id="thoi-gian"'), page.indexOf('id="lich"'));
    assert.equal(list.match(/<article[^>]*data-ev="\d+"/g).length, count);
    assert.equal(list.match(/>Chỉ đường</g).length, count);
    assert.equal(list.match(/>Lưu vào lịch</g).length, count);
  }
});

test('each photo appears once; gift block uses the engine QR and copy services', () => {
  const full = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  for (const data of [demo, { ...demo, images: { album: full } }, { ...demo, images: { album: full.slice(0, 1) } }, { ...demo, images: { hero: full[0], album: full } }]) {
    const shown = [...body(render(data)).matchAll(/<img src="([^"]+\.jpg)"/g)].map(m => m[1]);
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
  }
  const gift = render(demo);
  assert.match(gift, /class="[^"]*\baccounts\b/);
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000"/);
});

test('bride-first order keeps each family on the side of its person', () => {
  const page = render({ ...demo, order: 'bride-first' });
  const people = page.slice(page.indexOf('id="loi-moi"'), page.indexOf('id="hai-ho"'));
  assert.ok(people.indexOf('Nhà gái') < people.indexOf('Nhà trai'));
  assert.ok(people.indexOf('Nguyễn Văn Sơn') < people.indexOf('Phạm Quang Huy'));
  const names = page.slice(page.indexOf('id="hai-ho"'), page.indexOf('id="thoi-gian"'));
  assert.ok(names.indexOf('Nguyễn Khánh Vy') < names.indexOf('Phạm Gia Bảo'));
});

test('song-hy images: 7 unique files, no duplicates', () => {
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

test('cover and hero carry every event so a guest group without the main event sees its own time', () => {
  const page = render(demo);
  for (const cls of ['sy-bia', 'sy-dau']) {
    const raw = new RegExp(`class="${cls}[^"]*"[^>]*data-buoi="([^"]*)"`).exec(page)[1];
    const events = JSON.parse(raw.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    assert.equal(events.length, demo.events.length, cls);
    assert.deepEqual(events.map(e => e.gio), demo.events.map(e => e.date.slice(11, 16)));
  }
});

test('scroll reveal replays through the engine; no one-shot observer; CSS stays inside .theme-song-hy', () => {
  assert.match(source, /reveal\(ctx, '\.theme-song-hy \.sh-scene \.sy-vao'/);
  assert.doesNotMatch(source, /unobserve/);
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  for (const m of rules.matchAll(/(?:^|[};])\s*([^{}@;]+)\{/g)) {
    for (const part of m[1].replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, '()').split(',')) {
      const sel = part.trim();
      if (sel && sel !== ':where()') assert.ok(sel.includes('.theme-song-hy'), `selector ngoài .theme-song-hy: ${sel}`);
    }
  }
  // hoạt ảnh chỉ chạy ở bản thường (html:not([data-motion="lite"])) hoặc nằm trong khối giảm chuyển động
  const bare = css.split('\n').filter(l => /^\.theme-song-hy[^{]*\{[^}]*\banimation(-name)?:/.test(l));
  assert.deepEqual(bare, []);
});

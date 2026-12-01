import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme, { ngayBangChu } from '../theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/khan-voan/', ...opts });
// Chỉ phần thân thiệp: bỏ <head> và khối dữ liệu JSON cuối trang
const body = html => html.slice(html.indexOf('<body'), html.indexOf('<script type="application/json"'));
const scene = (html, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(html)?.[0] || '';
const cover = html => html.slice(html.indexOf('id="bia"'), html.indexOf('id="thiep"'));
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('khan-voan contract: required features are placed in scenes, cover opens fast', () => {
  assert.equal(theme.id, 'khan-voan');
  assert.equal(theme.name, 'Khăn Voan');
  assert.equal(theme.voice, 'trang-trong');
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
    for (const [ink, paper] of [['sam', 'nga'], ['phan', 'sam']]) {
      assert.ok(ratio(vars[`--kv-${ink}`], vars[`--kv-${paper}`]) >= 4.5, `${id}: ${ink} / ${paper}`);
    }
  }
  const root = /:where\(:root\)\s*{([^}]*)}/.exec(css)?.[1] || '';
  for (const [name, value] of Object.entries(theme.palettes[0].vars)) assert.ok(root.includes(`${name}: ${value};`), name);
});

test('renderDocument: every palette, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.full));
  }
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>',
    events: [{ ...demo.events[1], venue: '<img src=x onerror=alert(2)>', lunar: '<b>x</b>' }] });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.ok(!evil.includes('<b>x</b>'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('empty optional data: no photos, gift, families, music or story', () => {
  const page = body(render({ ...demo, story: [], accounts: [], music: '', families: [], places: [], images: { album: [] } }));
  assert.ok(page.includes(demo.bride.full));
  assert.equal(scene(page, 'album'), '');
  assert.equal(scene(page, 'mung-cuoi'), '');
  assert.doesNotMatch(page, /class="[^"]*\baccounts\b/);
  assert.doesNotMatch(page, /<img|sh-audio|undefined|null|NaN/);
  assert.match(scene(page, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);
  assert.match(scene(page, 'loi-moi'), /niềm vinh hạnh của chúng tôi/);
});

test('long names, one to four events: every event gets directions and a calendar link', () => {
  const long = body(render({ ...demo, groom: { short: 'Nguyễn Hoàng Phương Nam', full: 'Nguyễn Hoàng Phương Nam' } }));
  assert.match(long, /class="kv-ten kv-dai kv-doc"/);
  assert.match(long, /--dai:12;--tong:24/);
  const more = ['Lễ vu quy', 'Lễ thành hôn', 'Tiệc cưới', 'Tiệc báo hỷ'].map(title => ({ ...demo.events[0], title }));
  for (const count of [1, 2, 4]) {
    const list = scene(body(render({ ...demo, places: [], events: more.slice(0, count) })), 'thoi-gian');
    assert.equal(list.match(/data-ev="\d+"/g).length, count);
    assert.equal(list.match(/>Chỉ đường</g).length, count);
    assert.equal(list.match(/>Lưu vào lịch</g).length, count);
  }
});

test('cover and first scene name the same main event; every event travels with them for guest groups', () => {
  const page = render(demo);
  for (const part of [cover(page), scene(page, 'thiep')]) {
    assert.ok(part.includes('Tiệc cưới lúc 17:30'));
    assert.ok(part.includes('Nhà hàng Bên Sông, Huế'));
    const list = JSON.parse(decode(/data-buoi="([^"]*)"/.exec(part)[1]));
    assert.equal(list.length, demo.events.length);
    assert.deepEqual(list[0], { ngay: 'Chủ Nhật, 24 tháng 10 năm 2027', gio: 'Lễ thành hôn lúc 09:00', noi: 'Tư gia nhà gái, Huế' });
  }
  assert.match(cover(page), /data-guest data-fallback="Quý khách"/);
  assert.match(scene(page, 'thiep'), /<a class="kv-nut" href="#xac-nhan">Xác nhận tham dự</);
  assert.equal(page.match(/<h1[\s>]/g).length, 1);
});

test('the wedding date is written in words', () => {
  assert.deepEqual([1, 10, 11, 15, 20, 21, 24, 25, 31].map(ngayBangChu),
    ['Mùng một', 'Mùng mười', 'Mười một', 'Mười lăm', 'Hai mươi', 'Hai mươi mốt', 'Hai mươi bốn', 'Hai mươi lăm', 'Ba mươi mốt']);
  const invite = scene(render(demo), 'loi-moi');
  assert.ok(invite.includes('Hai mươi bốn'));
  assert.ok(invite.includes('tháng Mười'));
  assert.ok(invite.includes('Năm 2027, nhằm ngày 25 tháng 9 năm Đinh Mùi'));
  assert.match(invite, /class="sh-cal /);
});

test('each photo appears once after the cover; gift block uses the engine QR and copy services', () => {
  const full = Array.from({ length: 6 }, (_, i) => `images/anh${i + 1}.jpg`);
  const cases = [demo, { ...demo, images: { album: full } }, { ...demo, images: { album: full.slice(0, 2) } },
    { ...demo, images: { hero: full[0], groom: full[0], album: full.slice(0, 3) } }];
  for (const data of cases) {
    const page = body(render(data));
    // Bìa và cảnh đầu là cùng một khung ảnh (bìa mờ đi để lộ cảnh đầu), nên chỉ đếm từ cảnh đầu
    const shown = [...page.slice(page.indexOf('id="thiep"')).matchAll(/<img src="([^"]+\.jpg)"/g)].map(m => m[1]);
    assert.ok(shown.length);
    assert.equal(new Set(shown).size, shown.length, shown.join(' '));
    const portraits = (scene(page, 'hai-nguoi').match(/<img /g) || []).length;
    assert.ok(portraits === 0 || portraits === 2, 'chú rể và cô dâu cùng có ảnh hoặc cùng không');
  }
  const gift = scene(render(demo), 'mung-cuoi');
  assert.match(gift, /class="[^"]*\baccounts\b/);
  assert.match(gift, /<img[^>]*data-sh="qr"/);
  assert.match(gift, /data-sh="copy" data-copy="0000000000"/);
});

test('bride-first order puts the bride first and keeps each family with its person', () => {
  const couple = scene(render({ ...demo, order: 'bride-first' }), 'hai-nguoi');
  assert.ok(couple.indexOf('<h2>Cô dâu</h2>') < couple.indexOf('<h2>Chú rể</h2>'));
  const [bride, groom] = couple.split('<article').slice(1);
  assert.ok(bride.includes(demo.families[1].mother));
  assert.ok(groom.includes(demo.families[0].mother));
});

test('titles are plain wedding wording', () => {
  const page = render(demo);
  for (const title of ['Lễ thành hôn', 'Chú rể', 'Cô dâu', 'Thời gian và địa điểm', 'Album ảnh cưới', 'Xác nhận tham dự', 'Mừng cưới', 'Sổ lời chúc', 'Lời cảm ơn']) {
    assert.match(page, new RegExp(`<h2>${title}</h2>|<h2 class="kv-troi">${title}</h2>`), title);
  }
  assert.match(page, />Gửi xác nhận</);
});

test('khan-voan images: 7 unique files, no duplicates', () => {
  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  assert.equal(files.length, 7);
  const hashes = new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')));
  assert.equal(hashes.size, files.length);
  for (const src of [demo.images.hero, demo.images.groom, demo.images.bride, demo.images.thanks, ...demo.images.album, demo.images.preview]) {
    assert.ok(fs.existsSync(path.join(PKG_DIR, src)), src);
  }
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

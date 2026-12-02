import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme, { gocCung, gocVanh, chiaAnh } from '../theme.js';
import demo from '../demo.json' with { type: 'json' };

const PKG_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
const source = fs.readFileSync(path.join(PKG_DIR, 'theme.js'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/gio-lanh/', ...opts });
// Chỉ phần thân của một cảnh, bỏ ngăn "Thông tin nhanh" và dữ liệu cho trình duyệt
const scene = (page, id) => page.split(`id="${id}" data-scene`)[1]?.split(/<\/section>/)[0] || '';
const gate = page => page.split('data-kind="gate"')[1]?.split('<section')[0] || '';
const count = (text, re) => (text.match(re) || []).length;

test('gio-lanh contract: required features are placed in scenes, long opening has a skip button', () => {
  assert.equal(theme.id, 'gio-lanh');
  assert.notEqual(theme.layout, 'stage');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.ok(theme.palettes.length >= 3);
  const cover = gate(render(demo));
  assert.ok(/<button[^>]*data-open[^>]*data-ritual|<button[^>]*data-ritual[^>]*data-open/.test(cover), 'nút mở có data-open và data-ritual');
  assert.ok(/<button[^>]*data-skip/.test(cover), 'nút bỏ qua nghi thức');
  assert.ok(cover.includes('Xem thiệp ngay'));
});

test('every palette changes the same CSS variables, and the first one is the :where(:root) default', () => {
  const [first, ...others] = theme.palettes;
  const keys = Object.keys(first.vars).sort();
  const root = css.match(/:where\(:root\)\s*\{([^}]*)\}/)?.[1] || '';
  for (const key of keys) assert.ok(root.includes(`${key}: ${first.vars[key]}`), `default of ${key} differs from the first palette`);
  for (const { id, vars } of others) {
    assert.deepEqual(Object.keys(vars).sort(), keys, id);
    assert.notEqual(vars['--gl-nau'], first.vars['--gl-nau'], id);
  }
});

test('text pairs used by the theme meet WCAG AA in every palette', () => {
  const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  // [chữ, nền, mức tối thiểu]; 3 là chữ lớn từ 24px
  const pairs = [
    ['kem', 'nau'], ['kem', 'nau-sau'], ['mat-sang', 'nau'], ['mat-sang', 'nau-sau'], ['kem-sang', 'nau'], ['mat-sang', 'son'], ['kem-sang', 'son'], ['kem', 'son'],
    ['nau', 'kem'], ['nau', 'kem-sang'], ['nau', 'dao-nhat'], ['nau', 'mat-sang'], ['nau', 'mat'], ['son', 'kem'], ['son', 'kem-sang'], ['son', 'dao-nhat'],
    ['mat-dam', 'kem'], ['mat-dam', 'kem-sang'], ['mat-dam', 'dao-nhat'], ['son', 'mat-sang', 3], ['nau', 'dao'],
  ];
  for (const { id, vars } of theme.palettes) {
    for (const [fg, bg, min = 4.5] of pairs) {
      const r = ratio(vars[`--gl-${fg}`], vars[`--gl-${bg}`]);
      assert.ok(r >= min, `${id}: ${fg} on ${bg} = ${r.toFixed(2)}`);
    }
  }
});

test('hour of the ceremony places the sun on the arc and the marker on the cover ring', () => {
  assert.equal(gocCung('2027-10-24T06:00:00+07:00'), 176);
  assert.equal(gocCung('2027-10-24T14:00:00+07:00'), 90);
  assert.equal(gocCung('2027-10-24T22:00:00+07:00'), 4);
  assert.ok(gocCung('2027-10-24T17:30:00+07:00') < gocCung('2027-10-24T09:00:00+07:00'));
  assert.equal(gocVanh('2027-10-24T03:00:00+07:00'), 90);
  assert.equal(gocVanh('2027-10-24T15:00:00+07:00'), 90);
  assert.equal(gocVanh('2027-10-24T00:00:00+07:00'), 0);
});

test('one to four ceremonies: an hour chip, a dial marker and a card each; cover and first screen show the main one', () => {
  const extra = { title: 'Tiệc báo hỷ', date: '2027-10-25T19:00:00+07:00' };
  const all = [...demo.events, extra];
  for (let n = 1; n <= 4; n++) {
    const page = render({ ...demo, events: all.slice(0, n) });
    assert.equal(count(gate(page), /<li data-ev="/g), n);
    assert.equal(count(scene(page, 'thoi-gian'), /class="gl-buoi[^"]*" data-ev="/g), n);
    assert.equal(count(scene(page, 'thoi-gian'), /class="gl-diem" data-ev="/g), n);
    assert.equal(count(scene(page, 'mo-dau'), /class="gl-hen[^"]*" data-ev="/g), n);
    assert.equal(count(scene(page, 'mo-dau'), /class="gl-hen[^"]*" data-ev="\d+" data-chinh>/g), 1);
  }
  const page = render(demo);
  assert.ok(gate(page).includes('data-chinh class="la-chinh"'));
  assert.ok(scene(page, 'mo-dau').includes('17:30'));
  assert.doesNotThrow(() => render({ ...demo, events: [] }));
});

test('each photo appears in exactly one place; the hero photo is only previewed again inside the opening scene', () => {
  const page = render(demo);
  const body = page.split('<script type="application/json" id="sh-data">')[0];
  const gateHtml = gate(page);
  const inGate = n => count(gateHtml, new RegExp(`<img[^>]*src="[^"]*anh${n}\\.jpg"`, 'g'));
  for (let i = 1; i <= 6; i++) {
    const total = count(body, new RegExp(`<img[^>]*src="[^"]*anh${i}\\.jpg"`, 'g'));
    assert.equal(total - inGate(i), 1, `anh${i}`);
  }
  assert.equal(inGate(1), 2, 'ảnh màn đầu hiện trong cửa trăng và trong lớp nở ra');
  for (let i = 2; i <= 6; i++) assert.equal(inGate(i), 0, `anh${i} không nằm ở bìa`);
  const few = render({ ...demo, images: { album: demo.images.album } });
  for (let i = 1; i <= 3; i++) assert.ok(count(few.split('id="sh-data"')[0], new RegExp(`<img[^>]*src="[^"]*anh${i}\\.jpg"`, 'g')) - count(gate(few), new RegExp(`<img[^>]*src="[^"]*anh${i}\\.jpg"`, 'g')) <= 1, `anh${i}`);
});

test('photos are split without repeats', () => {
  const a = chiaAnh({ img: (slot, i) => ({ hero: 'h', groom: 'a', bride: 'a', thanks: 'h' }[slot] || ''), album: ['h', 'a', 'b'] });
  assert.deepEqual([a.hero, a.groom, a.bride, a.thanks], ['h', 'a', '', '']);
  assert.deepEqual(a.album, ['b']);
});

test('renderDocument: every palette, stripped optional data, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.short));
  }
  const bare = render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } });
  assert.ok(bare.includes(demo.bride.short));
  assert.ok(!bare.includes('id="mung-cuoi"') && !bare.includes('id="album-cuoi"') && !bare.includes('<img src=""') && !bare.includes('src=""'));
  assert.ok(!/class="gl-nha[ "]/.test(bare), 'không có khối nhà trai, nhà gái khi thiếu gia đình');
  const noPhoto = render({ ...demo, images: {} });
  assert.ok(noPhoto.includes('gl-ve-troi') && !/<img[^>]*(anh|images\/)/.test(noPhoto), 'không ảnh thì vẽ vòm trời thay chỗ ảnh');
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
  const long = render({ ...demo, groom: { short: 'Nguyễn Hoàng Bảo Long Quân', full: 'Nguyễn Hoàng Bảo Long Quân' }, bride: { short: 'Trần Thị Khánh Linh Chi', full: 'Trần Thị Khánh Linh Chi' } });
  assert.ok(long.includes('rat-dai') && long.includes('Khánh Linh Chi'));
});

test('gift and reply use the shared engine hooks', () => {
  const page = render(demo);
  assert.equal(count(scene(page, 'mung-cuoi'), /data-sh="qr"/g), demo.accounts.length);
  assert.equal(count(scene(page, 'mung-cuoi'), /data-sh="copy"/g), demo.accounts.length);
  assert.ok(scene(page, 'mung-cuoi').includes('class="accounts"'));
  assert.ok(scene(page, 'xac-nhan').includes('data-sh="rsvp"'));
  assert.ok(scene(page, 'loi-chuc').includes('data-sh="wish"'));
  assert.ok(scene(page, 'loi-chuc').includes('data-sh="wishes"'));
  assert.ok(scene(page, 'lich-cuoi').includes('data-sh="countdown"'));
});

test('animation: blocks come back with reveal() and nothing loops unboundedly in the scroll code', () => {
  assert.ok(/import \{[^}]*\breveal\b[^}]*\} from '@sayhello\/engine'/.test(source));
  assert.ok(!source.includes('IntersectionObserver'), 'dùng reveal() của bộ máy, không tự viết IntersectionObserver một lần');
  for (const k of ['x-trai', 'x-phai', 'x-phong', 'x-xoay', 'x-hoa', 'x-no', 'x-cung', 'x-lich', 'x-lat-trai']) assert.ok(css.includes(`.${k}`), k);
  const loops = css.match(/infinite/g) || [];
  assert.ok(loops.length <= 12, `${loops.length} dòng infinite`);
  // Hiệu ứng lặp chỉ ở bản thường
  for (const m of css.matchAll(/([^{}]*)\{[^{}]*infinite[^{}]*\}/g)) assert.ok(/data-motion="lite"\]\)/.test(m[1]), `lặp ngoài bản thường: ${m[1].trim()}`);
  // Chữ vẫn đọc được mà không cần JS: trạng thái ẩn do reveal() thêm lớp, không phải CSS tĩnh
  assert.ok(!/\.gl-x\s*\{[^}]*opacity:\s*0/.test(css));
});

test('cover opens by turning, not only fading: moon gate, ring, seal, eight blades, iris layer', () => {
  const cover = gate(render(demo));
  for (const part of ['gl-cua', 'gl-vanh', 'gl-an', 'gl-lo', 'gl-vong-sang', 'gl-hat', 'gl-khac']) assert.ok(cover.includes(part), part);
  assert.equal(count(cover, /class="gl-canh"/g), 8);
  assert.ok(css.includes('.dang-mo .gl-canh') && css.includes('rotate(86deg)'));
  assert.ok(theme.moment.durationMs > 900 && theme.gateMs <= 900);
});

test('gio-lanh images: 7 unique files, 900x1200, no duplicates', () => {
  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  assert.equal(files.length, 7);
  assert.ok(files.includes('xem-truoc.jpg'));
  const hashes = new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')));
  assert.equal(hashes.size, files.length);
  for (const f of files) {
    const b = fs.readFileSync(path.join(dir, f));
    let i = 2, size = null;
    while (i < b.length) {
      if (b[i] !== 0xff) break;
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xc3) { size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
      i += 2 + len;
    }
    assert.deepEqual(size, [900, 1200], f);
  }
});

test('music points at a track shipped with the app', () => {
  const file = path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music);
  assert.ok(fs.existsSync(file), demo.music);
});

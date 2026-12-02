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
const src = fs.readFileSync(path.join(PKG_DIR, 'theme.js'), 'utf8');
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/thap-ly/', ...opts });
const photos = page => [...page.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);

const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test('thap-ly contract: long opening ritual with a skip button, cover gate fades fast', () => {
  assert.equal(theme.id, 'thap-ly');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.gateMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.tagline);
  assert.notEqual(theme.layout, 'stage');
  const page = render(demo);
  assert.match(page, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b|<button[^>]*\bdata-ritual\b[^>]*\bdata-open\b/);
  assert.match(page, /<button[^>]*\bdata-skip\b/);
  assert.ok(src.includes('data-ritual'));
  assert.ok(src.includes('reveal('), 'sections must use the engine reveal() so the motion replays both ways');
  assert.ok(!src.includes('unobserve'), 'no one-shot IntersectionObserver');
});

test('warm champagne palettes: no cobalt, all share the same variables and meet AA', () => {
  assert.ok(theme.palettes.length >= 3);
  assert.equal(theme.palettes[0].id, 'vang-do');
  assert.equal(theme.palettes[0].vars['--tl-dem'], '#2a0c14');
  const keys = Object.keys(theme.palettes[0].vars);
  for (const key of keys) assert.ok(css.includes(`var(${key},`), `no fallback in theme.css for ${key}`);
  assert.ok(/:where\(:root\)\s*\{[^}]*--tl-dem/.test(css), 'palette defaults must be declared in :where(:root)');
  for (const { id, vars } of theme.palettes) {
    assert.deepEqual(Object.keys(vars), keys, id);
    for (const v of Object.values(vars)) assert.ok(v.toLowerCase() !== '#1b2c97', id);
    for (const [fg, bg] of [['--tl-nga', '--tl-dem'], ['--tl-vang', '--tl-dem'], ['--tl-vang', '--tl-nhung'], ['--tl-nga', '--tl-nhung'],
      ['--tl-muc', '--tl-nga'], ['--tl-muc', '--tl-sam'], ['--tl-dong', '--tl-nga'], ['--tl-dem', '--tl-vang'], ['--tl-nga', '--tl-no']]) {
      assert.ok(contrast(vars[fg], vars[bg]) >= 4.5, `${id}: ${fg} on ${bg} = ${contrast(vars[fg], vars[bg]).toFixed(2)}`);
    }
  }
});

test('crystal art is shipped and referenced by the stylesheet', () => {
  const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, ''));
  assert.ok(urls.length >= 20);
  for (const u of new Set(urls)) assert.ok(fs.existsSync(path.join(PKG_DIR, u)), u);
  for (const f of ['thap-rong.webp', 'thap-day.webp', 'chai.webp', 'hoa-a.webp', 'ly-trai.webp']) assert.ok(fs.existsSync(path.join(PKG_DIR, 'art', f)), f);
});

test('renderDocument: every palette, stripped optional data, XSS and prototype keys', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.short));
  }
  const bare = render({ ...demo, story: [], accounts: [], music: '', families: [], images: { album: [] } });
  assert.ok(bare.includes(demo.bride.short));
  assert.ok(!bare.includes('class="accounts"'));
  assert.ok(!bare.includes('id="album"'));
  assert.deepEqual(photos(bare), []);
  const evil = render({ ...demo, groom: { short: '<script>alert(1)</script>', full: 'x' }, city: '<img src=x onerror=alert(1)>' });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('one or many ceremonies, and long names', () => {
  const one = render({ ...demo, events: [demo.events[0]] });
  assert.ok(one.includes('data-ev="0"'));
  assert.ok(!one.includes('data-ev="1"'));
  const many = render({ ...demo, events: [...demo.events, { title: 'Lễ báo hỷ', date: '2027-10-30T11:00:00+07:00', venue: 'Hội trường' }] });
  assert.ok(many.includes('data-ev="2"') && many.includes('Lễ báo hỷ'));
  assert.doesNotThrow(() => render({ ...demo, events: [], places: [] }));
  const long = 'Nguyễn Hoàng Bảo Phương Thảo';
  assert.ok(render({ ...demo, bride: { short: long, full: long } }).includes(long));
});

test('each photo appears in one place only', () => {
  const names = ['anh1', 'anh2', 'anh3', 'anh4', 'anh5', 'anh6'].map(n => `images/${n}.jpg`);
  for (const images of [demo.images, { album: names }, { album: names.slice(0, 1) }, { album: names.slice(0, 2) }, { hero: names[0], groom: names[0], bride: names[0], thanks: names[0], album: names }]) {
    const used = photos(render({ ...demo, images }));
    assert.equal(new Set(used).size, used.length, JSON.stringify(used));
  }
});

test('hero photo is the first thing after the cover and the cover shows the guest group time', () => {
  const page = render(demo);
  assert.ok(page.indexOf(demo.images.hero) > 0);
  assert.ok((page.match(/class="buoi-bia/g) || []).length >= 2 * demo.events.length, 'cover and first screen both list every ceremony');
  assert.ok(page.includes('class="accounts"') && page.includes('data-sh="copy"') && page.includes('data-sh="qr"'));
});

test('thap-ly images: 7 unique files, no duplicates', () => {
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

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
const render = (data, opts = {}) => renderDocument(theme, data, { assetBase: '/_e/themes/dao-xuan/', ...opts });
const body = page => page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"'));
const scene = (page, id) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(page)?.[0] || '';
const gate = page => page.slice(page.indexOf('id="bia"'), page.indexOf('<section'));

test('dao-xuan contract: tier, moment, palettes, required scenes and Vietnamese headings', () => {
  assert.equal(theme.id, 'dao-xuan');
  assert.equal(theme.tier, 'basic');
  assert.deepEqual([...theme.fallback], []);
  assert.ok(theme.moment?.durationMs <= 900);
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.palettes.length >= 3);

  const page = body(render(demo));
  for (const title of ['Chú rể và cô dâu', 'Chuyện hai đứa', 'Thời gian và địa điểm', 'Album ảnh cưới', 'Xác nhận tham dự', 'Mừng cưới', 'Sổ lời chúc', 'Lời cảm ơn']) {
    assert.match(page, new RegExp(`<h2><span>${title}</span></h2>`), title);
  }
  assert.match(scene(page, 'thiep'), /href="#xac-nhan"><span>Xác nhận tham dự</);
});

test('cover: sliding paper screen with ritual open and skip button', () => {
  const cover = gate(render(demo));
  assert.match(cover, /<button[^>]*\bdata-open\b[^>]*\bdata-ritual\b[^>]*><span>Mở thiệp</);
  assert.match(cover, /<button[^>]*\bdata-skip\b[^>]*>Xem thiệp ngay</);
  assert.match(cover, /data-chinh="2"/);
});

test('engine motion, reduced motion & lite tier safety', () => {
  const js = read('theme.js');
  assert.match(js, /reveal\(ctx, '\.theme-dao-xuan \.sh-scene \.dx-r'/);
  assert.match(js, /ambient\(ctx,/);
  assert.match(js, /hoverFx\(ctx,/);
  assert.match(js, /anhSang\(ctx,/);
  assert.match(js, /foilFx\(document, ctx\)/);
  assert.doesNotMatch(js, /Math\.random/);
  assert.match(css, /html\[data-motion="lite"\] \.theme-dao-xuan \*[^{]*\{[^}]*animation: none !important/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
});

test('renderDocument: palettes, topics, XSS and prototype safety', () => {
  for (const { id } of theme.palettes) {
    const page = render(demo, { topic: id });
    assert.ok(page.includes(`data-palette="${id}"`));
    assert.ok(page.includes(demo.groom.full));
  }
  const bad = '<img src=x onerror=alert(1)>';
  const evil = render({
    ...demo,
    groom: { short: '<script>alert(1)</script>', full: 'x' },
    city: bad,
    families: [{ side: bad, father: bad, mother: bad, address: bad }],
    events: [{ ...demo.events[2], title: bad, venue: bad, address: bad }],
    accounts: [{ who: bad, bank: bad, number: '"><u>', name: bad }],
  });
  assert.ok(!evil.includes('<script>alert(1)</script>'));
  assert.ok(!evil.includes('<img src=x onerror'));
  assert.ok(!evil.includes('"><u>'));
  assert.doesNotThrow(() => render(demo, { topic: '__proto__' }));
});

test('card kinds: announce, engagement, thankyou render cleanly', () => {
  assert.ok(theme.announce);
  assert.ok(theme.engagement);
  assert.ok(theme.thankyou);
  for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) {
    const data = kind === 'an-hoi' ? { ...demo, kind, events: [demo.engagementEvent, ...demo.events] } : { ...demo, kind };
    const page = render(data);
    assert.ok(page.includes(`data-loai="${kind}"`), kind);
  }
});

test('demo assets: fake accounts, unique image files, art files & music exist', () => {
  assert.ok(demo.accounts.every(a => a.number === '0000000000'));
  const { hero, groom, bride, thanks, preview, album } = demo.images;
  for (const file of [hero, groom, bride, thanks, preview, ...album]) {
    assert.ok(file && fs.existsSync(path.join(PKG_DIR, file)), file);
  }
  const artFiles = [...css.matchAll(/url\("(art\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(artFiles.length >= 2);
  for (const file of artFiles) assert.ok(fs.existsSync(path.join(PKG_DIR, file)), file);
  assert.ok(fs.existsSync(path.resolve(PKG_DIR, '../../../apps/web/public', '.' + demo.music)), demo.music);

  const dir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile());
  assert.ok(files.length >= 7);
  const hashes = new Set(files.map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')));
  assert.equal(hashes.size, files.length, 'Every file in images/ must be unique');
});

test('empty optional data & bride-first ordering', () => {
  const bare = body(render({ groom: demo.groom, bride: demo.bride, date: demo.date }));
  assert.doesNotMatch(bare, /undefined|null|NaN/);
  assert.equal(scene(bare, 'album'), '');
  assert.equal(scene(bare, 'mung-cuoi'), '');
  assert.equal(scene(bare, 'chuyen-tinh'), '');
  assert.match(scene(bare, 'xac-nhan'), /<form[^>]*data-sh="rsvp"/);

  const brideFirst = scene(render({ ...demo, order: 'bride-first' }), 'hai-nguoi');
  assert.match(brideFirst, /Cô dâu và chú rể/);
  assert.ok(brideFirst.indexOf('Cô dâu · Nhà gái') < brideFirst.indexOf('Chú rể · Nhà trai'));
});

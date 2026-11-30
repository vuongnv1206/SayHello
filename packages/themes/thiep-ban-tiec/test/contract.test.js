import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '@sayhello/engine';
import theme from '../theme.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PKG_DIR = path.resolve(DIR, '..');
const ROOT_DIR = path.resolve(PKG_DIR, '..', '..', '..');
const DEMO = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'demo.json'), 'utf8'));
const EXPECTED_TOPICS = [
  'tiec-toi-duoi-tan-cay',
  'phong-tra-chieu',
  'bistro-sai-gon',
  'mam-com-gia-dinh',
];

const BANNED_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u2764\u2665]/u;
const BANNED_CLICHE_RE = /(SAVE THE DATE|OUR LOVE STORY|Đạo diễn|Duyên Số|Thời lượng|Trọn đời|hạnh phúc mãi mãi|hai đầu thương nhớ|100% khả năng hạnh phúc|Rạp Hạnh Phúc|ngày đầu tiên của mãi mãi|\bRSVP\b|\bWedding\b|\bDress Code\b|囍)/i;

test('thiep-ban-tiec contract: split layout, place-card-seat moment, 4 topics, gateMs <= 450', () => {
  assert.equal(theme.id, 'thiep-ban-tiec');
  assert.equal(theme.layout, 'split');
  assert.equal(theme.layoutSpec?.ratio, '50-50');
  assert.equal(theme.layoutSpec?.placeCard, true);
  assert.equal(theme.layoutSpec?.liveGuestbook, true);
  assert.equal(theme.tier, 'premium');
  assert.equal(theme.voice, 'than-mat');
  assert.ok(typeof theme.gateMs === 'number' && theme.gateMs <= 450);
  assert.equal(theme.moment?.id, 'place-card-seat');
  assert.equal(theme.moment?.verb, 'seat');
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.moment?.durationMs <= 450);
  assert.ok(theme.tagline);
  assert.equal(theme.fallback.length, 0);
  assert.equal(theme.scenes[0].kind, 'gate');
  assert.deepEqual(theme.topics.map(t => t.id), EXPECTED_TOPICS);

  const mainEv = DEMO.events.find(e => e.main);
  assert.ok(mainEv?.lunar, 'main event must have lunar date');
  assert.ok(DEMO.guestGroups?.some(g => g.id === 'nha-gai'));
  for (const acc of DEMO.accounts) {
    assert.equal(acc.number, '0000000000');
  }
  const musicPath = path.join(ROOT_DIR, 'apps', 'web', 'public', DEMO.music.replace(/^\//, ''));
  assert.ok(fs.existsSync(musicPath), `missing shipped audio: ${musicPath}`);
});

test('thiep-ban-tiec CSS has html[data-topic] rules for all 4 topics and passes hygiene', () => {
  const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
  for (const id of EXPECTED_TOPICS) {
    assert.match(css, new RegExp(`html\\[data-topic="${id}"\\]`), `missing html[data-topic="${id}"] rule`);
  }
  assert.doesNotMatch(css, /\binfinite\b/i);
  assert.doesNotMatch(css, /\btransition(?:-property)?\s*:\s*all\b/i);
  assert.doesNotMatch(css, /\bscale\s*\(\s*0(?:\.0+)?\s*(?:,\s*0(?:\.0+)?\s*)?\)/i);
  assert.match(css, /max\(13px/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /html\[data-motion="lite"\]/);

  const themeSrc = fs.readFileSync(path.join(PKG_DIR, 'theme.js'), 'utf8');
  assert.match(themeSrc, /ctx\.on\('topic'/);
  // Ensure render(ctx) does not inspect ctx.topic (only mount reads ctx.topic)
  const renderSection = themeSrc.split('mount(el, ctx)')[0];
  assert.doesNotMatch(renderSection, /ctx\.topic/);
});

test('thiep-ban-tiec renderDocument across all 4 topics, stripped optional fields, XSS & proto safety', () => {
  for (const id of EXPECTED_TOPICS) {
    const htmlOut = renderDocument(theme, DEMO, {
      engineUrl: '/_e/engine/',
      themeUrl: '/_e/themes/thiep-ban-tiec/',
      assetBase: '/_e/themes/thiep-ban-tiec/',
      topic: id,
    });
    assert.match(htmlOut, /data-layout="split"/);
    assert.match(htmlOut, /data-moment="place-card-seat"/);
    assert.match(htmlOut, new RegExp(`data-topic="${id}"`));
    assert.ok(htmlOut.includes(DEMO.groom.short));
    assert.ok(htmlOut.includes(DEMO.bride.short));
    assert.match(htmlOut, /data-ev="0"/);
    assert.match(htmlOut, /data-ev="1"/);
    assert.match(htmlOut, /data-sh="rsvp"/);
    assert.match(htmlOut, /data-sh="wish"/);
    assert.match(htmlOut, /data-sh="wishes"/);
    assert.match(htmlOut, /img\.vietqr\.io/);

    const guestMatches = htmlOut.match(/data-guest\b/g) || [];
    assert.ok(guestMatches.length >= 2, 'guest slot must render on gate and place-card');
    const menuMatches = htmlOut.match(/class="pc-menu-item"/g) || [];
    assert.equal(menuMatches.length, 3, '3-part ceremony menu must render');
    const visibleText = htmlOut
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ');
    assert.equal(BANNED_EMOJI_RE.test(visibleText), false, `banned emoji in ${id}`);
    assert.equal(BANNED_CLICHE_RE.test(visibleText), false, `banned cliche in ${id}`);
    assert.equal(BANNED_EMOJI_RE.test(JSON.stringify(DEMO)), false, 'banned emoji in demo.json');
    assert.equal(BANNED_CLICHE_RE.test(JSON.stringify(DEMO)), false, 'banned cliche in demo.json');
  }

  const stripped = renderDocument(theme, {
    ...DEMO,
    story: [],
    accounts: [],
    music: '',
    families: [],
    images: { album: [] },
  });
  assert.ok(stripped.includes(DEMO.bride.short));
  assert.doesNotMatch(stripped, /id="ky-niem"/);
  assert.doesNotMatch(stripped, /class="accounts"/);
  assert.doesNotMatch(stripped, /id="sh-audio"/);

  const xss = renderDocument(theme, {
    ...DEMO,
    groom: { ...DEMO.groom, short: '<script>alert(1)</script>', full: '<img src=x onerror=alert(1)>' },
  });
  assert.equal(xss.includes('<script>alert(1)</script>'), false);
  assert.equal(xss.includes('<img src=x onerror=alert(1)>'), false);
  const openScripts = (xss.match(/<script\b/g) || []).length;
  const closeScripts = (xss.match(/<\/script>/g) || []).length;
  assert.equal(openScripts, closeScripts);

  let protoOut = '';
  assert.doesNotThrow(() => {
    protoOut = renderDocument(theme, DEMO, { topic: '__proto__' });
  });
  assert.equal(protoOut.includes('data-topic="__proto__"'), false);
});

test('thiep-ban-tiec images: 7 unique files with zero collisions vs assets/anh-minh-hoa/song-hy', () => {
  const imgDir = path.join(PKG_DIR, 'images');
  const expectedFiles = ['anh1.jpg', 'anh2.jpg', 'anh3.jpg', 'anh4.jpg', 'anh5.jpg', 'anh6.jpg', 'xem-truoc.jpg'];
  const actual = fs.readdirSync(imgDir).sort();
  assert.deepEqual(actual, expectedFiles.slice().sort());

  const srcDir = path.join(ROOT_DIR, 'assets', 'anh-minh-hoa', 'song-hy');
  const srcHashes = new Set(
    fs.readdirSync(srcDir).map(f => crypto.createHash('md5').update(fs.readFileSync(path.join(srcDir, f))).digest('hex'))
  );

  const own = new Set();
  for (const f of expectedFiles) {
    const buf = fs.readFileSync(path.join(imgDir, f));
    assert.ok(buf.length > 20_000, `${f} too small (${buf.length} bytes)`);
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    assert.equal(own.has(md5), false, `duplicate md5 inside theme: ${f}`);
    assert.equal(srcHashes.has(md5), false, `md5 collision with source asset: ${f}`);
    own.add(md5);
  }
});

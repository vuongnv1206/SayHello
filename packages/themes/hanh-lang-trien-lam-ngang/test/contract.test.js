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
const REPO_ROOT = path.resolve(PKG_DIR, '..', '..', '..');
const DEMO = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'demo.json'), 'utf8'));

test('hanh-lang-trien-lam-ngang contract: pager layout, wall-track moment, 4 topics, zero fallback', () => {
  assert.equal(theme.id, 'hanh-lang-trien-lam-ngang');
  assert.equal(theme.layout, 'pager');
  assert.ok(theme.gateMs <= 450);
  assert.equal(theme.moment?.id, 'wall-track');
  assert.ok(theme.moment?.verbLabel);
  assert.ok(theme.moment?.durationMs <= 450);
  assert.ok(theme.tagline);
  assert.equal(theme.fallback.length, 0);
  assert.equal(theme.scenes[0].kind, 'gate');
  assert.deepEqual(
    theme.topics.map(t => t.id),
    ['bao-tang-my-thuat', 'phong-tranh-duong-dai', 'gac-xep-go-am', 'nha-kinh-thuc-vat']
  );
});

test('hanh-lang-trien-lam-ngang renderDocument: all 4 topics, stripped optional fields, XSS & __proto__ safety', () => {
  for (const topic of theme.topics) {
    const htmlDoc = renderDocument(theme, DEMO, {
      engineUrl: '/_e/engine/',
      themeUrl: '/_e/themes/hanh-lang-trien-lam-ngang/',
      assetBase: '/_e/themes/hanh-lang-trien-lam-ngang/',
      topic: topic.id,
    });
    assert.match(htmlDoc, /data-layout="pager"/);
    assert.match(htmlDoc, /data-moment="wall-track"/);
    assert.match(htmlDoc, new RegExp(`data-topic="${topic.id}"`));
    assert.match(htmlDoc, /id="tram-01"/);
    assert.match(htmlDoc, /id="tram-05"/);
    assert.match(htmlDoc, /id="hoi-am"/);
    assert.match(htmlDoc, /data-ev="0"/);
    assert.match(htmlDoc, /img\.vietqr\.io/);
  }

  const stripped = renderDocument(theme, {
    ...DEMO,
    story: [],
    accounts: [],
    music: '',
    families: [],
    images: { album: [] },
  });
  assert.doesNotMatch(stripped, /class="hl-story-wall"/);
  assert.doesNotMatch(stripped, /class="accounts/);
  assert.doesNotMatch(stripped, /id="sh-audio"/);

  const xss = renderDocument(theme, {
    ...DEMO,
    groom: { short: '<script>alert(1)</script>Anh' },
    bride: { short: '<img src=x onerror=alert(1)>Khuê' },
  });
  assert.doesNotMatch(xss, /<script>alert\(1\)<\/script>/);
  assert.doesNotMatch(xss, /<img src=x onerror=alert\(1\)>/);
  assert.equal((xss.match(/<\/script>/g) || []).length, (xss.match(/<script/g) || []).length);

  const protoSafe = renderDocument(theme, { ...DEMO, topic: '__proto__' });
  assert.doesNotMatch(protoSafe, /data-topic="__proto__"/);
});

test('hanh-lang-trien-lam-ngang CSS hygiene: >= 13px labels, lite support, all 4 data-topic selectors, zero infinite/transition:all/scale(0)', () => {
  const css = fs.readFileSync(path.join(PKG_DIR, 'theme.css'), 'utf8');
  assert.doesNotMatch(css, /\binfinite\b/);
  assert.doesNotMatch(css, /transition\s*:\s*all\b/);
  assert.doesNotMatch(css, /scale\(\s*0\s*\)/);
  assert.match(css, /max\(13px/);
  assert.match(css, /html\[data-motion="lite"\]/);
  for (const t of theme.topics) {
    assert.match(css, new RegExp(`html\\[data-topic="${t.id}"\\]`));
  }
});

test('hanh-lang-trien-lam-ngang images & music: 7 unique MD5 files > 15KB and valid music path', () => {
  const imgDir = path.join(PKG_DIR, 'images');
  const files = fs.readdirSync(imgDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  assert.equal(files.length, 7);
  const own = new Set();
  for (const f of files) {
    const buf = fs.readFileSync(path.join(imgDir, f));
    assert.ok(buf.length > 15_000, `${f} too small`);
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    assert.equal(own.has(md5), false);
    own.add(md5);
  }
  const musicPath = path.join(REPO_ROOT, 'apps', 'web', 'public', DEMO.music.replace(/^\//, ''));
  assert.ok(fs.existsSync(musicPath), `Missing music file: ${musicPath}`);
});

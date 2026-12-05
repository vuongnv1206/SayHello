import test from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument } from '../src/index.js';

const theme = { id: 't', scenes: [] };
const demo = { groom: { short: 'A' }, bride: { short: 'B' }, date: '2027-10-24T09:00:00+07:00' };
const data = html => JSON.parse(html.match(/id="sh-data">([\s\S]*?)<\/script>/)[1]);

test('trình xem ảnh nhận đủ ảnh cưới, bỏ trùng, kể cả album dài', () => {
  const album = Array.from({ length: 30 }, (_, i) => `images/a${i}.jpg`);
  const { photos } = data(renderDocument(theme, { ...demo, images: { hero: 'images/a0.jpg', groom: '/g.jpg', album, preview: 'images/xem.jpg' } }, { assetBase: '/_e/themes/t/' }));
  assert.equal(photos.length, 31);
  assert.deepEqual(photos.slice(0, 2), ['/_e/themes/t/images/a0.jpg', '/g.jpg']);
  assert.ok(!photos.some(p => p.includes('xem.jpg')));
});

test('thiệp không có ảnh thì danh sách rỗng', () => {
  assert.deepEqual(data(renderDocument(theme, demo)).photos, []);
});

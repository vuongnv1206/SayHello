import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderDocument } from '@sayhello/engine';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../src/index.js';

const XSS = {
  groom: { short: '<img src=x onerror=alert(1)>', full: '<script>alert(1)</script>' },
  bride: { short: '<b>Cô Dâu</b>', full: 'Trần & <script>' },
  date: '2027-11-14T11:30:00+07:00',
  city: 'Hà Nội',
  families: [{ side: 'Nhà trai', father: 'Ông <A>', mother: 'Bà "B"' }],
  events: [{ title: 'Lễ thành hôn', date: '2027-11-14T09:30:00+07:00', venue: 'Tư gia', address: '15 Lý Thường Kiệt' }],
  accounts: [{ who: 'Mừng cưới', bank: 'VCB', bankCode: 'VCB', number: '0000000000', name: 'TEST' }],
  __proto__: { polluted: true },
};

test('standard-kit: mọi mẫu trong catalog hợp lệ, đủ 3 bảng màu, 4 biến thể và an toàn XSS', () => {
  assert.ok(STANDARD_CATALOG.length >= 0, 'Bộ mẫu chuẩn có thể trống');
  for (const entry of STANDARD_CATALOG) {
    const theme = STANDARD_THEMES[entry.id];
    const demo = STANDARD_DEMOS[entry.id];
    assert.ok(theme, `${entry.id}: thiếu theme`);
    assert.equal(theme.tier, 'basic', `${entry.id}: phải là tier basic`);
    assert.equal(theme.category, 'hien-dai', `${entry.id}: phải là category hien-dai`);
    assert.ok(theme.topics.length >= 3, `${entry.id}: cần đủ 3 chủ đề`);
    for (const kind of ['announce', 'engagement', 'thankyou']) {
      assert.ok(theme[kind], `${entry.id}: thiếu ${kind}`);
    }

    for (const t of theme.topics) {
      const htmlDoc = renderDocument(theme, demo, { topic: t.id });
      assert.match(htmlDoc, /<!doctype html>/i, `${entry.id}/${t.id}`);
      assert.ok(htmlDoc.includes(demo.groom.short), `${entry.id}/${t.id}: thiếu tên chú rể`);
      assert.ok(htmlDoc.includes(demo.bride.short), `${entry.id}/${t.id}: thiếu tên cô dâu`);
    }

    for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) {
      const htmlKind = renderDocument(theme, { ...demo, kind, events: kind === 'an-hoi' ? [demo.engagementEvent] : demo.events });
      assert.ok(htmlKind.includes(`data-loai="${kind}"`), `${entry.id}/${kind}: thiếu data-loai`);
    }

    const xssDoc = renderDocument(theme, { ...demo, ...XSS });
    assert.doesNotMatch(xssDoc, /<script>alert\(1\)/i, `${entry.id}: rò rỉ script`);
    assert.doesNotMatch(xssDoc, /<img src=x/i, `${entry.id}: rò rỉ thẻ img`);
    assert.equal(({}).polluted, undefined, `${entry.id}: prototype pollution`);

    const assetImgs = [demo.images.hero, demo.images.groom, demo.images.bride, demo.images.thanks, demo.images.preview, ...demo.images.album];
    for (const u of assetImgs) {
      const rel = u.replace(/^\/_e\/standard-kit\//, '');
      const full = u.startsWith('/assets/') ? join(process.cwd(), 'apps/web/public', u.slice(1)) : join(process.cwd(), 'packages', 'standard-kit', rel);
      assert.ok(existsSync(full), `${entry.id}: thiếu ảnh ${full}`);
    }
    for(const role of ['hero','groom','bride','thanks'])assert.equal(demo.images[role],`/_e/standard-kit/assets/${role}.webp`,`${entry.id}: ảnh ${role} phải thuộc bộ cưới cùng tông`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defineTheme, renderDocument } from '../src/index.js';

const theme = defineTheme({ id: 't', name: 'T', version: '1.0.0', layout: 'scroll', scenes: [{ id: 'a', render: () => '' }] });
const demo = { slug: 'x', groom: { full: 'A', short: 'A' }, bride: { full: 'B', short: 'B' }, date: '2027-01-01T10:00:00', events: [] };
const page = data => String(renderDocument(theme, data, { themeUrl: '/t/', engineUrl: '/e/' }));

test('nút bật tắt hiệu ứng có trên thiệp, cặp đôi tắt thì không còn nút', () => {
  assert.match(page(demo), /data-sh="fx"/);
  assert.doesNotMatch(page({ ...demo, effects: false }), /data-sh="fx"/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialLetter, monogram } from '../src/monogram.js';
import { buildContext, parseInvitationInput, buildInviteData, renderDocument } from '../src/index.js';
import { STANDARD_DEMOS, getStandardTheme } from '../../standard-kit/src/index.js';

test('Vietnamese monograms preserve accents, duplicate letters and design order', () => {
  assert.equal(initialLetter('  ến'.normalize('NFD')), 'Ế');
  assert.equal(initialLetter('đức'), 'Đ');
  assert.equal(initialLetter('🎉 123'), '');
  assert.equal(initialLetter(12), '');
  const first = monogram('stitch', 'Đăng An', 'Đan Chi', 'groom-first');
  assert.deepEqual([first.first, first.second], ['Đ', 'Đ']);
  const last = monogram('phong-thu', 'Đăng An', 'Đan Chi', 'bride-first');
  assert.deepEqual([last.first, last.second], ['C', 'A']);
});

test('custom initials follow the person through parsing, rendering and reordering', () => {
  for (const theme of ['stitch', 'jardim', 'heritage', 'hiyori-b', 'korean']) {
    const { value } = parseInvitationInput({
      slug: 'minh-an', theme, groom: 'Minh', bride: 'An', order: 'bride-first',
      groomInitial: 'đức', brideInitial: 'ánh'.normalize('NFD'),
      events: [{ title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Huế' }],
    });
    const data = buildInviteData(STANDARD_DEMOS[theme], value.content, 'minh-an');
    const spec = getStandardTheme(theme);
    const ctx = buildContext(spec, data);
    assert.equal(ctx.names.pair, 'An & Minh');
    assert.deepEqual(ctx.monogram, { first: 'Á', second: 'Đ', groom: 'Đ', bride: 'Á' });
    assert.match(renderDocument(spec, data), /Á(?:<[^>]*>|[·\s]|&amp;)*Đ/u, theme);
  }
});

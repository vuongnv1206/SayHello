import test from 'node:test';
import assert from 'node:assert/strict';
import { touchFx, parseInvitationInput, buildInviteData } from '../src/index.js';

const body = { slug: 'an-binh', theme: 'x', groom: 'An', bride: 'Bình', events: [{ title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Nhà hàng' }] };

test('cặp đôi tắt được hiệu ứng chạm; mặc định là bật', () => {
  const on = parseInvitationInput(body).value.content;
  const off = parseInvitationInput({ ...body, effects: false }).value.content;
  assert.equal('effects' in on, false);
  assert.equal(off.effects, false);
  assert.equal(buildInviteData({}, on, 'an-binh').effects, true);
  assert.equal(buildInviteData({}, off, 'an-binh').effects, false);
});

test('bản nhẹ hoặc đã tắt thì không gắn gì vào trang', () => {
  let bound = 0;
  const before = globalThis.addEventListener;
  globalThis.addEventListener = () => { bound++; };
  try {
    touchFx({ reduced: true, data: {}, on() {} });
    touchFx({ reduced: false, data: { effects: false }, on() {} });
  } finally { globalThis.addEventListener = before; }
  assert.equal(bound, 0);
});

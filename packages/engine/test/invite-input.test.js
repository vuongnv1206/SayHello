import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInvitationInput, buildInviteData } from '../src/index.js';

const body = {
  slug: 'Minh-Truc', theme: 'hy-khoi', palette: '', published: true, groom: '  Nhật   Minh ', bride: 'Thanh Trúc', city: 'Huế',
  events: [{ title: 'Lễ thành hôn', date: '2027-10-24T09:00', venue: 'Tư gia', address: '12 Lê Lợi' }, { title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Nhà hàng' }],
  main: 1, accounts: [{ who: 'Cô dâu', bankCode: 'VCB', number: '0000000000', name: 'Huỳnh Thanh Trúc' }, { who: 'Chú rể', number: '', name: '' }],
};

test('thiệp hợp lệ được chuẩn hoá', () => {
  const { ok, value } = parseInvitationInput(body);
  assert.ok(ok);
  assert.equal(value.slug, 'minh-truc');
  assert.equal(value.content.groom.short, 'Nhật Minh');
  assert.equal(value.content.date, '2027-10-24T17:30:00+07:00');
  assert.deepEqual(value.content.events.map(e => !!e.main), [false, true]);
  assert.deepEqual(value.content.accounts, [{ who: 'Cô dâu', bank: 'Vietcombank', bankCode: 'VCB', number: '0000000000', name: 'HUYNH THANH TRUC' }]);
});

test('từ chối dữ liệu sai', () => {
  const bad = patch => parseInvitationInput({ ...body, ...patch });
  assert.equal(bad({ slug: 'ab' }).ok, false);
  assert.equal(bad({ slug: 'có dấu' }).ok, false);
  assert.equal(bad({ groom: '' }).ok, false);
  assert.equal(bad({ events: [] }).ok, false);
  assert.equal(bad({ events: Array(5).fill(body.events[0]) }).ok, false);
  assert.equal(bad({ events: [{ ...body.events[0], date: '2027-02-30T09:00' }] }).ok, false);
  assert.equal(bad({ events: [{ ...body.events[0], date: 'mai' }] }).ok, false);
  assert.equal(bad({ accounts: [{ bankCode: 'XXX', number: '123456', name: 'A' }] }).ok, false);
  assert.equal(bad({ accounts: [{ bankCode: 'VCB', number: '12ab', name: 'A' }] }).ok, false);
  assert.equal(parseInvitationInput(null).ok, false);
});

test('ghép lên mẫu: bỏ người thân và lời của thiệp demo, trỏ hồi âm về thiệp', () => {
  const { value } = parseInvitationInput(body);
  const data = buildInviteData({ families: [{ side: 'x' }], images: { hero: 'a.jpg' }, guestGroups: [{ id: 'a' }] }, value.content, value.slug);
  assert.deepEqual([data.families, data.guestGroups, data.images.hero], [[], [], 'a.jpg']);
  assert.equal(data.slug, 'minh-truc');
  assert.equal(data.apiUrl, '/api/thiep');
  assert.equal(data.places.length, 2);
});

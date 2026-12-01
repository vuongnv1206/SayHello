import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendar, ambient, html, toStr, quickInfo, buildContext } from '../src/index.js';

test('calendar: đúng số ngày, đúng thứ đầu tháng, đánh dấu ngày cưới', () => {
  const out = toStr(calendar({ date: '2027-10-24T17:30:00+07:00' }));
  assert.match(out, /Tháng 10 năm 2027/);
  // 01/10/2027 là thứ Sáu: bốn ô trống đứng trước
  assert.equal(out.match(/<span><\/span>/g).length, 4);
  assert.match(out, /class="is-day" aria-label="Ngày cưới, 24 tháng 10"><i>24<\/i>/);
  assert.match(out, /<span>31<\/span>/);
  assert.equal(toStr(html`${calendar({ date: '' })}`), '');
});

test('ambient: bản nhẹ không tạo lớp rơi; nạp trên máy chủ không đụng document', () => {
  const handlers = {};
  const ctx = { reduced: true, opened: true, on: (event, fn) => { handlers[event] = fn; } };
  assert.doesNotThrow(() => ambient(ctx, { shape: 'giay' }));
  assert.doesNotThrow(() => handlers.open());
});

test('quickInfo: mỗi đường đi ghi các buổi dùng địa điểm đó', () => {
  const ctx = buildContext({ defaults: {} }, {
    date: '2027-10-24T17:30:00+07:00', groom: { short: 'A' }, bride: { short: 'B' },
    events: [{ title: 'Lễ vu quy', date: '2027-10-24T09:00:00+07:00', address: 'Kim Long' },
      { title: 'Tiệc cưới', date: '2027-10-24T17:30:00+07:00', address: '12 Lê Lợi' }],
    places: [{ label: 'Tiệc cưới', address: '12 Lê Lợi' }, { label: 'Nhà gái', address: 'Kim Long' }, { label: 'Bãi xe', address: 'khác' }],
  });
  const evs = [...toStr(quickInfo(ctx, { rsvpScene: 'x' })).matchAll(/data-evs="([^"]*)"/g)].map(m => m[1]);
  assert.deepEqual(evs, ['1', '0', '']);
});

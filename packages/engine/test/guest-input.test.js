import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGuestInput, isInviteSlug, defineTheme, renderDocument, html } from '../src/index.js';
import { createBackend } from '../src/client/backend.js';

test('Studio replies stay in memory only for the current preview', async () => {
  const options = { simulate: true, apiUrl: '/api/thiep', sheetUrl: 'https://example.invalid', slug: 'studio' };
  const backend = createBackend(options);
  assert.equal(backend.online, false);
  await backend.send({ type: 'wish', name: 'Mai', message: 'Chúc mừng!' });
  await backend.send({ type: 'rsvp', name: 'An', wish: 'Hẹn gặp nhé' });
  assert.deepEqual((await backend.wishes()).map(item => item.message), ['Hẹn gặp nhé', 'Chúc mừng!']);
  assert.deepEqual(await createBackend(options).wishes(), []);
});

const rsvp = { type: 'rsvp', name: '  Chị   Lan ', attend: 'Có', guests: '3', side: 'Khách nhà gái', gid: 'ab12cd34', events: 'Lễ vu quy', note: 'Ăn chay' };

test('hồi âm hợp lệ được chuẩn hoá', () => {
  const { ok, value } = parseGuestInput(rsvp);
  assert.ok(ok);
  assert.deepEqual(value, { type: 'rsvp', name: 'Chị Lan', guestKey: 'ab12cd34', attending: true, guests: 3, side: 'Khách nhà gái', events: 'Lễ vu quy', note: 'Ăn chay', wish: '' });
});

test('không tham dự thì số người là 0; số người bị chặn trong 1..20', () => {
  assert.equal(parseGuestInput({ ...rsvp, attend: 'Không' }).value.guests, 0);
  assert.equal(parseGuestInput({ ...rsvp, guests: '999' }).value.guests, 20);
  assert.equal(parseGuestInput({ ...rsvp, guests: 'abc' }).value.guests, 1);
});

test('cắt độ dài theo ký tự, bỏ ký tự điều khiển, giữ xuống dòng trong lời chúc', () => {
  const { value } = parseGuestInput({ type: 'wish', name: '💐'.repeat(80), message: 'Trăm năm\u0000‮\r\n\r\n\r\n\r\nhạnh phúc' });
  assert.equal([...value.name].length, 60);
  assert.equal(value.message, 'Trăm năm\n\nhạnh phúc');
});

test('từ chối dữ liệu thiếu hoặc sai kiểu', () => {
  for (const bad of [null, [], 'x', {}, { type: 'wish', name: 'A', message: '   ' }, { type: 'wish', name: { a: 1 }, message: 'x' },
    { ...rsvp, name: '' }, { ...rsvp, attend: 'maybe' }, { ...rsvp, gid: '' }, { ...rsvp, gid: "a'; drop" }, { ...rsvp, type: 'other' }]) {
    assert.equal(parseGuestInput(bad).ok, false, JSON.stringify(bad));
  }
});

test('slug thiệp chỉ gồm chữ thường, số, gạch nối', () => {
  for (const ok of ['a', 'minh-truc-2027', 'a'.repeat(64)]) assert.ok(isInviteSlug(ok), ok);
  for (const bad of ['', '-a', 'a-', 'A', 'a/b', '../x', 'a'.repeat(65), 'đám-cưới', null]) assert.equal(isInviteSlug(bad), false, String(bad));
});

test('backend gửi và đọc qua apiUrl, ưu tiên hơn sheetUrl', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([url, init]);
    return Response.json(init ? { ok: true } : { wishes: [{ name: 'A', message: 'B' }] });
  });
  const backend = createBackend({ apiUrl: '/api/thiep', sheetUrl: 'https://example.invalid/exec', slug: 'minh-truc' });
  await backend.send({ type: 'wish', name: 'A', message: 'B' });
  assert.deepEqual(await backend.wishes(), [{ name: 'A', message: 'B' }]);
  assert.deepEqual(calls.map(c => c[0]), ['/api/thiep/minh-truc/', '/api/thiep/minh-truc/']);
  assert.equal(calls[0][1].headers['Content-Type'], 'application/json');
});

test('backend báo lỗi khi API từ chối', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: 'x' }, { status: 429 }));
  await assert.rejects(createBackend({ apiUrl: '/api/thiep', slug: 'a' }).send({ type: 'wish' }), /429/);
});

test('renderDocument chỉ chuyển apiUrl cùng nguồn xuống trình duyệt', () => {
  const theme = defineTheme({
    id: 'thu', name: 'Thử', version: '1.0.0',
    scenes: [{ id: 'a', provides: ['when', 'where', 'rsvp'], render: () => html`<p>a</p>` }],
  });
  const data = { slug: 'a', date: '2027-10-24T17:30:00+07:00', groom: { short: 'A' }, bride: { short: 'B' } };
  const doc = apiUrl => renderDocument(theme, { ...data, apiUrl });
  assert.match(doc('/api/thiep'), /"apiUrl":"\/api\/thiep"/);
  for (const bad of ['https://evil.example/x', '//evil.example', '/\\evil.example', 'javascript:1']) assert.match(doc(bad), /"apiUrl":""/, bad);
});

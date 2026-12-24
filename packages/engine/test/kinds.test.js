import { listThemeSources } from '../../theme-catalog.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defineTheme, renderDocument, buildContext, engagementEvents } from '../src/index.js';

const scenes = [
  { id: 'bia', kind: 'gate', render: ctx => ctx.texts.kicker },
  { id: 'thiep', provides: ['when', 'where'], render: ctx => ctx.kind },
  { id: 'lich', provides: ['countdown'], render: () => 'đếm ngược' },
  { id: 'hoi-am', provides: ['rsvp'], render: () => 'phiếu' },
  { id: 'mung', provides: ['gift'], render: () => 'mừng cưới' },
];
const theme = defineTheme({
  id: 't', name: 'T', version: '1.0.0', layout: 'scroll', scenes, defaults: { texts: { kicker: 'Thiệp mời' } },
  engagement: { texts: { kicker: 'Thiệp mời ăn hỏi' } },
  thankyou: { texts: { kicker: 'Thiệp cảm ơn' }, drop: ['lich'] },
});
const hoi = { title: 'Lễ Ăn Hỏi', date: '2026-12-01T09:00:00+07:00', venue: 'Nhà gái', address: 'Huế' };
const le = { title: 'Lễ thành hôn', date: '2027-01-02T09:00:00+07:00', venue: 'Nhà trai', address: 'Đà Nẵng' };
const tiec = { title: 'Tiệc cưới', date: '2027-01-02T17:00:00+07:00', venue: 'Nhà hàng', main: true };
const data = { slug: 'x', groom: { short: 'A' }, bride: { short: 'B' }, date: tiec.date, events: [hoi, le, tiec], places: [{ label: hoi.title, address: 'Huế' }, { label: le.title, address: 'Đà Nẵng' }], accounts: [{ number: '0000000000', bankCode: 'VCB' }], texts: { thanksCustom: 'Hẹn gặp ở tiệc' } };

test('thiệp ăn hỏi chỉ còn buổi ăn hỏi, không hồi âm và mừng cưới, vẫn đếm ngược', () => {
  const ctx = buildContext(theme, { ...data, kind: 'an-hoi' });
  assert.deepEqual(ctx.events.map(e => e.venue), ['Nhà gái']);
  assert.equal(ctx.date, hoi.date);
  assert.deepEqual(ctx.places.map(p => p.address), ['Huế']);
  assert.deepEqual(['rsvp', 'gift', 'countdown'].map(f => ctx.has(f)), [false, false, true]);
  const html = renderDocument(theme, { ...data, kind: 'an-hoi' });
  assert.match(html, /data-loai="an-hoi"/);
  assert.match(html, /<title>Lễ ăn hỏi A &amp; B/);
  assert.match(html, /sh-quick/);
  assert.doesNotMatch(html, /id="hoi-am"|id="mung"|data-sh="rsvp"|0000000000|Nhà hàng/);
});

test('không có buổi ăn hỏi thì dựng như thiệp mời', () => {
  const ctx = buildContext(theme, { ...data, events: [le, tiec], kind: 'an-hoi' });
  assert.equal(ctx.kind, '');
  assert.equal(ctx.texts.kicker, 'Thiệp mời');
  assert.equal(engagementEvents([le, tiec]).length, 0);
});

test('thiệp cảm ơn: một mốc lễ thành hôn, bỏ hồi âm, mừng cưới, đếm ngược, bản đồ, ngăn Thông tin nhanh', () => {
  const ctx = buildContext(theme, { ...data, kind: 'cam-on' });
  assert.deepEqual(ctx.events.map(e => e.title), ['Lễ thành hôn']);
  assert.equal(ctx.texts.thanksCustom, undefined);
  assert.deepEqual(ctx.places, []);
  const html = renderDocument(theme, { ...data, kind: 'cam-on' });
  assert.match(html, /<title>Cảm ơn · A &amp; B/);
  assert.doesNotMatch(html, /id="hoi-am"|id="mung"|id="lich"|sh-quick|0000000000/);
  // chỉ có tiệc vẫn cảm ơn được: lấy buổi chính
  assert.deepEqual(buildContext(theme, { ...data, events: [tiec], kind: 'cam-on' }).events.map(e => e.title), ['Tiệc cưới']);
});

test('loại thiệp lạ hoặc khoá nguyên mẫu thì bỏ qua', () => {
  for (const kind of ['__proto__', 'constructor', 'khac']) assert.equal(buildContext(theme, { ...data, kind }).kind, '');
});

// Các mẫu đã khai thiệp ăn hỏi và cảm ơn không được còn lời của thiệp mời cưới
const root = new URL('../../themes/', import.meta.url);
const chuTren = html => html.slice(html.indexOf('<body'), html.indexOf('<script type="application/json"'))
  .replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
for (const { id, entry } of listThemeSources()) {
  const mau = (await import(new URL(`${id}/${entry}`, root))).default;
  if (!mau.engagement && !mau.thankyou) continue;
  const demo = JSON.parse(readFileSync(new URL(`${id}/demo.json`, root), 'utf8'));
  const dung = invite => renderDocument(mau, invite, { themeUrl: '/t/', engineUrl: '/e/' });

  test(`mẫu ${id}: thiệp ăn hỏi không còn lời lễ thành hôn, hồi âm, mừng cưới`, () => {
    const ev = demo.engagementEvent;
    assert.ok(ev, 'demo.json cần engagementEvent');
    const html = dung({ ...demo, events: [ev], date: ev.date, places: [], kind: 'an-hoi' });
    assert.match(chuTren(html), /ăn hỏi/i);
    assert.doesNotMatch(chuTren(html), /thành hôn|vu quy|tiệc cưới|Xác nhận tham dự|Mừng cưới|Thiệp mời cưới/i);
    assert.doesNotMatch(html, /data-done="Chúng tôi đã về chung một nhà"/);
    assert.doesNotMatch(html, /data-sh="rsvp"|href="#xac-nhan"/);
  });

  test(`mẫu ${id}: thiệp cảm ơn không còn lời mời, hồi âm, mừng cưới, giờ tiệc`, () => {
    const html = dung({ ...demo, kind: 'cam-on' });
    assert.match(chuTren(html), /Thiệp cảm ơn/);
    assert.doesNotMatch(chuTren(html), /kính mời|đến dự|tới dự|đón tiếp|Xác nhận tham dự|Hẹn gặp|Thiệp mời|Mừng cưới|đếm ngược|Sự hiện diện|vinh hạnh|Tiệc cưới|Nhà hàng|Chỉ đường|Lưu vào lịch/i);
    assert.doesNotMatch(html, /data-sh="(rsvp|countdown)"|href="#xac-nhan"|sh-quick/);
  });
}

import { listThemeSources } from '../../theme-catalog.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defineTheme, renderDocument, buildContext, rsvpForm, announceEvent } from '../src/index.js';

const scenes = [
  { id: 'bia', kind: 'gate', render: ctx => ctx.texts.kicker },
  { id: 'thiep', provides: ['when', 'where'], render: ctx => String(ctx.announce) },
  { id: 'lich', provides: ['countdown'], render: () => 'đếm ngược' },
  { id: 'hoi-am', provides: ['rsvp'], render: ctx => rsvpForm(ctx) },
  { id: 'mung', provides: ['gift'], render: () => 'mừng cưới' },
];
const def = { id: 't', name: 'T', version: '1.0.0', layout: 'scroll', scenes, defaults: { texts: { kicker: 'Trân trọng kính mời' } } };
const theme = defineTheme({ ...def, announce: { texts: { kicker: 'Trân trọng báo tin' }, drop: ['lich'] } });
const demo = { slug: 'x', groom: { short: 'A' }, bride: { short: 'B' }, date: '2027-01-01T10:00:00+07:00', events: [], accounts: [{ number: '0000000000', bankCode: 'VCB' }], texts: { thanksCustom: 'Hẹn gặp ở tiệc' } };
const page = (t, data) => renderDocument(t, data, { themeUrl: '/t/', engineUrl: '/e/' });

test('thiệp báo hỷ đổi lời, bỏ cảnh hồi âm, mừng cưới, cảnh khai bỏ và ngăn Thông tin nhanh', () => {
  const html = page(theme, { ...demo, kind: 'bao-hy' });
  assert.match(html, /data-loai="bao-hy"/);
  assert.match(html, /Trân trọng báo tin/);
  assert.match(html, /<title>Báo hỷ A &amp; B/);
  assert.doesNotMatch(html, /Trân trọng kính mời|id="lich"|id="hoi-am"|id="mung"|sh-quick|data-sh="rsvp"|0000000000/);
  assert.match(html, /"announce":true/);
});

test('thiệp mời giữ nguyên; mẫu không khai announce thì bỏ qua kind', () => {
  for (const html of [page(theme, demo), page(defineTheme(def), { ...demo, kind: 'bao-hy' })]) {
    assert.match(html, /Trân trọng kính mời/);
    assert.match(html, /id="hoi-am"/);
    assert.doesNotMatch(html, /bao-hy"/);
  }
});

test('lời riêng viết cho thiệp mời không dùng lại ở thiệp báo hỷ', () => {
  const ctx = buildContext(theme, { ...demo, kind: 'bao-hy' });
  assert.equal(ctx.texts.thanksCustom, undefined);
  assert.equal(ctx.has('rsvp'), false);
  assert.equal(ctx.has('gift'), false);
});

test('chỉ báo lễ thành hôn, không ghi giờ tiệc', () => {
  const events = [
    { title: 'Lễ vu quy', date: '2027-01-01T09:00:00+07:00', venue: 'Nhà gái' },
    { title: 'Lễ thành hôn', date: '2027-01-02T11:00:00+07:00', venue: 'Nhà trai' },
    { title: 'Tiệc cưới', date: '2027-01-03T17:30:00+07:00', venue: 'Nhà hàng', main: true },
  ];
  const ctx = buildContext(theme, { ...demo, events, kind: 'bao-hy' });
  assert.deepEqual(ctx.events.map(e => e.title), ['Lễ thành hôn']);
  assert.equal(ctx.date, '2027-01-02T11:00:00+07:00');
  assert.equal(buildContext(theme, { ...demo, events }).events.length, 3);
});

test('nhận ra lễ tân hôn; tên bắt đầu bằng "Tiệc" và lễ đính hôn không được báo', () => {
  const tiec = { title: 'Tiệc mừng lễ thành hôn', date: '2027-01-03T17:30:00+07:00', venue: 'Nhà hàng', main: true };
  const le = { title: 'Lễ Tân Hôn', date: '2027-01-02T09:00:00+07:00', venue: 'Tư gia' };
  assert.deepEqual(buildContext(theme, { ...demo, events: [tiec, le], kind: 'bao-hy' }).events.map(e => e.venue), ['Tư gia']);
  for (const events of [[tiec], [{ ...le, title: 'Lễ đính hôn' }, tiec]]) assert.equal(buildContext(theme, { ...demo, events, kind: 'bao-hy' }).announce, false);
});

test('announce.drop chỉ nhận cảnh có thật, không bỏ bìa', () => {
  assert.throws(() => defineTheme({ ...def, announce: { drop: ['khong-co'] } }), /announce/);
  assert.throws(() => defineTheme({ ...def, announce: { drop: ['bia'] } }), /announce/);
});

// Mọi mẫu đang có đều phải dựng được thiệp báo hỷ không còn lời mời dự
const root = new URL('../../themes/', import.meta.url);
for (const { id, entry } of listThemeSources()) {
  test(`mẫu ${id}: thiệp báo hỷ không còn lời mời, hồi âm, mừng cưới`, async () => {
    const mau = (await import(new URL(`${id}/${entry}`, root))).default;
    const data = JSON.parse(readFileSync(new URL(`${id}/demo.json`, root), 'utf8'));
    const full = page(mau, { ...data, kind: 'bao-hy' });
    const body = full.slice(full.indexOf('<body'), full.indexOf('<script type="application/json"'));
    const chu = body.replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert.match(chu, /báo tin|Thiệp báo hỷ/i);
    assert.doesNotMatch(chu, /kính mời|Thân mời|đến dự|tới dự|đón tiếp|Xác nhận tham dự|Hẹn gặp|Thiệp mời cưới|Mừng cưới|đếm ngược|Sự hiện diện|vinh hạnh|Tiệc cưới|Nhà hàng/i);
    assert.doesNotMatch(body, /data-sh="(rsvp|countdown)"|href="#(xac-nhan|hoi-am)"|sh-quick/);
  });
}

test('báo hỷ: tên buổi tiệc không mở đầu bằng "Tiệc" cũng không bị coi là lễ', () => {
  assert.equal(announceEvent([{ title: 'Mời tiệc thành hôn' }]), null);
  assert.equal(announceEvent([{ title: 'Lễ thành hôn và tiệc cưới' }, { title: 'Lễ thành hôn' }]).title, 'Lễ thành hôn');
});

test('báo hỷ chỉ có lễ vu quy thì lời ghi vu quy', () => {
  const theme = defineTheme({ id: 'thu', name: 'Thử', version: '1.0.0', announce: { texts: { kicker: 'Lễ thành hôn', inviteLine: 'lễ thành hôn của chúng tôi' } }, scenes });
  const invite = { kind: 'bao-hy', groom: { short: 'A' }, bride: { short: 'B' }, date: '2027-01-03T09:00:00+07:00', events: [{ title: 'Lễ vu quy', date: '2027-01-03T09:00:00+07:00' }] };
  assert.equal(buildContext(theme, invite).texts.inviteLine, 'lễ vu quy của chúng tôi');
  assert.match(renderDocument(theme, invite), /Trân trọng báo tin lễ vu quy/);
});

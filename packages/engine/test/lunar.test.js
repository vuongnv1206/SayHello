import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { lunarText, solarToLunar } from '../src/lunar.js';

const lunar = (y, m, d) => solarToLunar(d, m, y);
const allDays = function* () {
  for (let t = Date.UTC(1900, 0, 1); t <= Date.UTC(2100, 11, 31); t += 864e5) yield new Date(t).toISOString().slice(0, 10);
};

test('mùng 1 Tết các năm theo lịch Việt Nam', () => {
  // 1968, 1985, 2007, 2030: những năm Tết Việt Nam khác Tết Trung Quốc
  const tet = ['1968-01-29', '1985-01-21', '2000-02-05', '2007-02-17', '2023-01-22', '2024-02-10', '2025-01-29', '2026-02-17', '2027-02-06', '2028-01-26', '2030-02-02'];
  for (const iso of tet) {
    const [y, m, d] = iso.split('-').map(Number);
    assert.deepEqual(lunar(y, m, d), { day: 1, month: 1, year: y, leap: false }, iso);
    const eve = new Date(Date.UTC(y, m - 1, d - 1));
    const before = lunar(eve.getUTCFullYear(), eve.getUTCMonth() + 1, eve.getUTCDate());
    assert.equal(before.year, y - 1, iso);
    assert.equal(before.month, 12, iso);
  }
});

test('năm 2025 nhuận tháng 6', () => {
  assert.deepEqual(lunar(2025, 7, 24), { day: 30, month: 6, year: 2025, leap: false });
  assert.deepEqual(lunar(2025, 7, 25), { day: 1, month: 6, year: 2025, leap: true });
  assert.deepEqual(lunar(2025, 8, 23), { day: 1, month: 7, year: 2025, leap: false });
  assert.equal(lunarText('2025-07-25T09:00'), 'Nhằm ngày 1 tháng 6 nhuận năm Ất Tỵ');
});

test('lời trên thiệp: chỉ dùng phần ngày ghi trong chuỗi', () => {
  const want = 'Nhằm ngày 25 tháng 9 năm Đinh Mùi';
  for (const iso of ['2027-10-24T09:00', '2027-10-24T00:00:00+07:00', '2027-10-24T23:59:00+07:00', '2027-10-24']) {
    assert.equal(lunarText(iso), want, iso);
  }
  assert.equal(lunarText('2027-02-06T09:00'), 'Nhằm ngày 1 tháng 1 năm Đinh Mùi');
  assert.equal(lunarText('2027-02-05T09:00'), 'Nhằm ngày 29 tháng 12 năm Bính Ngọ');
});

test('khớp mọi dòng âm lịch trong demo.json của các mẫu', () => {
  const themes = new URL('../../themes/', import.meta.url);
  const wrong = [];
  let count = 0;
  for (const name of readdirSync(themes)) {
    const file = new URL(`${name}/demo.json`, themes);
    if (!existsSync(file)) continue;
    for (const e of JSON.parse(readFileSync(file, 'utf8')).events || []) {
      if (!e.lunar) continue;
      count++;
      if (lunarText(e.date) !== e.lunar) wrong.push(`${name} ${e.date}: demo "${e.lunar}", tính ra "${lunarText(e.date)}"`);
    }
  }
  assert.ok(count > 0);
  assert.deepEqual(wrong, []);
});

test('dữ liệu không hợp lệ', () => {
  for (const bad of [undefined, null, 20271024, '', 'abc', '24/10/2027', '2027-10-24abc', '2027-02-30T09:00', '2027-13-01', '2027-00-10', '1899-12-31', '2101-01-01']) {
    assert.equal(lunarText(bad), '', String(bad));
  }
  assert.equal(solarToLunar(29, 2, 2027), null);
  assert.equal(solarToLunar(1.5, 2, 2027), null);
  assert.equal(solarToLunar('1', 2, 2027), null);
});

test('1900-2100: ngày âm liên tục, lời không quá 40 ký tự', () => {
  let prev;
  let longest = 0;
  for (const iso of allDays()) {
    const [y, m, d] = iso.split('-').map(Number);
    const cur = lunar(y, m, d);
    if (prev) {
      if (cur.day === 1) assert.ok(prev.day === 29 || prev.day === 30, iso);
      else assert.deepEqual(cur, { ...prev, day: prev.day + 1 }, iso);
    }
    prev = cur;
    const text = lunarText(iso);
    longest = Math.max(longest, text.length);
    assert.ok(text.length <= 40, `${iso} ${text}`);
    assert.equal(text, text.normalize('NFC'));
    // Chỉ tháng nhuận mới có thể dài đến mức phải bỏ "Nhằm"
    if (!text.startsWith('Nhằm ')) assert.ok(cur.leap && `Nhằm n${text.slice(1)}`.length > 40, `${iso} ${text}`);
  }
  assert.ok(longest <= 40);
});

test('dòng dài nhất có thể vẫn vừa ô nhập', () => {
  assert.equal('Nhằm ngày 30 tháng 12 nhuận năm Canh Thân'.length, 41);
  assert.ok('Ngày 30 tháng 12 nhuận năm Canh Thân'.length <= 40);
});

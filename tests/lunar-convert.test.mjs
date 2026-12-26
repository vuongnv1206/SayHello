import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getLunarLeapMonth,
  lunarMonthDays,
  lunarToSolarDate,
  solarToLunarInfo,
} from '../apps/web/src/lib/lunar-convert.ts';

test('solarToLunarInfo converts key solar dates and populates Vietnamese lunar text', () => {
  // Mùng 1 Tết Ất Tỵ 2025 = 2025-01-29
  assert.deepEqual(solarToLunarInfo(2025, 1, 29), {
    day: 1,
    month: 1,
    year: 2025,
    leap: false,
    text: 'Nhằm ngày 1 tháng 1 năm Ất Tỵ',
  });

  // Ngày dương thuộc tháng 12 âm lịch năm trước (2025-01-28 = 29/12/2024 Giáp Thìn)
  assert.deepEqual(solarToLunarInfo(2025, 1, 28), {
    day: 29,
    month: 12,
    year: 2024,
    leap: false,
    text: 'Nhằm ngày 29 tháng 12 năm Giáp Thìn',
  });

  // Tháng 6 nhuận năm 2025: 2025-07-25 là 01/06 nhuận năm Ất Tỵ
  assert.deepEqual(solarToLunarInfo(2025, 7, 25), {
    day: 1,
    month: 6,
    year: 2025,
    leap: true,
    text: 'Nhằm ngày 1 tháng 6 nhuận năm Ất Tỵ',
  });

  // Ngày dương không hợp lệ -> fallback an toàn
  assert.deepEqual(solarToLunarInfo(2025, 2, 30), {
    day: 1,
    month: 1,
    year: 2025,
    leap: false,
    text: '',
  });
});

test('getLunarLeapMonth identifies known leap years and returns null for non-leap or invalid years', () => {
  const expectedLeaps = [
    [2023, 2],
    [2024, null],
    [2025, 6],
    [2026, null],
    [2027, null],
    [2028, 5],
    [2029, null],
    [2030, null],
    [2031, 3],
    [2033, 11],
  ];

  for (const [year, leapMonth] of expectedLeaps) {
    assert.equal(getLunarLeapMonth(year), leapMonth, `year ${year}`);
  }

  for (const badYear of [1899, 2101, 2025.5, NaN]) {
    assert.equal(getLunarLeapMonth(badYear), null, `invalid year ${badYear}`);
  }
});

test('lunarMonthDays returns 29 or 30 and matches actual day count in lunar-to-solar conversion', () => {
  for (const year of [2025, 2026, 2028, 2031]) {
    const leapMonth = getLunarLeapMonth(year);
    for (let month = 1; month <= 12; month++) {
      const days = lunarMonthDays(year, month, false);
      assert.ok(days === 29 || days === 30, `expected 29 or 30 for ${year}-${month}, got ${days}`);

      const lastDaySolar = lunarToSolarDate(days, month, year, false);
      assert.ok(lastDaySolar, `missing last day for ${year}-${month}`);
      const back = solarToLunarInfo(lastDaySolar.year, lastDaySolar.month, lastDaySolar.day);
      assert.equal(back.day, days, `last day mismatch for ${year}-${month}`);
      assert.equal(back.month, month);
      assert.equal(back.year, year);
      assert.equal(back.leap, false);

      if (leapMonth === month) {
        const leapDays = lunarMonthDays(year, month, true);
        assert.ok(leapDays === 29 || leapDays === 30);
        const leapLast = lunarToSolarDate(leapDays, month, year, true);
        assert.ok(leapLast, `missing leap last day for ${year}-${month}L`);
        const leapBack = solarToLunarInfo(leapLast.year, leapLast.month, leapLast.day);
        assert.equal(leapBack.day, leapDays);
        assert.equal(leapBack.month, month);
        assert.equal(leapBack.year, year);
        assert.equal(leapBack.leap, true);
      }
    }
  }

  // Invalid inputs fall back to 29
  assert.equal(lunarMonthDays(1899, 1, false), 29);
  assert.equal(lunarMonthDays(2025, 0, false), 29);
  assert.equal(lunarMonthDays(2025, 13, false), 29);
  assert.equal(lunarMonthDays(2025.5, 6, false), 29);
});

test('lunarToSolarDate roundtrips cross-year months 11 and 12 falling in Jan/Feb of next solar year', () => {
  const crossYearCases = [
    { lunarDay: 15, lunarMonth: 11, lunarYear: 2024 },
    { lunarDay: 29, lunarMonth: 12, lunarYear: 2024 },
    { lunarDay: 1, lunarMonth: 11, lunarYear: 2025 },
    { lunarDay: 20, lunarMonth: 12, lunarYear: 2025 },
    { lunarDay: 10, lunarMonth: 11, lunarYear: 2026 },
    { lunarDay: 25, lunarMonth: 12, lunarYear: 2026 },
    { lunarDay: 18, lunarMonth: 11, lunarYear: 2027 },
    { lunarDay: 28, lunarMonth: 12, lunarYear: 2027 },
  ];

  for (const c of crossYearCases) {
    const solar = lunarToSolarDate(c.lunarDay, c.lunarMonth, c.lunarYear, false);
    assert.ok(solar, `expected solar date for ${c.lunarYear}-${c.lunarMonth}-${c.lunarDay}`);
    const back = solarToLunarInfo(solar.year, solar.month, solar.day);
    assert.equal(back.year, c.lunarYear);
    assert.equal(back.month, c.lunarMonth);
    assert.equal(back.day, c.lunarDay);
    assert.equal(back.leap, false);
  }
});

test('lunarToSolarDate resolves leap months distinctly from regular months', () => {
  const leapCases = [
    { lunarYear: 2025, lunarMonth: 6, lunarDay: 15 },
    { lunarYear: 2028, lunarMonth: 5, lunarDay: 10 },
    { lunarYear: 2031, lunarMonth: 3, lunarDay: 20 },
  ];

  for (const c of leapCases) {
    const regularSolar = lunarToSolarDate(c.lunarDay, c.lunarMonth, c.lunarYear, false);
    const leapSolar = lunarToSolarDate(c.lunarDay, c.lunarMonth, c.lunarYear, true);
    assert.ok(regularSolar && leapSolar);
    assert.notDeepEqual(regularSolar, leapSolar);

    const regularBack = solarToLunarInfo(regularSolar.year, regularSolar.month, regularSolar.day);
    assert.equal(regularBack.leap, false);
    assert.equal(regularBack.month, c.lunarMonth);
    assert.equal(regularBack.year, c.lunarYear);
    assert.equal(regularBack.day, c.lunarDay);

    const leapBack = solarToLunarInfo(leapSolar.year, leapSolar.month, leapSolar.day);
    assert.equal(leapBack.leap, true);
    assert.equal(leapBack.month, c.lunarMonth);
    assert.equal(leapBack.year, c.lunarYear);
    assert.equal(leapBack.day, c.lunarDay);
  }
});

test('lunarToSolarDate clamps out-of-range days within valid month bounds and returns null for invalid month/leap', () => {
  // Find a 29-day lunar month in 2025 and verify requesting day 30 clamps to day 29
  let month29 = null;
  for (let m = 1; m <= 12; m++) {
    if (lunarMonthDays(2025, m, false) === 29) {
      month29 = m;
      break;
    }
  }
  assert.ok(month29 !== null, 'expected at least one 29-day lunar month in 2025');

  const clampedMax = lunarToSolarDate(30, month29, 2025, false);
  const exact29 = lunarToSolarDate(29, month29, 2025, false);
  assert.deepEqual(clampedMax, exact29);

  // Day <= 0 clamps to day 1
  const clampedMin = lunarToSolarDate(0, month29, 2025, false);
  const exact1 = lunarToSolarDate(1, month29, 2025, false);
  assert.deepEqual(clampedMin, exact1);

  // Invalid leap month on non-leap month/year returns null
  assert.equal(lunarToSolarDate(15, 4, 2025, true), null);
  assert.equal(lunarToSolarDate(15, 6, 2026, true), null);

  // Invalid year / month / non-integer returns null
  assert.equal(lunarToSolarDate(1, 1, 1899, false), null);
  assert.equal(lunarToSolarDate(1, 1, 2101, false), null);
  assert.equal(lunarToSolarDate(1, 0, 2025, false), null);
  assert.equal(lunarToSolarDate(1, 13, 2025, false), null);
  assert.equal(lunarToSolarDate(1.5, 1, 2025, false), null);
});

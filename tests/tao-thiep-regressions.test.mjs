import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lunarText, solarToLunar } from '../packages/engine/src/lunar.js';
import {
  getLunarLeapMonth,
  lunarMonthDays,
  lunarToSolarDate,
  solarToLunarInfo,
} from '../apps/web/src/lib/lunar-convert.ts';
import {
  THEME_STYLES,
  WEDDING_STYLE_FILTERS,
  getThemeStyles,
} from '../apps/web/src/lib/theme-styles.ts';

test('differential: solarToLunarInfo and lunarToSolarDate match @sayhello/engine/lunar across 2025-2034', () => {
  for (let ms = Date.UTC(2025, 0, 1); ms <= Date.UTC(2034, 2, 1); ms += 86_400_000) {
    const dt = new Date(ms);
    const sy = dt.getUTCFullYear();
    const sm = dt.getUTCMonth() + 1;
    const sd = dt.getUTCDate();

    const ref = solarToLunar(sd, sm, sy);
    assert.ok(ref, `engine returned null for ${sy}-${sm}-${sd}`);

    const info = solarToLunarInfo(sy, sm, sd);
    const iso = `${sy}-${String(sm).padStart(2, '0')}-${String(sd).padStart(2, '0')}T09:00`;
    assert.deepEqual(info, {
      day: ref.day,
      month: ref.month,
      year: ref.year,
      leap: ref.leap,
      text: lunarText(iso),
    });

    const roundtrip = lunarToSolarDate(info.day, info.month, info.year, info.leap);
    assert.deepEqual(roundtrip, { year: sy, month: sm, day: sd }, `roundtrip mismatch for ${sy}-${sm}-${sd}`);
  }
});

test('boundary: Tet transitions and 2033 leap month 11 resolve contiguously', () => {
  assert.equal(getLunarLeapMonth(2033), 11);
  assert.equal(lunarMonthDays(2033, 11, false), 30);
  assert.equal(lunarMonthDays(2033, 11, true), 29);

  for (let ly = 2025; ly <= 2033; ly++) {
    const prev12Days = lunarMonthDays(ly - 1, 12, false);
    const eve = lunarToSolarDate(prev12Days, 12, ly - 1, false);
    const tet = lunarToSolarDate(1, 1, ly, false);
    assert.ok(eve && tet, `missing Tet transition for ${ly}`);
    const diffDays =
      (Date.UTC(tet.year, tet.month - 1, tet.day) - Date.UTC(eve.year, eve.month - 1, eve.day)) /
      86_400_000;
    assert.equal(diffDays, 1, `Tet transition gap for ${ly}`);
  }
});

test('THEME_STYLES covers every theme in themes.generated.ts with valid WeddingStyle tags', () => {
  const genSrc = readFileSync(join(process.cwd(), 'apps', 'web', 'src', 'lib', 'themes.generated.ts'), 'utf8');
  const themeIds = [...genSrc.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map((m) => m[1]);
  assert.ok(themeIds.length > 0, 'expected parsed themes from themes.generated.ts');

  const validStyles = new Set(WEDDING_STYLE_FILTERS.map((f) => f.id).filter((id) => id !== 'all'));

  for (const id of themeIds) {
    assert.equal(Object.hasOwn(THEME_STYLES, id), true, `missing THEME_STYLES entry for "${id}"`);
    const styles = getThemeStyles(id);
    assert.ok(styles.length >= 1, `empty styles for "${id}"`);
    for (const s of styles) {
      assert.equal(validStyles.has(s), true, `invalid style "${s}" for "${id}"`);
    }
  }
});

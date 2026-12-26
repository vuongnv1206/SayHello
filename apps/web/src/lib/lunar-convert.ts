import { lunarText, solarToLunar } from "@sayhello/engine/lunar";

export type LunarDateInfo = {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  text: string;
};

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const DAY_MS = 86_400_000;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function solarScanBounds(lunarYear: number): { startMs: number; endMs: number } {
  const safeStartYear = Math.max(MIN_YEAR, Math.min(MAX_YEAR, Math.trunc(lunarYear)));
  const startMs = Date.UTC(safeStartYear, 0, 1);
  const endMs =
    safeStartYear >= MAX_YEAR
      ? Date.UTC(MAX_YEAR, 11, 31)
      : Date.UTC(safeStartYear + 1, 2, 1);
  return { startMs, endMs };
}

export function solarToLunarInfo(y: number, m: number, d: number): LunarDateInfo {
  const lunar = solarToLunar(d, m, y);
  if (!lunar) {
    return { day: 1, month: 1, year: y, leap: false, text: "" };
  }
  const iso = `${y}-${pad2(m)}-${pad2(d)}T09:00`;
  return {
    day: lunar.day,
    month: lunar.month,
    year: lunar.year,
    leap: lunar.leap,
    text: lunarText(iso),
  };
}

export function getLunarLeapMonth(lunarYear: number): number | null {
  if (!Number.isInteger(lunarYear) || lunarYear < MIN_YEAR || lunarYear > MAX_YEAR) {
    return null;
  }
  const { startMs, endMs } = solarScanBounds(lunarYear);
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const dt = new Date(ms);
    const lunar = solarToLunar(dt.getUTCDate(), dt.getUTCMonth() + 1, dt.getUTCFullYear());
    if (lunar && lunar.year === lunarYear && lunar.leap) {
      return lunar.month;
    }
  }
  return null;
}

export function lunarMonthDays(
  lunarYear: number,
  lunarMonth: number,
  leap: boolean = false
): 29 | 30 {
  if (
    !Number.isInteger(lunarYear) ||
    !Number.isInteger(lunarMonth) ||
    lunarYear < MIN_YEAR ||
    lunarYear > MAX_YEAR ||
    lunarMonth < 1 ||
    lunarMonth > 12
  ) {
    return 29;
  }
  const { startMs, endMs } = solarScanBounds(lunarYear);
  let maxDay = 0;
  let entered = false;
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const dt = new Date(ms);
    const lunar = solarToLunar(dt.getUTCDate(), dt.getUTCMonth() + 1, dt.getUTCFullYear());
    if (lunar && lunar.year === lunarYear && lunar.month === lunarMonth && lunar.leap === leap) {
      entered = true;
      if (lunar.day > maxDay) maxDay = lunar.day;
    } else if (entered) {
      break;
    }
  }
  return maxDay >= 30 ? 30 : 29;
}

export function lunarToSolarDate(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  leap: boolean = false
): { year: number; month: number; day: number } | null {
  if (
    !Number.isInteger(lunarYear) ||
    !Number.isInteger(lunarMonth) ||
    !Number.isInteger(lunarDay) ||
    lunarYear < MIN_YEAR ||
    lunarYear > MAX_YEAR ||
    lunarMonth < 1 ||
    lunarMonth > 12
  ) {
    return null;
  }
  const targetDay = Math.max(1, lunarDay);
  const { startMs, endMs } = solarScanBounds(lunarYear);
  let firstMatch: { year: number; month: number; day: number } | null = null;
  let lastMatch: { year: number; month: number; day: number } | null = null;

  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const dt = new Date(ms);
    const sy = dt.getUTCFullYear();
    const sm = dt.getUTCMonth() + 1;
    const sd = dt.getUTCDate();
    const lunar = solarToLunar(sd, sm, sy);
    if (lunar && lunar.year === lunarYear && lunar.month === lunarMonth && lunar.leap === leap) {
      const solar = { year: sy, month: sm, day: sd };
      if (!firstMatch) firstMatch = solar;
      lastMatch = solar;
      if (lunar.day === targetDay) {
        return solar;
      }
    } else if (lastMatch) {
      break;
    }
  }

  return lastMatch ?? firstMatch;
}

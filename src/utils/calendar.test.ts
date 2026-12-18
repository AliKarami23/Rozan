import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonthGrid,
  formatFullDate,
  gregorianToJalali,
  isJalaliLeapYear,
  jalaliToGregorian,
  shiftMonth,
  toPersianDigits,
} from './calendar';

test('converts Gregorian Nov 16, 2024 to Jalali 26 Aban 1403 accurately', () => {
  const j = gregorianToJalali(2024, 11, 16);
  assert.deepEqual(j, { year: 1403, month: 8, day: 26 });
});

test('round-trips Jalali to Gregorian across Nowruz and leap years', () => {
  const dates = [
    { year: 1403, month: 1, day: 1 }, // 2024-03-20
    { year: 1403, month: 8, day: 26 }, // 2024-11-16
    { year: 1403, month: 12, day: 30 }, // leap year Esfand 30
    { year: 1404, month: 1, day: 1 }, // 2025-03-21
  ];
  for (const j of dates) {
    const g = jalaliToGregorian(j.year, j.month, j.day);
    const back = gregorianToJalali(g.year, g.month, g.day);
    assert.deepEqual(back, j);
  }
});

test('detects Jalali leap year 1403 correctly', () => {
  assert.equal(isJalaliLeapYear(1403), true);
  assert.equal(isJalaliLeapYear(1404), false);
});

test('localizes digits to Persian and formats full Jalali date', () => {
  assert.equal(toPersianDigits('2026-04-12'), '۲۰۲۶-۰۴-۱۲');
  const formatted = formatFullDate('2024-11-16', 'jalali', 'fa');
  assert.equal(formatted, 'شنبه، ۲۶ آبان ۱۴۰۳');
});

test('builds complete 7-column month grids for Jalali and Gregorian', () => {
  const jalaliGrid = buildMonthGrid(1403, 8, 'jalali');
  assert.equal(jalaliGrid.length % 7, 0);
  const inMonth = jalaliGrid.filter((c) => c.inCurrentMonth);
  assert.equal(inMonth.length, 30);

  const gregGrid = buildMonthGrid(2024, 11, 'gregorian');
  assert.equal(gregGrid.length % 7, 0);
  assert.equal(gregGrid.filter((c) => c.inCurrentMonth).length, 30);
});

test('shifts months across year boundaries', () => {
  assert.deepEqual(shiftMonth(1403, 12, 1), { year: 1404, month: 1 });
  assert.deepEqual(shiftMonth(1403, 1, -1), { year: 1402, month: 12 });
});

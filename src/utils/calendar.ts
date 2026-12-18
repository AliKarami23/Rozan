import type { CalendarSystem, Language } from '../types';

export interface DateTuple {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const JALALI_MONTHS_FA = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const JALALI_MONTHS_EN = [
  'Farvardin',
  'Ordibehesht',
  'Khordad',
  'Tir',
  'Mordad',
  'Shahrivar',
  'Mehr',
  'Aban',
  'Azar',
  'Dey',
  'Bahman',
  'Esfand',
];

export const GREGORIAN_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const GREGORIAN_MONTHS_SHORT_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const GREGORIAN_MONTHS_FA = [
  'ژانویه',
  'فوریه',
  'مارس',
  'آوریل',
  'مه',
  'ژوئن',
  'ژوئیه',
  'اوت',
  'سپتامبر',
  'اکتبر',
  'نوامبر',
  'دسامبر',
];

/** JS getDay() indexing: 0=Sun, 1=Mon, ..., 6=Sat */
export const WEEKDAYS_FA = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
];

export const WEEKDAYS_SHORT_FA = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];

export const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WEEKDAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAYS_MINI_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function localizeDigits(value: string | number, language: Language): string {
  return language === 'fa' ? toPersianDigits(value) : String(value);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysISO(iso: string, delta: number): string {
  const dt = parseISODate(iso);
  dt.setDate(dt.getDate() + delta);
  return toISODate(dt);
}

export function compareISODate(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * Standard Jalaali conversion algorithm (based on Borkowski / jalaali-js math).
 * Converts Gregorian (gy, gm: 1-12, gd: 1-31) -> Jalali (year, month: 1-12, day: 1-31).
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): DateTuple {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { year: jy, month: jm, day: jd };
}

/**
 * Converts Jalali (jy, jm: 1-12, jd: 1-31) -> Gregorian (year, month: 1-12, day: 1-31).
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number): DateTuple {
  let jyAdj = jy + 1595;
  let days =
    -355668 +
    365 * jyAdj +
    Math.floor(jyAdj / 33) * 8 +
    Math.floor(((jyAdj % 33) + 3) / 4) +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const salA = [
    0,
    31,
    (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  let gm = 0;
  for (gm = 1; gm <= 12 && gd > salA[gm]; gm++) {
    gd -= salA[gm];
  }
  return { year: gy, month: gm, day: gd };
}

export function isJalaliLeapYear(jy: number): boolean {
  const g1 = jalaliToGregorian(jy, 12, 30);
  const back = gregorianToJalali(g1.year, g1.month, g1.day);
  return back.year === jy && back.month === 12 && back.day === 30;
}

export function getJalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function getGregorianMonthLength(gy: number, gm: number): number {
  return new Date(gy, gm, 0).getDate();
}

export function getDisplayDateTuple(iso: string, calendar: CalendarSystem): DateTuple {
  const dt = parseISODate(iso);
  const gy = dt.getFullYear();
  const gm = dt.getMonth() + 1;
  const gd = dt.getDate();
  if (calendar === 'jalali') {
    return gregorianToJalali(gy, gm, gd);
  }
  return { year: gy, month: gm, day: gd };
}

export function tupleToISODate(tuple: DateTuple, calendar: CalendarSystem): string {
  if (calendar === 'jalali') {
    const g = jalaliToGregorian(tuple.year, tuple.month, tuple.day);
    return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`;
  }
  return `${tuple.year}-${String(tuple.month).padStart(2, '0')}-${String(tuple.day).padStart(2, '0')}`;
}

export function getMonthName(month: number, calendar: CalendarSystem, language: Language): string {
  const idx = Math.max(0, Math.min(11, month - 1));
  if (calendar === 'jalali') {
    return language === 'fa' ? JALALI_MONTHS_FA[idx] : JALALI_MONTHS_EN[idx];
  }
  return language === 'fa' ? GREGORIAN_MONTHS_FA[idx] : GREGORIAN_MONTHS_EN[idx];
}

export function formatFullDate(
  iso: string,
  calendar: CalendarSystem,
  language: Language
): string {
  const dt = parseISODate(iso);
  const weekday = language === 'fa' ? WEEKDAYS_FA[dt.getDay()] : WEEKDAYS_EN[dt.getDay()];
  const tuple = getDisplayDateTuple(iso, calendar);
  const monthName = getMonthName(tuple.month, calendar, language);
  if (language === 'fa') {
    return `${weekday}، ${toPersianDigits(tuple.day)} ${monthName} ${toPersianDigits(tuple.year)}`;
  }
  if (calendar === 'gregorian') {
    const shortM = GREGORIAN_MONTHS_SHORT_EN[tuple.month - 1];
    return `${weekday}, ${shortM} ${tuple.day}, ${tuple.year}`;
  }
  return `${weekday}, ${tuple.day} ${monthName} ${tuple.year}`;
}

export function formatDayHeading(
  iso: string,
  calendar: CalendarSystem,
  language: Language
): string {
  const dt = parseISODate(iso);
  const weekday = language === 'fa' ? WEEKDAYS_FA[dt.getDay()] : WEEKDAYS_EN[dt.getDay()];
  const tuple = getDisplayDateTuple(iso, calendar);
  const monthName = getMonthName(tuple.month, calendar, language);
  if (language === 'fa') {
    return `${weekday}، ${toPersianDigits(tuple.day)} ${monthName}`;
  }
  return `${weekday}, ${monthName} ${tuple.day}`;
}

export function formatTimeDisplay(time24: string | undefined, language: Language): string {
  if (!time24) return '';
  const [hRaw, mRaw] = time24.split(':').map(Number);
  const h = isNaN(hRaw) ? 0 : hRaw;
  const m = isNaN(mRaw) ? 0 : mRaw;
  const mStr = String(m).padStart(2, '0');
  if (language === 'fa') {
    return `${toPersianDigits(String(h).padStart(2, '0'))}:${toPersianDigits(mStr)}`;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${period}`;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

/**
 * Generates a 7-column month grid.
 * Jalali calendar weeks start on Saturday (JS day 6).
 * Gregorian calendar weeks start on Monday or Sunday (here Saturday in fa, Sunday in en).
 */
export function buildMonthGrid(
  year: number,
  month: number,
  calendar: CalendarSystem
): CalendarCell[] {
  const weekStart = calendar === 'jalali' ? 6 : 0; // 6=Sat for Jalali, 0=Sun for Gregorian
  const daysInMonth =
    calendar === 'jalali'
      ? getJalaliMonthLength(year, month)
      : getGregorianMonthLength(year, month);

  const firstISO = tupleToISODate({ year, month, day: 1 }, calendar);
  const firstDate = parseISODate(firstISO);
  const offset = (firstDate.getDay() - weekStart + 7) % 7;

  const cells: CalendarCell[] = [];
  for (let i = -offset; i < daysInMonth; i++) {
    const iso = addDaysISO(firstISO, i);
    const tuple = getDisplayDateTuple(iso, calendar);
    cells.push({
      iso,
      day: tuple.day,
      inCurrentMonth: i >= 0 && i < daysInMonth,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let j = 0; j < trailing; j++) {
      const iso = addDaysISO(firstISO, daysInMonth + j);
      const tuple = getDisplayDateTuple(iso, calendar);
      cells.push({
        iso,
        day: tuple.day,
        inCurrentMonth: false,
      });
    }
  }

  return cells;
}

export function getWeekStartDay(calendar: CalendarSystem): number {
  return calendar === 'jalali' ? 6 : 0;
}

export function getOrderedWeekdays(
  calendar: CalendarSystem,
  language: Language
): { jsDay: number; short: string; full: string }[] {
  const start = getWeekStartDay(calendar);
  const out: { jsDay: number; short: string; full: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const jsDay = (start + i) % 7;
    out.push({
      jsDay,
      short: language === 'fa' ? WEEKDAYS_SHORT_FA[jsDay] : WEEKDAYS_SHORT_EN[jsDay],
      full: language === 'fa' ? WEEKDAYS_FA[jsDay] : WEEKDAYS_EN[jsDay],
    });
  }
  return out;
}

/** Returns 7 consecutive days starting from the week start containing anchorISO (or starting at anchorISO if mode === 'from') */
export function buildSevenDayStrip(
  anchorISO: string,
  calendar: CalendarSystem,
  mode: 'week' | 'from' = 'week'
): string[] {
  const anchorDate = parseISODate(anchorISO);
  const startDay = getWeekStartDay(calendar);
  const offset = mode === 'week' ? -((anchorDate.getDay() - startDay + 7) % 7) : 0;
  return Array.from({ length: 7 }, (_, i) => addDaysISO(anchorISO, offset + i));
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(total / 12),
    month: ((total % 12) + 12) % 12 + 1,
  };
}

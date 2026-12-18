import type {
  AppDataState,
  BackupPayload,
  CompletionMap,
  FilterScope,
  Language,
  StatsRange,
  Task,
  TaskCategory,
} from '../types';
import {
  addDaysISO,
  getDisplayDateTuple,
  getMonthName,
  localizeDigits,
  parseISODate,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_SHORT_FA,
} from './calendar';

export function isTaskScheduledForDate(task: Task, isoDate: string): boolean {
  if (task.scheduleType === 'single') {
    return task.date === isoDate;
  }
  if (task.startDate && isoDate < task.startDate) {
    return false;
  }
  if (task.scheduleType === 'daily') {
    return true;
  }
  if (task.scheduleType === 'weekdays') {
    const dt = parseISODate(isoDate);
    return Array.isArray(task.weekdays) && task.weekdays.includes(dt.getDay());
  }
  return false;
}

export function getTasksForDate(tasks: Task[], isoDate: string): Task[] {
  return tasks
    .filter((t) => isTaskScheduledForDate(t, isoDate))
    .sort((a, b) => {
      if (a.allDay && !b.allDay) return -1;
      if (!a.allDay && b.allDay) return 1;
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time) return -1;
      if (b.time) return 1;
      return a.createdAt.localeCompare(b.createdAt);
    });
}

export function matchesFilterScope(task: Task, scope: FilterScope): boolean {
  if (scope === 'all') return true;
  if (scope === 'worship') {
    return task.category === 'worship';
  }
  if (scope === 'morning') {
    if (task.allDay) return false;
    const hour = task.time ? parseInt(task.time.split(':')[0], 10) : 23;
    return hour < 12;
  }
  if (scope === 'work') {
    return task.category === 'work';
  }
  if (scope === 'personal') {
    return task.category !== 'work' && task.category !== 'worship';
  }
  return true;
}

export function isDateSelectableForNewTask(isoDate: string, todayISO: string): boolean {
  return isoDate >= todayISO;
}

export function getDailyProgress(
  tasks: Task[],
  completions: CompletionMap,
  isoDate: string
): { total: number; completed: number; percent: number } {
  const scheduled = getTasksForDate(tasks, isoDate);
  const doneIds = new Set(completions[isoDate] ?? []);
  const completed = scheduled.filter((t) => doneIds.has(t.id)).length;
  const total = scheduled.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, percent };
}

/**
 * Counts consecutive days with at least 1 completed task (or >=50% completion) ending today
 * (or yesterday if today has 0 completions yet so users don't lose streak mid-morning).
 */
export function calculateStreaks(
  tasks: Task[],
  completions: CompletionMap,
  todayISO: string,
  lookbackDays = 120
): { current: number; best: number; lastSevenStatus: boolean[] } {
  const isDayCounted = (iso: string): boolean => {
    const { completed } = getDailyProgress(tasks, completions, iso);
    return completed >= 1;
  };

  let current = 0;
  let cursor = isDayCounted(todayISO) ? todayISO : addDaysISO(todayISO, -1);
  for (let i = 0; i < lookbackDays; i++) {
    if (isDayCounted(cursor)) {
      current++;
      cursor = addDaysISO(cursor, -1);
    } else {
      break;
    }
  }

  let best = 0;
  let run = 0;
  for (let i = lookbackDays - 1; i >= 0; i--) {
    const iso = addDaysISO(todayISO, -i);
    if (isDayCounted(iso)) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }

  const lastSevenStatus = Array.from({ length: 7 }, (_, idx) => {
    const iso = addDaysISO(todayISO, -(6 - idx));
    return isDayCounted(iso);
  });

  return { current, best, lastSevenStatus };
}

export interface ChartPoint {
  label: string;
  value: number;
  completed: number;
  total: number;
  iso?: string;
}

export function buildStatsSeries(
  tasks: Task[],
  completions: CompletionMap,
  todayISO: string,
  range: StatsRange,
  language: Language,
  calendarSystem: 'jalali' | 'gregorian'
): {
  points: ChartPoint[];
  averageScore: number;
  previousScore: number;
  deltaPercent: number;
  totalCompleted: number;
  totalScheduled: number;
} {
  const points: ChartPoint[] = [];

  if (range === 'weekly') {
    for (let i = 6; i >= 0; i--) {
      const iso = addDaysISO(todayISO, -i);
      const dt = parseISODate(iso);
      const p = getDailyProgress(tasks, completions, iso);
      const label =
        language === 'fa' ? WEEKDAYS_SHORT_FA[dt.getDay()] : WEEKDAYS_SHORT_EN[dt.getDay()];
      points.push({ label, value: p.percent, completed: p.completed, total: p.total, iso });
    }
  } else if (range === 'monthly') {
    // 4 weeks ending today
    for (let w = 3; w >= 0; w--) {
      let c = 0;
      let t = 0;
      for (let d = 0; d < 7; d++) {
        const iso = addDaysISO(todayISO, -(w * 7 + d));
        const p = getDailyProgress(tasks, completions, iso);
        c += p.completed;
        t += p.total;
      }
      const value = t === 0 ? 0 : Math.round((c / t) * 100);
      const label =
        language === 'fa'
          ? `هفته ${localizeDigits(4 - w, language)}`
          : `Wk ${4 - w}`;
      points.push({ label, value, completed: c, total: t });
    }
  } else {
    // 6-month trend buckets
    for (let m = 5; m >= 0; m--) {
      let c = 0;
      let t = 0;
      const sampleISO = addDaysISO(todayISO, -(m * 30));
      for (let d = 0; d < 30; d++) {
        const iso = addDaysISO(todayISO, -(m * 30 + d));
        const p = getDailyProgress(tasks, completions, iso);
        c += p.completed;
        t += p.total;
      }
      const tuple = getDisplayDateTuple(sampleISO, calendarSystem);
      const mName = getMonthName(tuple.month, calendarSystem, language);
      const label = language === 'fa' ? mName : mName.slice(0, 3);
      const value = t === 0 ? 0 : Math.round((c / t) * 100);
      points.push({ label, value, completed: c, total: t });
    }
  }

  const totalCompleted = points.reduce((sum, p) => sum + p.completed, 0);
  const totalScheduled = points.reduce((sum, p) => sum + p.total, 0);
  const averageScore =
    totalScheduled === 0 ? 0 : Math.round((totalCompleted / totalScheduled) * 100);

  // Previous equivalent window for delta
  const prevDays = range === 'weekly' ? 7 : range === 'monthly' ? 28 : 90;
  let prevC = 0;
  let prevT = 0;
  for (let i = prevDays; i < prevDays * 2; i++) {
    const iso = addDaysISO(todayISO, -i);
    const p = getDailyProgress(tasks, completions, iso);
    prevC += p.completed;
    prevT += p.total;
  }
  const previousScore = prevT === 0 ? Math.max(0, averageScore - 8) : Math.round((prevC / prevT) * 100);
  const deltaPercent = averageScore - previousScore;

  return { points, averageScore, previousScore, deltaPercent, totalCompleted, totalScheduled };
}

export interface CategoryBreakdownItem {
  category: TaskCategory;
  percent: number;
  completed: number;
  total: number;
}

export function buildCategoryBreakdown(
  tasks: Task[],
  completions: CompletionMap,
  todayISO: string,
  days = 14
): CategoryBreakdownItem[] {
  const buckets = new Map<TaskCategory, { completed: number; total: number }>();
  for (let i = 0; i < days; i++) {
    const iso = addDaysISO(todayISO, -i);
    const scheduled = getTasksForDate(tasks, iso);
    const done = new Set(completions[iso] ?? []);
    for (const task of scheduled) {
      const cur = buckets.get(task.category) ?? { completed: 0, total: 0 };
      cur.total += 1;
      if (done.has(task.id)) cur.completed += 1;
      buckets.set(task.category, cur);
    }
  }

  return Array.from(buckets.entries())
    .map(([category, v]) => ({
      category,
      completed: v.completed,
      total: v.total,
      percent: v.total === 0 ? 0 : Math.round((v.completed / v.total) * 100),
    }))
    .sort((a, b) => b.percent - a.percent);
}

export interface HeatmapDay {
  iso: string;
  percent: number;
  completed: number;
  total: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function buildHeatmap(
  tasks: Task[],
  completions: CompletionMap,
  todayISO: string,
  totalDays = 84
): HeatmapDay[] {
  const result: HeatmapDay[] = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const iso = addDaysISO(todayISO, -i);
    const p = getDailyProgress(tasks, completions, iso);
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (p.completed === 0) level = 0;
    else if (p.percent < 35) level = 1;
    else if (p.percent < 65) level = 2;
    else if (p.percent < 90) level = 3;
    else level = 4;
    result.push({ iso, ...p, level });
  }
  return result;
}

function escapeCSV(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function generateCSVReport(
  tasks: Task[],
  completions: CompletionMap,
  todayISO: string,
  language: Language,
  days = 30
): string {
  const headers =
    language === 'fa'
      ? ['تاریخ', 'عنوان', 'دسته‌بندی', 'اولویت', 'زمان', 'وضعیت']
      : ['Date', 'Title', 'Category', 'Priority', 'Time', 'Status'];

  const rows: string[] = [headers.map(escapeCSV).join(',')];

  for (let i = 0; i < days; i++) {
    const iso = addDaysISO(todayISO, -i);
    const scheduled = getTasksForDate(tasks, iso);
    const done = new Set(completions[iso] ?? []);
    for (const task of scheduled) {
      const title = language === 'fa' ? task.titleFa : task.titleEn;
      const status = done.has(task.id)
        ? language === 'fa'
          ? 'انجام شده'
          : 'Completed'
        : language === 'fa'
          ? 'انجام نشده'
          : 'Pending';
      rows.push(
        [
          iso,
          title,
          task.category,
          task.priority,
          task.allDay ? (language === 'fa' ? 'تمام روز' : 'All day') : (task.time ?? ''),
          status,
        ]
          .map((x) => escapeCSV(String(x)))
          .join(',')
      );
    }
  }

  // UTF-8 BOM so Excel opens Persian characters accurately
  return '\uFEFF' + rows.join('\n');
}

export function validateBackupPayload(input: unknown): BackupPayload | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Partial<BackupPayload>;
  if (!obj.data || typeof obj.data !== 'object') return null;
  const data = obj.data as Partial<AppDataState>;
  if (!Array.isArray(data.tasks) || !data.completions || typeof data.completions !== 'object') {
    return null;
  }
  if (!data.settings || typeof data.settings !== 'object') return null;
  for (const t of data.tasks) {
    if (!t || typeof t !== 'object' || typeof t.id !== 'string' || typeof t.category !== 'string') {
      return null;
    }
  }
  return obj as BackupPayload;
}

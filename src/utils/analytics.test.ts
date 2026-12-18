import test from 'node:test';
import assert from 'node:assert/strict';
import type { Task } from '../types';
import {
  calculateStreaks,
  generateCSVReport,
  getDailyProgress,
  isDateSelectableForNewTask,
  isTaskScheduledForDate,
  matchesFilterScope,
  validateBackupPayload,
} from './analytics';

const sampleTasks: Task[] = [
  {
    id: 't1',
    titleFa: 'مدیتیشن',
    titleEn: 'Meditation',
    category: 'wellness',
    icon: 'lotus',
    color: '#8b5cf6',
    priority: 'medium',
    scheduleType: 'daily',
    time: '07:30',
    reminderEnabled: true,
    createdAt: '2026-01-01',
    startDate: '2026-01-01',
  },
  {
    id: 't2',
    titleFa: 'جلسه کاری',
    titleEn: 'Work Sync',
    category: 'work',
    icon: 'briefcase',
    color: '#60a5fa',
    priority: 'high',
    scheduleType: 'weekdays',
    weekdays: [1, 3, 5], // Mon, Wed, Fri
    time: '10:00',
    reminderEnabled: false,
    createdAt: '2026-01-01',
    startDate: '2026-01-01',
  },
  {
    id: 't3',
    titleFa: 'خرید کتاب',
    titleEn: 'Buy Book',
    category: 'personal',
    icon: 'book',
    color: '#34d399',
    priority: 'low',
    scheduleType: 'single',
    date: '2026-05-04', // Monday
    allDay: true,
    reminderEnabled: false,
    createdAt: '2026-01-01',
  },
];

test('matches single, weekday, and daily recurrence schedules accurately', () => {
  // 2026-05-04 is Monday (day 1)
  assert.equal(isTaskScheduledForDate(sampleTasks[0], '2026-05-04'), true);
  assert.equal(isTaskScheduledForDate(sampleTasks[1], '2026-05-04'), true);
  assert.equal(isTaskScheduledForDate(sampleTasks[1], '2026-05-05'), false); // Tuesday
  assert.equal(isTaskScheduledForDate(sampleTasks[2], '2026-05-04'), true);
  assert.equal(isTaskScheduledForDate(sampleTasks[2], '2026-05-05'), false);
});

test('computes daily completion progress percentage', () => {
  const progress = getDailyProgress(sampleTasks, { '2026-05-04': ['t1', 't3'] }, '2026-05-04');
  assert.deepEqual(progress, { total: 3, completed: 2, percent: 67 });
});

test('calculates current and best habit streaks accurately', () => {
  const completions = {
    '2026-05-01': ['t1'],
    '2026-05-02': ['t1'],
    '2026-05-04': ['t1'],
    '2026-05-05': ['t1'],
    '2026-05-06': ['t1'],
  };
  const streak = calculateStreaks(sampleTasks, completions, '2026-05-06', 10);
  assert.equal(streak.current, 3);
  assert.equal(streak.best, 3);
  assert.equal(streak.lastSevenStatus.length, 7);
});

test('exports UTF-8 BOM CSV with escaped values and rejects invalid backups', () => {
  const csv = generateCSVReport(sampleTasks, { '2026-05-04': ['t1'] }, '2026-05-04', 'en', 1);
  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.equal(csv.includes('Meditation'), true);
  assert.equal(csv.includes('Completed'), true);

  assert.equal(validateBackupPayload({ bad: true }), null);
  assert.ok(
    validateBackupPayload({
      version: 1,
      exportedAt: '2026-05-04',
      app: 'Rozan',
      data: {
        tasks: sampleTasks,
        completions: {},
        settings: {},
      },
    })
  );
});

test('isolates worship category filter scope and blocks past dates for new tasks', () => {
  const worshipTask: Task = {
    id: 'w1',
    titleFa: 'نماز صبح',
    titleEn: 'Fajr Prayer',
    category: 'worship',
    icon: 'prayer',
    color: '#10b981',
    priority: 'high',
    scheduleType: 'daily',
    time: '05:15',
    reminderEnabled: true,
    createdAt: '2026-01-01',
    startDate: '2026-01-01',
  };

  assert.equal(matchesFilterScope(worshipTask, 'all'), true);
  assert.equal(matchesFilterScope(worshipTask, 'worship'), true);
  assert.equal(matchesFilterScope(worshipTask, 'personal'), false);
  assert.equal(matchesFilterScope(sampleTasks[2], 'worship'), false);
  assert.equal(matchesFilterScope(sampleTasks[2], 'personal'), true);

  assert.equal(isDateSelectableForNewTask('2026-05-03', '2026-05-04'), false);
  assert.equal(isDateSelectableForNewTask('2026-05-04', '2026-05-04'), true);
  assert.equal(isDateSelectableForNewTask('2026-05-05', '2026-05-04'), true);
});


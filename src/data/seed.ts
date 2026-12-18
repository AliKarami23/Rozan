import type { AppDataState, AppSettings, CompletionMap, Task } from '../types';
import { addDaysISO, toISODate } from '../utils/calendar';

export function getDefaultTodayISO(): string {
  return toISODate(new Date());
}

export function createDefaultSettings(hasOnboarded = false): AppSettings {
  return {
    hasOnboarded,
    userNameFa: 'آرش عزیز',
    userNameEn: 'Arash',
    userEmail: '',
    language: 'fa',
    calendarSystem: 'jalali',
    theme: 'dark',
    hapticsEnabled: true,
    notifications: {
      enabled: true,
      morningDigest: true,
      morningTime: '07:30',
      eveningRecap: true,
      eveningTime: '21:00',
      soundEnabled: true,
      alarmSound: 'dawn',
      vibrationEnabled: true,
    },
  };
}

export function createSeedTasks(todayISO: string): Task[] {
  const start = addDaysISO(todayISO, -95);
  return [
    {
      id: 'task-worship-fajr',
      titleFa: 'نماز صبح و ذکر روزانه',
      titleEn: 'Morning Prayer & Dhikr',
      descriptionFa: 'اقامه نماز صبح و چند دقیقه دعا و آرامش قلب',
      descriptionEn: 'Morning prayer and quiet spiritual reflection.',
      category: 'worship',
      icon: 'prayer',
      color: '#10b981',
      priority: 'high',
      scheduleType: 'daily',
      time: '05:45',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: '5m',
      createdAt: `${start}T05:30:00Z`,
      startDate: start,
    },
    {
      id: 'task-meditation',
      titleFa: 'مدیتیشن و آرامش صبحگاهی',
      titleEn: 'Morning Quiet Reflection',
      descriptionFa: '۱۰ دقیقه سکوت و شروع آگاهانه روز',
      descriptionEn: '10 minutes of calm reflection to begin the day.',
      category: 'wellness',
      icon: 'lotus',
      color: '#a78bfa',
      priority: 'medium',
      scheduleType: 'daily',
      time: '07:30',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: '5m',
      createdAt: `${start}T07:00:00Z`,
      startDate: start,
    },
    {
      id: 'task-walk',
      titleFa: 'پیاده‌روی صبحگاهی',
      titleEn: 'Morning Outdoor Walk',
      descriptionFa: '۲۵ دقیقه پیاده‌روی در هوای آزاد و نور طبیعی صبح',
      descriptionEn: '25-minute brisk walk outside in natural morning light.',
      category: 'health',
      icon: 'sneaker',
      color: '#34d399',
      priority: 'medium',
      scheduleType: 'daily',
      time: '08:00',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: 'none',
      createdAt: `${start}T07:05:00Z`,
      startDate: start,
    },
    {
      id: 'task-planning',
      titleFa: 'برنامه‌ریزی و اولویت‌بندی روزانه',
      titleEn: 'Daily Planning & Priorities',
      descriptionFa: 'انتخاب ۳ کار کلیدی روز و بازبینی تقویم جلسات',
      descriptionEn: 'Define the top 3 priorities and review scheduled meetings.',
      category: 'work',
      icon: 'notebook',
      color: '#60a5fa',
      priority: 'high',
      scheduleType: 'daily',
      time: '09:00',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: '15m',
      createdAt: `${start}T07:10:00Z`,
      startDate: start,
    },
    {
      id: 'task-water',
      titleFa: 'نوشیدن آب (لیوان دوم)',
      titleEn: 'Drink Water (2nd glass)',
      descriptionFa: 'یک لیوان آب خنک برای حفظ تمرکز و انرژی',
      descriptionEn: 'Full glass of water to keep energy steady.',
      category: 'habit',
      icon: 'water',
      color: '#38bdf8',
      priority: 'low',
      scheduleType: 'daily',
      time: '10:30',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: '30m',
      createdAt: `${start}T07:15:00Z`,
      startDate: start,
    },
    {
      id: 'task-read',
      titleFa: 'مطالعه کتاب (۱۵ صفحه)',
      titleEn: 'Read Book (15 pages)',
      descriptionFa: 'مطالعه کتاب غیرداستانی یا ادبی دور از صفحه نمایش',
      descriptionEn: 'Quiet screen-free reading session.',
      category: 'growth',
      icon: 'book',
      color: '#34d399',
      priority: 'medium',
      scheduleType: 'daily',
      time: '11:00',
      allDay: false,
      reminderEnabled: false,
      reminderRepeat: 'none',
      createdAt: `${start}T07:20:00Z`,
      startDate: start,
    },
    {
      id: 'task-journal',
      titleFa: 'مرور شبانه و شکرگزاری',
      titleEn: 'Evening Journal & Gratitude',
      descriptionFa: 'نوشتن ۳ اتفاق خوب امروز و آماده شدن برای خواب آرام',
      descriptionEn: 'Write down 3 quiet wins before sleep.',
      category: 'personal',
      icon: 'moon',
      color: '#c084fc',
      priority: 'low',
      scheduleType: 'daily',
      time: '21:30',
      allDay: false,
      reminderEnabled: true,
      reminderRepeat: 'none',
      createdAt: `${start}T07:30:00Z`,
      startDate: start,
    },
  ];
}

function seededFraction(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createSeedCompletions(tasks: Task[], todayISO: string): CompletionMap {
  const map: CompletionMap = {};

  for (let i = 1; i <= 90; i++) {
    if (i === 6 || i === 15 || i === 29 || i === 44 || i === 58 || i === 73) {
      continue;
    }
    const iso = addDaysISO(todayISO, -i);
    const done: string[] = [];
    const forceStreak = i <= 5;
    tasks.forEach((task, idx) => {
      if (task.scheduleType === 'single' && task.date !== iso) return;
      const r = seededFraction(i * 19 + idx * 37);
      const threshold = forceStreak
        ? i === 1
          ? 0.25
          : i === 2
            ? 0.08
            : 0.22
        : i % 11 === 0
          ? 0.62
          : i % 7 === 0
            ? 0.45
            : task.category === 'worship' || task.category === 'wellness'
              ? 0.2
              : task.category === 'health'
                ? 0.26
                : task.category === 'work'
                  ? 0.36
                  : 0.32;
      if (r > threshold) {
        done.push(task.id);
      }
    });
    if (forceStreak && done.length === 0 && tasks[0]) {
      done.push(tasks[0].id);
    }
    if (done.length > 0) {
      map[iso] = done;
    }
  }

  map[todayISO] = ['task-worship-fajr', 'task-walk', 'task-read'];
  return map;
}

export function createSeedState(hasOnboarded = false): AppDataState {
  const todayISO = getDefaultTodayISO();
  const tasks = createSeedTasks(todayISO);
  const completions = createSeedCompletions(tasks, todayISO);
  return {
    tasks,
    completions,
    settings: createDefaultSettings(hasOnboarded),
  };
}

export function createEmptyStateForUser(
  base: AppSettings
): AppDataState {
  return {
    tasks: [],
    completions: {},
    settings: base,
  };
}

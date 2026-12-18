import React from 'react';
import type { AppSettings, CompletionMap, Task } from '../types';
import type { Translations } from '../data/i18n';
import { formatFullDate, formatTimeDisplay, localizeDigits } from '../utils/calendar';
import { calculateStreaks, getDailyProgress, getTasksForDate } from '../utils/analytics';

interface ReportPrintViewProps {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
  todayISO: string;
  t: Translations;
}

export function ReportPrintView({
  tasks,
  completions,
  settings,
  todayISO,
  t,
}: ReportPrintViewProps) {
  const { language, calendarSystem } = settings;
  const progress = getDailyProgress(tasks, completions, todayISO);
  const streak = calculateStreaks(tasks, completions, todayISO);
  const todayTasks = getTasksForDate(tasks, todayISO);
  const done = new Set(completions[todayISO] ?? []);

  return (
    <div className="print-only p-8 text-slate-900" dir={language === 'fa' ? 'rtl' : 'ltr'}>
      <h1 className="text-2xl font-bold">{t.appName} — {t.stats.title}</h1>
      <p className="mt-1 text-sm text-slate-600">
        {formatFullDate(todayISO, calendarSystem, language)}
      </p>

      <div className="mt-6 grid grid-cols-3 gap-4 border-y border-slate-200 py-4 text-sm">
        <div>
          <div className="text-slate-500">{t.home.todayProgress}</div>
          <div className="text-xl font-bold">{localizeDigits(progress.percent, language)}%</div>
        </div>
        <div>
          <div className="text-slate-500">{t.stats.streakTitle}</div>
          <div className="text-xl font-bold">
            {t.stats.consecutiveDays(localizeDigits(streak.current, language) as unknown as number)}
          </div>
        </div>
        <div>
          <div className="text-slate-500">{t.stats.completedLabel}</div>
          <div className="text-xl font-bold">
            {localizeDigits(progress.completed, language)} / {localizeDigits(progress.total, language)}
          </div>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-300 text-start">
            <th className="py-2 text-start">{t.taskModal.titleLabel}</th>
            <th className="py-2 text-start">{t.taskModal.categoryLabel}</th>
            <th className="py-2 text-start">{t.taskModal.timeLabel}</th>
            <th className="py-2 text-start">{t.taskModal.priorityLabel}</th>
            <th className="py-2 text-start">{t.stats.completedLabel}</th>
          </tr>
        </thead>
        <tbody>
          {todayTasks.map((task) => (
            <tr key={task.id} className="border-b border-slate-100">
              <td className="py-2">{language === 'fa' ? task.titleFa : task.titleEn}</td>
              <td className="py-2">{t.categories[task.category]}</td>
              <td className="py-2">
                {task.allDay ? t.home.allDay : formatTimeDisplay(task.time, language)}
              </td>
              <td className="py-2">{t.priorities[task.priority]}</td>
              <td className="py-2">{done.has(task.id) ? '✓' : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

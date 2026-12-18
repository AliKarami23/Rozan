import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Flame, TrendingUp } from 'lucide-react';
import type { AppSettings, CompletionMap, Task } from '../types';
import type { Translations } from '../data/i18n';
import {
  formatDayHeading,
  formatFullDate,
  localizeDigits,
} from '../utils/calendar';
import {
  buildHeatmap,
  getDailyProgress,
  getTasksForDate,
} from '../utils/analytics';
import { TaskRow } from './TaskRow';

interface HistoryViewProps {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
  todayISO: string;
  t: Translations;
  onToggleTask: (taskId: string, iso: string) => void;
  onEditTask: (task: Task) => void;
}

const HEAT_LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]',
  1: 'bg-violet-400/25 border-violet-400/30',
  2: 'bg-violet-500/50 border-violet-400/50',
  3: 'bg-violet-500/80 border-violet-300/60',
  4: 'bg-emerald-400 border-emerald-300/80 shadow-[0_0_10px_rgba(52,211,153,0.4)]',
};

export function HistoryView({
  tasks,
  completions,
  settings,
  todayISO,
  t,
  onToggleTask,
  onEditTask,
}: HistoryViewProps) {
  const { language, calendarSystem } = settings;
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const heatmap = useMemo(
    () => buildHeatmap(tasks, completions, todayISO, 84),
    [tasks, completions, todayISO]
  );

  const summary = useMemo(() => {
    const activeDays = heatmap.filter((d) => d.completed > 0).length;
    const totalDone = heatmap.reduce((s, d) => s + d.completed, 0);
    const totalSched = heatmap.reduce((s, d) => s + d.total, 0);
    const avgRate = totalSched === 0 ? 0 : Math.round((totalDone / totalSched) * 100);
    return { activeDays, totalDone, avgRate };
  }, [heatmap]);

  const selectedTasks = useMemo(
    () => getTasksForDate(tasks, selectedISO),
    [tasks, selectedISO]
  );
  const selectedDone = useMemo(
    () => new Set(completions[selectedISO] ?? []),
    [completions, selectedISO]
  );
  const selectedProgress = useMemo(
    () => getDailyProgress(tasks, completions, selectedISO),
    [tasks, completions, selectedISO]
  );

  // Organize 84 days into 12 columns of 7 days each
  const weeks = useMemo(() => {
    const cols: typeof heatmap[] = [];
    for (let i = 0; i < heatmap.length; i += 7) {
      cols.push(heatmap.slice(i, i + 7));
    }
    return cols;
  }, [heatmap]);

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          {t.history.title}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {t.history.subtitle}
        </p>
      </header>

      {/* Summary Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
            <TrendingUp className="h-3.5 w-3.5 text-violet-500" />
            <span className="truncate">{t.history.completionRate}</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {localizeDigits(summary.avgRate, language)}%
          </div>
        </div>
        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span className="truncate">{t.history.activeDays}</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {localizeDigits(summary.activeDays, language)}
          </div>
        </div>
        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
            <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-500" />
            <span className="truncate">{t.history.totalDone}</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {localizeDigits(summary.totalDone, language)}
          </div>
        </div>
      </div>

      {/* Heatmap + Selected Day Historical Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* 12-week Heatmap */}
        <section className="app-surface rounded-3xl p-5 sm:p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {t.history.heatmapTitle}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span>{t.history.heatmapLess}</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={`h-3 w-3 rounded-[4px] border ${HEAT_LEVEL_CLASS[lvl]}`}
                  aria-hidden="true"
                />
              ))}
              <span>{t.history.heatmapMore}</span>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar pb-1">
            <div className="grid min-w-[300px] grid-cols-12 gap-1.5 sm:gap-2">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5 sm:gap-2">
                  {week.map((day) => {
                    const isSelected = day.iso === selectedISO;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedISO(day.iso)}
                        aria-label={`${formatFullDate(day.iso, calendarSystem, language)}: ${localizeDigits(day.percent, language)}%`}
                        aria-pressed={isSelected}
                        title={`${formatFullDate(day.iso, calendarSystem, language)} — ${localizeDigits(day.percent, language)}%`}
                        className={`aspect-square w-full min-h-[22px] rounded-md border transition-transform duration-100 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                          HEAT_LEVEL_CLASS[day.level]
                        } ${isSelected ? 'ring-2 ring-white dark:ring-violet-200 scale-110' : ''}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Historical Checklist for Selected Day */}
        <section className="space-y-4 lg:col-span-6">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="truncate text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {formatDayHeading(selectedISO, calendarSystem, language)}
            </h3>
            <span className="shrink-0 text-xs font-semibold text-violet-600 dark:text-violet-300 tabular-nums">
              {t.history.selectedDaySummary(
                localizeDigits(selectedProgress.completed, language) as unknown as number,
                localizeDigits(selectedProgress.total, language) as unknown as number
              )}
            </span>
          </div>

          {selectedTasks.length === 0 ? (
            <div className="app-surface rounded-3xl px-6 py-10 text-center text-sm text-[var(--text-secondary)]">
              {t.history.emptyHistory}
            </div>
          ) : (
            <div className="space-y-3">
              {selectedTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  completed={selectedDone.has(task.id)}
                  language={language}
                  t={t}
                  onToggle={(id) => onToggleTask(id, selectedISO)}
                  onEdit={onEditTask}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

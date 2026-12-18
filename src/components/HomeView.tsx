import React, { useMemo } from 'react';
import { Check, PencilLine, Plus, Sparkles } from 'lucide-react';
import type {
  AppSettings,
  CompletionMap,
  FilterScope,
  Task,
} from '../types';
import type { Translations } from '../data/i18n';
import {
  buildSevenDayStrip,
  formatFullDate,
  getDisplayDateTuple,
  localizeDigits,
  parseISODate,
  WEEKDAYS_FA,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_SHORT_FA,
} from '../utils/calendar';
import {
  calculateStreaks,
  getDailyProgress,
  getTasksForDate,
  matchesFilterScope,
} from '../utils/analytics';
import { ArashAvatar, StreakFlameIcon } from './TaskIcons';
import { TaskRow } from './TaskRow';

interface HomeViewProps {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
  todayISO: string;
  selectedDate: string;
  filterScope: FilterScope;
  t: Translations;
  celebrating: boolean;
  onSelectDate: (iso: string) => void;
  onSelectFilter: (scope: FilterScope) => void;
  onToggleTask: (taskId: string, iso: string) => void;
  onEditTask: (task: Task) => void;
  onCreateTask: () => void;
  onOpenManageTasks: () => void;
}

export function HomeView({
  tasks,
  completions,
  settings,
  todayISO,
  selectedDate,
  filterScope,
  t,
  celebrating,
  onSelectDate,
  onSelectFilter,
  onToggleTask,
  onEditTask,
  onCreateTask,
  onOpenManageTasks,
}: HomeViewProps) {
  const { language, calendarSystem } = settings;
  const userName = language === 'fa' ? settings.userNameFa : settings.userNameEn;

  const progress = useMemo(
    () => getDailyProgress(tasks, completions, selectedDate),
    [tasks, completions, selectedDate]
  );

  const streak = useMemo(
    () => calculateStreaks(tasks, completions, todayISO),
    [tasks, completions, todayISO]
  );

  const sevenDays = useMemo(
    () => buildSevenDayStrip(todayISO, calendarSystem, 'from'),
    [todayISO, calendarSystem]
  );

  const dayTasks = useMemo(
    () => getTasksForDate(tasks, selectedDate).filter((task) => matchesFilterScope(task, filterScope)),
    [tasks, selectedDate, filterScope]
  );

  const doneSet = useMemo(() => new Set(completions[selectedDate] ?? []), [completions, selectedDate]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress.percent / 100) * circumference;

  const filters: FilterScope[] = ['all', 'worship', 'morning', 'personal', 'work'];
  const allDone = progress.total > 0 && progress.completed === progress.total;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Greeting Header (Notification bell removed per user request) */}
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
            {t.home.greetingPrefix}{language === 'fa' ? '، ' : ', '}{userName}
          </h2>
          <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)] tabular-nums">
            {formatFullDate(selectedDate, calendarSystem, language)}
          </p>
        </div>

        <ArashAvatar size={44} />
      </header>

      {/* Main Responsive 2-Column Workspace on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left/Start Column: Hero Progress Card + 7-Day Strip + Manage/Edit Tasks */}
        <div className="space-y-5 lg:col-span-5 lg:sticky lg:top-6">
          {/* Hero Progress Ring Card */}
          <section className="hero-card-gradient relative overflow-hidden rounded-3xl p-5 sm:p-6">
            {celebrating && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {['#34d399', '#a78bfa', '#60a5fa', '#fbbf24', '#f472b6', '#c4b5fd'].map((col, idx) => (
                  <span
                    key={idx}
                    className="animate-confetti absolute top-2 h-2.5 w-2.5 rounded-sm"
                    style={{
                      backgroundColor: col,
                      left: `${12 + idx * 14}%`,
                      animationDelay: `${idx * 65}ms`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] text-balance">
                  {allDone ? t.home.allDoneTitle : t.home.todayProgress}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] tabular-nums">
                  {t.home.tasksDone(
                    localizeDigits(progress.completed, language) as unknown as number,
                    localizeDigits(progress.total, language) as unknown as number
                  )}
                </p>
                <div className="flex items-center gap-1.5 pt-1 text-sm font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                  <span>
                    {t.home.dayStreak(localizeDigits(streak.current, language) as unknown as number)}
                  </span>
                  <StreakFlameIcon active={streak.current > 0} size={18} />
                </div>
              </div>

              {/* Glowing Radial Progress Ring */}
              <div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                  <defs>
                    <linearGradient id="progressRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="50%" stopColor="#60a5fa" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.14"
                    strokeWidth="9"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="url(#progressRingGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500 ease-out"
                    style={{
                      filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.45))',
                    }}
                  />
                </svg>

                <span className="absolute text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {localizeDigits(progress.percent, language)}%
                </span>

                <span
                  className={`absolute end-1 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg-surface)] shadow-md transition-transform duration-300 ${
                    allDone
                      ? 'bg-emerald-400 text-[#052e1e] scale-110'
                      : 'bg-violet-500/80 text-white'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </div>
            </div>

            {allDone && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-500/12 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{t.home.allDoneToast}</span>
              </div>
            )}
          </section>

          {/* 7-Day Horizontal Strip */}
          <section aria-label={t.nav.calendar} className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {sevenDays.map((iso) => {
              const dt = parseISODate(iso);
              const tuple = getDisplayDateTuple(iso, calendarSystem);
              const isSelected = iso === selectedDate;
              const p = getDailyProgress(tasks, completions, iso);
              const dayLabel =
                language === 'fa'
                  ? WEEKDAYS_FA[dt.getDay()]
                  : WEEKDAYS_SHORT_EN[dt.getDay()];

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onSelectDate(iso)}
                  aria-pressed={isSelected}
                  aria-label={formatFullDate(iso, calendarSystem, language)}
                  className={`flex min-h-[66px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isSelected
                      ? 'violet-glow-tile text-white scale-[1.03]'
                      : 'app-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className={`sm:hidden text-[11px] font-semibold ${
                      isSelected ? 'text-violet-100' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {language === 'fa' ? WEEKDAYS_SHORT_FA[dt.getDay()] : WEEKDAYS_SHORT_EN[dt.getDay()]}
                  </span>
                  <span
                    className={`hidden sm:inline truncate max-w-full text-[10px] font-medium ${
                      isSelected ? 'text-violet-100' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {dayLabel}
                  </span>
                  <span className="text-[15px] font-bold tabular-nums">
                    {localizeDigits(tuple.day, language)}
                  </span>
                  <span
                    className={`h-1 w-1 rounded-full ${
                      isSelected
                        ? 'bg-white'
                        : p.total > 0 && p.completed === p.total
                          ? 'bg-emerald-400'
                          : p.total > 0
                            ? 'bg-violet-400/70'
                            : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </section>

          {/* Dedicated Edit & Manage All Tasks Card */}
          <button
            type="button"
            onClick={onOpenManageTasks}
            className="app-surface flex w-full items-center justify-between gap-4 rounded-2xl p-4 text-start transition-all duration-150 hover:border-violet-500/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
                <PencilLine className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {t.home.manageTasks}
                </div>
                <div className="text-xs leading-snug text-[var(--text-secondary)]">
                  {t.home.manageTasksSubtitle}
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-xl bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 tabular-nums whitespace-nowrap">
              {localizeDigits(tasks.length, language)}
            </span>
          </button>
        </div>

        {/* Right/End Column: Category Filter Tabs + Checklist */}
        <div className="space-y-4 lg:col-span-7">
          {/* Interactive Filter Controls */}
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label={t.home.todayProgress}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            >
              {filters.map((scope) => {
                const isActive = filterScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectFilter(scope)}
                    className={`min-h-[40px] shrink-0 rounded-full px-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                      isActive
                        ? 'bg-violet-500/18 text-violet-700 dark:text-violet-200 ring-1 ring-violet-500/45 shadow-sm'
                        : 'app-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.home.filters[scope]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onCreateTask}
              aria-label={t.nav.newTask}
              className="violet-glow-btn inline-flex h-10 w-10 sm:w-auto sm:px-3.5 items-center justify-center gap-1.5 rounded-full sm:rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="hidden sm:inline">{t.nav.newTask}</span>
            </button>
          </div>

          {/* Checklist */}
          {dayTasks.length === 0 ? (
            <div className="app-surface flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/12 text-violet-500">
                <Plus className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {t.home.noTasksTitle}
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[var(--text-secondary)]">
                {t.home.noTasksSubtitle}
              </p>
              <button
                type="button"
                onClick={onCreateTask}
                className="violet-glow-btn mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>{t.home.addTaskCta}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {dayTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  completed={doneSet.has(task.id)}
                  language={language}
                  t={t}
                  onToggle={(id) => onToggleTask(id, selectedDate)}
                  onEdit={onEditTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

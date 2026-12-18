import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { AppSettings, CompletionMap, Task } from '../types';
import type { Translations } from '../data/i18n';
import {
  buildMonthGrid,
  formatDayHeading,
  getDisplayDateTuple,
  getMonthName,
  getOrderedWeekdays,
  localizeDigits,
  shiftMonth,
} from '../utils/calendar';
import { getDailyProgress, getTasksForDate } from '../utils/analytics';
import { TaskRow } from './TaskRow';

interface CalendarViewProps {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
  todayISO: string;
  selectedDate: string;
  t: Translations;
  onSelectDate: (iso: string) => void;
  onToggleTask: (taskId: string, iso: string) => void;
  onEditTask: (task: Task) => void;
  onCreateTaskForDate: (iso: string) => void;
}

export function CalendarView({
  tasks,
  completions,
  settings,
  todayISO,
  selectedDate,
  t,
  onSelectDate,
  onToggleTask,
  onEditTask,
  onCreateTaskForDate,
}: CalendarViewProps) {
  const { language, calendarSystem } = settings;
  const initialTuple = getDisplayDateTuple(selectedDate, calendarSystem);

  const [viewYear, setViewYear] = useState(initialTuple.year);
  const [viewMonth, setViewMonth] = useState(initialTuple.month);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keep month header synced when switching between Jalali and Gregorian
  const currentMonthKey = `${calendarSystem}`;
  React.useEffect(() => {
    const tuple = getDisplayDateTuple(selectedDate, calendarSystem);
    setViewYear(tuple.year);
    setViewMonth(tuple.month);
  }, [currentMonthKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const gridCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, calendarSystem),
    [viewYear, viewMonth, calendarSystem]
  );

  const weekdays = useMemo(
    () => getOrderedWeekdays(calendarSystem, language),
    [calendarSystem, language]
  );

  const dayTasks = useMemo(() => {
    const list = getTasksForDate(tasks, selectedDate);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter(
      (task) =>
        task.titleFa.toLowerCase().includes(q) ||
        task.titleEn.toLowerCase().includes(q) ||
        (task.descriptionFa ?? '').toLowerCase().includes(q) ||
        (task.descriptionEn ?? '').toLowerCase().includes(q)
    );
  }, [tasks, selectedDate, searchQuery]);

  const doneSet = useMemo(() => new Set(completions[selectedDate] ?? []), [completions, selectedDate]);

  const handlePrevMonth = () => {
    const next = shiftMonth(viewYear, viewMonth, -1);
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  const handleNextMonth = () => {
    const next = shiftMonth(viewYear, viewMonth, 1);
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  const handleJumpToday = () => {
    const tuple = getDisplayDateTuple(todayISO, calendarSystem);
    setViewYear(tuple.year);
    setViewMonth(tuple.month);
    onSelectDate(todayISO);
  };

  const isRtl = language === 'fa';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <h2 className="truncate text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          {t.calendar.title}
        </h2>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setSearchQuery('');
          }}
          aria-label={t.calendar.searchPlaceholder}
          className={`app-surface flex h-11 w-11 items-center justify-center rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
            searchOpen
              ? 'text-violet-600 dark:text-violet-300 border-violet-500/40'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>
      </header>

      {searchOpen && (
        <div className="relative animate-fade-up">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.calendar.searchPlaceholder}
            className="app-surface w-full rounded-2xl py-3 ps-11 pe-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            autoFocus
          />
        </div>
      )}

      {/* Side-by-side Month Grid & Selected Day Tasks on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section className="app-surface rounded-3xl p-4 sm:p-6 lg:col-span-7">
          {/* Month Controls */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <PrevIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <NextIcon className="h-4 w-4" />
              </button>
              <h3 className="ms-1 text-base sm:text-lg font-bold text-[var(--text-primary)] tabular-nums">
                {getMonthName(viewMonth, calendarSystem, language)}{' '}
                {localizeDigits(viewYear, language)}
              </h3>
            </div>

            <button
              type="button"
              onClick={handleJumpToday}
              className="rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              {t.calendar.today}
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-2 grid grid-cols-7 gap-1 text-center">
            {weekdays.map((w) => (
              <div
                key={w.jsDay}
                className="py-1.5 text-xs font-semibold text-[var(--text-muted)]"
              >
                {w.short}
              </div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {gridCells.map((cell) => {
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayISO;
              const p = getDailyProgress(tasks, completions, cell.iso);
              const isPast = cell.iso < todayISO;
              const allDone = p.total > 0 && p.completed === p.total;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => onSelectDate(cell.iso)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDayHeading(cell.iso, calendarSystem, language)} (${p.total})`}
                  className={`relative flex min-h-[52px] sm:min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl p-1 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isSelected
                      ? 'violet-glow-tile text-white scale-[1.03]'
                      : isToday
                        ? 'bg-violet-500/15 text-violet-700 dark:text-violet-200 border border-violet-500/45'
                        : cell.inCurrentMonth
                          ? 'bg-[var(--bg-surface-elevated)]/70 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                          : 'bg-transparent text-[var(--text-muted)]/45 hover:bg-[var(--bg-surface-muted)]/40'
                  }`}
                >
                  <span className="text-sm font-semibold tabular-nums leading-none">
                    {localizeDigits(cell.day, language)}
                  </span>

                  {/* Status indicator below date number */}
                  {isSelected ? (
                    <span className="text-[10px] font-medium text-violet-100 leading-none whitespace-nowrap">
                      {t.calendar.tasksCount(localizeDigits(p.total, language) as unknown as number)}
                    </span>
                  ) : allDone || (isPast && p.completed > 0) ? (
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                        allDone
                          ? 'bg-emerald-400/25 text-emerald-500 dark:text-emerald-300'
                          : 'bg-[var(--text-muted)]/20 text-[var(--text-muted)]'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  ) : p.total > 0 ? (
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-violet-400 ${
                        cell.inCurrentMonth ? 'opacity-100' : 'opacity-25'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="h-1.5 w-1.5" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Checklist */}
        <section className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="truncate text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {t.calendar.tasksForDate(formatDayHeading(selectedDate, calendarSystem, language))}
            </h3>
            <button
              type="button"
              onClick={() => onCreateTaskForDate(selectedDate)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-violet-500/15 px-3 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-500/25 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.nav.newTask}</span>
            </button>
          </div>

          {dayTasks.length === 0 ? (
            <div className="app-surface rounded-3xl px-6 py-10 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                {t.calendar.noTasksForDay}
              </p>
              <button
                type="button"
                onClick={() => onCreateTaskForDate(selectedDate)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.calendar.addForThisDay}</span>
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
        </section>
      </div>
    </div>
  );
}
